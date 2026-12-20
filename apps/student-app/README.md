# GDI Student App — development only

This is a separate Next.js workspace for the student platform, not the accepted Master OS release. It must not be deployed or linked from the public website until the required security, functional and owner approval gates pass.

```sh
npm ci --ignore-scripts
npm run dev --workspace=@gdi/student-app
npm run typecheck --workspace=@gdi/student-app
npm run build --workspace=@gdi/student-app
```

By default there is **no backend connection** and no account registration. For an approved synthetic-only integration rehearsal, supply `NEXT_PUBLIC_SUPABASE_URL`, the public `NEXT_PUBLIC_SUPABASE_ANON_KEY` or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_STUDENT_STAGING_ENABLED=true` at build time. The application permits only `https://qxzraecsywjqefjzsmca.supabase.co`; no service role key belongs in the browser. `NEXT_PUBLIC_STUDENT_SIGNUP_ENABLED` separately controls the optional account-creation UI and defaults off. The flag does not change Supabase Auth settings: signup must remain disabled until an approved, tested signup/verification/abuse-control plan exists. Never put actual keys in source control.

The existing Supabase redirect allowlist must be reviewed for the exact deployed origin and `/auth/callback` before any hosted authentication test. This code does not configure redirects or domains. All reads remain subject to database RLS; UI role checks are not a security boundary.

The current PWA manifest, icons and service worker are an initial implementation, not proof of installation on Android or iPhone. The service worker caches only three explicitly enumerated public image assets; it does not cache pages, API responses or student content. Network access is required for student data. Registration applications, document uploads, account linking, vouchers, QR, event scanning, payments and notifications are not implemented. See `docs/student-platform/PHASE-02-AUDIT.md`.

Optional `NEXT_PUBLIC_ACADEMY_WEBSITE_URL` sets the public website link and must be HTTPS. The twelve proposed course outlines use the same `@gdi/academy-content` source as the Academy website. Bookmarks contain public slugs only and remain local to this browser.

Local production builds and focused unit tests have passed. The prepared desktop, tablet and mobile Playwright suite remains unrun because the sandbox lacks compatible Chromium NSS/NSPR libraries; device/browser, authentication and backend integration behavior is not verified. The Live Feed, event check-in and admissions workflows are not implemented. See `docs/student-platform/PHASE-02-AUDIT.md` for limitations and event risk.
