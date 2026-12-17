import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
function jsonResponse(body: Record<string, unknown>, status: number, origin?: string) {
  const headers = new Headers({ ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" });
  if (origin) headers.set("Access-Control-Allow-Origin", origin);
  return new Response(status === 204 ? null : JSON.stringify(body), { status, headers });
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const escaped: Record<string, string> = {
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    };
    return escaped[character] ?? character;
  });
}

function isValidEmail(value: string): boolean {
  return value.length <= 254 && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value) && !/[\r\n\u0000-\u001f]/.test(value);
}

function approvedOrigin(request: Request): string | undefined | null {
  const origin = request.headers.get("Origin");
  if (!origin) return undefined; // Server-to-server JWT calls do not require browser CORS.
  const configured = Deno.env.get("GDI_ALLOWED_ORIGINS") ?? "";
  const allowlist = configured.split(",").map((value) => value.trim()).filter(Boolean);
  return allowlist.includes(origin) ? origin : null;
}

Deno.serve(async (request: Request) => {
  const origin = approvedOrigin(request);
  if (origin === null) return jsonResponse({ error: "Origin not allowed" }, 403);
  if (request.method === "OPTIONS") return jsonResponse({ ok: true }, 204, origin);
  if (request.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405, origin);
  if (Deno.env.get("GDI_ENABLE_STUDENT_REGISTRATION") !== "true") {
    return jsonResponse({ error: "Registration email is paused pending reviewed account controls" }, 503, origin);
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (!Number.isFinite(contentLength) || contentLength > 1024) {
    return jsonResponse({ error: "Invalid request" }, 413, origin);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!supabaseUrl || !anonKey || !resendApiKey) {
      return jsonResponse({ error: "Email service is not configured" }, 503, origin);
    }

    const authorization = request.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return jsonResponse({ error: "Unauthorized" }, 401, origin);
    }

    // Edge config also requires a valid JWT. Resolve the user again so application
    // logic always binds the recipient and student record to the signed-in account.
    const supabase = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user?.email || !user.email_confirmed_at || !isValidEmail(user.email)) {
      return jsonResponse({ error: "A verified account is required" }, 403, origin);
    }

    const { data: emailEnabled, error: featureError } = await supabase.rpc(
      "gdi_feature_enabled",
      { p_feature: "registration_email" },
    );
    if (featureError || emailEnabled !== true) {
      return jsonResponse({ error: "Registration email is disabled pending approved security verification" }, 503, origin);
    }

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
    if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).length !== 0) {
      return jsonResponse({ error: "No caller-supplied recipient data is accepted" }, 400, origin);
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role, full_name")
      .eq("id", user.id)
      .maybeSingle();
    if (profileError || profile?.role !== "student") {
      return jsonResponse({ error: "Student account required" }, 403, origin);
    }

    const { data: student, error: studentError } = await supabase
      .from("students")
      .select("student_id_number")
      .eq("profile_id", user.id)
      .maybeSingle();
    if (studentError || !student) return jsonResponse({ error: "Student record unavailable" }, 404, origin);

    const { data: allowed, error: quotaError } = await supabase.rpc("consume_registration_email_rate_limit");
    if (quotaError) return jsonResponse({ error: "Email dispatch could not be authorized" }, 503, origin);
    if (!allowed) return jsonResponse({ error: "Email limit reached; try again later" }, 429, origin);

    const displayName = escapeHtml((profile.full_name || "Student").slice(0, 120));
    const studentNumber = escapeHtml((student.student_id_number || "Pending").slice(0, 40));
    const html = `
      <div style="font-family:sans-serif;color:#0f172a;max-width:560px;margin:0 auto">
        <h2>Welcome to GDI Gems &amp; Jewelry Academy</h2>
        <p>Dear ${displayName},</p>
        <p>Your student registration has been received. Your GDI Student ID is <strong>${studentNumber}</strong>.</p>
        <p>Student passes and learning resources become available after admission approval.</p>
      </div>`;

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(10_000),
      headers: { Authorization: `Bearer ${resendApiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "GDI Academy <admissions@gdigems.lk>",
        to: [user.email],
        subject: "Welcome to GDI Gems & Jewelry Academy",
        html,
      }),
    });
    if (!response.ok) return jsonResponse({ error: "Email provider rejected the request" }, 502, origin);
    return jsonResponse({ ok: true }, 200, origin);
  } catch {
    return jsonResponse({ error: "Email could not be sent" }, 500, origin);
  }
});
