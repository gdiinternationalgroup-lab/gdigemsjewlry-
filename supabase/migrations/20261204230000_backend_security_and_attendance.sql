-- GDI phase 1 backend hardening. REVIEW/TEST ON AN ISOLATED STAGING PROJECT FIRST.
-- This migration preserves existing rows. Existing non-free library content needs course mapping before student access is restored.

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

-- 1) Rotate stable student-number QR payloads to random opaque bearer tokens.
update public.students
set qr_code = 'gdi://attendance/' || encode(gen_random_bytes(32), 'hex')
where qr_code is null
   or qr_code !~ '^gdi://attendance/[a-f0-9]{64}$';

create unique index if not exists students_qr_code_unique_idx
  on public.students (qr_code)
  where qr_code is not null;

-- Ensure signups created after this migration also receive a non-guessable QR token.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  assigned_role public.user_role := 'student';
  generated_student_no text;
  generated_qr_token text;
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
    generated_qr_token := encode(gen_random_bytes(32), 'hex');
    insert into public.students (profile_id, student_id_number, qr_code, status)
    values (
      new.id,
      generated_student_no,
      'gdi://attendance/' || generated_qr_token,
      'pending'
    )
    on conflict (profile_id) do nothing;
  end if;

  return new;
end;
$$;

-- Keep private object path references rather than permanent public URLs.
update public.students
set qr_image_url = regexp_replace(
  qr_image_url,
  '^https?://[^/]+/storage/v1/object/public/student-qrs/',
  ''
)
where qr_image_url ~ '^https?://[^/]+/storage/v1/object/public/student-qrs/';

-- 2) Make QR and library buckets private without deleting any objects.
update storage.buckets
set public = false
where id in ('student-qrs', 'library-content');

-- QR objects are scoped by the first folder component (student row UUID).
drop policy if exists "Public read student QR images" on storage.objects;
drop policy if exists "Admins upload student QR images" on storage.objects;
drop policy if exists "GDI read own or staff student QR objects" on storage.objects;
drop policy if exists "GDI write own or staff student QR objects" on storage.objects;
create policy "GDI read own or staff student QR objects"
  on storage.objects for select
  using (
    bucket_id = 'student-qrs'
    and (
      public.current_user_role() in ('admin', 'teacher')
      or exists (
        select 1 from public.students s
        where s.id::text = (storage.foldername(name))[1]
          and s.profile_id = auth.uid()
      )
    )
  );
create policy "GDI write own or staff student QR objects"
  on storage.objects for all
  using (
    bucket_id = 'student-qrs'
    and (
      public.current_user_role() in ('admin', 'teacher')
      or exists (
        select 1 from public.students s
        where s.id::text = (storage.foldername(name))[1]
          and s.profile_id = auth.uid()
      )
    )
  )
  with check (
    bucket_id = 'student-qrs'
    and (
      public.current_user_role() in ('admin', 'teacher')
      or exists (
        select 1 from public.students s
        where s.id::text = (storage.foldername(name))[1]
          and s.profile_id = auth.uid()
      )
    )
  );

-- 3) Associate restricted library publications with their course for real entitlement checks.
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
      course_id is not null
      and exists (
        select 1
        from public.enrollments e
        join public.students s on s.id = e.student_id
        where s.profile_id = auth.uid()
          and e.course_id = library_items.course_id
          and e.status = 'active'
      )
    )
  );

-- Free objects remain publicly fetchable only when linked to an explicitly free item.
drop policy if exists "Public read library content files" on storage.objects;
drop policy if exists "GDI read entitled library files" on storage.objects;
drop policy if exists "Admins and marketing upload library content" on storage.objects;
drop policy if exists "Admins and marketing delete library content" on storage.objects;
create policy "GDI read entitled library files"
  on storage.objects for select
  using (
    bucket_id = 'library-content'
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
          li.course_id is not null
          and exists (
            select 1 from public.enrollments e
            join public.students s on s.id = e.student_id
            where s.profile_id = auth.uid()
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
    and public.current_user_role() in ('admin', 'employee_marketing')
  );
create policy "Admins and marketing update library content"
  on storage.objects for update
  using (
    bucket_id = 'library-content'
    and public.current_user_role() in ('admin', 'employee_marketing')
  )
  with check (
    bucket_id = 'library-content'
    and public.current_user_role() in ('admin', 'employee_marketing')
  );
create policy "Admins and marketing delete library content"
  on storage.objects for delete
  using (
    bucket_id = 'library-content'
    and public.current_user_role() in ('admin', 'employee_marketing')
  );

-- 4) Per-user throttles. No direct table access is granted; SECURITY DEFINER wrappers are the only interface.
create table if not exists public.gdi_user_rate_limits (
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null check (action in ('attendance_scan', 'registration_email')),
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0 check (request_count >= 0),
  primary key (user_id, action)
);
alter table public.gdi_user_rate_limits enable row level security;
revoke all on public.gdi_user_rate_limits from anon, authenticated;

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
  if v_user_id is null or p_action not in ('attendance_scan', 'registration_email') then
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
as $$ select public._consume_gdi_user_rate_limit('attendance_scan', 20, 60); $$;
revoke all on function public.consume_attendance_scan_rate_limit() from public, anon;
grant execute on function public.consume_attendance_scan_rate_limit() to authenticated;

drop function if exists public.consume_registration_email_rate_limit();
create function public.consume_registration_email_rate_limit()
returns boolean
language sql
security definer
set search_path = public, pg_temp
as $$ select public._consume_gdi_user_rate_limit('registration_email', 2, 3600); $$;
revoke all on function public.consume_registration_email_rate_limit() from public, anon;
grant execute on function public.consume_registration_email_rate_limit() to authenticated;

-- 5) Atomic, role-checked, idempotent QR attendance. Advisory lock serializes repeated scans for the same student/course/day.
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
  if auth.uid() is null or v_role not in ('admin', 'teacher') then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  if p_qr_token is null or p_qr_token !~ '^[a-f0-9]{64}$' then
    raise exception 'invalid attendance token' using errcode = '22023';
  end if;
  if not public.consume_attendance_scan_rate_limit() then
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

-- Existing hosted migration versions differ from these source filenames. Apply only after a reviewed staging diff.

-- 6) Prevent authenticated users from changing their own role through the broad profile UPDATE policy.
create or replace function public.guard_profile_role_update()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.role is distinct from old.role
     and coalesce(auth.role(), '') <> 'service_role'
     and public.current_user_role() is distinct from 'admin' then
    raise exception 'only an administrator may change profile roles' using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function public.guard_profile_role_update() from public, anon, authenticated;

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
  if auth.uid() is null or public.current_user_role() <> 'admin' then
    raise exception 'not authorized' using errcode = '42501';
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

-- 7) Remove the legacy direct INSERT policy: it lets a student create an `active`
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
  if auth.uid() is null or public.current_user_role() <> 'student' then
    raise exception 'student sign-in required' using errcode = '42501';
  end if;
  if p_course_id is null or not exists (
    select 1 from public.courses c where c.id = p_course_id and c.is_active
  ) then
    raise exception 'course unavailable' using errcode = 'P0002';
  end if;

  select s.id into v_student_id
  from public.students s
  where s.profile_id = auth.uid() and s.status not in ('rejected', 'suspended')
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
