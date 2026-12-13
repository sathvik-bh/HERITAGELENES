<p align="center">
  <img src="assets/icons/heritagelens-logo.svg" alt="HeritageLens Logo" width="96" height="96">
</p>

<h1 align="center">HeritageLens 2.0 — Experience History Beyond Time</h1>

<p align="center">
  <strong>Discover the Past. Experience the Heritage.</strong><br>
  <em>Regional Digital Heritage Museum celebrating Karnataka and Indian Cultural Heritage</em>
</p>

<p align="center">
  <a href="https://heritagelens.pages.dev"><img src="https://img.shields.io/badge/Live%20Demo-Cloudflare%20Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Live Demo on Cloudflare Pages"></a>
  <a href="https://heritagelens-api.heritagelens-bh.workers.dev/api/health"><img src="https://img.shields.io/badge/API-Cloudflare%20Workers%20%2B%20D1-C9A227?style=for-the-badge&logo=cloudflareworkers&logoColor=white" alt="Cloudflare Workers + D1 API"></a>
  <img src="https://img.shields.io/badge/Tests-30%2F30%20Passed-2EA043?style=for-the-badge" alt="30/30 Playwright Tests Passed">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="MIT License"></a>
</p>

<p align="center">
  <a href="https://heritagelens.pages.dev/index.html"><strong>Cinematic Homepage</strong></a> &bull;
  <a href="https://heritagelens.pages.dev/gallery.html"><strong>Artifact Gallery</strong></a> &bull;
  <a href="https://heritagelens.pages.dev/virtual-museum.html"><strong>3D Virtual Museum</strong></a> &bull;
  <a href="https://heritagelens.pages.dev/booking.html"><strong>Book Guest Tickets</strong></a> &bull;
  <a href="https://heritagelens.pages.dev/login.html"><strong>Optional Account</strong></a>
</p>

---

## Live Deployment

| Service | Platform | Live Endpoint |
|---|---|---|
| **Web Application (15 Pages)** | Cloudflare Pages | https://heritagelens.pages.dev |
| **Guest Booking, Auth &amp; Email API** | Cloudflare Workers + D1 | https://heritagelens-api.heritagelens-bh.workers.dev/api/health |
| **Source Repository** | GitHub | https://github.com/sathvik-bh/HERITAGELENES |

> **Public-First Entry Flow:** All visitors open directly onto the **HeritageLens 2.0** cinematic homepage with zero mandatory login or registration redirects. Every exhibition, 3D gallery, bookmark, quiz, and guest ticket booking flow works immediately for unauthenticated guests, while D1 visitor accounts (`login.html` / `register.html`) remain discreet and completely optional via the navbar profile menu or footer.

---

## Problem Statement &amp; Solution

**Problem:** Regional archaeological museums experience low youth engagement and rely on static printed brochures with minimal context. Visitors struggle to inspect architectural heritage in depth, trace overlapping dynasties across eras, listen to guided audio, or reserve timed entry passes online.

**Solution:** **HeritageLens 2.0** pairs a vanilla zero-bundler cinematic frontend (**HTML5, CSS3, ES6+ JavaScript, Bootstrap 5, Lenis, WebGL2 Shaders, Three.js, Lucide Icons, Web Speech API, QRCode.js**) with **Cloudflare Pages, Workers, D1 SQLite, and Email Service**—offering immediate public access to a 6-layer parallax Vijayanagara hero, 120-frame architectural flythrough, 5-hall 3D Virtual Museum, 35 verified artifact exhibits, multi-filter discovery, audio narration, guest/account QR ticketing, and a 56-question Heritage Quiz.

---

## Interactive Feature Explorer

<details open>
<summary><strong>1. Cinematic Scroll-Driven Homepage &amp; Visual Storytelling (<code>index.html</code>)</strong></summary>

- **Curtain Preloader &amp; 6-Layer Hampi Parallax Hero:** Dedicated desktop (`1600×900`) and mobile (`900×1600`) artistic twilight temple reconstructions frame the headline (`Cinzel` + `Cormorant Garamond`) with floating golden dust particles (`Canvas 2D`) and a seamless apron transition into the museum overview.
- **Sideways Curated Artifact Reel:** Scroll-driven horizontal exhibition track across 6 keystone artifacts with proximity scaling, bookmark buttons, and Spotlight modal triggers.
- **Scroll-Drawn Historical Chronicle:** Multi-leg SVG path inked by scroll progress with an astrolabe rider spanning Indus Valley (`c. 3300 BCE`) to Wodeyar Mysuru (`1947 CE`).
- **120-Frame Sanctuary Showcase:** Speed-remapped (`Fritsch–Carlson`), focal-tracked canvas sequence (`1280×720` desktop / `540×960` mobile) with sliding exhibition dossiers and chapter rail.
- **WebGL2 Mist &amp; Epigraphic Inspector:** Offscreen-pausing raw WebGL2 atmospheric shader paired with a dual-mask SVG `HERITAGE LENS` glyph inspector, magnetic CTA, and live `Asia/Kolkata` museum schedule.
- **Single-`rAF` Engine &amp; Reduced Motion:** Driven by Lenis (`1.3.11`) + IntersectionObserver reveals, full Dark Obsidian / Warm Ivory Light theme switching, and `prefers-reduced-motion` support.

</details>

<details>
<summary><strong>2. Public Guest Access, Optional D1 Accounts &amp; Worker API (<code>worker/src/index.js</code>)</strong></summary>

- **Zero Auth Barriers:** All 13 museum pages load without authentication tokens; guest bookmarks, quiz history, and theme preferences persist locally in `LocalStorage`, and public browsing continues normally even if the API is unreachable or offline.
- **Optional Accounts (`register.html` &amp; `login.html`):** Accessible discreetly from the navbar profile menu and footer link. Secured with salted `PBKDF2` (100,000 iterations, SHA-256), constant-time verification, and hashed Bearer session tokens stored in **Cloudflare D1 (`heritagelens-db`)**.
- **Email Transport:** Supports native **Cloudflare Email Service (`send_email` binding)**, **Google Apps Script Gmail Relay (`GMAIL_WEBHOOK_URL`)**, and **Brevo (`BREVO_API_KEY`)** when configured.

</details>

<details>
<summary><strong>3. Guest Ticket Booking, Ownership Security &amp; My Tickets (<code>booking.html</code>, <code>my-tickets.html</code>)</strong></summary>

- **6-Step Guest Booking Engine:** Date validation (blocks past dates &amp; Monday closures), timed slots with live capacity checks, authoritative category pricing (`₹100` Adult / `₹50` Student / `₹30` Child / `₹60` Senior), printable antique-gold QR passes, and optional email dispatch.
- **Backend Guest Support &amp; Privacy:** `worker/src/index.js` implements D1 `guest_bookings` (`POST /api/bookings`, protected `GET /api/bookings/mine`, and ownership-verified `POST /api/bookings/lookup` &amp; `POST /api/bookings/cancel` requiring either an authenticated session owner or a cryptographic SHA-256-verified `X-Booking-Token`). When the remote Worker does not yet advertise `'guest-bookings'`, `js/auth.js` transparently handles booking locally without error spam.
- **My Tickets (`my-tickets.html`):** Filter passes (*Upcoming / Previous / Cancelled*), search by Booking ID, open QR modal, print receipt, and cancel eligible passes to restore capacity.

</details>

<details>
<summary><strong>4. Interactive 3D Virtual Museum &amp; 2D Fallback (<code>virtual-museum.html</code>)</strong></summary>

- **Repaired Three.js 5-Hall Environment:** Entrance Lobby with rotating 3D golden Pillar Capital + 5 themed halls (*Ancient Indian History, Karnataka Heritage, Hoysala Art &amp; Architecture, Vijayanagara Empire, Coins &amp; Inscriptions*) displaying all **35 exhibits** with preserved photo aspect ratios, transparent showcase depth ordering, pedestal collision bounds, `ResizeObserver` / fullscreen resize syncing, and input/modal keyboard guards.
- **Navigation &amp; Accessibility:** WASD / Arrow keys, mouse drag look, touch D-pad, live 2D minimap, quick-jump room selector, Guided Tour mode, Eco toggle, 3D modal reconstruction viewer, and automatic/manual 2D fallback.

</details>

<details>
<summary><strong>5. Artifact Gallery, Global Search, Timeline, Dynasties &amp; Heritage Quiz</strong></summary>

- **35 Verified Exhibits (`gallery.html`):** Clearly distinguishes movable physical museum artifacts from in-situ rock-cut sculptures, architectural landmarks, and artistic reconstructions (`ASSET_CREDITS.md`).
- **Discovery Tools:** Simultaneous filters (Dynasty, Category, Material, Century, Region), `Ctrl+K` Global Search, zoomable Spotlight Modal, Web Speech API Audio Guide with full transcripts, Historical Timeline (`12` eras), Dynasty Dossiers (`8` dynasties), Exhibitions (`7` galleries), and a `56`-question Heritage Quiz with `6` achievement badges.

</details>

---

## System Architecture &amp; Public-First Flow

```mermaid
flowchart TD
    Visitor["Visitor Browser (Guest or Signed-In)"] --> Pages["Cloudflare Pages: 15 Static HTML Pages"]
    Pages --> Public["13 Public Museum Pages Load Immediately"]
    Pages -. "Optional Profile Menu / Footer" .-> Auth["login.html / register.html"]
    Pages --> Local["LocalStorage: Bookmarks, Local Passes, Quiz, Theme"]
    Public -- "Guest Booking / Optional Auth" --> Worker["Cloudflare Worker: heritagelens-api"]
    Auth --> Worker
    Worker --> D1[("Cloudflare D1: users, sessions, guest_bookings, email_logs")]
    Worker --> Email["Email Transport: CF Email Service / Gmail Webhook / Brevo"]
```

---

## Actual Application Screenshots

| Homepage (1920×1080) | Artifact Gallery |
|---|---|
| ![Homepage](screenshots/01-home-desktop.png) | ![Gallery](screenshots/02-gallery-desktop.png) |

| Spotlight Modal | 3D Virtual Museum |
|---|---|
| ![Spotlight Modal](screenshots/03-spotlight-modal.png) | ![3D Museum](screenshots/04-virtual-museum-3d.png) |

| Historical Timeline | Digital QR Ticket Pass |
|---|---|
| ![Timeline](screenshots/05-timeline-desktop.png) | ![QR Ticket](screenshots/06-booking-qr-ticket.png) |

| Heritage Quiz | Mobile View (390×844) |
|---|---|
| ![Quiz](screenshots/07-quiz-desktop.png) | ![Mobile](screenshots/08-home-mobile-390x844.png) |

---

## Project Structure

<details>
<summary><strong>Click to expand complete folder layout</strong></summary>

```text
HeritageLens/
├── index.html, gallery.html, virtual-museum.html, timeline.html, exhibitions.html,
│   dynasties.html, audio-guide.html, booking.html, my-tickets.html, collection.html,
│   quiz.html, visitor-info.html, about.html, login.html, register.html
├── assets/
│   ├── icons/heritagelens-logo.svg
│   ├── images/ (35 artifact photos + 2 hero backgrounds from Wikimedia Commons)
│   ├── layers/ ({d,m}/{sky,horizon,monument,sunbeam,arch,ground}.webp)
│   ├── film/ ({d,m}/f001.webp..f120.webp)
│   └── reel/ (art-{01,02,07,08,10,12}.webp)
├── css/ (variables, global, components, animations, scrolltide-home, gallery,
│         museum, timeline, booking, responsive)
├── js/ (app, auth, navigation, storage, search, artifact-viewer, home-stages,
│        scroll-math, scroll-engine, scroll-reveals, scroll-film, mist-shader,
│        wordmark-inspector, gallery, museum3d, museum-controls, timeline,
│        exhibitions, dynasties, audio-guide, booking, tickets, collection,
│        quiz, achievements)
├── data/ (artifacts.js, dynasties.js, timeline.js, exhibitions.js, questions.js, museum-config.js)
├── worker/
│   ├── wrangler.jsonc
│   └── src/index.js
├── tests/e2e-verify.js, tests/last-run.json
├── screenshots/
└── README.md, PROJECT_PLAN.md, TEST_REPORT.md, ASSET_CREDITS.md, HISTORICAL_SOURCES.md, LICENSE
```

</details>

---

## Testing &amp; Verification

Automated Playwright end-to-end verification ([tests/e2e-verify.js](tests/e2e-verify.js)) verified **30 / 30 public-first &amp; museum workflows** (guest landing without login redirects, discreet profile navigation, guest bookmarking, 3D Virtual Museum WebGL + 2D fallback, multi-filter gallery, guest QR ticket booking &amp; capacity restoration, quiz scoring, theme persistence, responsive viewports across `1920×1080`, `1366×768`, `768×1024`, and `390×844`, Worker CORS + `401` endpoint protection, and offline resilience when `/api/**` is unavailable) with **0 console errors**, **0 page errors**, and **0 broken images**.

Separate checkpoint visual verification (`Desktop Dark 1440×900`, `Mobile Dark 390×844`, `Desktop Light 1440×900`, and `prefers-reduced-motion: reduce`) verified animated frame progression, hero/reel/timeline/film/WebGL2 stages, zero horizontal overflow, and zero hidden `[data-reveal]` elements. Worker guest booking &amp; ownership token checks were also verified against `worker/src/index.js` using an in-memory D1 mock harness.

See [TEST_REPORT.md](TEST_REPORT.md), [HISTORICAL_SOURCES.md](HISTORICAL_SOURCES.md), and [ASSET_CREDITS.md](ASSET_CREDITS.md) for details.

---

## Local Setup &amp; Deployment Notes

<details>
<summary><strong>Local Execution, Worker Deployment &amp; Pages Hosting Guide</strong></summary>

### Run Frontend Locally
Serve the repository root with any static HTTP server (required for ES scripts and CORS origins — avoid `file://` URLs):
```bash
npx serve .
```
Append `?api=local` to target a local `wrangler dev` Worker at `http://127.0.0.1:8787`, or `?api=remote` to switch back to the hosted Worker.

### Cloudflare Worker Deployment &amp; D1 Notes
- **Frontend (`Cloudflare Pages`):** Deploys directly as static assets (`396` total files, all below the `25 MiB` per-file limit). Safe to deploy independently; the client checks `/api/health` capabilities before calling new `/api/bookings` routes.
- **Backend (`worker/`):** Updating the remote `heritagelens-api` Worker with the new D1 guest booking endpoints (`/api/bookings*`) and updated CORS allowlist (`http://[::1]`, `https://localhost`, `X-Booking-Token`) requires running `npx wrangler deploy` inside `worker/`.
- **D1 Schema:** No manual migration blocks Worker deployment because `ensureBookingsTable(env)` creates `guest_bookings` idempotently on first booking request.

### Deploy to Cloudflare Pages
```bash
npx wrangler pages deploy . --project-name=heritagelens
```

</details>

---

## Author &amp; License

**Sathvik B H** &bull; [MIT License](LICENSE)
