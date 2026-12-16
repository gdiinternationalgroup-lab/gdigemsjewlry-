# 09 — Hosting සහ deployment audit

## Confirmed deployment metadata

GitHub repository Pages setting is `build_type: legacy`, source `main` root (`/`), HTTPS enforced, public URL `https://gdiinternationalgroup-lab.github.io/gdigemsjewlry-/`. GitHub Actions `pages-build-deployment` run at main SHA `13120e1...` completed successfully using Jekyll; recent Pages deployments are from `main`.

## Configuration conflict

README says repo has root/app-specific `wrangler.toml`, Cloudflare Pages projects, deploy scripts, `nodejs_compat` and tells users to deploy. Main tree inventory found **none** of those Wrangler files, Docker/compose configuration, Cloudflare-specific adapter output, or Pages build/deploy package scripts. Only generic Node `next build` / `next start` app scripts exist; GitHub Pages is legacy/static/Jekyll. Next source contains SSR, API routes and middleware. This is a confirmed repository/config mismatch; actual production app host and route traffic unknown. GitHub Pages successful Jekyll deployment does not prove Academy/Master OS dynamic app deployment.

Supabase auth Site URL presently Netlify Academy domain and redirects `*.netlify.app` plus local ports. This is an observed configured callback, not proof which app is currently in production. Any migration requires owner-approved Auth URL changes and additive staging redirect validation.

## Risk and decision

- **High:** hosting documented deployment commands/config do not match tracked repo, creating reproducibility and operator-safety risk.
- **High:** production apps require supported Node/serverless execution; legacy static Pages is insufficient for full SSR/API/middleware set unless static-only subset is explicitly scoped.
- **High:** known host/provider, live domains, TLS/DNS, environment, logs, and rollback are not evidenced. Do not infer Netlify/Cloudflare is current production provider solely from Auth URL or README.
- **Medium:** service-specific build artifacts differ; root script dev omits two apps by default.

## Before selecting host

Owner confirms canonical hosts/provider, traffic routing, target platform/support matrix and admin boundary. For native self-hosted Next Node services, test exact 15.5.29 build/start, requests, runtime version, streaming/cache/middleware/API, asset routes and Supabase auth callback. If Cloudflare target, use a currently supported Next adapter and verify middleware/API/runtime limitations explicitly; no adapter config exists in audited main. Do not run deploy commands until owner approves target and change window.

## CI/CD minimum

Separate build/test/deploy stages; pin Node/npm and lockfile; reproducible install; lint/typecheck/unit/E2E/security scans; artifact provenance; immutable release; staging smoke; approval-gated prod deploy; health check; automatic rollback criteria. No app CI/test pipeline evidenced in main; Pages legacy Jekyll pipeline only.
