import { COURSES } from "@gdi/academy-content/courses";

/** Browser-local public course slugs only; no personal or academic records. */
export const COURSE_BOOKMARK_KEY = "gdi-student:course-bookmarks:v1";
export function parseBookmarks(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const valid = new Set(COURSES.map((course) => course.slug));
    return [...new Set(data)].filter((item): item is string => typeof item === "string" && valid.has(item));
  } catch { return []; }
}
