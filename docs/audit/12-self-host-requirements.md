# 12 — Own-server readiness සහ infrastructure requirements

## Runtime baseline

The applications compile as Next.js 15.5.29 Node server apps. Start scripts bind `0.0.0.0`: Academy :3000, Master OS :3001, Shop :3002, Service Hub :3003. Use a supported, patched Node LTS runtime compatible with exact lockfile. Do **not** rely on GitHub Pages static hosting for SSR/API/middleware. Current package set includes PostCSS/Next advisories; remediate before Internet-facing deployment.

## Proposed initial topology (subject to owner choice)

- Linux VM/container host, managed by owner/provider, production network isolated.
- Four separate app processes/services behind HTTPS reverse proxy/load balancer; path/subdomain routing explicitly selected and health-checked.
- Master OS private ingress/Zero Trust/SSO + MFA; least-privilege staff network.
- Keep hosted Supabase as-is for first infrastructure migration to avoid coupling DB migration with app-host migration. Supabase origin remains external service; no DB self-host assumptions.
- Central secret manager/environment injection; never source secrets from checked-in `.env` or public build variables.
- Outbound HTTPS allowlist for Supabase Auth/REST/Storage/Realtime and approved email provider; outbound email disabled in preproduction by default.
- Backups for host configuration and deploy artifact; separate DB/storage backup ownership (Supabase provider plan must be verified).

## Capacity sizing

No concurrency, payload, storage growth, request rate, SLO, or workload data available; **do not invent CPU/RAM/disk sizing**. Gather traffic p95/peak, SSR memory, event/attendance bursts, image/file use, response targets and recovery objectives. Benchmark with synthetic data and set minimum capacity plus headroom. Plan separate app isolation if one service can starve others.

## Network and operations requirements

- Domain/TLS ownership, DNS/registrar access, certificates/renewal, HSTS, firewall, ingress rate limit/WAF, outbound rules.
- OS patch cadence, non-root process, immutable artifact, restricted filesystem, process supervision, log rotation, NTP, time zone, disk alerts, kernel/host monitoring.
- HTTP proxy headers/origin trust and cookie Secure/SameSite test; maximum body size/timeouts; WebSocket/Realtime path if proxying.
- Health readiness/liveness: avoid exposing details; probe app runtime plus required dependency with bounded timeout; graceful degraded behavior.
- Secret rotation, security incident access, least privilege, MFA for host and GitHub/Supabase administration.
- RPO/RTO, tested restoration, deployment rollback, DR contact, support window and cost approval.

## Server-side environment map

Public browser keys: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or publishable key naming compatibility to verify). Server/project settings: `SUPABASE_PROJECT_REF`, `CLOUDFLARE_ACCOUNT_ID` only if chosen, `NEXT_PUBLIC_COMPANION_APK_URL`. Function secrets such as Resend belong in Supabase function secret store only if owner-approved; do not inject service role key into browser. Ensure no server secret has `NEXT_PUBLIC_` prefix.

## Current readiness

Repository can build/run under Node, but no self-host config, process manager, reverse proxy, firewall, monitoring, backup, rollback or capacity evidence exists. Current rating: **architecture-compatible but operations-unready**. No host provisioned or changes performed.

## Implementation follow-up (2026-12-04)

A repository deployment package now exists under `deploy/` with four Next.js standalone containers, Compose overlays, Nginx templates, health checks, environment templates and deploy/preflight/install/update/rollback scripts. CI workflow integration is prepared. This supersedes the earlier statement that no self-host config existed in the repository, but it does **not** establish host readiness: no CEYTEQ access, Docker runtime test, proxy/TLS validation, isolated staging deploy, monitoring, backup/restore drill or capacity benchmark is available. See `docs/deployment/IMPLEMENTATION_PROGRESS.md` for evidence and owner gates.
