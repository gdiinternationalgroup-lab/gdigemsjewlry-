import { describe, expect, it } from "vitest";
import { matchesStudentFilter } from "./student-filter";

const student = { student_id_number: "GDI-2026-1001", status: "pending" as const, profiles: { full_name: "Synthetic Example", phone: "0700000000" } };
describe("filter loaded student records", () => {
  it("matches normalized name, student ID and phone", () => {
    for (const query of [" synthetic ", "gdi-2026", "0000000"]) expect(matchesStudentFilter(student, query, "all")).toBe(true);
  });
  it("requires both the text and status to match", () => {
    expect(matchesStudentFilter(student, "example", "active")).toBe(false);
    expect(matchesStudentFilter(student, "missing", "pending")).toBe(false);
    expect(matchesStudentFilter(student, "", "pending")).toBe(true);
  });
  it("handles missing profiles without exposing unrelated records", () => {
    expect(matchesStudentFilter({ ...student, profiles: null }, "synthetic", "all")).toBe(false);
    expect(matchesStudentFilter({ ...student, profiles: null }, "gdi-2026", "all")).toBe(true);
  });
});
