// Optional in-memory PGlite rehearsal, NOT a Supabase integration test.
// It uses synthetic auth/storage stubs and never connects to a network/database.
// Supply the absolute directory of an independently installed @electric-sql/pglite.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const packageDir = process.env.GDI_PGLITE_DIR;
if (!packageDir || !packageDir.startsWith('/')) throw new Error('Set GDI_PGLITE_DIR to the absolute isolated PGlite package directory.');
const pkg = resolve(packageDir);
const { PGlite } = await import(pathToFileURL(`${pkg}/dist/index.js`).href);
const { pgcrypto } = await import(pathToFileURL(`${pkg}/dist/contrib/pgcrypto.js`).href);
const db = new PGlite({ extensions: { pgcrypto } }); // ephemeral in-memory only
try {
  await db.exec(`
    create role authenticated nologin;
    create role anon nologin;
    create schema auth;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}'::jsonb);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
    $$;
    create function auth.jwt() returns jsonb language sql stable as $$ select jsonb_build_object('aal', current_setting('request.jwt.claim.aal', true)) $$;
    grant execute on function auth.jwt() to authenticated, anon;
    grant usage on schema auth to authenticated, anon;
    grant execute on function auth.uid() to authenticated, anon;
    create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
    alter table storage.objects enable row level security;
    create publication supabase_realtime;
  `);
  for (const file of ['20261204000000_initial_ecosystem_schema.sql','20261204010000_phase1_core_schema_storage_rls.sql']) {
    const sql = await readFile(new URL(`../../supabase/migrations/${file}`, import.meta.url), 'utf8');
    await db.exec(sql);
    console.log(`${file}: executed in synthetic in-memory emulator`);
  }
  await db.exec(`
    grant usage on schema public, storage to authenticated, anon;
    grant select, insert, update, delete on all tables in schema public, storage to authenticated, anon;
    grant usage, select on all sequences in schema public to authenticated, anon;
    insert into auth.users(id,email,raw_user_meta_data) values
      ('11111111-1111-4111-8111-111111111111','student@example.invalid','{}'),
      ('22222222-2222-4222-8222-222222222222','admin@example.invalid','{}'),
      ('33333333-3333-4333-8333-333333333333','other@example.invalid','{}');
    update public.profiles set role='admin' where id='22222222-2222-4222-8222-222222222222';
  `);
  await db.exec(await readFile(new URL('../../supabase/drafts/20261219_core_security_candidate.sql', import.meta.url), 'utf8'));
  const buckets = await db.query('select id, public from storage.buckets order by id');
  assert.deepEqual(buckets.rows.map(x => [x.id,x.public]), [['library-content',false],['student-qrs',false]]);
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false); select set_config('request.jwt.claim.aal','aal1',false)`);
  assert.equal((await db.query('select public.current_user_role() as role')).rows[0].role, null);
  await assert.rejects(db.exec("insert into public.courses(title,category,format) values ('synthetic','online','test')"));
  await db.exec("select set_config('request.jwt.claim.aal','aal2',false)");
  const course = (await db.query("insert into public.courses(title,category,format) values ('synthetic','online','test') returning id")).rows[0].id;
  await db.query("insert into public.online_classes(course_id,title,scheduled_at) values ($1,'synthetic',now())",[course]);
  await assert.rejects(db.exec("update public.profiles set role='student' where id='22222222-2222-4222-8222-222222222222'"));
  await db.exec("select set_config('request.jwt.claim.sub','33333333-3333-4333-8333-333333333333',false); select set_config('request.jwt.claim.aal','aal1',false)");
  assert.equal((await db.query('select id from public.online_classes')).rows.length,0);
  const student=(await db.query("select id from public.students where profile_id=auth.uid()")).rows[0].id;
  await assert.rejects(db.query("insert into public.enrollments(student_id,course_id,status) values ($1,$2,'active')",[student,course]));
  const enrolled=await db.query('select public.enroll_current_student($1) as id',[course]);
  assert.ok(enrolled.rows[0].id);
  assert.equal((await db.query('select status from public.enrollments')).rows[0].status,'pending');
  assert.equal((await db.query('select id from public.online_classes')).rows.length,0);
  console.log('Candidate synthetic checks passed: AAL, own-role protection, pending enrollment, class entitlement, private bucket flags. Not real Supabase.');
} finally { await db.close(); }
