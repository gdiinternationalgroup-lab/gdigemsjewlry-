import { describe, expect, it } from "vitest";
import { selectTotpFactor } from "./mfa-factor";

describe("TOTP factor selection", () => {
  it("selects verified before unverified regardless of order", () => {
    const unverified = { id: "pending", status: "unverified" };
    const verified = { id: "existing", status: "verified" };
    expect(selectTotpFactor([unverified, verified])).toEqual(verified);
    expect(selectTotpFactor([verified, unverified])).toEqual(verified);
  });
  it("only offers a pending factor for an incomplete setup", () => {
    const unverified = { id: "pending", status: "unverified" };
    expect(selectTotpFactor([unverified])).toEqual(unverified);
    expect(selectTotpFactor([])).toBeNull();
    expect(selectTotpFactor([{ id: "unknown", status: "unknown" }])).toBeNull();
  });
});
