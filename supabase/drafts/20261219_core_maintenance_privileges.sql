-- Core 01: ordinary browser/API roles have no non-RLS table maintenance
-- privileges. Apply only after reviewing the target schema and Core candidate.
-- PostgreSQL 17 grants MAINTAIN by default in some Supabase projects.
revoke truncate, references, trigger, maintain on all tables in schema public
  from public, anon, authenticated;
