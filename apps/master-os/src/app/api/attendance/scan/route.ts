import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@gdi/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Validate teacher / admin role in profiles before writing attendance
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (!profile || !["teacher", "admin"].includes(profile.role)) {
      return NextResponse.json(
        { error: "Forbidden: Only teachers and admins may scan attendance." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const rawCode = String(body.qr_code ?? "").trim();
    const courseId: string | null = body.course_id || null;

    if (!rawCode) {
      return NextResponse.json(
        { error: "Missing qr_code payload" },
        { status: 400 }
      );
    }

    const studentNo = rawCode.replace(/^gdi:\/\/attendance\//i, "").trim();

    const { data: student } = await supabase
      .from("students")
      .select("*")
      .or(`qr_code.eq.${rawCode},student_id_number.eq.${studentNo}`)
      .maybeSingle();

    if (!student) {
      return NextResponse.json(
        { error: `No student found matching '${studentNo}'.` },
        { status: 404 }
      );
    }

    const { data: attendanceRow, error: insertError } = await supabase
      .from("attendance")
      .insert({
        student_id: student.id,
        course_id: courseId,
        scanned_by_teacher_id: user.id,
        method: "qr",
      })
      .select("*")
      .single();

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      student,
      attendance: attendanceRow,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}
