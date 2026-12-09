<p align="center">
  <img src="assets/icons/heritagelens-logo.svg" alt="HeritageLens Logo" width="96" height="96">
</p>

<h1 align="center">HeritageLens — Experience History Beyond Time</h1>

<p align="center">
  <strong>Discover the Past. Experience the Heritage.</strong><br>
  <em>Regional Museum &amp; Cultural Artifact Virtual Guide celebrating Karnataka and Indian Cultural Heritage</em>
</p>

<p align="center">
  <a href="https://heritagelens.pages.dev"><img src="https://img.shields.io/badge/Live%20Demo-Cloudflare%20Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Live Demo on Cloudflare Pages"></a>
  <a href="https://heritagelens-api.heritagelens-bh.workers.dev/api/health"><img src="https://img.shields.io/badge/API-Cloudflare%20Workers%20%2B%20D1-C9A227?style=for-the-badge&logo=cloudflareworkers&logoColor=white" alt="Cloudflare Workers + D1 API"></a>
  <img src="https://img.shields.io/badge/Tests-27%2F27%20Passed-2EA043?style=for-the-badge" alt="27/27 Playwright Tests Passed">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="MIT License"></a>
</p>

<p align="center">
  <a href="https://heritagelens.pages.dev/register.html"><strong>Create Account</strong></a> &bull;
  <a href="https://heritagelens.pages.dev/login.html"><strong>Sign In</strong></a> &bull;
  <a href="https://heritagelens.pages.dev/gallery.html"><strong>Artifact Gallery</strong></a> &bull;
  <a href="https://heritagelens.pages.dev/virtual-museum.html"><strong>3D Virtual Museum</strong></a> &bull;
  <a href="https://heritagelens.pages.dev/booking.html"><strong>Book Tickets</strong></a>
</p>

---

## Live Deployment

| Service | Platform | Live Endpoint |
|---|---|---|
| **Web Application (15 Pages)** | Cloudflare Pages | https://heritagelens.pages.dev |
| **Auth &amp; Email API** | Cloudflare Workers + D1 | https://heritagelens-api.heritagelens-bh.workers.dev/api/health |
| **Source Repository** | GitHub | https://github.com/sathvik-bh/HERITAGELENES |

> **First-Time Entry Flow:** Unauthenticated visitors opening `https://heritagelens.pages.dev/` are routed to `register.html` first to create an account (stored in Cloudflare D1 with salted `PBKDF2` hashing) or sign in via `login.html` before entering the main museum galleries.

---

## Problem Statement &amp; Solution

**Problem:** Regional archaeological museums experience low youth engagement and rely on static printed brochures with minimal context. Visitors struggle to explore high-resolution artifact details, trace overlapping dynasties across eras, listen to guided audio, or reserve timed entry passes online.

**Solution:** **HeritageLens** combines a luxury museum-inspired frontend (**HTML5, CSS3, Vanilla ES6+ JS, Bootstrap 5, Three.js, GSAP, Lucide Icons, Web Speech API, QRCode.js**) with **Cloudflare Pages, Workers, D1 SQLite, and Email Service**—delivering an interactive 3D Virtual Museum, 35 verified artifact exhibits, multi-filter discovery, audio narration, simulated QR ticketing, and a 56-question Heritage Quiz.

---

## Interactive Feature Explorer

<details open>
<summary><strong>1. Visitor Authentication &amp; Transactional Email (Cloudflare Workers + D1 + Email Service)</strong></summary>

- **Register-First Entry (`register.html` &amp; `login.html`):** Enforces visitor sign-up/sign-in before opening the main museum galleries.
- **Security:** `PBKDF2` (100,000 iterations, SHA-256) with 16-byte random salt (`crypto.getRandomValues`), constant-time hash comparison, and SHA-256 hashed Bearer session tokens persisted in **Cloudflare D1 (`heritagelens-db`)**.
- **Email Delivery (`worker/src/index.js`):** Supports native **Cloudflare Email Service (`send_email` binding)**, **Google Apps Script Gmail Relay (`GMAIL_WEBHOOK_URL`)**, and **Brevo (`BREVO_API_KEY`)** for 6-digit OTP verification, welcome messages, and ticket pass confirmations.

</details>

<details>
<summary><strong>2. Interactive 3D Virtual Museum &amp; 2D Fallback (<code>virtual-museum.html</code>)</strong></summary>

- **Three.js 5-Hall Environment:** Entrance Lobby with rotating 3D golden Pillar Capital centerpiece + 5 themed halls (*Ancient Indian History, Karnataka Heritage, Hoysala Art &amp; Architecture, Vijayanagara Empire, Coins &amp; Inscriptions*) housing all **35 exhibits**.
- **Navigation:** WASD / Arrow keys, mouse drag look, touch D-pad, live 2D minimap, quick-jump room selector, Guided Tour mode, and Eco performance toggle.
- **3D Object Reconstruction Modal:** Inspect simplified procedural 3D models with 360° orbit, zoom, auto-rotate, lighting slider, and fullscreen.
- **Accessible 2D Fallback:** Automatically activates when WebGL is unavailable or toggled manually.

</details>

<details>
<summary><strong>3. Artifact Gallery, Global Search &amp; Spotlight Viewer (<code>gallery.html</code>)</strong></summary>

- **35 Verified Exhibits:** Clearly distinguishes movable physical museum artifacts from in-situ rock-cut sculptures and architectural landmarks, spotlighting Karnataka's heritage (Maski &amp; Brahmagiri Ashokan Edicts, Halmidi Kannada Inscription, Badami, Aihole, Pattadakal, Shravanabelagola, Belur, Halebidu, Somanathapura, Hampi, and Mysuru).
- **Simultaneous Filters:** Real-time search + Dynasty, Category, Material, Century, and Region filters + period/alphabetical sorting + Grid/List layouts.
- **Spotlight Modal:** Zoomable high-res Wikimedia Commons photography, fullscreen mode, Web Speech audio transcript, LocalStorage bookmarking, related exhibits, and historical citations.
- **Global Search (`Ctrl+K`):** Searches across Artifacts, Dynasties, Timeline events, Exhibitions, and Audio Guides with keyboard navigation.

</details>

<details>
<summary><strong>4. Historical Timeline, Dynasties, Exhibitions &amp; Audio Guide</strong></summary>

- **Historical Timeline (`timeline.html`):** 12 eras (3300 BCE–Present) with horizontal desktop / vertical mobile track, overlapping-dynasty context notes, and linked artifact modals.
- **Dynasties (`dynasties.html`):** Detailed dossiers for Maurya, Gupta, Chalukya, Rashtrakuta, Chola, Hoysala, Vijayanagara, and Wodeyar dynasties.
- **Exhibitions (`exhibitions.html`):** Bootstrap carousel and 7 curated digital exhibitions with direct links into 3D museum halls.
- **Audio Guide (`audio-guide.html`):** Browser Web Speech API narration with Play, Pause, Resume, Stop, speed, volume, voice selector, and full accessible transcripts.

</details>

<details>
<summary><strong>5. Simulated QR Ticket Booking, My Tickets, Collection &amp; Heritage Quiz</strong></summary>

- **6-Step Ticket Booking (`booking.html`):** Date picker (blocks past dates &amp; simulated Monday closures), timed slots with live LocalStorage capacity, category pricing (`₹100` Adult / `₹50` Student / `₹30` Child / `₹60` Senior), Indian mobile &amp; email validation, printable antique-gold digital pass with QR code, and automatic ticket email dispatch.
- **My Tickets (`my-tickets.html`):** Filterable passes (*Upcoming / Previous / Cancelled*), Booking ID search, QR modal, print receipt, and eligible cancellation restoring slot capacity.
- **My Collection (`collection.html`):** Saved bookmarks, recently viewed shelf, and recommendations persisted in LocalStorage.
- **Heritage Quiz (`quiz.html`):** 56 historically verified MCQs across 8 categories, countdown timer, explanations, high score history, and 6 activity-based achievement badges.

</details>

---

## System Architecture &amp; User Flow

```mermaid
flowchart TD
    Visitor["Visitor Browser"] --> Gate{"Authenticated?"}
    Gate -- "No" --> Reg["register.html / login.html"]
    Gate -- "Yes" --> Pages["Cloudflare Pages: 15 Static Pages"]
    Reg --> Worker["Cloudflare Worker: heritagelens-api"]
    Pages --> Worker
    Pages --> Local["LocalStorage: Bookmarks, Tickets, Quiz, Theme"]
    Worker --> D1[("Cloudflare D1: users, sessions, email_logs")]
    Worker --> Email["Email Transport: CF Email Service / Gmail Webhook / Brevo"]
```

```mermaid
flowchart LR
    A["Open Site (/)"] --> B["Register / Sign In"]
    B --> C["Cinematic Homepage"]
    C --> D["Gallery + Spotlight + Ctrl+K Search"]
    C --> E["3D Virtual Museum (5 Halls)"]
    C --> F["Timeline, Dynasties & Audio Guide"]
    C --> G["6-Step QR Ticket Booking + Email"]
    C --> H["56-Question Quiz & Badges"]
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
├── index.html, register.html, login.html, gallery.html, virtual-museum.html,
│   timeline.html, exhibitions.html, dynasties.html, audio-guide.html,
│   booking.html, my-tickets.html, collection.html, quiz.html,
│   visitor-info.html, about.html
├── assets/
│   ├── icons/heritagelens-logo.svg
│   └── images/ (35 artifact photos + 2 hero backgrounds from Wikimedia Commons)
├── css/ (variables, global, components, animations, gallery, museum, timeline, booking, responsive)
├── js/ (app, auth, navigation, storage, search, artifact-viewer, gallery, museum3d,
│        museum-controls, timeline, exhibitions, dynasties, audio-guide, booking,
│        tickets, collection, quiz, achievements)
├── data/ (artifacts.js, dynasties.js, timeline.js, exhibitions.js, questions.js, museum-config.js)
├── worker/
│   ├── wrangler.jsonc
│   └── src/index.js
├── tests/e2e-verify.js
├── screenshots/
└── README.md, PROJECT_PLAN.md, TEST_REPORT.md, ASSET_CREDITS.md, HISTORICAL_SOURCES.md, LICENSE
```

</details>

---

## Testing &amp; Verification

Automated Playwright end-to-end verification ([tests/e2e-verify.js](tests/e2e-verify.js)) verified **27 / 27 workflows** (including unauthenticated Register-first redirect, 3D Virtual Museum WebGL + 2D fallback, multi-filter gallery, QR ticket booking &amp; cancellation capacity restoration, quiz scoring, theme persistence, and responsive layouts across `1920×1080`, `1366×768`, `768×1024`, and `390×844`) with **0 console errors**, **0 page errors**, and **0 broken gallery images**.

See [TEST_REPORT.md](TEST_REPORT.md), [HISTORICAL_SOURCES.md](HISTORICAL_SOURCES.md), and [ASSET_CREDITS.md](ASSET_CREDITS.md) for full details.

---

## Local Setup &amp; Deployment

<details>
<summary><strong>Local Execution, Email Setup &amp; Hosting Guide</strong></summary>

### Run Locally
```bash
npx serve .
```
Or open `index.html` / `register.html` with VS Code Live Server.

### Enable Real Email Sending on `heritagelens-api`
- **Option 1 (Free Gmail Relay — no custom domain required):** Deploy a Google Apps Script web app from your Gmail calling `MailApp.sendEmail(...)` and save its URL as secret `GMAIL_WEBHOOK_URL` on `heritagelens-api`.
- **Option 2 (Cloudflare Email Service):** Add a custom domain to Cloudflare DNS, enable Email Service (**Compute &amp; AI → Email Service**), set `SENDER_EMAIL` in `worker/wrangler.jsonc`, and redeploy the Worker.

### Deploy to Cloudflare Pages
```bash
npx wrangler pages deploy . --project-name=heritagelens
```

</details>

---

## Author &amp; License

**Sathvik B H** &bull; [MIT License](LICENSE)
