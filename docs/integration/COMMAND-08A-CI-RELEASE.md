# COMMAND 08-A — CI triggers and staging preparation

**Status: preparation only. Do not push, deploy, change the live MFA factor or run hosted synthetic writes.** Existing working-tree changes include untracked files; no candidate artifact exists yet. Owner reports accepted Master OS release `gdi-staging-d5a81c4-50599564629-2` matches the running image and targets retained project `qxzraecsywjqefjzsmca`. This is owner-reported; preserve that running installation and image as the baseline.

## Trigger inventory — repository evidence, not an exhaustive external audit

| Source | Trigger / effect | Evidence or limitation |
|---|---|---|
| `.github/workflows/ci.yml` | Pull requests and push to main; lint, tests, builds and browser tests. | Working-tree workflow, not proof of provider-side actions or integrations. |
| `student-app-checks.yml` | Relevant PR changes to main trigger synthetic Mobile tests. | Browser CI failed at Playwright in run `50693248712`; preceding checkout, install, Chrome, typecheck, lint and unit tests succeeded. Failure logs could not be fetched; root cause unknown. |
| `core-isolated-integration.yml` | Selected PR head triggers a disposable Docker/local Supabase and browser rehearsal. | Existing workflow is untracked locally; updated work has not run in hosted CI. Creates synthetic local users and local containers on the runner. |
| `core-hosted-staging.yml`, `core-hosted-recovery.yml` | PR-triggered but require owner-pinned SHA and protected environment. | Can write synthetic data or export data when enabled; skip status at previous SHA is not proof of current settings. Do not trigger without separate approval. |
| `core-staging-artifact.yml` | PR-triggered, gated by approved SHA and immutable confirmation; can publish a release artifact. | Existing candidate uses previously accepted source, not automatically the updated MFA source. |
| `connected-release-candidate.yml` | Manual dispatch, guarded; builds multiple connected app images. | Not a Master-only release and not run or authorized. |
| `deploy.yml` | Manual dispatch to staging or production, with additional gates. | Do not invoke; potential production deployment path. |
| Netlify | Owner reports Academy and Master OS PR deploy-preview checks succeeded. | Existence of previews does not establish production build/branch behavior or absence of other consumers. Owner verification remains outstanding. |
| Cloudflare Workers Builds | Owner reported Disable builds ON. Existing PR check failed. | Exact behavior for non-production builds and other triggers is not independently verified. Do not change settings or assume all builds disabled. |
| Webhooks, GitHub Apps, other hosting integrations | Unknown. | GitHub API returned 403 for hooks and Actions permissions; no claim of exhaustive coverage. |

## Mobile browser test evidence

Local isolated Chromium run with backend and signup disabled: **21/21 Playwright tests passed**, including the dedicated service-worker public-cache test. This run used Chromium 133 and does not reproduce or explain the historical CI failure. `next.config.ts` and the Mobile Playwright web server now use a test-only `.next-e2e` output directory, avoiding collision with an existing preview; CI's normal Chrome path remains unchanged. Mobile typecheck and lint passed. This is synthetic testing, not real phone/Safari or backend verification.

## Master OS updated staging procedure — design, not authorization

1. Resolve external trigger inventory and obtain approval before any push. Preserve the existing dirty work; review an exact source manifest and full diff before creating a release commit.
2. Run the updated `core-isolated-integration.yml` on a disposable runner with Docker and Chrome. Its local Supabase fixture must validate QR/TOTP, AAL1 rejection, AAL2 dashboard access, RBAC and logout; review actual output and failures. The current sandbox has no Docker, so this updated flow has not run end-to-end.
3. Prepare a Master-only, immutable artifact from the reviewed source and exact intended public backend configuration. Verify provenance, source and image IDs; do not use a public-only or synthetic build as the staging artifact. Existing artifact workflow needs revision/review because it targets older accepted source. No artifact is prepared or deployed yet.
4. Before requesting staging change approval, identify the exact existing container, image, mounts, network, resource limits, port, health probes, configuration and dependencies without printing secrets. Develop and test a reversible, exact-resource update and rollback that preserves the current image and does not touch shared proxy or other services. The owner already verified image match; do not repeat that verification as a prerequisite.
5. Only after isolated E2E success and explicit staging approval, deliver a checked Windows PowerShell update procedure; verify staging health, preserved RBAC/MFA and synthetic login without exposing secrets. Obtain separate approval for any admin MFA recovery. Do not stop, replace or mutate existing resources from this document.
