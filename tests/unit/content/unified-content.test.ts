import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const staff = "11111111-1111-4111-8111-111111111111";
const student = "22222222-2222-4222-8222-222222222222";
let db: PGlite;
async function identity(role: "anon" | "authenticated", uid: string, aal: string) {
  await db.exec(`reset role; set role ${role};`);
  await db.query("select set_config('test.uid', $1, false), set_config('test.aal', $2, false)", [uid, aal]);
}
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create schema auth;
    create table public.profiles(id uuid primary key, role text not null);
    insert into public.profiles values ('${staff}','admin'), ('${student}','student');
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true),'')::uuid $$;
    create function auth.jwt() returns jsonb language sql stable as $$ select jsonb_build_object('aal', current_setting('test.aal', true)) $$;
    grant usage on schema auth to anon, authenticated;
    create function public.current_user_role() returns text language sql stable security definer as $$ select role from public.profiles where id=auth.uid() $$;`);
  await db.exec(readFileSync("supabase/drafts/20261220_unified_content_candidate.sql", "utf8"));
});
afterAll(async () => { await db?.close(); });

describe("isolated unified content SQL candidate", () => {
  it("denies anonymous and student publishing, including a spoofed author", async () => {
    await identity("anon", "", "");
    await expect(db.exec("select * from public.gdi_content_posts")).rejects.toThrow();
    await identity("authenticated", student, "aal1");
    await expect(db.exec(`insert into public.gdi_content_posts(slug,title,summary,body,category,author_name,created_by) values ('fake','Test','Test','Test','news','Test','${staff}')`)).rejects.toThrow();
    expect((await db.query("select * from public.gdi_content_posts")).rows).toHaveLength(0);
    expect((await db.query("select * from public.gdi_content_audit")).rows).toHaveLength(0);
    await expect(db.exec(`insert into public.gdi_content_audit(post_id,actor_id,action,after_state) values ('${staff}','${student}','create','{}')`)).rejects.toThrow();
    await identity("authenticated", staff, "aal1");
    await expect(db.exec(`insert into public.gdi_content_posts(slug,title,summary,body,category,author_name,created_by) values ('fake','Test','Test','Test','news','Test','${staff}')`)).rejects.toThrow();
  });
  it("publishes one authoritative record, edits and unpublishes with audit history", async () => {
    await identity("authenticated", staff, "aal2");
    await db.exec(`insert into public.gdi_content_posts(slug,title,summary,body,category,author_name,created_by) values ('synthetic-post','Draft','Summary','Body','news','Synthetic Author','${staff}')`);
    expect((await db.query("select * from public.gdi_public_content")).rows).toHaveLength(0);
    await db.exec("update public.gdi_content_posts set status='published',published_at=now(),title='Published' where slug='synthetic-post'");
    await identity("anon", "", "");
    expect((await db.query<{title:string,visibility:string}>("select title,visibility from public.gdi_public_content where visibility in ('both','website')")).rows[0]).toMatchObject({title:"Published",visibility:"both"});
    expect((await db.query<{title:string}>("select title from public.gdi_public_content where visibility in ('both','mobile')")).rows[0].title).toBe("Published");
    await identity("authenticated", staff, "aal2");
    await db.exec("update public.gdi_content_posts set title='Updated' where slug='synthetic-post'");
    await expect(db.exec("update public.gdi_content_posts set slug='changed' where slug='synthetic-post'")).rejects.toThrow();
    await identity("anon", "", "");
    expect((await db.query<{title:string}>("select title from public.gdi_public_content")).rows[0].title).toBe("Updated");
    await expect(db.exec("select * from public.gdi_content_audit")).rejects.toThrow();
    await identity("authenticated", staff, "aal2");
    await db.exec("update public.gdi_content_posts set status='unpublished' where slug='synthetic-post'");
    expect((await db.query("select * from public.gdi_content_audit")).rows).toHaveLength(4);
    await identity("anon", "", "");
    expect((await db.query("select * from public.gdi_public_content")).rows).toHaveLength(0);
  });
  it("does not expose scheduled or draft content", async () => {
    await identity("authenticated", staff, "aal2");
    await db.exec(`insert into public.gdi_content_posts(slug,title,summary,body,category,author_name,created_by,status,published_at) values ('future','Future','Summary','Body','events','Synthetic Author','${staff}','published',now()+interval '1 day')`);
    await db.exec(`insert into public.gdi_content_posts(slug,title,summary,body,category,author_name,created_by,status,published_at,visibility) values ('site-only','Site only','Summary','Body','news','Synthetic Author','${staff}','published',now(),'website')`);
    await identity("anon", "", "");
    expect((await db.query("select * from public.gdi_public_content where visibility in ('both','mobile')")).rows).toHaveLength(0);
    expect((await db.query("select * from public.gdi_public_content where visibility in ('both','website')")).rows).toHaveLength(1);
  });
});
