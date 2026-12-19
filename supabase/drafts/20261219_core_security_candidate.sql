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
    if auth.uid() = old.id or public.current_user_role() is distinct from 'admin'::public.user_role then
      raise exception 'Role changes require a different administrator with verified MFA.' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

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
create policy "Library objects read by entitlement" on storage.objects for select using (
  bucket_id='library-content' and (
    public.current_user_role() in ('admin','employee_marketing')
    or exists (select 1 from public.library_items l
      where (l.file_url=storage.objects.name or l.content_url=storage.objects.name)
        and (l.is_free or exists (
          select 1 from public.enrollments e join public.students s on s.id=e.student_id
          where e.course_id=l.course_id and e.status='active'
            and s.profile_id=auth.uid() and s.status='active'
        )))
  )
);
commit;
