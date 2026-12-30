import { describe, expect, it } from "vitest";
import { convertGemWeight } from "./gem-weight";
describe("gemstone weight conversion", () => {
  it("converts exactly in both directions", () => {
    expect(convertGemWeight("1", "g")).toBe("5");
    expect(convertGemWeight("5", "ct")).toBe("1");
    expect(convertGemWeight("0.000001", "ct")).toBe("0.0000002");
    expect(convertGemWeight("1.234567", "g")).toBe("6.172835");
    expect(convertGemWeight("999999.999999", "g")).toBe("4999999.999995");
  });
  it("rejects zero, negative, nonfinite, excessive precision, excessive size and malformed values", () => {
    for (const invalid of ["", "0", "-1", "NaN", "Infinity", "1e3", ".5", "1.", "1.0000001", "1000000", "1,2", "1 g"]) expect(convertGemWeight(invalid, "g")).toBeNull();
  });
});
