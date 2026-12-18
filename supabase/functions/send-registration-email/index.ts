const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { email, full_name, student_id_number, apk_download_url } =
      await req.json();

    if (!email) {
      return new Response(
        JSON.stringify({ error: "Recipient email is required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const appLink =
      apk_download_url || "https://academy.gdigems.lk/downloads/gdi-companion.apk";
    const resendApiKey = Deno.env.get("RESEND_API_KEY");

    const htmlBody = `
      <div style="font-family: sans-serif; color: #0f172a; max-width: 560px; margin: 0 auto;">
        <h2>Welcome to GDI Gems &amp; Jewelry Academy</h2>
        <p>Dear ${full_name || "Student"},</p>
        <p>Your student registration has been received. Your GDI Student ID is <strong>${student_id_number || "Pending Assignment"}</strong>.</p>
        <p>Download the GDI Mobile Companion App (Android APK) to carry your daily QR classroom attendance pass and track rewards:</p>
        <p><a href="${appLink}" style="display:inline-block;padding:10px 18px;background:#f59e0b;color:#0f172a;text-decoration:none;border-radius:8px;font-weight:600;">Download GDI Mobile Companion APK</a></p>
      </div>
    `;

    if (resendApiKey) {
      const emailRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "GDI Academy <admissions@gdigems.lk>",
          to: [email],
          subject: "Welcome to GDI Gems & Jewelry Academy — Student QR & Companion App",
          html: htmlBody,
        }),
      });

      const result = await emailRes.json();
      return new Response(
        JSON.stringify({ ok: emailRes.ok, dispatched: true, provider: result }),
        {
          status: emailRes.ok ? 200 : 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Graceful preview response when SMTP/Resend secret is not yet set
    return new Response(
      JSON.stringify({
        ok: true,
        dispatched: false,
        note: "Set RESEND_API_KEY in Supabase Secrets to enable outbound transactional email delivery.",
        preview: {
          to: email,
          student_id_number,
          apk_download_url: appLink,
        },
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
