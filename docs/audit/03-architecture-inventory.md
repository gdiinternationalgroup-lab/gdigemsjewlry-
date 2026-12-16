# 03 — Repository සහ architecture inventory

## Topology

Turborepo/npm workspaces monorepo: Next.js 15.5.29 + React 19.3.1 + TypeScript + Tailwind. Apps 4ක්:
- `apps/academy` — public marketing/academy, auth/student portal, courses/library/jobs, Service Hub/shop information pages.
- `apps/master-os` — staff/admin console, Supabase middleware and attendance API.
- `apps/service-hub` — Phase 2 branded landing page only.
- `apps/shop` — Phase 3 branded landing page only.

Shared packages: `@gdi/auth`, `@gdi/feedback-wall`, `@gdi/supabase`, `@gdi/ui`. Supabase client libraries shared; browser/server client separation present. Backend is a hosted Supabase project, Postgres/Auth/Storage/Realtime/functions.

## Main entry points

- Academy: `src/app` 19 pages including login/register/student dashboard+attendance+QR, course/library dynamic detail, public academy/about/academic/jobs/future/government/international-market, service-hub/shop content; 2 API route handlers (`health/supabase`, auth callback).
- Master OS: `src/app` 19 page files, one attendance scan API. 7 route components are 5-line stubs (`students`, `students/approve`, `online-classes`, `qr-attendance`, `content/library`, `content/feedback-wall`, root redirect) or equivalent minimal placeholder.
- Standalone Service Hub/Shop: each one `page.tsx`, no API routes.
- Packages+apps TypeScript source measured approx. 16,186 lines (generated files excluded from intended count caveat: command counted `.ts/.tsx` source set).

## Runtime/development

Each Next app uses `next build`/`next start`; app ports 3000 Academy, 3001 Master OS, 3003 Service Hub, 3002 Shop. Root `npm run dev` filters Academy + Master OS only; `dev:all` includes all workspaces. No native production deployment `Dockerfile`, compose, systemd, proxy/web-server config, runtime health orchestration, or app CI workflow was found in main.

All apps built successfully on Node 22.22.3/npm 10.9.8 baseline. This proves build compatibility on that local Node version—not host compatibility or load behavior. Next output is dynamic (SSR/API/middleware). `images.unoptimized=true` is configured; no `next/image` usage; 2 plain `<img>` tags found.

## Architecture strengths

- Clear workspace boundaries; typecheck/build tasks defined.
- Shared Supabase helpers and role type definitions reduce repeated primitives.
- RLS enabled across hosted 17 public app tables according to management metadata.
- Supabase callback, QR generation and attendance scan have recognizable distinct code paths.

## Architecture risks/gaps

- README claims Wrangler configurations/deploy scripts across root and every app, but those files/scripts are absent from main tree. Repo lacks deployable self-host/runtime config and CI for four apps.
- Actual GitHub Pages config is legacy static/Jekyll; this monorepo is not a simple static export. Live app hosting provider and production traffic path unknown.
- Four app brands are not four product-complete applications: shop/service standalone shells do not implement workflows.
- Data/model scope already includes students, employees, bookings, products/orders, feedback and library; privacy and capability exceed implemented UI workflows. Schema existence ≠ operational readiness.
- Seed file contains three `INSERT` groups, but whether already run against hosted DB and whether entries are business-approved is unverified.
- No explicit environment/deployment separation or migration validation/rollback automation found.

## Target architecture recommendation

For self-hosting, use two choices based on approved scope: (A) one hardened Linux host running four Node Next processes behind reverse proxy, or (B) separate/isolated app services on a container platform; keep Supabase hosted initially unless the user explicitly funds/approves DB migration. Isolate Master OS behind SSO/Zero Trust/private ingress. Keep Storage/Auth endpoints reachable via private/approved networking; use Supabase RLS at client boundary and never place service-role secrets in public app runtime. Detailed requirement and sequence: docs 12–13.
