"use client";

import { Bookmark, BookmarkCheck } from "lucide-react";
import { useSavedCourses } from "@/components/SavedCoursesProvider";

type CourseSaveButtonProps = {
  slug: string;
  courseTitle: string;
  variant?: "icon" | "label";
  className?: string;
};

export function CourseSaveButton({
  slug,
  courseTitle,
  variant = "icon",
  className = "",
}: CourseSaveButtonProps) {
  const { ready, isSaved, toggleSaved } = useSavedCourses();
  const saved = isSaved(slug);
  const label = saved ? "Remove saved course" : "Save course";
  const Icon = saved ? BookmarkCheck : Bookmark;

  return (
    <button
      type="button"
      className={`course-save-button ${saved ? "is-saved" : ""} ${className}`.trim()}
      aria-label={`${label}: ${courseTitle}`}
      aria-pressed={saved}
      aria-busy={!ready}
      disabled={!ready}
      onClick={() => toggleSaved(slug)}
      title={saved ? "Remove from saved courses" : "Save this course"}
    >
      <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
      {variant === "label" ? (
        <span>{saved ? "Saved for later" : "Save course"}</span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </button>
  );
}
