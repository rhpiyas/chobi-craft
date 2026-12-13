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
- [ ] Phase 8 — Gesture-Based Gameplay
- [ ] Phase 9 — Scoring and Star Ratings
- [ ] Phase 10 — Progression and Local Storage
- [ ] Phase 11 — Victory Screen and Rewards
- [ ] Phase 12 — Sound and Visual Polish
- [ ] Phase 13 — Comprehensive Testing and Optimization
- [ ] Phase 14 — Deployment and Documentation

---

## Phase 1 — Project Initialization (`a82ec92`, pushed)
## Phase 2 — Game Entrance Screen (`a08b4c8`, pushed)
## Phase 3 — Camera Permission and Hand Tracking (`c6bb95a`, pushed)
## Phase 4 — Adventure Level Map (`c9fb6c0`, pushed)
## Phase 5 — Level Selection and Navigation (`9eaa506`, pushed)
## Phase 6 — Cartoon Artwork (`e55019b`, pushed)

## Phase 7 — Puzzle Engine
- **Status:** Completed
- **Implemented features:** Built reusable puzzle generation, layout, collision, and Canvas rendering engine (`src/game/puzzleEngine.js`, `src/game/puzzlePiece.js`, `src/game/collision.js`). Dynamically slices images by configured rows/cols (`2×2`, `2×3`, `3×3`, `4×4`), shuffles into non-overlapping tray slots, supports hit-testing, hover/drag elevation, smart target snapping, locked piece permanence, responsive resize relayout, Hint highlighting, Pause/Resume, and Restart.
- **Tests performed:** `npm run lint`, `npm run test` (15 unit tests validating all 30 levels' piece counts, non-identity shuffle, zero tray overlap, snap thresholds, locked permanence, and resize alignment), `npm run build`, and Playwright E2E verifying live Canvas rendering, Hint, full drag-to-snap puzzle assembly, Restart, and screenshot visual inspection.
- **Test results:** Passed (15/15 unit tests, 7/7 E2E tests, 0 console errors).
- **Discovered bugs:** Initial `clampPieceToPlayfield` clamped tray pieces using unscaled board width instead of scaled tray rect width, shifting edge pieces onto neighbors.
- **Implemented fixes:** Updated `clampPieceToPlayfield` in `src/game/collision.js` to clamp using each piece's active rendered scale.
- **Commit hash:** Pending commit
- **GitHub push status:** Pending push
- **Remaining tasks:** Phases 8–14
- **Known limitations:** Physical webcam testing unavailable unattended.
