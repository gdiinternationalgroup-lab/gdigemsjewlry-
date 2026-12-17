# Visual QA evidence

Rendered-site review captured from the local public-only Academy preview (`http://127.0.0.1:3210`) on 2026-12-17. No production deployment was performed.

## Coverage

- 24 public routes checked at 1440, 1280, 768, 390, and 375 CSS pixels (120 route/viewport checks).
- Every route returned HTTP 200; no horizontal overflow, browser page errors, or failed image requests were observed.
- All 12 course-detail routes were opened and their desktop hero layouts captured individually.
- All 19 source WebP assets were visually inspected; rendered images on the homepage, catalogue, About page, and course pages loaded successfully.
- Screenshot capture: 23 PNGs. Next.js development tooling is hidden in evidence screenshots only.

## Screenshots

| File | View |
| --- | --- |
| `screenshots/01-home-desktop-1440.png` | Homepage, desktop 1440 |
| `screenshots/02-home-laptop-1280.png` | Homepage, laptop 1280 |
| `screenshots/03-home-tablet-768.png` | Homepage, tablet 768 |
| `screenshots/04-home-mobile-390.png` | Homepage, mobile 390 |
| `screenshots/05-home-mobile-375.png` | Homepage, mobile 375 |
| `screenshots/06-course-catalogue-desktop.png` | Full course catalogue, desktop |
| `screenshots/07-course-detail-desktop.png` | Gemmology Basic Level 1 detail, desktop |
| `screenshots/08-course-detail-mobile-375.png` | Gemmology Basic Level 1 detail, mobile 375 |
| `screenshots/09-about-desktop.png` | About page, desktop |
| `screenshots/10-mobile-navigation-390.png` | Open mobile navigation, 390 |
| `screenshots/11-saved-courses-desktop.png` | Saved courses filter with one saved course, desktop |
| `screenshots/course-*-desktop-hero.png` | Individual desktop hero captures for all 12 course details |

`audit.json` contains the per-route, per-viewport layout and image results, plus the individual course page hero checks.
