import type { StudentStatus } from "@gdi/supabase";

export type StudentFilterRecord = {
  student_id_number: string;
  status: StudentStatus;
  profiles: { full_name: string | null; phone: string | null } | null;
};

/** Filters only rows already returned by the existing authorized student query. */
export function matchesStudentFilter(student: StudentFilterRecord, query: string, status: StudentStatus | "all"): boolean {
  if (status !== "all" && student.status !== status) return false;
  const term = query.trim().toLocaleLowerCase();
  if (!term) return true;
  return [student.student_id_number, student.profiles?.full_name, student.profiles?.phone]
    .some((field) => field?.toLocaleLowerCase().includes(term));
}
