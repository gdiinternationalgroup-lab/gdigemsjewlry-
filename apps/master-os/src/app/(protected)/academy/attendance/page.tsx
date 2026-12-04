"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, CheckCircle2, Gift, QrCode } from "lucide-react";
import { useSupabaseAuth } from "@gdi/auth";
import type { Attendance, Course, Student } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge, SectionHeader } from "@gdi/ui";

export default function MasterOsAttendancePage() {
  const { user } = useSupabaseAuth();
  const [qrInput, setQrInput] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [recentScans, setRecentScans] = useState<Attendance[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);

  const scannerRef = useRef<{ stop: () => Promise<void> } | null>(null);

  // Manual Voucher Form
  const [voucherStudentId, setVoucherStudentId] = useState("");
  const [voucherAmount, setVoucherAmount] = useState("2500");

  async function refreshData() {
    const supabase = createBrowserSupabaseClient();
    const [coursesRes, studentsRes, scansRes] = await Promise.all([
      supabase
        .from("courses")
        .select("*")
        .order("title", { ascending: true }),
      supabase
        .from("students")
        .select("*")
        .order("enrolled_at", { ascending: false }),
      supabase
        .from("attendance")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(12),
    ]);

    setCourses(coursesRes.data ?? []);
    setStudents(studentsRes.data ?? []);
    setRecentScans(scansRes.data ?? []);
  }

  useEffect(() => {
    void refreshData();
    return () => {
      if (scannerRef.current) {
        void scannerRef.current.stop().catch(() => undefined);
      }
    };
  }, []);

  async function recordScanByPayload(
    rawCode: string,
    method: "qr" | "manual" = "qr"
  ) {
    const code = rawCode.trim();
    if (!code) return;

    setStatusMessage(null);
    setErrorMessage(null);

    const supabase = createBrowserSupabaseClient();
    const { data: student } = await supabase
      .from("students")
      .select("*")
      .or(`qr_code.eq.${code},student_id_number.eq.${code}`)
      .maybeSingle();

    if (!student) {
      setErrorMessage(`No student matched QR/code "${code}".`);
      return;
    }

    const { error } = await supabase.from("attendance").insert({
      student_id: student.id,
      course_id: selectedCourseId || null,
      scanned_by_teacher_id: user?.id ?? null,
      method,
    });

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setStatusMessage(
      `Recorded attendance for ${student.student_id_number}! (Every 5th scan automatically triggers a reward voucher.)`
    );
    setQrInput("");
    await refreshData();
  }

  async function toggleWebcamScanner() {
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
          void recordScanByPayload(decodedText, "qr");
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
    if (!voucherStudentId) return;

    const supabase = createBrowserSupabaseClient();
    const randomCode = `GDI-MERIT-${Math.random()
      .toString(36)
      .slice(2, 8)
      .toUpperCase()}`;

    const { error } = await supabase.from("vouchers").insert({
      student_id: voucherStudentId,
      code: randomCode,
      value: Number(voucherAmount),
      is_used: false,
    });

    if (error) {
      setErrorMessage(error.message);
    } else {
      setStatusMessage(
        `Issued voucher ${randomCode} (LKR ${Number(voucherAmount).toLocaleString()}).`
      );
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
        <div className="rounded-xl border border-cherry/30 bg-cherry/10 p-4 font-body text-xs font-semibold text-cherry">
          {errorMessage}
        </div>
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
              onClick={toggleWebcamScanner}
              className="btn-ghost !px-3.5 !py-2 !text-xs"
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
              void recordScanByPayload(qrInput, "manual");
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
                onChange={(e) => setQrInput(e.target.value)}
                placeholder="Scan or enter QR / Student Code (e.g. GDI-2026-1001)…"
                className="flex-1 rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-mono text-xs text-nearblack focus:border-sapphire focus:outline-none"
              />
              <button type="submit" className="btn-gem-blue">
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
      </div>
    </div>
  );
}
