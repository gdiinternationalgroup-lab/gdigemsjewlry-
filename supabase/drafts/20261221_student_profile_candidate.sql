-- REVIEW ONLY. Not applied to any hosted project.
-- Purpose: student-only self-service name/phone update without broad table grants.
-- Requires independent review, verified target catalog, recovery and exact approval.
-- Does not change roles, Auth email, MFA, existing rows, policies or table grants.
create or replace function public.update_own_student_profile(p_full_name text, p_phone text)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_name text := btrim(p_full_name);
  v_phone text := nullif(btrim(p_phone), '');
begin
  if auth.uid() is null or public.current_user_role() is distinct from 'student'::public.user_role then
    raise exception 'Student authentication required.' using errcode = '42501';
  end if;
  if v_name is null or length(v_name) < 1 or length(v_name) > 200 or (v_phone is not null and length(v_phone) > 50) then
    raise exception 'Invalid profile details.' using errcode = '22023';
  end if;
  update public.profiles set full_name = v_name, phone = v_phone
    where id = auth.uid() and role = 'student'::public.user_role
      and exists (select 1 from public.students s where s.profile_id = auth.uid());
  if not found then
    raise exception 'Student profile unavailable.' using errcode = 'P0002';
  end if;
end;
$$;
revoke all on function public.update_own_student_profile(text,text) from public, anon, authenticated;
grant execute on function public.update_own_student_profile(text,text) to authenticated;
