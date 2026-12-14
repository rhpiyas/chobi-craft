import { describe, expect, it, beforeEach } from 'vitest';
import {
  createDefaultSaveData,
  loadSaveData,
  resetSaveData,
  saveGameData,
} from '../src/services/storageManager.js';
import { STORAGE_KEY } from '../src/data/gameConfig.js';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, val) => store.set(key, String(val)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
  };
}

describe('storageManager', () => {
  beforeEach(() => {
    globalThis.localStorage = createMemoryStorage();
  });

  it('initializes with only easy-01 unlocked', () => {
    const data = createDefaultSaveData();
    expect(data.levels['easy-01'].unlocked).toBe(true);
    expect(data.levels['easy-02'].unlocked).toBe(false);
    expect(data.levels['medium-01'].unlocked).toBe(false);
    expect(data.levels['hard-01'].unlocked).toBe(false);
  });

  it('recovers cleanly from corrupted JSON in localStorage', () => {
    globalThis.localStorage.setItem(STORAGE_KEY, '{not-valid-json');
    const loaded = loadSaveData();
    expect(loaded.levels['easy-01'].unlocked).toBe(true);
    expect(loaded.settings.musicEnabled).toBe(true);
  });

  it('persists and resets settings and progress', () => {
    const data = loadSaveData();
    data.settings.musicEnabled = false;
    data.levels['easy-01'].completed = true;
    data.levels['easy-01'].stars = 3;
    data.levels['easy-01'].bestScore = 1800;
    saveGameData(data);

    const reloaded = loadSaveData();
    expect(reloaded.settings.musicEnabled).toBe(false);
    expect(reloaded.levels['easy-01'].stars).toBe(3);

    const reset = resetSaveData();
    expect(reset.levels['easy-01'].completed).toBe(false);
    expect(loadSaveData().levels['easy-01'].bestScore).toBe(0);
  });
});

it('keeps playing when even reading the storage property is blocked', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() { throw new Error('Storage access denied'); },
  });
  try {
    expect(loadSaveData()).toEqual(createDefaultSaveData());
    expect(() => resetSaveData()).not.toThrow();
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  }
});
