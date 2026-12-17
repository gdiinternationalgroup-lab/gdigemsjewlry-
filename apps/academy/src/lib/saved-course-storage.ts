import { COURSES } from "./courses";

export const SAVED_COURSES_STORAGE_KEY = "gdi-academy:saved-courses:v1";
const VALID_SLUGS = new Set(COURSES.map((course) => course.slug));

export function parseSavedCourseSlugs(rawValue: string | null): string[] {
  if (!rawValue) return [];

  try {
    const parsed: unknown = JSON.parse(rawValue);
    if (!Array.isArray(parsed)) return [];

    return [...new Set(parsed)].filter(
      (value): value is string =>
        typeof value === "string" && VALID_SLUGS.has(value),
    );
  } catch {
    return [];
  }
}
