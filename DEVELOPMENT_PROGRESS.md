# Chobi-Craft Development Progress

**Tagline:** Grab. Move. Create.  
**Repository:** `https://github.com/rhpiyas/chobi-craft` (`main`)

## Phase Checklist

- [x] Phase 1 — Project Initialization
- [x] Phase 2 — Game Entrance Screen
- [x] Phase 3 — Camera Permission and Hand Tracking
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
- **Implemented features:** Full-screen animated Chobi-Craft entrance (`src/screens/entrance.js`), custom SVG logo, floating jigsaw pieces, particle field, glowing `GO TO ARENA` button, Web Audio sound toggle + LocalStorage persistence.
- **Tests performed:** `npm run lint`, `npm run test` (6/6), `npm run build`, Playwright E2E desktop + mobile.
- **Test results:** Passed
- **Discovered bugs:** Scale pulse broke button click stability; initial fade-in delayed screenshot visibility.
- **Implemented fixes:** Shadow-only `pulseAura`; faster `entrancePop`.
- **Commit hash:** `a08b4c8`
- **GitHub push status:** Pushed to `origin/main`

## Phase 3 — Camera Permission and Hand Tracking
- **Status:** Completed
- **Implemented features:** Synced MediaPipe WASM binaries and `hand_landmarker.task` locally into `public/assets/models/`. Built `camera.js` (secure context, video-only `getUserMedia`, structured error handling for denied/missing/in-use/unsupported/insecure/model-load failures), `smoothing.js` (`CursorSmoother`), `gestureDetector.js` (mirrored X mapping, left/right hand support, palm-scaled pinch hysteresis, tracking-loss grace handling), `handTracker.js` (GPU->CPU delegate fallback, non-overlapping frame loop, stream cleanup outside gameplay), `gestureCursor.js` (skeleton canvas overlay), and `cameraPermission.js` screen.
- **Tests performed:** `npm run lint`, `npm run test` (10 unit tests including `GestureDetector` & `classifyCameraError`), `npm run build`, Playwright E2E verifying real fake-camera MediaPipe HandLandmarker initialization, stream cleanup on navigation, and `NotAllowedError` fallback UI.
- **Test results:** Passed (10/10 unit tests, 3/3 E2E tests, 0 console/HTTP errors).
- **Discovered bugs:** Initial `entrancePop` opacity `0` captured dimmed modal mid-fade in E2E screenshot.
- **Implemented fixes:** Tightened `entrancePop` starting opacity to `0.72` and verified full opacity in tests.
- **Commit hash:** Pending commit
- **GitHub push status:** Pending push
- **Remaining tasks:** Phases 4–14
- **Known limitations:** Physical real-human webcam tracking cannot be tested unattended; verified via Chromium fake camera stream + local MediaPipe model + unit-tested landmark sequences.
