import { beforeEach, describe, expect, it } from 'vitest';
import { MAX_TOTAL_STARS } from '../src/data/gameConfig.js';
import { LEVELS } from '../src/data/levels.js';
import { getPieceRenderRect } from '../src/game/collision.js';
import { recordLevelCompletion } from '../src/game/progression.js';
import { PuzzleEngine } from '../src/game/puzzleEngine.js';
import { evaluateLevelCompletion } from '../src/game/scoring.js';
import { createDefaultSaveData } from '../src/services/storageManager.js';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, val) => store.set(key, String(val)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
  };
}

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width - 1 &&
    a.x + a.width - 1 > b.x &&
    a.y < b.y + b.height - 1 &&
    a.y + a.height - 1 > b.y
  );
}

describe('Comprehensive 30-level campaign & responsive layout verification', () => {
  beforeEach(() => {
    globalThis.localStorage = createMemoryStorage();
  });

  it('completes all 30 levels sequentially from Easy 1 to Hard 10 reaching 90 stars', () => {
    const saveData = createDefaultSaveData();
    let finalSummary = null;

    for (const level of LEVELS) {
      expect(saveData.levels[level.id].unlocked).toBe(true);

      const engine = new PuzzleEngine({
        level,
        image: { width: 960, height: 720 },
        playfieldWidth: 980,
        playfieldHeight: 620,
      });

      expect(engine.pieces).toHaveLength(level.pieces);

      for (const piece of engine.pieces) {
        const rect = getPieceRenderRect(piece, false);
        const grabbed = engine.grabAt(rect.x + rect.width / 2, rect.y + rect.height / 2);
        expect(grabbed).not.toBeNull();
        engine.dragTo(piece.targetX + piece.width / 2, piece.targetY + piece.height / 2);
        const res = engine.releaseActive();
        expect(res.outcome).toBe('snapped');
      }

      expect(engine.isComplete()).toBe(true);

      const evaluation = evaluateLevelCompletion(level.goldTime - 1, level);
      expect(evaluation.stars).toBe(3);
      finalSummary = recordLevelCompletion(saveData, { level, ...evaluation });
    }

    expect(finalSummary.totalStars).toBe(MAX_TOTAL_STARS);
    expect(finalSummary.completedCount).toBe(30);
    expect(finalSummary.isFinalGameComplete).toBe(true);
  });

  it('maintains non-overlapping tray layouts across desktop, tablet, and mobile dimensions', () => {
    const viewports = [
      [1000, 620],
      [700, 580],
      [360, 620],
    ];
    const sampleLevels = [
      LEVELS.find((l) => l.id === 'easy-01'),
      LEVELS.find((l) => l.id === 'easy-10'),
      LEVELS.find((l) => l.id === 'medium-05'),
      LEVELS.find((l) => l.id === 'hard-10'),
    ];

    for (const level of sampleLevels) {
      for (const [w, h] of viewports) {
        const engine = new PuzzleEngine({
          level,
          image: { width: 960, height: 720 },
          playfieldWidth: w,
          playfieldHeight: h,
        });
        const rects = engine.pieces.map((p) => getPieceRenderRect(p, false));
        for (let i = 0; i < rects.length; i += 1) {
          for (let j = i + 1; j < rects.length; j += 1) {
            expect(
              rectsOverlap(rects[i], rects[j]),
              `${level.id} at ${w}x${h} pieces ${i} & ${j} overlapped`
            ).toBe(false);
          }
        }
      }
    }
  });
});
