# GDI controlled own-server remediation — implementation handover

**As of:** 2026-12-04 UTC
**Decision:** **NO-GO for production cutover/deployment**
**Workspace branch:** `arena/51e885e6-gdigemsjewlry` (base `b2b0c1a32c10ad726df0cd7133ed2a09cc9359c9`)
**Audit PR #23:** Open, not merged.
**Implementation branch status:** This session remained on its Arena-assigned branch; `feature/gdi-own-server-hosting` was not created.
**Baseline audit:** commit `13120e1bdd1450bfdcac43f9260cf06f43837652`; recorded readiness 36/100, NO-GO.

## Executive outcome

Priority source/backend hardening, Phase 1 fixes, lint/test/CI setup, and a four-app self-hosting package have been prepared. Root README and the existing 19-item register now distinguish source implementation from deployed/verified remediation. The four Next.js apps built locally; TypeScript, ESLint and the unit/security-helper tests pass. The browser E2E suite could not complete because this workspace has no Playwright Chromium binary. CI now installs Chromium before it runs the suite.

The deployment package and workflows have **not** been exercised against Docker or CEYTEQ: Docker/Podman are absent here, CEYTEQ access is unavailable, and no staging Supabase project was provided. The migration remains a draft and has not been applied. No production database/storage/Auth/function change, email, production DNS change, traffic cutover, deployment or merge has occurred. Source-level improvements are not evidence that live hosted configuration was remediated.

## Work prepared

### Backend/security and Phase 1

- Attendance input is bounded and parsed as an opaque QR token; the API now calls a role-checked, rate-limited, idempotent SQL RPC rather than interpolating QR values into a PostgREST `.or()` filter.
- QR/email Edge Function sources enforce JWT checks in local config, derive account identity server-side, use origin allowlists, limit request sizes, sanitize output/errors, and rate-limit email. The QR flow creates opaque tokens and short-lived signed image URLs.
- Auth redirect helper rejects protocol-relative/external paths. Login errors were generalized; recovery/update-password flows, 12-character Academy registration minimum, staff MFA/AAL2 screen and app guards were added. The unapplied SQL draft makes staff role checks AAL2-aware for RLS/RPC use and adds a trigger to block self-service role escalation; these database controls remain untested/unapplied.
- Admin student actions now have UI role checks and surfaced error states. Library file links use bounded storage paths and signed URLs. The student dashboard no longer falls back to a hard-coded production Supabase APK URL; optional downloads require an HTTPS environment setting. Shop and Service Hub remain present with explicit planned/unavailable commerce and booking copy.
- `supabase/migrations/20261204230000_backend_security_and_attendance.sql` is a **draft only**. It changes QR/storage/library access, attendance, rate limits, roles and enrollment. Hosted schema/migration history differs from local filenames, so reconcile and test on isolated staging with a DBA before considering any application. It is not approved for production.

### Tooling / verification

- ESLint flat config, Vitest security-helper tests, Playwright smoke configuration and CI workflows were added. Next 16 middleware entrypoints were migrated to the current `proxy.ts` convention.
- Root `ci:verify`: lint → typecheck → unit tests → build → browser smoke. CI installs Chromium and uses placeholder Supabase settings; the deployment workflow builds environment-scoped immutable release tags (`target-commit-sha-run-id-attempt`) and pins GitHub Actions by full commit SHA.
- Dependency audit: `npm audit --audit-level=high` returned **0 vulnerabilities** at verification time. ESLint 10.17.0 operates with 3 peer-override warnings from older Next ESLint plugins; compatibility passed local lint, but future Next/plugin updates should remove the mismatch.

### Self-hosting package

See [`deploy/README.md`](../../deploy/README.md). It includes four standalone Node 22 Docker images, Compose staging/production separation, loopback-only app ports, read-only/non-root container settings, resource/log caps, liveness endpoints, an Nginx include template, owner-read-only preflight, health-gated release/rollback scripts, private GHCR image workflow, staging and protected production GitHub Environment gates. It does not create a database container, use GitHub Pages as runtime, or require Cloudflare as runtime.

The self-hosted Actions runner has Docker access and is effectively privileged. It must be repository-dedicated, isolated from CEYTEQ client workloads, restricted to trusted main-branch deployment jobs and approved by the server owner. The workflow uses a per-job `GITHUB_TOKEN`; it does not require SSH private-key secrets.

## Verification results

| Check | Result | Notes |
| --- | --- | --- |
| `npm ci --no-audit --no-fund` | Pass | Reproducible install; ESLint 10 peer override warnings remain. |
| `npm run lint` | Pass | 0 errors, 49 warnings (mostly existing `<img>` and font warnings; one hook dependency warning). `react-hooks/set-state-in-effect` is explicitly disabled because baseline components start async loaders from effects. |
| `npm run typecheck` | Pass | 8/8 workspace tasks. One initial failure in the new library secure-link component was fixed before the passing run. |
| `npm run test` | Pass | 1 Vitest file, 6 helper/security tests. Playwright tests are excluded from Vitest. |
| `npm audit --audit-level=high` | Pass | 0 reported vulnerabilities. Point-in-time only. |
| SQL/YAML/shell static parsing | Pass | Draft migration parsed as PostgreSQL syntax (53 statements); Compose/workflow YAML parsed; deploy scripts pass `bash -n`. This does not validate hosted schema compatibility or Compose behavior. |
| `npm run build` | Pass | All 4 Next apps; standalone server entrypoints were confirmed at `apps/<app>/.next/standalone/apps/<app>/server.js`. |
| `npm run test:e2e` | **Blocked/partial** | Four-app liveness HTTP smoke passed. Six browser tests could not launch because Chromium is not installed in this sandbox. Workflow now installs Chromium on GitHub runners. UI/mobile assertions remain unverified pending CI or local browser install. |
| Docker image/Compose config/build/start/rollback | **Not run** | Docker/Podman CLI unavailable in this workspace. |
| SQL/function deployment or staging RLS/MFA tests | **Not run** | No staging project/schema reconciliation; draft stays unapplied. |
| CEYTEQ host/proxy/TLS/DNS/firewall/capacity checks | **Not run** | No authorized server access. |

The local build and test use placeholders and do not validate live Supabase services. E2E's first HTTP-only liveness assertion is not a substitute for browser or production checks.

## Updated 19-issue register

Machine-readable source: [`docs/audit/issue-register.json`](../audit/issue-register.json). The original baseline statuses/evidence are retained; `implementation_status` and `implementation_update` fields distinguish prepared source changes from confirmed deployed remediation.

- **Prepared/implemented in source; hosted or full tests pending:** `SEC-02`, `DEP-01`, `AUTH-01`, `API-01`, `HEALTH-01`.
- **Prepared package/partial work; host or broad validation pending:** `HOST-01`, `OS-01`, `QA-01`, `OPS-02`, `UX-01`, `UX-02`.
- **Scope explicitly de-labelled, not implemented:** `APP-01`, `APP-02` (Shop and Service Hub remain; workflows unavailable/planned).
- **Open / owner or data validation still required:** `SEC-01`, `OPS-01`, `DB-01`, `DB-02`, `GOV-01`, `PERF-01`.

No issue is represented as a verified live-production fix. Readiness remains NO-GO.

## Minimum CEYTEQ owner action

Before any staging deployment, the owner/platform operator should:

1. Provision a separate Supabase staging project with synthetic data and confirm Auth/MFA/Edge Function settings. Do not use the production project for this test.
2. Inspect the CEYTEQ host and current client workloads, Compose/Docker, architecture (images currently target `linux/amd64`), available capacity, ports 13000–13003 and 13100–13103, networks, firewall, reverse proxy, TLS, DNS and outbound reachability. Do not alter/replace existing client configuration or resources.
3. Only if isolation and available ports/capacity are approved, create the protected staging env file (`/opt/gdi-ecosystem/shared/staging.env`, mode `0600`) and a dedicated isolated runner. Configure GitHub `staging` Environment variables and package permissions. Production Environment must have required reviewers; do not dispatch production without explicit final owner approval.
4. From a reviewed checkout on the CEYTEQ host, run this **read-only preflight** as the deploy account after setting only the staging configuration:

```bash
GDI_DEPLOY_ROOT=/opt/gdi-ecosystem \
GDI_DEPLOY_REPO="$PWD" \
./deploy/scripts/preflight.sh staging
```

It validates Compose syntax and reports Docker/container/network/listening-port inventory; it starts/stops nothing and changes no server or Supabase state. The output should be checked by the platform owner for collisions before proceeding. Do not provide credentials in chat. If the host, staging project or runner is not available, stop at this gate; no manual migration or deploy is the next step.

## Remaining gates before a production decision

1. Run and review GitHub CI on the implementation branch, including the real Chromium UI/mobile tests; resolve any failures and warnings that are release-blocking.
2. Build all four Docker images, run Compose config and health checks on an isolated test host, review Nginx include syntax without replacing host config, and rehearse rollback with synthetic staging data.
3. Reconcile the migration ledger and full schema/policy/storage diff against the hosted project read-only. Test MFA/AAL2, roles, RLS, storage signed URLs, functions, enrollment and attendance using synthetic accounts on the isolated staging project. Obtain DBA/security approval before a staging migration; **production migration needs separate owner approval**.
4. Confirm Supabase health discrepancy (including Realtime), backups/PITR and a restore drill; confirm private bucket object mapping, cache behavior, function secret/origin configuration and Auth redirects.
5. Complete monitoring/alerts, access review, capacity/load/accessibility checks, product/content approval and signed business/security/DB/infra acceptance. Keep production DNS and traffic on the existing path until explicit final approval.
6. Keep audit PR #23 open/unmerged. Do not merge or cut over without explicit approval.
