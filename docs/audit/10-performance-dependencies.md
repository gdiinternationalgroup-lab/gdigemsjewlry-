# 10 — Performance සහ dependency review

## Evidence

Environment Node 22.22.3, npm 10.9.8. Resolved versions Next 15.5.29, React/React DOM 19.3.1, PostCSS 8.5.34 (root), Supabase SSR 0.12.7 and JS 2.120.0. All 4 production builds passed. `npm audit --omit=dev --json` reports **moderate 1 + high 1**: Next direct dependency through nested PostCSS, and PostCSS advisories include high severity arbitrary `.map` file disclosure/path traversal ranges. Safe fix suggestion is Next 16.5.2, a major upgrade. No dependency update performed. Re-run audit on approved patch and verify actual lockfile all resolved dependency paths; report baseline npm audit snapshot only.

## Performance observations

- `images.unoptimized=true`; no `next/image` imports; 2 plain img tags. Large images under Academy assets and hero assets create transfer/format/cache budget question; bytes inventory previously ran but actual waterfall/Core Web Vitals were not measured.
- Remote Google Fonts add external critical-path dependency; use local/preloaded fonts and fallback tests if self-host requirements demand independence.
- Dynamic server pages and direct Supabase reads can create request latency and availability coupling. No cache strategy, query latency profile, p95 target, load/concurrency test, or CDN config evidence.
- Health API fans out five count-head queries concurrently; acceptable diagnostic pattern only if timeout/error budget and access considered, not proven performance bottleneck.
- DB indexes/constraints metadata was inspected; no query-plan/production-load test due no production data access.

## Practical action

1. Reproduce advisory state, create patch/major-upgrade evaluation branch under owner control; review Next 16 migration notes, plugin/React compatibility, rebuild all four apps and E2E before release.
2. Set performance budgets (LCP/INP/CLS, JS budget, image sizes, API/database p95), run Lighthouse-like production artifact analysis and synthetic load against staging.
3. Compress/responsive formats/lazy-load media; optimize font strategy; maintain cache invalidation/security on personal QR assets.
4. Load-test Supabase and app hosts with generated data; profile hot paths/RLS policies/indexes; define concurrency envelope before host sizing.

**No measured performance SLA or benchmark was produced.** Build speed is not runtime performance evidence.
