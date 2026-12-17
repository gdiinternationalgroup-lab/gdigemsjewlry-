import { describe, expect, it } from "vitest";
import { parseSavedCourseSlugs, SAVED_COURSES_STORAGE_KEY } from "./saved-course-storage";

describe("local saved-course storage", () => {
  it("uses a versioned local-only storage key", () => {
    expect(SAVED_COURSES_STORAGE_KEY).toBe("gdi-academy:saved-courses:v1");
  });

  it("accepts only unique slugs for courses in the supplied guide", () => {
    expect(parseSavedCourseSlugs(JSON.stringify([
      "gem-trading",
      "gem-trading",
      "unknown-course",
      42,
      null,
      "jewellery-cad-cam",
    ]))).toEqual(["gem-trading", "jewellery-cad-cam"]);
  });

  it.each([null, "", "not-json", "{}", "42", "null"]) (
    "returns an empty saved list for invalid stored value %s",
    (value) => {
      expect(parseSavedCourseSlugs(value)).toEqual([]);
    },
  );
});
