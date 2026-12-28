import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Synthetic PGlite rehearsal using selected observed target constraints/grants.
// Not Supabase Auth/PostgREST, full production catalog, email or independent review.
describe("retained schema signup and enrollment rehearsal", () => {
  it("provisions only students, denies escalation, and permits AAL2-only approval", async () => {
    const db = new PGlite();
    try {
      await db.exec(`
        create role anon; create role authenticated;
        create schema auth;
        create type public.user_role as enum ('student','client','customer','admin','teacher','employee_hr_finance','employee_marketing');
        create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb);
        create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
        create function auth.jwt() returns jsonb language sql stable as $$ select jsonb_build_object('aal', current_setting('request.jwt.claim.aal', true)) $$;
        create table public.profiles (id uuid primary key references auth.users(id) on delete cascade, role public.user_role not null default 'student', full_name text, phone text);
        create sequence public.student_number_seq start 1001;
        create table public.students (
          id uuid primary key default gen_random_uuid(), profile_id uuid not null unique references public.profiles(id) on delete cascade,
          student_id_number text unique not null default ('GDI-' || extract(year from now())::int::text || '-' || lpad(nextval('public.student_number_seq')::text,4,'0')),
          qr_code text, status text not null default 'pending' check (status in ('pending','active','rejected','suspended','graduated'))
        );
        create table public.courses (id uuid primary key, is_active boolean not null default true);
        create table public.enrollments (id uuid primary key default gen_random_uuid(), student_id uuid not null references public.students(id), course_id uuid not null references public.courses(id), status text not null default 'pending' check (status in ('pending','active','completed','cancelled')), unique(student_id, course_id));
        create function public.current_user_role() returns public.user_role language sql stable security definer set search_path=pg_catalog,public as $$
          select case when p.role in ('admin','teacher','employee_hr_finance','employee_marketing') and coalesce(auth.jwt()->>'aal','') <> 'aal2' then null::public.user_role else p.role end from public.profiles p where p.id=auth.uid()
        $$;
        create function public.prevent_role_self_escalation() returns trigger language plpgsql security definer set search_path=pg_catalog,public as $$
          begin if new.role is distinct from old.role and auth.uid() is not null then raise exception 'Interactive role changes disabled' using errcode='42501'; end if; return new; end
        $$;
        create trigger enforce_profile_role_immutability before update on public.profiles for each row execute function public.prevent_role_self_escalation();
        alter table public.profiles enable row level security; alter table public.students enable row level security;
        alter table public.courses enable row level security; alter table public.enrollments enable row level security;
        create policy profile_read on public.profiles for select using (id=auth.uid() or public.current_user_role()='admin');
        create policy profile_own_update on public.profiles for update using (id=auth.uid()) with check (id=auth.uid());
        create policy student_read on public.students for select using (profile_id=auth.uid() or public.current_user_role() in ('admin','teacher'));
        create policy student_admin on public.students for all using (public.current_user_role()='admin') with check (public.current_user_role()='admin');
        create policy course_read on public.courses for select using (true);
        create policy enrollment_read on public.enrollments for select using (exists(select 1 from public.students s where s.id=student_id and s.profile_id=auth.uid()) or public.current_user_role() in ('admin','teacher'));
        create policy enrollment_admin on public.enrollments for all using (public.current_user_role()='admin') with check (public.current_user_role()='admin');
        grant usage on schema public,auth to authenticated;
        grant select on public.profiles,public.students,public.courses,public.enrollments to authenticated;
        grant insert on public.enrollments to authenticated;
        grant update(status) on public.enrollments,public.students to authenticated;
        create function public.enroll_current_student(p_course_id uuid) returns uuid language plpgsql security definer set search_path=pg_catalog,public as $$
        declare v_student uuid; v_enrollment uuid; begin
          if auth.uid() is null or public.current_user_role() is distinct from 'student'::public.user_role then raise exception 'Student authentication required.' using errcode='42501'; end if;
          select s.id into v_student from public.students s where s.profile_id=auth.uid() and s.status in ('pending','active');
          if v_student is null or not exists(select 1 from public.courses c where c.id=p_course_id and c.is_active) then raise exception 'Enrollment is unavailable.' using errcode='P0002'; end if;
          insert into public.enrollments(student_id,course_id,status) values(v_student,p_course_id,'pending') on conflict(student_id,course_id) do nothing returning id into v_enrollment;
          if v_enrollment is null then select e.id into v_enrollment from public.enrollments e where e.student_id=v_student and e.course_id=p_course_id; end if;
          return v_enrollment;
        end $$;
        revoke all on function public.enroll_current_student(uuid) from public,anon;
        grant execute on function public.enroll_current_student(uuid) to authenticated;
      `);
      // The observed four-character default truncates longer sequence values;
      // a separate migration is needed before this can safely scale past 9999.
      expect((await db.query("select lpad('10000',4,'0') as generated_part")).rows).toEqual([{ generated_part: "1000" }]);
      await db.exec(readFileSync("supabase/drafts/20261220_event_student_signup_candidate.sql", "utf8"));
      await db.exec(readFileSync("supabase/drafts/20261221_student_profile_candidate.sql", "utf8"));
      await db.exec("create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user()");
      const student = "10000000-0000-4000-8000-000000000001";
      const admin = "10000000-0000-4000-8000-000000000002";
      const other = "10000000-0000-4000-8000-000000000003";
      const course = "20000000-0000-4000-8000-000000000001";
      await db.query("insert into auth.users values ($1,'student@example.invalid',$2::jsonb),($3,'admin@example.invalid',null),($4,'other@example.invalid',null)", [student, JSON.stringify({ role: "admin", full_name: "Synthetic" }), admin, other]);
      await db.query("update public.profiles set role='admin' where id=$1", [admin]);
      await db.query("insert into public.courses (id) values ($1)", [course]);
      expect((await db.query("select role from public.profiles where id=$1", [student])).rows).toEqual([{ role: "student" }]);
      expect((await db.query("select status,qr_code from public.students where profile_id=$1", [student])).rows).toEqual([{ status: "pending", qr_code: null }]);
      await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','${student}',false); select set_config('request.jwt.claim.aal','aal1',false);`);
      await expect(db.query("update public.profiles set role='admin' where id=$1", [student])).rejects.toThrow();
      await expect(db.query("update public.profiles set full_name='Changed' where id=$1", [student])).rejects.toThrow();
      await expect(db.query("select public.update_own_student_profile($1,$2)", [" ", null])).rejects.toThrow();
      await expect(db.query("select public.update_own_student_profile($1,$2)", ["x".repeat(201), null])).rejects.toThrow();
      await db.query("select public.update_own_student_profile($1,$2)", ["  Synthetic Learner  ", " 123 "]);
      expect((await db.query("select role,full_name,phone from public.profiles where id=$1", [student])).rows).toEqual([{ role: "student", full_name: "Synthetic Learner", phone: "123" }]);
      expect((await db.query("update public.students set status='active' where profile_id=$1 returning id", [student])).rows).toHaveLength(0);
      expect((await db.query("select id from public.students where profile_id=$1", [other])).rows).toHaveLength(0);
      await expect(db.query("insert into public.enrollments(student_id,course_id,status) select id,$1,'active' from public.students where profile_id=$2", [course, student])).rejects.toThrow();
      await db.query("select public.enroll_current_student($1)", [course]);
      await db.query("select public.enroll_current_student($1)", [course]);
      expect((await db.query("select status from public.enrollments")).rows).toEqual([{ status: "pending" }]);
      await db.exec(`select set_config('request.jwt.claim.sub','${admin}',false);`);
      await expect(db.query("select public.update_own_student_profile($1,$2)", ["Not student", null])).rejects.toThrow();
      expect((await db.query("update public.enrollments set status='active' returning status")).rows).toHaveLength(0);
      await db.exec("select set_config('request.jwt.claim.aal','aal2',false)");
      expect((await db.query("update public.enrollments set status='active' returning status")).rows).toEqual([{ status: "active" }]);
      await db.exec(`select set_config('request.jwt.claim.sub','${student}',false); select set_config('request.jwt.claim.aal','aal1',false);`);
      expect((await db.query("select status from public.enrollments")).rows).toEqual([{ status: "active" }]);
    } finally { await db.close(); }
  }, 30_000);
});
