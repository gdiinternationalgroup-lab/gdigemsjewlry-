# COMMAND 06 — Academy recovery and release handover (2026-12-04 UTC)

## Decision and scope

**Production NO-GO; staging NOT READY.** Work was performed on the active branch `arena/51e885e6-gdigemsjewlry` for PR #23. The PR remains open and unmerged. Keep existing Supabase project `arrfwadhuzzpqveuqyvw`, CEYTEQ OS and all non-Academy services intact. Target hostname `gdilk.ceyteq.online` and server `ubuntu-4gb-hel1-2` / `77.42.76.185` are owner-provided and remain unverified. No SSH/server contact, DNS, proxy, firewall, Supabase write, migration, data/auth/storage change, email, payment, deployment, or merge to `main` occurred.

## Changes in this worktree

- Added an Academy registration feature gate defaulting false and shared Admissions CTA; removed client-side registration-email invocation. Academy online enrollment is unavailable; the detail page no longer offers direct online enrollment. Public library list/detail reads are limited to free/public resources and unavailable states expose retry/contact paths.
- Improved course/library error and retry UI. Replaced misleading course-card “2026 Intake Open” copy with neutral “Program Information”.
- Configured Compose so Academy is default and Master OS, Shop and Service Hub are opt-in profiles. Deployment/update/rollback scripts default to Academy and maintain target/service-specific release records. This is source-only; Docker behavior is untested.
- Updated Playwright smoke coverage. The latest CI failed at the Chromium download step; the current rerun uses `ubuntu-latest` preinstalled Google Chrome instead of the Playwright CDN. This mitigation is not yet validated.
- Changed stale host references to `gdilk.ceyteq.online` in the specified Nginx template and recovery/progress docs only. No template was installed or validated on a real proxy.
- Updated all 19 audit register entries where new evidence applied. Full register: `docs/audit/issue-register.json`.

## Local verification evidence

- `npm ci`: passed (Node 22.22.3 / npm 10.9.8); 0 vulnerabilities reported at install. Peer-dependency warnings remain for ESLint 10 vs Next ESLint plugin peer ranges through ESLint 9.
- `npm run lint`: passed, 0 errors / 49 warnings (mostly existing `<img>` warnings, plus custom-font/useEffect warnings).
- `npm run typecheck`: passed, 8/8 workspace tasks.
- `npm test`: passed, 6/6 tests.
- `npm run build`: passed for Academy, Master OS, Shop and Service Hub. This is a standard Node/Next build; it does not prove deployment correctness.
- `bash -n deploy/scripts/*.sh` and `git diff --check`: passed.
- Local production server route checks: `/`, `/courses`, `/register`, `/library`, and `/api/health/live` returned HTTP 200. The registration page returned the paused-registration copy; liveness reported OK. This was a local host only, with no Supabase backend config. Course and library initial server HTML showed loading states; browser hydration/error/retry behavior was not confirmed.
- `npm run test:e2e`: the liveness-only API request passed; eight browser cases did not launch because Playwright Chromium was absent. `npx playwright install chromium` failed with TLS `ECONNRESET` to the browser CDN. Do not report mobile, visual, image, accessibility, or browser interaction checks as passed.
- Docker/Compose executable is unavailable; no Compose rendering, image build, container check, resource-limit verification, rollback simulation, host route, or backend canary was run.
- Read-only Supabase evidence retained: six active courses; `enroll_current_student(uuid)`, `consume_attendance_scan_rate_limit()`, and `consume_registration_email_rate_limit()` were absent. Realtime metadata still reports DB/replication disconnected. `send-registration-email` remains active with JWT verification disabled. No writes or function changes.

## Critical security and release blockers

1. Do not enable registration. The UI flag is not a backend security fix; the deployed email function still has `verify_jwt=false`, Auth callback settings still point to Netlify/localhost, and expected enrollment/rate-limit RPCs are absent.
2. Do not expose private library content: the code restricts free public queries, but deployed bucket policy/content classification remains unresolved.
3. Owner/DBA must address Supabase Realtime discrepancy, public storage policies, schema/migration drift, enrollment/profile authorization, backup/restore and isolated staging. No production migration is authorized.
4. No CEYTEQ SSH access or owner-run read-only preflight. Do not install the Nginx template, change DNS, or modify CEYTEQ files/services until explicit authorization and collision/TLS checks.
5. No GitHub-hosted CI success yet. Earlier runs `49741787736`/`49743479236` failed at browser install/combined verification. Run `49743941723` passed 5/9 E2E; `49744544332` passed 8/9 (including mobile width and registration selector); `49745332493` still failed course fallback due client-only loading without hydration. Course/library now initialize fail-closed SSR error states when Supabase is unconfigured, confirmed via local HTTP. Run `49745770379` passes that course error-state assertion but fails only its ambiguous Contact Admissions selector (hero CTA and fallback CTA share a label); selector now targets the mailto URL and awaits a fresh CI result. Cloudflare check remains unexplained; do not disable any existing workflow. Netlify previews are not production/CEYTEQ validation.
6. Keep Master OS, Service Hub and Shop separate and inactive by default. Preserve PR #23 open; no merge to `main`.

## Next safe steps

- Review the final diff, rerun checks after any edits, and record the exact pushed commit and PR #23 check results.
- With Chromium available through approved CI/browser tooling, rerun Playwright and inspect mobile/image/error flows. With Docker available in an isolated environment, validate Compose profiles, exact Academy image build, resource limits and rollback using synthetic staging only.
- Obtain owners' prerequisite approvals and isolated Supabase staging before any backend/security remediation or CEYTEQ staging. Production stays blocked until owner approval and a reviewed exact-SHA release plan.
