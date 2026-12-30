-- Reproduces the specific grants observed on the synthetic-only GDI staging
-- project after owner correction. This is additive and idempotent: it does NOT
-- revoke or audit other grants, and must not be treated as production approval.
-- RLS remains enabled and role changes are blocked for interactive clients.
grant select on public.profiles, public.students, public.employees,
  public.courses, public.enrollments, public.library_items to authenticated;
grant insert on public.courses, public.enrollments, public.library_items to authenticated;
grant update (status) on public.students, public.enrollments to authenticated;
grant update (file_url) on public.library_items to authenticated;

grant select (id, role), update (role) on public.profiles to service_role;
grant select (id, profile_id, status) on public.students to service_role;
grant select (id, title) on public.courses to service_role;
grant insert (profile_id, department, position) on public.employees to service_role;
