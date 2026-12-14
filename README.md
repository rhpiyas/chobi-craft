<p align="center">
  <img src="./public/assets/logos/chobi-craft-logo.svg" alt="Chobi-Craft Logo" width="220" />
</p>

<h1 align="center">Chobi-Craft</h1>

<p align="center">
  <strong>Grab. Move. Create.</strong><br />
  A camera-based, touchless cartoon puzzle adventure game powered by real-time hand tracking.
</p>

<p align="center">
  <a href="https://rhpiyas.github.io/chobi-craft/">Live Demo (GitHub Pages)</a> •
  <a href="#gesture-controls">Gesture Controls</a> •
  <a href="#level-configuration">30 Levels</a> •
  <a href="#development--deployment">Setup &amp; Deployment</a>
</p>

---

## Overview

**Chobi-Craft** transforms your browser into a playful, gesture-controlled puzzle arena. Using your webcam and Google MediaPipe Hand Landmarker running 100% locally in the browser, you point, pinch to grab scattered cartoon puzzle pieces, drag them across the board, and release to snap them into place — with zero keyboard or mouse input required during gameplay.

---

## Screenshots

| Game Entrance | Adventure Level Map |
| :---: | :---: |
| ![Chobi-Craft Entrance](./docs/screenshots/entrance.png) | ![Chobi-Craft Adventure Map](./docs/screenshots/adventure-map.png) |

| Hand-Tracked Gameplay Arena | Animated Victory & Stars |
| :---: | :---: |
| ![Chobi-Craft Arena](./docs/screenshots/arena-gameplay.png) | ![Chobi-Craft Victory](./docs/screenshots/victory.png) |

---

## Key Features

- **Full-Screen Game Entrance:** Animated Chobi-Craft emblem, floating jigsaw pieces, particle backdrop, Web Audio sound toggle, and pulsing **GO TO ARENA** CTA.
- **Privacy-First Camera Setup:** Guided webcam permission flow with local MediaPipe initialization, error handling (`NotAllowedError`, `NotFoundError`, `NotReadableError`, `SecurityError`, unsupported browser, model load failure), Retry/Back controls, and Mouse/Touch fallback.
- **Continuous 3-Region Adventure Map:** Candy-inspired winding SVG path connecting **Green Meadow** (Easy 1–10), **Mystic Forest** (Medium 1–10), and **Crystal Kingdom** (Hard 1–10), with locked/available/completed states, earned stars, `NEXT` pointer, auto-scroll, and Settings/Reset Progress dialog.
- **30 Original Cartoon Puzzles:** 30 unique locally stored `960×720` WebP illustrations with progressively richer scenes and repeated visual patterns across `2×2`, `2×3`, `3×3`, and `4×4` grids.
- **Real-Time Hand Tracking & Gesture Controls:** Mirrored left/right hand support, normalized palm-scaled pinch hysteresis, cursor smoothing, hand skeleton overlay, automatic tracking-loss grace & pause/resume, and interactive first-level tutorial.
- **Time-Based Scoring & Persistence:** Pause-aware precision timer, 3-star ratings (`90` maximum stars), sequential unlocking, personal record tracking, animated confetti & star rewards, and LocalStorage persistence.
- **Synthesized Web Audio Soundtrack:** Entrance, Adventure Map, and Arena music themes plus tactile grab, snap, countdown, unlock, star, and fanfare sound effects.

---

## Technology Stack

- **Core:** HTML5, CSS3, Vanilla JavaScript (ES Modules), HTML5 Canvas API
- **Computer Vision:** `@mediapipe/tasks-vision` (`HandLandmarker`) with locally bundled WASM and `hand_landmarker.task`
- **Media & Audio:** Browser `MediaDevices.getUserMedia` (video only), Web Audio API
- **Persistence:** `localStorage` (versioned JSON schema)
- **Build & QA:** Vite 6, Vitest 3, ESLint 9, Playwright (`@playwright/test`), `@resvg/resvg-js`, `sharp`
- **Hosting:** GitHub Pages via GitHub Actions

---

## Gesture Controls

1. **Aim Cursor:** Move your index finger (Landmark 8) in front of the camera. Coordinates are mirrored horizontally and smoothed so the cursor tracks naturally.
2. **Grab Piece:** Pinch your thumb tip (Landmark 4) and index fingertip (Landmark 8) together over an unlocked puzzle piece.
3. **Drag & Smart Snap:** Keep pinching to carry the glowing elevated piece over the assembly board, then separate your fingers near its target slot to snap and lock it permanently.
4. **Tracking loss** — Keep pinching if tracking briefly drops. The piece stays in place for up to 900 ms. If tracking stays lost, the piece returns to the tray and the timer pauses. Show your hand again to resume.
5. **Mouse or touch** — Select **Use Mouse / Touch** on the tracking pause screen to resume the timer and drag pieces manually. This choice carries over to the next level.
6. **Camera disconnected** — Reconnect your webcam and select **Retry Camera** to continue the same puzzle. Pieces you already placed stay locked.

---

## Level Configuration

30 levels across 3 difficulty regions (`90` total stars):

| Region | Difficulty | Levels | Grid Sizes | Base Score | 3★ Gold Time | 2★ Silver Time |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Green Meadow** | Easy | 1–3 | `2×2` (4 pieces) | `1000` | `≤ 20s` | `≤ 40s` |
| **Green Meadow** | Easy | 4–10 | `2×3` (6 pieces) | `1000` | `≤ 35s` | `≤ 65s` |
| **Mystic Forest** | Medium | 1–10 | `3×3` (9 pieces) | `2000` | `≤ 60s` | `≤ 110s` |
| **Crystal Kingdom** | Hard | 1–10 | `4×4` (16 pieces) | `3000` | `≤ 110s` | `≤ 200s` |

### Scoring Formula

```text
Final Score = Math.round(Base Score × Math.min(2, Target Time / Completion Time))
```

Completing any level with at least 1 star unlocks the next level (`Easy 10 → Medium 1 → Hard 1`).

---

## Camera Privacy & Browser Requirements

- **100% Local Processing:** All webcam frames are processed entirely inside your browser by MediaPipe WebAssembly/WebGL. No images, video, or landmarks are ever uploaded, recorded, transmitted, or stored in `localStorage`.
- **No Microphone Access:** `getUserMedia` strictly requests `{ video: ..., audio: false }`.
- **Camera Cleanup:** The webcam stream is automatically stopped when leaving gameplay for the Adventure Map or Entrance screen.
- **Requirements:** Modern desktop or tablet browser (Chrome, Edge, Firefox, Safari) with WebGL/WASM support, HTTPS (or `http://localhost`), and a standard webcam (or Mouse/Touch fallback).

---

## Development & Deployment

### Installation & Local Development

```bash
npm install
npm run dev
```

### Regenerate Local MediaPipe / Puzzle Assets (Optional)

```bash
npm run sync:mediapipe
npm run generate:puzzles
```

### Testing & Production Build

```bash
npm run lint        # ESLint static analysis
npm run test        # Vitest unit & integration suite
npm run build       # Production Vite bundle -> dist/
npm run preview     # Preview production build locally
npm run test:e2e    # Playwright end-to-end suite (fake camera stream)
```

### GitHub Pages Deployment

1. Ensure GitHub repository **Settings → Pages → Build and deployment → Source** is set to **GitHub Actions**.
2. Push to `main`; [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) automatically lints, tests, builds `./dist` with relative `./` asset paths, and deploys to `https://rhpiyas.github.io/chobi-craft/`.

---

## Project Structure

```text
chobi-craft/
├── .github/workflows/deploy.yml
├── docs/screenshots/
├── public/
│   ├── favicon.svg
│   └── assets/
│       ├── logos/chobi-craft-logo.svg
│       ├── models/ (wasm/ + hand_landmarker.task)
│       └── puzzles/{easy,medium,hard}/level-01..10.webp
├── scripts/
│   ├── artwork/ (svgPrimitives.mjs, scenesEasy.mjs, scenesMedium.mjs, scenesHard.mjs)
│   ├── generate-puzzles.mjs
│   └── sync-mediapipe-assets.mjs
├── src/
│   ├── data/ (gameConfig.js, levels.js)
│   ├── game/ (collision.js, gameEngine.js, progression.js, puzzleEngine.js, puzzlePiece.js, scoring.js, timer.js)
│   ├── screens/ (cameraPermission.js, entrance.js, gameArena.js, levelMap.js, levelSelection.js, mapScenery.js, settings.js, victory.js)
│   ├── services/ (assetLoader.js, audioManager.js, storageManager.js)
│   ├── styles/ (animations.css, arena.css, camera.css, entrance.css, global.css, map.css, responsive.css)
│   ├── tracking/ (camera.js, gestureCursor.js, gestureDetector.js, handTracker.js, smoothing.js)
│   ├── utils/ (assetUrl.js)
│   └── main.js
├── tests/
│   ├── *.test.js
│   └── e2e/*.spec.js
├── DEVELOPMENT_PROGRESS.md
├── package.json
├── playwright.config.js
├── vite.config.js
└── vitest.config.js
```

---

## Known Limitations

- **Physical Webcam Validation:** Automated E2E tests validate webcam initialization and MediaPipe loading with Chromium's fake camera stream plus deterministic 21-point hand landmark simulation; physical human-hand ergonomics and lighting conditions should be verified with a live webcam.
- **Browser Support:** Automated camera stream mocking targets Chromium; WebKit/Safari fake media stream testing requires manual validation.

---

## Artwork & Audio Licensing

All 30 cartoon puzzle artworks, UI/map SVG scenery, Chobi-Craft emblem, and synthesized Web Audio sound effects were created originally for Chobi-Craft and are bundled locally inside this repository. MediaPipe Hand Landmarker (`@mediapipe/tasks-vision`) is licensed under the Apache License 2.0.
