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
- [ ] Phase 9 — Scoring and Star Ratings
- [ ] Phase 10 — Progression and Local Storage
- [ ] Phase 11 — Victory Screen and Rewards
- [ ] Phase 12 — Sound and Visual Polish
- [ ] Phase 13 — Comprehensive Testing and Optimization
- [ ] Phase 14 — Deployment and Documentation

---

## Phase 1–7 (`a82ec92` .. `ebc5709`, pushed)

## Phase 8 — Gesture-Based Gameplay
- **Status:** Completed
- **Implemented features:** Built `GestureGameplayBridge` (`src/game/gameEngine.js`) connecting real-time mirrored hand landmarks (left & right hand) to `PuzzleEngine` cursor hover, pinch-to-grab, elevated glowing drag, smart release-to-snap, incorrect drop feedback, and safe held-piece cancellation on tracking loss. Added live hand skeleton overlay rendering in the arena camera card, automatic tracking-loss pause/auto-resume overlay with Mouse/Touch fallback button, and first-time interactive 3-step Gesture Tutorial before Level 1.
- **Tests performed:** `npm run lint`, `npm run test` (17 unit tests including `GestureGameplayBridge`), `npm run build`, Playwright E2E (`tests/e2e/gesture-gameplay.spec.js`) solving a full 4-piece puzzle via simulated left/right hand landmark pinch/drag/release frames, plus tracking-loss pause/resume and visual screenshot inspection.
- **Test results:** Passed (17/17 unit tests, 8/8 E2E tests, 0 console errors).
- **Discovered bugs:**
  1. Unattended webcam tracking frames emitting `trackingState: 'lost'` cancelled `engine.activePieceId` mid-mouse-drag when pointer fallback was used alongside camera mode.
- **Implemented fixes:**
  1. Added `holdingByGesture` ownership tracking inside `GestureGameplayBridge` so tracking-loss cleanup only cancels gesture-held pieces without interrupting mouse/pointer drags.
- **Commit hash:** Pending commit
- **GitHub push status:** Pending push
- **Remaining tasks:** Phases 9–14
- **Known limitations:** Physical human webcam tracking cannot be tested unattended; verified via Chromium fake camera stream, local MediaPipe model, and simulated 21-point hand landmark sequences.
