-- REVIEW ONLY. NOT A MIGRATION TO APPLY OR AN AUTH SIGNUP ENABLEMENT.
-- Candidate for a student-only registration environment, after catalog/drift
-- reconciliation, independent security review and explicit staging approval.
-- This replaces the existing trigger function but does not create a trigger,
-- change Auth configuration, alter grants, issue credentials, link accounts,
-- update existing records or remove legacy QR values. If any other signup flow
-- needs client/customer roles this change is incompatible until redesigned.
-- Existing predictable QR values must remain unusable and need a separate,
-- approved revocation/migration plan. Keep all QR and scanner features off.
-- A rollback must restore the exact reviewed deployed function definition and
-- preserve all account data; blindly restoring legacy behavior is unsafe.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  -- Identity provider metadata is user-controlled: never trust a role in it.
  -- An unexpected duplicate must fail the Auth insert atomically rather than
  -- silently assigning an existing profile or overwriting its information.
  insert into public.profiles (id, role, full_name, phone)
  values (
    new.id,
    'student'::public.user_role,
    nullif(left(btrim(coalesce(new.raw_user_meta_data->>'full_name', '')), 200), ''),
    nullif(left(btrim(coalesce(new.raw_user_meta_data->>'phone', '')), 50), '')
  );

  -- The default generates the non-secret student number. No QR credential is
  -- generated or issued by registration and approval remains separate.
  insert into public.students (profile_id, qr_code, status)
  values (new.id, null, 'pending');

  return new;
end;
$$;
