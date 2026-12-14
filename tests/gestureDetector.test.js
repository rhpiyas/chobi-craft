import { describe, expect, it } from 'vitest';
import { classifyCameraError } from '../src/tracking/camera.js';
import { GestureDetector } from '../src/tracking/gestureDetector.js';

function createLandmarks({ indexX = 0.3, indexY = 0.4, pinchDistance = 0.14 } = {}) {
  const lm = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5, z: 0 }));
  lm[0] = { x: 0.5, y: 0.85, z: 0 }; // wrist
  lm[5] = { x: 0.45, y: 0.58, z: 0 }; // index MCP
  lm[9] = { x: 0.5, y: 0.55, z: 0 }; // middle MCP (palm scale = 0.30)
  lm[8] = { x: indexX, y: indexY, z: 0 }; // index tip
  lm[4] = { x: indexX + pinchDistance, y: indexY, z: 0 }; // thumb tip
  return lm;
}

describe('GestureDetector', () => {
  it('mirrors horizontal coordinates and smooths cursor movement', () => {
    const detector = new GestureDetector({ cursorSmoothAlpha: 0.5 });
    const first = detector.processFrame(createLandmarks({ indexX: 0.2, indexY: 0.4 }), 100);
    expect(first.hasHand).toBe(true);
    expect(first.cursor.x).toBeCloseTo(0.8, 3);
    expect(first.cursor.y).toBeCloseTo(0.4, 3);

    const second = detector.processFrame(createLandmarks({ indexX: 0.4, indexY: 0.6 }), 120);
    // Smooths halfway between 0.8 and 0.6 -> 0.7
    expect(second.cursor.x).toBeCloseTo(0.7, 3);
    expect(second.cursor.y).toBeCloseTo(0.5, 3);
  });

  it('uses normalized pinch ratios with hysteresis for grab and release', () => {
    const detector = new GestureDetector({
      pinchEngageRatio: 0.34,
      pinchReleaseRatio: 0.48,
      confirmFrames: 2,
    });

    // Open hand (0.14 / 0.30 = 0.467)
    let state = detector.processFrame(createLandmarks({ pinchDistance: 0.14 }), 100);
    expect(state.isPinching).toBe(false);

    // Pinch frame 1 (0.06 / 0.30 = 0.20 <= 0.34) -> awaiting confirmation frame
    state = detector.processFrame(createLandmarks({ pinchDistance: 0.06 }), 120);
    expect(state.isPinching).toBe(false);

    // Pinch frame 2 -> engages grab!
    state = detector.processFrame(createLandmarks({ pinchDistance: 0.06 }), 140);
    expect(state.isPinching).toBe(true);
    expect(state.justPinched).toBe(true);

    // Slight finger drift into hysteresis deadband (0.12 / 0.30 = 0.40 < 0.48) -> stays pinched
    state = detector.processFrame(createLandmarks({ pinchDistance: 0.12 }), 160);
    expect(state.isPinching).toBe(true);

    // Separate fingers (>= 0.48) for 2 frames -> releases grab!
    detector.processFrame(createLandmarks({ pinchDistance: 0.16 }), 180);
    state = detector.processFrame(createLandmarks({ pinchDistance: 0.16 }), 200);
    expect(state.isPinching).toBe(false);
    expect(state.justReleased).toBe(true);
  });

  it('supports both left-hand and right-hand frames and releases cleanly on tracking loss', () => {
    const detector = new GestureDetector({ confirmFrames: 1, trackingLossGraceMs: 500 });
    let state = detector.processFrame(createLandmarks({ pinchDistance: 0.05 }), 1000, 'Left');
    expect(state.handedness).toBe('Left');
    expect(state.isPinching).toBe(true);

    state = detector.processFrame(null, 1200);
    expect(state.trackingState).toBe('grace');
    expect(state.justReleased).toBe(false);
    expect(state.isPinching).toBe(true);
    state = detector.processFrame(createLandmarks({ pinchDistance: 0.05 }), 1300, 'Left');
    expect(state.justPinched).toBe(false);
    expect(state.isPinching).toBe(true);

    state = detector.processFrame(null, 1900);
    expect(state.justReleased).toBe(true);
    expect(state.isPinching).toBe(false);
    expect(state.trackingState).toBe('lost');
  });
});

describe('classifyCameraError', () => {
  it('maps browser DOMExceptions to structured error states', () => {
    expect(classifyCameraError({ name: 'NotAllowedError' }).code).toBe('permission-denied');
    expect(classifyCameraError({ name: 'NotFoundError' }).code).toBe('no-camera');
    expect(classifyCameraError({ name: 'NotReadableError' }).code).toBe('camera-in-use');
    expect(classifyCameraError({ name: 'SecurityError' }).code).toBe('insecure-context');
    expect(classifyCameraError({ code: 'model-load-failed' }).code).toBe('model-load-failed');
  });
});

describe('Hand control under noisy tracking', () => {
  it('rejects an isolated spike but follows two consistent large movements', () => {
    const detector = new GestureDetector();
    const left = createLandmarks({ indexX: 0.8 });
    const right = createLandmarks({ indexX: 0.2 });
    detector.processFrame(left, 0);
    expect(detector.processFrame(right, 33).cursor.x).toBeCloseTo(0.2);
    expect(detector.processFrame(left, 66).cursor.x).toBeCloseTo(0.2);
    detector.processFrame(right, 99);
    expect(detector.processFrame(right, 132).cursor.x).toBeGreaterThan(0.7);
  });

  it('keeps a grip through two noisy frames and reacquires without stale cursor lag', () => {
    const detector = new GestureDetector();
    const grip = createLandmarks({ pinchDistance: 0.08 });
    const open = createLandmarks({ pinchDistance: 0.2 });
    detector.processFrame(grip, 0);
    expect(detector.processFrame(grip, 33).justPinched).toBe(true);
    detector.processFrame(open, 66);
    expect(detector.processFrame(open, 99).isPinching).toBe(true);
    expect(detector.processFrame(null, 132).trackingState).toBe('grace');
    const recovered = detector.processFrame(createLandmarks({ indexX: 0.8, pinchDistance: 0.08 }), 350);
    expect(recovered.cursor.x).toBeCloseTo(0.2);
    expect(recovered.isPinching).toBe(true);
    detector.processFrame(open, 380);
    detector.processFrame(open, 410);
    expect(detector.processFrame(open, 440).justReleased).toBe(true);
  });

  it('discards invalid landmarks without corrupting the next valid position', () => {
    const detector = new GestureDetector();
    detector.processFrame(createLandmarks(), 0);
    expect(detector.processFrame(createLandmarks({ indexX: NaN }), 33).trackingState).toBe('grace');
    expect(detector.processFrame(createLandmarks(), 66).cursor.x).toBeCloseTo(0.7);
  });
});
