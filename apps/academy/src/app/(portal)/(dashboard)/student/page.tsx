"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, GraduationCap, QrCode, Smartphone } from "lucide-react";
import { useSupabaseAuth } from "@gdi/auth";
import { getSafeHttpsUrl, type Course, type Enrollment, type Student } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge, StatCard } from "@gdi/ui";
import { studentQrEnabled } from "@/lib/features";

interface EnrollmentWithCourse extends Enrollment {
  courses: Course | null;
}

type StudentOverviewRecord = Pick<
  Student,
  "id" | "profile_id" | "student_id_number" | "status" | "enrolled_at"
>;

export default function StudentOverviewPage() {
  const { user } = useSupabaseAuth();
  const [student, setStudent] = useState<StudentOverviewRecord | null>(null);
  const [enrollments, setEnrollments] = useState<EnrollmentWithCourse[]>([]);
  const [attendanceCount, setAttendanceCount] = useState(0);
  const [voucherCount, setVoucherCount] = useState(0);

  const apkUrl = getSafeHttpsUrl(process.env.NEXT_PUBLIC_COMPANION_APK_URL);

  useEffect(() => {
    if (!user) return;
    const supabase = createBrowserSupabaseClient();

    async function load() {
      const { data: studentRow } = await supabase
        .from("students")
        .select("id,profile_id,student_id_number,status,enrolled_at")
        .eq("profile_id", user!.id)
        .maybeSingle();

      setStudent(studentRow ?? null);

      if (studentRow) {
        const [enrollRes, attRes, voucherRes] = await Promise.all([
          supabase
            .from("enrollments")
            .select("*, courses(*)")
            .eq("student_id", studentRow.id),
          supabase
            .from("attendance")
            .select("id", { count: "exact", head: true })
            .eq("student_id", studentRow.id),
          supabase
            .from("vouchers")
            .select("id", { count: "exact", head: true })
            .eq("student_id", studentRow.id),
        ]);

        setEnrollments((enrollRes.data as EnrollmentWithCourse[]) ?? []);
        setAttendanceCount(attRes.count ?? 0);
        setVoucherCount(voucherRes.count ?? 0);
      }
    }

    void load();
  }, [user]);

  return (
    <div className="space-y-8">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Student ID"
          value={student?.student_id_number ?? "Pending"}
          sublabel={`Status: ${student?.status ?? "active"}`}
        />
        <StatCard
          label="Enrolled Courses"
          value={String(enrollments.length)}
          sublabel="Active GDI programs"
        />
        <StatCard
          label="QR Scans Logged"
          value={String(attendanceCount)}
          sublabel="5 scans = automatic voucher"
        />
        <StatCard
          label="Vouchers Earned"
          value={String(voucherCount)}
          sublabel="Redeemable across GDI"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="gem-card space-y-5 p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-nearblack">
              My Enrolled Courses
            </h2>
            <Link
              href="/courses"
              className="font-body text-xs font-bold uppercase tracking-wider text-sapphire hover:underline"
            >
              Browse Catalog →
            </Link>
          </div>

          {enrollments.length === 0 ? (
            <div className="rounded-xl border border-ash-mid bg-ash-light p-6 text-center font-body text-sm text-steel">
              You have not enrolled in a course yet.{" "}
              <Link
                href="/courses"
                className="font-semibold text-sapphire hover:underline"
              >
                Choose a course to get started →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {enrollments.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ash-mid bg-ash-light/60 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <GraduationCap className="h-4 w-4 text-sapphire" />
                      <span className="font-body text-sm font-semibold text-nearblack">
                        {item.courses?.title ?? "GDI Program"}
                      </span>
                    </div>
                    <p className="mt-1 font-body text-xs text-steel">
                      Enrolled {new Date(item.enrolled_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone="emerald">{item.status}</Badge>
                    {item.courses ? (
                      <Link
                        href={`/courses/${item.courses.slug ?? item.courses.id}`}
                        className="font-body text-xs font-bold text-sapphire hover:underline"
                      >
                        Open →
                      </Link>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="gem-card space-y-4 p-6">
            <div className="flex items-center gap-2 text-sapphire-deep">
              <QrCode className="h-5 w-5 text-sapphire" />
              <h3 className="font-display text-lg font-bold">
                Classroom QR Attendance Pass
              </h3>
            </div>
            <p className="font-body text-xs leading-relaxed text-steel">
              Once secure passes are available, present yours at GDI reception
              or the microscope lab scanner to record attendance.
            </p>
            {studentQrEnabled ? (
              <Link href="/student/qr" className="btn-gem-blue !px-5 !py-2.5 !text-xs">
                View &amp; Download QR Pass →
              </Link>
            ) : (
              <p role="status" className="rounded-xl border border-amber-500/30 bg-amber-50 p-3 font-body text-xs text-amber-900">
                QR passes are temporarily paused while private access controls are verified.
              </p>
            )}
          </div>

          <div className="gem-card space-y-4 p-6">
            <div className="flex items-center gap-2 text-nearblack">
              <Smartphone className="h-5 w-5 text-cherry" />
              <h3 className="font-display text-lg font-bold">
                GDI Mobile Companion App (APK)
              </h3>
            </div>
            <p className="font-body text-xs leading-relaxed text-steel">
              Install the Android Companion App to carry your offline QR pass,
              class alerts, and live GDI announcements.
            </p>
            {apkUrl ? (
              <a
                href={apkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gem-red !px-5 !py-2.5 !text-xs"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download Companion APK</span>
              </a>
            ) : (
              <p className="text-xs text-steel">Companion app downloads are not configured for this environment.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
