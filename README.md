# Servly — Hyperlocal Home Services & Visit Planner

**Live Demo:** https://k-m-mishra.github.io/Servly-frontend/  
**Repository:** https://github.com/K-M-Mishra/Servly-frontend

---

## Problem Statement

People relocating to a new neighbourhood—especially students, working professionals, and families—struggle to find trustworthy local help (electricians, plumbers, carpenters, cooks, cleaners, and appliance technicians) without making dozens of phone calls or dealing with opaque callout charges. Existing listings rarely separate **locality availability**, **nearby-zone travel charges**, and **upfront visit fees** before booking.

## Solution Overview

**Servly** is a responsive React + Vite web application designed to make hyperlocal home-service discovery and visit scheduling fast, transparent, and predictable:

- **Locality-First Coverage:** Filter professionals across **11 cities** and **68 localities** with instant availability checks, or expand to neighbouring service zones with a flat **₹49** travel fee shown upfront.
- **12 Home Service Categories:** Electrician, Plumber, Carpenter, AC Repair, Appliance Repair, House Cleaning, Maid Services, Cook, Laundry & Ironing, Pest Control, Painting, and Gardening.
- **Upfront Cost Breakdown:** Compare professionals by **lowest total visit cost** or **years of experience** with itemized visit and travel charges before booking.
- **Interactive Visit Planner:** Choose the earliest available slot or schedule a future date, preferred time (with quick-select slots), requested duration (1–4 hours), and task notes.
- **Session Bookings & Demo Auth:** Track, review, and cancel confirmed demo visits on the **My Bookings** page, and preview signed-in state via the demo login dialog.
- **Upcoming Module:** Preview card and demo waitlist toggle for **Rooms for Students & Families** (Coming Soon).
- **Dark & Light Themes:** Default obsidian Dark Theme with a persistent Light/Dark theme toggle.

---

## Engineering Highlights

### Architecture & Code Quality
- **Modular Components:** Split views and domain UI into single-responsibility modules under `src/components/` (`ServicesView`, `ProfessionalsView`, `BookingsView`, `AboutView`, `WorkerCard`, `ErrorBoundary`) alongside `ServlyHeader`, `HowServlyWorks`, `VisitPlanner`, and `ServiceIcon`.
- **Error Resilience:** Wrapped route views in a React `ErrorBoundary` with safe state recovery.

### Efficiency & Performance
- **Pre-indexed Locality Lookup:** `src/localities.js` indexes available workers into a `Map` (`city::area`) at module load for O(1) locality lookup instead of repeated linear scans.
- **Memoization & Code Splitting:** `src/App.jsx` memoizes derived category groupings and sorted worker lists with `useMemo`/`useCallback`, and lazy-loads `VisitPlanner` with `React.lazy` + `Suspense`.
- **Image Optimization:** Below-the-fold images use `loading="lazy"` and `decoding="async"`.

### Security & Input Hygiene
- **Runtime Storage Validation:** `src/utils/storage.js` validates every `localStorage` and `sessionStorage` payload (`readTheme`, `readDemoUser`, `readBookings`, `isValidBooking`) so corrupted or tampered client storage cannot crash or inject invalid records.
- **Sanitization & Bounds:** Control characters are stripped, input lengths are bounded (`sanitizeText`), email format is verified (`isValidEmail`), duration is strictly clamped to `1–4` hours, and scheduled slots enforce future timestamps.
- **Referrer Policy:** Configured `<meta name="referrer" content="strict-origin-when-cross-origin" />` in `index.html`.

### Accessibility (WCAG-Oriented)
- **Keyboard Navigation:** Skip-to-main-content link (`.skip-link`), semantic landmarks (`header`, `nav`, `main`, `section`, `footer`), `focus-visible` outlines, and programmatic focus restoration on route transitions.
- **Screen-Reader Support:** `aria-current="page"`, `aria-pressed` toggles, `aria-live="polite"` status summaries, `aria-modal="true"` on the login dialog, and explicit `type="button"` on non-submit buttons.
- **Contrast:** Verified contrast tokens across both Dark and Light themes.

---

## Project Structure

```text
servly-frontend/
├── index.html                  # App shell, metadata, favicon
├── vite.config.js              # Vite config (base path aware for GitHub Pages)
├── vitest.config.js            # Vitest + jsdom test configuration
├── package.json                # Scripts: dev, build, lint, test, preview
├── public/
│   ├── favicon.svg
│   └── images/                 # Home services & student room photography
└── src/
    ├── App.jsx                 # Root state & view orchestration
    ├── App.css                 # Theme tokens (Dark/Light) & responsive layout
    ├── index.css               # Base CSS reset
    ├── ServlyHeader.jsx        # Brand header, locality pill, theme toggle, login dialog
    ├── HowServlyWorks.jsx      # 3-step onboarding overview
    ├── VisitPlanner.jsx        # Lazy-loaded visit scheduler & cost slip
    ├── ServiceIcon.jsx         # Lightweight inline SVG icons per trade
    ├── services.js             # 12 service categories & Lucknow sample profiles
    ├── localities.js           # 11-city coverage graph & indexed worker lookup
    ├── components/
    │   ├── AboutView.jsx
    │   ├── BookingsView.jsx
    │   ├── ErrorBoundary.jsx
    │   ├── ProfessionalsView.jsx
    │   ├── ServicesView.jsx
    │   └── WorkerCard.jsx
    ├── utils/
    │   ├── catalog.js          # Pre-sorted cities, category grouping, sorting
    │   └── storage.js          # Sanitization, validation, safe storage helpers
    └── test/
        ├── setup.js
        ├── localities.test.js
        ├── storageAndCatalog.test.js
        └── App.test.jsx
```

---

## Tech Stack

- **Frontend:** React 19, Vite 8
- **Typography:** `Plus Jakarta Sans`, `Bodoni Moda`, `JetBrains Mono` (bundled via `@fontsource-variable`), `Casko` brand display fallback
- **Linting:** Oxlint (`oxlint`)
- **Testing:** Vitest, React Testing Library, `@testing-library/jest-dom`, jsdom
- **Hosting:** GitHub Pages (`gh-pages` branch)

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run unit & integration tests
npm test

# Run linter
npm run lint

# Build for production
npm run build
```

---

> **Note:** Servly is a frontend prototype. All professional profiles, localities, and visit bookings use sample data stored locally in browser session storage; no real dispatch or payment is performed.
