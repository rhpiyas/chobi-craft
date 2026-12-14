// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const timeline = [];

vi.mock('../src/services/assetLoader.js', () => ({
  loadPuzzleImage: vi.fn(async () => ({
    width: 800,
    height: 600,
    complete: true,
    naturalWidth: 800,
    naturalHeight: 600,
  })),
}));

vi.mock('../src/tracking/handTracker.js', async () => {
  const { GestureDetector } = await import('../src/tracking/gestureDetector.js');

  class MockHandTrackerController {
    constructor() {
      this.stream = null;
      this.handLandmarker = { close: vi.fn() };
      this.isRunning = false;
      this.videoElement = null;
      this.lastFrame = null;
      this.listeners = new Set();
      this.detector = new GestureDetector();
    }

    currentLevelLabel() {
      return document.querySelector('.arena-level-name')?.textContent || 'none';
    }

    async initializeModel() {
      return this.handLandmarker;
    }

    async initializeCameraAndModel(videoElement) {
      const fakeTrack = { readyState: 'live', stop: vi.fn() };
      this.stream = { getVideoTracks: () => [fakeTrack], getTracks: () => [fakeTrack] };
      this.videoElement = videoElement;
      if (videoElement) {
        videoElement.srcObject = this.stream;
      }
      timeline.push(`initCameraAndModel:${this.currentLevelLabel()}`);
      return { ok: true, mode: 'camera' };
    }

    async ensureCameraActive(videoElement) {
      timeline.push(`ensureCameraActive:${this.currentLevelLabel()}`);
      this.resetGestureState();
      const fakeTrack = { readyState: 'live', stop: vi.fn() };
      this.stream = { getVideoTracks: () => [fakeTrack], getTracks: () => [fakeTrack] };
      this.videoElement = videoElement;
      if (videoElement) {
        videoElement.srcObject = this.stream;
      }
      return { ok: true, mode: 'camera' };
    }

    resetGestureState() {
      this.detector.reset();
      this.lastFrame = null;
    }

    startTrackingLoop() {
      this.isRunning = true;
      timeline.push(`startTrackingLoop:${this.currentLevelLabel()}`);
    }

    stopTrackingLoop() {
      this.isRunning = false;
      timeline.push(`stopTrackingLoop:${this.currentLevelLabel()}`);
    }

    stopCamera() {
      this.stopTrackingLoop();
      this.stream = null;
      if (this.videoElement) {
        this.videoElement.srcObject = null;
      }
      timeline.push(`stopCamera:${this.currentLevelLabel()}`);
    }

    emit(frame) {
      this.lastFrame = frame;
      for (const listener of this.listeners) {
        listener(frame);
      }
    }

    subscribe(listener) {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }

    dispose() {
      this.stopCamera();
      this.listeners.clear();
    }
  }

  return { HandTrackerController: MockHandTrackerController };
});

import { createAppController } from '../src/main.js';

function createStub2DContext() {
  return new Proxy(
    {
      canvas: { width: 900, height: 600 },
      measureText: () => ({ width: 40 }),
      createLinearGradient: () => ({ addColorStop: () => {} }),
      createRadialGradient: () => ({ addColorStop: () => {} }),
    },
    {
      get(target, prop) {
        if (prop in target) {
          return target[prop];
        }
        return () => {};
      },
      set(target, prop, value) {
        target[prop] = value;
        return true;
      },
    }
  );
}

function makeHandLandmarks(px, py, playfieldW, playfieldH, pinching) {
  const normX = 0.08 + (px / playfieldW) * 0.84;
  const normY = 0.08 + (py / playfieldH) * 0.84;
  const rawX = 1 - normX;
  const lm = Array.from({ length: 21 }, () => ({ x: rawX, y: normY + 0.15, z: 0 }));
  lm[0] = { x: rawX, y: Math.min(0.99, normY + 0.35), z: 0 };
  lm[5] = { x: rawX - 0.04, y: normY + 0.1, z: 0 };
  lm[9] = { x: rawX, y: Math.min(0.95, normY + 0.05), z: 0 };
  lm[8] = { x: rawX, y: normY, z: 0 };
  lm[4] = { x: rawX + (pinching ? 0.015 : 0.18), y: normY, z: 0 };
  return lm;
}

async function flushMicrotasks(rounds = 8) {
  for (let i = 0; i < rounds; i += 1) {
    await Promise.resolve();
  }
}

function clickButton(container, label) {
  const target = label.toUpperCase();
  const btn = Array.from(container.querySelectorAll('button')).find((el) =>
    el.textContent.replace(/\s+/g, ' ').trim().toUpperCase().includes(target)
  );
  if (!btn) {
    throw new Error(`Button "${label}" not found inside container`);
  }
  btn.click();
}

function sendSeries(arena, px, py, playfieldW, playfieldH, pinching, frames) {
  for (let i = 0; i < frames; i += 1) {
    vi.advanceTimersByTime(25);
    arena.injectHandFrame(makeHandLandmarks(px, py, playfieldW, playfieldH, pinching), 'Right');
  }
}

function solveCurrentLevelViaGestures() {
  const arena = window.__CHOBI_ARENA__;
  const eng = arena.getEngine();
  const { playfieldW, playfieldH } = eng.layout;
  for (const p of eng.pieces) {
    const sx = p.x + p.width / 2;
    const sy = p.y + p.height / 2;
    const tx = p.targetX + p.width / 2;
    const ty = p.targetY + p.height / 2;
    sendSeries(arena, sx, sy, playfieldW, playfieldH, false, 12);
    sendSeries(arena, sx, sy, playfieldW, playfieldH, true, 3);
    sendSeries(arena, tx, ty, playfieldW, playfieldH, true, 14);
    sendSeries(arena, tx, ty, playfieldW, playfieldH, false, 3);
  }
}

describe('App screen transition & camera cleanup lifecycle ordering', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    timeline.length = 0;
    document.body.innerHTML = '<div id="app"></div>';
    localStorage.clear();
    localStorage.setItem(
      'chobi_craft_save_v1',
      JSON.stringify({
        version: 1,
        currentRegion: 'easy',
        tutorialCompleted: true,
        settings: { musicEnabled: false, sfxEnabled: false, musicVolume: 0.45, sfxVolume: 0.7 },
        levels: {
          'easy-01': { unlocked: true, completed: false, bestScore: 0, bestTime: null, stars: 0 },
        },
      })
    );

    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() =>
      createStub2DContext()
    );
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
      value: 920,
      configurable: true,
    });
    Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
      value: 620,
      configurable: true,
    });
    HTMLElement.prototype.scrollIntoView = vi.fn();
    window.matchMedia = vi.fn(() => ({ matches: true, addEventListener: vi.fn() }));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    delete window.__CHOBI_APP__;
    delete window.__CHOBI_ARENA__;
  });

  it('counts slow frames fully and keeps drag ownership across competing inputs', async () => {
    const root = document.getElementById('app');
    const app = createAppController(root);
    clickButton(root, 'GO TO ARENA');
    clickButton(root, 'ENABLE CAMERA');
    await vi.advanceTimersByTimeAsync(2000);
    root.querySelector('.map-node[data-level-id="easy-01"]').click();
    clickButton(document, 'PLAY');
    await vi.advanceTimersByTimeAsync(3500);

    const arena = window.__CHOBI_ARENA__;
    const engine = arena.getEngine();
    const canvas = root.querySelector('#puzzle-canvas');
    const p = engine.pieces[0];
    const x = p.x + p.width / 2;
    const y = p.y + p.height / 2;
    const pointer = (type, id, clientX = x) => {
      const event = new MouseEvent(type, { clientX, clientY: y });
      Object.defineProperty(event, 'pointerId', { value: id });
      canvas.dispatchEvent(event);
    };
    pointer('pointerdown', 1);
    expect(engine.activePieceId).toBe(p.id);
    const heldX = p.x;
    pointer('pointerdown', 2);
    pointer('pointermove', 2, x + 120);
    pointer('pointerup', 2);
    app.handTracker.emit({ hasHand: true, cursor: { x: 0.5, y: 0.5 }, justPinched: true });
    app.handTracker.emit({ hasHand: true, cursor: { x: 0.5, y: 0.5 }, justReleased: true });
    expect(engine.activePieceId).toBe(p.id);
    expect(p.x).toBe(heldX);
    pointer('pointercancel', 1);
    expect(engine.activePieceId).toBeNull();
    expect(p.locked).toBe(false);

    const before = arena.getElapsedMs();
    const raf = vi.spyOn(window, 'requestAnimationFrame');
    await vi.advanceTimersByTimeAsync(20);
    const render = raf.mock.calls.find(([fn]) => fn.name === 'renderLoop')[0];
    render(performance.now() + 500);
    expect(arena.getElapsedMs() - before).toBeGreaterThanOrEqual(500);

    app.handTracker.emit({ hasHand: false, trackingState: 'lost' });
    expect(root.querySelector('#arena-tracking-lost-overlay').hidden).toBe(false);
    root.querySelector('#arena-restart-btn').click();
    expect(root.querySelector('#arena-tracking-lost-overlay').hidden).toBe(true);
    expect(root.querySelector('#arena-tracking-badge').textContent).toBe('Hand Tracking Active');
    app.destroy();
  });

  it('cleans up previous arena camera and tracking loop strictly BEFORE mounting next arena on Next Level and Replay', async () => {
    const root = document.getElementById('app');
    const app = createAppController(root);

    // Entrance -> Camera Permission -> Adventure Map
    clickButton(root, 'GO TO ARENA');
    clickButton(root, 'ENABLE CAMERA');
    await vi.advanceTimersByTimeAsync(2000);
    await flushMicrotasks();
    expect(root.dataset.screen).toBe('level-map');

    // Start Easy Level 1
    root.querySelector('.map-node[data-level-id="easy-01"]').click();
    clickButton(document, 'PLAY');
    await flushMicrotasks();
    await vi.advanceTimersByTimeAsync(3500);

    expect(root.dataset.screen).toBe('game-arena');
    expect(document.querySelector('.arena-level-name').textContent).toBe('Sunny Apple');
    expect(app.handTracker.isRunning).toBe(true);
    expect(app.handTracker.stream).not.toBeNull();

    // Solve Level 1 -> Victory -> click NEXT LEVEL -> Easy Level 2
    timeline.length = 0;
    solveCurrentLevelViaGestures();
    await vi.advanceTimersByTimeAsync(800);

    clickButton(document, 'NEXT LEVEL');
    await flushMicrotasks();
    await vi.advanceTimersByTimeAsync(3500);

    expect(document.querySelector('.arena-level-name').textContent).toBe('Whiskers the Cat');
    expect(app.handTracker.isRunning).toBe(true);
    expect(app.handTracker.stream).not.toBeNull();

    // Critical invariant: Level 1's cleanup (stopTrackingLoop + stopCamera) ran STRICTLY BEFORE
    // Level 2's ensureCameraActive and startTrackingLoop!
    const stopIdx1 = timeline.indexOf('stopCamera:Sunny Apple');
    const ensureIdx2 = timeline.indexOf('ensureCameraActive:Whiskers the Cat');
    const startIdx2 = timeline.indexOf('startTrackingLoop:Whiskers the Cat');
    expect(stopIdx1).toBeGreaterThanOrEqual(0);
    expect(ensureIdx2).toBeGreaterThan(stopIdx1);
    expect(startIdx2).toBeGreaterThan(ensureIdx2);

    // Now solve Level 2 -> Victory -> click REPLAY -> Easy Level 2 cleanly restarts
    timeline.length = 0;
    solveCurrentLevelViaGestures();
    await vi.advanceTimersByTimeAsync(800);

    clickButton(document, 'REPLAY');
    await flushMicrotasks();
    await vi.advanceTimersByTimeAsync(3500);

    expect(document.querySelector('.arena-level-name').textContent).toBe('Whiskers the Cat');
    expect(app.handTracker.isRunning).toBe(true);
    expect(app.handTracker.stream).not.toBeNull();

    const stopIdxReplay = timeline.indexOf('stopCamera:Whiskers the Cat');
    const ensureIdxReplay = timeline.lastIndexOf('ensureCameraActive:Whiskers the Cat');
    expect(stopIdxReplay).toBeGreaterThanOrEqual(0);
    expect(ensureIdxReplay).toBeGreaterThan(stopIdxReplay);

    app.destroy();
  });
});
