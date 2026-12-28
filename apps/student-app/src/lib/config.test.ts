import { describe, expect, it } from "vitest";
import { isApprovedStagingUrl, isStudentBackendConfigured, safePublicWebsiteUrl } from "./config";

describe("student staging project guard", () => {
  it("accepts only the exact HTTPS staging origin", () => {
    expect(isApprovedStagingUrl("https://qxzraecsywjqefjzsmca.supabase.co")).toBe(true);
    for (const value of [undefined, "", "http://qxzraecsywjqefjzsmca.supabase.co", "https://qxzraecsywjqefjzsmca.supabase.co.evil.test", "https://qxzraecsywjqefjzsmca.supabase.co:444", "https://qxzraecsywjqefjzsmca.supabase.co/other", "https://qxzraecsywjqefjzsmca.supabase.co?bad=1", "https://other.supabase.co"]) {
      expect(isApprovedStagingUrl(value)).toBe(false);
    }
  });
  it("requires explicit retained reference and opt-in before any backend use", () => {
    const url = "https://qxzraecsywjqefjzsmca.supabase.co";
    const ref = "qxzraecsywjqefjzsmca";
    expect(isStudentBackendConfigured("true", url, ref, "sb_publishable_synthetic")).toBe(true);
    expect(isStudentBackendConfigured("true", url, undefined, "sb_publishable_synthetic")).toBe(false);
    expect(isStudentBackendConfigured("true", url, "other", "sb_publishable_synthetic")).toBe(false);
    expect(isStudentBackendConfigured("false", url, ref, "sb_publishable_synthetic")).toBe(false);
    expect(isStudentBackendConfigured("true", "https://other.supabase.co", ref, "sb_publishable_synthetic")).toBe(false);
    expect(isStudentBackendConfigured("true", url, ref, " ")).toBe(false);
  });
});

describe("public website configuration", () => {
  it("allows only HTTPS without embedded credentials", () => {
    expect(safePublicWebsiteUrl("https://example.test/academy")).toBe("https://example.test/academy");
    for (const value of [undefined, "javascript:alert(1)", "http://example.test", "https://user:pass@example.test", "not a url"]) expect(safePublicWebsiteUrl(value)).toBeNull();
  });
});
