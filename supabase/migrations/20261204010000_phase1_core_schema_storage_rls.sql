-- Phase 1: Academy Website + Master OS Core — Schema Extensions, Storage Buckets & Strict RLS

alter table public.students
  add column if not exists qr_image_url text;

alter table public.students
  drop constraint if exists students_status_check;

alter table public.students
  add constraint students_status_check
  check (status in ('pending', 'active', 'rejected', 'suspended', 'graduated'));

alter table public.students
  alter column status set default 'pending';

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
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
    insert into public.students (profile_id, student_id_number, qr_code, status)
    values (
      new.id,
      generated_student_no,
      'gdi://attendance/' || generated_student_no,
      'pending'
    )
    on conflict (profile_id) do nothing;
  end if;

  return new;
end;
$$;

create or replace function public.prevent_role_self_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if auth.uid() is not null and public.current_user_role() <> 'admin' then
      raise exception 'Only Master OS administrators may change user roles.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_profile_role_immutability on public.profiles;
create trigger enforce_profile_role_immutability
  before update on public.profiles
  for each row execute function public.prevent_role_self_escalation();

alter table public.library_items
  add column if not exists file_url text,
  add column if not exists video_url text,
  add column if not exists body text;

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  company text not null,
  country text not null,
  city text,
  salary_range text not null,
  employment_type text not null default 'Full-Time',
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.jobs enable row level security;

drop policy if exists "Public view active jobs" on public.jobs;
create policy "Public view active jobs"
  on public.jobs for select
  using (is_active = true or public.current_user_role() = 'admin');

drop policy if exists "Admins manage jobs" on public.jobs;
create policy "Admins manage jobs"
  on public.jobs for all
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- Phase 1 Strict RLS Policies (Section 1.5)
drop policy if exists "Users can view own profile or admin all" on public.profiles;
create policy "Profiles read own or staff"
  on public.profiles for select
  using (
    auth.uid() = id
    or public.current_user_role() in ('admin', 'teacher', 'employee_hr_finance', 'employee_marketing')
  );

drop policy if exists "Admins manage all profiles" on public.profiles;
create policy "Admins manage all profiles"
  on public.profiles for all
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

drop policy if exists "Students view own record or staff view" on public.students;
create policy "Students read own or teacher or admin"
  on public.students for select
  using (
    profile_id = auth.uid()
    or public.current_user_role() in ('teacher', 'admin')
  );

drop policy if exists "Admins manage students" on public.students;
create policy "Admins manage students"
  on public.students for all
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

drop policy if exists "Public can view active courses" on public.courses;
create policy "Public read courses"
  on public.courses for select
  using (true);

drop policy if exists "Admins manage courses" on public.courses;
create policy "Admins manage courses"
  on public.courses for all
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

drop policy if exists "Admins manage enrollments" on public.enrollments;
create policy "Admins manage enrollments"
  on public.enrollments for all
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

drop policy if exists "Admins manage vouchers" on public.vouchers;
create policy "Admins manage vouchers"
  on public.vouchers for all
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

drop policy if exists "Authenticated users submit feedback posts" on public.feedback_posts;
drop policy if exists "Admins and marketing manage feedback posts" on public.feedback_posts;
create policy "Admins and marketing manage feedback posts"
  on public.feedback_posts for all
  using (public.current_user_role() in ('admin', 'employee_marketing'))
  with check (public.current_user_role() in ('admin', 'employee_marketing'));

drop policy if exists "Admins and teachers manage online classes" on public.online_classes;
create policy "Admins and teachers manage online classes"
  on public.online_classes for all
  using (public.current_user_role() in ('admin', 'teacher'))
  with check (public.current_user_role() in ('admin', 'teacher'));

-- Supabase Storage Buckets
insert into storage.buckets (id, name, public)
values
  ('library-content', 'library-content', true),
  ('student-qrs', 'student-qrs', true)
on conflict (id) do nothing;

drop policy if exists "Public read student QR images" on storage.objects;
create policy "Public read student QR images"
  on storage.objects for select
  using (bucket_id = 'student-qrs');

drop policy if exists "Admins upload student QR images" on storage.objects;
create policy "Admins upload student QR images"
  on storage.objects for insert
  with check (
    bucket_id = 'student-qrs'
    and public.current_user_role() in ('admin', 'teacher')
  );

drop policy if exists "Public read library content files" on storage.objects;
create policy "Public read library content files"
  on storage.objects for select
  using (bucket_id = 'library-content');

drop policy if exists "Admins and marketing upload library content" on storage.objects;
create policy "Admins and marketing upload library content"
  on storage.objects for insert
  with check (
    bucket_id = 'library-content'
    and public.current_user_role() in ('admin', 'employee_marketing')
  );

drop policy if exists "Admins and marketing delete library content" on storage.objects;
create policy "Admins and marketing delete library content"
  on storage.objects for delete
  using (
    bucket_id = 'library-content'
    and public.current_user_role() in ('admin', 'employee_marketing')
  );
