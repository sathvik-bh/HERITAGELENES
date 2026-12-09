<p align="center">
  <img src="assets/icons/heritagelens-logo.svg" alt="HeritageLens Logo" width="92" height="92">
</p>

<h1 align="center">HeritageLens — Regional Museum &amp; Cultural Artifact Virtual Guide</h1>

<p align="center">
  <strong>Discover the Past. Experience the Heritage.</strong><br>
  <em>An interactive, 100% client-side digital museum platform celebrating Karnataka and Indian cultural heritage.</em>
</p>

---

## 1. Project Overview

**HeritageLens** is a university web application development case study engineered to look and operate like a modern digital museum platform. Built exclusively with **HTML5, CSS3, Vanilla ES6+ JavaScript, Bootstrap 5, Three.js, GSAP + ScrollTrigger, Lucide Icons, Web Speech API, QRCode.js, and LocalStorage**, it requires zero backend infrastructure, zero databases, and zero paid APIs.

---

## 2. Problem Statement & Proposed Solution

### Problem Statement
A regional archaeological museum experiences low youth footfall and lacks interactive digital guides for visitors touring its physical galleries. Traditional printed brochures provide limited historical context, and visitors cannot easily inspect high-resolution artifact details, trace overlapping dynasties on an interactive timeline, or reserve timed entry slots online.

### Proposed Solution
HeritageLens bridges physical and digital museum experiences through:
- **Interactive Artifact Discovery:** 35 verified artifacts, inscriptions, coins, and architectural landmarks with multi-dimensional simultaneous filtering, zoomable spotlight modals, and clear classification between movable museum artifacts and in-situ monuments.
- **3D Virtual Museum (Three.js):** A 5-hall interactive walk-through gallery with WASD/Arrow/Mouse/Touch controls, minimap, guided tour, 3D educational object viewer, and an accessible 2D fallback.
- **Simulated Timed-Entry Ticket Booking:** A 6-step reservation flow with live LocalStorage slot capacity tracking, Indian phone/email validation, printable antique-gold digital tickets with QR codes, and cancellation capacity restoration.
- **Accessible Learning & Gamification:** Web Speech API audio narration with transcripts, an overlapping-dynasty timeline, 8 detailed dynasty dossiers, 7 curated digital exhibitions, a 56-question Heritage Quiz, and 6 activity-based achievement badges.

---

## 3. Project Objectives & Mandatory Case Study Requirements

- Demonstrate clean, modular HTML5, CSS3, Vanilla ES6+ JavaScript, and Bootstrap 5 architecture across 13 functional pages.
- Spotlight Karnataka’s heritage (Ashokan Rock Edicts at Maski & Brahmagiri, Halmidi Kannada Inscription, Badami–Aihole–Pattadakal Chalukya sites, Shravanabelagola, Belur–Halebidu–Somanathapura Hoysala ensembles, Hampi Vijayanagara monuments, and Mysuru Wodeyar arts).
- Persist user collections, viewing theme (Obsidian Dark / Warm Ivory Light), bookings, slot capacities, quiz scores, and badges in versioned `LocalStorage`.
- Maintain strict historical accuracy, verified Wikimedia Commons licensing, and transparent prototype disclaimers (no real payment collection or fabricated visitor metrics).

---

## 4. Key Features (13 Pages)

| Page | File | Core Capabilities |
|---|---|---|
| **Home** | `index.html` | Cinematic hero, data-driven statistics, featured artifacts, 8 dynasty cards, exhibitions, timeline preview |
| **Artifact Gallery** | `gallery.html` | 35 exhibits, simultaneous filters (Search, Dynasty, Category, Material, Century, Region), sort, Grid/List, Spotlight Modal + Zoom |
| **Virtual Museum** | `virtual-museum.html` | Three.js 5 halls, WASD/Arrows/Mouse/Touch, minimap, Guided Tour, Eco Mode, 3D Reconstruction Viewer, 2D Accessible Fallback |
| **Historical Timeline** | `timeline.html` | 12 historical periods (3300 BCE–Present), desktop horizontal / mobile vertical track, overlapping dynasty notes |
| **Dynasties** | `dynasties.html` | Deep-dive profiles for Maurya, Gupta, Chalukya, Rashtrakuta, Chola, Hoysala, Vijayanagara & Wodeyar |
| **Exhibitions** | `exhibitions.html` | Bootstrap carousel + 7 themed digital exhibitions with simulated dates and virtual hall links |
| **Audio Guide** | `audio-guide.html` | Web Speech API Play/Pause/Resume/Stop, speed/volume/voice controls, searchable catalog & transcripts |
| **Book Tickets** | `booking.html` | 6-step booking flow, closed-Monday validation, LocalStorage capacity, Indian phone validation, QR ticket & print |
| **My Tickets** | `my-tickets.html` | Filterable bookings (Upcoming/Previous/Cancelled), Booking ID search, QR pass modal, eligible cancellation |
| **My Collection** | `collection.html` | Saved bookmarks, recently viewed shelf, search/filter, recommendations |
| **Heritage Quiz** | `quiz.html` | 56 verified questions across 8 categories, difficulty/count config, timer, explanations, high score & 6 badges |
| **Visitor Info** | `visitor-info.html` | Simulated hours, demo tariffs, photography/etiquette rules, accessibility details, Bootstrap FAQ accordion |
| **About** | `about.html` | Case study summary, stack overview, credits & LocalStorage demonstration data reset modal |

---

## 5. System Architecture Diagram

```mermaid
flowchart TD
    UI["13 Static HTML5 Pages + Bootstrap 5 UI"] --> Nav["js/navigation.js (Header, Theme, Footer)"]
    UI --> Search["js/search.js (Ctrl+K Global Search)"]
    UI --> Spotlight["js/artifact-viewer.js (Modal, Zoom, Audio)"]
    UI --> Modules["Feature Controllers: gallery, museum3d, timeline, booking, tickets, quiz, audio-guide"]
    Modules --> Data["Verified Datasets: artifacts.js, dynasties.js, timeline.js, exhibitions.js, questions.js, museum-config.js"]
    Modules --> Storage["js/storage.js (Versioned LocalStorage State)"]
    Modules --> BrowserAPIs["Browser APIs: Three.js WebGL, Web Speech API, QRCode.js, GSAP"]
```

## 6. User Workflow Diagram

```mermaid
flowchart LR
    A["Homepage"] --> B["Explore Artifact Gallery / Global Search"]
    B --> C["Inspect Spotlight Modal + Zoom + Audio"]
    C --> D["Bookmark to My Collection"]
    A --> E["Enter 3D Virtual Museum (or 2D Fallback)"]
    E --> F["Walk 5 Halls & Inspect 3D Reconstructions"]
    A --> G["Book Timed Entry (6 Steps)"]
    G --> H["Generate Printable QR Pass"]
    H --> I["Manage / Cancel in My Tickets"]
    A --> J["Take 56-Question Heritage Quiz"]
    J --> K["Unlock Activity Badges"]
```

---

## 7. Folder Structure

```text
HeritageLens/
├── index.html, gallery.html, virtual-museum.html, timeline.html,
│   exhibitions.html, dynasties.html, audio-guide.html, booking.html,
│   my-tickets.html, collection.html, quiz.html, visitor-info.html, about.html
├── assets/
│   ├── icons/heritagelens-logo.svg
│   └── images/ (35 artifact photos + 2 hero backgrounds from Wikimedia Commons)
├── css/ (variables, global, components, animations, gallery, museum, timeline, booking, responsive)
├── js/ (app, navigation, storage, search, artifact-viewer, gallery, museum3d, museum-controls,
│        timeline, exhibitions, dynasties, audio-guide, booking, tickets, collection, quiz, achievements)
├── data/ (artifacts.js, dynasties.js, timeline.js, exhibitions.js, questions.js, museum-config.js)
├── tests/e2e-verify.js
├── screenshots/
├── README.md, PROJECT_PLAN.md, TEST_REPORT.md, ASSET_CREDITS.md, HISTORICAL_SOURCES.md, LICENSE
```

---

## 8. Local Execution Instructions

Because HeritageLens is a pure static HTML/CSS/JS application using relative paths:

1. **Option A — Any Static HTTP Server (Recommended for local testing):**
   ```bash
   npx serve .
   ```
   Then open the displayed `http://localhost:...` URL in Chrome, Edge, or Firefox.

2. **Option B — VS Code Live Server:**
   Right-click `index.html` &rarr; **Open with Live Server**.

---

## 9. Actual Application Screenshots

| Homepage (1920×1080) | Artifact Gallery |
|---|---|
| ![Homepage](screenshots/01-home-desktop.png) | ![Gallery](screenshots/02-gallery-desktop.png) |

| 3D Virtual Museum | Digital QR Ticket Pass |
|---|---|
| ![3D Museum](screenshots/04-virtual-museum-3d.png) | ![QR Ticket](screenshots/06-booking-qr-ticket.png) |

| Historical Timeline | Mobile View (390×844) |
|---|---|
| ![Timeline](screenshots/05-timeline-desktop.png) | ![Mobile](screenshots/08-home-mobile-390x844.png) |

---

## 10. Testing Summary

Automated Playwright end-to-end verification (`tests/e2e-verify.js`) tested all **26 mandatory workflows** across **1920×1080**, **1366×768**, **768×1024**, and **390×844** viewports with **26/26 passed**, **0 console errors**, **0 page errors**, and **0 broken gallery images**. See [TEST_REPORT.md](TEST_REPORT.md) for the complete log.

---

## 11. Historical Sources & Asset Credits

- Historical citations and institutional references: [HISTORICAL_SOURCES.md](HISTORICAL_SOURCES.md)
- Wikimedia Commons file URLs, authors, and open licenses: [ASSET_CREDITS.md](ASSET_CREDITS.md)

---

## 12. Known Limitations & Future Scope

- **Known Limitations:** Ticket bookings, seat capacities, and exhibition dates are simulated locally in `LocalStorage` and do not synchronize across devices; Web Speech voice availability varies by OS/browser; 3D models inside the object inspector are simplified procedural geometric reconstructions where archaeological laser scans are unavailable.
- **Future Scope:** Multi-language Kannada/Hindi audio transcripts with native voice packs, optional cloud booking API integration, and photogrammetry glTF/GLB artifact scans.

---

## 13. Deployment Instructions

### Cloudflare Pages
- Deployed on Cloudflare Pages (`heritagelens` project): https://heritagelens.pages.dev
- To redeploy static updates via Direct Upload using Wrangler:
  ```bash
  npx wrangler pages deploy . --project-name=heritagelens
  ```

### GitHub Pages
1. Push the repository to GitHub.
2. Open **Settings &rarr; Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, and click **Save**.

### Netlify
1. Log in to Netlify and click **Add new site &rarr; Import an existing project** (or drag-and-drop the `HeritageLens/` folder onto Netlify Drop).
2. Leave the **Build command** blank and set the **Publish directory** to `.` (root).

---

## 14. Author

**Sathvik B H**
License: [MIT License](LICENSE)
