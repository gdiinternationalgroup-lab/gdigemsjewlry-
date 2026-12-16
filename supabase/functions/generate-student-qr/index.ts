import { createClient } from "npm:@supabase/supabase-js@2";
import QRCode from "npm:qrcode@1.5.4";

const corsHeaders = {
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

function jsonResponse(body: Record<string, unknown>, status: number, origin?: string) {
  const headers = new Headers({ ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" });
  if (origin) headers.set("Access-Control-Allow-Origin", origin);
  return new Response(JSON.stringify(body), { status, headers });
}

function approvedOrigin(request: Request): string | undefined | null {
  const origin = request.headers.get("Origin");
  if (!origin) return undefined;
  const allowlist = (Deno.env.get("GDI_ALLOWED_ORIGINS") ?? "")
    .split(",").map((value) => value.trim()).filter(Boolean);
  return allowlist.includes(origin) ? origin : null;
}

function createQrToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (request: Request) => {
  const origin = approvedOrigin(request);
  if (origin === null) return jsonResponse({ error: "Origin not allowed" }, 403);
  if (request.method === "OPTIONS") return jsonResponse({ ok: true }, 204, origin);
  if (request.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405, origin);
  if (Number(request.headers.get("content-length") ?? "0") > 1024) {
    return jsonResponse({ error: "Invalid request" }, 413, origin);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const authorization = request.headers.get("Authorization");
    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      return jsonResponse({ error: "QR service is not configured" }, 503, origin);
    }
    if (!authorization?.startsWith("Bearer ")) return jsonResponse({ error: "Unauthorized" }, 401, origin);

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) return jsonResponse({ error: "Unauthorized" }, 401, origin);

    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 1024) {
      return jsonResponse({ error: "Invalid request" }, 413, origin);
    }
    let body: unknown = null;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return jsonResponse({ error: "Invalid request" }, 400, origin);
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonResponse({ error: "Invalid request" }, 400, origin);
    }
    const payload = body as Record<string, unknown>;
    const studentId = payload.student_id;
    const approve = payload.approve ?? false;
    if (studentId !== undefined && (typeof studentId !== "string" || !/^[0-9a-f-]{36}$/i.test(studentId))) {
      return jsonResponse({ error: "Invalid request" }, 400, origin);
    }
    if (typeof approve !== "boolean") return jsonResponse({ error: "Invalid request" }, 400, origin);

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: callerProfile, error: callerError } = await admin
      .from("profiles").select("role").eq("id", user.id).maybeSingle();
    if (callerError || !callerProfile) return jsonResponse({ error: "Forbidden" }, 403, origin);
    if (["admin", "teacher", "employee_hr_finance", "employee_marketing"].includes(callerProfile.role)) {
      const { data: assurance, error: assuranceError } = await userClient.auth.mfa.getAuthenticatorAssuranceLevel(authorization.slice("Bearer ".length));
      if (assuranceError || assurance.currentLevel !== "aal2") {
        return jsonResponse({ error: "Staff authenticator verification required" }, 403, origin);
      }
    }

    const targetId = studentId ?? user.id;
    const { data: student, error: studentError } = await admin
      .from("students")
      .select("id, profile_id, student_id_number, status")
      .eq(studentId ? "id" : "profile_id", targetId)
      .maybeSingle();
    if (studentError || !student) return jsonResponse({ error: "Student record unavailable" }, 404, origin);

    const isAdmin = callerProfile.role === "admin";
    if (!isAdmin && student.profile_id !== user.id) return jsonResponse({ error: "Forbidden" }, 403, origin);
    if (approve && !isAdmin) return jsonResponse({ error: "Forbidden" }, 403, origin);

    const token = createQrToken();
    const payload = `gdi://attendance/${token}`;
    const qrSvg = await QRCode.toString(payload, { type: "svg", margin: 2, width: 320 });
    const storagePath = `${student.id}/${crypto.randomUUID()}.svg`;
    const { error: uploadError } = await admin.storage
      .from("student-qrs")
      .upload(storagePath, new TextEncoder().encode(qrSvg), {
        contentType: "image/svg+xml",
        upsert: false,
        cacheControl: "60",
      });
    if (uploadError) return jsonResponse({ error: "QR asset could not be stored" }, 503, origin);

    const patch = {
      qr_code: payload,
      qr_image_url: storagePath,
      ...(approve && isAdmin ? { status: "active" as const } : {}),
    };
    const { error: updateError } = await admin
      .from("students").update(patch).eq("id", student.id);
    if (updateError) {
      await admin.storage.from("student-qrs").remove([storagePath]);
      return jsonResponse({ error: "QR record could not be updated" }, 503, origin);
    }

    const { data: signed, error: signedError } = await admin.storage
      .from("student-qrs").createSignedUrl(storagePath, 60);
    if (signedError || !signed?.signedUrl) {
      return jsonResponse({ error: "QR asset could not be signed" }, 503, origin);
    }

    return jsonResponse({
      ok: true,
      student_id: student.id,
      student_id_number: isAdmin || student.profile_id === user.id ? student.student_id_number : undefined,
      qr_code: payload,
      qr_image_url: signed.signedUrl,
      expires_in_seconds: 60,
    }, 200, origin);
  } catch {
    return jsonResponse({ error: "QR could not be generated" }, 500, origin);
  }
});
