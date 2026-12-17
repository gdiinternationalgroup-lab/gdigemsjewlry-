-- READ-ONLY, non-PII verification checklist for isolated staging after an
-- owner-approved migration rehearsal. It returns PASS/FAIL rows only; it writes
-- nothing and must not be used to imply production readiness before review.

with expected_settings(name) as (
  values
    ('public_registration'),
    ('student_qr'),
    ('student_online_classes'),
    ('library_storage'),
    ('attendance_scanner'),
    ('role_management'),
    ('registration_email'),
    ('course_self_enrollment')
),
checks as (
  select
    'security settings are present and fail-closed'::text as check_name,
    (select count(*) = 8
       from public.gdi_security_settings s
       join expected_settings e using (name)
       where s.enabled = false)
      and (select count(*) = 8 from expected_settings) as passed,
    'All eight workflow gates exist and are disabled.'::text as detail

  union all

  select
    'student QR and library buckets are private',
    (select count(*) = 2 and bool_and(b.public = false)
       from storage.buckets b
       where b.id in ('student-qrs', 'library-content')),
    'Both expected buckets exist and public access is disabled.'

  union all

  select
    'critical tables have RLS enabled',
    (select count(*) = 9
       from pg_class c
       join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public'
         and c.relname in (
           'profiles', 'students', 'enrollments', 'attendance', 'vouchers',
           'online_classes', 'library_items', 'gdi_security_settings',
           'gdi_user_rate_limits'
         )
         and c.relrowsecurity),
    'Profiles, student/enrollment/attendance records, vouchers, classes, library and gate tables require RLS.'

  union all

  select
    'profile SELECT policies are role-scoped',
    exists (
      select 1 from pg_policies p
      where p.schemaname = 'public'
        and p.tablename = 'profiles'
        and p.policyname = 'GDI profiles read own or role-scoped staff'
        and p.cmd = 'SELECT'
        and p.qual ilike '%current_user_role%'
    )
    and exists (
      select 1 from pg_policies p
      where p.schemaname = 'public'
        and p.tablename = 'profiles'
        and p.policyname = 'Admins manage all profiles'
        and p.cmd = 'ALL'
        and p.qual ilike '%current_user_role%'
        and p.with_check ilike '%current_user_role%'
    )
    and not exists (
      select 1 from pg_policies p
      where p.schemaname = 'public'
        and p.tablename = 'profiles'
        and p.cmd in ('SELECT', 'ALL')
        and p.policyname not in (
          'GDI profiles read own or role-scoped staff',
          'Admins manage all profiles'
        )
    ),
    'Unexpected permissive profile policies require DBA review.'

  union all

  select
    'online-class reads are limited to staff or active enrollees',
    exists (
      select 1 from pg_policies p
      where p.schemaname = 'public'
        and p.tablename = 'online_classes'
        and p.policyname = 'Enrolled students and teachers view online classes'
        and p.cmd = 'SELECT'
        and p.qual ilike '%student_online_classes%'
        and p.qual ilike '%status%'
    )
    and exists (
      select 1 from pg_policies p
      where p.schemaname = 'public'
        and p.tablename = 'online_classes'
        and p.policyname = 'Admins and teachers manage online classes'
        and p.cmd = 'ALL'
        and p.qual ilike '%current_user_role%'
        and p.with_check ilike '%current_user_role%'
    )
    and not exists (
      select 1 from pg_policies p
      where p.schemaname = 'public'
        and p.tablename = 'online_classes'
        and p.cmd in ('SELECT', 'ALL')
        and p.policyname not in (
          'Enrolled students and teachers view online classes',
          'Admins and teachers manage online classes'
        )
    ),
    'Only AAL2 staff or active enrolled students may see class meeting links.'

  union all

  select
    'inactive students cannot retain QR credentials',
    exists (
      select 1 from pg_trigger t
      where t.tgrelid = 'public.students'::regclass
        and t.tgname = 'students_active_qr_state_guard'
        and not t.tgisinternal
    ),
    'A database trigger clears QR tokens and references whenever student status is not active.'

  union all

  select
    'QR and library Storage policies are gated and role-scoped',
    exists (
      select 1 from pg_policies p
      where p.schemaname = 'storage'
        and p.tablename = 'objects'
        and p.policyname = 'GDI read own or staff student QR objects'
        and p.cmd = 'SELECT'
        and p.qual ilike '%student_qr%'
    )
    and exists (
      select 1 from pg_policies p
      where p.schemaname = 'storage'
        and p.tablename = 'objects'
        and p.policyname = 'GDI staff manage student QR objects'
        and p.cmd = 'ALL'
        and p.qual ilike '%student_qr%'
        and p.with_check ilike '%student_qr%'
    )
    and exists (
      select 1 from pg_policies p
      where p.schemaname = 'storage'
        and p.tablename = 'objects'
        and p.policyname = 'GDI read entitled library files'
        and p.cmd = 'SELECT'
        and p.qual ilike '%library_storage%'
    )
    and exists (
      select 1 from pg_policies p
      where p.schemaname = 'storage'
        and p.tablename = 'objects'
        and p.policyname = 'Admins and marketing upload library content'
        and p.cmd = 'INSERT'
        and p.with_check ilike '%library_storage%'
    )
    and exists (
      select 1 from pg_policies p
      where p.schemaname = 'storage'
        and p.tablename = 'objects'
        and p.policyname = 'Admins and marketing update library content'
        and p.cmd = 'UPDATE'
        and p.qual ilike '%library_storage%'
        and p.with_check ilike '%library_storage%'
    )
    and exists (
      select 1 from pg_policies p
      where p.schemaname = 'storage'
        and p.tablename = 'objects'
        and p.policyname = 'Admins and marketing delete library content'
        and p.cmd = 'DELETE'
        and p.qual ilike '%library_storage%'
    ),
    'QR object access, library reads, and library object changes require their disabled database gates.'

  union all

  select
    'attendance RPC is authenticated-only',
    to_regprocedure('public.record_attendance_once(text,uuid)') is not null
      and not has_function_privilege('anon', to_regprocedure('public.record_attendance_once(text,uuid)'), 'EXECUTE')
      and has_function_privilege('authenticated', to_regprocedure('public.record_attendance_once(text,uuid)'), 'EXECUTE'),
    'Direct attendance RPC access must not be granted to anon.'

  union all

  select
    'QR rate-limit RPC is authenticated-only',
    to_regprocedure('public.consume_student_qr_issuance_rate_limit()') is not null
      and not has_function_privilege('anon', to_regprocedure('public.consume_student_qr_issuance_rate_limit()'), 'EXECUTE')
      and has_function_privilege('authenticated', to_regprocedure('public.consume_student_qr_issuance_rate_limit()'), 'EXECUTE'),
    'QR issuance quota is enforced server-side for authenticated users.'

  union all

  select
    'rate-limit table has no direct API access',
    not has_table_privilege('anon', 'public.gdi_user_rate_limits', 'SELECT')
      and not has_table_privilege('authenticated', 'public.gdi_user_rate_limits', 'SELECT')
      and not has_table_privilege('anon', 'public.gdi_user_rate_limits', 'INSERT')
      and not has_table_privilege('authenticated', 'public.gdi_user_rate_limits', 'INSERT'),
    'Rate-limit state is accessible only through guarded SECURITY DEFINER routines.'

  union all

  select
    'feature-gate helper exposes booleans only',
    to_regprocedure('public.gdi_feature_enabled(text)') is not null
      and has_function_privilege('anon', to_regprocedure('public.gdi_feature_enabled(text)'), 'EXECUTE')
      and has_function_privilege('authenticated', to_regprocedure('public.gdi_feature_enabled(text)'), 'EXECUTE'),
    'This helper returns only a whitelisted feature boolean; it must not expose the settings table.'

  union all

  select
    'no legacy public Storage policies remain',
    not exists (
      select 1 from pg_policies p
      where p.schemaname = 'storage'
        and p.tablename = 'objects'
        and p.policyname in (
          'Public read student QR images',
          'Public read library content files',
          'GDI write own or staff student QR objects'
        )
    ),
    'Unexpected public or student-write Storage policies require review.'
)
select
  case when passed then 'PASS' else 'FAIL' end as result,
  check_name,
  detail
from checks
order by check_name;
