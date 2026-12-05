"use client";

import { useState } from "react";
import type { Course, CourseCategory } from "@gdi/supabase";
import { CourseCard } from "@/components/CourseCard";

const CATEGORY_TABS: Array<{ id: "all" | CourseCategory; label: string }> = [
  { id: "all", label: "All Courses" },
  { id: "online", label: "Online Courses" },
  { id: "20-day", label: "20-Day Courses" },
  { id: "full-time", label: "Full-Time Courses" },
  { id: "weekend", label: "Weekend Courses" },
  { id: "residential", label: "Residential (Boarding) Courses" },
  { id: "vip-1-on-1", label: "Individual / VIP 1-on-1 Courses" },
];

export function CourseExplorer({ courses }: { courses: Course[] }) {
  const [selected, setSelected] = useState<"all" | CourseCategory>("all");

  const filtered =
    selected === "all"
      ? courses
      : courses.filter((course) => course.category === selected);

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap justify-center gap-2.5">
        {CATEGORY_TABS.map((tab) => {
          const active = selected === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelected(tab.id)}
              className={`rounded-xl px-4 py-2.5 font-display text-xs font-semibold transition sm:text-[13px] ${
                active
                  ? "btn-gem-blue !px-5 !py-2.5 !text-xs"
                  : "border border-ash-mid bg-white text-nearblack shadow-sm hover:border-sapphire/40 hover:text-sapphire-deep"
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
        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}
