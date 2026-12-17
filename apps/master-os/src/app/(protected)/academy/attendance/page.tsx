"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, CameraOff, CheckCircle2, Gift, QrCode } from "lucide-react";
import { useSupabaseAuth } from "@gdi/auth";
import type { Attendance, Course, Student } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge, SectionHeader } from "@gdi/ui";

type StudentOption = Pick<Student, "id" | "student_id_number" | "status">;
const attendanceScannerEnabled = process.env.NEXT_PUBLIC_ENABLE_ATTENDANCE_SCANNER === "true";

export default function MasterOsAttendancePage() {
  const { profile } = useSupabaseAuth();
  const [qrInput, setQrInput] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [recentScans, setRecentScans] = useState<Attendance[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);

  const scannerRef = useRef<{ stop: () => Promise<void> } | null>(null);

  // Manual Voucher Form
  const [voucherStudentId, setVoucherStudentId] = useState("");
  const [voucherAmount, setVoucherAmount] = useState("2500");

  const refreshData = useCallback(async () => {
    const supabase = createBrowserSupabaseClient();
    const [coursesRes, studentsRes, scansRes] = await Promise.all([
      supabase
        .from("courses")
        .select("*")
        .order("title", { ascending: true }),
      supabase
        .from("students")
        .select("id,student_id_number,status")
        .order("enrolled_at", { ascending: false }),
      supabase
        .from("attendance")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(12),
    ]);

    if (coursesRes.error || studentsRes.error || scansRes.error) {
      setErrorMessage("Attendance data could not be refreshed. Check staff access and retry.");
      return;
    }
    setCourses(coursesRes.data ?? []);
    setStudents(studentsRes.data ?? []);
    setRecentScans(scansRes.data ?? []);
  }, []);

  useEffect(() => {
    void refreshData();
    return () => {
      if (scannerRef.current) {
        void scannerRef.current.stop().catch(() => undefined);
      }
    };
  }, [refreshData]);

  async function recordScanByPayload(rawCode: string) {
    if (!attendanceScannerEnabled) {
      setErrorMessage("Attendance scanning is paused until the protected database routine is installed and tested.");
      return;
    }
    const code = rawCode.trim();
    if (!code) return;

    setStatusMessage(null);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/attendance/scan", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qr_code: code, course_id: selectedCourseId || null }),
      });
      const result = (await response.json()) as { ok?: boolean; duplicate?: boolean; message?: string; error?: string };
      if (!response.ok) {
        setErrorMessage(result.error || "Attendance could not be recorded.");
        return;
      }

      setStatusMessage(result.message || (result.duplicate
        ? "Attendance was already recorded for this course today."
        : "Attendance recorded."));
      setQrInput("");
      await refreshData();
    } catch {
      setErrorMessage("Attendance service is temporarily unavailable.");
    }
  }

  async function toggleWebcamScanner() {
    if (!attendanceScannerEnabled) {
      setErrorMessage("Webcam scanning is paused until the protected database routine is installed and tested.");
      return;
    }
    if (cameraActive) {
      if (scannerRef.current) {
        await scannerRef.current.stop().catch(() => undefined);
        scannerRef.current = null;
      }
      setCameraActive(false);
      return;
    }

    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const html5QrCode = new Html5Qrcode("gdi-qr-reader");
      scannerRef.current = html5QrCode;
      setCameraActive(true);

      await html5QrCode.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          void recordScanByPayload(decodedText);
        },
        () => undefined
      );
    } catch (err) {
      setCameraActive(false);
      setErrorMessage(
        err instanceof Error
          ? `Camera unavailable (${err.message}). Use USB scanner / manual QR code input.`
          : "Camera unavailable. Use manual QR input."
      );
    }
  }

  async function handleIssueVoucher(event: React.FormEvent) {
    event.preventDefault();
    if (profile?.role !== "admin") {
      setErrorMessage("Only an administrator may issue vouchers.");
      return;
    }
    const value = Number(voucherAmount);
    if (!voucherStudentId || !Number.isFinite(value) || value < 100) {
      setErrorMessage("Select a student and enter a valid voucher amount of at least LKR 100.");
      return;
    }

    setErrorMessage(null);
    setStatusMessage(null);
    const supabase = createBrowserSupabaseClient();
    const voucherCode = `GDI-MERIT-${crypto.randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase()}`;
    try {
      const { error } = await supabase.from("vouchers").insert({
        student_id: voucherStudentId,
        code: voucherCode,
        value,
        is_used: false,
      });
      if (error) throw error;
      setStatusMessage(`Issued voucher ${voucherCode} (LKR ${value.toLocaleString()}).`);
      setVoucherStudentId("");
      await refreshData();
    } catch {
      setErrorMessage("Voucher could not be issued. Confirm administrator access and try again.");
    }
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Classroom Operations"
        title="QR Attendance Scanner & Voucher Desk"
        description="Scan student QR passes via webcam or handheld scanner, log attendance to Supabase, and issue merit/attendance vouchers."
      />

      {statusMessage ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 font-body text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      ) : null}

      {errorMessage ? (
        <div role="alert" className="rounded-xl border border-cherry/30 bg-cherry/10 p-4 font-body text-xs font-semibold text-cherry">
          {errorMessage}
        </div>
      ) : null}
      {!attendanceScannerEnabled ? (
        <p role="status" className="rounded-xl border border-amber-500/30 bg-amber-50 p-4 font-body text-xs text-amber-900">
          QR attendance is paused until the protected attendance routine and rate limits are verified in the hosted database.
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="gem-card space-y-5 p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <QrCode className="h-5 w-5 text-sapphire" />
              <h2 className="font-display text-lg font-bold text-nearblack">
                Classroom QR Scanner
              </h2>
            </div>

            <button
              type="button"
              disabled={!attendanceScannerEnabled}
              onClick={toggleWebcamScanner}
              className="btn-ghost !px-3.5 !py-2 !text-xs disabled:cursor-not-allowed disabled:opacity-50"
            >
              {cameraActive ? (
                <>
                  <CameraOff className="h-3.5 w-3.5" /> Stop Camera
                </>
              ) : (
                <>
                  <Camera className="h-3.5 w-3.5" /> Start Webcam QR
                </>
              )}
            </button>
          </div>

          <div
            id="gdi-qr-reader"
            className={`overflow-hidden rounded-xl border border-ash-mid bg-ash-light ${
              cameraActive ? "min-h-[260px]" : "hidden"
            }`}
          />

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void recordScanByPayload(qrInput);
            }}
            className="space-y-4"
          >
            <div>
              <label className="mb-1 block font-body text-xs font-semibold text-nearblack">
                Course Cohort (Optional)
              </label>
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="w-full rounded-lg border border-ash-mid bg-ash-light px-3 py-2 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
              >
                <option value="">General Campus Attendance</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={qrInput}
                disabled={!attendanceScannerEnabled}
                onChange={(e) => setQrInput(e.target.value)}
                placeholder="Scan or enter the opaque GDI attendance QR pass…"
                className="flex-1 rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-mono text-xs text-nearblack focus:border-sapphire focus:outline-none"
              />
              <button type="submit" disabled={!attendanceScannerEnabled} className="btn-gem-blue disabled:cursor-not-allowed disabled:opacity-50">
                Record Scan
              </button>
            </div>
          </form>

          <div className="space-y-2 border-t border-ash-light pt-4">
            <h3 className="font-body text-xs font-bold uppercase tracking-wider text-steel">
              Recent Classroom Scans
            </h3>
            {recentScans.length === 0 ? (
              <p className="font-body text-xs text-steel">
                No scans logged yet.
              </p>
            ) : (
              recentScans.map((scan) => (
                <div
                  key={scan.id}
                  className="flex items-center justify-between rounded-xl border border-ash-mid bg-ash-light/60 px-3.5 py-2.5 font-body text-xs"
                >
                  <span className="font-medium uppercase text-nearblack">
                    {scan.method} Scan · {scan.date}
                  </span>
                  <span className="text-steel">
                    {new Date(scan.created_at).toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {profile?.role === "admin" ? (
          <form
            onSubmit={handleIssueVoucher}
            className="gem-card space-y-4 p-6 lg:col-span-5"
          >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Gift className="h-5 w-5 text-cherry" />
              <h2 className="font-display text-lg font-bold text-nearblack">
                Issue Manual Voucher
              </h2>
            </div>
            <Badge tone="cherry">Rewards</Badge>
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-semibold text-nearblack">
              Recipient Student
            </label>
            <select
              required
              value={voucherStudentId}
              onChange={(e) => setVoucherStudentId(e.target.value)}
              className="w-full rounded-lg border border-ash-mid bg-ash-light px-3 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
            >
              <option value="">Choose student…</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.student_id_number} ({s.status})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-semibold text-nearblack">
              Credit Amount (LKR)
            </label>
            <input
              type="number"
              min={100}
              required
              value={voucherAmount}
              onChange={(e) => setVoucherAmount(e.target.value)}
              className="w-full rounded-lg border border-ash-mid bg-white px-3 py-2 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
            />
          </div>

            <button type="submit" className="btn-gem-red w-full">
              Issue Student Voucher
            </button>
          </form>
        ) : (
          <div role="status" className="gem-card p-6 text-sm text-steel lg:col-span-5">
            Voucher issuance is limited to administrators.
          </div>
        )}
      </div>
    </div>
  );
}
