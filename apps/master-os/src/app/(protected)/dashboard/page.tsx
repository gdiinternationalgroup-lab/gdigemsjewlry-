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
  });

  useEffect(() => {
    const supabase = createBrowserSupabaseClient();
    async function load() {
      const [
        studentsRes,
        pendingRes,
        coursesRes,
      ] = await Promise.all([
        supabase.from("students").select("id", { count: "exact", head: true }),
        supabase
          .from("students")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending"),
        supabase.from("courses").select("id", { count: "exact", head: true }).eq("is_active", true),
      ]);

      setCounts({
        students: studentsRes.count ?? 0,
        pendingStudents: pendingRes.count ?? 0,
        courses: coursesRes.count ?? 0,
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
          description="Student admissions and course information for Core Release 01."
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
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            href: "/academy/students",
            title: "Approve & Manage Students",
            desc: "Review new registrations and approve or reject student accounts.",
          },
          {
            href: "/academy/courses",
            title: "Manage Courses",
            desc: "Review and publish Academy courses.",
          },
          {
            href: "/academy/library",
            title: "Library",
            desc: "Review library content within your authorized role.",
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
