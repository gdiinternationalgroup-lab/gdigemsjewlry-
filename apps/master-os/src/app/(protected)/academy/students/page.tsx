"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, QrCode, XCircle } from "lucide-react";
import { useSupabaseAuth } from "@gdi/auth";
import type { Profile, Student, StudentStatus } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge, SectionHeader } from "@gdi/ui";
import { matchesStudentFilter } from "@/lib/student-filter";
import { admissionUpdateConfirmed } from "@/lib/admission-update";

const studentQrEnabled = process.env.NEXT_PUBLIC_ENABLE_STUDENT_QR === "true";

type StudentWithProfile = Pick<
  Student,
  "id" | "profile_id" | "student_id_number" | "status" | "enrolled_at"
> & {
  profiles: Pick<Profile, "full_name" | "phone"> | null;
};

export default function MasterOsStudentsPage() {
  const { profile: currentProfile } = useSupabaseAuth();
  const [actionError, setActionError] = useState<string | null>(null);
  const [savingStudentId, setSavingStudentId] = useState<string | null>(null);
  const [students, setStudents] = useState<StudentWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StudentStatus | "all">("all");
  const visibleStudents = useMemo(
    () => students.filter((student) => matchesStudentFilter(student, query, statusFilter)),
    [students, query, statusFilter],
  );

  async function loadStudents() {
    const supabase = createBrowserSupabaseClient();
    const { data, error } = await supabase
      .from("students")
      .select("id,profile_id,student_id_number,status,enrolled_at,profiles(full_name,phone)")
      .order("enrolled_at", { ascending: false });

    if (error) {
      setActionError("Student list could not be refreshed.");
      setLoadFailed(true);
      setLoading(false);
      return;
    }
    setLoadFailed(false);
    setStudents((data as StudentWithProfile[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    void loadStudents();
  }, []);

  async function updateStatus(studentId: string, status: StudentStatus) {
    if (currentProfile?.role !== "admin") {
      setActionError("Only an administrator may approve or reject a student.");
      return;
    }
    setActionError(null);
    setSavingStudentId(studentId);
    try {
      const supabase = createBrowserSupabaseClient();
      const { data, error } = await supabase.from("students").update({ status }).eq("id", studentId).select("id,status");
      if (error || !admissionUpdateConfirmed(data, studentId, status)) throw new Error("Student status change was not confirmed");
      await loadStudents();
    } catch {
      setActionError("Student status could not be changed. Check administrator access.");
    } finally {
      setSavingStudentId(null);
    }
  }

  async function regenerateQr(student: StudentWithProfile) {
    if (!studentQrEnabled) {
      setActionError("QR issuance is paused until private storage policies are verified.");
      return;
    }
    if (currentProfile?.role !== "admin") {
      setActionError("Only an administrator may issue a pass for another student.");
      return;
    }
    if (student.status !== "pending" && student.status !== "active") {
      setActionError("Only pending or active students may receive a pass.");
      return;
    }
    setActionError(null);
    setSavingStudentId(student.id);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.functions.invoke("generate-student-qr", {
        body: { student_id: student.id, approve: student.status === "pending" },
      });
      if (error) throw error;
      await loadStudents();
    } catch {
      setActionError("Secure pass could not be generated. Check the staged function and migration.");
    } finally {
      setSavingStudentId(null);
    }
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Academy Management"
        title="Students & Admission Approvals"
        description="Inspect registered students and manage admission decisions. QR issuance stays paused until private storage and function access are verified."
      />

      {actionError ? <p role="alert" className="rounded-xl border border-cherry/30 bg-cherry/10 p-4 font-body text-xs font-semibold text-cherry">{actionError}</p> : null}

      <div className="gem-card grid gap-3 p-4 sm:grid-cols-2">
        <label className="font-body text-xs font-semibold text-steel">Filter loaded records by name, ID or phone
          <input value={query} onChange={(event) => setQuery(event.target.value)} type="search" className="mt-2 w-full rounded-lg border border-ash-mid px-3 py-2 text-sm text-nearblack" />
        </label>
        <label className="font-body text-xs font-semibold text-steel">Student status
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as StudentStatus | "all")} className="mt-2 w-full rounded-lg border border-ash-mid px-3 py-2 text-sm text-nearblack">
            <option value="all">All statuses</option><option value="pending">Pending</option><option value="active">Active</option><option value="rejected">Rejected</option><option value="suspended">Suspended</option><option value="graduated">Graduated</option>
          </select>
        </label>
        <p className="font-body text-xs text-steel sm:col-span-2">Filters apply only to records loaded in this view; they are not a complete admissions search.</p>
      </div>

      {loading ? (
        <div className="gem-card p-10 text-center font-body text-sm text-steel">
          Loading student registry…
        </div>
      ) : loadFailed && students.length === 0 ? (
        <div className="gem-card p-10 text-center font-body text-sm text-steel">Student records are unavailable. Please retry later.</div>
      ) : students.length === 0 ? (
        <div className="gem-card p-10 text-center font-body text-sm text-steel">
          No students registered yet. Register via the Academy Website to see
          new admissions appear here automatically.
        </div>
      ) : visibleStudents.length === 0 ? (
        <div className="gem-card p-10 text-center font-body text-sm text-steel">No loaded student records match these filters.</div>
      ) : (
        <div className="gem-card overflow-x-auto">
          <table className="w-full text-left font-body text-sm">
            <thead className="border-b border-ash-mid bg-ash-light text-xs font-semibold uppercase tracking-wider text-steel">
              <tr>
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">Code / QR</th>
                <th className="px-5 py-3.5">Phone</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ash-light">
              {visibleStudents.map((st) => (
                <tr key={st.id} className="hover:bg-ash-light/50">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-nearblack">
                      {st.profiles?.full_name || "Unnamed Student"}
                    </p>
                    <p className="text-xs text-steel">
                      Joined {new Date(st.enrolled_at).toLocaleDateString()}
                    </p>
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-sapphire-deep">
                    <div>{st.student_id_number}</div>
                    <div className="text-steel">
                      {studentQrEnabled
                        ? "Private pass status available in the student dossier"
                        : "QR issuance paused pending private-storage verification"}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-xs text-nearblack">
                    {st.profiles?.phone || "—"}
                  </td>
                  <td className="px-5 py-4">
                    <Badge
                      tone={
                        st.status === "active"
                          ? "emerald"
                          : st.status === "rejected"
                            ? "cherry"
                            : "sapphire"
                      }
                    >
                      {st.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        disabled={currentProfile?.role !== "admin" || savingStudentId !== null}
                        onClick={() => updateStatus(st.id, "active")}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/20"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button
                        type="button"
                        disabled={currentProfile?.role !== "admin" || savingStudentId !== null}
                        onClick={() => updateStatus(st.id, "rejected")}
                        className="inline-flex items-center gap-1 rounded-lg border border-cherry/30 bg-cherry/10 px-2.5 py-1.5 text-xs font-semibold text-cherry hover:bg-cherry/20"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                      {studentQrEnabled ? (
                        <button
                          type="button"
                          disabled={
                            currentProfile?.role !== "admin"
                            || savingStudentId !== null
                            || (st.status !== "pending" && st.status !== "active")
                          }
                          onClick={() => regenerateQr(st)}
                          className="inline-flex items-center gap-1 rounded-lg border border-sapphire/30 bg-sapphire-crystal px-2.5 py-1.5 text-xs font-semibold text-sapphire-deep hover:bg-sapphire/15 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <QrCode className="h-3.5 w-3.5" />
                          {st.status === "pending" ? "Approve & Issue QR" : "Refresh QR"}
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
