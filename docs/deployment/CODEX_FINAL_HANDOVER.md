# GDI Academy — remaining Hetzner installation steps

**Prepared:** 2026-12-17 UTC
**Reviewed website release:** `d1ba2ff4b9e4cf6de1686437a15ae7a7704295ce` (`d1ba2ff`)
**Release branch:** `arena/91e3e384-gdigemsjewlry`
**Preview for owner review:** <https://3210-imwisdd7gjtdtq1psgs1.e2b.app/>
**Target:** <https://gdilk.ceyteq.online> (HTTP should redirect to HTTPS once the owner verifies TLS)
**State:** reviewed and build-verified locally; no server connection, host verification, installation, merge, or deployment has occurred. This session has not published or verified a release image. **Production remains NO-GO pending explicit owner approval.**

## Release boundary

This is the public-only Academy release from `d1ba2ff`; it does not enable Supabase, authentication, student routes, or operational APIs. The preview remains running. The latest Academy production build passed TypeScript and generated 34 static pages. Visual QA checked 24 public routes at five widths (120 route/viewport checks), reviewed all 12 course pages and all 19 WebP assets, and saved its evidence under `artifacts/visual-qa/`. The focused browser checks passed 5/5; the wider Playwright suite remains sandbox-Chromium-unstable and is not represented as passing.

No server connection, SSH authentication, image publication, DNS/TLS change, proxy change, CEYTEQ OS change, merge, or production deployment has been performed. Keep CEYTEQ services and configuration untouched. Do not expand backend scope.

## Remaining server connection and deployment steps

1. **Obtain the owner-approved connection path and scope.** The host owner must authorize the account, SSH route/alias, and read-only inspection. Use the owner's existing credential mechanism outside chat; do not request, paste, or commit SSH keys, passwords, tokens, or MFA codes. Confirm the target is the intended Hetzner host and that `gdilk.ceyteq.online` is in scope. No connection is authorized yet.

2. **Run the read-only host preflight.** From an approved server session and reviewed repository checkout, run:

   ```bash
   ./deploy/scripts/server-readonly-preflight.sh
   ```

   Review host identity, OS/architecture (`linux/amd64` is the current image target), Docker/Compose availability, capacity, occupied ports, existing services/proxy ownership, outbound GHCR access, DNS, and current TLS. This script is read-only; do not install packages, stop services, reload the proxy, or change DNS/firewall. Record only sanitized results. Stop if the host, proxy owner, or any resource/port collision is unclear.

3. **Agree the isolated GDI host allocation.** The Academy-only Compose defaults are project `gdi-academy-public`, network `gdi_academy_public_internal`, and loopback port `127.0.0.1:13000`. Confirm these do not collide with existing workloads and have explicit host-owner approval before creating the GDI deployment directory or containers. Do not use the other Compose profiles; this release is Academy only.

4. **Create the protected production configuration only after approval.** Use `deploy/env/production.env.example` as the template for `/opt/gdi-ecosystem/shared/production.env`; keep the parent directory mode `0700`, the file mode `0600`, `GDI_PUBLIC_SITE_ONLY=true`, every sensitive feature flag `false`, and both Supabase values empty. Do not add credentials. `deploy/scripts/install.sh` initializes staging only; it does not create production configuration. Validate the production file with `deploy/scripts/validate-env.sh` and inspect the resolved Compose config before starting anything.

5. **Resolve release publication before host installation.** Commit `d1ba2ff` is on the active Arena branch, not `main`; this session has not published or verified a GHCR image for it. The existing deployment workflow is manual and main-only; it also requires the dedicated `gdi-deploy` runner, protected production Environment/reviewer configuration, and `GDI_PRODUCTION_RELEASE_ENABLED=true`. Do not merge or dispatch production under the current approval boundary. Before installation, the owner must separately authorize an approved way to publish this exact reviewed commit as an immutable GHCR image (or explicitly revise the promotion/merge restriction). Do not build or pull an unreviewed `latest` tag.

6. **Run deployment preflight after configuration and image publication are approved.** From the approved host checkout, run:

   ```bash
   GDI_DEPLOY_ROOT=/opt/gdi-ecosystem \
   GDI_DEPLOY_REPO="$PWD" \
   ./deploy/scripts/preflight.sh production
   ```

   Continue only if protected-file validation and `docker compose config --quiet` pass and the host inventory still shows no conflict. This is a preflight, not authorization to deploy.

7. **Deploy only on a separate explicit production go-ahead.** Use the owner-approved publication path and the exact immutable production tag for commit `d1ba2ff`; the deployment wrapper is `./deploy/scripts/update.sh production <production-commit-run-attempt-tag>`. It pulls and updates only the `academy` service and waits for its health check. Do not run `docker compose down`, prune Docker resources, or modify other services. If health fails, follow the documented target-specific rollback procedure with the exact previously healthy tag; retain logs and resources for diagnosis.

8. **Verify the site and proxy with the host owner before public cutover.** Check Academy `/api/health/live`, public routes/assets, protected-route redirects, and JSON 404 responses for non-health APIs. Confirm no Supabase configuration/traffic is enabled. The site-specific Nginx template is `deploy/nginx/gdi-academy-ceyteq.conf.template`; do not install it, edit shared proxy configuration, reload Nginx, or change DNS/TLS unless the CEYTEQ proxy/domain owner explicitly approves that exact action. Verify the existing certificate and HTTPS redirect first. Record a rollback path before any owner-authorized cutover.

## Approval gates still outstanding

- Owner-approved server connection and read-only host inspection.
- Confirmation of host capacity, port 13000, project/network names, proxy ownership, DNS/TLS, and rollback plan.
- A sanctioned immutable image-publication path for the exact reviewed `d1ba2ff` release; current GitHub workflow is main-only and this session has not published or verified an image.
- Explicit owner approval for production installation and, separately, any proxy or DNS/TLS cutover.

Until these gates are satisfied, keep the running preview available for review and leave the Hetzner host, CEYTEQ OS/services, proxy, DNS, firewall, Supabase, and production environment unchanged.
