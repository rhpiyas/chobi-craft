# Chobi-Craft Development Progress

**Tagline:** Grab. Move. Create.  
**Repository:** `https://github.com/rhpiyas/chobi-craft` (`main`)

## Phase Checklist

- [x] Phase 1 — Project Initialization
- [ ] Phase 2 — Game Entrance Screen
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
- **Implemented features:** Initialized `package.json` with Vite 6, Vitest 3, ESLint 9, Playwright, `@mediapipe/tasks-vision`, `@resvg/resvg-js`, `sharp`, and `svgo`. Configured relative Vite subpath `base: './'`, Playwright fake media-stream setup (`--use-fake-ui-for-media-stream`, `--use-fake-device-for-media-stream`, camera-only permission), `src/data/gameConfig.js`, 30-level schema in `src/data/levels.js`, `src/utils/assetUrl.js`, `public/favicon.svg`, `scripts/sync-mediapipe-assets.mjs`, and bootstrap shell.
- **Tests performed:** `npm run lint`, `npm run test` (3 unit tests), `npm run build`, `npm run dev` startup verification (`VITE v6.4.6 ready in 45 ms`), and `npm run test:e2e` (Playwright smoke test).
- **Test results:** All checks passed (`lint`: 0 errors, `test`: 3/3 passed, `build`: succeeded in 35ms, `test:e2e`: 1/1 passed with 0 console/HTTP errors).
- **Discovered bugs:**
  1. `vitest run` initially collected `tests/e2e/smoke.spec.js` and failed on Playwright `test()`.
  2. Playwright caught a missing `favicon.ico` 404 error in initial smoke test.
- **Implemented fixes:**
  1. Added `vitest.config.js` scoping unit tests to `tests/**/*.test.js` and excluding `tests/e2e/**`.
  2. Added `public/favicon.svg` and linked it from `index.html`.
- **Commit hash:** Pending commit
- **GitHub push status:** Pending push
- **Remaining tasks:** Phases 2–14
- **Known limitations:** Physical webcam testing unavailable unattended; Playwright uses Chromium fake camera streams and simulated hand landmarks.
