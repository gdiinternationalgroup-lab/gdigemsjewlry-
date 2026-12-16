# 05 — Frontend, route, form සහ responsive UX

## සාක්ෂි

Routes inventory main source directory එකෙන් ගණන් කළේ: Academy 19 pages, Master OS 19, Service Hub 1, Shop 1; API handlers Academy 2, Master OS 1. All pages compile. Sandboxed app-root, selected public route, login and protected-route HTTP smoke results document 02.

## UX positives

- Shared design tokens/components (`@gdi/ui`), common typography/palette, responsive utility classes present.
- Academy main public route hierarchy and student flows obvious.
- Form inputs include standard HTML required/type/minlength constraints for some fields; loading/error messaging in registration/login.
- Master OS unauthenticated landing sends to login.

## Findings / risks

1. **Placeholder nav/route mismatch:** Master OS 7 small redirect/empty placeholder routes exist, including student approvals, student list, QR attendance, online classes/content routes. Some full implementations are in parallel routes (`academy/students`, `academy/online-classes`, etc.), so navigation can imply capabilities that are not actually present at clicked route.
2. **Fallback no-op URL:** Academy library detail `href={item.file_url ?? item.content_url ?? "#"}` means missing file URL can lead to a non-action `#` link; content/business validation needed.
3. **Async states:** registration courses query has no explicit `.catch`/error UI and side-effect function invocations are fire-and-forget. Across CRUD screens report/save failures, optimistic states, retry and loading coverage need systematic review.
4. **Accessible behavior:** labels in forms appear present but formal label association, keyboard/focus, contrast, screen-reader names, table/mobile overflow and reduced motion were not tested. No accessibility checks in repo found.
5. **Responsive:** CSS responsive utility/`@media` use is present. That is code evidence, not verified visual fit. No browser/screenshots at 320–390 px phone, tablet, desktop, zoom or long labels.
6. **Image optimization:** no `next/image` imports; two `<img>` tags; configs set images unoptimized. Review large assets/lazy loading/CDN cache. Not measured with production CDN.
7. **Content accuracy:** pages advertise external links, APK and “coming soon” content. Verify links, dates, ownership, truthfulness and legal claims. APK path is hardcoded storage public URL in student dashboard.

## Button/form inventory approach

Source scan inventoried handlers for registration/login, service request submission, enrollment, Master OS course/job/library/online class create/update, role change, attendance scan and QR/voucher operations. No isolated tests for these actions. All user mutations must be checked with synthetic environment personas and explicitly approved test recipient; never use production writes as audit.

## Required UI acceptance before release

- Route-by-route spreadsheet with expected state, persona, back/forward and error states.
- Automated browser tests for primary public/auth/student/staff actions against isolated backend.
- Chrome/Firefox/WebKit mobile/desktop viewport screenshots; keyboard-only and screen-reader baseline.
- Ensure every actionable affordance leads to implemented flow and every async action has pending/success/failure/duplicate-submit feedback.
- Test blank/long hostile input, unavailable backend, expired session, unauthorized role and network loss using synthetic records.
