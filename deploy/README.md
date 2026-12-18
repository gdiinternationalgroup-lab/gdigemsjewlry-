# GDI own-server deployment package

**Shared Hetzner host:** Follow [the host-specific release procedure](CEYTEQ-RELEASE.md) first. The staging workflow exports an archive. Caddy already owns ports 80 and 443.

This package deploys the existing GDI Academy Next.js application as an isolated Compose/Node service on the CEYTEQ-managed Hetzner server at `https://gdilk.ceyteq.online`; it does not replace or alter CEYTEQ's other projects or services. This repository remains the single source of truth for Academy design, images, content, and course information. The temporary GitHub Pages/static-export plan is cancelled: no duplicate site or static export is used. Supabase remains a separate hosted backend, but the public-only release has no Supabase connection. No database migration/reset/seed or production data change has occurred. A separate connector action set Auth `disable_signup=true` and updated both Edge Functions to active v3 with `verify_jwt=true`; their deployed bodies/runtime were not read back. Cloudflare is optional DNS/CDN only; it is not the Next.js runtime.

**Status: release candidate prepared in the repository; not server-validated, installed, or production-authorized.** No image has been deployed from this workspace. Do not use the production template for staging. The public-only Academy app stage requires no Supabase URL/key; a separate backend/security rehearsal must use an isolated Supabase project with synthetic data and is outside this website release.

## Architecture

- Four independent Node 22 standalone Next.js containers: Academy (3000), Master OS (3001), Shop (3002), Service Hub (3003). Only Academy is in the default Compose profile. Master OS, Shop and Service Hub have separate opt-in profiles and are not started by the default emergency release.
- Docker Compose binds only to loopback ports 13020 for production and 13120 for staging with the isolated templates. No app container port is exposed publicly; the pre-existing reverse proxy forwards TLS traffic to loopback.
- Per-container read-only filesystem, non-root Node user, dropped Linux capabilities, no-new-privileges, bounded CPU/RAM/PIDs/logs, writable temporary `/tmp` and Next cache tmpfs only.
- No database, Supabase, Redis, mail, or payment container. The Dockerfile and Compose build accept no Supabase URL/key arguments; Compose hardcodes `GDI_PUBLIC_SITE_ONLY=true` for Academy and sensitive feature flags to `false`, so ambient host variables cannot override these deployment defaults. The protected deployment env file is used for Compose interpolation only, not injected into app containers; the workflow rejects non-empty Supabase settings. Do not add a service-role key. Any future connected feature requires a separate, reviewed build and isolated backend testing.
- Health check uses each app's `/api/health/live` liveness route. The Academy Supabase diagnostic endpoint is not the container liveness check.
- Named Compose projects/networks distinguish staging and production. The scripts do not prune Docker, alter firewall/DNS, modify Nginx, or run SQL/migrations.

## Before any staging deployment

0. **Verify the existing server and current site first.** The GDI owner has confirmed CEYTEQ manages the existing Hetzner host and that GDI must run independently. This workspace has no SSH key/agent and has not authenticated to the host; GitHub runner/Environment permissions also remain unverified. On the server, from a reviewed repository checkout, run `./deploy/scripts/server-readonly-preflight.sh` and review the host, current web runtime, ports, proxy, capacity, DNS and HTTPS/TLS output with CEYTEQ. The script is read-only; do not paste secrets or unrelated customer configuration into issues/chat.
1. **Owner preflight on CEYTEQ is required.** Confirm the host, OS/architecture (workflow image currently targets `linux/amd64`), Docker Engine/Compose v2, disk/RAM/CPU, outbound HTTPS to GitHub Container Registry, and who owns the current reverse proxy. Supabase connectivity is not needed by the public-only Academy image; assess it only for separately approved backend testing. Inspect existing containers, networks, ports, Nginx include mechanism, firewall, TLS and DNS before changing anything. Do not stop, replace, reload or overwrite existing CEYTEQ client services/config. Confirm that the existing `gdilk.ceyteq.online` virtual host can be safely changed to proxy to the isolated GDI Academy port; do not create a duplicate/conflicting `server_name` block.
2. The public-only Academy staging image must not receive a Supabase URL or key. Separately, before rehearsing the draft database migration, Auth policies, Storage restrictions, or Edge Functions, the Supabase owner must provide an isolated staging project/database with synthetic data, an approved fake mail sink, staging-only redirects/MFA, and required test configuration. Production Supabase cannot be used as a staging substitute.
3. Create a dedicated unprivileged deploy account and an isolated GitHub Actions self-hosted runner for this repository only, labeled `gdi-deploy`. Keep the runner out of PR workflows. It requires Docker access; Docker group membership is effectively root-equivalent. Owner must approve the security boundary, keep it patched, restrict runner registration/use to trusted maintainers and main-branch release jobs, and ensure it cannot reach unrelated client deployments.
4. As the dedicated deploy account, run `GDI_DEPLOY_ROOT=/opt/gdi-ecosystem ./deploy/scripts/install.sh staging`. It only creates the owner-only shared directory and a placeholder `staging.env` if absent; it preserves an existing mode-0600 file. After CEYTEQ approves project/network/port names, update only those host-specific public-only settings and confirm the file remains mode `0600`. Keep Supabase URL/key fields empty. Do not copy production values into staging. For production, create `production.env` manually only after separate approval, using the public-only example and leaving Supabase settings empty.
5. Configure GitHub repository **Environments** `staging` and `production` with `GDI_DEPLOY_ROOT=/opt/gdi-ecosystem` and, if needed, `NEXT_PUBLIC_COMPANION_APK_URL`. No Supabase URL/key is needed for this public-only image; the workflow calls the shared `validate-env.sh` to check the protected target deployment file, allowlisted keys, empty Supabase settings, public-only mode/disabled flags, and GHCR prefix. The same validator runs from preflight and deploy scripts. Compose reads the file for interpolation only and does not pass it into app containers. Do not add service-role keys or SSH credentials. Set required reviewer protection on the `production` Environment before permitting workflow dispatch. The workflow uses short-lived `GITHUB_TOKEN`; no long-lived server SSH secret is required.
6. For this Academy-only release, ensure the GHCR package `ghcr.io/gdiinternationalgroup-lab/gdigemsjewlry-academy` is private and the repository's job token has package read/write access. The other three app packages are not built or deployed by the current workflow; configure their permissions only if those apps are separately approved later. Runner login uses the workflow's temporary package token and logs out after deployment.
7. Inspect `docker ps`, network inventory and occupied loopback ports before using the default project/network names and ports. If any collide with existing workloads, stop here and have the platform owner approve unique project/network/port values. `docker-compose.yml` uses fixed project-scoped service names and the deploy script deliberately does not use `--remove-orphans` or any prune command.
8. Confirm the exact Nginx include mechanism with the existing proxy owner. Review `deploy/nginx/gdi.conf.template` (production ports) or `deploy/nginx/staging-gdi.conf.template` (isolated staging ports) and adapt names/certificate paths in a separate included site file only; use owner-approved staging hostnames/certificates and **never replace the server's main config**. The Master OS template has an additional Basic Auth gate (separate from app auth/MFA); provision a unique password file securely or remove/replace that control only with security-owner approval. Check the Nginx config with `nginx -t` before an owner-approved reload. Cloudflare may remain DNS/CDN, but is not a runtime requirement.

## Exact read-only preflight command

After the safe staging bootstrap above and after confirming the Academy public-only env file contains no Supabase values and is mode `0600`, run from a reviewed checkout as the deploy account:

```bash
GDI_DEPLOY_ROOT=/opt/gdi-ecosystem \
GDI_DEPLOY_REPO="$PWD" \
./deploy/scripts/preflight.sh staging
```

This first calls `validate-env.sh` to verify the target/path, reject symlinked protected paths, enforce owner-only file/directory modes, and check allowlisted keys, empty Supabase values, public-only mode, disabled feature flags, and the approved GHCR prefix. It then checks Docker/Compose syntax and prints read-only host/container/network/port inventory where the host provides those utilities. It does not start/stop containers, pass the deployment file into app containers, touch the proxy/firewall, or contact/write Supabase. Do not run the production variant until separately authorized.

## Deployment flow

`.github/workflows/ci.yml` runs lint, typecheck, unit tests, builds and Playwright smoke tests on pull requests and `main` pushes. `.github/workflows/deploy.yml` is manual-only and accepts dispatches from `main`; it verifies the source (including audit) and currently builds/publishes **Academy only** as the first public-site restoration release, using immutable tags (`<target>-<commit-sha>-<run-id>-<attempt>`). It does not deploy on push. Production is additionally blocked unless `GDI_PRODUCTION_RELEASE_ENABLED=true` is set in the protected production Environment and that Environment has required owner reviewers. The deploy job runs only on the dedicated self-hosted `gdi-deploy` runner. Master OS, Shop and Service Hub stay out of this recovery release until their separate access/security tests and scope are approved.

The `update.sh` wrapper defaults to the `academy` service only. Before Compose evaluation it runs `validate-env.sh`, then validates Compose configuration, pulls the target-scoped immutable image for that service, updates only that GDI service, waits for its liveness check and records the last successful tag in a target/service-specific state file. On failure it attempts to restore that service's prior recorded tag. Other apps remain opt-in using the optional third positional service selector (`master-os`, `shop`, or `service-hub`); they use separate Compose profiles and release state. `install.sh staging` initializes only a placeholder env file; `rollback.sh <target> <exact-release-tag> [service]` performs an explicit owner-directed rollback through the same health gate. It leaves resources in place for diagnosis if rollback cannot be made healthy. It never runs Supabase CLI, SQL, migrations, seed files, or destructive Docker cleanup.

Before creating the first CI deployment, the owner must use the checked-out workflow workspace (as configured) or place a reviewed checkout at the runner path; provision both protected public-only environment files; verify package permissions; inspect image architectures; and prove the staging workflow/health route on an isolated GDI staging instance on the approved host. Backend/RLS/function staging is a separate activity requiring its own isolated Supabase project.

## Manual release/rollback (owner operated)

On the isolated CEYTEQ runner with a reviewed checkout and correct protected env file:

```bash
GDI_DEPLOY_ROOT=/opt/gdi-ecosystem \
GDI_DEPLOY_REPO="$PWD" \
./deploy/scripts/update.sh staging staging-<40-char-sha>-<run-id>-<attempt>
```

The normal GitHub workflow also supplies a short-lived GHCR login. Manual use requires a pre-existing owner-approved GHCR login. A rollback uses the exact previously successful target-specific tag (target, full commit SHA, run ID and attempt):

```bash
GDI_DEPLOY_ROOT=/opt/gdi-ecosystem \
GDI_DEPLOY_REPO="$PWD" \
./deploy/scripts/rollback.sh staging <previously-healthy-staging-release-tag>
```

Production uses `production` in place of `staging` **only after explicit owner approval and required protected-environment approval**. Do not use `docker compose down`, `docker system prune`, or volume/network prune as rollback. Preserve logs and inspect `docker compose ps`/logs. Database rollback is separate and not included: no DB change is part of this deployment.

## Known gates / limitations

- CEYTEQ's ownership/management of the existing Hetzner host and the intended Academy hostname are confirmed by the GDI owner. Actual SSH access, the existing app/proxy configuration, TLS, current HTTP response, capacity, and GitHub runner/Environment/package permissions are **not verified**. This workspace has no SSH key or agent; no host login or production HTTP/TLS request was attempted.
- Docker/Podman are not installed in this workspace, so no container image build/start/rollback was tested here.
- A real isolated Supabase staging project and server-owned redirect configuration have not been supplied; no live sign-in or RLS test was run. This is a blocker for backend/security changes and sensitive features, not a runtime dependency of the public-only Academy image.
- The Compose runtime is an initial deployment package and requires review against the actual server's Compose version, Nginx version, memory/capacity, Next cache behavior and host security policy.
- Source app builds pass locally, but the deployment Dockerfile, GHCR publish, CEYTEQ image pull, proxy integration, and rollback have not been tested.
