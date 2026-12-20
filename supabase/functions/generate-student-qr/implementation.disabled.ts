import { createClient } from "npm:@supabase/supabase-js@2";
import QRCode from "npm:qrcode@1.5.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// Core Release 01: direct invocation must fail closed even with a valid JWT.
// The implementation remains below for a later independently reviewed release.
const CORE_RELEASE_01_QR_DISABLED: boolean = true;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (CORE_RELEASE_01_QR_DISABLED) {
    return new Response(JSON.stringify({ error: "QR issuance is unavailable." }), {
      status: 503,
      headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing Authorization header" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Verify caller identity
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user },
      error: authError,
    } = await userClient.auth.getUser();

    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const studentId: string | undefined = body.student_id;
    const approve: boolean = Boolean(body.approve);

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    // Check caller's role in profiles
    const { data: callerProfile } = await adminClient
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    const isAdmin = callerProfile?.role === "admin";

    // Resolve target student row (either by student_id or caller's own profile_id)
    const studentQuery = adminClient.from("students").select("*");
    const { data: student, error: studentError } = studentId
      ? await studentQuery.eq("id", studentId).single()
      : await studentQuery.eq("profile_id", user.id).single();

    if (studentError || !student) {
      return new Response(
        JSON.stringify({ error: "Student record not found" }),
        {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (!isAdmin && student.profile_id !== user.id) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const studentIdNumber =
      student.student_id_number ||
      `GDI-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const qrPayload = `gdi://attendance/${studentIdNumber}`;

    // Generate crisp SVG QR code
    const qrSvg: string = await QRCode.toString(qrPayload, {
      type: "svg",
      margin: 2,
      width: 320,
    });

    const storagePath = `${student.id}/${studentIdNumber}.svg`;
    const { error: uploadError } = await adminClient.storage
      .from("student-qrs")
      .upload(storagePath, new TextEncoder().encode(qrSvg), {
        contentType: "image/svg+xml",
        upsert: true,
      });

    if (uploadError) {
      throw uploadError;
    }

    const { data: publicUrlData } = adminClient.storage
      .from("student-qrs")
      .getPublicUrl(storagePath);

    const nextStatus = approve && isAdmin ? "active" : student.status;

    const { data: updatedStudent, error: updateError } = await adminClient
      .from("students")
      .update({
        student_id_number: studentIdNumber,
        qr_code: qrPayload,
        qr_image_url: publicUrlData.publicUrl,
        status: nextStatus,
      })
      .eq("id", student.id)
      .select("*")
      .single();

    if (updateError) {
      throw updateError;
    }

    return new Response(
      JSON.stringify({
        ok: true,
        student: updatedStudent,
        qr_image_url: publicUrlData.publicUrl,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: err instanceof Error ? err.message : "Internal error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
