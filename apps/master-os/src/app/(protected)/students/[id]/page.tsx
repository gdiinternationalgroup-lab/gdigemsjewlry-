"use client";

import * as React from "react";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { ArrowLeft, RefreshCw, Ticket } from "lucide-react";
import type {
  Attendance,
  Course,
  Enrollment,
  Profile,
  Student,
  Voucher,
} from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { parseAttendanceQrToken } from "@gdi/supabase/security";
import { Badge } from "@gdi/ui";
import { useSupabaseAuth } from "@gdi/auth";

type StudentDossier = Pick<
  Student,
  "id" | "profile_id" | "student_id_number" | "status" | "enrolled_at"
> & Partial<Pick<Student, "qr_code" | "qr_image_url">>;

const studentQrEnabled = process.env.NEXT_PUBLIC_ENABLE_STUDENT_QR === "true";

export default function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { profile: currentProfile } = useSupabaseAuth();
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionStatus, setActionStatus] = useState<string | null>(null);
  const [student, setStudent] = useState<StudentDossier | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [coursesMap, setCoursesMap] = useState<Record<string, Course>>({});
  const [voucherValue, setVoucherValue] = useState("5000");
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    const supabase = createBrowserSupabaseClient();
    async function load() {
      const studentQuery = studentQrEnabled
        ? supabase.from("students").select("id,profile_id,student_id_number,status,enrolled_at,qr_code,qr_image_url")
        : supabase.from("students").select("id,profile_id,student_id_number,status,enrolled_at");
      const { data: stu } = await studentQuery.eq("id", id).maybeSingle();
      const studentRecord = stu as StudentDossier | null;

      setStudent(studentRecord);

      if (stu) {
        const [profRes, enrRes, attRes, vchRes, crsRes] = await Promise.all([
          supabase
            .from("profiles")
            .select("*")
            .eq("id", stu.profile_id)
            .maybeSingle(),
          supabase.from("enrollments").select("*").eq("student_id", stu.id),
          supabase
            .from("attendance")
            .select("*")
            .eq("student_id", stu.id)
            .order("date", { ascending: false }),
          supabase.from("vouchers").select("*").eq("student_id", stu.id),
          supabase.from("courses").select("*"),
        ]);

        setProfile(profRes.data ?? null);
        setEnrollments(enrRes.data ?? []);
        setAttendance(attRes.data ?? []);
        setVouchers(vchRes.data ?? []);

        const map: Record<string, Course> = {};
        for (const c of crsRes.data ?? []) {
          map[c.id] = c;
        }
        setCoursesMap(map);
      }

      setLoading(false);
    }

    void load();
  }, [id]);

  async function handleRegenerateQr() {
    if (!studentQrEnabled) {
      setActionError("QR issuance is paused until private storage and the deployed function are verified.");
      return;
    }
    if (!student || currentProfile?.role !== "admin") {
      setActionError("Only administrators may approve a student and issue a pass.");
      return;
    }
    if (student.status !== "pending" && student.status !== "active") {
      setActionError("Only pending or active students may receive a pass.");
      return;
    }
    setActionError(null);
    setSyncing(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { data, error } = await supabase.functions.invoke("generate-student-qr", {
        body: { student_id: student.id, approve: student.status === "pending" },
      });
      if (error || !data?.qr_code || !parseAttendanceQrToken(data.qr_code)) {
        throw new Error("QR pass could not be generated.");
      }
      setStudent({
        ...student,
        qr_code: data.qr_code,
        qr_image_url: data.qr_image_url ?? null,
        status: "active",
      });
    } catch {
      setActionError("The secure student pass could not be issued. Verify the staged function and migration.");
    } finally {
      setSyncing(false);
    }
  }

  async function handleIssueVoucher(e: React.FormEvent) {
    e.preventDefault();
    if (!student || currentProfile?.role !== "admin") {
      setActionError("Only administrators may issue student vouchers.");
      return;
    }
    const value = Number(voucherValue);
    if (!Number.isFinite(value) || value < 500 || value % 500 !== 0) {
      setActionError("Enter a valid voucher value in LKR 500 increments.");
      return;
    }

    setActionError(null);
    setActionStatus(null);
    const supabase = createBrowserSupabaseClient();
    const code = `GDI-VCH-${crypto.randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase()}`;
    try {
      const { data, error } = await supabase
        .from("vouchers")
        .insert({ student_id: student.id, code, value })
        .select("*")
        .single();
      if (error || !data) throw error ?? new Error("voucher_insert_failed");
      setVouchers((previous) => [data, ...previous]);
      setActionStatus(`Issued voucher ${code} (LKR ${value.toLocaleString()}).`);
    } catch {
      setActionError("Voucher could not be issued. Confirm administrator access and retry.");
    }
  }

  if (loading) {
    return (
      <div className="gem-card p-12 text-center font-body text-sm text-steel">
        Loading student dossier…
      </div>
    );
  }

  if (!student) {
    return (
      <div className="gem-card p-12 text-center font-body text-sm text-steel">
        Student record not found.{" "}
        <Link
          href="/academy/students"
          className="font-semibold text-sapphire hover:underline"
        >
          Back to Students
        </Link>
      </div>
    );
  }

  const qrPayload = student.qr_code && parseAttendanceQrToken(student.qr_code)
    ? student.qr_code
    : null;

  return (
    <div className="space-y-6">
      <Link
        href="/academy/students"
        className="inline-flex items-center gap-2 font-body text-xs font-semibold uppercase tracking-wider text-sapphire hover:text-sapphire-deep"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Students Directory
      </Link>

      {actionError ? <p role="alert" className="rounded-xl border border-cherry/30 bg-cherry/10 p-4 text-xs font-semibold text-cherry">{actionError}</p> : null}
      {actionStatus ? <p role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-50 p-4 text-xs font-semibold text-emerald-700">{actionStatus}</p> : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="gem-card p-6 text-center lg:col-span-5">
          <Badge tone={student.status === "active" ? "emerald" : "sapphire"}>
            {student.status.toUpperCase()}
          </Badge>
          <h1 className="mt-3 font-display text-xl font-bold text-nearblack">
            {profile?.full_name || "Academy Student"}
          </h1>
          <p className="font-mono text-xs font-bold text-sapphire">
            {student.student_id_number}
          </p>
          <p className="mt-1 font-body text-xs text-steel">
            Phone: {profile?.phone || "—"}
          </p>

          <div className="mx-auto mt-5 inline-block rounded-2xl border border-ash-mid bg-white p-4 shadow-card">
            {studentQrEnabled && qrPayload ? (
              <QRCodeSVG value={qrPayload} size={160} level="M" fgColor="#0A1428" />
            ) : (
              <p className="max-w-48 text-xs text-steel">
                {studentQrEnabled
                  ? "A secure pass must be generated."
                  : "QR display and issuance are paused until private storage is verified."}
              </p>
            )}
          </div>

          {studentQrEnabled && student.qr_image_url ? (
            <p className="mt-2 truncate font-body text-[11px] font-semibold text-emerald-700">
              Private QR asset is configured
            </p>
          ) : null}

          {studentQrEnabled ? (
            <button
              type="button"
              disabled={
                syncing
                || currentProfile?.role !== "admin"
                || (student.status !== "pending" && student.status !== "active")
              }
              onClick={handleRegenerateQr}
              className="btn-gem-blue mt-4 !px-5 !py-2.5 !text-xs disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`}
              />
              <span>{student.status === "pending" ? "Approve & Issue QR" : "Refresh QR"}</span>
            </button>
          ) : null}
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="gem-card p-5">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-sapphire-deep">
              Enrolled Courses ({enrollments.length})
            </h2>
            {enrollments.length === 0 ? (
              <p className="mt-2 font-body text-xs text-steel">
                No active course enrollments.
              </p>
            ) : (
              <ul className="mt-3 space-y-2 font-body text-sm">
                {enrollments.map((en) => (
                  <li
                    key={en.id}
                    className="flex justify-between rounded-xl border border-ash-mid bg-ash-light/60 px-3.5 py-2.5"
                  >
                    <span className="font-medium text-nearblack">
                      {coursesMap[en.course_id]?.title ?? en.course_id}
                    </span>
                    <Badge tone="emerald">{en.status}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="gem-card p-5">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-sapphire-deep">
              Attendance History ({attendance.length})
            </h2>
            {attendance.length === 0 ? (
              <p className="mt-2 font-body text-xs text-steel">
                No classroom attendance scans yet.
              </p>
            ) : (
              <ul className="mt-3 space-y-2 font-body text-xs">
                {attendance.slice(0, 10).map((att) => (
                  <li
                    key={att.id}
                    className="flex justify-between rounded-xl border border-ash-mid bg-ash-light/60 px-3.5 py-2"
                  >
                    <span className="font-mono font-semibold text-nearblack">
                      {att.date}
                    </span>
                    <span className="text-steel">
                      {att.course_id
                        ? coursesMap[att.course_id]?.title ?? "Course Lab"
                        : "General Lab"}
                    </span>
                    <span className="font-bold uppercase text-sapphire">
                      {att.method}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="gem-card p-5">
            <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-cherry">
              <Ticket className="h-4 w-4" /> Student Vouchers ({vouchers.length})
            </h2>

            {currentProfile?.role === "admin" ? (
              <form
                onSubmit={handleIssueVoucher}
                className="mt-3 flex items-center gap-2"
              >
              <input
                type="number"
                min={500}
                step={500}
                value={voucherValue}
                onChange={(e) => setVoucherValue(e.target.value)}
                className="w-36 rounded-lg border border-ash-mid bg-white px-3 py-2 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
              />
                <button type="submit" className="btn-gem-red !px-4 !py-2 !text-xs">
                  Issue LKR Voucher
                </button>
              </form>
            ) : (
              <p role="status" className="mt-3 text-xs text-steel">Voucher issuance is limited to administrators.</p>
            )}

            {vouchers.length > 0 ? (
              <ul className="mt-3 space-y-1.5 font-body text-xs">
                {vouchers.map((v) => (
                  <li
                    key={v.id}
                    className="flex justify-between rounded-lg border border-sapphire/30 bg-sapphire-crystal/60 px-3 py-2"
                  >
                    <span className="font-mono font-bold text-sapphire-deep">
                      {v.code}
                    </span>
                    <span className="font-semibold text-nearblack">
                      LKR {Number(v.value).toLocaleString("en-US")}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
