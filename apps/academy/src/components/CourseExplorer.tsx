"use client";

import { useState } from "react";
import { CourseCard } from "@/components/CourseCard";
import { COURSE_CATEGORIES, type AcademyCourse, type CourseCategory } from "@/lib/courses";

const CATEGORY_TABS: Array<{ id: "all" | CourseCategory; label: string }> = [
  { id: "all", label: "All disciplines" },
  ...COURSE_CATEGORIES.map((category) => ({ id: category, label: category })),
];

export function CourseExplorer({ courses }: { courses: readonly AcademyCourse[] }) {
  const [selected, setSelected] = useState<"all" | CourseCategory>("all");
  const filtered = selected === "all"
    ? courses
    : courses.filter((course) => course.category === selected);

  return (
    <div className="space-y-8">
      <div className="flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Filter course outlines by discipline">
        {CATEGORY_TABS.map((tab) => {
          const active = selected === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelected(tab.id)}
              aria-pressed={active}
              className={`filter-chip ${active ? "is-active" : ""}`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="catalogue-empty p-10 text-center text-sm text-steel">
          No course outlines are available in this discipline.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((course) => <CourseCard key={course.slug} course={course} />)}
        </div>
      )}
    </div>
  );
}
