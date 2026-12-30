-- ISOLATED DEVELOPMENT CANDIDATE ONLY. Not a migration or permission to deploy.
-- Depends on verified profiles, auth.uid(), auth.jwt(), current_user_role().
-- Text is untrusted even when reviewed; never treat records as AI instructions.
begin;
create table public.gdi_gem_knowledge_revisions (
  id uuid primary key default gen_random_uuid(),
  record_id uuid not null,
  version integer not null check (version > 0),
  common_name text not null check (length(btrim(common_name)) between 1 and 160),
  scientific_name text check (scientific_name is null or length(scientific_name) <= 200),
  family text check (family is null or length(family) <= 160),
  -- Structured expert-entered fields only; no gemmological values are seeded.
  details jsonb not null default '{}'::jsonb check (jsonb_typeof(details) = 'object' and octet_length(details::text) <= 100000),
  sources jsonb not null default '[]'::jsonb check (jsonb_typeof(sources) = 'array' and jsonb_array_length(sources) <= 50 and octet_length(sources::text) <= 20000),
  status text not null default 'draft' check (status in ('draft','in_review','approved','rejected','superseded')),
  author_id uuid not null references public.profiles(id),
  reviewer_id uuid references public.profiles(id),
  review_note text check (review_note is null or length(review_note) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (record_id, version),
  check ((status in ('draft','in_review') and reviewer_id is null) or
         (status in ('approved','rejected','superseded') and reviewer_id is not null))
);
create unique index gdi_gem_one_approved on public.gdi_gem_knowledge_revisions(record_id) where status='approved';
create table public.gdi_gem_knowledge_audit (
  id bigint generated always as identity primary key,
  revision_id uuid not null references public.gdi_gem_knowledge_revisions(id),
  actor_id uuid not null references public.profiles(id),
  action text not null check (action in ('insert','update')),
  old_status text,
  new_status text not null,
  occurred_at timestamptz not null default now()
);
alter table public.gdi_gem_knowledge_revisions enable row level security;
alter table public.gdi_gem_knowledge_audit enable row level security;
revoke all on public.gdi_gem_knowledge_revisions,public.gdi_gem_knowledge_audit from public,anon,authenticated;
grant select,insert,update on public.gdi_gem_knowledge_revisions to authenticated;
grant select on public.gdi_gem_knowledge_audit to authenticated;
create policy "Gem staff read scoped" on public.gdi_gem_knowledge_revisions for select to authenticated using (
  auth.uid() is not null and auth.jwt()->>'aal'='aal2' and
  (public.current_user_role()='admin' or (public.current_user_role()='teacher' and (author_id=auth.uid() or status='approved'))));
create policy "Gem staff create draft" on public.gdi_gem_knowledge_revisions for insert to authenticated with check (
  auth.uid() is not null and author_id=auth.uid() and auth.jwt()->>'aal'='aal2' and public.current_user_role() in ('admin','teacher') and status='draft' and reviewer_id is null and review_note is null);
create policy "Gem staff edit own draft" on public.gdi_gem_knowledge_revisions for update to authenticated using (
  auth.uid() is not null and author_id=auth.uid() and status='draft' and auth.jwt()->>'aal'='aal2' and public.current_user_role() in ('admin','teacher')) with check (
  author_id=auth.uid() and status='draft' and reviewer_id is null and review_note is null and auth.jwt()->>'aal'='aal2' and public.current_user_role() in ('admin','teacher'));
create policy "Gem admins read audit" on public.gdi_gem_knowledge_audit for select to authenticated using (
  auth.uid() is not null and auth.jwt()->>'aal'='aal2' and public.current_user_role()='admin');
create function public.gdi_gem_revision_before() returns trigger language plpgsql set search_path=pg_catalog,public as $$
begin
  if tg_op='UPDATE' and (new.id<>old.id or new.record_id<>old.record_id or new.version<>old.version or new.author_id<>old.author_id or new.created_at<>old.created_at) then
    raise exception 'Revision identity is immutable' using errcode='42501';
  end if;
  if tg_op='INSERT' then new.created_at:=now(); end if;
  new.updated_at:=now(); return new;
end $$;
create function public.gdi_gem_revision_audit() returns trigger language plpgsql security definer set search_path=pg_catalog,public as $$
begin
  if auth.uid() is null then raise exception 'Actor required' using errcode='42501'; end if;
  insert into public.gdi_gem_knowledge_audit(revision_id,actor_id,action,old_status,new_status)
    values (new.id,auth.uid(),lower(tg_op),case when tg_op='INSERT' then null else old.status end,new.status);
  return new;
end $$;
revoke all on function public.gdi_gem_revision_before(),public.gdi_gem_revision_audit() from public,anon,authenticated;
create trigger gdi_gem_revision_before before insert or update on public.gdi_gem_knowledge_revisions for each row execute function public.gdi_gem_revision_before();
create trigger gdi_gem_revision_audit after insert or update on public.gdi_gem_knowledge_revisions for each row execute function public.gdi_gem_revision_audit();
create function public.gdi_submit_gem_revision(p_revision uuid) returns void language plpgsql security definer set search_path=pg_catalog,public as $$
begin
  if auth.uid() is null or coalesce(auth.jwt()->>'aal','') <> 'aal2' or coalesce(public.current_user_role()::text,'') not in ('admin','teacher') then raise exception 'Verified staff required' using errcode='42501'; end if;
  update public.gdi_gem_knowledge_revisions set status='in_review' where id=p_revision and author_id=auth.uid() and status='draft' and jsonb_array_length(sources)>0;
  if not found then raise exception 'Eligible draft and sources required' using errcode='P0002'; end if;
end $$;
create function public.gdi_review_gem_revision(p_revision uuid,p_approve boolean,p_note text) returns void language plpgsql security definer set search_path=pg_catalog,public as $$
declare candidate public.gdi_gem_knowledge_revisions%rowtype;
begin
  if auth.uid() is null or coalesce(auth.jwt()->>'aal','') <> 'aal2' or coalesce(public.current_user_role()::text,'') <> 'admin' or p_approve is null or p_note is null or length(btrim(p_note)) not between 1 and 2000 then raise exception 'Verified reviewer and note required' using errcode='42501'; end if;
  select * into candidate from public.gdi_gem_knowledge_revisions where id=p_revision for update;
  if not found or candidate.status <> 'in_review' or candidate.author_id=auth.uid() then raise exception 'Independent eligible review required' using errcode='42501'; end if;
  if p_approve then
    -- Concurrent approvals for one record fail safely at the unique index.
    update public.gdi_gem_knowledge_revisions set status='superseded' where record_id=candidate.record_id and status='approved';
  end if;
  update public.gdi_gem_knowledge_revisions set status=case when p_approve then 'approved' else 'rejected' end,reviewer_id=auth.uid(),review_note=btrim(p_note) where id=p_revision;
end $$;
create function public.gdi_search_approved_gems(p_query text) returns table(revision_id uuid,record_id uuid,version integer,common_name text,scientific_name text,family text,details jsonb,sources jsonb)
language plpgsql stable security definer set search_path=pg_catalog,public as $$
begin
  if auth.uid() is null or coalesce(auth.jwt()->>'aal','') <> 'aal2' or coalesce(public.current_user_role()::text,'') not in ('admin','teacher') then raise exception 'Verified staff required' using errcode='42501'; end if;
  if p_query is null or length(btrim(p_query)) not between 1 and 100 then return; end if;
  return query select k.id,k.record_id,k.version,k.common_name,k.scientific_name,k.family,k.details,k.sources from public.gdi_gem_knowledge_revisions k
    where k.status='approved' and to_tsvector('simple',concat_ws(' ',k.common_name,k.scientific_name,k.family,k.details::text)) @@ websearch_to_tsquery('simple',p_query)
    order by k.common_name,k.id limit 25;
end $$;
revoke all on function public.gdi_submit_gem_revision(uuid),public.gdi_review_gem_revision(uuid,boolean,text),public.gdi_search_approved_gems(text) from public,anon,authenticated;
grant execute on function public.gdi_submit_gem_revision(uuid),public.gdi_review_gem_revision(uuid,boolean,text),public.gdi_search_approved_gems(text) to authenticated;
commit;
