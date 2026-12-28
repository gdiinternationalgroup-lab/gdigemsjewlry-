import { describe, expect, it } from "vitest";
import { COURSE_BOOKMARK_KEY, parseBookmarks } from "./course-bookmarks";

describe("student course bookmarks", () => {
  it("retains only known unique public outline slugs", () => {
    expect(parseBookmarks(JSON.stringify(["gem-trading", "gem-trading", "not-a-course", null, "jewellery-cad-cam"]))).toEqual(["gem-trading", "jewellery-cad-cam"]);
  });
  it.each([null, "", "garbage", "{}", "42", "null"])("ignores invalid saved data %s", (value) => {
    expect(parseBookmarks(value)).toEqual([]);
  });
  it("uses an isolated versioned key", () => expect(COURSE_BOOKMARK_KEY).toBe("gdi-student:course-bookmarks:v1"));
});
