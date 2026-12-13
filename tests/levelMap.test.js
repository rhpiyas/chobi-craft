import { describe, expect, it } from 'vitest';
import { findRecommendedLevelId, getTotalEarnedStars } from '../src/screens/levelMap.js';
import { createDefaultSaveData } from '../src/services/storageManager.js';

describe('levelMap helpers', () => {
  it('computes total earned stars and finds the next recommended level', () => {
    const saveData = createDefaultSaveData();
    expect(getTotalEarnedStars(saveData)).toBe(0);
    expect(findRecommendedLevelId(saveData)).toBe('easy-01');

    saveData.levels['easy-01'] = {
      unlocked: true,
      completed: true,
      bestScore: 1500,
      bestTime: 18,
      stars: 3,
    };
    saveData.levels['easy-02'] = {
      unlocked: true,
      completed: false,
      bestScore: 0,
      bestTime: null,
      stars: 0,
    };

    expect(getTotalEarnedStars(saveData)).toBe(3);
    expect(findRecommendedLevelId(saveData)).toBe('easy-02');
  });
});
