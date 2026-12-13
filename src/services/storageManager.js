import { SAVE_VERSION, STORAGE_KEY } from '../data/gameConfig.js';
import { LEVELS } from '../data/levels.js';

function createInitialLevelMap() {
  const map = {};
  for (const level of LEVELS) {
    map[level.id] = {
      unlocked: level.id === 'easy-01',
      completed: false,
      bestScore: 0,
      bestTime: null,
      stars: 0,
    };
  }
  return map;
}

export function createDefaultSaveData() {
  return {
    version: SAVE_VERSION,
    currentRegion: 'easy',
    tutorialCompleted: false,
    settings: {
      musicEnabled: true,
      sfxEnabled: true,
      musicVolume: 0.45,
      sfxVolume: 0.7,
    },
    levels: createInitialLevelMap(),
  };
}

function sanitizeLevelProgress(rawLevels) {
  const defaults = createInitialLevelMap();
  if (!rawLevels || typeof rawLevels !== 'object') {
    return defaults;
  }

  for (const level of LEVELS) {
    const entry = rawLevels[level.id];
    if (!entry || typeof entry !== 'object') {
      continue;
    }
    const stars = Number.isFinite(entry.stars) ? Math.max(0, Math.min(3, Math.trunc(entry.stars))) : 0;
    const bestScore = Number.isFinite(entry.bestScore) ? Math.max(0, Math.round(entry.bestScore)) : 0;
    const bestTime =
      typeof entry.bestTime === 'number' && Number.isFinite(entry.bestTime) && entry.bestTime > 0
        ? entry.bestTime
        : null;

    defaults[level.id] = {
      unlocked: level.id === 'easy-01' ? true : Boolean(entry.unlocked),
      completed: Boolean(entry.completed) && stars > 0,
      bestScore,
      bestTime,
      stars,
    };
  }
  defaults['easy-01'].unlocked = true;
  return defaults;
}

/**
 * Loads persisted game progress safely, falling back to clean defaults on corrupt JSON.
 * @returns {ReturnType<createDefaultSaveData>}
 */
export function loadSaveData() {
  const fallback = createDefaultSaveData();
  if (typeof localStorage === 'undefined') {
    return fallback;
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return fallback;
    }

    const rawSettings = parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {};
    return {
      version: SAVE_VERSION,
      currentRegion: ['easy', 'medium', 'hard'].includes(parsed.currentRegion)
        ? parsed.currentRegion
        : 'easy',
      tutorialCompleted: Boolean(parsed.tutorialCompleted),
      settings: {
        musicEnabled:
          typeof rawSettings.musicEnabled === 'boolean' ? rawSettings.musicEnabled : true,
        sfxEnabled: typeof rawSettings.sfxEnabled === 'boolean' ? rawSettings.sfxEnabled : true,
        musicVolume:
          typeof rawSettings.musicVolume === 'number' &&
          rawSettings.musicVolume >= 0 &&
          rawSettings.musicVolume <= 1
            ? rawSettings.musicVolume
            : 0.45,
        sfxVolume:
          typeof rawSettings.sfxVolume === 'number' &&
          rawSettings.sfxVolume >= 0 &&
          rawSettings.sfxVolume <= 1
            ? rawSettings.sfxVolume
            : 0.7,
      },
      levels: sanitizeLevelProgress(parsed.levels),
    };
  } catch {
    return fallback;
  }
}

export function saveGameData(data) {
  if (typeof localStorage === 'undefined') {
    return;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota or private-browsing storage restrictions cleanly.
  }
}

export function resetSaveData() {
  const fresh = createDefaultSaveData();
  saveGameData(fresh);
  return fresh;
}
