# Chobi-Craft Development Progress

**Tagline:** Grab. Move. Create.  
**Repository:** `https://github.com/rhpiyas/chobi-craft` (`main`)

## Phase Checklist

- [x] Phase 1 — Project Initialization
- [x] Phase 2 — Game Entrance Screen
- [x] Phase 3 — Camera Permission and Hand Tracking
- [x] Phase 4 — Adventure Level Map
- [x] Phase 5 — Level Selection and Navigation
- [x] Phase 6 — Cartoon Artwork
- [x] Phase 7 — Puzzle Engine
- [x] Phase 8 — Gesture-Based Gameplay
- [x] Phase 9 — Scoring and Star Ratings
- [x] Phase 10 — Progression and Local Storage
- [x] Phase 11 — Victory Screen and Rewards
- [x] Phase 12 — Sound and Visual Polish
- [x] Phase 13 — Comprehensive Testing and Optimization
- [x] Phase 14 — Deployment and Documentation
- [x] Bug Fix — Camera and Hand Tracking Lifecycle During Level Transitions

---

## Completed Phases Summary

| Phase | Title | Commit | Status |
| :--- | :--- | :--- | :--- |
| 1 | Project Initialization | `a82ec92` | Pushed |
| 2 | Game Entrance Screen | `a08b4c8` | Pushed |
| 3 | Camera Permission and Hand Tracking | `c6bb95a` | Pushed |
| 4 | Adventure Level Map | `c9fb6c0` | Pushed |
| 5 | Level Selection and Navigation | `9eaa506` | Pushed |
| 6 | Cartoon Artwork | `e55019b` | Pushed |
| 7 | Puzzle Engine | `ebc5709` | Pushed |
| 8 | Gesture-Based Gameplay | `f3ea962` | Pushed |
| 9 | Scoring and Star Ratings | `3359c28` | Pushed |
| 10 | Progression and Local Storage | `e0cd306` | Pushed |
| 11 | Victory Screen and Rewards | `19384b5` | Pushed |
| 12 | Sound and Visual Polish | `ec36241` | Pushed |
| 13 | Comprehensive Testing and Optimization | `d2a7f48` | Pushed |
| 14 | Deployment and Documentation | `3d9b64f` | Deployed |
| Bug Fix | Camera and Hand Tracking Lifecycle During Level Transitions | Pending | In Progress |

---

## Phase 14 — Deployment and Documentation
- **Status:** Completed and Deployed
- **Implemented features:** Added `.github/workflows/deploy.yml` (automated lint, unit tests, Vite build, and GitHub Pages deployment with Node 24-compatible actions), verified relative `./` paths in `dist/index.html`, copied verified game screenshots into `docs/screenshots/`, and authored complete `README.md`.
- **Tests performed:** `npm run lint`, `npm run test` (25 unit tests), `npm run build`, `npm run test:e2e` (11 E2E specs), plus verification of deployed GitHub Pages URL (`https://rhpiyas.github.io/chobi-craft/`).
- **Test results:** Passed locally and deployed via GitHub Actions (`3d9b64f`).
- **Discovered bugs:** None in deployment workflow after upgrading workflow actions to Node 24 versions (`checkout@v7`, `setup-node@v7`, `configure-pages@v6`, `upload-pages-artifact@v5`, `deploy-pages@v5`).
- **Implemented fixes:** Upgraded `.github/workflows/deploy.yml` actions to v5/v6/v7 releases (`3d9b64f`).
- **Commit hash:** `4bba24f`, `3d9b64f`
- **GitHub push status:** Pushed to `main`

---

## Bug Fix — Camera and Hand Tracking Lifecycle During Level Transitions
- **Status:** Implemented and Locally Verified (pending commit & push)
- **Root causes identified:**
  - `src/main.js` evaluated `renderGameArenaScreen(...)` as an argument to `setCleanup(...)` *before* invoking the previous screen's cleanup function, so the previous arena's cleanup (`stopTrackingLoop()` and `stopCamera()`) killed the newly mounted arena's camera stream and tracking loop on direct `NEXT LEVEL` and `REPLAY` transitions.
  - `src/tracking/handTracker.js` lacked an async `sessionId` cancellation guard, shared `modelInitPromise` reuse, transient `NotReadableError` hardware-release retry, guaranteed gesture state reset across transitions, and strictly monotonic `detectForVideo` timestamps.
  - `src/tracking/camera.js` `waitForVideoReady` did not verify non-zero video dimensions (`videoWidth > 0 && videoHeight > 0`).
  - `src/screens/gameArena.js` silently fell back to mouse/touch without a Retry overlay, started the countdown without holding for camera/image initialization, and `src/game/gameEngine.js` retained `hasSeenHandOnce` / `trackingPaused` across level restarts.
- **Implemented fixes:**
  - Refactored `src/main.js` to run `cleanupCurrentScreen()` synchronously *before* mounting each next screen (`mountScreen`).
  - Hardened `src/tracking/camera.js` (`isStreamLive`, dimension checks in `waitForVideoReady`, cancellation checks in `startCameraStream`) and `src/tracking/handTracker.js` (`sessionId` guards, shared `modelInitPromise`, monotonic `lastDetectTimestampMs`, `resetGestureState`, `ensureCameraActive` stream reuse, and `NotReadableError` retry).
  - Updated `src/screens/gameArena.js` with `#arena-camera-error-overlay` (`RETRY CAMERA`, `USE MOUSE / TOUCH`, `BACK TO MAP`), `initAttempt` cancellation, gated countdown startup, and identity-checked `window.__CHOBI_ARENA__` cleanup.
  - Added `GestureGameplayBridge.reset()` and countdown-start state reset in `src/game/gameEngine.js`.
- **Tests performed:** `npm run lint`, `npm run test` (13 files, 33 unit tests including `tests/handTrackerLifecycle.test.js`, `tests/appLifecycleOrder.test.js`, and `tests/gameEngine.test.js`), `npm run build`, and `npm run test:e2e` (16 Playwright Chrome E2E tests including `tests/e2e/transitions-regression.spec.js` covering consecutive `NEXT LEVEL`, `Easy 10 -> Medium 1`, `Medium 10 -> Hard 1`, `REPLAY`, `Restart`, `Back to Map -> Play`, arena camera permission denied + `Retry`, and tracking lost + recovery).
- **Test results:** All checks passed locally (ESLint: 0 errors; Vitest: 33/33 passed; Playwright E2E: 16/16 passed; 0 console/HTTP errors).
- **Known limitations:** Automated browser and unit regression verification used Chromium fake camera streams (`--use-fake-device-for-media-stream`), mocked `getUserMedia`, and simulated 21-point hand landmarks rather than a physical human webcam session.
