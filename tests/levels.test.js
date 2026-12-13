import { describe, expect, it } from 'vitest';
import { LEVELS, getLevelById, getNextLevelId } from '../src/data/levels.js';
import { DIFFICULTIES, MAX_TOTAL_STARS } from '../src/data/gameConfig.js';

describe('Chobi-Craft level configuration', () => {
  it('defines exactly 30 levels across 3 difficulty categories', () => {
    expect(LEVELS).toHaveLength(30);
    expect(LEVELS.filter((l) => l.difficulty === 'easy')).toHaveLength(10);
    expect(LEVELS.filter((l) => l.difficulty === 'medium')).toHaveLength(10);
    expect(LEVELS.filter((l) => l.difficulty === 'hard')).toHaveLength(10);
    expect(LEVELS.length * 3).toBe(MAX_TOTAL_STARS);
  });

  it('assigns exact rows, cols, pieces, and unique image paths per specification', () => {
    const imagePaths = new Set();
    for (const level of LEVELS) {
      expect(level.pieces).toBe(level.rows * level.cols);
      expect(level.goldTime).toBeLessThan(level.silverTime);
      expect(DIFFICULTIES[level.difficulty]).toBeDefined();
      expect(imagePaths.has(level.imagePath)).toBe(false);
      imagePaths.add(level.imagePath);

      if (level.difficulty === 'easy' && level.levelNumber <= 3) {
        expect(level.rows).toBe(2);
        expect(level.cols).toBe(2);
        expect(level.pieces).toBe(4);
      } else if (level.difficulty === 'easy') {
        expect(level.rows).toBe(2);
        expect(level.cols).toBe(3);
        expect(level.pieces).toBe(6);
      } else if (level.difficulty === 'medium') {
        expect(level.rows).toBe(3);
        expect(level.cols).toBe(3);
        expect(level.pieces).toBe(9);
      } else {
        expect(level.rows).toBe(4);
        expect(level.cols).toBe(4);
        expect(level.pieces).toBe(16);
      }
    }
  });

  it('links sequential unlocking across difficulty boundaries', () => {
    expect(getLevelById('easy-01')).not.toBeNull();
    expect(getNextLevelId('easy-10')).toBe('medium-01');
    expect(getNextLevelId('medium-10')).toBe('hard-01');
    expect(getNextLevelId('hard-10')).toBeNull();
  });
});
