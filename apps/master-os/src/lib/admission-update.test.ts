import { describe, expect, it } from "vitest";
import { admissionUpdateConfirmed } from "./admission-update";

describe("admission update confirmation", () => {
  it("requires exactly the requested row and status", () => {
    expect(admissionUpdateConfirmed([{ id: "synthetic", status: "active" }], "synthetic", "active")).toBe(true);
    expect(admissionUpdateConfirmed([], "synthetic", "active")).toBe(false);
    expect(admissionUpdateConfirmed(null, "synthetic", "active")).toBe(false);
    expect(admissionUpdateConfirmed([{ id: "other", status: "active" }], "synthetic", "active")).toBe(false);
    expect(admissionUpdateConfirmed([{ id: "synthetic", status: "pending" }], "synthetic", "active")).toBe(false);
    expect(admissionUpdateConfirmed([{ id: "synthetic", status: "active" }, { id: "synthetic", status: "active" }], "synthetic", "active")).toBe(false);
  });
});
