import { describe, expect, it } from "vitest";
import { getMobileAppOrigin } from "./mobile-app-url";
describe("mobile app link configuration", () => {
  it("only allows an explicitly configured HTTPS origin", () => {
    expect(getMobileAppOrigin("https://student.example.test/")).toBe("https://student.example.test");
    for (const value of [undefined, "", "http://student.example.test", "https://user:pass@student.example.test", "https://student.example.test/path", "https://student.example.test/?key=1", "javascript:alert(1)"]) expect(getMobileAppOrigin(value)).toBeNull();
  });
});
