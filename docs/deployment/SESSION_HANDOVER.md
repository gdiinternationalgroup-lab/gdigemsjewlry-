# Session handover — latest status (2026-12-17 UTC)

> This page now starts with the latest continuation. The Command 06 and earlier material below is retained as a dated historical record; its branch, PR, and test-status statements are not current unless repeated here.

## Latest continuation

- **Phase 2 current workspace note (2026-12-17):** Phase 1 remains pushed at `e167e1af1873f8f9047067728846f6b2ca4ff013`; additional public-only Academy content/navigation, auth/API proxy gate, deployment configuration, and Playwright smoke coverage are on this active branch and not deployed. Typecheck passed 8/8, unit tests 11/11, lint 0 errors/23 warnings, all four app builds passed (with the latest Academy changes re-built separately), three HTTP-only Playwright tests passed, and standalone production-server checks passed for route gates, public content, no forms/mailto, and seven local image URLs. YAML parsing, deployment shell syntax, synthetic env-file validation, and `git diff --check` passed. Browser QA is still blocked by missing Chrome; Docker/Compose, GitHub workflow execution, CEYTEQ host access, and deployment remain unverified. See `CODEX_FINAL_HANDOVER.md` for remaining release gates. Production remains **NO-GO**.
- **Active branch:** `arena/91e3e384-gdigemsjewlry`, branched from `main` at `13120e1bdd1450bfdcac43f9260cf06f43837652`. Baseline HEAD before this continuation's follow-up work: `e7773f4526011bbfbd2149d9fec5a660adf6713a`. Local comparison before edits showed 15 commits ahead and 0 behind `main`/`origin/main`; no fetch was done this continuation. No PR was found for the active branch on the last check; PR #23 belongs to an older branch. The current follow-up remains un-deployed on this branch.
- **Phase 1 public-surface work:** Academy home copy no longer claims unverified impact figures, gem certifications/stock, campuses/labs, or an operational Shop/Service Hub. Shop and Service Hub pages are labeled as previews; integrated and standalone pages have no inquiry/request forms, fake success states, or feedback widgets. Academic and International Market copy no longer promises Service Hub lab/export services or bookings. The shared banner now says whether Supabase configuration is present, not “Live Cloud.”
- **Address:** added exactly “No. 265, Akkaravita, Gampaha, Sri Lanka.” to both the parent homepage footer and Academy portal footer.
- **Registration:** existing AdmissionsLink destinations are preserved only for already-public links. The public-only proxy redirects `/register` to `/#contact`, and the source registration flow remains feature-gated; the external registration destination/submission endpoint is still unknown, so no endpoint was inferred.
- **Data/production:** the earlier read-only production course query returned six active rows, but did not establish content approval or availability. No application notes/history model was added. Production remains **NO-GO**. Supabase Auth signup was set to `disable_signup=true` and read back; both Edge Functions were updated to active v3 with `verify_jwt=true` and fail-closed submitted handlers, although deployed bodies/runtime were not read back. No production data/migration/Storage writes, real messages, server access, DNS/proxy changes, app deployment, or merge to `main` occurred.
- **Local checks:** `npm ci --no-audit --no-fund` passed with existing ESLint peer-range warnings; `npm run typecheck` 8/8; `npm test` 11/11; `npm run lint` 0 errors/45 warnings; four-app `npm run build` passed with placeholders and default-off flags; `npm audit --audit-level=high` found 0 vulnerabilities. `npm run test:e2e` passed the 2 HTTP-only tests in the full 12-test run; the other 10 browser tests could not launch because Chrome is missing at `/opt/google/chrome/chrome`. A targeted rerun of the 2 HTTP-only tests passed 2/2. A local SSR smoke returned HTTP 200 for `/`, `/service-hub`, `/shop`, `/academic`, `/international-market`, and `/register`, confirmed expected page copy, and found no service/shop form in the rendered HTML. Browser rendering, responsive assertions, and interaction checks remain unverified.
- **Current continuation:** [`CODEX_FINAL_HANDOVER.md`](CODEX_FINAL_HANDOVER.md) lists only owner/access-dependent release gates. [`PRODUCTION_RELEASE_PACKAGE.md`](PRODUCTION_RELEASE_PACKAGE.md) and [`../audit/issue-register.json`](../audit/issue-register.json) contain the current release boundary and issue-level updates.

## Historical Command 06 and earlier state (2026-12-04)

- Current active branch: `arena/51e885e6-gdigemsjewlry` (branched from `b2b0c1a32c10ad726df0cd7133ed2a09cc9359c9`). The requested `feature/gdi-own-server-hosting` name is not the active branch; no branch switch/creation was performed.
- Commits `80d0777` (implementation) and `d5a1dd5` (progress handover) were pushed to this active branch. Existing audit PR #23 was retitled/re-described for implementation and remains open and unmerged. PR CI later failed at Playwright browser installation; Netlify deploy previews reported ready and Cloudflare Workers Build failed. No merge, production cutover or CEYTEQ deployment was performed.
- COMMAND 05 discovery confirmed there is no Hetzner connector/CLI credential or SSH identity in this workspace. Hetzner API is not necessary for deployment by SSH; authorized SSH to the existing Ubuntu VM is the immediate missing access. GitHub Actions runner/secrets API calls returned 403; only `github-pages` Environment is visible. See `docs/deployment/COMMAND05_EMERGENCY_RECOVERY.md`.
- Move only the four Next.js application runtimes to CEYTEQ. Keep the existing Supabase hosted backend. Do not modify production data, run migrations, alter production DNS, purchase a server, interfere with other CEYTEQ workloads, expose credentials, or merge to `main` without approval.

## Work completed this continuation

1. Rechecked live Supabase in read-only mode: project `arrfwadhuzzpqveuqyvw`; service health lists Auth, DB, REST, Storage, pooler and Realtime as `ACTIVE_HEALTHY`; Realtime detail also says `db_connected=false`, `replication_connected=false` (OPS-01 remains open/escalated).
2. Queried hosted migration ledger: `20261204212712 initial_ecosystem_schema` and `20261204221608 phase1_core_schema_storage_rls`. No Supabase database branches were listed.
3. Read-only schema/policy inventory: 17 public tables have RLS enabled (none FORCE RLS); 36 public/storage policies. Confirmed two public buckets (`student-qrs`, `library-content`) with public SELECT policies; authenticated library policy allows all non-free rows to any authenticated user; student self-enrollment INSERT can specify active status; own-profile UPDATE has no hosted role-change guard. Hosted `library_items` lacks `course_id`. Hosted role helper has no AAL2 check. Signup trigger still accepts only constrained roles but generates predictable student-number QR token.
4. Supabase Auth metadata: password minimum 6; TOTP enrollment/verification enabled; Netlify wildcard and localhost redirects remain. A separate later connector action set `disable_signup=true` and read the disabled value back; no redirect, password policy, or MFA settings were changed.
5. Initial Supabase Edge Function metadata showed `generate-student-qr` active with JWT verification and `send-registration-email` active without it. A later connector update reported both active at v3 with `verify_jwt=true` and submitted fail-closed handlers (POST 503, OPTIONS 204, other methods 405); deployed bodies/runtime were not read back. No real email was sent.
6. Extended `docs/audit/issue-register.json` with read-only hosted findings; added explicit pending-only enrollment policy removal to the unapplied draft migration; created staging-only env bootstrap, update and rollback wrappers; routed GitHub deployment workflow through update wrapper; updated deployment instructions. These edits are source/package only; no hosted change occurred.

## Verification carried forward and rerun in this continuation

- Reran `npm run lint && npm run typecheck && npm test && npm run build`: exit 0; ESLint 0 errors/49 warnings; typecheck 8/8; unit tests 6/6; all four app production builds passed.
- Reran `npm audit --audit-level=high`: 0 vulnerabilities.
- JSON parse/19 unique issue IDs, `bash -n deploy/scripts/*.sh`, `git diff --check`, and fail-closed CLI argument smokes passed (invalid/prod arguments exited 2 without Docker invocation).
- Prior Playwright evidence: isolated liveness test passed. Full browser suite/accessibility remains outstanding because Chromium is unavailable in this workspace.
- Parsed both Compose files and both GitHub workflows as YAML; PostgreSQL parser accepted the draft migration as 54 statements. These are syntax-only checks; no schema execution. Docker/Podman and CEYTEQ host access unavailable, so Docker build, Compose runtime, network, Nginx, TLS and staging/production deployments remain unverified.

## Current decisions

- **Production: NO-GO.** No production app deployment/cutover, Supabase writes, migration, Auth change, DNS change or deployment to CEYTEQ.
- **Staging: NOT READY TO RUN YET.** No CEYTEQ owner preflight, isolated Supabase staging project, synthetic-data proof, runner, private registry access, approved staging hostnames/TLS or Docker rehearsal.
- The migration `supabase/migrations/20261204230000_backend_security_and_attendance.sql` is a draft only. Hosted schema drift and an unrepresented `library_items.course_id` dependency mean DBA review and a full isolated-staging rehearsal are blocking. Never apply it to production as part of app hosting.
- Existing public bucket objects were not inspected. No object data or PII was downloaded.

## Required owner/operator actions

1. Supabase/project owner: investigate the Realtime `db_connected=false` / `replication_connected=false` discrepancy with provider status/logs; confirm backup/PITR and a tested restore. No remediation SQL until approved.
2. DBA/security owner: compare full hosted schema, policies, functions, triggers and migration history against source; explain the two migration version aliases and missing `library_items.course_id`; review the draft changes and supply an isolated disposable staging DB.
3. Privacy/content owner: classify QR and library objects and determine access/cache exposure without exporting student PII; approve a synthetic staging plan and signed URL/private-bucket behavior.
4. Function owner: inspect deployed email function/config/secrets in platform control plane; gate/disable sending pending tests; validate recipient binding, escaping, rate limits and fake mail sink in isolated staging. No emails were sent in this work.
5. CEYTEQ/platform owner: provide approved host/OS/architecture/capacity, Docker/Compose and proxy ownership, port/network collision inventory, DNS/TLS ownership, monitoring/backup/incident plan, and written non-interference authorization. Confirm how Nginx snippets are safely included; do not replace main config.
6. GitHub owner: set protected `staging`/`production` environments, required production reviewers, trusted `main`-only deployment policy, isolated self-hosted runner label `gdi-deploy`, and private GHCR package permissions. Verify runner cannot touch unrelated client workloads.
7. Product/business owners: decide Shop/Service Hub scope; validate demo/promotional/seed claims; approve resource sizing and performance/accessibility criteria.
8. Repo maintainer: investigate why CI failed during `playwright install --with-deps chromium` (the test/build step was skipped; full logs unavailable), then rerun CI with browser installed. Review high-priority lint warnings, audit findings and public-preview controls. PR #23 remains unmerged pending owner review.

## Next safe steps

- Continue code review and static/package tests only. Inspect install/update/rollback scripts and workflow command paths, test fail-closed behavior with mocked Docker/Compose, and keep env files isolated.
- Once owners provide staging prerequisites, run preflight first, then deploy only synthetic staging with a fake email sink and approved hostnames; test four apps, auth redirects, RLS-negative cases, health, backup/restore and exact rollback.
- Update `IMPLEMENTATION_PROGRESS.md` and issue register with outputs; do not call an item verified from source-only evidence.
