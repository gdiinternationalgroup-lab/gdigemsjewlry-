import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const student = "11111111-1111-4111-8111-111111111111";
const business = "22222222-2222-4222-8222-222222222222";
const unverified = "33333333-3333-4333-8333-333333333333";
let db: PGlite;
async function asRole(role: "anon" | "authenticated" | "service_role", uid = "") {
  await db.exec(`reset role; set role ${role};`);
  await db.query("select set_config('test.uid', $1, false)", [uid]);
}
async function hasAccess() { return (await db.query<{ allowed: boolean }>("select public.gdi_has_premium_access() as allowed")).rows[0].allowed; }
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth.users(id uuid primary key, email_confirmed_at timestamptz);
    insert into auth.users values ('${student}',now()), ('${business}',now()), ('${unverified}',null);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true),'')::uuid $$;
    grant usage on schema auth to authenticated, service_role;
    create table public.synthetic_academic_access(user_id uuid primary key, approved boolean not null);
    insert into public.synthetic_academic_access values ('${student}',true);`);
  await db.exec(readFileSync("supabase/drafts/20261220_premium_entitlement_candidate.sql", "utf8"));
  // Demonstrate a server-side policy on synthetic protected records, not a real app endpoint.
  await db.exec(`create table public.synthetic_premium_content (body text not null);
    insert into public.synthetic_premium_content values ('protected');
    alter table public.synthetic_premium_content enable row level security;
    create policy premium_only on public.synthetic_premium_content for select to authenticated using (public.gdi_has_premium_access());
    grant select on public.synthetic_premium_content to authenticated;`);
});
afterAll(async () => { await db?.close(); });

describe("isolated premium entitlement candidate", () => {
  it("denies anonymous, unentitled and self-granting users", async () => {
    await asRole("anon");
    await expect(db.query("select public.gdi_has_premium_access()" )).rejects.toThrow();
    await asRole("authenticated", student);
    expect(await hasAccess()).toBe(false);
    expect((await db.query("select * from public.synthetic_premium_content")).rows).toHaveLength(0);
    await expect(db.exec(`insert into public.gdi_premium_memberships(user_id,status,current_period_start,current_period_end) values ('${student}','active',now(),now()+interval '1 month')`)).rejects.toThrow();
  });
  it("supports separate student and business accounts while isolating membership records", async () => {
    await asRole("service_role");
    await db.exec(`insert into public.gdi_premium_memberships(user_id,status,current_period_start,current_period_end) values
      ('${student}','active',now()-interval '1 day',now()+interval '1 day'),
      ('${business}','active',now()-interval '1 day',now()+interval '1 day'),
      ('${unverified}','active',now()-interval '1 day',now()+interval '1 day')`);
    await asRole("authenticated", student);
    expect(await hasAccess()).toBe(true);
    expect((await db.query("select * from public.gdi_premium_memberships")).rows).toHaveLength(1);
    expect((await db.query("select * from public.synthetic_premium_content")).rows).toHaveLength(1);
    await expect(db.exec("update public.gdi_premium_memberships set status='active'" )).rejects.toThrow();
    await asRole("authenticated", business); expect(await hasAccess()).toBe(true);
    await asRole("authenticated", unverified); expect(await hasAccess()).toBe(false);
  });
  it("denies pending, past-due, cancelled, expired and outside paid period without touching academic records", async () => {
    for (const status of ["pending", "past_due", "cancelled", "expired"]) {
      await asRole("service_role"); await db.query("update public.gdi_premium_memberships set status=$1 where user_id=$2", [status, student]);
      await asRole("authenticated", student); expect(await hasAccess()).toBe(false);
    }
    await asRole("service_role");
    await db.exec(`update public.gdi_premium_memberships set status='active',current_period_start=now()-interval '2 days',current_period_end=now()-interval '1 day' where user_id='${student}'`);
    await asRole("authenticated", student); expect(await hasAccess()).toBe(false);
    await asRole("service_role");
    await db.exec(`update public.gdi_premium_memberships set current_period_start=now()+interval '1 day',current_period_end=now()+interval '2 days' where user_id='${student}'`);
    await asRole("authenticated", student); expect(await hasAccess()).toBe(false);
    await db.exec("reset role");
    expect((await db.query<{approved:boolean}>(`select approved from public.synthetic_academic_access where user_id='${student}'`)).rows[0].approved).toBe(true);
  });
});
