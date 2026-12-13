# Chobi-Craft Development Progress

**Tagline:** Grab. Move. Create.  
**Repository:** `https://github.com/rhpiyas/chobi-craft` (`main`)

## Phase Checklist

- [x] Phase 1 — Project Initialization
- [x] Phase 2 — Game Entrance Screen
- [ ] Phase 3 — Camera Permission and Hand Tracking
- [ ] Phase 4 — Adventure Level Map
- [ ] Phase 5 — Level Selection and Navigation
- [ ] Phase 6 — Cartoon Artwork
- [ ] Phase 7 — Puzzle Engine
- [ ] Phase 8 — Gesture-Based Gameplay
- [ ] Phase 9 — Scoring and Star Ratings
- [ ] Phase 10 — Progression and Local Storage
- [ ] Phase 11 — Victory Screen and Rewards
- [ ] Phase 12 — Sound and Visual Polish
- [ ] Phase 13 — Comprehensive Testing and Optimization
- [ ] Phase 14 — Deployment and Documentation

---

## Phase 1 — Project Initialization
- **Status:** Completed
- **Implemented features:** Initialized Vite 6, Vitest 3, ESLint 9, Playwright, `@mediapipe/tasks-vision`, `@resvg/resvg-js`, `sharp`, `svgo`, project folder layout, 30-level schema, favicon, and MediaPipe sync script.
- **Tests performed:** `npm run lint`, `npm run test` (3/3), `npm run build`, `npm run dev`, `npm run test:e2e` (1/1).
- **Test results:** Passed
- **Discovered bugs:** Vitest initially picked up Playwright spec; missing favicon 404.
- **Implemented fixes:** Added `vitest.config.js` and `public/favicon.svg`.
- **Commit hash:** `a82ec92`
- **GitHub push status:** Pushed to `origin/main`

## Phase 2 — Game Entrance Screen
- **Status:** Completed
- **Implemented features:** Full-screen animated Chobi-Craft entrance (`src/screens/entrance.js`), custom puzzle-hand SVG emblem (`public/assets/logos/chobi-craft-logo.svg`), animated floating jigsaw puzzle pieces, aurora/hills backdrop, 60fps Canvas sparkle particle system, glowing `GO TO ARENA` button, Web Audio sound toggle with LocalStorage persistence (`storageManager.js`, `audioManager.js`), and responsive layout rules.
- **Tests performed:** `npm run lint`, `npm run test` (6 unit tests including `storageManager`), `npm run build`, and Playwright E2E verifying logo load, sound toggle persistence across reload, navigation to `camera-permission`, desktop (`1280x800`) and mobile (`390x844`) layout overflow, and visual screenshot inspection.
- **Test results:** Passed (6/6 unit tests, 1/1 E2E test, 0 console/HTTP errors, 0 horizontal overflow).
- **Discovered bugs:**
  1. Pulsing `transform: scale(1.03)` on `GO TO ARENA` caused Playwright stability check failures due to continuous bounding-box shifting.
  2. Initial `0.7s` hero fade-in caught mobile screenshot mid-opacity after navigation back.
- **Implemented fixes:**
  1. Switched `pulseAura` to animate glowing `box-shadow` rings without changing button dimensions.
  2. Tightened `entrancePop` to `0.38s` for snappy screen transitions.
- **Commit hash:** Pending commit
- **GitHub push status:** Pending push
- **Remaining tasks:** Phases 3–14
- **Known limitations:** Physical webcam testing unavailable unattended.
