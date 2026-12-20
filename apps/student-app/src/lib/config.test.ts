import { describe, expect, it } from "vitest";
import { isApprovedStagingUrl, safePublicWebsiteUrl } from "./config";

describe("student staging project guard", () => {
  it("accepts only the exact HTTPS staging origin", () => {
    expect(isApprovedStagingUrl("https://qxzraecsywjqefjzsmca.supabase.co")).toBe(true);
    for (const value of [undefined, "", "http://qxzraecsywjqefjzsmca.supabase.co", "https://qxzraecsywjqefjzsmca.supabase.co.evil.test", "https://qxzraecsywjqefjzsmca.supabase.co:444", "https://qxzraecsywjqefjzsmca.supabase.co/other", "https://qxzraecsywjqefjzsmca.supabase.co?bad=1", "https://other.supabase.co"]) {
      expect(isApprovedStagingUrl(value)).toBe(false);
    }
  });
});

describe("public website configuration", () => {
  it("allows only HTTPS without embedded credentials", () => {
    expect(safePublicWebsiteUrl("https://example.test/academy")).toBe("https://example.test/academy");
    for (const value of [undefined, "javascript:alert(1)", "http://example.test", "https://user:pass@example.test", "not a url"]) expect(safePublicWebsiteUrl(value)).toBeNull();
  });
});
