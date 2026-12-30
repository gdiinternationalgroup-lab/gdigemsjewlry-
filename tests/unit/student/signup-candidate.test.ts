import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// Synthetic PostgreSQL subset only; this does not model Supabase Auth delivery,
// existing-user linking, real grants/RLS, or independent security review.
let db: PGlite;
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create schema auth;
    create type public.user_role as enum ('student', 'client', 'customer', 'admin');
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb);
    create table public.profiles (id uuid primary key, role public.user_role not null, full_name text, phone text);
    create sequence public.student_number_seq start 1001;
    create table public.students (
      profile_id uuid unique not null,
      student_id_number text unique not null default ('GDI-' || nextval('public.student_number_seq')::text),
      qr_code text,
      status text not null default 'pending'
    );
  `);
  await db.exec(readFileSync("supabase/drafts/20261220_event_student_signup_candidate.sql", "utf8"));
  await db.exec("create trigger synthetic_auth_insert after insert on auth.users for each row execute function public.handle_new_user()");
});
afterAll(async () => { await db?.close(); });

describe("review-only student signup trigger candidate", () => {
  it("ignores untrusted role metadata, creates a pending student and no QR credential", async () => {
    const id = "11111111-1111-4111-8111-111111111111";
    await db.query("insert into auth.users values ($1, $2, $3::jsonb)", [id, "student@example.invalid", JSON.stringify({ role: "admin", full_name: " Synthetic Student ", phone: " 123 " })]);
    const profile = await db.query("select role, full_name, phone from public.profiles where id = $1", [id]);
    expect(profile.rows).toEqual([{ role: "student", full_name: "Synthetic Student", phone: "123" }]);
    const students = await db.query<{ status: string; qr_code: string | null; student_id_number: string }>("select status, qr_code, student_id_number from public.students where profile_id = $1", [id]);
    expect(students.rows).toHaveLength(1);
    expect(students.rows[0]).toMatchObject({ status: "pending", qr_code: null });
    expect(students.rows[0].student_id_number).toMatch(/^GDI-/);
  });

  it("rejects duplicate profiles atomically instead of silently linking or overwriting", async () => {
    const id = "22222222-2222-4222-8222-222222222222";
    await db.query("insert into public.profiles (id, role, full_name) values ($1, 'admin', 'Existing')", [id]);
    await expect(db.query("insert into auth.users values ($1, $2, $3::jsonb)", [id, "existing@example.invalid", JSON.stringify({ role: "student", full_name: "Replacement" })])).rejects.toThrow();
    expect((await db.query("select role, full_name from public.profiles where id = $1", [id])).rows).toEqual([{ role: "admin", full_name: "Existing" }]);
    expect((await db.query("select id from auth.users where id = $1", [id])).rows).toHaveLength(0);
    expect((await db.query("select profile_id from public.students where profile_id = $1", [id])).rows).toHaveLength(0);
  });

  it.each(["client", "customer", "teacher", "employee_hr_finance", "student", "invalid"])('never accepts a requested %s role', async (role) => {
    const id = crypto.randomUUID();
    await db.query("insert into auth.users values ($1, $2, $3::jsonb)", [id, "synthetic@example.invalid", JSON.stringify({ role })]);
    expect((await db.query("select role from public.profiles where id = $1", [id])).rows).toEqual([{ role: "student" }]);
    expect((await db.query("select status, qr_code from public.students where profile_id = $1", [id])).rows).toEqual([{ status: "pending", qr_code: null }]);
  });

  it("rolls back both auth and profile inserts if a student number collides", async () => {
    const id = "44444444-4444-4444-8444-444444444444";
    await db.exec("select setval('public.student_number_seq', 1001, false)");
    await expect(db.query("insert into auth.users values ($1, $2, null)", [id, "collision@example.invalid"])).rejects.toThrow();
    expect((await db.query("select id from auth.users where id = $1", [id])).rows).toHaveLength(0);
    expect((await db.query("select id from public.profiles where id = $1", [id])).rows).toHaveLength(0);
    // Sequence increments are not transactional; restore a fresh synthetic value for later tests.
    await db.exec("select setval('public.student_number_seq', 2000, true)");
  });

  it("accepts absent optional metadata without inventing a credential", async () => {
    const id = "33333333-3333-4333-8333-333333333333";
    await db.query("insert into auth.users values ($1, $2, null)", [id, "other@example.invalid"]);
    expect((await db.query("select role, full_name, phone from public.profiles where id = $1", [id])).rows).toEqual([{ role: "student", full_name: null, phone: null }]);
    expect((await db.query("select qr_code, status from public.students where profile_id = $1", [id])).rows).toEqual([{ qr_code: null, status: "pending" }]);
  });
});
