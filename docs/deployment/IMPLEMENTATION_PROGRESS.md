# Implementation progress

## Latest continuation — 2026-12-17 UTC

- Active branch: `arena/91e3e384-gdigemsjewlry` (base `13120e1bdd1450bfdcac43f9260cf06f43837652`); baseline HEAD before this continuation's uncommitted edits was `e7773f4526011bbfbd2149d9fec5a660adf6713a`. The last local comparison before edits showed 15 commits ahead / 0 behind `main` and `origin/main`; no fetch or current-branch PR/check query was done this continuation. No PR was found on the last active-branch check; PR #23 is from an older branch.
- Academy homepage copy now avoids unsupported impact figures and gem certification/stock, campus/laboratory, and sales claims. The integrated and standalone Service Hub/Shop pages are static previews: inquiry/request forms, fake success messages, feedback widgets, and transaction controls were removed. Academic and International Market copy no longer promises Service Hub lab/export services or bookings. The shared banner reports Supabase configuration presence only, not live health.
- Added the user-provided address exactly as “No. 265, Akkaravita, Gampaha, Sri Lanka.” to parent and Academy footers. Admissions/registration links remain unchanged; `/register` remains paused and the external endpoint is still unverified.
- No application notes/history schema was added. The earlier read-only query of six active production courses does not establish owner approval, availability, or permission to advertise prices/credentials.
- **Production remains NO-GO; staging is not ready.** No production data or app changes were made live, no deployment/migration/email/DNS/proxy action was taken, and no merge occurred.
- Current verification: `npm ci --no-audit --no-fund` passed with ESLint peer-range warnings; typecheck 8/8, unit tests 11/11, lint 0 errors/45 warnings, four app builds passed with placeholder Supabase configuration/default-off flags, and high-severity audit found 0 vulnerabilities. Playwright ran 12 tests: HTTP liveness and route checks passed (2); ten browser tests could not launch because Chrome is missing at `/opt/google/chrome/chrome`. A targeted rerun of those two HTTP-only tests passed 2/2. A local SSR smoke returned HTTP 200 for `/`, `/service-hub`, `/shop`, `/academic`, `/international-market`, and `/register`, checked expected preview/address/paused-registration copy, and found no service/shop form in rendered HTML. See [`CODEX_FINAL_HANDOVER.md`](CODEX_FINAL_HANDOVER.md) for access gates and [`PRODUCTION_RELEASE_PACKAGE.md`](PRODUCTION_RELEASE_PACKAGE.md) for release requirements.

> The detailed workstream, hosting, Supabase, and Command 05/06 entries below preserve the 2026-12-04 historical record. Their branch names and local/remote test snapshots are not current unless repeated in this latest-continuation section.

## Executive decision

**Production NO-GO. Staging is not yet executable.** Application hosting preparation is in the repository, but CEYTEQ host access, Docker runtime proof, isolated Supabase staging and owner approvals are missing. Existing Supabase stays the backend. No live system was modified.

## Workstream status

| Workstream | Status | Evidence / remaining gate |
|---|---|---|
| Four-app runtime and deployment package | Prepared, not host-verified | Standalone outputs, Compose, Dockerfiles, Nginx templates, health routes and scripts exist. Docker/Compose and CEYTEQ host unavailable; builds/runtime/proxy/TLS not rehearsed. |
| Supabase service health | Partial, discrepancy open | Read-only metadata shows major services `ACTIVE_HEALTHY`; Realtime details report `db_connected=false`, `replication_connected=false`. Owner/provider investigation and restore proof required. |
| Supabase schema and RLS | Confirmed gaps, remediation draft only | 17 public tables have RLS (not FORCE); policies expose public buckets, authenticated non-free library rows and active-status self-enrollment. Profile role-change protection absent. No writes performed. |
| Supabase migration history | Blocked on DBA comparison | Hosted versions `20261204212712`, `20261204221608`; local files use `20261204000000`, `20261204010000`; hosted `library_items` has no `course_id`. Draft remains unapplied pending complete schema reconciliation and isolated rehearsal. |
| Auth and Edge Functions | Source remediation incomplete in hosted configuration | Auth min password 6; TOTP available, Netlify wildcard and localhost redirects present. Email function active with `verify_jwt=false`. No config/function deployment or email sent. |
| Storage privacy | High risk confirmed; object impact unknown | `student-qrs` and `library-content` are public and have public SELECT policies. Objects not inspected. No downloads or bucket changes. |
| Dependencies and app fixes | Previously verified locally; recheck required | Prior results: `npm audit --audit-level=high` 0 vulnerabilities; 4/4 app builds, 8/8 typechecks, lint 0 errors/49 warnings, 6/6 unit tests. Results not rerun in this continuation. |
| Browser QA / accessibility | Incomplete | One prior liveness Playwright test passed; full browser suite unavailable without Chromium; accessibility and responsive review not run. |
| GitHub CI/deployment integration | Remote verification failed / deployment unavailable | PR CI stopped at Playwright browser installation, so full CI tests/builds did not run. Actions runner/secrets API returned 403; only `github-pages` environment is visible; no staging/production environment was visible. Netlify PR previews reported ready; Cloudflare Workers build failed. |
| Install/update/rollback | Prepared, static syntax only | Added staging bootstrap that only installs placeholder env, wrappers for release update/rollback. Shell syntax passed. No Docker invocation tested. |
| CEYTEQ staging | Not ready | Host access, owner preflight, Docker/Compose, collision inventory, isolated staging Supabase, synthetic data, fake mail, runner, TLS/hostname approvals outstanding. |
| Production and cutover | Not authorized / NO-GO | No production DNS, deployment, Supabase migration/config, or service changes. No merge to `main`. |

## Repository verification (rerun 2026-12-04)

`npm run lint && npm run typecheck && npm test && npm run build` exited 0: lint 0 errors/49 warnings, 8/8 workspace typechecks, 6/6 Vitest unit tests, and all four app builds. `npm audit --audit-level=high` exited 0 with 0 vulnerabilities. `bash -n deploy/scripts/*.sh`, `git diff --check`, JSON parsing/19-unique-issue validation, YAML parsing of both Compose files and both workflows, and PostgreSQL parser syntax validation of the draft migration (54 statements) passed. These are syntax checks only, not Docker/Compose evaluation or schema execution. Fail-closed CLI smoke checks returned exit 2 for production bootstrap, invalid release tag, and invalid rollback target; no Docker commands ran. Full Playwright/browser suite not rerun because Chromium is unavailable; prior single liveness check remains the only browser evidence. Docker/Compose engine evaluation and SQL schema execution were not run here. A prior Next development server remains bound at port 3000; this turn did not start or stop it.

## Read-only Supabase verification (2026-12-04)

Project ref: `arrfwadhuzzpqveuqyvw` (GDI Gem and Jewelry Academy). Connector health reports Auth, DB, REST, Storage, pooler and Realtime `ACTIVE_HEALTHY`, but Realtime service detail simultaneously reports `db_connected=false` and `replication_connected=false`; treat as unresolved, not green. 17 public tables reported RLS enabled and FORCE RLS false. `pg_policies` returned 36 public/storage policies. Public buckets: `student-qrs`, `library-content`. Edge Functions: QR function active/JWT required; registration email active/JWT not required. Auth currently has minimum password length 6, TOTP enabled, and redirects include Netlify wildcard/local host.

Queries were read-only SELECTs/metadata. One catalog query was rejected because `pg_tables` in this managed PostgreSQL does not expose `forcerowsecurity`; it was corrected to `pg_class` and succeeded. No DDL/DML, migration, bucket/function/auth settings changes, user creation, email, or object downloads occurred.

## Audit register

All 19 audit findings remain in `docs/audit/issue-register.json`. Specific new live evidence was added to SEC-01, SEC-02, OPS-01, DB-01, AUTH-01 and DB-02. Other issue statuses remain as previously evidenced; none should be considered closed solely from this progress update. High-risk items are not accepted or waived.

## Owner decisions and actions required before staging

1. Provider/project owner resolves Realtime status discrepancy and demonstrates backup/PITR restore path.
2. DBA reconciles hosted migration history and complete schema, especially missing `library_items.course_id`, policy/function drift, and draft migration assumptions. Perform review and rehearsal only on isolated staging.
3. Privacy/content owner classifies bucket content and approves an object-access/cache remediation plan; do not export PII.
4. Function owner reviews the active JWT-disabled registration-email function, ensures it cannot be abused, and tests changes with an isolated fake email sink; no production messages.
5. CEYTEQ owner provides written host/OS/capacity, proxy, TLS, network/port inventory, safe include procedure, monitoring/restore requirements and no-interference authorization.
6. GitHub owner provisions locked-down main-only runner, `staging`/`production` environments, production reviewers and GHCR rights; production environment must be protected before dispatch is enabled.
7. Product/content/legal owners decide Shop/Service Hub scope, validate seed/promotional content, and agree performance/accessibility acceptance.
8. Maintainer reruns all checks and full browser E2E, reviews warnings and security changes, then commits reviewed work to the active branch. Keep PR #23 open until explicit review/approval.

## Next verification gate

With no host access, safe next actions are repository review and mocked tests for install/update/rollback failure behavior and shell/workflow/static checks. When prerequisites exist: staging preflight → isolated synthetic staging deploy → auth/RLS negative matrix → fake-mail checks → health/monitoring → backup/restore drill → exact-tag rollback rehearsal. Only signed acceptance evidence can change staging status. Production needs a separate owner-approved change plan and DNS/cutover authorization.

## COMMAND 05 — emergency server recovery (2026-12-04)

**Actual host deployment is blocked by missing authorized SSH access.** No Hetzner VM, CEYTEQ OS service, Ubuntu version, CPU/RAM/disk, Docker state, network/ports, GDI path, or host-side Supabase connectivity has been verified. `/opt/gdi-ecosystem` remains an unverified proposed location. No server command was executed.

Connection discovery: GitHub repository read/write and PR access works; Supabase control-plane access works; Hetzner connector is unsupported, `hcloud`/Docker/Podman are absent, no SSH home directory/key or SSH agent is present, and no host target address is available. GitHub API access to self-hosted runners/repository Actions secrets and variables returned 403. The only visible GitHub Environment is `github-pages`; no staging/production deploy environments were visible. Hetzner API access is not necessary for deployment via SSH; **SSH to the existing server is the immediate missing connection**. Full evidence and owner steps are in `docs/deployment/COMMAND05_EMERGENCY_RECOVERY.md`.

Repository-only Command 05 additions: `deploy/scripts/server-readonly-preflight.sh` performs an owner-run, read-only inventory and unauthenticated reachability checks; `deploy/nginx/gdi-academy-ceyteq.conf.template` prepares the proposed Academy route without touching existing proxy config. Shell syntax passed. Neither was run against the CEYTEQ server or tested against its Nginx.

Automated results discovered on PR #23: `npm ci` and `npm audit` passed, but GitHub CI failed at `npx playwright install --with-deps chromium` (test/build command skipped); the full log could not be retrieved from this sandbox. Cloudflare Workers Build reported failure. Netlify marked Academy and Master OS PR previews ready at the public Netlify preview URLs listed in the Command 05 report. Their access controls were not verifiable; owner should restrict/disable these previews until public exposure is authorized. These checks do not constitute a CEYTEQ deployment or production recovery.

DNS: no server IP/approved hostname was available. Do not create records. After owner verification, proposed record is `A gdilk.ceyteq.online -> <verified existing server IPv4>`, TTL 300 seconds; a verified owner-controlled CNAME target is an alternative. Current owner action is to identify the existing VM in Hetzner Console and run the safe preflight via authorized SSH. Do not send SSH private keys, passwords or cloud tokens through chat.

## COMMAND 06 — Academy recovery and local verification (2026-12-04 UTC)

**Current status: Production NO-GO; staging NOT READY.** Latest evidence and release blockers are recorded in [`docs/handover/2026-12-04-command06-handover.md`](../handover/2026-12-04-command06-handover.md). The owner-provided host `ubuntu-4gb-hel1-2` / `77.42.76.185` and hostname `gdilk.ceyteq.online` remain unverified; no SSH/server contact, DNS/proxy/firewall change or deployment occurred.

The Academy worktree now fails closed for public registration/enrollment, filters public library reads to free resources, adds query error/retry paths, and changes Compose/deploy scripts to target Academy by default. Master OS, Shop and Service Hub remain opt-in and untouched at runtime. Production `send-registration-email` remains JWT-disabled; the expected enrollment/rate-limit RPCs remain absent. Registration must stay off and no backend write/migration is approved.

Latest local verification: `npm ci` passed (0 audit vulnerabilities, but ESLint peer conflicts); lint passed with 0 errors/49 warnings; typecheck 8/8; unit tests 6/6; all four standard Next.js production builds passed; deployment shell syntax and `git diff --check` passed. Local production HTTP smoke returned 200 for Academy home, courses, register, library and liveness; registration was paused. Playwright liveness passed, but eight browser tests could not launch without Chromium; browser CDN download failed with TLS `ECONNRESET`. Course/library hydration, mobile visuals, image decoding and accessibility remain unverified. Docker/Compose is unavailable, so deployment scripts/Compose profiles/image/health/rollback are unvalidated. GitHub Actions run `49746153950` passed on HEAD `aca57f4e81a3044f4c580a55467976a8f97f0c1e`: `npm ci`, audit, lint, 8/8 typechecks, 6/6 unit tests, all four Next builds, and all 9 Playwright tests (31.6 seconds). The browser suite includes image decoding, registration closed, course no-backend error/contact, staff auth redirect, planned Shop/Service Hub status, and 375px layout checks on three routes. Full accessibility, Docker/Compose and actual-host validation are still outstanding. See 19-item `docs/audit/issue-register.json` for issue-level updates.

PR #23 remains open and unmerged. Do not merge to `main`, disable existing workflows, deploy, cut over DNS, or claim host validation. Next safe gates: obtain browser-capable CI evidence, validate Compose in an isolated environment, and secure owner/DBA approval plus synthetic Supabase staging before any release operation.
