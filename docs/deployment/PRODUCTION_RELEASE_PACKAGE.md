# GDI Academy restoration — production release package

**Prepared:** 2026-12-17 UTC
**Current implementation branch:** `arena/91e3e384-gdigemsjewlry` (based on `main` at `13120e1bdd1450bfdcac43f9260cf06f43837652`; current edits are uncommitted)
**Target:** `https://gdilk.ceyteq.online`  
**Hosting owner/operator:** CEYTEQ manages the existing Hetzner Cloud server; GDI is to run as an independent project on that server.  
**Release decision:** **NO-GO until staging, host access, and final owner approval are verified.**

This is a code/runbook package, not permission to change the live server or Supabase. It preserves the existing Supabase project and records. No live migration, function deployment, DNS/TLS/proxy change, or app deployment has been performed.

## What is prepared

- A default-off Academy feature configuration for registration, course self-enrollment, QR issuance, online classes, library downloads, role management, and attendance.
- An unapplied Supabase draft at `supabase/migrations/20261204230000_backend_security_and_attendance.sql`. It preserves existing student/library rows and Storage objects; it rotates every active QR token, clears all old QR-image references and non-active passes, normalizes library object URLs to paths, and inserts database feature gates disabled. A database trigger also clears QR credentials on any later transition to a non-active status, so reactivation requires fresh issuance. Non-free library items require a course mapping before student access can be enabled. Review and rehearse this on an isolated staging project first.
- Hardened local Edge Function sources at `supabase/functions/generate-student-qr/index.ts` and `supabase/functions/send-registration-email/index.ts`. Both fail closed by default, require the feature gate, and use strict CORS/JWT/account controls. QR issuance is limited to active students or an administrator approving a pending student, with AAL2 and a database rate limit. `supabase/config.toml` requires JWT verification for both functions.
- A non-PII, read-only staging verification query at `supabase/verification/security_readiness.sql`.
- A dedicated Academy Nginx site template at `deploy/nginx/gdi-academy-ceyteq.conf.template`; it proxies the Academy container on loopback port `13000`. The existing server's Nginx include mechanism and certificate paths must be confirmed by CEYTEQ first.
- A protected, manual-only GitHub deploy workflow. It publishes/deploys Academy only from `main`; production also requires a protected Environment reviewer and `GDI_PRODUCTION_RELEASE_ENABLED=true`. Master OS, Shop and Service Hub remain outside this first site-restoration release.

## Phase 1 public-surface guardrails (2026-12-17)

- The Academy homepage now uses neutral education/heritage copy, removes unverified impact figures and product-specific certification/origin/stock claims, and labels Service Hub and Shop destinations as previews. The gem imagery is explicitly illustrative, not a product listing or certification claim.
- Integrated Academy and standalone Service Hub/Shop routes are static informational previews. Request/inquiry forms, fake success states, feedback widgets, and transaction controls were removed. The Academic and International Market pages no longer promise Service Hub lab/export services or booking actions. No request, purchase, payment, or contact submission is presented as operational.
- The ecosystem banner reports whether Supabase configuration variables are present; it does not claim the backend is live or healthy.
- The user-provided address appears exactly as “No. 265, Akkaravita, Gampaha, Sri Lanka.” in the parent homepage footer and Academy portal footer.
- Existing admissions/registration links were preserved. Local `/register` remains feature-gated/paused; the external registration destination and submission endpoint remain unverified. No live course or registration records were changed.

## Local verification boundary (2026-12-17)

- `npm run typecheck`: 8/8 workspaces passed; `npm test`: 11/11 passed; all four app production builds passed with placeholder public Supabase settings.
- `npm run lint`: 0 errors, 45 warnings (mostly existing Next image/font guidance). `npm audit --audit-level=high`: 0 vulnerabilities at check time. `npm ci --no-audit --no-fund` passed; npm emitted existing ESLint 10/plugin peer-range override warnings.
- A PostgreSQL parser accepted the migration and read-only verification query. A disposable PGlite database with synthetic baseline schema/data applied the migration twice and passed all 12 readiness checks plus synthetic checks for default-off signup, pending/no-QR registration, token rotation/revocation, role-scoped profile/QR reads, AAL2 staff access, enrollment/class gating and free/restricted library access. This is an offline synthetic-schema smoke test, **not** a Supabase staging rehearsal.
- `npm run test:e2e`: the full 12-test run passed the two HTTP-only checks; ten browser tests could not launch because Google Chrome is absent at `/opt/google/chrome/chrome`. The targeted HTTP-only rerun passed 2/2. A local SSR smoke returned HTTP 200 for `/`, `/service-hub`, `/shop`, `/academic`, `/international-market`, and `/register`, confirmed preview/address/paused-registration text, and found no service/shop form in the rendered HTML. Homepage layout, interactions, image rendering, and responsive behavior remain unverified in a browser.
- Compose and workflow YAML parse, and deployment shell scripts pass syntax checks. Docker/Compose is unavailable here, so no image/Compose runtime/rollback test occurred.

The missing isolated Supabase stage, CEYTEQ host access, GitHub deployment permission evidence and browser binary remain release gates; these local passes do not change the NO-GO decision.

## Access and deployment-permission verification

The GDI owner has confirmed the business/hosting arrangement and target hostname. The following operational facts are **not verified**:

- This workspace has no SSH key or `SSH_AUTH_SOCK`; no host login or SSH connection was attempted. The Hetzner connector is not available in this workspace.
- A previous DNS lookup resolved `gdilk.ceyteq.online` to `77.42.76.185`; this is historical resolver output, not a current DNS/TLS/site-health verification.
- No public HTTP/TLS request to the final hostname was made from this workspace.
- GitHub runner, Environment, and secret-name API queries previously returned 403, so the `gdi-deploy` runner, protected production reviewers, production-release variable, and GHCR permissions are not verified.
- Docker/Podman are not installed in this workspace. The container image, Compose deployment, live reverse-proxy routing, and rollback have not been exercised.

**Required first action:** CEYTEQ should run `deploy/scripts/server-readonly-preflight.sh` from an approved checkout on the existing server. It reports host/runtime inventory and checks DNS/HTTPS without changing services, proxy, firewall, DNS, or Supabase. Confirm the current website's serving process and any existing `gdilk.ceyteq.online` proxy block before considering a cutover. Do not replace the main Nginx configuration or stop other CEYTEQ workloads.

## Supabase security state and migration boundary

Latest read-only Supabase connector checks on 2026-12-17 found:

- The connector exposes production project `arrfwadhuzzpqveuqyvw` only; no isolated staging project or database branches are available in this workspace. Obtain/provision a separately approved staging target with synthetic data; never use production as the test target.
- The hosted migration ledger still contains `20261204212712` (`initial_ecosystem_schema`) and `20261204221608` (`phase1_core_schema_storage_rls`); local hardening migration `20261204230000` is not applied. Reconcile version aliases and full hosted schema/policy differences with the DBA before any staging or production migration.
- Auth, database, REST and Storage report `ACTIVE_HEALTHY`. Realtime also reports `ACTIVE_HEALTHY`, but its detail reports `db_connected=false` and `replication_connected=false` (and a region that differs from the project region). Treat this as an unresolved Supabase-owner check; do not infer Realtime is operational from the top-level health flag alone.
- `send-registration-email` remains deployed with `verify_jwt=false`; `generate-student-qr` reports `verify_jwt=true`. Previous read-only source/config inspection found the live email function accepted caller-supplied recipient/content, and the live QR function used predictable student-number payloads/public URLs. Local hardened sources have not been deployed. Broad online-class reads and public `student-qrs`/`library-content` buckets also remain unresolved.
- Auth signups were previously found enabled with email confirmation required. A browser feature flag alone does not turn off the hosted Auth endpoint; the draft migration adds a default-off database signup gate.

No production write is authorized by this package. Do not use production as a test environment. Do not run `supabase db push`, `db reset`, migration repair, seeds, or function deployments against production as a staging substitute. Preserve existing records and objects; take and verify an owner-approved backup/PITR point before a reviewed production change.

## Staging-before-production sequence

1. **Read-only host check:** run `deploy/scripts/server-readonly-preflight.sh` on CEYTEQ and review host identity, current site/runtime, ports/networks, proxy ownership, free capacity, DNS, TLS, outbound GHCR/Supabase reachability, and the current runner. Record the result without posting secrets or unrelated customer details.
2. **Permissions and isolation:** CEYTEQ/GitHub owners confirm a dedicated GDI deploy account/runner, `gdi-deploy` label, protected `staging` and `production` Environments, required production reviewers, package permissions, and no runner access to other CEYTEQ projects. Confirm the isolated GDI Compose project/network/ports do not collide with existing services.
3. **Provision staging:** use a separate Supabase staging project/database with synthetic records and an approved fake email sink. Configure staging Auth redirects, origins, MFA, and isolated hostnames/certificates. Do not point staging at production Supabase.
4. **DBA migration rehearsal:** compare the entire staged schema, triggers, RLS policies, bucket metadata, object paths, and migration ledger to this draft. Review QR rotation, URL normalization, the effect of disabling non-active passes, and unmapped non-free library items. Apply only after staging-specific DBA approval.
5. **Verify the staged backend:** run `supabase/verification/security_readiness.sql`; then test anonymous, student, active/pending student, teacher AAL1/AAL2, HR/marketing, and admin access with synthetic accounts. Confirm all eight database feature settings remain false until each workflow's independent approval. Verify storage privacy, signed URLs, QR ownership, rate limits, and direct RPC denials. Test functions with a fake mail provider only; never send to real recipients.
6. **Staging app release:** build Academy with all `NEXT_PUBLIC_ENABLE_*` flags false and deploy only to the approved staging route. Verify HTTPS, Auth callback/reset redirects, public page rendering, no-Supabase graceful states, error handling, logs, health checks, and exact rollback. Confirm no production URL/key is present in staging build/runtime configuration.
7. **Final review:** review staging evidence and migration diff with CEYTEQ, Supabase DBA/security, and GDI product owners. Confirm backups/restore, monitoring, content, privacy, feature scope, and written release approval.
8. **Production preparation:** only after written approval, reconcile and review the production migration against the live schema, confirm backup/PITR, use a protected `production` Environment, and dispatch the Academy-only release from `main`. Keep all application and database feature gates false during initial site restoration. Production SQL and function rollout require separate explicit approval; do not enable sensitive features just because the public website is live.
9. **Domain cutover:** only if CEYTEQ confirms the hostname can be changed safely, include the site-specific Nginx template as a separate GDI include, verify certificate ownership, run `nginx -t`, and have the proxy owner perform any approved reload. Preserve the previous site config/known-good image and document the exact reverse-proxy rollback.
10. **Post-release:** verify public HTTPS from an external monitoring point and from the server, check the Academy liveness endpoint, logs and Auth redirects, and keep the prior image/config available. No database rollback or destructive cleanup is part of `update.sh`.

## Required owner approvals before any production action

- [ ] CEYTEQ confirms authorized server access, current site topology, resource/port isolation, reverse-proxy owner, and a safe rollback.
- [ ] GitHub owner confirms runner, GHCR package permissions, protected Environments/reviewers, and deployment branch permissions.
- [ ] Supabase DBA/security owner approves the reconciled migration diff, backup/restore plan, staging RLS tests, and separately scheduled production change.
- [ ] GDI product/privacy owner approves user-facing feature scope, any data-path updates, and when each default-off feature can be enabled.
- [ ] Final production deployment approval is recorded before enabling `GDI_PRODUCTION_RELEASE_ENABLED` or dispatching production.

Until those checks are complete, the prepared work remains code-only and production remains NO-GO.
