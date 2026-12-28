-- ISOLATED DEVELOPMENT CANDIDATE ONLY. Never apply to a hosted project without
-- schema reconciliation, security review, payment integration, explicit approval.
-- No checkout, webhook, user-controlled activation, or content is implemented.
begin;
create table public.gdi_premium_memberships (
  user_id uuid primary key references auth.users(id),
  plan_code text not null default 'global-premium-usd-monthly' check (plan_code = 'global-premium-usd-monthly'),
  status text not null default 'pending' check (status in ('pending', 'active', 'past_due', 'cancelled', 'expired')),
  current_period_start timestamptz,
  current_period_end timestamptz,
  updated_at timestamptz not null default now(),
  check ((current_period_start is null and current_period_end is null) or
         (current_period_start is not null and current_period_end is not null and current_period_start < current_period_end)),
  check (status <> 'active' or (current_period_start is not null and current_period_end is not null))
);
alter table public.gdi_premium_memberships enable row level security;
revoke all on public.gdi_premium_memberships from public, anon, authenticated;
grant select on public.gdi_premium_memberships to authenticated;
-- Only a separately authenticated and reviewed server-side reconciliation
-- service may use this role. Service role bypasses RLS and must never be public.
grant select, insert, update on public.gdi_premium_memberships to service_role;
create policy "Members read their own premium status" on public.gdi_premium_memberships for select to authenticated
  using (user_id = auth.uid());

-- Current-user-only entitlement check. Never accept a user id or subscription
-- status from the caller. Expiration and cancellation deny access immediately;
-- the product's cancellation/end-of-period policy must be decided before use.
create function public.gdi_has_premium_access() returns boolean
language sql stable security definer set search_path = pg_catalog, public, auth as $$
  select exists (
    select 1 from public.gdi_premium_memberships m
    join auth.users u on u.id = m.user_id
    where m.user_id = auth.uid() and u.email_confirmed_at is not null
      and m.status = 'active' and m.current_period_start <= now() and now() < m.current_period_end
  )
$$;
revoke all on function public.gdi_has_premium_access() from public, anon, authenticated;
grant execute on function public.gdi_has_premium_access() to authenticated;
commit;
