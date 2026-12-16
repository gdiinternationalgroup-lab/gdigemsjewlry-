# 11 — Quality engineering, tests, observability, reliability

## Verification performed

- Four production builds pass.
- Eight workspace typechecks pass.
- Lint command fails before source lint because scripts call deprecated `next lint` and no ESLint config exists.
- Search found no project unit/integration/E2E tests or Playwright/Vitest setup. A filename with `test` was a gemstone image, not test code.
- Local anonymous HTTP smoke: Academy public root/course/register 200; Academy Supabase health 503 due intentionally absent sandbox env; Master OS root/protected pages redirect to login; login 200; Service Hub/Shop roots 200. This is not authenticated behavior or production host test.

## Missing engineering controls

No app test CI, security scan, browser E2E, deployment check/runbook, health probe semantics, centralized structured logs/metrics/traces, alerting, SLO/SLI, incident response, resource/load test, backup restore drill, DR/failover or rollback evidence in main. GitHub Pages Jekyll build success does not gate the actual Next app build.

## Reliability risks

- Management health status conflict for Supabase services is unresolved.
- Email and QR side effects are partly fire-and-forget from client paths; message delivery result may be unknown to user/operator.
- Health endpoint indicates `ok` based primarily on courses error, while other query failures can pass and errors leak text.
- No guaranteed app-process supervision or graceful shutdown/restart config in repo.
- No tested availability/recovery objective or operational owner.

## Proposed baseline gates

1. Lint/format pipeline configured; `npm run lint` must return deterministic zero/no warnings and fail on regressions.
2. Unit tests for shared utilities/role guards and DB query builders.
3. Isolated Supabase test project seeded with synthetic persona data; RLS negative + positive tests and Edge Function mocks.
4. Playwright E2E for public routes, Auth lifecycle, student/teacher/admin separation, and core flows.
5. Build all four apps and verify output/start smoke in CI, pin dependencies, `npm audit` gate, secret scanning.
6. Deployment staging smoke including redirects/assets/API, no live external email/payment; approval-gated promotion.
7. Observability and operational readiness: uptime/latency/error rate, sanitized logs, alert ownership, backup/PITR plus restore, rollback rehearsal, incident runbooks.

No performance, accessibility, penetration or restore test conclusions should be interpreted from the successful build/typecheck.
