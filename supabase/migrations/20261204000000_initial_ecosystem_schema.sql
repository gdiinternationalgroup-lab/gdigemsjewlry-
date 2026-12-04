-- GDI Gems & Jewelry Ecosystem — Initial Database Schema
-- Project: GDI Gem and Jewelry Academy (arrfwadhuzzpqveuqyvw)

create extension if not exists "pgcrypto";

do $$ begin
  create type public.user_role as enum (
    'student',
    'teacher',
    'client',
    'customer',
    'employee_hr_finance',
    'employee_marketing',
    'admin'
  );
exception
  when duplicate_object then null;
end $$;

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null default 'student',
  full_name text,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- 2. Academy: Students
create sequence if not exists public.student_number_seq start 1001;

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  student_id_number text not null unique default (
    'GDI-' || extract(year from now())::int::text || '-' || lpad(nextval('public.student_number_seq')::text, 4, '0')
  ),
  qr_code text,
  status text not null default 'active' check (status in ('pending', 'active', 'suspended', 'graduated')),
  enrolled_at timestamptz not null default now()
);

-- 3. Academy: Courses
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique,
  category text not null check (category in (
    'online',
    '20-day',
    'full-time',
    'weekend',
    'residential',
    'vip-1-on-1'
  )),
  format text not null,
  duration text,
  nvq_level text,
  description text,
  price numeric(12, 2) not null default 0,
  currency text not null default 'LKR',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. Academy: Enrollments
create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  enrolled_at timestamptz not null default now(),
  status text not null default 'active' check (status in ('pending', 'active', 'completed', 'cancelled')),
  unique (student_id, course_id)
);

-- 5. Academy: Attendance
create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  course_id uuid references public.courses(id) on delete set null,
  date date not null default current_date,
  scanned_by_teacher_id uuid references public.profiles(id) on delete set null,
  method text not null default 'qr' check (method in ('qr', 'manual', 'online')),
  created_at timestamptz not null default now()
);

-- 6. Academy: Vouchers
create table if not exists public.vouchers (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  code text not null unique,
  value numeric(12, 2) not null default 0,
  is_used boolean not null default false,
  created_at timestamptz not null default now()
);

-- 7. Shared Online Library
create table if not exists public.library_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null check (type in ('article', 'video', 'guide', 'research')),
  summary text,
  content_url text,
  is_free boolean not null default false,
  created_at timestamptz not null default now()
);

-- 8. Service Hub: Service Requests
create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id) on delete cascade,
  service_type text not null,
  notes text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'in_progress', 'completed', 'rejected')),
  created_at timestamptz not null default now()
);

-- 9. Service Hub: Events
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  location text not null,
  date timestamptz not null,
  capacity integer,
  price numeric(12, 2) not null default 0,
  created_at timestamptz not null default now()
);

-- 10. Service Hub: Event Bookings
create table if not exists public.event_bookings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled')),
  created_at timestamptz not null default now(),
  unique (client_id, event_id)
);

-- 11. Shop: Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(12, 2) not null default 0,
  currency text not null default 'USD',
  media_urls text[] not null default '{}',
  vr_asset_url text,
  stock integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 12. Shop: Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.profiles(id) on delete set null,
  total numeric(12, 2) not null default 0,
  status text not null default 'pending' check (status in ('pending', 'paid', 'shipped', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- 13. Shop: Order Items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  qty integer not null check (qty > 0),
  price numeric(12, 2) not null
);

-- 14. Master OS: Employees
create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  department text not null check (department in ('hr_finance', 'marketing_sales', 'teachers', 'admin')),
  position text not null,
  created_at timestamptz not null default now()
);

-- 15. Cross-Platform: Live Feedback Wall
create table if not exists public.feedback_posts (
  id uuid primary key default gen_random_uuid(),
  author_name text not null default 'GDI Academy',
  platform_origin text not null default 'academy' check (platform_origin in ('academy', 'service-hub', 'shop', 'master-os')),
  content text not null,
  type text not null default 'announcement' check (type in ('feedback', 'announcement', 'testimonial', 'market_update')),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  is_live boolean not null default true
);

-- 16. Master OS / Academy: Online Classes
create table if not exists public.online_classes (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text,
  zoom_link text,
  whatsapp_group text,
  scheduled_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- Auto-provision profile + student record on auth signup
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
      'active'
    )
    on conflict (profile_id) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Enable Row-Level Security on all tables
alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.courses enable row level security;
alter table public.enrollments enable row level security;
alter table public.attendance enable row level security;
alter table public.vouchers enable row level security;
alter table public.library_items enable row level security;
alter table public.service_requests enable row level security;
alter table public.events enable row level security;
alter table public.event_bookings enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.employees enable row level security;
alter table public.feedback_posts enable row level security;
alter table public.online_classes enable row level security;

-- Policies
create policy "Users can view own profile or admin all"
  on public.profiles for select
  using (auth.uid() = id or public.current_user_role() in ('admin', 'teacher', 'employee_hr_finance'));

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Students view own record or staff view"
  on public.students for select
  using (profile_id = auth.uid() or public.current_user_role() in ('admin', 'teacher'));

create policy "Public can view active courses"
  on public.courses for select
  using (is_active = true or public.current_user_role() in ('admin', 'teacher', 'employee_marketing'));

create policy "Admins manage courses"
  on public.courses for all
  using (public.current_user_role() = 'admin');

create policy "Students view own enrollments"
  on public.enrollments for select
  using (
    exists (select 1 from public.students s where s.id = student_id and s.profile_id = auth.uid())
    or public.current_user_role() in ('admin', 'teacher')
  );

create policy "Students can enroll themselves"
  on public.enrollments for insert
  with check (
    exists (select 1 from public.students s where s.id = student_id and s.profile_id = auth.uid())
    or public.current_user_role() = 'admin'
  );

create policy "Students and teachers view attendance"
  on public.attendance for select
  using (
    exists (select 1 from public.students s where s.id = student_id and s.profile_id = auth.uid())
    or public.current_user_role() in ('admin', 'teacher')
  );

create policy "Teachers and admins record attendance"
  on public.attendance for insert
  with check (public.current_user_role() in ('admin', 'teacher'));

create policy "Students view own vouchers"
  on public.vouchers for select
  using (
    exists (select 1 from public.students s where s.id = student_id and s.profile_id = auth.uid())
    or public.current_user_role() = 'admin'
  );

create policy "Public view free library items, authenticated view all"
  on public.library_items for select
  using (is_free = true or auth.uid() is not null);

create policy "Marketing and admins manage library"
  on public.library_items for all
  using (public.current_user_role() in ('admin', 'employee_marketing'));

create policy "Clients manage own service requests"
  on public.service_requests for select
  using (client_id = auth.uid() or public.current_user_role() = 'admin');

create policy "Authenticated users create service requests"
  on public.service_requests for insert
  with check (client_id = auth.uid());

create policy "Public view events"
  on public.events for select
  using (true);

create policy "Clients view and create own event bookings"
  on public.event_bookings for select
  using (client_id = auth.uid() or public.current_user_role() = 'admin');

create policy "Clients book events"
  on public.event_bookings for insert
  with check (client_id = auth.uid());

create policy "Public view active shop products"
  on public.products for select
  using (is_active = true or public.current_user_role() = 'admin');

create policy "Customers view own orders"
  on public.orders for select
  using (customer_id = auth.uid() or public.current_user_role() in ('admin', 'employee_hr_finance'));

create policy "Customers view own order items"
  on public.order_items for select
  using (
    exists (select 1 from public.orders o where o.id = order_id and o.customer_id = auth.uid())
    or public.current_user_role() in ('admin', 'employee_hr_finance')
  );

create policy "HR and admins view employees"
  on public.employees for select
  using (profile_id = auth.uid() or public.current_user_role() in ('admin', 'employee_hr_finance'));

create policy "Public view live feedback posts"
  on public.feedback_posts for select
  using (is_live = true or public.current_user_role() in ('admin', 'employee_marketing'));

create policy "Authenticated users submit feedback posts"
  on public.feedback_posts for insert
  with check (auth.uid() is not null and (created_by is null or created_by = auth.uid()));

create policy "Enrolled students and teachers view online classes"
  on public.online_classes for select
  using (auth.uid() is not null);

-- Enable Realtime
do $$ begin
  alter publication supabase_realtime add table public.feedback_posts;
exception when duplicate_object then null;
end $$;

do $$ begin
  alter publication supabase_realtime add table public.attendance;
exception when duplicate_object then null;
end $$;
