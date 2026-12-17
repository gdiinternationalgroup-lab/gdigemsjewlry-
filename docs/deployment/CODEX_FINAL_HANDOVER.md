# GDI Academy — final handover and remaining release gates

**Prepared:** 2026-12-17 UTC  
**Active branch:** `arena/91e3e384-gdigemsjewlry`  
**Base:** `main` at `13120e1bdd1450bfdcac43f9260cf06f43837652`
**Pushed Phase 1 commit:** `e167e1af1873f8f9047067728846f6b2ca4ff013`
**Current follow-up:** public-only site, proxy, deployment, test, and documentation changes on this branch; not deployed
**Release decision:** **Production NO-GO. CEYTEQ staging is not ready.**

This handover is not deployment approval. Do not request or place passwords, API keys, SSH private keys, service-role keys, or MFA codes in chat or repository files. Use the owner's approved secure access process.

## Current implementation

- Replaced unverified Academy course, credential, staff, campus, market, regulatory, job, and placement claims with neutral public information and explicit review notices. Service Hub and Online Store surfaces are informational and labeled Coming Soon; request, purchase, payment, inquiry, and booking actions are not presented as operational.
- Updated the Academy homepage/navigation and footer. Added the user-provided address exactly as **“No. 265, Akkaravita, Gampaha, Sri Lanka.”** to the parent homepage and Academy portal footer. Removed unverified public admissions email references and changed contact labels.
- Public-only release mode is set with `GDI_PUBLIC_SITE_ONLY=true`. `apps/academy/src/proxy.ts` skips Supabase session refresh, redirects login/registration/student routes to `/#contact`, returns JSON 404 for API paths, and keeps only `/api/health/live` available. The public-only image build and protected runtime env must contain no Supabase URL/key. Sensitive feature flags remain false. The external registration destination/submission endpoint is still unknown.
- `.github/workflows/deploy.yml` builds Academy without Supabase build credentials and validates a protected mode-0600 env file, unique keys, public-only mode, exact runtime env-file path, empty Supabase settings, disabled feature flags, and expected image prefix. This workflow has not run in GitHub Actions.
- Supabase connector actions: Auth `disable_signup=true` was set on project `arrfwadhuzzpqveuqyvw` and read back; both Edge Functions were updated to active v3 with `verify_jwt=true`. The submitted handlers are fail-closed stubs (POST 503, OPTIONS 204, other methods 405), but deployed function bodies/runtime behavior were not read back. No database migration, Storage change, production data change, user creation, or real email was performed. Auth redirects remain stale (Netlify wildcard and localhost), and backend security issues remain open.
- No CEYTEQ host login, proxy/DNS/TLS/firewall change, application deployment, or merge to `main` occurred. The site remains code-only and production remains **NO-GO**.

## Verification completed for current follow-up edits (2026-12-17)

- `npm run typecheck`: passed, 8/8 workspaces.
- `npm test`: passed, 11/11 unit tests.
- `npm run lint`: passed, 0 errors and 23 warnings, chiefly existing Next.js image/font guidance.
- `npm run build`: passed for all four apps. After the last Academy proxy/content edits, `npm run build:academy` passed again; the other app sources were unchanged after the four-app build.
- Three HTTP-only Playwright tests passed: liveness on all four development servers, public Academy routes without Supabase configuration, and protected auth/registration/student/API behavior.
- A standalone production-server smoke passed for `/`, `/courses`, `/login`, `/register`, `/student/qr`, `/auth/callback`, `/api`, `/api/health/supabase`, and `/api/health/live`: public routes and liveness returned 200, protected page routes returned 307 to `/#contact`, and gated APIs returned JSON 404. A second standalone check verified homepage/course/Service Hub/Shop copy, no rendered forms or public `mailto:` link, and seven local image URLs returning 200 with image MIME types. This reproduces the Dockerfile's public/static asset copy but is not a Docker image or browser-decode test.
- PyYAML parsed both Compose files and both GitHub workflow files. `bash -n deploy/scripts/*.sh` and `git diff --check` passed. The deploy workflow's inline env-file gate passed a synthetic positive case and rejected duplicate keys, non-empty Supabase/publishable/service-role values, a mismatched env-file path, enabled registration, and mode `0644`. GHCR image prefix/tag formatting was aligned for this repository slug. An earlier `npm audit --audit-level=high` reported 0 vulnerabilities; it was not rerun for these edits.

## Not verified

- Browser-rendered visual layout, image decoding, interactions, mobile overflow, accessibility, and full browser E2E: Chrome is absent at `/opt/google/chrome/chrome` in this workspace. Browser tests remain outstanding.
- Docker image build, Docker Compose interpolation/runtime, GHCR publish/pull, health/rollback in a container, and CI/GitHub Actions execution: Docker/Compose is unavailable here; no current-branch CI check was run.
- CEYTEQ server identity/access, current site process, Nginx ownership/include path, capacity, port/network collisions, TLS, DNS, monitoring, backup/restore, and staging or production routing.
- A genuinely isolated Supabase staging project, full hosted schema/policy reconciliation, migration rehearsal, function tests, RLS/storage tests, backup/PITR restore, and resolved Realtime health. These remain mandatory for backend/security changes and any sensitive feature; the public-only Academy image itself must stay disconnected from Supabase.
- Owner approval of all public claims/images/contact information, external registration destination, deployment scope, and production release.

## Outstanding security facts and owner actions

1. **Supabase owner/DBA:** confirm the live `disable_signup=true` setting remains in force; investigate stale Auth redirects, password policy/MFA enforcement, the Realtime `db_connected=false` / `replication_connected=false` discrepancy, hosted migration aliases/schema drift, broad class/library access, and Storage exposure. Provide a separate isolated project with synthetic data and a fake mail sink before any backend remediation rehearsal. No additional production migration/function/Storage changes without a reviewed plan and verified backup/restore.
2. **Privacy/content owner:** classify `student-qrs` and `library-content` objects without exporting student PII; review public copy, imagery, address, and publication permissions. No bucket or object changes have been made.
3. **Edge Function owner:** verify deployed `send-registration-email` and QR function bodies/configuration. The connector reported active v3 with `verify_jwt=true` for both and submitted fail-closed handlers, but deployed bodies/runtime behavior were not read back. Keep email/QR workflows unavailable until recipient binding, authorization, rate limits, and isolated fake-sink tests are independently proven. No real email was sent.
4. **CEYTEQ/platform owner:** run `deploy/scripts/server-readonly-preflight.sh` from an approved checkout; confirm the existing host, app/proxy topology, ports, capacity, TLS/DNS, Nginx include mechanism, backups, monitoring, and safe rollback. Do not replace the main proxy configuration or disturb other CEYTEQ workloads.
5. **GitHub owner:** verify the dedicated `gdi-deploy` runner, private GHCR permissions, protected `staging`/`production` Environments, required production reviewers, and main-only deployment policy. Earlier Actions permission queries returned 403; these items are not verified.
6. **Repo maintainer:** run browser E2E on a browser-capable CI runner, review selectors and responsive/accessibility behavior, test the workflow's env-file validation, then validate Compose/image/rollback only on approved isolated staging. Do not deploy or merge without review and explicit owner approval.
7. **Admissions owner:** provide a complete authorized inspection path for the external registration endpoint and confirm the user journey. Keep public-only mode enabled and registration blocked until verified.

## Safe next step

Continue repository-only review and tests. Once access and written approvals exist, perform read-only host preflight first, then separately validate the public-only Academy staging deployment with no Supabase configuration. Rehearse backend security changes only against isolated synthetic staging. Update `docs/audit/issue-register.json` and this handover with evidence. Do not deploy to production, change DNS/proxy, run production SQL, or enable sensitive workflows until every gate is closed and final owner approval is recorded.
