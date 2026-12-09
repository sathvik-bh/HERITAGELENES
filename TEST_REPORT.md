# HeritageLens — Test Report

**Test Date:** 2026-12-09
**Test Runner:** Playwright Core (`tests/e2e-verify.js`) driving Google Chrome Headless (SwiftShader WebGL enabled)
**Server:** Local Node.js static HTTP server serving project root (`http://127.0.0.1:<ephemeral-port>`)
**Final Post-Edit Result:** **27 / 27 Mandatory Workflows Passed** | **Console Errors:** 0 | **Page Errors:** 0 | **Gallery Broken Images:** 0

---

## 1. Responsive Viewport Matrix

| Viewport | Dimensions | Target Pages Checked | Horizontal Overflow | Result |
|---|---|---|---|---|
| Desktop | 1920 × 1080 | All 13 pages | None | PASS |
| Laptop | 1366 × 768 | `index.html` | `false` | PASS |
| Tablet | 768 × 1024 | `dynasties.html` | `false` | PASS |
| Mobile | 390 × 844 | `index.html` + mobile navbar drawer | `false` | PASS |

---

## 2. Mandatory 26-Workflow Verification Results

| # | Workflow | Observed Result | Status |
|---|---|---|---|
| 0 | Unauthenticated root visit redirects to Register first | Redirected `/` → `register.html` before opening main page | PASS |
| 1 | Open homepage and navigate to gallery | `Stats artifacts=35`; navigated to `gallery.html`; `Gallery broken images: 0` | PASS |
| 2 | Search for an artifact (`Hampi`) | `Showing 5 of 35 documented exhibits` | PASS |
| 3 | Apply multiple artifact filters simultaneously | Dynasty=`Hoysala Empire` + Material=`Chloritic Schist` → `Showing 4 of 35 documented exhibits` | PASS |
| 4 | Open an artifact modal | Opened `Indus Valley "Pashupati" Steatite Seal Impression` | PASS |
| 5 | Zoom the artifact image | `Zoom=135%` after zoom-in click | PASS |
| 6 | Play and stop an audio guide | `speechSynthesis=true`; playback triggered and stopped cleanly | PASS |
| 7 | Bookmark an artifact and refresh the page | `1 Saved` persisted on `collection.html` after reload | PASS |
| 8 | Navigate through the historical timeline | `Era 2 of 12` after Next click | PASS |
| 9 | Explore a dynasty and its associated artifacts | Selected `Hoysala Empire` tab and verified detail panel | PASS |
| 10 | Enter the virtual museum | WebGL Three.js scene rendered on `virtual-museum.html` | PASS |
| 11 | Move through exhibition rooms | Room changed to `Vijayanagara Empire`; WASD movement active | PASS |
| 12 | Interact with an exhibit | Exhibit info drawer opened (`Drawer visible=true`) | PASS |
| 13 | Select a valid museum visit date | Default valid open date `2026-12-09` selected; past dates & Mondays blocked | PASS |
| 14 | Select an available time slot | `9:00 AM – 10:30 AM (40 seats left)` selected | PASS |
| 15 | Choose ticket quantities | 2 Adults + 1 Student selected | PASS |
| 16 | Verify automatic price calculation | `Expected ₹250, got ₹250` | PASS |
| 17 | Reject invalid visitor information | Validation alert shown for invalid name/email/phone | PASS |
| 18 | Generate a booking confirmation | Unique `HL-20261209-XXXX` booking ID generated | PASS |
| 19 | Generate and display a QR ticket | QR code rendered (`QR elements=2`) | PASS |
| 20 | Reopen a booking after refreshing | Booking `Sathvik B H` persisted on `my-tickets.html` after reload | PASS |
| 21 | Cancel a booking and verify restored capacity | Status updated to `Cancelled`; slot restored to `40 seats left` | PASS |
| 22 | Complete a heritage quiz | Completed 5-question randomized quiz (`4 / 5 (80%)`) | PASS |
| 23 | Verify accurate quiz scoring | Expected `4 / 5 (80%)`, got `4 / 5 (80%)` | PASS |
| 24 | Test theme switching and persistence | Switched to `light`, reloaded page, persisted `Theme=light` | PASS |
| 25 | Verify mobile navigation | Mobile toggler expanded `#hlMainNav`; zero overflow at 1366×768, 768×1024, 390×844 | PASS |
| 26 | Test WebGL and audio compatibility fallbacks | 2D Virtual Exhibition fallback (`2D fallback=true`); Audio Guide transcript (`368` chars) | PASS |

---

## 3. Issues Detected & Fixed During Verification

1. **QR Code Bit-Length Overflow (`qrcodejs`)**: Initial JSON QR payload triggered `code length overflow (1356>1120)` at default `CorrectLevel.H`. Fixed by using a compact pipe-delimited demonstration payload (`HL|<bookingId>|<date>|<slotId>|<visitors>`) with `QRCode.CorrectLevel.M` in `js/booking.js` and `js/tickets.js`.
2. **Tablet & Mobile Horizontal Overflow**: Caught `scrollWidth > innerWidth` on initial 768×1024 and 390×844 checks. Fixed with `overflow-x: clip` on `html, body` in `css/global.css`.
3. **3D Museum Floor Exposure**: Tuned Three.js ambient/directional/point light intensities and sandstone tile color contrast in `js/museum3d.js` so floor tiles and pedestals remain crisp without overexposure.
4. **Spotlight Modal Z-Index & Opacity**: Set `.hl-modal { z-index: 1065 !important; --bs-modal-bg: var(--bg-surface); }` in `css/components.css` so modals render opaquely above the fixed navbar.

---

## 4. Captured Verification Screenshots

All screenshots stored in `screenshots/`:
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
