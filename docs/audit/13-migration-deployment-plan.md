# 13 — Self-host migration/deployment plan (approval gated)

**Scope proposed:** move only web-app runtime first; keep Supabase hosted. This minimizes concurrent changes. No step below was executed. Production execution requires owner approval and a separate change plan/window.

## Phase 0 — Ownership and discovery

- Confirm authoritative production domains, current provider/traffic path, app owners, users, maintenance window, data classification, support, user impact.
- Confirm target host/provider, budget, legal/data residency requirements; choose topology and subdomain/path routing.
- Read-only inspect current deployment build logs, env *names* and DNS/TLS, Supabase Auth redirects, backups/PITR and latest incidents. Never paste secrets into issue/PR.
- Resolve contradictory Supabase health statuses with provider/admin and establish green baseline.
- Define SLO, RPO/RTO, rollback triggers and test acceptance; owner signs.

**Gate:** no production configuration modifications until accepted and all critical findings triaged.

## Phase 1 — Security/test readiness

- Resolve public QR storage risk and unauthenticated email function; classify files and test revised behavior in isolated Supabase project only.
- Reconcile hosted migration versions to source; capture secure backup/restore proof without reading student PII.
- Upgrade dependency chain through review; configure lint/test/CI; implement auth/reset/accessibility/route tests.
- Decide Phase 2/3 service/shop commercial scope; if unavailable, disable misleading transactional CTAs.

## Phase 2 — Reproducible staging

- Create separate staging project/environment; synthetic data, fake email sink, no payment provider/production secret.
- Pin Node/npm and install lockfile clean; build all apps; run E2E/access-control matrix and dependency/security checks.
- Provision server with HTTPS proxy, app supervisor, least-privilege service accounts, secret manager, alerting, logs and backups.
- Validate all routes, assets, Supabase callback origins, cookies, realtime, external storage, rate limit, uptime/latency/restore/rollback.
- Add new Auth redirect URLs only when owner approved; do not remove current production URL. Test callbacks and signup verification.

**Gate:** staging sign-off, security approval, recovery drill, readiness score target >=80 and no unresolved critical/high risks.

## Phase 3 — Production cutover (not done)

- Freeze/code tag and reproducible artifact; confirm old deployment rollback target and DNS TTL/ownership.
- Deploy host and validate via pre-production hostname or controlled canary without changing primary DNS.
- Owner/operator approves DNS or routing change; progressively shift traffic (if platform supports), monitor error/latency/auth callbacks/DB status.
- Keep old runtime live until agreed bake period. Avoid data writes/migrations in this step; if DB migration ever later approved, separate audited plan.
- Roll back traffic immediately when pre-agreed thresholds exceeded; preserve sanitized evidence and communicate.

## Phase 4 — Stabilize and close

- Validate external monitoring, scheduled backup, restore, alerts, access reviews, patching and owner handover.
- Reconcile Auth redirect allowlist after stable operation; remove old origins only after owner confirms no traffic/users need them.
- Audit actual app origin/headers and update docs/runbooks; complete post-migration review.

## Rollback criteria (owner must set numeric thresholds)

Auth callback failure rate, 5xx rate/latency, Supabase errors, data mismatch, staff lockout, exposed private objects, missing static assets, host resource saturation, backup/monitoring failure. Rollback means route traffic back to old app provider; **not** reversing or deleting database data. Never run migrations/seed/reset as a rollback substitute.

## Implementation status update (2026-12-04)

Repository-only host package, security hardening drafts, CI workflow, deployment health/rollback scripts, and source tests were prepared. Prior local evidence: four app builds, eight typechecks, six unit tests, audit at high threshold with zero findings, and a single liveness browser smoke; these results were not rerun in this continuation, full Playwright/accessibility remains pending. Read-only hosted Supabase checks found schema/policy drift, public buckets, JWT-disabled email function and an unresolved Realtime connectivity detail. The database draft is unapplied. No CEYTEQ host or isolated Supabase staging rehearsal occurred; phases 0–2 remain incomplete and production cutover remains explicitly not done. Current handover: `docs/deployment/SESSION_HANDOVER.md`.
