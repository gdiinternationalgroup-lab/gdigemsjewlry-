# GDI Digital Ecosystem — Codex Final Handover

**Prepared:** 2026-12-17 UTC
**Repository:** `gdiinternationalgroup-lab/gdigemsjewlry-`
**Branch:** `arena/91e3e384-gdigemsjewlry`
**Latest reviewed source commit:** `2a0c27b7e7e828d0da81344a6c9030fa838438de`
**Follow-up pull request:** [#27 — Update GDI leadership profiles and biographies](https://github.com/gdiinternationalgroup-lab/gdigemsjewlry-/pull/27)
**Final domain:** `https://gdilk.ceyteq.online`
**Production state:** **NOT DEPLOYED / NOT AUTHORIZED BY THIS HANDOVER.** No server login, DNS/TLS/proxy change, merge to `main`, backend replacement, or production deployment was performed.

This handover records the partner-biography and director-name implementation in source commit `2a0c27b`. The handover itself is updated separately; use `git log -1 --format=%H` or the PR head SHA for the exact current branch tip.

## 1. Handover summary

The repository is the single source of truth for the existing GDI Digital Ecosystem. It is an npm/Turborepo monorepo containing four Next.js applications and shared Supabase/auth/UI packages. The public-site baseline was merged through PR #24. The post-merge leadership-profile updates are tracked in follow-up PR #27 on the same branch; do not create a duplicate repository or parallel rewrite.

The complete public-site/leadership implementation and all required profile assets are committed and pushed. The three director portraits are mapped to the three owner-supplied short names; the two existing Business Partner portraits remain unchanged. Required public-site source, profile data, styles, components and optimized images are in Git. The supplied GDI crest is byte-identical to the already tracked `apps/academy/public/images/gdi-logo.png` (with its WebP derivative); it was not duplicated. Raw leadership prompt material and source attachments containing unapproved/private material are not included in the repository.

The final owner/Codex work should continue only after owner-authorized access to the existing CEYTEQ-managed Hetzner host. Keep CEYTEQ OS/services and the existing hosted Supabase project intact. Deployment instructions below are preparation only, not permission to connect or deploy.

## 2. Completed features

### Public Academy and GDI site

- Refreshed public homepage, responsive site navigation/footer and Academy overview while preserving the existing GDI identity and Academy course-guide content.
- About page now presents the Board of Directors before Business Partners. Board and partner order comes from the typed source `apps/academy/src/lib/leadership-content.ts`.
- About > Board of Directors shows all three supplied profiles in order: M. A. S. Premasiri (Managing Director), M. A. G. D. Premasiri (Director), and H. L. Thilani Caldera (Director). Their names are visually highlighted and each card lists its own owner-supplied GDI Group business associations.
- About > Business Partners includes the supplied full profiles for Sathyajith Dharmapriya Buthpitiya and S. Nilan, with expandable Full Profile sections. Sathyajith's single shared typed profile/portrait is reused on the Academy Main Lecturer section, and the existing Academy link remains. Nilan's supplied “View Main Lecturer profile” line is kept as a link to Sathyajith's shared profile.
- The three director portraits are locally optimized WebP assets at 864 × 1152. They are rendered in the existing responsive 4:5 frames with `object-fit: cover`; no facial retouching was applied:
  - `apps/academy/public/images/leadership/sunil-premasiri.webp` — M. A. S. Premasiri
  - `apps/academy/public/images/leadership/gayan-dhanushka-premasiri.webp` — M. A. G. D. Premasiri
  - `apps/academy/public/images/leadership/lakmini-thilani-caldera.webp` — H. L. Thilani Caldera
- The two existing Business Partner portraits remain local 1000 × 1250 WebPs: `sathyajith-dharmapriya-buthpitiya.webp` and `s-m-s-nilan.webp`. All profile photos have descriptive alt text.
- Director display names, roles and company associations are owner-supplied; the spaced initials are not expanded. Confirm name spelling, corporate relationships and current appointment status before release; no director biographies or credentials were invented. S. Nilan's BSc in IT Science & Digital Business, 15+ years of experience and Meta/Google areas of expertise are owner-supplied and remain subject to owner confirmation; no certification, partnership or endorsement is implied. Sathyajith's qualifications, exact B.Tec & Ed. wording, NVQ assessor status, affiliations and appointment details remain pending confirmation; his PhD is explicitly honorary, and no current university employment at Moratuwa or Colombo is claimed.
- Public information routes include Higher Education Pathways, Live, Portfolio, Service Hub overview/partnership/events/tours, and Online Store/category pages. Pages distinguish future concepts from verified information.
- No operational registration/enrollment, student, shopping/payment, service request/booking, real-time market feed, or gallery-media flow is enabled by the public-only release. No unapproved portfolio media, partners, events, products, prices or qualifications were invented.

### Current page/API behavior

- Academy public-only mode redirects protected auth/student routes and disables non-health APIs. The intended release profile has `GDI_PUBLIC_SITE_ONLY=true`, blank Supabase URL/key values, and all sensitive flags `false`.
- `/api/health/live` is the liveness endpoint. `/api/health/supabase` is diagnostic only and is not a deployment health check.
- Existing contact locality and profile/qualification wording still need owner review. Do not describe this preview as final public-release-ready until outstanding approvals are resolved.

## 3. Project structure

| Path | Purpose |
| --- | --- |
| `apps/academy/` | Public GDI Academy site and existing portal; the initial public-only website deployment target. |
| `apps/master-os/` | GDI Master OS/staff operations app. It is distinct from CEYTEQ OS; do not broaden this website task into CEYTEQ OS changes. |
| `apps/shop/` | Separate Shop application; transactional checkout/payment is not enabled. |
| `apps/service-hub/` | Separate Service Hub application; requests/bookings are not enabled. |
| `packages/supabase/` | Existing typed Supabase browser/server/middleware clients and security helpers. |
| `packages/auth/` | Shared auth/session hooks and role definitions. |
| `packages/ui/` | Shared GDI UI components. |
| `packages/feedback-wall/` | Feedback-wall components and helpers. |
| `supabase/functions/` | Existing Edge Function source; do not deploy or change secrets as part of the public-site handover. |
| `supabase/migrations/` | Repository migration drafts; they have not been applied by this work. Do not apply without DBA review and isolated staging validation. |
| `deploy/` | Standalone Dockerfile, environment templates, hardened Compose deploy/rollback/preflight scripts and Nginx templates. See `deploy/README.md`. |
| `docker-compose.yml`, `docker-compose.staging.yml` | Academy-first Compose configuration; optional profiles exist for other apps. |
| `.github/workflows/` | CI, Academy checks and manual deployment workflow. Deployment workflow is main-only and Academy-only. |
| `tests/e2e/` | Playwright browser smoke/responsive tests. Unit/security tests are co-located under workspace source. |
| `docs/audit/`, `docs/deployment/`, `docs/handover/` | Security/audit records and operational handover material. |

## 4. Installation, development and verification

### Toolchain

- Node.js: `^22.12.0` or `>=24.0.0`; the deployment Dockerfile currently pins Node 22.22.3.
- npm: `10.9.8` (`package-lock.json` is the lockfile; use npm workspaces, not pnpm).

### Local setup

```bash
npm ci
cp .env.example apps/academy/.env.local
# For the public-only Academy preview, leave Supabase URL/key values blank,
# set GDI_PUBLIC_SITE_ONLY=true, and leave sensitive feature flags false.
npm run dev:academy
```

Do not overwrite an existing local `.env.local`; never commit it. Start the four-app development environment with `npm run dev:all`; the configured ports are Academy 3000, Master OS 3001, Shop 3002 and Service Hub 3003. Root scripts also include `npm run dev:master-os`, `npm run dev:shop` and `npm run dev:service-hub`.

### Build and test commands

```bash
npm run lint
npm run typecheck
npm test
npm run build                 # all four Next.js apps
npx playwright install chromium
npm run test:e2e
npm run ci:verify             # lint, typecheck, unit tests, build, E2E
```

`npm run build:academy` builds Academy only. Production containers use the standalone `server.js` output through `deploy/docker/next-app.Dockerfile`; do not use `next start` as a substitute for a standalone production preview. The production Compose config starts Academy only by default; other apps require separate, explicit scope approval.

### Latest verification for the partner-biography and director-name update

- Local `npm test`: passed (30/30 tests); leadership tests assert the exact supplied copy, corrected display names, profile sharing and portrait mappings.
- Local `npm --workspace @gdi/academy run typecheck`: passed. Local Academy lint: 0 errors and 6 existing image warnings.
- Local `npm run build:academy`: passed; 42 routes generated. The full GitHub CI `npm run build` also passed on source/test commit `2a0c27b` (4/4 apps).
- GitHub CI run `50369029694` passed on source commit `2a0c27b`, including lint, typecheck, unit tests, build and browser smoke/E2E (36 passed). The full CI workflow was rerun on final handover head `52ded34` as run `50372473966` and passed again. Arena Academy checks passed on both commits (`50369015861` and `50372465474`, 8 browser checks each).
- `npm run test:e2e -- --list` found 36 tests. Local Chromium execution remains unavailable because this environment lacks `libnspr4.so`; the remote CI/browser-smoke run is the E2E pass.
- Local Academy preview returned HTTP 200 for `/about` and `/academy`; rendered content includes the corrected director names, partner names and supplied profile sections. The dev preview was not a production deployment. Earlier manual responsive checks (12 widths) apply to commit `18c4c77`; the current profile update was not manually screenshot-checked at multiple viewport widths.
- On the final PR head, Netlify Academy/Master OS deploy-preview, header and redirect checks passed; Pages-changed checks were skipped as appropriate. No external deployment action was taken.
- `git diff --check` passed. PR #27 remains open; no merge or production deployment occurred.

QA screenshots under `artifacts/gdi-*` remain local-only review evidence; they are not source assets and are not included in the PR.

## 5. Environment variables — names only, no values

### Local/public-only Academy

The root `.env.example` is the starting point. Public-only mode should keep the following Supabase variables empty and all sensitive features disabled:

- `GDI_PUBLIC_SITE_ONLY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (the shared client also accepts `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` as an alternative)
- `NEXT_PUBLIC_ENABLE_STUDENT_REGISTRATION`
- `NEXT_PUBLIC_ENABLE_COURSE_SELF_ENROLLMENT`
- `NEXT_PUBLIC_ENABLE_STUDENT_QR`
- `NEXT_PUBLIC_ENABLE_STUDENT_ONLINE_CLASSES`
- `NEXT_PUBLIC_ENABLE_LIBRARY_STORAGE`
- `NEXT_PUBLIC_ENABLE_ROLE_MANAGEMENT`
- `NEXT_PUBLIC_ENABLE_ATTENDANCE_SCANNER`
- `GDI_ENABLE_ATTENDANCE_SCANNER`
- `NEXT_PUBLIC_COMPANION_APK_URL` is optional; if set, it must be HTTPS.

`GDI_E2E_DIST_DIR` is an optional test/preview output-directory override, not a production secret or required runtime variable. `NODE_ENV` is set by the framework/build environment.

### Existing Supabase Edge Functions (separate backend track)

The existing functions reference `GDI_ALLOWED_ORIGINS`, `GDI_ENABLE_STUDENT_QR`, `GDI_ENABLE_STUDENT_REGISTRATION`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` and `RESEND_API_KEY`. Function provider/service keys are secrets: configure them only through the authorized Supabase Function secret manager, never in browser variables, this document, Git, or chat. They are not needed by the public-only Academy site. Do not enable sensitive functions or connect production credentials as part of this handover.

### Protected deployment interpolation

`deploy/env/production.env.example` and `deploy/env/staging.env.example` list the non-secret Compose/workflow names, including `GDI_COMPOSE_PROJECT`, `GDI_NETWORK_NAME`, `GDI_IMAGE_PREFIX`, `GDI_RELEASE_TAG`, `GDI_PUBLIC_SITE_ONLY`, `GDI_APP_MEMORY_LIMIT`, `GDI_APP_CPUS`, `ACADEMY_BIND_PORT` and optional `NEXT_PUBLIC_COMPANION_APK_URL`, plus the feature flags above. For the public-only Academy release, Supabase URL/key values must remain empty and sensitive flags must remain `false`. The deployment env file is protected interpolation input only; Compose does not inject it into the app container. The validator requires the protected directory/file modes specified in `deploy/README.md`.

## 6. Existing Supabase integration

Supabase remains the project's existing hosted backend; this repository does not provision a replacement. `packages/supabase` provides `@supabase/ssr` browser, server and middleware clients using the public URL and anon/publishable key. `packages/auth` shares session/auth behavior. Academy auth routes and Master OS protected features use those packages when configured.

This public-only website release intentionally has no Supabase connection. No database migration, reset, seed, production row/storage change, credential rotation, or live auth/RLS test was performed by this work. The timestamped files under `supabase/migrations/` are repository drafts, not proof of the hosted schema. Before backend-connected testing, the owner/DBA must reconcile the hosted schema and use an isolated Supabase staging project with synthetic data. Keep all production credentials and existing data untouched.

## 7. Known limitations and outstanding approvals

- No reproducible public UI bug was found in the previously tested routes/viewports; the current leadership-profile update passes the PR browser-smoke workflow and local route checks. Live-host, production proxy, TLS, Supabase-connected flows and runtime behavior on the Hetzner host remain unverified.
- Three director cards now use the owner-supplied short names and mapped photos. Initials are not expanded; confirm names, roles, appointments and associated GDI Group businesses with the owner before public release. No director biography was supplied or invented.
- S. Nilan's BSc in IT Science & Digital Business and 15+ years of industry experience are owner-supplied and unverified. Meta/Google items are shown only as areas of expertise; no certification, partnership or endorsement is claimed.
- Sathyajith's qualification wording (including exact B.Tec & Ed.), honorary credentials, NVQ assessor status, institutional affiliations and current appointments still require owner verification. No current Moratuwa/Colombo employment is claimed.
- Shop pages are informational only: no approved product listings, price/stock data, purchase, payment or order flow.
- Service Hub pages are informational only: no active partnership, verified event, scheduled tour, application, request, booking or payment flow.
- Live has no verified public updates yet; Portfolio categories have no approved public media yet.
- Live Supabase auth/security testing requires owner-approved isolated staging and synthetic data; it must not be tested against production.
- The local lint run reports 11 warnings in existing image/font usage; there were no lint errors.

## 8. Hosting and deployment instructions

### Target and current boundary

The intended public hostname is **`https://gdilk.ceyteq.online`** on the existing CEYTEQ-managed Hetzner server. The site-specific template is `deploy/nginx/gdi-academy-ceyteq.conf.template`; it targets Academy loopback port 13000 and contains TLS path assumptions that must be verified by the existing proxy owner. Production Compose defaults to loopback `127.0.0.1:13000`; staging defaults to `127.0.0.1:13100`. These are proposed repository defaults, not verified free host ports.

No SSH connection, server inventory, Docker build/pull, installation, proxy test, DNS/TLS check, firewall change, Supabase access or production deployment was performed by this handover. Do not modify CEYTEQ OS or other CEYTEQ services. Do not install the Nginx template, reload the proxy, change DNS, open firewall ports, stop containers or run migrations without explicit owner authorization.

### Existing deployment package

- `deploy/docker/next-app.Dockerfile` builds a selected app as a standalone Node service.
- Root `docker-compose.yml` defaults to Academy only; optional profiles exist for Master OS, Shop and Service Hub and are not part of the first public-site release.
- `deploy/scripts/server-readonly-preflight.sh` performs a read-only host inventory. Run it only after the owner authorizes the connection and confirms the target host.
- `deploy/scripts/install.sh staging` initializes a staging placeholder only; it does not initialize production secrets/configuration.
- `deploy/scripts/validate-env.sh` validates the owner-protected target env file, allowlisted keys, public-only flags, empty Supabase values and GHCR image prefix.
- `deploy/scripts/preflight.sh <staging|production>` validates the host/Compose configuration without starting or stopping containers.
- `deploy/scripts/update.sh <target> <immutable-release-tag>` and `deploy/scripts/rollback.sh` operate through the documented deployment wrapper/health gate. Read `deploy/README.md` before using them.
- `.github/workflows/deploy.yml` is manual-only, `main`-only, Academy-only and uses a dedicated `gdi-deploy` self-hosted runner. Production is additionally gated by the protected `production` Environment/reviewer configuration and `GDI_PRODUCTION_RELEASE_ENABLED=true`. PR #27 is a feature branch, so this workflow cannot deploy it as-is. This handover does not authorize merging to `main`; the owner/Codex must choose and authorize a release path before any deployment.

### Owner-authorized server connection requirements

Before Codex on the existing server does anything beyond reading this repository:

1. The owner must identify and authorize the exact Hetzner host, login account, SSH alias/route and permitted read-only scope. Use the owner's existing credential mechanism outside chat; never request, paste, commit or store passwords, private keys, tokens or MFA codes in this repository or handover.
2. Verify host identity, OS/architecture, capacity, current processes/containers, occupied loopback ports, Docker/Compose version, outbound GHCR access, existing reverse-proxy ownership, DNS/TLS and rollback path. Start with `./deploy/scripts/server-readonly-preflight.sh` from an approved checkout.
3. Have CEYTEQ confirm the isolated project/network names, production/staging ports, existing domain vhost and certificate paths. Stop if there is any collision or proxy ownership ambiguity.
4. If the existing GitHub deployment workflow is to be used, the repository owner must authorize an isolated dedicated runner labelled `gdi-deploy`, verify private GHCR permissions, configure protected staging/production Environments and production reviewers, and decide how an approved release reaches the workflow's `main`-only gate. Do not bypass that gate or merge without separate owner approval.
5. Keep `/opt/gdi-ecosystem/shared/<target>.env` owner-protected (`0700` directory, `0600` file), follow the public-only template, keep Supabase settings empty and sensitive flags false, and validate it before Compose. Never copy credentials into Git or the app container.
6. Only after a separately explicit go-ahead may the owner/Codex install the app, run health checks, and coordinate any reverse-proxy/DNS/TLS cutover. Use immutable release tags and the documented rollback procedure. No production action is authorized by opening PR #27 or by this document.

## 9. Workspace/repository completeness

All required public-site source changes and all three mapped director portrait WebPs, together with the two existing partner portraits, are in the pushed branch/PR. No required website source or approved image is intentionally left only in `/tmp` or another Arena-only location. The original crest is already tracked, and the raw prompt/course-guide attachments are not required runtime files; only approved public information was transcribed into source.

The workspace also contains local-only, non-release items that are intentionally not part of PR #27: an Arena preview-origin edit in `apps/master-os/next.config.ts` and QA screenshots under untracked `artifacts/gdi-*` directories. They are not required for production, and this handover does not stage or claim them as shipped project source. Review them separately if needed; do not fold them into CEYTEQ OS or production changes.
