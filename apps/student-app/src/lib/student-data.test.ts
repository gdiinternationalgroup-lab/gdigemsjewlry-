import { describe, expect, it, vi } from "vitest";
import { readStudentAccount } from "./student-data";

type Client = Parameters<typeof readStudentAccount>[0];
function fakeClient(options: { role?: string; errorAt?: string; loggedOut?: boolean } = {}) {
  const requests: { table: string; filter: string; value: unknown }[] = [];
  const data: Record<string, unknown> = {
    profiles: { role: options.role ?? "student", full_name: "Synthetic Student" },
    students: { id: "student-row", student_id_number: "GDI-SYNTHETIC", status: "pending" },
    enrollments: [{ course_id: "course-row", status: "pending" }],
    courses: [{ id: "course-row", title: "Synthetic course", duration: null, format: "online", price: 0, currency: "LKR" }],
  };
  const from = vi.fn((table: string) => ({ select: () => ({
    eq: (column: string, value: unknown) => {
      requests.push({ table, filter: column, value });
      const result = { data: options.errorAt === table ? null : data[table], error: options.errorAt === table ? new Error("synthetic") : null };
      return Object.assign(Promise.resolve(result), { maybeSingle: async () => result });
    },
    in: async (column: string, value: unknown) => {
      requests.push({ table, filter: column, value });
      return { data: options.errorAt === table ? null : data[table], error: options.errorAt === table ? new Error("synthetic") : null };
    },
  }) }));
  const client = { auth: { getUser: async () => ({ data: { user: options.loggedOut ? null : { id: "auth-user" } }, error: null }) }, from } as unknown as Client;
  return { client, requests };
}

describe("student data adapter", () => {
  it("reads only the authenticated student's profile, enrollment and enrolled courses", async () => {
    const { client, requests } = fakeClient();
    expect(await readStudentAccount(client)).toEqual({ state: "student", student: {
      name: "Synthetic Student", number: "GDI-SYNTHETIC", status: "pending",
      enrollments: [{ course_id: "course-row", status: "pending" }],
      enrolledCourses: [{ id: "course-row", title: "Synthetic course", duration: null, format: "online", price: 0, currency: "LKR" }],
    } });
    expect(requests).toEqual([
      { table: "profiles", filter: "id", value: "auth-user" },
      { table: "students", filter: "profile_id", value: "auth-user" },
      { table: "enrollments", filter: "student_id", value: "student-row" },
      { table: "courses", filter: "id", value: ["course-row"] },
    ]);
  });
  it("does not query student data for a signed-out or non-student account", async () => {
    const signedOut = fakeClient({ loggedOut: true });
    expect(await readStudentAccount(signedOut.client)).toEqual({ state: "signed-out", student: null });
    expect(signedOut.requests).toHaveLength(0);
    const staff = fakeClient({ role: "admin" });
    expect(await readStudentAccount(staff.client)).toEqual({ state: "not-student", student: null });
    expect(staff.requests.map((r) => r.table)).toEqual(["profiles"]);
  });
  it.each(["profiles", "students", "enrollments", "courses"])("fails closed on %s errors", async (errorAt) => {
    expect(await readStudentAccount(fakeClient({ errorAt }).client)).toEqual({ state: "unavailable", student: null });
  });
});
