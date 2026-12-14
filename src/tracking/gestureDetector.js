import { GESTURE_CONFIG } from '../data/gameConfig.js';
import { CursorSmoother, distance2D } from './smoothing.js';

/**
 * Pure landmark-to-gesture interpreter supporting left & right hands, mirrored mapping,
 * scale-normalized pinch detection with hysteresis, and tracking-loss grace handling.
 */
export class GestureDetector {
  constructor(options = {}) {
    this.engageRatio = options.pinchEngageRatio ?? GESTURE_CONFIG.pinchEngageRatio;
    this.releaseRatio = options.pinchReleaseRatio ?? GESTURE_CONFIG.pinchReleaseRatio;
    this.graceMs = options.trackingLossGraceMs ?? GESTURE_CONFIG.trackingLossGraceMs;
    this.confirmFrames = options.confirmFrames ?? 2;
    this.releaseFrames = options.confirmFrames ?? 3;
    this.adaptive = options.cursorSmoothAlpha === undefined;
    this.smoother = new CursorSmoother(
      options.cursorSmoothAlpha ?? GESTURE_CONFIG.cursorSmoothAlpha
    );

    this.isPinching = false;
    this.pendingPinchFrames = 0;
    this.pendingReleaseFrames = 0;
    this.lastSeenMs = null;
    this.trackingState = 'idle'; // 'idle' | 'tracking' | 'grace' | 'lost'
    this.lastCursor = { x: 0.5, y: 0.5 };
  }

  reset() {
    this.isPinching = false;
    this.pendingPinchFrames = 0;
    this.pendingReleaseFrames = 0;
    this.lastSeenMs = null;
    this.trackingState = 'idle';
    this.lastCursor = { x: 0.5, y: 0.5 };
    this.smoother.reset();
  }

  /**
   * Processes one frame of 21 MediaPipe hand landmarks (or null when no hand is detected).
   * @param {Array<{x: number, y: number, z?: number}> | null} landmarks
   * @param {number} nowMs
   * @param {string} [handedness]
   */
  processFrame(landmarks, nowMs = Date.now(), handedness = 'Right') {
    if (!Array.isArray(landmarks) || landmarks.length < 21) {
      return this.#handleMissingHand(nowMs);
    }

    const wrist = landmarks[0];
    const thumbTip = landmarks[4];
    const indexMcp = landmarks[5];
    const indexTip = landmarks[8];
    const middleMcp = landmarks[9];

    const valid = (point) => Number.isFinite(point?.x) && Number.isFinite(point?.y);
    if (!valid(wrist) || !valid(thumbTip) || !valid(indexTip) ||
        (!valid(indexMcp) && !valid(middleMcp))) {
      return this.#handleMissingHand(nowMs);
    }

    // Mirror X coordinate so moving right in front of webcam moves cursor right on screen.
    const mirroredX = Math.max(0, Math.min(1, 1 - indexTip.x));
    const clampedY = Math.max(0, Math.min(1, indexTip.y));
    // Discard stale coordinates after a gap. Keep the grip state independent.
    if (this.trackingState === 'lost' || nowMs - this.lastSeenMs > 150) {
      this.smoother.reset();
    }
    const cursor = this.smoother.update(mirroredX, clampedY, this.adaptive);
    this.lastCursor = cursor;

    // Normalize pinch distance by palm size (wrist -> middle MCP, fallback wrist -> index MCP).
    const palmScale = Math.max(
      0.06,
      valid(middleMcp) ? distance2D(wrist, middleMcp) : 0,
      valid(indexMcp) ? distance2D(wrist, indexMcp) : 0
    );
    const pinchDistance = distance2D(thumbTip, indexTip);
    const pinchRatio = pinchDistance / palmScale;

    const wasPinching = this.isPinching;
    if (!this.isPinching) {
      if (pinchRatio <= this.engageRatio) {
        this.pendingPinchFrames += 1;
        if (this.pendingPinchFrames >= this.confirmFrames) {
          this.isPinching = true;
          this.pendingPinchFrames = 0;
          this.pendingReleaseFrames = 0;
        }
      } else {
        this.pendingPinchFrames = 0;
      }
    } else if (pinchRatio >= this.releaseRatio) {
      this.pendingReleaseFrames += 1;
      if (this.pendingReleaseFrames >= this.releaseFrames) {
        this.isPinching = false;
        this.pendingReleaseFrames = 0;
        this.pendingPinchFrames = 0;
      }
    } else {
      this.pendingReleaseFrames = 0;
    }

    this.lastSeenMs = nowMs;
    this.trackingState = 'tracking';

    return {
      hasHand: true,
      trackingState: 'tracking',
      handedness,
      cursor,
      pinchRatio,
      isPinching: this.isPinching,
      opening: this.pendingReleaseFrames > 0,
      justPinched: !wasPinching && this.isPinching,
      justReleased: wasPinching && !this.isPinching,
      gestureLabel: this.isPinching ? 'Grabbing' : 'Open Hand',
      landmarks,
    };
  }

  #handleMissingHand(nowMs) {
    const elapsedSinceSeen = this.lastSeenMs !== null ? nowMs - this.lastSeenMs : Infinity;
    const withinGrace = this.lastSeenMs !== null && elapsedSinceSeen <= this.graceMs;

    if (withinGrace) {
      this.trackingState = 'grace';
      this.pendingPinchFrames = 0;
      this.pendingReleaseFrames = 0;
      return {
        hasHand: false,
        trackingState: 'grace',
        handedness: null,
        cursor: { ...this.lastCursor },
        pinchRatio: 1,
        isPinching: this.isPinching,
        justPinched: false,
        justReleased: false,
        gestureLabel: 'Stabilizing...',
        landmarks: null,
      };
    }

    const releasedOnLoss = this.isPinching ? this.#clearPinch() : false;
    this.pendingPinchFrames = 0;
    this.pendingReleaseFrames = 0;
    this.trackingState = 'lost';

    return {
      hasHand: false,
      trackingState: 'lost',
      handedness: null,
      cursor: { ...this.lastCursor },
      pinchRatio: 1,
      isPinching: false,
      justPinched: false,
      justReleased: releasedOnLoss,
      gestureLabel: 'No Hand Detected',
      landmarks: null,
    };
  }

  #clearPinch() {
    this.isPinching = false;
    this.pendingPinchFrames = 0;
    this.pendingReleaseFrames = 0;
    return true;
  }
}
