# 04 — Apps හතරේ application audit

## 1. Academy (`apps/academy`)

**තත්ත්වය:** app 4 අතර වැඩිපුරම implement කර ඇත, production-ready ලෙස තහවුරු නැත.

**Routes/flows:** public home, academy, about, academic, future/government/international market, courses list/detail, library list/detail, jobs, login/register, student dashboard, QR and attendance. Public website එක තුළ Shop/Service Hub informational routes ද ඇත. Registration Supabase Auth `signUp`, course lookup, direct enrollment insert (session ලැබුනොත්), QR function සහ registration-email function invocation කරයි. Login auth, callback route පවතී.

**Code findings:** user registration flow confirm-email state එක හසුරුවන නමුත් invite selection/enrollment outcomes/errors සම්පූර්ණයෙන් සලකා නොබලයි; QR/email function calls `void` fire-and-forget (outcome UI/telemetry නැත). Password reset UI සොයාගත නොහැකි විය. Public health API 503 local no-env; catch message/error body තුළ internal exception text සහ project/host metadata පිට කරයි; counts courses/library/feedback/events/products පමණක් පරීක්ෂා කර `ok:true` තීරණය courses error මත පදනම් වේ—එබැවින් එය full readiness endpoint නොවේ. `projectRef`/Cloudflare account ID hardcoded defaults health JSON තුළ පෙන්වයි (secret නොවේ, අනවශ්‍ය infra disclosure අවම කරන්න).

**UI/UX:** home හා catalog සැලකිය යුතු page code ඇත; no visual/keyboard/accessibility/browser sizes tests. Async data fetch error states inconsistent. Library download href may fallback `#`; role/price/content entitlement RLS test අවශ්‍ය.

**තීරණය:** BUILDABLE; core public pages smoke OK; Supabase-backed transaction/auth behavior UNVERIFIED; go-live NO-GO.

## 2. Master OS (`apps/master-os`)

**තත්ත්වය:** auth guard සහ dashboard/modules ඇත; management console ලෙස partial.

**Protected areas:** middleware session user/profile role check කර staff roles `admin`, `teacher`, HR/finance, marketing සඳහා route access සැලසුම් කරයි; page/database actions බොහොමයක් browser Supabase client CRUD ය. Middleware redirect smoke unauthenticated path සඳහා සාමාන්‍යයෙන් නිවැරදි.

**Implemented areas:** course/jobs/library/online classes/student status/employee role, feedback, student detail/voucher/QR, attendance interface/scanner API. **Gaps:** `students`, `students/approve`, duplicate online-classes/qr-attendance/content pages, root route පේළි 5ක placeholders; route duplication confusing. HR employee UI role selection permits arbitrary `UserRole`; DB policy/admin trigger mitigations exist, end-to-end escalation test අවශ්‍ය. Students list pages and approve route differ; acceptance flows incomplete.

**API:** `/api/attendance/scan` authenticates user and profile role `teacher/admin`, then raw QR string `.or()` filter query expression තුළ interpolate කරයි. Input length/charset, course/student relationship/active status, duplicate/idempotency, rate limit, error mapping validation needs. RLS guards still apply; injection/exploit is not confirmed.

**තීරණය:** INTERNAL PILOT ONLY after authorization matrix/route completion; live admin production NO-GO.

## 3. Service Hub (`apps/service-hub`)

Single landing page with services/brand story; no service request list/detail, booking API, pricing/quote/inquiry persistence, status tracking, consent/notifications, payment integration, or app routes. Academy’s internal service-hub public route adds informational content and a simple submission form; that does not complete standalone Service Hub. Smoke `/` returns 200.

**තීරණය:** Phase 2 placeholder / brochure only, not transaction service product.

## 4. Gem Shop (`apps/shop`)

Single landing page and shared design language; no product listing/detail/cart/checkout/order history/inventory/admin fulfilment/payments/refunds/shipping/tax. Main DB has `products`, `orders`, `order_items` and public product/own-order policies, but standalone app does not use these workflows. No payment gateway found. Smoke `/` returns 200.

**තීරණය:** Phase 3 placeholder, not online shop; do not advertise checkout functionality.

## Cross-app route and design check

Baseline app routes successfully compile. Static routes presence does not prove route links, action persistence, access rules or live backend use. The sandbox smoke was anonymous and synthetic; no UI click-through or authenticated CRUD was executed. Mobile/tablet visual audit remains blocked/no browser tool used. See [05](05-frontend-routes-ux.md), [08](08-features-buttons-integrations.md).
