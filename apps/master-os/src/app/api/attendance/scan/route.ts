import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@gdi/supabase/server";
import { isValidUuid, parseAttendanceQrToken } from "@gdi/supabase/security";

export const dynamic = "force-dynamic";

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store", "Vary": "Cookie" },
  });
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (!Number.isFinite(contentLength) || contentLength > 1024) {
    return json({ error: "Invalid request." }, 413);
  }

  try {
    const rawBody = await request.text();
    if (rawBody.length > 1024) return json({ error: "Invalid request." }, 413);

    let body: unknown;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return json({ error: "Invalid request." }, 400);
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return json({ error: "Invalid request." }, 400);
    }

    const qrCode = (body as Record<string, unknown>).qr_code;
    const courseValue = (body as Record<string, unknown>).course_id;
    const qrToken = parseAttendanceQrToken(qrCode);
    if (!qrToken) return json({ error: "Invalid attendance pass." }, 400);
    if (courseValue !== undefined && courseValue !== null && courseValue !== "" && !isValidUuid(courseValue)) {
      return json({ error: "Invalid course selection." }, 400);
    }

    const supabase = await createServerSupabaseClient();
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) return json({ error: "Authentication required." }, 401);

    const { data: profile, error: profileError } = await supabase
      .from("profiles").select("role").eq("id", user.id).maybeSingle();
    if (profileError) return json({ error: "Attendance service is temporarily unavailable." }, 503);
    if (!profile || !["teacher", "admin"].includes(profile.role)) {
      return json({ error: "You are not authorized to record attendance." }, 403);
    }
    if (process.env.GDI_ENABLE_ATTENDANCE_SCANNER !== "true") {
      return json({ error: "Attendance scanning is paused pending the reviewed database routine and rate-limit controls." }, 503);
    }

    const { data, error } = await supabase.rpc("record_attendance_once", {
      p_qr_token: qrToken,
      p_course_id: courseValue ? String(courseValue) : null,
    });
    if (error) {
      if (error.code === "P0002") return json({ error: "Attendance pass not found or inactive." }, 404);
      if (error.code === "42501") return json({ error: "Student is not eligible for this course." }, 403);
      if (error.code === "P0001" && error.message.includes("rate limit")) {
        return json({ error: "Too many scans. Please wait before scanning again." }, 429);
      }
      if (error.code === "42883") return json({ error: "Attendance service requires its reviewed database migration." }, 503);
      return json({ error: "Attendance could not be recorded." }, 503);
    }

    const result = Array.isArray(data) ? data[0] : data;
    if (!result?.attendance_id) return json({ error: "Attendance could not be recorded." }, 503);
    if (result.duplicate) {
      return json({ ok: true, duplicate: true, message: "Attendance was already recorded for this course today." }, 200);
    }

    return json({ ok: true, duplicate: false, message: "Attendance recorded." }, 201);
  } catch {
    return json({ error: "Attendance service is temporarily unavailable." }, 503);
  }
}
