import { describe, expect, it } from "vitest";
import { assertConnectedReleaseEnv, assertSafePublicEnv } from "../../../scripts/check-public-env.mjs";

function syntheticJwt(role: string) {
  return ["e30", Buffer.from(JSON.stringify({ role })).toString("base64url"), "synthetic"].join(".");
}

describe("public Next.js build environment guard", () => {
  it("rejects a secret key in a browser-facing variable without exposing it", () => {
    const fake = "sb_secret_synthetic_only";
    expect(() => assertSafePublicEnv({ NEXT_PUBLIC_SUPABASE_ANON_KEY: fake })).toThrow(/privileged credential/);
    try { assertSafePublicEnv({ NEXT_PUBLIC_SUPABASE_ANON_KEY: fake }); } catch (error) {
      expect(String(error)).not.toContain(fake);
    }
  });
  it("rejects synthetic legacy privileged JWT payloads", () => {
    for (const role of ["service_role", "supabase_admin"]) {
      expect(() => assertSafePublicEnv({ NEXT_PUBLIC_SUPABASE_ANON_KEY: syntheticJwt(role) })).toThrow();
    }
  });
  it("rejects obviously privileged public variable names", () => {
    expect(() => assertSafePublicEnv({ NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY: "synthetic" })).toThrow();
    expect(() => assertSafePublicEnv({ NEXT_PUBLIC_RESEND_API_KEY: "synthetic" })).toThrow();
  });
  it("allows public key forms, placeholders and server-only names", () => {
    expect(() => assertSafePublicEnv({ NEXT_PUBLIC_SUPABASE_ANON_KEY: syntheticJwt("anon") })).not.toThrow();
    expect(() => assertSafePublicEnv({ NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_synthetic" })).not.toThrow();
    expect(() => assertSafePublicEnv({ NEXT_PUBLIC_SUPABASE_ANON_KEY: "ci-public-placeholder-not-a-secret" })).not.toThrow();
    expect(() => assertSafePublicEnv({ SUPABASE_SERVICE_ROLE_KEY: "synthetic" })).not.toThrow();
  });
  it("handles malformed, unrelated values without exposing them", () => {
    expect(() => assertSafePublicEnv({ NEXT_PUBLIC_SUPABASE_ANON_KEY: "not.a.jwt" })).not.toThrow();
  });
  it("requires the retained project and recognized public key for a connected release", () => {
    const valid = { GDI_CONNECTED_RELEASE: "true", NEXT_PUBLIC_GDI_EXPECTED_SUPABASE_PROJECT_REF: "qxzraecsywjqefjzsmca", NEXT_PUBLIC_SUPABASE_URL: "https://qxzraecsywjqefjzsmca.supabase.co", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_synthetic" };
    expect(() => assertConnectedReleaseEnv(valid)).not.toThrow();
    expect(() => assertConnectedReleaseEnv({ ...valid, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "", NEXT_PUBLIC_SUPABASE_ANON_KEY: syntheticJwt("anon") })).not.toThrow();
    for (const invalid of [
      { NEXT_PUBLIC_GDI_EXPECTED_SUPABASE_PROJECT_REF: "" },
      { NEXT_PUBLIC_GDI_EXPECTED_SUPABASE_PROJECT_REF: "arrfwadhuzzpqveuqyvw" },
      { NEXT_PUBLIC_SUPABASE_URL: "https://arrfwadhuzzpqveuqyvw.supabase.co" },
      { NEXT_PUBLIC_SUPABASE_URL: "" },
      { NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "" },
      { NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "placeholder" },
      { NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_secret_synthetic_only" },
      { NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: syntheticJwt("service_role") },
    ]) expect(() => assertConnectedReleaseEnv({ ...valid, ...invalid })).toThrow();
    expect(() => assertConnectedReleaseEnv({})).not.toThrow(); // public-only preview, not a connected release
  });
  it("enforces the expected project at build time when explicitly configured", () => {
    const project = "abcdefghijklmnopqrst";
    expect(() => assertSafePublicEnv({ NEXT_PUBLIC_GDI_EXPECTED_SUPABASE_PROJECT_REF: project, NEXT_PUBLIC_SUPABASE_URL: `https://${project}.supabase.co` })).not.toThrow();
    for (const url of [undefined, "https://wrong.supabase.co", `https://${project}.supabase.co/path`, `https://${project}.supabase.co.evil.test`, `http://${project}.supabase.co`]) {
      expect(() => assertSafePublicEnv({ NEXT_PUBLIC_GDI_EXPECTED_SUPABASE_PROJECT_REF: project, NEXT_PUBLIC_SUPABASE_URL: url })).toThrow(/does not match/);
    }
  });
});
