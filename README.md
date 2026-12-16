# GDI Gems & Jewellery Digital Ecosystem

A four-app Next.js 16 monorepo for GDI Academy, Master OS, Shop and Service Hub. Shared packages provide Supabase clients/types, authentication, UI components and the feedback wall. Supabase remains the existing hosted backend; this repository does **not** contain or provision a replacement database.

## Scope and safety

- Keep the current hosted Supabase project and its Auth, Storage, Edge Functions, Realtime and existing rows. Database/storage changes are separate reviewed drafts; do not apply them to production without explicit owner approval.
- Do not test registration, attendance, enrollment, storage access, or other mutations against production. Local `.env.example` deliberately contains staging placeholders. Use an isolated staging Supabase project with synthetic data.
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
cp .env.example .env.local
# Replace the placeholder URL/key with an isolated staging Supabase project's public values.
npm ci
npm run dev:all
```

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

The repository CI workflow supplies placeholder Supabase values and synthetic/local test paths. It does not create Auth users, send email, apply migrations or seed any hosted data. Playwright requires Chromium; install it before running browser tests locally.

## Own-server deployment

A secure Compose package, Nginx include template, immutable GHCR image workflow, protected production Environment gate, isolated staging overlay, read-only preflight and health-gated rollback script are in [`deploy/README.md`](deploy/README.md). This is a prepared package, **not a CEYTEQ server validation or authorization to deploy**. It requires CEYTEQ owner preflight and a separately provisioned staging Supabase project before any staging deployment. Cloudflare can remain DNS/CDN but is not a runtime dependency; GitHub Pages is not used as a dynamic Next.js runtime.

## Security / review

- `docs/audit/issue-register.json` is the baseline 19-item issue register with implementation progress appended; `docs/handover/2026-12-04-implementation-handover.md` records current verification, open gates and exact owner actions.
- The timestamped SQL migration under `supabase/migrations/` is an unapplied draft. Hosted migration ledger/schema differences require DBA reconciliation and isolated staging review first.
- Audit PR #23 remains separate and is not merged by this work.
