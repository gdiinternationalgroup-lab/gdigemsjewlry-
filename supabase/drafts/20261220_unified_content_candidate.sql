-- ISOLATED DEVELOPMENT CANDIDATE ONLY. Do not deploy or apply to hosted staging.
-- Requires independently verified Core role helper, Auth claims, grants and review.
-- Only public editorial posts are covered. No social accounts, engagement,
-- media uploads, event inquiries, registrations or private content are enabled.
begin;
create table public.gdi_content_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 120),
  title text not null check (length(btrim(title)) between 1 and 180),
  summary text not null check (length(btrim(summary)) between 1 and 500),
  body text not null check (length(btrim(body)) between 1 and 50000),
  category text not null check (category in ('news','blog','announcement','education','industry','events','partnership','promotion')),
  status text not null default 'draft' check (status in ('draft','published','unpublished','archived')),
  visibility text not null default 'both' check (visibility in ('both','website','mobile')),
  pinned boolean not null default false,
  published_at timestamptz,
  author_name text not null check (length(btrim(author_name)) between 1 and 120),
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'published' or published_at is not null)
);
create index gdi_content_public_order on public.gdi_content_posts (pinned desc, published_at desc, id desc) where status = 'published';
create table public.gdi_content_audit (
  id bigint generated always as identity primary key,
  post_id uuid not null references public.gdi_content_posts(id),
  actor_id uuid not null references public.profiles(id),
  action text not null check (action in ('create','update')),
  occurred_at timestamptz not null default now(),
  before_state jsonb,
  after_state jsonb not null
);
alter table public.gdi_content_posts enable row level security;
alter table public.gdi_content_audit enable row level security;
revoke all on public.gdi_content_posts, public.gdi_content_audit from public, anon, authenticated;
grant select, insert, update on public.gdi_content_posts to authenticated;
grant select on public.gdi_content_audit to authenticated;
-- Defense in depth: the helper is expected to enforce AAL2 too, but this
-- candidate independently checks the JWT. Unverified student roles cannot write.
create policy "Content staff read" on public.gdi_content_posts for select to authenticated
  using (auth.uid() is not null and auth.jwt()->>'aal' = 'aal2' and public.current_user_role() in ('admin','employee_marketing'));
create policy "Content staff create" on public.gdi_content_posts for insert to authenticated
  with check (created_by = auth.uid() and auth.jwt()->>'aal' = 'aal2' and public.current_user_role() in ('admin','employee_marketing'));
create policy "Content staff update" on public.gdi_content_posts for update to authenticated
  using (auth.uid() is not null and auth.jwt()->>'aal' = 'aal2' and public.current_user_role() in ('admin','employee_marketing'))
  with check (auth.uid() is not null and auth.jwt()->>'aal' = 'aal2' and public.current_user_role() in ('admin','employee_marketing'));
create policy "Content staff audit read" on public.gdi_content_audit for select to authenticated
  using (auth.uid() is not null and auth.jwt()->>'aal' = 'aal2' and public.current_user_role() in ('admin','employee_marketing'));
create function public.gdi_content_audit_change() returns trigger language plpgsql security definer
set search_path = pg_catalog, public as $$
begin
  if auth.uid() is null then raise exception 'Authenticated actor required' using errcode = '42501'; end if;
  insert into public.gdi_content_audit(post_id, actor_id, action, before_state, after_state)
  values (new.id, auth.uid(), lower(case when tg_op = 'INSERT' then 'create' else 'update' end),
    case when tg_op = 'INSERT' then null else to_jsonb(old) end, to_jsonb(new));
  return new;
end $$;
revoke all on function public.gdi_content_audit_change() from public, anon, authenticated;
-- AFTER trigger required because audit has a foreign key to the inserted post;
-- immutability and timestamps are handled by a separate BEFORE trigger.
create function public.gdi_content_before_change() returns trigger language plpgsql
set search_path = pg_catalog, public as $$
begin
  if tg_op = 'UPDATE' and (new.id <> old.id or new.slug <> old.slug or new.created_by <> old.created_by or new.created_at <> old.created_at) then
    raise exception 'Immutable post identity' using errcode = '42501';
  end if;
  if tg_op = 'INSERT' then new.created_at := now(); end if;
  new.updated_at := now(); return new;
end $$;
revoke all on function public.gdi_content_before_change() from public, anon, authenticated;
create trigger gdi_content_before before insert or update on public.gdi_content_posts for each row execute function public.gdi_content_before_change();
create trigger gdi_content_audit after insert or update on public.gdi_content_posts for each row execute function public.gdi_content_audit_change();
-- Only explicit public projection is exposed; internal actor IDs and audit stay private.
-- Website/mobile are distribution filters, not confidential security boundaries.
create view public.gdi_public_content with (security_barrier = true) as
  select id, slug, title, summary, body, category, visibility, pinned, published_at, author_name, updated_at
  from public.gdi_content_posts where status = 'published' and published_at <= now();
revoke all on public.gdi_public_content from public, anon, authenticated;
grant select on public.gdi_public_content to anon, authenticated;
commit;
