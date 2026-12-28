import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const state = vi.hoisted(() => ({
  configured: true,
  user: { id: "synthetic-user" } as { id: string } | null,
  authError: false,
  profile: { role: "admin" } as { role: string } | null,
  profileError: false,
  aal: "aal2",
  aalError: false,
  throwAuth: false,
}));

vi.mock("@gdi/supabase", () => ({
  isSupabaseConfigured: () => state.configured,
  getSupabaseEnv: () => ({ url: "https://synthetic.invalid", anonKey: "not-a-key" }),
}));
vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({
    auth: {
      getUser: async () => {
        if (state.throwAuth) throw new Error("offline");
        return { data: { user: state.user }, error: state.authError ? new Error("auth") : null };
      },
      mfa: { getAuthenticatorAssuranceLevel: async () => ({
        data: { currentLevel: state.aal }, error: state.aalError ? new Error("mfa") : null,
      }) },
    },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({
      data: state.profile, error: state.profileError ? new Error("profile") : null,
    }) }) }) }),
  }),
}));

import { proxy } from "./proxy";

function request(path: string, cookie = true) {
  return new NextRequest(`https://staging.invalid${path}`, {
    headers: cookie ? { cookie: "sb-synthetic-auth-token=not-a-real-session" } : {},
  });
}

beforeEach(() => {
  state.configured = true;
  state.user = { id: "synthetic-user" };
  state.authError = false;
  state.profile = { role: "admin" };
  state.profileError = false;
  state.aal = "aal2";
  state.aalError = false;
  state.throwAuth = false;
});

describe("Master OS proxy — synthetic mocked identity boundary", () => {
  it("redirects an unauthenticated dashboard request", async () => {
    const response = await proxy(request("/dashboard", false));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://staging.invalid/login?next=%2Fdashboard");
  });
  it("allows public login and liveness without a cookie", async () => {
    for (const path of ["/login", "/api/health/live", "/favicon.ico", "/images/gdi-logo.png", "/images/gdi-crest.png"]) {
      expect((await proxy(request(path, false))).status).toBe(200);
    }
  });
  it("does not treat prefix lookalikes as public endpoints", async () => {
    for (const path of ["/login-secret", "/mfa-private", "/unauthorized-data", "/api/health/live-extra", "/auth/callback-other", "/api/attendance/scan.png", "/images/gdi-logo.png/private"]) {
      const response = await proxy(request(path, false));
      expect(response.status, path).toBe(307);
      expect(response.headers.get("location")).toContain("/login?");
    }
  });
  it("fails closed if backend configuration is missing", async () => {
    state.configured = false;
    expect((await proxy(request("/dashboard"))).status).toBe(503);
  });
  it("fails closed for identity errors and exceptions", async () => {
    state.authError = true;
    expect((await proxy(request("/dashboard"))).status).toBe(503);
    state.authError = false;
    state.throwAuth = true;
    expect((await proxy(request("/dashboard"))).status).toBe(503);
  });
  it("redirects if the identity is absent", async () => {
    state.user = null;
    expect((await proxy(request("/dashboard"))).status).toBe(307);
  });
  it("denies non-staff, absent profiles and staff without access", async () => {
    state.profile = { role: "student" };
    expect((await proxy(request("/dashboard"))).status).toBe(403);
    state.profile = null;
    expect((await proxy(request("/dashboard"))).status).toBe(403);
    state.profile = { role: "teacher" };
    expect((await proxy(request("/employees"))).status).toBe(403);
  });
  it("fails closed on profile or MFA service errors", async () => {
    state.profileError = true;
    expect((await proxy(request("/dashboard"))).status).toBe(503);
    state.profileError = false;
    state.aalError = true;
    expect((await proxy(request("/dashboard"))).status).toBe(503);
  });
  it("requires AAL2 before protected access", async () => {
    state.aal = "aal1";
    const response = await proxy(request("/dashboard"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://staging.invalid/mfa?next=%2Fdashboard");
  });
  it("returns a no-store 403 for disabled API requests", async () => {
    const response = await proxy(request("/api/attendance/scan"));
    expect(response.status).toBe(403);
    expect(response.headers.get("cache-control")).toBe("no-store");
  });
  it("allows an AAL2 admin through an allowed route and denies an unknown route", async () => {
    expect((await proxy(request("/dashboard"))).status).toBe(200);
    expect((await proxy(request("/unknown"))).status).toBe(403);
  });
});
