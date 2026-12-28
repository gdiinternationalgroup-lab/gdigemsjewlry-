import { createBrowserSupabaseClient } from "@gdi/supabase/client";

// Only public client credentials are used. Database RLS remains authoritative.
// Schema contracts are derived from the retained project's observed columns;
// a successful local test does not establish live grants or deployment identity.
export type StudentCourse = { id: string; title: string; duration: string | null; format: string; price: number; currency: string };
export type StudentEnrollment = { course_id: string; status: "pending" | "active" | "completed" | "cancelled" };
export type StudentData = { name: string | null; number: string; status: string; enrollments: StudentEnrollment[]; enrolledCourses: StudentCourse[] };
export type StudentAccountResult =
  | { state: "student"; student: StudentData }
  | { state: "signed-out" | "not-student" | "unavailable"; student: null };
type Client = ReturnType<typeof createBrowserSupabaseClient>;

export async function readStudentAccount(supabase: Client): Promise<StudentAccountResult> {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) return { state: error.name === "AuthSessionMissingError" ? "signed-out" : "unavailable", student: null };
    if (!user) return { state: "signed-out", student: null };
    const profile = await supabase.from("profiles").select("role,full_name").eq("id", user.id).maybeSingle();
    if (profile.error || !profile.data) return { state: "unavailable", student: null };
    if (profile.data.role !== "student") return { state: "not-student", student: null };
    const record = await supabase.from("students").select("id,student_id_number,status").eq("profile_id", user.id).maybeSingle();
    if (record.error || !record.data) return { state: "unavailable", student: null };
    const enrollmentResult = await supabase.from("enrollments").select("course_id,status").eq("student_id", record.data.id);
    if (enrollmentResult.error) return { state: "unavailable", student: null };
    const enrollments = enrollmentResult.data ?? [];
    const ids = enrollments.map((entry) => entry.course_id);
    let enrolledCourses: StudentCourse[] = [];
    if (ids.length) {
      const result = await supabase.from("courses").select("id,title,duration,format,price,currency").in("id", ids);
      if (result.error) return { state: "unavailable", student: null };
      enrolledCourses = result.data ?? [];
    }
    return { state: "student", student: { name: profile.data.full_name, number: record.data.student_id_number, status: record.data.status, enrollments, enrolledCourses } };
  } catch { return { state: "unavailable", student: null }; }
}
