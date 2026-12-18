# GDI public identity — visual and frontend QA

Rendered against the existing Academy development preview at `http://127.0.0.1:3210` (no production deploy). The user-facing live preview runs on this branch; the captured screens below are a static reference for the same build.

## Identity and original mark

- Official organisation name: **GDI International Academy of Gem and Jewellery**.
- The source mark is the supplied `apps/academy/public/images/gdi-logo.png`: 1254 × 1254 RGBA, SHA-256 `12c2f18a8a112b7c24f20fef554bc22f4a4f32bb44506a2714cd1cfe23bff2dc`.
- Public WebP copies are 1,122,430 bytes versus the source PNG at 1,617,545 bytes. Pixel comparison found **zero visible RGB differences and zero alpha differences**; only RGB values beneath fully transparent pixels differ.
- `brand-colour-samples.json` records the exact RGB samples, logo regions, coordinates, alpha, and exact-pixel counts. Colours are sampled directly from the original RGBA source without compositing.

| Family | Highlight | Midtone | Shadow / deep | Border / edge |
|---|---|---|---|---|
| Ruby Red | `#FC0000` | `#9E0000` (`#B00000` light) | `#560000` (`#7A0000` deep) | `#F70000` |
| Sapphire Blue | `#8BD5FD`, `#0053FC` | `#002064` | `#001855` | `#6E8CB0` |
| Metallic Silver | `#FFFFFF` | `#CED1D8` | `#6F7178` (`#A8ACB4` deep) | `#C4C8CF` |
| Ice Blue | `#8BD5FD` | `#C5D8EA` | `#3D5771` (`#6E8CB0` deep) | `#BFD2E6` |
| Blue Ash | `#C5D8EA` | `#A9BFD5` | `#3D5771` (`#6E8CB0` deep) | `#BFD2E6` |
| Graphite Black | `#383C40` | `#202122` | `#141415` (`#1A1B1C` deep) | `#383C40` |
| Pearl White | `#FFFFFF` | `#FDFDFD` | `#FAFCFD` | `#D5D8DE` |

## Browser checks

- **28/28 responsive checks passed** on `/`, `/academy`, `/about`, and `/courses` at 360, 390, 430, 768, 1024, 1440, and 1920 CSS-pixel widths; no horizontal overflow.
- **12/12 course-detail routes** returned HTTP 200 with a heading; each of the twelve existing outlines remains reachable.
- **8/8 related information routes** returned HTTP 200 with a heading: `/academic`, `/jobs`, `/government`, `/library`, `/future`, `/international-market`, `/service-hub`, and `/shop`.
- Search returned 2 Gemmology outlines; the Gem Trade category returned 1. Saving a course, using saved-only, reloading, and removing the saved course all behaved as expected.
- Mobile navigation opened, closed on Escape, expanded the Academy submenu, navigated to the Academy page, and closed on route change. Its measured target was 44 × 44 CSS pixels. At 360–430px, the full adjacent wordmark remains within the viewport; its 390px font size is 9.5 CSS pixels.
- Reduced-motion preference was honored (`0.00001s` button transition); `Manrope Variable` loaded in the rendered page. Browser JavaScript/console errors: **0**.
- Ruby and sapphire hero controls resolve to logo-sampled layered glass gradients with white text, dimensional borders and restrained shadows. Computed palette and button styles are in `brand-render-audit.json`.
- Current route, interaction, screenshot, and responsive results are in `audit.json`.

## Frontend checks

- Academy, Service Hub, Shop, and shared UI TypeScript checks passed.
- Production builds for Academy (public-only environment), Service Hub, and Shop compiled successfully. The Academy build used an ignored alternate `.next` directory so the live preview stayed running.
- Service Hub, Shop, and shared UI lint passed with no errors. Academy lint passed with no errors and 6 existing Next.js `<img>` performance warnings in login, registration, student QR, and the library item component; the shared UI default has 2 existing `<img>` warnings.
- Focused Academy unit tests: **11/11 passed** (course catalogue and saved-course storage).

## Current screenshots

- Desktop home and ruby/sapphire hero controls: `screenshots/official-brand-home-desktop-1440.png`
- Mobile home and header: `screenshots/official-brand-home-mobile-390.png`
- Mobile menu: `screenshots/official-brand-mobile-menu-390.png`
- Academy desktop/mobile: `screenshots/official-brand-academy-desktop-1440.png`, `screenshots/official-brand-academy-mobile-390.png`
- Courses desktop/mobile: `screenshots/official-brand-courses-desktop-1440.png`, `screenshots/official-brand-courses-mobile-390.png`

The new public-logo component and palette stylesheet are imported by public pages only. The shared default UI exports used by Master OS were restored unchanged; no Master OS files or behavior are part of this identity update.
