-- REVIEW CANDIDATE ONLY: never auto-apply. Reconcile deployed migration bodies,
-- dependencies and backup/restore first. Test exclusively in an isolated stack.
-- This draft intentionally does not enable any application feature flag.
begin;

-- Staff privileges require a verified AAL2 JWT at the database boundary; student,
-- customer and client identity remain available at their normal assurance level.
create or replace function public.current_user_role()
returns public.user_role
language sql stable security definer
set search_path = pg_catalog, public
as $$
  select case
    when p.role in ('admin','teacher','employee_hr_finance','employee_marketing')
      and coalesce(auth.jwt()->>'aal', '') <> 'aal2' then null::public.user_role
    else p.role
  end
  from public.profiles p where p.id = auth.uid()
$$;

-- IS DISTINCT FROM fails closed if role lookup fails or MFA is missing.
-- An authenticated administrator may not change their own role. A privileged
-- migration/service context with no user identity remains a separate DBA concern.
create or replace function public.prevent_role_self_escalation()
returns trigger language plpgsql security definer
set search_path = pg_catalog, public
as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null then
    raise exception 'Interactive role changes are disabled in Core Release 01.' using errcode = '42501';
  end if;
  return new;
end;
$$;

-- Existing Master OS role-management RPC. This candidate exposes no role
-- bootstrap path: an already verified administrator must manage another user.
create or replace function public.admin_set_profile_role(p_profile_id uuid, p_new_role public.user_role)
returns void language plpgsql security definer
set search_path = pg_catalog, public
as $$
begin
  if auth.uid() is null or public.current_user_role() is distinct from 'admin'::public.user_role
    or p_profile_id is null or p_profile_id = auth.uid() or p_new_role is null then
    raise exception 'Verified administrator and a different user required.' using errcode = '42501';
  end if;
  update public.profiles set role=p_new_role where id=p_profile_id;
  if not found then raise exception 'Profile not found.' using errcode='P0002'; end if;
end;
$$;
revoke all on function public.admin_set_profile_role(uuid,public.user_role) from public, anon;
-- Role management is out of Core Release 01, including direct RPC access.
revoke execute on function public.admin_set_profile_role(uuid,public.user_role) from authenticated;

-- No interactive profile lifecycle or role management in Core 01. Revoking
-- privileges prevents permissive FOR ALL policies from authorizing these paths;
-- signup provisioning remains a privileged trigger and service administration
-- remains outside the browser/API trust boundary.
revoke insert, delete on public.profiles from public, anon, authenticated;
-- The Service Hub is outside Core 01, including direct PostgREST access.
revoke all on public.service_requests, public.events, public.event_bookings
  from public, anon, authenticated;

-- Profile reads are limited to each principal's operational scope.
drop policy if exists "Profiles read own or staff" on public.profiles;
create policy "Profiles read scoped"
  on public.profiles for select
  using (id = auth.uid()
    or public.current_user_role() = 'admin'
    or (public.current_user_role() = 'teacher' and role = 'student')
    or (public.current_user_role() = 'employee_hr_finance'
        and role in ('admin','teacher','employee_hr_finance','employee_marketing')));

-- Self-service enrollment is not a direct table write. The gated RPC records
-- interest as pending and cannot choose a student or set enrollment status.
-- Default pending also prevents omitted status on a staff-created row becoming active.
alter table public.enrollments alter column status set default 'pending';
drop policy if exists "Students can enroll themselves" on public.enrollments;
create or replace function public.enroll_current_student(p_course_id uuid)
returns uuid language plpgsql security definer
set search_path = pg_catalog, public
as $$
declare v_student uuid; v_enrollment uuid;
begin
  if auth.uid() is null or public.current_user_role() is distinct from 'student'::public.user_role then
    raise exception 'Student authentication required.' using errcode = '42501';
  end if;
  select s.id into v_student from public.students s
    where s.profile_id = auth.uid() and s.status in ('pending','active');
  if v_student is null or not exists (select 1 from public.courses c where c.id=p_course_id and c.is_active) then
    raise exception 'Enrollment is unavailable.' using errcode = 'P0002';
  end if;
  insert into public.enrollments(student_id,course_id,status)
    values (v_student,p_course_id,'pending')
    on conflict (student_id,course_id) do nothing
    returning id into v_enrollment;
  if v_enrollment is null then
    select e.id into v_enrollment from public.enrollments e
      where e.student_id=v_student and e.course_id=p_course_id;
  end if;
  return v_enrollment;
end;
$$;
revoke all on function public.enroll_current_student(uuid) from public, anon;
grant execute on function public.enroll_current_student(uuid) to authenticated;

-- Core Release 01 does not expose unfinished attendance, online classes,
-- jobs or feedback via direct database APIs.
-- Revocation applies independently of any permissive RLS policy. It affects
-- ordinary clients only, not a privileged service-role bypass.
revoke all on public.attendance, public.online_classes, public.jobs, public.feedback_posts
  from public, anon, authenticated;
-- TRUNCATE is not governed by RLS. These privileges are unnecessary to
-- browser/API clients and must not be inherited from PUBLIC.
revoke truncate, references, trigger on public.profiles, public.students,
  public.courses, public.enrollments, public.library_items
  from public, anon, authenticated;
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as signature from pg_proc p
    join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public' and p.proname in ('record_attendance_once','consume_attendance_scan_rate_limit')
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f.signature);
  end loop;
end $$;

-- Only enrolled active students and MFA-verified teaching staff may read
-- course sessions. Separate management policy remains in force for staff.
drop policy if exists "Enrolled students and teachers view online classes" on public.online_classes;
create policy "Enrolled students and verified staff view online classes"
  on public.online_classes for select
  using (
    public.current_user_role() in ('admin','teacher')
    or exists (
      select 1 from public.enrollments e join public.students s on s.id=e.student_id
      where e.course_id=online_classes.course_id and e.status='active'
        and s.profile_id=auth.uid() and s.status='active'
    )
  );

-- Existing Master OS library code uses course_id. Restricted metadata requires
-- an active course entitlement; marketing/admin staff require AAL2 via helper.
alter table public.library_items add column if not exists course_id uuid references public.courses(id);
drop policy if exists "Public view free library items, authenticated view all" on public.library_items;
create policy "Library read by entitlement"
  on public.library_items for select
  using (is_free or public.current_user_role() in ('admin','employee_marketing')
    or exists (
      select 1 from public.enrollments e join public.students s on s.id=e.student_id
      where e.course_id=library_items.course_id and e.status='active'
        and s.profile_id=auth.uid() and s.status='active'
    ));

-- Buckets become private; a database policy alone cannot protect public buckets.
-- No object is deleted. Library storage links are limited to metadata-backed paths.
update storage.buckets set public=false where id in ('student-qrs','library-content');
drop policy if exists "Public read student QR images" on storage.objects;
drop policy if exists "Public read library content files" on storage.objects;
create policy "Student QR read scoped" on storage.objects for select using (
  bucket_id='student-qrs' and (
    public.current_user_role() in ('admin','teacher')
    or exists (select 1 from public.students s
      where s.id::text=split_part(storage.objects.name,'/',1)
        and s.profile_id=auth.uid() and s.status='active')
  )
);
-- QR issuance and download remain disabled to all unprivileged clients,
-- including direct Storage API access. Existing service-role functions must
-- independently be disabled before any staged deployment.
create policy "Core release blocks QR objects" on storage.objects
  as restrictive for all to anon, authenticated
  using (bucket_id <> 'student-qrs')
  with check (bucket_id <> 'student-qrs');
-- The library upload flag is off in Core 01. Enforce this independently of
-- the UI and additive legacy staff policies, while leaving reads intact.
-- Service-role maintenance remains privileged and requires separate control.
create policy "Core release blocks library inserts" on storage.objects
  as restrictive for insert to anon, authenticated
  with check (bucket_id <> 'library-content');
create policy "Core release blocks library updates" on storage.objects
  as restrictive for update to anon, authenticated
  using (bucket_id <> 'library-content') with check (bucket_id <> 'library-content');
create policy "Core release blocks library deletes" on storage.objects
  as restrictive for delete to anon, authenticated
  using (bucket_id <> 'library-content');
-- Match raw keys and legacy Supabase public/signed/authenticated URLs to the
-- same object. Percent-encoded keys intentionally fail closed until migrated.
create or replace function public.library_storage_path(p_ref text)
returns text language sql immutable strict
set search_path = pg_catalog
as $$
  select case
    when p_ref ~* '^https?://' then
      case when p_ref ~* '^https?://[^/]+/storage/v1/object/(public|sign|authenticated)/library-content/'
        then nullif(split_part(regexp_replace(p_ref, '^https?://[^/]+/storage/v1/object/(public|sign|authenticated)/library-content/', '', 'i'), '?', 1),'')
        else null end
    when p_ref !~ '^[[:space:]]*$' then ltrim(p_ref, '/')
    else null
  end
$$;
create policy "Library objects read by entitlement" on storage.objects for select using (
  bucket_id='library-content' and (
    public.current_user_role() in ('admin','employee_marketing')
    or exists (select 1 from public.library_items l
      where (public.library_storage_path(l.file_url)=storage.objects.name or public.library_storage_path(l.content_url)=storage.objects.name)
        and (l.is_free or exists (
          select 1 from public.enrollments e join public.students s on s.id=e.student_id
          where e.course_id=l.course_id and e.status='active'
            and s.profile_id=auth.uid() and s.status='active'
        )))
  )
);
commit;
