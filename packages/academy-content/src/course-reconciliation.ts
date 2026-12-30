/**
 * Offline migration planning only. Never writes records, resolves conflicts,
 * or establishes that either course is authoritative or safe to publish.
 * Row indexes are returned instead of IDs/content to reduce accidental logging.
 */
export type CourseIdentity = { id: string; slug: string | null };
export type CourseMatchStatus = "source_conflict" | "target_conflict" | "identity_conflict" | "id_review" | "slug_review" | "unmatched_review";
export type CourseMatch = { sourceIndex: number; targetIndexes: number[]; status: CourseMatchStatus };

function normalizedId(value: string): string { return value.trim(); }
function normalizedSlug(value: string | null): string { return value?.trim().toLowerCase() ?? ""; }
function indexBy<T>(rows: T[], value: (row: T) => string): Map<string, number[]> {
  const map = new Map<string, number[]>();
  rows.forEach((row, index) => {
    const key = value(row);
    if (!key) return;
    map.set(key, [...(map.get(key) ?? []), index]);
  });
  return map;
}

export function planCourseIdentityReview(source: CourseIdentity[], target: CourseIdentity[]): CourseMatch[] {
  const sourceIds = indexBy(source, row => normalizedId(row.id));
  const sourceSlugs = indexBy(source, row => normalizedSlug(row.slug));
  const targetIds = indexBy(target, row => normalizedId(row.id));
  const targetSlugs = indexBy(target, row => normalizedSlug(row.slug));
  return source.map((course, sourceIndex) => {
    const id = normalizedId(course.id);
    const slug = normalizedSlug(course.slug);
    const byId = targetIds.get(id) ?? [];
    const bySlug = slug ? targetSlugs.get(slug) ?? [] : [];
    const targetIndexes = [...new Set([...byId, ...bySlug])].sort((a, b) => a - b);
    if (!id || (sourceIds.get(id)?.length ?? 0) > 1 || (slug && (sourceSlugs.get(slug)?.length ?? 0) > 1)) {
      return { sourceIndex, targetIndexes, status: "source_conflict" };
    }
    if (byId.length > 1 || bySlug.length > 1) return { sourceIndex, targetIndexes, status: "target_conflict" };
    if (byId.length && bySlug.length && byId[0] !== bySlug[0]) return { sourceIndex, targetIndexes, status: "identity_conflict" };
    if (byId.length) {
      const matchedSlug = normalizedSlug(target[byId[0]].slug);
      if (slug && matchedSlug && slug !== matchedSlug) return { sourceIndex, targetIndexes, status: "identity_conflict" };
      return { sourceIndex, targetIndexes, status: "id_review" };
    }
    return { sourceIndex, targetIndexes, status: bySlug.length ? "slug_review" : "unmatched_review" };
  });
}
