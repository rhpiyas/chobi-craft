export const GAME_TITLE = 'Chobi-Craft';
export const GAME_TAGLINE = 'Grab. Move. Create.';

export const DIFFICULTIES = {
  easy: {
    id: 'easy',
    label: 'Easy',
    regionName: 'Green Meadow',
    regionSubtitle: 'Breezy sunlit hills & friendly critters',
    baseScore: 1000,
    accentColor: '#34d399',
    badgeColor: '#059669',
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    regionName: 'Mystic Forest',
    regionSubtitle: 'Glowing mushrooms & cascading waterfalls',
    baseScore: 2000,
    accentColor: '#38bdf8',
    badgeColor: '#0284c7',
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    regionName: 'Crystal Kingdom',
    regionSubtitle: 'Floating islands & ancient dragon spires',
    baseScore: 3000,
    accentColor: '#c084fc',
    badgeColor: '#9333ea',
  },
};

export const TIMING_PRESETS = {
  easy4: { goldTime: 20, silverTime: 40, targetTime: 20 },
  easy6: { goldTime: 35, silverTime: 65, targetTime: 35 },
  medium9: { goldTime: 60, silverTime: 110, targetTime: 60 },
  hard16: { goldTime: 110, silverTime: 200, targetTime: 110 },
};

export const STORAGE_KEY = 'chobi_craft_save_v1';
export const SAVE_VERSION = 1;
export const MAX_TOTAL_STARS = 90;

export const MEDIAPIPE_CONFIG = {
  wasmBasePath: 'assets/models/wasm',
  modelAssetPath: 'assets/models/hand_landmarker.task',
  minHandDetectionConfidence: 0.55,
  minHandPresenceConfidence: 0.55,
  minTrackingConfidence: 0.55,
  numHands: 1,
};

export const GESTURE_CONFIG = {
  pinchEngageRatio: 0.34,
  pinchReleaseRatio: 0.48,
  cursorSmoothAlpha: 0.36,
  snapDistanceRatio: 0.28,
  trackingLossGraceMs: 900,
};
