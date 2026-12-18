"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Bookmark, Search, SlidersHorizontal, X } from "lucide-react";
import { CourseCard } from "@/components/CourseCard";
import { useSavedCourses } from "@/components/SavedCoursesProvider";
import {
  COURSE_CATEGORIES,
  COURSES,
  filterCourses,
  type CourseCategory,
} from "@/lib/courses";

export function CourseCatalogue() {
  const searchParams = useSearchParams();
  const { savedCourseSlugs, savedCount, clearSaved } = useSavedCourses();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CourseCategory | "All disciplines">(
    "All disciplines",
  );
  const [savedOnly, setSavedOnly] = useState(false);

  useEffect(() => {
    setSavedOnly(searchParams.get("saved") === "1");
    const requestedCategory = searchParams.get("category");
    const matchedCategory = COURSE_CATEGORIES.find((item) => item === requestedCategory);
    setCategory(matchedCategory ?? "All disciplines");
  }, [searchParams]);

  const visibleCourses = useMemo(
    () =>
      filterCourses({
        query,
        category,
        savedOnly,
        savedSlugs: savedCourseSlugs,
      }),
    [query, category, savedOnly, savedCourseSlugs],
  );

  function resetFilters() {
    setQuery("");
    setCategory("All disciplines");
    setSavedOnly(false);
    window.history.replaceState(null, "", "/courses");
  }

  function updateCategory(nextCategory: CourseCategory | "All disciplines") {
    setCategory(nextCategory);
    const url = new URL(window.location.href);
    if (nextCategory === "All disciplines") url.searchParams.delete("category");
    else url.searchParams.set("category", nextCategory);
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }

  function toggleSavedOnly() {
    const next = !savedOnly;
    setSavedOnly(next);
    const url = new URL(window.location.href);
    if (next) url.searchParams.set("saved", "1");
    else url.searchParams.delete("saved");
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }

  return (
    <div className="space-y-8">
      <section className="catalogue-controls" aria-label="Find a course">
        <label className="catalogue-search">
          <Search className="h-5 w-5 shrink-0 text-sapphire" aria-hidden="true" />
          <span className="sr-only">Search course titles and topics</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search a course, topic or skill…"
            aria-label="Search course titles and topics"
          />
          {query ? (
            <button
              type="button"
              className="catalogue-clear-search"
              aria-label="Clear search"
              onClick={() => setQuery("")}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </label>

        <button
          type="button"
          className={`catalogue-saved-toggle ${savedOnly ? "is-active" : ""}`}
          aria-pressed={savedOnly}
          onClick={toggleSavedOnly}
        >
          <Bookmark className="h-4 w-4" aria-hidden="true" />
          Saved courses
          <span className="catalogue-count">{savedCount}</span>
        </button>
      </section>

      <section aria-labelledby="discipline-filter-heading" className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-steel">
          <SlidersHorizontal className="h-4 w-4 text-sapphire-deep" aria-hidden="true" />
          <h2 id="discipline-filter-heading">Browse by discipline</h2>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Filter courses by discipline">
          {["All disciplines", ...COURSE_CATEGORIES].map((item) => {
            const selected = category === item;
            return (
              <button
                key={item}
                type="button"
                className={`filter-chip ${selected ? "is-active" : ""}`}
                aria-pressed={selected}
                onClick={() => updateCategory(item as CourseCategory | "All disciplines")}
              >
                {item}
              </button>
            );
          })}
        </div>
      </section>

      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-blueash-mid pb-4">
        <p className="text-sm text-steel" aria-live="polite" role="status">
          <span className="font-semibold text-nearblack">{visibleCourses.length}</span>{" "}
          {visibleCourses.length === 1 ? "course outline" : "course outlines"}
          {savedOnly ? " saved in this browser" : " in the supplied guide"}
        </p>
        {(query || category !== "All disciplines" || savedOnly) && (
          <button type="button" className="catalogue-clear-filters text-xs font-semibold text-sapphire-deep underline underline-offset-4" onClick={resetFilters}>
            Clear filters
          </button>
        )}
      </div>

      {visibleCourses.length ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 xl:gap-6">
          {visibleCourses.map((course) => (
            <CourseCard key={course.slug} course={course} />
          ))}
        </div>
      ) : (
        <section className="catalogue-empty" aria-live="polite">
          <div className="catalogue-empty__mark" aria-hidden="true">
            <Bookmark className="h-6 w-6" />
          </div>
          <h2 className="font-editorial text-2xl text-nearblack">
            {savedOnly && savedCount === 0
              ? "Your saved list is ready"
              : "No matching course outlines"}
          </h2>
          <p className="max-w-md text-sm leading-6 text-steel">
            {savedOnly && savedCount === 0
              ? "Use the bookmark on any course card to keep a private list in this browser. Nothing is sent to GDI or stored in an account."
              : "Try another title or topic, or clear the selected filters to return to the complete course guide."}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {savedOnly && savedCount > 0 ? (
              <button type="button" className="btn-jewel btn-jewel--light" onClick={clearSaved}>
                Remove all saved courses
              </button>
            ) : null}
            <button type="button" className="btn-jewel btn-jewel--light" onClick={resetFilters}>
              Show all 12 courses
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
