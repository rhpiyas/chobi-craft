import { isWithinSnapThreshold } from './collision.js';

/**
 * Maps normalized camera coordinates [0..1] to playfield pixels with a comfortable
 * ergonomic margin so players can easily reach screen corners without leaving webcam view.
 */
export function mapCameraCursorToPlayfield(cursor, playfieldW, playfieldH, edgeMargin = 0.08) {
  const span = Math.max(0.2, 1 - edgeMargin * 2);
  const normX = Math.max(0, Math.min(1, (cursor.x - edgeMargin) / span));
  const normY = Math.max(0, Math.min(1, (cursor.y - edgeMargin) / span));
  return {
    x: normX * playfieldW,
    y: normY * playfieldH,
  };
}

/**
 * Coordinates hand-tracking frame streams with PuzzleEngine actions,
 * tracking-loss auto-pause/resume, and safe release of held pieces.
 */
export class GestureGameplayBridge {
  constructor({ engine, audioManager, onOutcome, onTrackingStateChange }) {
    this.engine = engine;
    this.audioManager = audioManager;
    this.onOutcome = onOutcome;
    this.onTrackingStateChange = onTrackingStateChange;
    this.cursor = { visible: false, x: 0, y: 0, isPinching: false };
    this.trackingPaused = false;
    this.hasSeenHandOnce = false;
    this.holdingByGesture = false;
    this.wasCountingDown = false;
  }

  /**
   * Clears per-round gesture and tracking-loss state (e.g., on level restart).
   */
  reset(frame = null) {
    const wasPaused = this.trackingPaused;
    this.cursor = { visible: false, x: 0, y: 0, isPinching: false };
    this.trackingPaused = false;
    this.hasSeenHandOnce = false;
    this.holdingByGesture = false;
    if (wasPaused) {
      this.onTrackingStateChange?.({ paused: false, state: 'reset', frame });
    }
  }

  /**
   * Processes one GestureDetector output frame during active gameplay.
   */
  handleFrame(frame, { isCountingDown, isManualPaused, isCompleted }) {
    if (!frame || !this.engine?.layout) {
      return;
    }

    if (isCountingDown && !this.wasCountingDown) {
      this.reset(frame);
    }
    this.wasCountingDown = Boolean(isCountingDown);

    if (frame.hasHand) {
      this.hasSeenHandOnce = true;
      if (this.trackingPaused) {
        this.trackingPaused = false;
        this.onTrackingStateChange?.({ paused: false, state: 'tracking', frame });
      }

      const pt = mapCameraCursorToPlayfield(
        frame.cursor,
        this.engine.layout.playfieldW,
        this.engine.layout.playfieldH
      );
      this.cursor = {
        visible: true,
        x: pt.x,
        y: pt.y,
        isPinching: frame.isPinching,
      };

      if (isCountingDown || isManualPaused || isCompleted) {
        return;
      }

      // A pointer already dragging a piece owns it until release.
      if (this.engine.activePieceId && !this.holdingByGesture) return;
      if (frame.justPinched) {
        const grabbed = this.engine.grabAt(pt.x, pt.y);
        if (grabbed) {
          this.holdingByGesture = true;
          this.audioManager?.playGrab?.();
        }
      } else if (frame.isPinching && this.holdingByGesture && this.engine.activePieceId) {
        // Opening the fingers moves the index tip. Preserve an already valid drop.
        const held = this.engine.getPieceById(this.engine.activePieceId);
        if (!frame.opening || !isWithinSnapThreshold(held)) {
          this.engine.dragTo(pt.x, pt.y);
        }
      } else if (frame.justReleased && this.holdingByGesture && this.engine.activePieceId) {
        this.holdingByGesture = false;
        const result = this.engine.releaseActive();
        this.onOutcome?.(result);
      } else {
        if (!frame.isPinching) {
          this.holdingByGesture = false;
        }
        this.engine.updateHover(pt.x, pt.y);
      }
      return;
    }

    // Keep the held piece stationary while the detector waits for reacquisition.
    if (frame.trackingState === 'grace') return;
    // Confirmed loss returns only gesture-held pieces to the tray.
    this.cursor.visible = false;
    this.cursor.isPinching = false;
    if (this.holdingByGesture && this.engine.activePieceId) {
      const active = this.engine.getPieceById(this.engine.activePieceId);
      this.engine.activePieceId = null;
      if (active && !active.locked) {
        active.onBoard = false;
        active.x = active.homeX;
        active.y = active.homeY;
      }
    }
    this.holdingByGesture = false;

    if (
      frame.trackingState === 'lost' &&
      this.hasSeenHandOnce &&
      !isCountingDown &&
      !isCompleted
    ) {
      if (!this.trackingPaused) {
        this.trackingPaused = true;
        this.onTrackingStateChange?.({ paused: true, state: 'lost', frame });
      }
    }
  }
}
