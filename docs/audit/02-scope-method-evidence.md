# 02 — පරාසය, ක්‍රමවේදය සහ සාක්ෂි සීමා

## පරාසය

Audit baseline එක latest `main` SHA `13120e1bdd1450bfdcac43f9260cf06f43837652` වේ; session ආරම්භයේ checkout එක එක-commit graft එකක් වූ බැවින් user files සංරක්ෂණය කර branch එක baseline සමඟ නැවත align කළා. සැබෑ baseline `/tmp/gdi-audit-main` archive එකෙන් පරීක්ෂා කර, build/typecheck/lint/npm audit සහ code reviews එහි සිදු විය. Documentation ලියන්නේ current Arena branch එකේය; source implementation වෙනස් කර නැත.

පරීක්ෂා කළේ:
- monorepo/apps/packages/migrations/functions/seed/config/files සහ README claims;
- apps 4 build, packages/apps 8 typecheck, lint command, dependency audit;
- routes, API handlers, forms, navigation, auth middleware, RLS/storage policies, Edge Functions;
- GitHub repo Pages setting/deploy workflow metadata;
- Supabase project health/auth/function/schema/storage/migration-ledger metadata read-only;
- isolated local `next start` HTTP smoke ports 3100–3103 (baseline build artifacts), synthetic unauthenticated requests පමණි.

## සාක්ෂි වර්ග

- **CONFIRMED-CODE:** main source එකෙන් සෘජුව පෙනෙන configuration/implementation තත්ත්වය. Exploit impact අනිවාර්යයෙන්ම confirmed නොවේ.
- **CONFIRMED-TEST:** sandbox test output—එම sandbox/test context තුළ පමණක්.
- **CONFIRMED-PLATFORM:** GitHub/Supabase management metadata snapshot; service/data plane පිළිබඳ සම්පූර්ණ සත්‍ය නොවේ.
- **UNVERIFIED:** permission, secret, environment, live runtime, owner, or user-flow access නැතිව තීරණය කළ නොහැකි කරුණ.
- **INFERENCE:** code/config හි අර්ථකථනය; පහළ evidence level එකක් ලෙස ඉදිරිපත් කරයි.

## සිදු කළ පරීක්ෂණ ප්‍රතිඵල

- `npm run build`: Academy, Master OS, Service Hub, Shop builds සාර්ථක.
- `npm run typecheck`: workspaces 8/8 සාර්ථක.
- `npm run lint`: අසාර්ථක—`next lint` deprecated, ESLint config prompt; lint rules කිසිවක් ක්‍රියාත්මක වූ බවක් නැත.
- `npm audit --omit=dev`: 2 findings—moderate 1, high 1 (Next/PostCSS transitive chain); fix major Next upgrade යෝජуулсан.
- Sandboxed HTTP smoke (no Supabase env): Academy `/`, `/courses`, `/register` 200; `/api/health/supabase` 503 due missing sandbox config. Master OS `/` redirects to `/login` 307; `/login` 200; protected `/dashboard` and `/academy/students` redirect to login 307. Service Hub `/` 200, Shop `/` 200.
- GitHub Pages: legacy build_type, source `main:/`, successful Jekyll/Pages deploy workflow. Success status app runtime compatibility සනාථ නොකරයි.
- Supabase: project control-plane ACTIVE_HEALTHY; service health tool එක Auth/DB/REST/Realtime/Storage/pgBouncer unhealthy කියා, pooler healthy කියා වාර්තා කළා. Snapshot; contradictions unresolved.

## නොකළ / සීමා

No production DB reads of personal rows, no mutation, deployment, migration, DNS, auth-user creation, paid activity, message/email/payment, or destructive action. Supabase migration tool list call PostgreSQL password auth failure නිසා hosted/local migration bodies diff නොහැකි විය. Secret values කියවා/වාර්තා කර නැත. Public internet host constraints නිසා live site fetch/real-user/browser check සිදු නොවීය. Playwright/browser automation, keyboard/screen-reader/visual mobile/tablet, performance lab, penetration test, source-map/proxy/log review, backup restore, SMTP/Resend dispatch සහ payment workflow tests නොතිබුණි.

## තවත් ලබාගත යුතු සාක්ෂි

1. Owner-approved read-only live-site URL set + deployment provider/runtime/logs, DNS/SSL/CDN settings (credentials නොමැතිව).
2. Supabase admin-health/incident status, exact hosted migration versions and checked-in migration checksum diff, backup/PITR/restore-drill proof.
3. Non-production Supabase clone with synthetic personas/records for RLS, auth, QR, email test.
4. Host configuration: Node version, build command, start/process supervisor, reverse proxy, firewall, secrets injection, storage/email origins.
5. Browser test reports/screenshots across mobile/tablet/desktop and accessibility tests.
