# Chobi-Craft Development Progress

**Tagline:** Grab. Move. Create.  
**Repository:** `https://github.com/rhpiyas/chobi-craft` (`main`)

## Phase Checklist

- [x] Phase 1 — Project Initialization
- [x] Phase 2 — Game Entrance Screen
- [x] Phase 3 — Camera Permission and Hand Tracking
- [x] Phase 4 — Adventure Level Map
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
- **Status:** Completed (`a82ec92`, pushed)

## Phase 2 — Game Entrance Screen
- **Status:** Completed (`a08b4c8`, pushed)

## Phase 3 — Camera Permission and Hand Tracking
- **Status:** Completed (`c6bb95a`, pushed)

## Phase 4 — Adventure Level Map
- **Status:** Completed
- **Implemented features:** Continuous 3-region scrolling adventure level map (`src/screens/levelMap.js`, `src/screens/mapScenery.js`, `src/styles/map.css`) connecting Green Meadow (Easy 1–10), Mystic Forest (Medium 1–10), and Crystal Kingdom (Hard 1–10) along one seamless winding SVG trail. Implemented locked, available, completed (with stars & checkmark), newly unlocked burst animation, pulsing current-recommended level indicator (`NEXT`), auto-scroll to active level, region quick-jump pills, total star counter (`X / 90`), and Settings modal (`src/screens/settings.js`) with music/SFX volume controls and two-step Reset Progress confirmation.
- **Tests performed:** `npm run lint`, `npm run test` (11 unit tests), `npm run build`, Playwright E2E across all 3 regions, star counter, auto-scroll, reset progress, and visual screenshot inspection.
- **Test results:** Passed (11/11 unit tests, 4/4 E2E tests, 0 console errors, 0 horizontal overflow).
- **Discovered bugs:** Visual inspection caught tight horizontal spacing between nodes 2 and 3 causing node 3's `NEXT` badge to touch node 2's caption, a glowing mushroom overlapping the waterfall in Mystic Forest, and missing path seam connectors between regions.
- **Implemented fixes:** Widened double-S node curve spacing (`NODE_X_CURVE`) and increased region height to `1120px`, repositioned the glowing mushroom beside the waterfall, and extended the SVG trail smoothly across region boundaries.
- **Commit hash:** Pending commit
- **GitHub push status:** Pending push
- **Remaining tasks:** Phases 5–14
- **Known limitations:** Physical webcam testing unavailable unattended.
