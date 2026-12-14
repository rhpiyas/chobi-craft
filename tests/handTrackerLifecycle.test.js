// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const detectForVideoMock = vi.fn(() => ({ landmarks: [], handednesses: [] }));
const closeMock = vi.fn();
const createFromOptionsMock = vi.fn(async () => ({
  detectForVideo: detectForVideoMock,
  close: closeMock,
}));
const forVisionTasksMock = vi.fn(async () => ({ wasmBase: '/assets/models/wasm' }));

vi.mock('@mediapipe/tasks-vision', () => ({
  FilesetResolver: {
    forVisionTasks: forVisionTasksMock,
  },
  HandLandmarker: {
    createFromOptions: createFromOptionsMock,
  },
}));

import { HandTrackerController } from '../src/tracking/handTracker.js';
import { startCameraStream, waitForVideoReady } from '../src/tracking/camera.js';

function createFakeStream() {
  const track = {
    kind: 'video',
    readyState: 'live',
    stop: vi.fn(() => {
      track.readyState = 'ended';
    }),
  };
  return {
    track,
    getTracks: () => [track],
    getVideoTracks: () => [track],
  };
}

function createFakeVideoElement({
  readyState = 2,
  videoWidth = 640,
  videoHeight = 480,
} = {}) {
  const listeners = new Map();
  return {
    srcObject: null,
    readyState,
    videoWidth,
    videoHeight,
    currentTime: 0.01,
    play: vi.fn(async () => {}),
    load: vi.fn(),
    removeAttribute: vi.fn(),
    addEventListener: vi.fn((event, handler) => {
      if (!listeners.has(event)) {
        listeners.set(event, new Set());
      }
      listeners.get(event).add(handler);
    }),
    removeEventListener: vi.fn((event, handler) => {
      listeners.get(event)?.delete(handler);
    }),
    dispatch(event) {
      for (const handler of listeners.get(event) || []) {
        handler();
      }
    },
  };
}

function createPinchedLandmarks() {
  const lm = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5, z: 0 }));
  lm[0] = { x: 0.5, y: 0.85, z: 0 };
  lm[9] = { x: 0.5, y: 0.55, z: 0 };
  lm[8] = { x: 0.4, y: 0.4, z: 0 };
  lm[4] = { x: 0.42, y: 0.4, z: 0 };
  return lm;
}

describe('HandTrackerController & camera transition lifecycle', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window, 'isSecureContext', { value: true, configurable: true });
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('releases a camera granted after timeout', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const stream = createFakeStream();
    let grant;
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: () => new Promise((resolve) => { grant = resolve; }) },
    });
    const request = startCameraStream(createFakeVideoElement(), { timeoutMs: 20 });
    const timeout = expect(request).rejects.toThrow(/Timed out/);
    await vi.advanceTimersByTimeAsync(21);
    await timeout;
    grant(stream);
    await Promise.resolve();
    expect(stream.track.stop).toHaveBeenCalledOnce();
  });

  it('reports disconnection once and shuts down the loop', async () => {
    const stream = createFakeStream();
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true, value: { getUserMedia: async () => stream },
    });
    const tracker = new HandTrackerController();
    await tracker.ensureCameraActive(createFakeVideoElement());
    stream.track.readyState = 'ended';
    tracker.startTrackingLoop();
    window.requestAnimationFrame.mock.calls.at(-1)[0]();
    expect(tracker.lastFrame.error.message).toMatch(/Reconnect/);
    expect(tracker.isRunning).toBe(false);
    expect(tracker.stream).toBeNull();
  });

  it('reuses initialized MediaPipe model across camera stop and restart cycles and deduplicates concurrent loads', async () => {
    const getUserMedia = vi.fn(async () => createFakeStream());
    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia },
      configurable: true,
    });

    const tracker = new HandTrackerController();
    await Promise.all([tracker.initializeModel(), tracker.initializeModel()]);
    expect(forVisionTasksMock).toHaveBeenCalledTimes(1);
    expect(createFromOptionsMock).toHaveBeenCalledTimes(1);

    const video1 = createFakeVideoElement();
    await tracker.ensureCameraActive(video1);
    expect(getUserMedia).toHaveBeenCalledTimes(1);
    expect(video1.srcObject).toBeTruthy();

    tracker.stopCamera();
    expect(tracker.stream).toBeNull();

    const video2 = createFakeVideoElement();
    await tracker.ensureCameraActive(video2);
    expect(getUserMedia).toHaveBeenCalledTimes(2);
    expect(video2.srcObject).toBeTruthy();
    expect(video2.srcObject.getVideoTracks()[0].readyState).toBe('live');
    expect(createFromOptionsMock).toHaveBeenCalledTimes(1);
  });

  it('reuses a still-live stream cleanly on ensureCameraActive and always resets gesture state', async () => {
    const stream = createFakeStream();
    const getUserMedia = vi.fn(async () => stream);
    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia },
      configurable: true,
    });

    const tracker = new HandTrackerController();
    const video1 = createFakeVideoElement();
    await tracker.initializeCameraAndModel(video1);

    const pinchLm = createPinchedLandmarks();
    tracker.detector.processFrame(pinchLm, 100);
    const pinched = tracker.detector.processFrame(pinchLm, 120);
    tracker.lastFrame = pinched;
    expect(pinched.isPinching).toBe(true);

    const video2 = createFakeVideoElement();
    const res = await tracker.ensureCameraActive(video2);
    expect(res).toEqual({ ok: true, mode: 'camera' });
    expect(getUserMedia).toHaveBeenCalledTimes(1);
    expect(video2.srcObject).toBe(stream);
    expect(tracker.lastFrame).toBeNull();

    const openLm = createPinchedLandmarks();
    openLm[4] = { x: 0.65, y: 0.4, z: 0 };
    const nextState = tracker.detector.processFrame(openLm, 200);
    expect(nextState.isPinching).toBe(false);
    expect(nextState.justReleased).toBe(false);
  });

  it('cancels stale async initialization and stops orphaned camera streams when stopCamera runs mid-init', async () => {
    let resolveCamera;
    const lateStream = createFakeStream();
    const getUserMedia = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveCamera = resolve;
        })
    );
    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia },
      configurable: true,
    });

    const tracker = new HandTrackerController();
    const video = createFakeVideoElement();
    const pendingInit = tracker.initializeCameraAndModel(video);

    tracker.stopCamera();
    resolveCamera(lateStream);

    const result = await pendingInit;
    expect(result).toEqual({ ok: false, cancelled: true });
    expect(lateStream.track.stop).toHaveBeenCalledTimes(1);
    expect(tracker.stream).toBeNull();
  });

  it('retries briefly on transient NotReadableError hardware lock during rapid transitions', async () => {
    const recoveredStream = createFakeStream();
    const hardwareBusyError = Object.assign(new Error('Device in use'), { name: 'NotReadableError' });
    const getUserMedia = vi
      .fn()
      .mockRejectedValueOnce(hardwareBusyError)
      .mockResolvedValueOnce(recoveredStream);
    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia },
      configurable: true,
    });

    const tracker = new HandTrackerController();
    const video = createFakeVideoElement();
    const res = await tracker.initializeCameraAndModel(video);

    expect(res).toEqual({ ok: true, mode: 'camera' });
    expect(getUserMedia).toHaveBeenCalledTimes(2);
    expect(video.srcObject).toBe(recoveredStream);
  });

  it('guarantees strictly monotonic timestamps passed to MediaPipe detectForVideo', async () => {
    const stream = createFakeStream();
    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia: vi.fn(async () => stream) },
      configurable: true,
    });

    const rafCallbacks = [];
    window.requestAnimationFrame.mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });

    let fakeNow = 10_050;
    vi.spyOn(performance, 'now').mockImplementation(() => fakeNow);

    const tracker = new HandTrackerController();
    const video = createFakeVideoElement();
    await tracker.initializeCameraAndModel(video);
    tracker.lastDetectTimestampMs = 15_000;
    tracker.startTrackingLoop();

    // Advance clock and video frames even while raw clock < lastDetectTimestampMs
    fakeNow = 10_050;
    video.currentTime = 0.05;
    rafCallbacks.shift()(fakeNow);
    fakeNow = 10_150;
    video.currentTime = 0.15;
    rafCallbacks.shift()(fakeNow);
    fakeNow = 10_250;
    video.currentTime = 0.25;
    rafCallbacks.shift()(fakeNow);

    expect(detectForVideoMock).toHaveBeenCalledTimes(3);
    const timestamps = detectForVideoMock.mock.calls.map((c) => c[1]);
    expect(timestamps[0]).toBeGreaterThan(15_000);
    for (let i = 1; i < timestamps.length; i += 1) {
      expect(timestamps[i]).toBeGreaterThan(timestamps[i - 1]);
    }
  });

  it('waitForVideoReady resolves only once videoWidth and videoHeight are non-zero', async () => {
    const video = createFakeVideoElement({ readyState: 1, videoWidth: 0, videoHeight: 0 });
    let resolved = false;
    const readyPromise = waitForVideoReady(video, 2000).then(() => {
      resolved = true;
    });

    video.readyState = 1;
    video.dispatch('loadedmetadata');
    await Promise.resolve();
    expect(resolved).toBe(false);

    video.readyState = 2;
    video.videoWidth = 640;
    video.videoHeight = 480;
    video.dispatch('loadeddata');
    await readyPromise;
    expect(resolved).toBe(true);
  });
});
