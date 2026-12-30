import { describe, expect, it } from "vitest";
import { planCourseIdentityReview } from "../../../packages/academy-content/src/course-reconciliation";

describe("offline course identity review", () => {
  it("returns review-only classifications and never changes input records", () => {
    const source = [{ id: "a", slug: " Intro " }, { id: "b", slug: "Gems" }, { id: "c", slug: null }];
    const target = [{ id: "a", slug: "intro" }, { id: "other", slug: "gems" }];
    const snapshot = JSON.stringify({ source, target });
    expect(planCourseIdentityReview(source, target)).toEqual([
      { sourceIndex: 0, targetIndexes: [0], status: "id_review" },
      { sourceIndex: 1, targetIndexes: [1], status: "slug_review" },
      { sourceIndex: 2, targetIndexes: [], status: "unmatched_review" },
    ]);
    expect(JSON.stringify({ source, target })).toBe(snapshot);
  });
  it("flags duplicate source or target identities instead of merging", () => {
    expect(planCourseIdentityReview([{ id: "a", slug: "same" }, { id: "b", slug: " SAME " }], [])).toMatchObject([{ status: "source_conflict" }, { status: "source_conflict" }]);
    expect(planCourseIdentityReview([{ id: "a", slug: "same" }], [{ id: "x", slug: "same" }, { id: "y", slug: "same" }])[0].status).toBe("target_conflict");
    expect(planCourseIdentityReview([{ id: "", slug: null }], [])[0].status).toBe("source_conflict");
  });
  it("flags conflicting ID and slug identities for manual review", () => {
    expect(planCourseIdentityReview([{ id: "a", slug: "same" }], [{ id: "a", slug: "other" }, { id: "b", slug: "same" }])[0]).toEqual({ sourceIndex: 0, targetIndexes: [0, 1], status: "identity_conflict" });
    expect(planCourseIdentityReview([{ id: "a", slug: "first" }], [{ id: "a", slug: "different" }])[0].status).toBe("identity_conflict");
  });
  it("does not match blank slugs against each other", () => {
    expect(planCourseIdentityReview([{ id: "a", slug: " " }], [{ id: "b", slug: null }])[0]).toEqual({ sourceIndex: 0, targetIndexes: [], status: "unmatched_review" });
  });
});
