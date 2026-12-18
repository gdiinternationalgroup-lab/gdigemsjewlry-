# GDI Gems & Jewellery Digital Ecosystem

A four-app Next.js 16 monorepo for GDI Academy, Master OS, Shop and Service Hub. Shared packages provide Supabase clients/types, authentication, UI components and the feedback wall. Supabase remains the existing hosted backend; this repository does **not** contain or provision a replacement database. The GDI Academy public release runs from this Next.js application on the CEYTEQ-managed Hetzner server. A temporary GitHub Pages/static-export approach is cancelled: there is no duplicate static site or separate website codebase.

## Scope and safety

- Keep the current hosted Supabase project and its Auth, Storage, Edge Functions, Realtime and existing rows. Database/storage changes are separate reviewed drafts; do not apply them to production without explicit owner approval.
- The current Academy public-only release is intentionally disconnected from Supabase: leave its URL/key blank and all sensitive feature flags disabled. Never test registration, attendance, enrollment, storage access, or other mutations against production. Any separately approved backend/security verification must use an isolated Supabase staging project with synthetic data.
- Shop and Service Hub remain in the product but their checkout/payment and booking/request workflows are marked planned/unavailable. Do not present them as live transactional services.
- No production DNS/cutover or deployment is authorized by this code or documentation.

## Applications and packages

| Workspace | Purpose | Local port |
| --- | --- | ---: |
| `apps/academy` | Public GDI Academy and student portal | 3000 |
| `apps/master-os` | Staff administration and academy operations | 3001 |
| `apps/shop` | Shop landing page; checkout/payment unavailable | 3002 |
| `apps/service-hub` | Service landing page; booking unavailable | 3003 |
| `packages/supabase` | Browser/server clients, types and security helpers | — |
| `packages/auth` | Shared auth/session hook | — |
| `packages/ui` | Shared GDI UI components | — |
| `packages/feedback-wall` | Feedback wall | — |

## Local development and verification

Use Node 22.12+ (or Node 24+) and npm 10.9.8:

```bash
cp .env.example apps/academy/.env.local
# Keep Supabase URL/key blank for the public-only Academy release.
npm ci
npm run dev:academy
```

The other applications remain in this monorepo and are not part of the current public-only deployment. Backend-connected development/testing is a separate approved track and must use an isolated Supabase staging project with synthetic data.

Verification scripts:

```bash
npm run lint        # ESLint across apps and packages
npm run typecheck   # TypeScript across all workspaces
npm run test        # Vitest unit/security helper tests
npm run build       # Builds all four Next.js applications
npx playwright install --with-deps chromium
npm run test:e2e    # Four-app browser smoke checks (uses separate .next-e2e output dirs)
npm run ci:verify   # lint → typecheck → unit tests → build → browser smoke
```

CI uses non-secret placeholder values only in its test/build environment and does not create Auth users, send email, apply migrations or seed hosted data. The published public-only Academy image is built without Supabase credentials. Playwright requires Chromium; install it before running browser tests locally.

## Own-server deployment

GDI Academy is prepared to run as an isolated Next.js standalone/Node Compose service on CEYTEQ's existing Hetzner-managed server at `https://gdilk.ceyteq.online`; the existing repository remains the only editable source for design, assets, content, and course information. See [`deploy/README.md`](deploy/README.md) and [`docs/deployment/CODEX_FINAL_HANDOVER.md`](docs/deployment/CODEX_FINAL_HANDOVER.md). This is repository-only preparation—not server validation or authorization to deploy. The remaining work is owner-authorized host access/preflight, installation, app/security verification, and final approved release. The public-only app does not require Supabase staging; backend remediation remains a separate track with its own isolated test project. GitHub Pages/static export is not part of this release.

## Security / review

- `docs/audit/issue-register.json` is the baseline 19-item issue register with implementation progress appended; `docs/handover/2026-12-04-implementation-handover.md` records current verification, open gates and exact owner actions.
- The timestamped SQL migration under `supabase/migrations/` is an unapplied draft. Hosted migration ledger/schema differences require DBA reconciliation and isolated staging review first.
- Audit PR #23 remains separate and is not merged by this work.
