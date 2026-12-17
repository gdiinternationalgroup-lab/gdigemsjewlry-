# GDI Academy — final public-only hosting handover

**Prepared:** 2026-12-17 UTC
**Active branch:** `arena/91e3e384-gdigemsjewlry`
**Base:** `main` at `13120e1bdd1450bfdcac43f9260cf06f43837652`
**Target:** `https://gdilk.ceyteq.online` on the existing CEYTEQ-managed Hetzner server
**Release state:** repository preparation complete and pushed on this branch; not installed, host-verified, merged, or deployed
**Production decision:** **NO-GO until owner-authorized host verification and final approval.**

## Release boundary

- The existing Next.js application in this repository is the **only source of truth** for the public website. Design, images, page content, and course information remain editable here. The temporary GitHub Pages/static-export approach is cancelled. No separate static website, generated export, or duplicate codebase was created. The existing GitHub Pages/Jekyll configuration, if still enabled, was not changed and is not the Next.js runtime.
- The direct-host target is an isolated Academy Next.js standalone/Node service in Docker Compose, bound to loopback and served through an owner-approved site-specific reverse-proxy include. No existing CEYTEQ service, main proxy configuration, DNS, TLS, firewall, or server resource was changed.
- Academy public-only mode is `GDI_PUBLIC_SITE_ONLY=true`: Supabase session refresh is skipped; login, registration, auth callback, and student routes redirect to `/#contact`; non-health API routes return JSON 404; `/api/health/live` remains available. Docker/Compose passes no Supabase build args and hardcodes the Academy route gate to true and sensitive build/runtime flags to false, avoiding ambient host-variable overrides. The protected deployment env file is used for Compose interpolation only—not passed through to containers—and Supabase URL/key values must remain absent or blank.
- This website release makes no database, Storage, Auth workflow, Edge Function, attendance, enrollment, email, or QR capability available. Auth signup was separately reported as disabled/read back; both Edge Functions were reported active v3 with JWT verification enabled and submitted fail-closed handlers, but deployed bodies/runtime were not read back. Keep backend functionality restricted; the separate security track needs isolated synthetic-data staging and its own approval. No production migration, data/Storage write, real email, or user creation was performed.
- Course copy on public pages states that unapproved programme, credential, staff, and campus details are under review. The unused `CourseExplorer`/`CourseCard` code was confirmed unreferenced from routes; remaining accreditation/NQV claims in the card were removed. Do not publish course or credential details without GDI content-owner approval.

## Repository verification

Latest checks before handover finalization:

- `npm run typecheck`: 8/8 workspaces passed.
- `npm test`: 11/11 tests passed.
- `npm run lint`: 0 errors, 23 warnings (primarily existing Next.js image/font guidance).
- `npm run build`: all four apps passed; Academy was rebuilt after the public-only proxy/content changes.
- Three HTTP-only Playwright tests passed. A final rebuilt standalone-server check with blank Supabase config returned 200 for 12 public routes, 307 for protected auth/student routes, JSON 404 for non-health APIs, and 200 for live health. It also confirmed no rendered forms or Supabase project URL and seven local homepage image URLs returned HTTP 200 with image MIME types. Images were not browser-decoded; this was not a Docker-built image.
- Compose/workflow YAML parsed; shell syntax, JSON validation, `git diff --check`, and the shared `validate-env.sh` checks passed. Synthetic cases accepted a valid public-only file and rejected duplicate/unknown keys (including a service-role key), non-empty Supabase settings, bare pass-throughs, wrong public-only mode, enabled flags, wrong image prefix, and unsafe file/directory modes. Mocked `deploy.sh` and `preflight.sh` runs confirmed poisoned host Compose/Docker context variables were unset and the requested immutable tag was used. The deploy/install scripts also refuse a symlinked protected shared directory. Compose has no runtime `env_file` pass-through.
- A local public preview was checked on the Academy Next.js development server. Browser-rendered visual/mobile/accessibility E2E remains unverified because Chrome is absent at `/opt/google/chrome/chrome`.

## What remains for Codex after authorized access

Do not connect to or modify the CEYTEQ server until the owner provides an approved access path and explicit scope. Never request or put passwords, tokens, SSH keys, service-role keys, or MFA codes in chat or repository files.

1. **Authorized connection and read-only host preflight.** From an owner-approved checkout on the existing server, run `deploy/scripts/server-readonly-preflight.sh`. Confirm host identity, current site/runtime, Docker/Compose, resources, occupied ports/networks, outbound GitHub/GHCR access, TLS/DNS, proxy ownership/include mechanism, backups/monitoring, and a non-disruptive rollback. The preflight no longer probes Supabase; the public-only app has no backend connection. Record only sanitized evidence. Stop if any collision or owner boundary is unclear.
2. **Install the isolated public-only app.** After the host owner approves paths, project/network names, and ports, install the reviewed release into a separate GDI Compose project. Keep the protected deployment env file owner-only (`0600`), `GDI_PUBLIC_SITE_ONLY=true`, all sensitive flags false, and Supabase URL/key absent or blank. Compose uses that file for interpolation only and does not pass it into application containers. Use the existing repository/Dockerfile/Compose package; do not create a static copy or alter other CEYTEQ workloads. Review `deploy/README.md` for the staging bootstrap, protected env, and image release procedure.
3. **Verify on the approved host before cutover.** Validate Compose/image startup and `/api/health/live`, public routes/assets, protected-route redirects, JSON 404s for non-health APIs, no Supabase traffic/configuration, HTTPS/TLS, logs, resource use, and the exact app/proxy rollback. Browser/mobile checks should run on a browser-capable environment. Do not install a new or duplicate Nginx `server_name`; use an isolated include approved by the current proxy owner and verify `nginx -t` before any owner-approved reload.
4. **Final approved deployment.** Present host verification and content/security review to the CEYTEQ and GDI owners. Proceed with public exposure/cutover only after explicit approval and a documented rollback. This branch is pushed but not merged; `.github/workflows/deploy.yml` is intentionally manual and main-only. Do not bypass that policy: if using the GitHub workflow, normal review/merge to `main` and protected Environment approvals are required. No merge was performed in this task.

## Separate backend/security track — stays restricted

A public Academy release does not require Supabase staging. Before any database/Auth/Storage/Edge Function remediation or enabling a sensitive feature, the owners must separately provide an isolated Supabase project with synthetic data/fake mail sink, reconcile hosted schema/migrations, complete RLS/storage/function tests, verify backup/restore, and approve the change. Existing open concerns include public Storage buckets/policies, broad library/class access, role-change controls, stale Auth redirects, Realtime detail reporting `db_connected=false` and `replication_connected=false`, and deployed Edge Function body/runtime verification. Do not infer those are resolved by the public-only app work.

## Deployment limits and evidence

- No authorized SSH/server session, host preflight, Docker image build/runtime, GHCR publish/pull, TLS/proxy cutover, GitHub Actions deploy, rollback rehearsal, or final owner approval was performed here.
- The deploy workflow publishes Academy only, from `main`, through a dedicated `gdi-deploy` self-hosted runner, with protected staging/production Environments. Runner, package, and environment permissions have not been verified. Production also fails closed unless the protected release flag and reviewer approval are configured.
- Final `npm audit --audit-level=high` reported 0 vulnerabilities. No current-branch GitHub Actions run is claimed.

**Handover conclusion:** repository checks available in this workspace are complete. Browser-rendered visual/mobile/accessibility QA, an actual Docker image/Compose run, and current-branch Actions verification remain unverified. The remaining operational release work—owner-authorized server connection, installation, on-host verification, and final approved deployment—requires explicit authorization and must pass its gates. Production remains **NO-GO** until then.
