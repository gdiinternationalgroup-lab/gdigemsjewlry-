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

  it("denies unfinished routes for all staff, including their child paths", () => {
    for (const route of ["/feedback", "/content/library", "/academy/attendance", "/api/attendance/scan", "/online-classes", "/academy/online-classes", "/academy/jobs", "/qr-attendance", "/students/synthetic-id"]) {
      for (const role of ["admin", "teacher", "employee_hr_finance", "employee_marketing"] as const) {
        expect(canAccessMasterOsRoute(route, role), `${route}: ${role}`).toBe(false);
      }
    }
    expect(canAccessMasterOsRoute("/academy/students", "teacher")).toBe(true);
    expect(canAccessMasterOsRoute("/students/approve", "teacher")).toBe(true);
    expect(canAccessMasterOsRoute("/students/approve", "employee_hr_finance")).toBe(false);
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
    ["/academy/attendance", []],
    ["/academy/online-classes", []],
    ["/academy/library", ["admin", "employee_marketing"]],
    ["/employees", ["admin", "employee_hr_finance"]],
    ["/feedback", []],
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
