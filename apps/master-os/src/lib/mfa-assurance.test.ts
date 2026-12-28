import { describe, expect, it } from "vitest";
import { confirmAal2 } from "./mfa-assurance";

describe("MFA session assurance", () => {
  it("allows only an error-free current AAL2 session", async () => {
    expect(await confirmAal2(async () => ({ data: { currentLevel: "aal2" }, error: null }))).toBe(true);
    for (const level of ["aal1", null]) {
      expect(await confirmAal2(async () => ({ data: { currentLevel: level }, error: null }))).toBe(false);
    }
    expect(await confirmAal2(async () => ({ data: null, error: null }))).toBe(false);
    expect(await confirmAal2(async () => ({ data: { currentLevel: "aal2" }, error: new Error("unavailable") }))).toBe(false);
    expect(await confirmAal2(async () => { throw new Error("network"); })).toBe(false);
  });
});
