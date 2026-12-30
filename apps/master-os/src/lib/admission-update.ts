import type { StudentStatus } from "@gdi/supabase";

/** A PostgREST update can succeed with zero affected rows under RLS. */
export function admissionUpdateConfirmed(rows: { id: string; status: StudentStatus }[] | null, id: string, status: StudentStatus): boolean {
  return rows?.length === 1 && rows[0].id === id && rows[0].status === status;
}
