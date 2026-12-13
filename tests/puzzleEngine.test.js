import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels.js';
import { getPieceRenderRect } from '../src/game/collision.js';
import { PuzzleEngine, shuffleIndices } from '../src/game/puzzleEngine.js';

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width - 1 &&
    a.x + a.width - 1 > b.x &&
    a.y < b.y + b.height - 1 &&
    a.y + a.height - 1 > b.y
  );
}

describe('PuzzleEngine', () => {
  it('generates exact piece counts, unique ids, non-overlapping tray slots, and incomplete initial state for all 30 levels', () => {
    for (const level of LEVELS) {
      const engine = new PuzzleEngine({
        level,
        image: { width: 960, height: 720 },
        playfieldWidth: 960,
        playfieldHeight: 620,
      });

      expect(engine.pieces).toHaveLength(level.pieces);
      expect(engine.isComplete()).toBe(false);
      expect(engine.getPlacedCount()).toBe(0);

      const ids = new Set(engine.pieces.map((p) => p.id));
      expect(ids.size).toBe(level.pieces);

      const trayRects = engine.pieces.map((p) => getPieceRenderRect(p, false));
      for (let i = 0; i < trayRects.length; i += 1) {
        expect(trayRects[i].x).toBeGreaterThanOrEqual(0);
        expect(trayRects[i].y).toBeGreaterThanOrEqual(0);
        for (let j = i + 1; j < trayRects.length; j += 1) {
          expect(rectsOverlap(trayRects[i], trayRects[j])).toBe(false);
        }
      }
    }
  });

  it('never leaves shuffleIndices in identity order', () => {
    const order = shuffleIndices(4, () => 0.99);
    expect(order).toHaveLength(4);
    expect(order.every((v, idx) => v === idx)).toBe(false);
  });

  it('supports grab, drag, smart snap, locked permanence, resize preservation, and completion', () => {
    const level = LEVELS.find((l) => l.id === 'easy-01');
    const engine = new PuzzleEngine({
      level,
      image: { width: 960, height: 720 },
      playfieldWidth: 960,
      playfieldHeight: 620,
    });

    for (const piece of engine.pieces) {
      const rect = getPieceRenderRect(piece, false);
      const grabbed = engine.grabAt(rect.x + rect.width / 2, rect.y + rect.height / 2);
      expect(grabbed?.id).toBe(piece.id);

      // Move near target center
      engine.dragTo(piece.targetX + piece.width / 2 + 4, piece.targetY + piece.height / 2 - 4);
      const res = engine.releaseActive();
      expect(res.outcome).toBe('snapped');
      expect(piece.locked).toBe(true);

      // Locked piece cannot be grabbed again
      const regrab = engine.grabAt(piece.targetX + piece.width / 2, piece.targetY + piece.height / 2);
      expect(regrab).toBeNull();
    }

    expect(engine.isComplete()).toBe(true);

    // Resizing keeps locked pieces aligned with updated target slots
    engine.resize(800, 560);
    for (const piece of engine.pieces) {
      expect(piece.x).toBeCloseTo(piece.targetX, 2);
      expect(piece.y).toBeCloseTo(piece.targetY, 2);
    }
  });
});
