"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge, SectionHeader, StatCard } from "@gdi/ui";

export default function MasterOsDashboardPage() {
  const [counts, setCounts] = useState({
    students: 0,
    pendingStudents: 0,
    courses: 0,
    attendance: 0,
    vouchers: 0,
    feedback: 0,
  });

  useEffect(() => {
    const supabase = createBrowserSupabaseClient();
    async function load() {
      const [
        studentsRes,
        pendingRes,
        coursesRes,
        attRes,
        vouchersRes,
        feedRes,
      ] = await Promise.all([
        supabase.from("students").select("id", { count: "exact", head: true }),
        supabase
          .from("students")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending"),
        supabase.from("courses").select("id", { count: "exact", head: true }),
        supabase
          .from("attendance")
          .select("id", { count: "exact", head: true }),
        supabase.from("vouchers").select("id", { count: "exact", head: true }),
        supabase
          .from("feedback_posts")
          .select("id", { count: "exact", head: true })
          .eq("is_live", true),
      ]);

      setCounts({
        students: studentsRes.count ?? 0,
        pendingStudents: pendingRes.count ?? 0,
        courses: coursesRes.count ?? 0,
        attendance: attRes.count ?? 0,
        vouchers: vouchersRes.count ?? 0,
        feedback: feedRes.count ?? 0,
      });
    }

    void load();
  }, []);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Badge tone="sapphire">Phase 1 · Live Telemetry</Badge>
        <SectionHeader
          eyebrow="GDI Master OS"
          title="Ecosystem Command Overview"
          description="Real-time KPIs across student admissions, QR classroom scans, voucher milestones, and live feedback broadcasts."
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Registered Students"
          value={String(counts.students)}
          sublabel={`${counts.pendingStudents} awaiting approval`}
        />
        <StatCard
          label="Active Courses"
          value={String(counts.courses)}
          sublabel="6 accredited course formats"
        />
        <StatCard
          label="QR Attendance Scans"
          value={String(counts.attendance)}
          sublabel="Logged via Master OS scanner"
        />
        <StatCard
          label="Issued Vouchers"
          value={String(counts.vouchers)}
          sublabel="Auto-unlocked + manual awards"
        />
        <StatCard
          label="Live Feedback Posts"
          value={String(counts.feedback)}
          sublabel="Streaming to all 3 public apps"
        />
        <StatCard
          label="Phase 2 / 3 Modules"
          value="Ready"
          sublabel="Service Hub & VR Shop tables provisioned"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            href: "/academy/students",
            title: "Approve & Manage Students",
            desc: "Review new registrations, inspect QR codes, and approve/reject student accounts.",
          },
          {
            href: "/academy/attendance",
            title: "Launch Classroom QR Scanner",
            desc: "Scan student QR passes via webcam or manual code entry to record attendance and issue vouchers.",
          },
          {
            href: "/feedback",
            title: "Publish Realtime Broadcast",
            desc: "Post announcements and moderate live feedback across Academy, Service Hub, and Online Shop.",
          },
        ].map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="gem-card gem-card-interactive p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-nearblack">
                {card.title}
              </h3>
              <ArrowUpRight className="h-4 w-4 text-sapphire" />
            </div>
            <p className="mt-2 font-body text-xs leading-relaxed text-steel">
              {card.desc}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
