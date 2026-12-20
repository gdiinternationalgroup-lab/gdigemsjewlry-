import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
const expert = "11111111-1111-4111-8111-111111111111";
const admin = "22222222-2222-4222-8222-222222222222";
const student = "33333333-3333-4333-8333-333333333333";
const record = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const revision = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
let db: PGlite;
async function identity(role: "anon" | "authenticated", uid = "", aal = "") {
  await db.exec(`reset role; set role ${role};`);
  await db.query("select set_config('test.uid',$1,false),set_config('test.aal',$2,false)", [uid,aal]);
}
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create schema auth;
    create table public.profiles(id uuid primary key,role text not null);
    insert into public.profiles values ('${expert}','teacher'),('${admin}','admin'),('${student}','student');
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid',true),'')::uuid $$;
    create function auth.jwt() returns jsonb language sql stable as $$ select jsonb_build_object('aal',current_setting('test.aal',true)) $$;
    grant usage on schema auth to anon,authenticated;
    create function public.current_user_role() returns text language sql stable security definer as $$ select role from public.profiles where id=auth.uid() $$;`);
  await db.exec(readFileSync("supabase/drafts/20261220_gem_knowledge_candidate.sql","utf8"));
});
afterAll(async () => { await db?.close(); });
describe("gem knowledge isolated SQL candidate", () => {
  it("denies ordinary users, anonymous users and staff without AAL2", async () => {
    await identity("anon");
    await expect(db.exec("select * from public.gdi_gem_knowledge_revisions")).rejects.toThrow();
    await identity("authenticated",student,"aal2");
    await expect(db.exec(`insert into public.gdi_gem_knowledge_revisions(record_id,version,common_name,author_id) values ('${record}',1,'Synthetic gem','${student}')`)).rejects.toThrow();
    await expect(db.query("select * from public.gdi_search_approved_gems($1)",["synthetic"])).rejects.toThrow();
    await identity("authenticated",expert,"aal1");
    await expect(db.exec(`insert into public.gdi_gem_knowledge_revisions(record_id,version,common_name,author_id) values ('${record}',1,'Synthetic gem','${expert}')`)).rejects.toThrow();
  });
  it("submits sourced drafts and requires an independent MFA-verified admin review", async () => {
    await identity("authenticated",expert,"aal2");
    await db.exec(`insert into public.gdi_gem_knowledge_revisions(id,record_id,version,common_name,author_id) values ('${revision}','${record}',1,'Synthetic gem','${expert}')`);
    await expect(db.query("select public.gdi_submit_gem_revision($1)",[revision])).rejects.toThrow();
    await db.query("update public.gdi_gem_knowledge_revisions set details=$1::jsonb,sources=$2::jsonb where id=$3",[JSON.stringify({description:"Synthetic test text only"}),JSON.stringify([{title:"Synthetic reference"}]),revision]);
    expect((await db.query("select * from public.gdi_search_approved_gems($1)",["synthetic"])).rows).toHaveLength(0);
    await db.query("select public.gdi_submit_gem_revision($1)",[revision]);
    expect((await db.query(`update public.gdi_gem_knowledge_revisions set status='approved', reviewer_id='${expert}' where id='${revision}' returning id`)).rows).toHaveLength(0);
    await expect(db.query("select public.gdi_review_gem_revision($1,true,$2)",[revision,"approve"])).rejects.toThrow();
    await identity("authenticated",admin,"aal1");
    await expect(db.query("select public.gdi_review_gem_revision($1,true,$2)",[revision,"approve"])).rejects.toThrow();
    await identity("authenticated",admin,"aal2");
    await db.query("select public.gdi_review_gem_revision($1,true,$2)",[revision,"Synthetic review"]);
    const found = await db.query<{ common_name:string }>("select * from public.gdi_search_approved_gems($1)",["synthetic"]);
    expect(found.rows).toHaveLength(1); expect(found.rows[0].common_name).toBe("Synthetic gem");
    expect((await db.query("select * from public.gdi_gem_knowledge_audit")).rows).toHaveLength(4);
    expect((await db.query(`update public.gdi_gem_knowledge_revisions set details='{}' where id='${revision}' returning id`)).rows).toHaveLength(0);
  });
  it("supersedes older approved revisions and keeps rejected revisions out of retrieval", async () => {
    const second = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
    const third = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
    await identity("authenticated",expert,"aal2");
    await db.query(`insert into public.gdi_gem_knowledge_revisions(id,record_id,version,common_name,author_id,sources) values ($1,$2,2,'Synthetic revised',$3,$4::jsonb)`,[second,record,expert,JSON.stringify([{title:"Another synthetic reference"}])]);
    await db.query("select public.gdi_submit_gem_revision($1)",[second]);
    await identity("authenticated",admin,"aal2");
    await db.query("select public.gdi_review_gem_revision($1,true,$2)",[second,"Second review"]);
    let rows = (await db.query<{version:number}>("select version from public.gdi_search_approved_gems($1)",["synthetic"])).rows;
    expect(rows).toEqual([{ version: 2 }]);
    await db.query(`insert into public.gdi_gem_knowledge_revisions(id,record_id,version,common_name,author_id,sources) values ($1,$2,3,'Synthetic rejected',$3,$4::jsonb)`,[third,record,admin,JSON.stringify([{title:"Synthetic reference"}])]);
    await db.query("select public.gdi_submit_gem_revision($1)",[third]);
    await expect(db.query("select public.gdi_review_gem_revision($1,true,$2)",[third,"Self review"])).rejects.toThrow();
    await identity("authenticated",expert,"aal2");
    await expect(db.query("select public.gdi_review_gem_revision($1,false,$2)",[third,"Not admin"])).rejects.toThrow();
    rows = (await db.query<{version:number}>("select version from public.gdi_search_approved_gems($1)",["synthetic"])).rows;
    expect(rows).toEqual([{ version: 2 }]);
  });
});
