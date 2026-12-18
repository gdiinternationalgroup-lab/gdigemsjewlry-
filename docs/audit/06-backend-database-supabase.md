# 06 — Backend, database, Supabase audit

## Observed platform snapshot (read-only)

Connected project name: **GDI Gem and Jewelry Academy**, ref `arrfwadhuzzpqveuqyvw`, region `ap-southeast-1`, PostgreSQL 17. Control plane says `ACTIVE_HEALTHY`. Separate service health result: Auth, DB, db_postgres_user, Realtime, REST, Storage, pgBouncer `UNHEALTHY`; pooler `ACTIVE_HEALTHY`. These conflicting status signals are serious but do not alone prove full outage or individual request failures. Treat as **owner escalation, service impact unverified**.

Auth config read: site URL `https://gdigemsjewlry-academy.netlify.app`; callback allow list includes `*.netlify.app`, localhost 3000/3001; email sign-up enabled; auto-confirm disabled; phone auth off; password minimum 6; TOTP MFA and refresh rotation enabled. App self-host provider/callback change would need explicit owner approval and staged allow list.

Schema metadata: 17 public app tables with RLS enabled; public read policies on public catalog/event/course; role-aware policies on student/staff/finance data; two public Storage buckets `library-content`, `student-qrs`. Table/rows personal data not queried. Migration ledger lists hosted versions `20261204212712 initial_ecosystem_schema`, `20261204221608 phase1_core_schema_storage_rls`, while local files are `20261204000000` and `20261204010000`. This filename/version discrepancy needs DBA reconciliation, not re-running migration.

## Local schema/business model

Tables include profiles, students, courses, enrollments, attendance, vouchers, library_items, service_requests, events, event_bookings, products, orders, order_items, employees, feedback_posts, online_classes and jobs (second migration). Migration includes auth-user trigger, student numbering, profile role escalation trigger, RLS policies and buckets. Seed file has three insert groups; it has offers/prices/courses/jobs/events/products/feedback content. Whether seed data is synthetic and deployed/approved is not proven. Validate every record as safe before user-facing production.

## Access-control observations

- RLS is on all 17 hosted tables (metadata evidence), a useful base.
- Migrations begin with looser role/policy rules and later replace several policies; actual hosted policy snapshot has publicly readable courses/events and free library items, authenticated can read paid items. Public access to student QR objects is explicitly defined.
- `profiles` reads include broad staff categories in current migration; HR employees may view more profiles than strictly necessary. Need column-level minimization and role matrix.
- Existing profile role change prevention trigger checks non-admin authenticated user, but service-role bypass and owner/admin pathways need controlled test; UI role selector alone is not a DB permission proof.
- Student enrollment initial policy allows user-created row only if linked student and active state conditions in SQL; client enrollment status writes and course pricing must be checked against policy/business invariants.
- Public Storage QR may expose identifiers; library bucket public policy bypasses authenticated item-level entitlements if file objects are reachable directly. Public is legitimate only for approved public assets.

## Migration and data operations risk

Hosted migration body list failed with Postgres password authentication error; do not retry same access path. Read-only metadata ledger available only. Current migration uses `if not exists`, trigger/policy replacements and sequence logic; assess idempotency across the actual deployed state and prevent duplicate student numbers. Never `db reset`, `db push`, migration repair, seed or schema modification in production in this audit.

Before any approved migration: backups/PITR, schema/data diff, staging replay, zero-downtime/add-expand-contract design, row count/integrity checks, exact version history, rollback/forward fix and approval. Don't copy raw PII into audit artifacts.

## Local endpoint result

Academy `/api/health/supabase` returned 503 on local sandbox build because required Supabase env was not set. No env populated and no real request was sent to hosted Supabase. The route checks only course query error while returning `ok:true` for other count errors, and exposes host/project/account metadata; improve semantic health/readiness later under feature authorization. The route’s observed status is not a hosted DB outage proof.
