# HeritageLens 2.0 — Test Report

**Latest Verification Date:** 2026-12-13  
**Test Runner:** Playwright Core ([tests/e2e-verify.js](tests/e2e-verify.js)) driving Google Chrome Headless (SwiftShader WebGL enabled) + Scrolltide Checkpoint Suite + Worker Mock-D1 Harness  
**Server:** Local Node.js static HTTP server serving project root (`http://127.0.0.1:<ephemeral-port>`)  
**E2E Suite Result:** **30 / 30 Public-First Workflows Passed** | **Console Errors:** 0 | **Page Errors:** 0 | **Gallery Broken Images:** 0

---

## 1. Responsive Viewport Matrix

| Viewport | Dimensions | Target Pages Checked | Horizontal Overflow | Result |
|---|---|---|---|---|
| Desktop | 1920 × 1080 | All 15 pages | None | PASS |
| Desktop Stages | 1440 × 900 | `index.html` (Dark, Light, Reduced Motion across 11 stops) | `false` | PASS |
| Laptop | 1366 × 768 | `index.html` | `false` | PASS |
| Tablet | 768 × 1024 | `dynasties.html` | `false` | PASS |
| Mobile | 390 × 844 | `index.html` (7 stops) + mobile navbar drawer | `false` | PASS |

---

## 2. E2E 30-Workflow Verification Results (`tests/e2e-verify.js`)

| # | Workflow | Observed Result | Status |
|---|---|---|---|
| 0 | Public guest landing on homepage without auth redirect | Stayed on `index.html`; `#stHeroStage` rendered; discreet navbar profile icon &amp; footer link present; zero navbar `Sign In` clutter | PASS |
| 1 | Open homepage and navigate to gallery as guest | `Stats artifacts=35`; navigated to `gallery.html`; `Gallery broken images: 0` | PASS |
| 2 | Search for an artifact (`Hampi`) | `Showing 5 of 35 documented exhibits` | PASS |
| 3 | Apply multiple artifact filters simultaneously | Dynasty=`Hoysala Empire` + Material=`Chloritic Schist` → `Showing 4 of 35 documented exhibits` | PASS |
| 4 | Open artifact spotlight modal | Opened `Indus Valley "Pashupati" Steatite Seal Impression` | PASS |
| 5 | Zoom artifact image in modal | `Zoom=135%` after zoom-in click | PASS |
| 6 | Play and stop audio guide in modal | `speechSynthesis=true`; playback triggered and stopped cleanly | PASS |
| 7 | Bookmark artifact &amp; persist across refresh | Guest bookmark `1 Saved` persisted on `collection.html` after reload | PASS |
| 8 | Navigate through historical timeline | `Era 2 of 12` after Next click | PASS |
| 9 | Explore a dynasty and associated artifacts | Selected `Hoysala Empire` tab and verified detail panel | PASS |
| 10 | Enter 3D Virtual Museum | WebGL Three.js rendered on `virtual-museum.html` | PASS |
| 11 | Move through exhibition rooms | Room changed to `Vijayanagara Empire`; WASD movement active | PASS |
| 12 | Interact with an exhibit in 3D museum | Exhibit info drawer opened (`Drawer visible=true`) | PASS |
| 13 | Select valid museum visit date | Valid open date selected; past dates &amp; Mondays blocked | PASS |
| 14 | Select available time slot | `9:00 AM – 10:30 AM (40 seats left)` selected | PASS |
| 15 | Choose ticket quantities | 2 Adults + 1 Student selected (`Total=₹250`) | PASS |
| 16 | Verify automatic price calculation | `Expected ₹250, got ₹250` | PASS |
| 17 | Reject invalid visitor information | Validation alert shown for invalid name/email/phone | PASS |
| 18 | Generate booking confirmation | Guest booking `HL-...` created without authentication | PASS |
| 19 | Generate and display QR ticket | QR code rendered (`QR elements=2`) | PASS |
| 20 | Reopen booking in My Tickets after refresh | Booking persisted in LocalStorage after reload on `my-tickets.html` | PASS |
| 21 | Cancel booking and verify restored capacity | Status updated to `Cancelled`; slot restored to `40 seats left` | PASS |
| 22 | Complete heritage quiz | Completed 5-question randomized quiz (`4 / 5 (80%)`) | PASS |
| 23 | Verify accurate quiz scoring | `Expected 4/5 (80%), got 4 / 5 (80%)` | PASS |
| 24 | Test theme switching and persistence | Switched to `light`, reloaded page, persisted `Theme=light` | PASS |
| 25 | Verify mobile navigation &amp; 4 responsive viewports | Mobile toggler expanded `#hlMainNav`; zero overflow at 1366×768, 768×1024, 390×844 | PASS |
| 26 | Test 2D virtual exhibition fallback &amp; audio transcripts | 2D fallback rendered (`2D fallback=true`); Audio Guide transcript (`368` chars) | PASS |
| 27 | All public pages load without login &amp; auth stays optional | All 13 public pages stayed accessible; `login.html` &amp; `register.html` include guest escape links | PASS |
| 28 | Worker CORS localhost support &amp; protected endpoint security | `GET /api/health` returned `200` echoing `http://127.0.0.1` ACAO; `GET /api/auth/me` returned `401` unauthenticated | PASS |
| 29 | Public browsing works when backend is unavailable | Aborted `**/api/**` requests across `index.html`, `gallery.html`, and `booking.html` with `offlinePageErrors=0` | PASS |

---

## 3. Cinematic Checkpoint &amp; Worker Verification

- **Incognito Homepage Checkpoints (`Desktop Dark 1440×900`, `Mobile Dark 390×844`, `Desktop Light 1440×900`, `Reduced Motion 1440×900`):**
  - Preloader dismissed (`preloaderDone: true`), `11` Google Fonts loaded, `0` broken images, `0` console/page/HTTP errors, `0` horizontal overflow culprits, `0` stuck invisible `[data-reveal]` elements, and all consecutive stops visually distinct.
  - Telemetry confirmed active WebGL2 `Mist` (`385×254` desktop / `184×234` mobile), 120-frame canvas (`1440×900` / `390×844`), particle dust canvas (`1440×900` / `390×844`), and fitted SVG `HERITAGE LENS` wordmark (`798×317.67` desktop).
- **Worker Guest Booking Mock-D1 Verification (`worker/src/index.js`):**
  - Confirmed `http://[::1]:5173` CORS allowance, untrusted origin rejection back to `https://heritagelens.pages.dev`, `401` on unauthenticated `GET /api/bookings/mine`, server-side price recalculation ignoring tampered client amounts on `POST /api/bookings`, `401`/`404` rejection on missing/wrong `X-Booking-Token`, and successful owner lookup &amp; cancellation.

---

## 4. Key Issues Resolved During Upgrade &amp; Verification

1. **Public-First Access &amp; Auth Removal:** Removed `<head>` redirect in `index.html` and `enforceAuthGate()` in `js/auth.js`; replaced prominent header Sign-In CTA with a discreet circular profile icon dropdown and footer optional account link.
2. **Hero Stage &amp; Reel Layout Fixes:** Eliminated hero exit dead zone so layers transition seamlessly into `#museum-overview`; placed `.st-reel__track` inside an isolated overflow viewport to eliminate text collision with `.st-reel__intro`; resolved mobile HUD coordinate overlap and `[data-reveal]` sweep timing.
3. **3D Virtual Museum Repairs (`js/museum3d.js`):** Fixed transparent showcase depth sorting (`depthWrite: false`), preserved artifact texture aspect ratios, added `ResizeObserver`/fullscreen listeners, guarded modal/input keystrokes, added rotunda/pedestal collision resolution, and paused rendering when hidden or in 2D fallback mode.
4. **Booking API Resilience (`js/auth.js`, `js/booking.js`):** Checked `capabilities.includes('guest-bookings')` on `GET /api/health` prior to invoking `/api/bookings` so un-migrated/undeployed Worker endpoints never trigger `404` console errors during local guest booking.

---

## 5. Captured Verification Screenshots (`screenshots/`)

- `01-home-desktop.png` (1920×1080)
- `02-gallery-desktop.png` (1920×1080)
- `03-spotlight-modal.png` (1920×1080)
- `04-virtual-museum-3d.png` (1920×1080)
- `05-timeline-desktop.png` (1920×1080)
- `06-booking-qr-ticket.png` (1920×1080)
- `07-quiz-desktop.png` (1920×1080)
- `08-home-mobile-390x844.png` (390×844)
- `09-home-light-mode.png` (1920×1080)
- `10-dynasties-tablet-768x1024.png` (768×1024)
