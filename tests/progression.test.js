import { beforeEach, describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels.js';
import { recordLevelCompletion } from '../src/game/progression.js';
import { createDefaultSaveData, loadSaveData } from '../src/services/storageManager.js';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, val) => store.set(key, String(val)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
  };
}

describe('progression and sequential unlocking', () => {
  beforeEach(() => {
    globalThis.localStorage = createMemoryStorage();
  });

  it('unlocks next levels across difficulty boundaries and preserves highest records on replay', () => {
    const saveData = createDefaultSaveData();

    const first = recordLevelCompletion(saveData, {
      level: LEVELS.find((l) => l.id === 'easy-01'),
      score: 1400,
      stars: 2,
      completionTime: 25,
    });
    expect(first.newlyUnlocked).toBe(true);
    expect(first.nextLevelId).toBe('easy-02');
    expect(first.isNewRecord).toBe(true);
    expect(saveData.levels['easy-02'].unlocked).toBe(true);

    // Slower replay keeps previous bestScore, bestTime, and stars
    const slowerReplay = recordLevelCompletion(saveData, {
      level: LEVELS.find((l) => l.id === 'easy-01'),
      score: 900,
      stars: 1,
      completionTime: 45,
    });
    expect(slowerReplay.isNewRecord).toBe(false);
    expect(saveData.levels['easy-01'].bestScore).toBe(1400);
    expect(saveData.levels['easy-01'].stars).toBe(2);
    expect(saveData.levels['easy-01'].bestTime).toBe(25);

    // Completing easy-10 unlocks medium-01; completing medium-10 unlocks hard-01
    const easy10 = recordLevelCompletion(saveData, {
      level: LEVELS.find((l) => l.id === 'easy-10'),
      score: 1200,
      stars: 3,
      completionTime: 30,
    });
    expect(easy10.nextLevelId).toBe('medium-01');
    expect(saveData.levels['medium-01'].unlocked).toBe(true);

    const medium10 = recordLevelCompletion(saveData, {
      level: LEVELS.find((l) => l.id === 'medium-10'),
      score: 2500,
      stars: 3,
      completionTime: 50,
    });
    expect(medium10.nextLevelId).toBe('hard-01');
    expect(saveData.levels['hard-01'].unlocked).toBe(true);

    const reloaded = loadSaveData();
    expect(reloaded.levels['hard-01'].unlocked).toBe(true);
    expect(reloaded.levels['easy-01'].bestScore).toBe(1400);
  });

  it('flags final game completion after Hard Level 10', () => {
    const saveData = createDefaultSaveData();
    const hard10 = recordLevelCompletion(saveData, {
      level: LEVELS.find((l) => l.id === 'hard-10'),
      score: 4500,
      stars: 3,
      completionTime: 95,
    });
    expect(hard10.nextLevelId).toBeNull();
    expect(hard10.isFinalGameComplete).toBe(true);
  });
});
