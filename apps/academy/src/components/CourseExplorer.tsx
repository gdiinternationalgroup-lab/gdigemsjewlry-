"use client";

import { useState } from "react";
import type { Course, CourseCategory } from "@gdi/supabase";
import { CourseCard } from "@/components/CourseCard";

const CATEGORY_TABS: Array<{ id: "all" | CourseCategory; label: string }> = [
  { id: "all", label: "All Programs" },
  { id: "online", label: "Online Courses" },
  { id: "20-day", label: "20-Day Courses" },
  { id: "full-time", label: "Full-Time Courses" },
  { id: "weekend", label: "Weekend Courses" },
  { id: "residential", label: "Residential (Boarding)" },
  { id: "vip-1-on-1", label: "VIP 1-on-1" },
];

export function CourseExplorer({ courses }: { courses: Course[] }) {
  const [selected, setSelected] = useState<"all" | CourseCategory>("all");

  const filtered =
    selected === "all"
      ? courses
      : courses.filter((course) => course.category === selected);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap justify-center gap-2.5">
        {CATEGORY_TABS.map((tab) => {
          const active = selected === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelected(tab.id)}
              className={`rounded-lg px-4 py-2 font-body text-xs font-semibold tracking-wide transition sm:text-sm ${
                active
                  ? "bg-gem-blue text-white shadow-gem-blue"
                  : "border border-ash-mid bg-ash-light text-steel hover:border-sapphire/50 hover:text-sapphire-deep"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="gem-card p-10 text-center font-body text-sm text-steel">
          No active programs in this category right now.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}
