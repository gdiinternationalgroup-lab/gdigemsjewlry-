import { afterEach, describe, expect, it, vi } from "vitest";
import { getSupabaseEnv, isSupabaseConfigured, matchesExpectedSupabaseProject } from "./env";

const project = "abcdefghijklmnopqrst";
const origin = `https://${project}.supabase.co`;
afterEach(() => vi.unstubAllEnvs());

describe("optional Supabase project binding", () => {
  it("accepts the exact expected origin and rejects misleading URLs", () => {
    expect(matchesExpectedSupabaseProject(origin, project)).toBe(true);
    for (const url of [undefined, "", `http://${project}.supabase.co`, `${origin}.evil.test`, `${origin}:444`, `${origin}/path`, `${origin}?x=1`, `https://user:pass@${project}.supabase.co`, "https://other.supabase.co"]) {
      expect(matchesExpectedSupabaseProject(url, project)).toBe(false);
    }
    expect(matchesExpectedSupabaseProject(origin, "INVALID")).toBe(false);
    expect(matchesExpectedSupabaseProject("https://legacy.example", undefined)).toBe(true);
  });
  it("fails closed when configured project and expected project differ", () => {
    vi.stubEnv("NEXT_PUBLIC_GDI_EXPECTED_SUPABASE_PROJECT_REF", project);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://wrong.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "synthetic-public");
    expect(isSupabaseConfigured()).toBe(false);
    expect(() => getSupabaseEnv()).toThrow(/does not match/);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", origin);
    expect(isSupabaseConfigured()).toBe(true);
    expect(getSupabaseEnv()).toEqual({ url: origin, anonKey: "synthetic-public" });
  });
});
