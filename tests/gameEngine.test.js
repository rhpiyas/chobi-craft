import { describe, expect, it, vi } from 'vitest';
import { LEVELS } from '../src/data/levels.js';
import { GestureGameplayBridge, mapCameraCursorToPlayfield } from '../src/game/gameEngine.js';
import { PuzzleEngine } from '../src/game/puzzleEngine.js';

describe('GestureGameplayBridge', () => {
  it('maps normalized mirrored cursor coordinates cleanly within bounds', () => {
    expect(mapCameraCursorToPlayfield({ x: 0.08, y: 0.08 }, 900, 600, 0.08)).toEqual({ x: 0, y: 0 });
    expect(mapCameraCursorToPlayfield({ x: 0.92, y: 0.92 }, 900, 600, 0.08)).toEqual({ x: 900, y: 600 });
  });

  it('grabs, drags, and snaps pieces on gesture frames and auto-pauses cleanly on tracking loss', () => {
    const level = LEVELS.find((l) => l.id === 'easy-01');
    const engine = new PuzzleEngine({
      level,
      image: { width: 960, height: 720 },
      playfieldWidth: 960,
      playfieldHeight: 620,
    });
    const onOutcome = vi.fn();
    const onTrackingStateChange = vi.fn();
    const bridge = new GestureGameplayBridge({
      engine,
      audioManager: null,
      onOutcome,
      onTrackingStateChange,
    });

    const firstPiece = engine.pieces[0];
    const startNormX = 0.08 + ((firstPiece.x + firstPiece.width / 2) / 960) * 0.84;
    const startNormY = 0.08 + ((firstPiece.y + firstPiece.height / 2) / 620) * 0.84;

    // Pinch to grab piece
    bridge.handleFrame(
      {
        hasHand: true,
        trackingState: 'tracking',
        cursor: { x: startNormX, y: startNormY },
        isPinching: true,
        justPinched: true,
        justReleased: false,
      },
      { isCountingDown: false, isManualPaused: false, isCompleted: false }
    );
    expect(engine.activePieceId).toBe(firstPiece.id);

    bridge.handleFrame({ hasHand: false, trackingState: 'grace' }, {});
    expect(engine.activePieceId).toBe(firstPiece.id);
    expect(onTrackingStateChange).not.toHaveBeenCalled();

    // Tracking loss safely returns held piece and triggers tracking pause
    bridge.handleFrame(
      { hasHand: false, trackingState: 'lost', isPinching: false },
      { isCountingDown: false, isManualPaused: false, isCompleted: false }
    );
    expect(engine.activePieceId).toBeNull();
    expect(firstPiece.locked).toBe(false);
    expect(onTrackingStateChange).toHaveBeenCalledWith(expect.objectContaining({ paused: true }));

    // Re-appearing hand resumes automatically
    bridge.handleFrame(
      {
        hasHand: true,
        trackingState: 'tracking',
        cursor: { x: startNormX, y: startNormY },
        isPinching: false,
        justPinched: false,
        justReleased: false,
      },
      { isCountingDown: false, isManualPaused: false, isCompleted: false }
    );
    expect(onTrackingStateChange).toHaveBeenCalledWith(expect.objectContaining({ paused: false }));
  });

  it('clears prior hand-seen and tracking-paused state when countdown restarts', () => {
    const level = LEVELS.find((l) => l.id === 'easy-01');
    const engine = new PuzzleEngine({
      level,
      image: { width: 960, height: 720 },
      playfieldWidth: 960,
      playfieldHeight: 620,
    });
    const onTrackingStateChange = vi.fn();
    const bridge = new GestureGameplayBridge({
      engine,
      audioManager: null,
      onOutcome: vi.fn(),
      onTrackingStateChange,
    });

    // Simulate hand tracked then lost during gameplay -> pauses
    bridge.handleFrame(
      {
        hasHand: true,
        trackingState: 'tracking',
        cursor: { x: 0.5, y: 0.5 },
        isPinching: false,
        justPinched: false,
        justReleased: false,
      },
      { isCountingDown: false, isManualPaused: false, isCompleted: false }
    );
    bridge.handleFrame(
      { hasHand: false, trackingState: 'lost', isPinching: false },
      { isCountingDown: false, isManualPaused: false, isCompleted: false }
    );
    expect(bridge.trackingPaused).toBe(true);

    // Restart enters countdown -> clears trackingPaused and prior hasSeenHandOnce
    bridge.handleFrame(
      { hasHand: false, trackingState: 'lost', isPinching: false },
      { isCountingDown: true, isManualPaused: false, isCompleted: false }
    );
    expect(bridge.trackingPaused).toBe(false);
    expect(bridge.hasSeenHandOnce).toBe(false);
    expect(onTrackingStateChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ paused: false, state: 'reset' })
    );

    // After countdown finishes with still no hand present yet, does not false-pause
    bridge.handleFrame(
      { hasHand: false, trackingState: 'lost', isPinching: false },
      { isCountingDown: false, isManualPaused: false, isCompleted: false }
    );
    expect(bridge.trackingPaused).toBe(false);
  });
});

it('keeps a valid placement if the fingertip moves away while opening', () => {
  const engine = new PuzzleEngine({
    level: LEVELS[0],
    image: { width: 960, height: 720 },
    playfieldWidth: 960,
    playfieldHeight: 620,
  });
  const onOutcome = vi.fn();
  const bridge = new GestureGameplayBridge({ engine, onOutcome });
  const p = engine.pieces[0];
  const point = (x, y) => ({
    x: 0.08 + 0.84 * (x + p.width / 2) / 960,
    y: 0.08 + 0.84 * (y + p.height / 2) / 620,
  });
  const start = point(p.x, p.y);
  const frame = { hasHand: true, isPinching: true, cursor: start };
  bridge.handleFrame({ ...frame, justPinched: true }, {});
  bridge.handleFrame({ ...frame, cursor: point(p.targetX, p.targetY) }, {});
  bridge.handleFrame({ ...frame, opening: true }, {});
  expect(p.locked).toBe(false);
  bridge.handleFrame({ ...frame, isPinching: false, justReleased: true }, {});
  expect(p.locked).toBe(true);
  expect(onOutcome).toHaveBeenCalledOnce();
});
