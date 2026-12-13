import { TIMING_PRESETS } from './gameConfig.js';

const EASY_SPECS = [
  { levelNumber: 1, rows: 2, cols: 2, title: 'Sunny Apple', theme: 'Simple cartoon apple', preset: TIMING_PRESETS.easy4 },
  { levelNumber: 2, rows: 2, cols: 2, title: 'Whiskers the Cat', theme: 'Cute cartoon cat', preset: TIMING_PRESETS.easy4 },
  { levelNumber: 3, rows: 2, cols: 2, title: 'Meadow Flutter', theme: 'Colorful butterfly', preset: TIMING_PRESETS.easy4 },
  { levelNumber: 4, rows: 2, cols: 3, title: 'Cozy Cottage', theme: 'Cartoon house', preset: TIMING_PRESETS.easy6 },
  { levelNumber: 5, rows: 2, cols: 3, title: 'Berry Party Cake', theme: 'Colorful birthday cake', preset: TIMING_PRESETS.easy6 },
  { levelNumber: 6, rows: 2, cols: 3, title: 'Jungle Pals', theme: 'Cute jungle animals', preset: TIMING_PRESETS.easy6 },
  { levelNumber: 7, rows: 2, cols: 3, title: 'Breezy Cove', theme: 'Cartoon beach', preset: TIMING_PRESETS.easy6 },
  { levelNumber: 8, rows: 2, cols: 3, title: 'Starlight Carnival', theme: 'Small amusement park', preset: TIMING_PRESETS.easy6 },
  { levelNumber: 9, rows: 2, cols: 3, title: 'Blossom Haven', theme: 'Colorful garden', preset: TIMING_PRESETS.easy6 },
  { levelNumber: 10, rows: 2, cols: 3, title: 'Clover Village', theme: 'Cartoon village', preset: TIMING_PRESETS.easy6 },
];

const MEDIUM_SPECS = [
  { levelNumber: 1, title: 'Emerald Woods', theme: 'Forest landscape' },
  { levelNumber: 2, title: 'Coral Friends', theme: 'Underwater animals' },
  { levelNumber: 3, title: 'Safari Park', theme: 'Cartoon zoo' },
  { levelNumber: 4, title: 'Canopy Hideout', theme: 'Fantasy treehouse' },
  { levelNumber: 5, title: 'Frostpine Hamlet', theme: 'Snowy village' },
  { levelNumber: 6, title: 'Treasure Lagoon', theme: 'Pirate island' },
  { levelNumber: 7, title: 'Moonfall Cascades', theme: 'Magical waterfall' },
  { levelNumber: 8, title: 'Rainbow Harbor', theme: 'Colorful city' },
  { levelNumber: 9, title: 'Lantern Glade', theme: 'Fantasy forest creatures' },
  { levelNumber: 10, title: 'Elderberry Vale', theme: 'Detailed enchanted village' },
];

const HARD_SPECS = [
  { levelNumber: 1, title: 'Royal Bastion', theme: 'Detailed cartoon castle' },
  { levelNumber: 2, title: 'Nebula Odyssey', theme: 'Space adventure' },
  { levelNumber: 3, title: 'Sunken Monoliths', theme: 'Ancient fantasy ruins' },
  { levelNumber: 4, title: 'Atlantis Spire', theme: 'Underwater kingdom' },
  { levelNumber: 5, title: 'Cloudpeak Haven', theme: 'Magical mountain village' },
  { levelNumber: 6, title: 'Neon Skylines', theme: 'Futuristic cartoon city' },
  { levelNumber: 7, title: 'Emberwing Peaks', theme: 'Dragon kingdom' },
  { levelNumber: 8, title: 'Skyborne Isles', theme: 'Floating fantasy islands' },
  { levelNumber: 9, title: 'Prism Citadel', theme: 'Complex crystal kingdom' },
  { levelNumber: 10, title: 'Mythic Horizon', theme: 'Epic fantasy world' },
];

function pad2(value) {
  return String(value).padStart(2, '0');
}

function buildLevelRecord(difficulty, indexInList, spec, rows, cols, preset) {
  const globalIndex =
    difficulty === 'easy'
      ? indexInList
      : difficulty === 'medium'
        ? 10 + indexInList
        : 20 + indexInList;

  return {
    id: `${difficulty}-${pad2(spec.levelNumber)}`,
    globalNumber: globalIndex + 1,
    difficulty,
    levelNumber: spec.levelNumber,
    title: spec.title,
    theme: spec.theme,
    rows,
    cols,
    pieces: rows * cols,
    goldTime: preset.goldTime,
    silverTime: preset.silverTime,
    targetTime: preset.targetTime,
    imagePath: `assets/puzzles/${difficulty}/level-${pad2(spec.levelNumber)}.webp`,
  };
}

export const LEVELS = [
  ...EASY_SPECS.map((spec, idx) =>
    buildLevelRecord('easy', idx, spec, spec.rows, spec.cols, spec.preset)
  ),
  ...MEDIUM_SPECS.map((spec, idx) =>
    buildLevelRecord('medium', idx, spec, 3, 3, TIMING_PRESETS.medium9)
  ),
  ...HARD_SPECS.map((spec, idx) =>
    buildLevelRecord('hard', idx, spec, 4, 4, TIMING_PRESETS.hard16)
  ),
];

export function getLevelById(levelId) {
  return LEVELS.find((level) => level.id === levelId) || null;
}

export function getNextLevelId(levelId) {
  const index = LEVELS.findIndex((level) => level.id === levelId);
  if (index < 0 || index >= LEVELS.length - 1) {
    return null;
  }
  return LEVELS[index + 1].id;
}
