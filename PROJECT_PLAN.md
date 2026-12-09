# HeritageLens — Project Plan

**Project:** HeritageLens — Regional Museum & Cultural Artifact Virtual Guide
**Tagline:** Discover the Past. Experience the Heritage.
**Author:** Sathvik B H
**Stack:** HTML5, CSS3, Vanilla ES6+ JavaScript, Bootstrap 5, Three.js, GSAP + ScrollTrigger, Lucide Icons, QRCode.js, Web Speech API, LocalStorage

## 1. Architecture & Pages
A 100% client-side, GitHub Pages / Netlify compatible static multi-page web application using relative paths and modular ES6+ / classic script architecture (so it runs cleanly via both HTTP server and static hosting without CORS module issues when opened locally or deployed).

### Pages (13 Full Pages)
1. `index.html` — Cinematic Homepage (Hero, Overview, Featured Artifacts, Dynasties, Exhibitions, Dynamic Stats, Timeline Preview, Footer)
2. `gallery.html` — Artifact Gallery (30+ documented artifacts, multi-filter + search + sort + grid/list + spotlight modal with zoom/fullscreen/audio/bookmark)
3. `virtual-museum.html` — Interactive 3D Virtual Museum (Three.js 5 exhibition halls, WASD/Arrows/Touch/Mouse, minimap, guided tour, 3D artifact inspector, 2D accessible fallback)
4. `timeline.html` — Interactive Historical Timeline (12 periods, desktop horizontal / mobile vertical, overlapping dynasty context, expandable details)
5. `exhibitions.html` — Digital Exhibition Catalog (7 themed exhibitions, Bootstrap carousel, simulated dates, featured artifacts)
6. `dynasties.html` — Dynasty Exploration (8 major dynasties with emphasis on Karnataka: Chalukya, Rashtrakuta, Hoysala, Vijayanagara, Wodeyar + Maurya, Gupta, Chola)
7. `audio-guide.html` — Interactive Audio Guide (Web Speech API narration, play/pause/resume/stop, speed, volume, voice selector, transcripts, search)
8. `booking.html` — 6-Step Simulated Ticket Booking Engine (Date picker, timed slots with LocalStorage capacity, category pricing, validated Indian phone/email form, review, QR digital ticket)
9. `my-tickets.html` — My Tickets Dashboard (Upcoming/Completed/Cancelled tabs, booking ID search, QR modal, print receipt, eligible cancellation with capacity restoration)
10. `collection.html` — My Collection (Saved bookmarks, recently viewed, search/filter, recommendations)
11. `quiz.html` — Heritage Quiz & Gamification (50+ verified questions, difficulty/category, timer, explanations, high scores, 6 achievement badges)
12. `visitor-info.html` — Visitor Information & Guidelines (Hours, fees, rules, accessibility, FAQ accordion, prototype disclaimers)
13. `about.html` — Case Study Overview, Architecture, Credits, Demo Data Reset

## 2. Design System
- **Obsidian Black:** `#0B0B0F`
- **Antique Gold:** `#C9A227`
- **Warm Ivory:** `#F5F0E6`
- **Deep Brown:** `#2C1810`
- **Bronze:** `#CD7F32`
- **Sandstone:** `#D8C3A5`
- **Fonts:** Cinzel / Playfair Display (Headings), Cormorant Garamond / Lora (Artifact serif descriptions), Inter (UI/Body)
- **Themes:** Dark Museum Mode (default cinematic obsidian/gold/ivory) & Light Gallery Mode (warm ivory/sandstone/deep brown), persisted in LocalStorage.

## 3. Execution Phases
1. Foundation, folder structure, CSS design system, LocalStorage service, shared navigation/global search/footer.
2. Verified historical datasets (`artifacts.js` with 32+ artifacts, `dynasties.js`, `timeline.js`, `exhibitions.js`, `questions.js` with 55+ questions, `museum-config.js`) + authentic Wikimedia Commons image downloads & verification.
3. Homepage, Artifact Gallery, Spotlight Modal, Global Search.
4. Historical Timeline, Dynasties, Exhibitions, Audio Guide.
5. Ticket Booking Engine & My Tickets Dashboard.
6. 3D Virtual Museum (Three.js + Orbit/FPS controls + 3D Artifact Viewer + 2D Fallback).
7. Heritage Quiz, Achievements, My Collection, Visitor Info, About.
8. Automated Playwright/Browser verification across 1920x1080, 1366x768, 768x1024, 390x844; screenshots; `TEST_REPORT.md`; `ASSET_CREDITS.md`; `HISTORICAL_SOURCES.md`; `README.md`.
