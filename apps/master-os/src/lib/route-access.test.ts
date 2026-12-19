import { describe, expect, it } from "vitest";
import { canAccessMasterOsRoute } from "./route-access";

describe("Master OS route authorization", () => {
  it("keeps dashboard access within staff roles", () => {
    expect(canAccessMasterOsRoute("/dashboard", "teacher")).toBe(true);
    expect(canAccessMasterOsRoute("/dashboard", "student")).toBe(false);
    expect(canAccessMasterOsRoute("/unknown", "admin")).toBe(false);
    expect(canAccessMasterOsRoute("/dashboard", null)).toBe(false);
    expect(canAccessMasterOsRoute("/dashboard/extra", "employee_marketing")).toBe(true);
  });

  it("restricts employee records to administrators and HR", () => {
    expect(canAccessMasterOsRoute("/employees", "admin")).toBe(true);
    expect(canAccessMasterOsRoute("/employees", "employee_hr_finance")).toBe(true);
    expect(canAccessMasterOsRoute("/employees", "teacher")).toBe(false);
    expect(canAccessMasterOsRoute("/employees", "employee_marketing")).toBe(false);
    expect(canAccessMasterOsRoute("/employees/export", "employee_hr_finance")).toBe(true);
    expect(canAccessMasterOsRoute("/employees-other", "admin")).toBe(false);
  });

  it("keeps feedback and content routes within admin/marketing roles", () => {
    expect(canAccessMasterOsRoute("/feedback", "employee_marketing")).toBe(true);
    expect(canAccessMasterOsRoute("/content/library", "employee_marketing")).toBe(true);
    expect(canAccessMasterOsRoute("/feedback", "teacher")).toBe(false);
  });

  it("limits student, attendance, and online-class routes to admin/teachers", () => {
    for (const route of ["/academy/students", "/students/approve"]) {
      expect(canAccessMasterOsRoute(route, "teacher")).toBe(true);
      expect(canAccessMasterOsRoute(route, "employee_hr_finance")).toBe(false);
    }
    for (const route of ["/academy/attendance", "/api/attendance/scan", "/online-classes"]) {
      expect(canAccessMasterOsRoute(route, "admin")).toBe(true);
      expect(canAccessMasterOsRoute(route, "employee_marketing")).toBe(false);
    }
  });

  it("allows the library module only to its authorized content roles", () => {
    expect(canAccessMasterOsRoute("/academy/library", "employee_marketing")).toBe(true);
    expect(canAccessMasterOsRoute("/academy/library", "teacher")).toBe(false);
  });
});

describe("Master OS route role matrix", () => {
  const staff = ["admin", "teacher", "employee_hr_finance", "employee_marketing"] as const;
  const nonStaff = ["student", "client", "customer"] as const;
  const cases = [
    ["/dashboard", ["admin", "teacher", "employee_hr_finance", "employee_marketing"]],
    ["/academy/students", ["admin", "teacher"]],
    ["/academy/courses", ["admin", "teacher", "employee_hr_finance"]],
    ["/academy/attendance", ["admin", "teacher"]],
    ["/academy/online-classes", ["admin", "teacher"]],
    ["/academy/library", ["admin", "employee_marketing"]],
    ["/employees", ["admin", "employee_hr_finance"]],
    ["/feedback", ["admin", "employee_marketing"]],
  ] as const;

  it.each(cases)("applies the intended allowlist for %s", (route, allowed) => {
    for (const role of [...staff, ...nonStaff]) {
      expect(canAccessMasterOsRoute(route, role), `${route}: ${role}`).toBe(
        (allowed as readonly string[]).includes(role),
      );
    }
  });

  it.each(["/dashboard-evil", "/employees-old", "/academyX", "/missing"]) (
    "fails closed for unknown path %s", (route) => {
      for (const role of staff) expect(canAccessMasterOsRoute(route, role)).toBe(false);
    },
  );
});
