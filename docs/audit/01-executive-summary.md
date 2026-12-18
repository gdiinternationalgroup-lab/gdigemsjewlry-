# 01 — විධායක සාරාංශය

**විගණන පදනම:** `main` commit `13120e1bdd1450bfdcac43f9260cf06f43837652` (PR #22 merge).
**විගණන වර්ගය:** repository/code, build/typecheck, sandboxed HTTP smoke, read-only Supabase management metadata, GitHub Pages metadata.
**Scope boundary:** මෙය code/metadata audit එකක් පමණි. කිසිදු production write, deployment, migration, DNS/credential වෙනස්කමක් හෝ email යැවීමක් සිදු කර නැත.

## තීරණය

# NO-GO — Production හා own-server migration සඳහා තවම සූදානම් නැත.

**Readiness score: 36/100 (evidence-based, conservative).** මෙය feature-completeness හෝ security certification එකක් නොවේ. වාර්තා කර ඇති අඩු ලකුණු live control-plane අසමතුලිත health reports, public student-QR storage, auth/JWT රහිත email function, dependency advisories, runtime hosting mismatch, test/operations controls නොමැතිකම සහ Phase 2/3 apps වල implementation හිස්කම නිසාය.

## ඉහළම සොයාගැනීම්

1. **Build/typecheck හොඳයි, production acceptance අසම්පූර්ණයි.** apps 4ම production build සමත්; workspaces 8ම typecheck සමත්. Automated functional, authorization matrix, browser responsive, backup/restore සහ recovery testing නොතිබුණි. `npm run lint` ක්‍රියාත්මක නොවේ: `next lint` deprecated, ESLint config නැත.
2. **Host/deploy සාක්ෂි එකිනෙකට නොගැලපේ.** README Cloudflare Pages/Wrangler config හා scripts තිබෙන බව කියයි; commit එකේ ඒ configs/scripts නැත. GitHub API Pages legacy root deployment `main` සිට පෙන්වයි. Legacy static/Jekyll Pages එකෙන් Next SSR/API/middleware apps සපයപ്പെടുന്നതේ live evidence නැත. Supabase Auth Site URL තවම Netlify Academy domain එකයි. නිවැරදි live app host/traffic path owner විසින් තහවුරු කළ යුතුය.
3. **Supabase health අවදානම.** Supabase management control plane `ACTIVE_HEALTHY` වුවද service health tool එක Auth, DB, REST, Realtime, Storage සහ pgBouncer `UNHEALTHY` ලෙස වාර්තා කළේය; pooler පමණක් healthy. Academy local smoke `/api/health/supabase` 503 දුන්නේ sandbox එකේ Supabase env vars නැති බැවිනි—එය hosted service connectivity test එකක් නොවේ. Owner/Supabase admin විසින් incident scope තහවුරු කළ යුතුය.
4. **Storage/privacy:** `student-qrs` public bucket හා public read policy ඇත. QR payload student number හඳුනාගත හැකි බැවින් public serving අවම කිරීම/rotation අවශ්‍යයි. `library-content` ද public—එහි අන්තර්ගතය ප්‍රසිද්ධ කිරීමට අනුමතද තහවුරු කරන්න.
5. **Email Edge Function:** `send-registration-email` JWT verification off, wildcard CORS, arbitrary `to`, name/ID/URL input සහ HTML interpolation ඇත; Resend secret තිබේ නම් abuse/HTML injection/misdelivery අවදානම්. මෙය exploit එකක් සනාථ කිරීමක් නොවේ; ප්‍රථමික guardrails අඩු බව තහවුරු විය. Function එක actual reachable/configured ද සහ secret පැමිණිලිද යන්න තහවුරු නොවීය. කිසිදු email යවා නැත.
6. **Dependencies:** production `npm audit --omit=dev` — Next.js/PostCSS සම්බන්ධ moderate 1 සහ high 1 advisory; වාර්තා වූ safe fix Next 16.5.2 major-upgrade යෝජනාවකි. Upgrade නොකළේය; controlled compatibility review/test අවශ්‍යයි.
7. **විශේෂාංග හිස්කම:** Academy app එක විශාලතම implementation වේ. Master OS routes කිහිපයක් 5-line placeholders. standalone Service Hub හා Shop එක එක landing page පමණි; listings/booking/checkout/payment workflow නොමැත. Shop/service DB schema තිබීම complete product workflow බවට සාක්ෂියක් නොවේ.
8. **මෙහෙයුම් සූදානම:** self-host Node runtime සඳහා Next apps තාක්ෂණිකව build වේ; නමුත් Docker/systemd/reverse-proxy, health/observability, secrets, backup/PITR, DR/rollback, CI quality gate සහ runbooks repo තුළ නැත.

## Readiness scorecard

| Domain | Score | Үндාරණ සාක්ෂිය |
|---|---:|---|
| Source/build integrity | 72/100 | 4 builds, 8 typechecks pass; lint/tests gap |
| App/function completeness | 32/100 | Academy partial; Master OS gaps; Shop/Service Hub one page |
| Auth/data controls | 38/100 | RLS enabled on 17 tables; public QR bucket, function JWT off; policy penetration tests missing |
| Service/integration health | 25/100 | live health disagreement; live calls and actual delivery unverified |
| Hosting/deploy fit | 28/100 | Pages legacy evidence vs dynamic Next runtime; README config mismatch |
| Operability/DR | 20/100 | no checked-in runtime ops/backup/monitor/rollback evidence |
| **Weighted total** | **36/100** | weights and rubric in [15](15-production-readiness-report.md) |

## Go කිරීමට පෙර අනිවාර්ය gates

- Supabase service health අසමතුලිතතාව, RLS/storage exposure හා migration history admin-verified සහ remediation evidence.
- Email function authentication/recipient authorization, input validation/escaping, rate limiting, logging redaction හා controlled test.
- Hosting architecture එක තෝරා Node SSR/API/edge/runtime support සහ all routes live smoke ප්‍රমাণ කිරීම; README/config reconciliation.
- Security test matrix (unauthenticated/client/student/teacher/admin), dependency fix strategy, lint/test/CI gates.
- Shop/service scope තීරණය; production-ready නම් workflows, payment/booking providers හා operational ownership.
- Self-host capacity, backup restore, monitoring, rollback, secrets/network/incident response proving.

## සීමා

Live customer/student rows කියවා නැත, SQL mutations නැත, production email/payment/auth-user/QR generation කළේ නැත. Browser screenshots/visual viewport checks නොමැත. Hosting provider account/VM/network, live logs/domain DNS සහ Supabase database-password migration diff access නොතිබුණි. Evidence labels සහ detailed caveats consolidated report එකේ ඇත.
