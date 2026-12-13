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
- [ ] Phase 7 — Puzzle Engine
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

## Phase 6 — Cartoon Artwork
- **Status:** Completed
- **Implemented features:** Created 30 unique, original cartoon-style puzzle scenes (`scripts/generate-puzzles.mjs`, `scripts/artwork/svgPrimitives.mjs`, `scenesEasy.mjs`, `scenesMedium.mjs`, `scenesHard.mjs`) rendered to optimized `960x720` WebP files in `public/assets/puzzles/{easy,medium,hard}/level-01..10.webp`, with progressive visual density and full-frame detail across Easy, Medium, and Hard. Added `src/services/assetLoader.js` for cached image preloading.
- **Tests performed:** `npm run generate:puzzles`, `tests/assets.test.js` (checking existence, WebP format, `960x720` dimensions, and uniqueness across all 30 files), visual inspection of rendered WebP artworks, `npm run lint`, `npm run test`, `npm run build`, and Playwright browser check (`tests/e2e/assets-load.spec.js`) loading all 30 WebP assets over HTTP.
- **Test results:** Passed (all 30 WebP assets verified `960x720` on disk and loaded cleanly in Chrome).
- **Discovered bugs:** Initial Hard/Medium scenes (`medium-02`, `hard-07`, `hard-09`) had sparse upper sky regions that would create low-contrast top tiles when sliced 4×4.
- **Implemented fixes:** Enriched `scenesMedium.mjs` and `scenesHard.mjs` with full-frame clouds, sunbeams, schools of fish, volcanic glow, auroras, floating crystal islands, and background architecture.
- **Commit hash:** Pending commit
- **GitHub push status:** Pending push
- **Remaining tasks:** Phases 7–14
- **Known limitations:** Physical webcam testing unavailable unattended.
