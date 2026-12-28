import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const { getUser, rpc } = vi.hoisted(() => ({ getUser: vi.fn(), rpc: vi.fn() }));
vi.mock("@gdi/supabase/server", () => ({ createServerSupabaseClient: async () => ({ auth: { getUser }, rpc }) }));
vi.mock("@/lib/config", () => ({ studentBackendReady: true }));
import { GET } from "./route";

describe("premium entitlement endpoint", () => {
  beforeEach(() => { vi.clearAllMocks(); process.env.GDI_PREMIUM_ENTITLEMENT_ENABLED = "true"; });
  afterEach(() => { delete process.env.GDI_PREMIUM_ENTITLEMENT_ENABLED; });
  it("fails closed when the staging feature flag is off", async () => {
    delete process.env.GDI_PREMIUM_ENTITLEMENT_ENABLED;
    const response = await GET(); expect(response.status).toBe(503); expect(rpc).not.toHaveBeenCalled();
    expect(response.headers.get("cache-control")).toContain("no-store");
  });
  it("requires a verified server-side user and does not accept client-selected user IDs", async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: null });
    expect((await GET()).status).toBe(401); expect(rpc).not.toHaveBeenCalled();
  });
  it("returns active only for an explicit true backend result", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "synthetic" } }, error: null });
    rpc.mockResolvedValue({ data: true, error: null });
    let res = await GET(); expect(await res.json()).toEqual({ status: "active" });
    expect(rpc).toHaveBeenCalledWith("gdi_has_premium_access");
    rpc.mockResolvedValue({ data: false, error: null });
    res = await GET(); expect(await res.json()).toEqual({ status: "not_entitled" });
    rpc.mockResolvedValue({ data: null, error: { message: "failure" } });
    res = await GET(); expect(res.status).toBe(503); expect(await res.json()).toEqual({ status: "unavailable" });
  });
  it("fails closed on invalid data or authentication errors", async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: { name: "NetworkError" } });
    expect((await GET()).status).toBe(503); expect(rpc).not.toHaveBeenCalled();
    getUser.mockResolvedValue({ data: { user: { id: "synthetic" } }, error: null });
    rpc.mockResolvedValue({ data: "true", error: null });
    expect((await GET()).status).toBe(503);
  });
});
