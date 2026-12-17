-- GDI backend hardening draft. NEVER apply without an owner-approved isolated-staging rehearsal.
-- Existing student/library rows and Storage objects are retained; every active QR token rotates, all QR image references clear, and library object URLs normalize to paths.
-- Non-free library content needs course mapping. New security gates are inserted disabled and reruns preserve their values.

-- Staff RLS and RPC checks use this helper; require an AAL2 JWT for staff roles, not just the web middleware.
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select p.role
  from public.profiles p
  where p.id = auth.uid()
    and (
      p.role not in ('admin', 'teacher', 'employee_hr_finance', 'employee_marketing')
      or auth.jwt()->>'aal' = 'aal2'
    );
$$;

-- Security-sensitive capabilities are disabled at the database boundary until the
-- owner approves and tests each workflow. Reruns preserve owner-set values.
create table if not exists public.gdi_security_settings (
  name text primary key check (name in (
    'public_registration',
    'student_qr',
    'student_online_classes',
    'library_storage',
    'attendance_scanner',
    'role_management',
    'registration_email',
    'course_self_enrollment'
  )),
  enabled boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.gdi_security_settings enable row level security;
revoke all on public.gdi_security_settings from public, anon, authenticated;
insert into public.gdi_security_settings (name, enabled) values
  ('public_registration', false),
  ('student_qr', false),
  ('student_online_classes', false),
  ('library_storage', false),
  ('attendance_scanner', false),
  ('role_management', false),
  ('registration_email', false),
  ('course_self_enrollment', false)
on conflict (name) do nothing;

create or replace function public.gdi_feature_enabled(p_feature text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((
    select s.enabled
    from public.gdi_security_settings s
    where s.name = p_feature
  ), false)
  and p_feature in (
    'public_registration', 'student_qr', 'student_online_classes',
    'library_storage', 'attendance_scanner', 'role_management',
    'registration_email', 'course_self_enrollment'
  );
$$;
revoke all on function public.gdi_feature_enabled(text) from public;
grant execute on function public.gdi_feature_enabled(text) to anon, authenticated;

-- Restrict the profile directory at the database boundary, not just the UI query.
drop policy if exists "Users can view own profile or admin all" on public.profiles;
drop policy if exists "Profiles read own or staff" on public.profiles;
drop policy if exists "GDI profiles read own or role-scoped staff" on public.profiles;
create policy "GDI profiles read own or role-scoped staff"
  on public.profiles for select
  using (
    auth.uid() = id
    or public.current_user_role() = 'admin'
    or (
      public.current_user_role() = 'teacher'
      and role in ('student', 'teacher')
    )
    or (
      public.current_user_role() = 'employee_hr_finance'
      and role in ('admin', 'teacher', 'employee_hr_finance', 'employee_marketing')
    )
    or (
      public.current_user_role() = 'employee_marketing'
      and role in ('admin', 'employee_marketing')
    )
  );

-- 1) Rotate every active QR bearer token; clear passes and old image references
-- for non-active students. Keep Storage objects for owner-approved retention.
-- New passes are issued only after admission approval by the guarded Edge Function.
update public.students
set qr_code = case
      when status = 'active' then 'gdi://attendance/' || encode(gen_random_bytes(32), 'hex')
      else null
    end,
    qr_image_url = null
where status = 'active'
   or qr_code is not null
   or qr_image_url is not null;

create unique index if not exists students_qr_code_unique_idx
  on public.students (qr_code)
  where qr_code is not null;

-- Revoke QR credentials and references whenever a student is not active. Keep any
-- existing Storage object for owner-approved retention; the private bucket and
-- cleared row reference make it unavailable through application flows. Reactivation
-- therefore requires an explicit fresh QR issuance.
create or replace function public.enforce_active_student_qr_state()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if new.status <> 'active' then
    new.qr_code := null;
    new.qr_image_url := null;
  end if;
  return new;
end;
$$;
revoke all on function public.enforce_active_student_qr_state() from public, anon, authenticated;

drop trigger if exists students_active_qr_state_guard on public.students;
create trigger students_active_qr_state_guard
  before insert or update of status, qr_code, qr_image_url on public.students
  for each row execute function public.enforce_active_student_qr_state();

-- Public signup is server-gated, and new student records start pending with no QR pass.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  assigned_role public.user_role := 'student';
  generated_student_no text;
begin
  if new.raw_user_meta_data ? 'role' then
    begin
      assigned_role := (new.raw_user_meta_data->>'role')::public.user_role;
    exception when others then
      assigned_role := 'student';
    end;
  end if;

  if assigned_role not in ('student', 'client', 'customer') then
    assigned_role := 'student';
  end if;

  if not public.gdi_feature_enabled('public_registration') then
    raise exception 'public registration is temporarily disabled' using errcode = '55000';
  end if;

  insert into public.profiles (id, role, full_name, phone)
  values (
    new.id,
    assigned_role,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'phone'
  )
  on conflict (id) do nothing;

  if assigned_role = 'student' then
    generated_student_no := 'GDI-' || extract(year from now())::int::text || '-' || lpad(nextval('public.student_number_seq')::text, 4, '0');
    insert into public.students (profile_id, student_id_number, status)
    values (new.id, generated_student_no, 'pending')
    on conflict (profile_id) do nothing;
  end if;

  return new;
end;
$$;

-- QR image references were cleared during token rotation. The underlying
-- Storage objects remain untouched; approved pass issuance creates new private objects.
-- 2) Make QR and library buckets private without deleting any objects.
update storage.buckets
set public = false
where id in ('student-qrs', 'library-content');

-- QR objects are scoped by the first folder component (student row UUID).
drop policy if exists "Public read student QR images" on storage.objects;
drop policy if exists "Admins upload student QR images" on storage.objects;
drop policy if exists "GDI read own or staff student QR objects" on storage.objects;
drop policy if exists "GDI write own or staff student QR objects" on storage.objects;
drop policy if exists "GDI staff manage student QR objects" on storage.objects;
create policy "GDI read own or staff student QR objects"
  on storage.objects for select
  using (
    bucket_id = 'student-qrs'
    and public.gdi_feature_enabled('student_qr')
    and (
      public.current_user_role() in ('admin', 'teacher')
      or (
        public.current_user_role() = 'student'
        and exists (
          select 1 from public.students s
          where s.id::text = (storage.foldername(name))[1]
            and s.profile_id = auth.uid()
            and s.status = 'active'
        )
      )
    )
  );
create policy "GDI staff manage student QR objects"
  on storage.objects for all
  using (
    bucket_id = 'student-qrs'
    and public.gdi_feature_enabled('student_qr')
    and public.current_user_role() in ('admin', 'teacher')
  )
  with check (
    bucket_id = 'student-qrs'
    and public.gdi_feature_enabled('student_qr')
    and public.current_user_role() in ('admin', 'teacher')
  );

-- 3) Replace the live broad online-class SELECT policy. Staff with AAL2 and
-- currently active students for the class course may see its meeting links.
drop policy if exists "Enrolled students and teachers view online classes" on public.online_classes;
create policy "Enrolled students and teachers view online classes"
  on public.online_classes for select
  using (
    public.current_user_role() in ('admin', 'teacher')
    or (
      public.gdi_feature_enabled('student_online_classes')
      and public.current_user_role() = 'student'
      and exists (
        select 1
        from public.students s
        join public.enrollments e on e.student_id = s.id
        where s.profile_id = auth.uid()
          and s.status = 'active'
          and e.course_id = online_classes.course_id
          and e.status = 'active'
      )
    )
  );

-- 4) Associate restricted library publications with their course for real entitlement checks.
alter table public.library_items
  add column if not exists course_id uuid references public.courses(id) on delete set null;

update public.library_items
set file_url = regexp_replace(
  file_url,
  '^https?://[^/]+/storage/v1/object/public/library-content/',
  ''
)
where file_url ~ '^https?://[^/]+/storage/v1/object/public/library-content/';

update public.library_items
set content_url = regexp_replace(
  content_url,
  '^https?://[^/]+/storage/v1/object/public/library-content/',
  ''
)
where content_url ~ '^https?://[^/]+/storage/v1/object/public/library-content/';

drop policy if exists "Public view free library items, authenticated view all" on public.library_items;
drop policy if exists "Public view free library items and scoped access" on public.library_items;
create policy "Public view free library items and scoped access"
  on public.library_items for select
  using (
    is_free
    or public.current_user_role() in ('admin', 'teacher', 'employee_marketing')
    or (
      public.gdi_feature_enabled('library_storage')
      and public.current_user_role() = 'student'
      and course_id is not null
      and exists (
        select 1
        from public.enrollments e
        join public.students s on s.id = e.student_id
        where s.profile_id = auth.uid()
          and s.status = 'active'
          and e.course_id = library_items.course_id
          and e.status = 'active'
      )
    )
  );

-- Free objects remain publicly fetchable only when linked to an explicitly free item.
drop policy if exists "Public read library content files" on storage.objects;
drop policy if exists "GDI read entitled library files" on storage.objects;
drop policy if exists "Admins and marketing upload library content" on storage.objects;
drop policy if exists "Admins and marketing update library content" on storage.objects;
drop policy if exists "Admins and marketing delete library content" on storage.objects;
create policy "GDI read entitled library files"
  on storage.objects for select
  using (
    bucket_id = 'library-content'
    and public.gdi_feature_enabled('library_storage')
    and exists (
      select 1 from public.library_items li
      where (
        li.file_url = storage.objects.name
        or li.content_url = storage.objects.name
        or right(coalesce(li.file_url, ''), length(storage.objects.name) + 1) = '/' || storage.objects.name
        or right(coalesce(li.content_url, ''), length(storage.objects.name) + 1) = '/' || storage.objects.name
      )
      and (
        li.is_free
        or public.current_user_role() in ('admin', 'teacher', 'employee_marketing')
        or (
          public.gdi_feature_enabled('library_storage')
          and public.current_user_role() = 'student'
          and li.course_id is not null
          and exists (
            select 1 from public.enrollments e
            join public.students s on s.id = e.student_id
            where s.profile_id = auth.uid()
              and s.status = 'active'
              and e.course_id = li.course_id
              and e.status = 'active'
          )
        )
      )
    )
  );
create policy "Admins and marketing upload library content"
  on storage.objects for insert
  with check (
    bucket_id = 'library-content'
    and public.gdi_feature_enabled('library_storage')
    and public.current_user_role() in ('admin', 'employee_marketing')
  );
create policy "Admins and marketing update library content"
  on storage.objects for update
  using (
    bucket_id = 'library-content'
    and public.gdi_feature_enabled('library_storage')
    and public.current_user_role() in ('admin', 'employee_marketing')
  )
  with check (
    bucket_id = 'library-content'
    and public.gdi_feature_enabled('library_storage')
    and public.current_user_role() in ('admin', 'employee_marketing')
  );
create policy "Admins and marketing delete library content"
  on storage.objects for delete
  using (
    bucket_id = 'library-content'
    and public.gdi_feature_enabled('library_storage')
    and public.current_user_role() in ('admin', 'employee_marketing')
  );

-- 5) Per-user throttles. No direct table access is granted; SECURITY DEFINER wrappers are the only interface.
create table if not exists public.gdi_user_rate_limits (
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null check (action in ('attendance_scan', 'registration_email', 'student_qr_issuance')),
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0 check (request_count >= 0),
  primary key (user_id, action)
);
alter table public.gdi_user_rate_limits enable row level security;
revoke all on public.gdi_user_rate_limits from public, anon, authenticated;
alter table public.gdi_user_rate_limits
  drop constraint if exists gdi_user_rate_limits_action_check;
alter table public.gdi_user_rate_limits
  add constraint gdi_user_rate_limits_action_check
  check (action in ('attendance_scan', 'registration_email', 'student_qr_issuance'));

create or replace function public._consume_gdi_user_rate_limit(
  p_action text,
  p_max_requests integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_started timestamptz;
  v_count integer;
begin
  if v_user_id is null
     or p_max_requests < 1
     or p_window_seconds < 1
     or p_action not in ('attendance_scan', 'registration_email', 'student_qr_issuance') then
    return false;
  end if;

  insert into public.gdi_user_rate_limits (user_id, action, window_started_at, request_count)
  values (v_user_id, p_action, now(), 1)
  on conflict (user_id, action) do update
  set window_started_at = case
        when now() >= public.gdi_user_rate_limits.window_started_at
          + make_interval(secs => p_window_seconds) then now()
        else public.gdi_user_rate_limits.window_started_at
      end,
      request_count = case
        when now() >= public.gdi_user_rate_limits.window_started_at
          + make_interval(secs => p_window_seconds) then 1
        else public.gdi_user_rate_limits.request_count + 1
      end
  returning window_started_at, request_count into v_started, v_count;

  return v_count <= p_max_requests;
end;
$$;
revoke all on function public._consume_gdi_user_rate_limit(text, integer, integer) from public, anon, authenticated;

drop function if exists public.consume_attendance_scan_rate_limit();
create function public.consume_attendance_scan_rate_limit()
returns boolean
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.gdi_feature_enabled('attendance_scanner')
    and public._consume_gdi_user_rate_limit('attendance_scan', 20, 60);
$$;
revoke all on function public.consume_attendance_scan_rate_limit() from public, anon;
grant execute on function public.consume_attendance_scan_rate_limit() to authenticated;

drop function if exists public.consume_registration_email_rate_limit();
create function public.consume_registration_email_rate_limit()
returns boolean
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.gdi_feature_enabled('registration_email')
    and public._consume_gdi_user_rate_limit('registration_email', 2, 3600);
$$;
revoke all on function public.consume_registration_email_rate_limit() from public, anon;
grant execute on function public.consume_registration_email_rate_limit() to authenticated;

create or replace function public.consume_student_qr_issuance_rate_limit()
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_role public.user_role := public.current_user_role();
begin
  if not public.gdi_feature_enabled('student_qr') then
    return false;
  end if;
  if v_role = 'admin' then
    return public._consume_gdi_user_rate_limit('student_qr_issuance', 25, 3600);
  end if;
  if v_role = 'student' then
    return public._consume_gdi_user_rate_limit('student_qr_issuance', 5, 3600);
  end if;
  return false;
end;
$$;
revoke all on function public.consume_student_qr_issuance_rate_limit() from public, anon;
grant execute on function public.consume_student_qr_issuance_rate_limit() to authenticated;

-- 6) Atomic, role-checked, idempotent QR attendance. Advisory lock serializes repeated scans for the same student/course/day.
drop function if exists public.record_attendance_once(text, uuid);
create function public.record_attendance_once(
  p_qr_token text,
  p_course_id uuid default null
)
returns table(attendance_id uuid, student_id uuid, duplicate boolean)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_role public.user_role := public.current_user_role();
  v_student public.students%rowtype;
  v_attendance public.attendance%rowtype;
begin
  if auth.uid() is null or v_role is null or v_role not in ('admin', 'teacher') then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  if not public.gdi_feature_enabled('attendance_scanner') then
    raise exception 'attendance scanning is temporarily disabled' using errcode = '55000';
  end if;
  if p_qr_token is null or p_qr_token !~ '^[a-f0-9]{64}$' then
    raise exception 'invalid attendance token' using errcode = '22023';
  end if;
  if not coalesce(public.consume_attendance_scan_rate_limit(), false) then
    raise exception 'attendance scan rate limit exceeded' using errcode = 'P0001';
  end if;

  select s.* into v_student
  from public.students s
  where s.qr_code = 'gdi://attendance/' || p_qr_token
    and s.status = 'active'
  limit 1;

  if not found then
    raise exception 'attendance token not found' using errcode = 'P0002';
  end if;

  if p_course_id is not null and not exists (
    select 1 from public.enrollments e
    where e.student_id = v_student.id
      and e.course_id = p_course_id
      and e.status = 'active'
  ) then
    raise exception 'student is not actively enrolled in this course' using errcode = '42501';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(
    v_student.id::text || ':' || coalesce(p_course_id::text, 'none') || ':' || current_date::text,
    0
  ));

  select a.* into v_attendance
  from public.attendance a
  where a.student_id = v_student.id
    and a.course_id is not distinct from p_course_id
    and a.date = current_date
  order by a.created_at asc
  limit 1;

  if found then
    return query select v_attendance.id, v_student.id, true;
    return;
  end if;

  insert into public.attendance (student_id, course_id, scanned_by_teacher_id, method)
  values (v_student.id, p_course_id, auth.uid(), 'qr')
  returning * into v_attendance;

  return query select v_attendance.id, v_student.id, false;
end;
$$;
revoke all on function public.record_attendance_once(text, uuid) from public, anon;
grant execute on function public.record_attendance_once(text, uuid) to authenticated;

-- Live history presently contains 20261204212712 and 20261204221608 only;
-- this source migration is not applied. Use an owner-approved staging diff before any production execution.

-- 7) Prevent authenticated users from changing their own role through the broad profile UPDATE policy.
create or replace function public.guard_profile_role_update()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.role is distinct from old.role
     and coalesce(auth.role(), '') <> 'service_role' then
    if new.id = auth.uid()
       or public.current_user_role() is distinct from 'admin' then
      raise exception 'only an administrator may change another profile role' using errcode = '42501';
    end if;
    if not public.gdi_feature_enabled('role_management') then
      raise exception 'role management is temporarily disabled' using errcode = '55000';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public.guard_profile_role_update() from public, anon, authenticated;

drop trigger if exists enforce_profile_role_immutability on public.profiles;
drop trigger if exists profiles_role_update_guard on public.profiles;
create trigger profiles_role_update_guard
  before update of role on public.profiles
  for each row execute function public.guard_profile_role_update();

-- Role changes and employee projection are one administrator-only transaction.
create or replace function public.admin_set_profile_role(
  p_profile_id uuid,
  p_new_role public.user_role
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null or public.current_user_role() is distinct from 'admin' then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  if not public.gdi_feature_enabled('role_management') then
    raise exception 'role management is temporarily disabled' using errcode = '55000';
  end if;
  if p_profile_id is null or p_new_role is null then
    raise exception 'invalid role update' using errcode = '22023';
  end if;
  if p_profile_id = auth.uid() then
    raise exception 'administrators cannot change their own role' using errcode = '42501';
  end if;

  update public.profiles set role = p_new_role where id = p_profile_id;
  if not found then
    raise exception 'profile not found' using errcode = 'P0002';
  end if;

  if p_new_role in ('admin', 'teacher', 'employee_hr_finance', 'employee_marketing') then
    insert into public.employees (profile_id, department, position)
    values (
      p_profile_id,
      case p_new_role
        when 'admin' then 'admin'
        when 'teacher' then 'teachers'
        when 'employee_marketing' then 'marketing_sales'
        else 'hr_finance'
      end,
      case p_new_role
        when 'admin' then 'Master OS Administrator'
        when 'teacher' then 'Faculty / Gemologist'
        when 'employee_marketing' then 'Marketing & Sales'
        else 'HR & Finance'
      end
    )
    on conflict (profile_id) do update
      set department = excluded.department, position = excluded.position;
  else
    delete from public.employees where profile_id = p_profile_id;
  end if;
end;
$$;
revoke all on function public.admin_set_profile_role(uuid, public.user_role) from public, anon;
grant execute on function public.admin_set_profile_role(uuid, public.user_role) to authenticated;

-- 8) Remove the legacy direct INSERT policy: it lets a student create an `active`
-- enrollment row directly. The RPC below always creates a pending row.
drop policy if exists "Students can enroll themselves" on public.enrollments;

-- Self-service enrollment without granting direct student INSERT access.
create or replace function public.enroll_current_student(p_course_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_student_id uuid;
  v_enrollment_id uuid;
begin
  if auth.uid() is null or public.current_user_role() is distinct from 'student' then
    raise exception 'student sign-in required' using errcode = '42501';
  end if;
  if not public.gdi_feature_enabled('course_self_enrollment') then
    raise exception 'course self-enrollment is temporarily disabled' using errcode = '55000';
  end if;
  if p_course_id is null or not exists (
    select 1 from public.courses c where c.id = p_course_id and c.is_active
  ) then
    raise exception 'course unavailable' using errcode = 'P0002';
  end if;

  select s.id into v_student_id
  from public.students s
  where s.profile_id = auth.uid() and s.status in ('pending', 'active')
  limit 1;
  if v_student_id is null then
    raise exception 'student record unavailable' using errcode = 'P0002';
  end if;

  insert into public.enrollments (student_id, course_id, status)
  values (v_student_id, p_course_id, 'pending')
  on conflict (student_id, course_id) do nothing;

  select e.id into v_enrollment_id
  from public.enrollments e
  where e.student_id = v_student_id and e.course_id = p_course_id;
  return v_enrollment_id;
end;
$$;
revoke all on function public.enroll_current_student(uuid) from public, anon;
grant execute on function public.enroll_current_student(uuid) to authenticated;
