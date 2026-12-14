import { MEDIAPIPE_CONFIG } from '../data/gameConfig.js';
import { assetUrl } from '../utils/assetUrl.js';
import {
  classifyCameraError,
  isStreamLive,
  startCameraStream,
  stopMediaStream,
  waitForVideoReady,
} from './camera.js';
import { GestureDetector } from './gestureDetector.js';

function waitMs(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/**
 * Manages MediaPipe HandLandmarker lifecycle, webcam frames, simulated test injection,
 * monotonic frame timestamps, and cancellation-safe resource teardown across transitions.
 */
export class HandTrackerController {
  constructor(options = {}) {
    this.videoElement = null;
    this.stream = null;
    this.handLandmarker = null;
    this.modelInitPromise = null;
    this.detector = new GestureDetector(options.gestureConfig);
    this.rafId = null;
    this.isRunning = false;
    this.isDetecting = false;
    this.lastVideoTime = -1;
    this.lastDetectTimestampMs = 0;
    this.sessionId = 0;
    this.subscribers = new Set();
    this.simulatedProvider = null;
    this.mode = 'uninitialized'; // 'uninitialized' | 'camera' | 'fallback' | 'error'
    this.lastFrame = null;
  }

  subscribe(listener) {
    this.subscribers.add(listener);
    return () => this.subscribers.delete(listener);
  }

  emit(frame) {
    this.lastFrame = frame;
    for (const listener of this.subscribers) {
      listener(frame);
    }
  }

  setSimulatedFrameProvider(providerFn) {
    this.simulatedProvider = typeof providerFn === 'function' ? providerFn : null;
  }

  resetGestureState() {
    this.detector.reset();
    this.lastFrame = null;
  }

  async initializeModel() {
    if (this.handLandmarker) {
      return this.handLandmarker;
    }
    if (this.modelInitPromise) {
      return this.modelInitPromise;
    }

    this.modelInitPromise = (async () => {
      try {
        const visionPkg = await import('@mediapipe/tasks-vision');
        const { FilesetResolver, HandLandmarker } = visionPkg;
        const vision = await FilesetResolver.forVisionTasks(assetUrl(MEDIAPIPE_CONFIG.wasmBasePath));
        const modelAssetPath = assetUrl(MEDIAPIPE_CONFIG.modelAssetPath);

        try {
          this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath,
              delegate: 'GPU',
            },
            runningMode: 'VIDEO',
            numHands: MEDIAPIPE_CONFIG.numHands,
            minHandDetectionConfidence: MEDIAPIPE_CONFIG.minHandDetectionConfidence,
            minHandPresenceConfidence: MEDIAPIPE_CONFIG.minHandPresenceConfidence,
            minTrackingConfidence: MEDIAPIPE_CONFIG.minTrackingConfidence,
          });
        } catch {
          // Fallback smoothly to CPU delegate if WebGL GPU delegate is unavailable.
          this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath,
              delegate: 'CPU',
            },
            runningMode: 'VIDEO',
            numHands: MEDIAPIPE_CONFIG.numHands,
            minHandDetectionConfidence: MEDIAPIPE_CONFIG.minHandDetectionConfidence,
            minHandPresenceConfidence: MEDIAPIPE_CONFIG.minHandPresenceConfidence,
            minTrackingConfidence: MEDIAPIPE_CONFIG.minTrackingConfidence,
          });
        }

        return this.handLandmarker;
      } catch (error) {
        this.modelInitPromise = null;
        const wrapped = new Error(error?.message || 'Failed to load MediaPipe HandLandmarker');
        wrapped.code = 'model-load-failed';
        throw wrapped;
      }
    })();

    return this.modelInitPromise;
  }

  /**
   * Requests camera access and initializes (or reuses) the MediaPipe Hand Landmarker.
   * Uses a session guard so superseded transitions never leak streams or clobber active arenas.
   * @param {HTMLVideoElement} videoElement
   */
  async initializeCameraAndModel(videoElement) {
    this.stopTrackingLoop();
    this.#stopStreamOnly();
    this.sessionId += 1;
    const activeSession = this.sessionId;
    this.videoElement = videoElement;
    this.isDetecting = false;
    this.lastVideoTime = -1;
    this.resetGestureState();

    const shouldAbort = () => activeSession !== this.sessionId;
    const camera = this.#startCameraWithHardwareRetry(videoElement, shouldAbort);

    try {
      const [stream] = await Promise.all([
        camera,
        this.initializeModel(),
      ]);

      if (shouldAbort()) {
        stopMediaStream(stream, videoElement);
        return { ok: false, cancelled: true };
      }

      this.stream = stream;
      this.mode = 'camera';
      this.resetGestureState();
      return { ok: true, mode: 'camera' };
    } catch (error) {
      // Model loading may reject before or after camera permission resolves.
      camera.then((stream) => stopMediaStream(stream, videoElement), () => {});
      if (error?.code === 'cancelled' || shouldAbort()) {
        return { ok: false, cancelled: true };
      }
      this.stopCamera();
      this.mode = 'error';
      throw classifyCameraError(error);
    }
  }

  async #startCameraWithHardwareRetry(videoElement, shouldAbort) {
    try {
      return await startCameraStream(videoElement, { shouldAbort });
    } catch (firstError) {
      const transientHardwareLock =
        !shouldAbort() &&
        (firstError?.name === 'NotReadableError' ||
          firstError?.name === 'TrackStartError' ||
          firstError?.name === 'AbortError');
      if (!transientHardwareLock) {
        throw firstError;
      }
      // Physical webcams occasionally need a brief moment to release capture handles after stop().
      await waitMs(180);
      if (shouldAbort()) {
        const err = new Error('Camera initialization superseded.');
        err.code = 'cancelled';
        throw err;
      }
      return startCameraStream(videoElement, { shouldAbort });
    }
  }

  enableFallbackMode() {
    this.stopTrackingLoop();
    this.stopCamera();
    this.mode = 'fallback';
    this.resetGestureState();
  }

  async attachVideoElement(videoElement) {
    this.videoElement = videoElement;
    this.lastVideoTime = -1;
    if (videoElement && this.stream) {
      if (videoElement.srcObject !== this.stream) {
        videoElement.srcObject = this.stream;
        videoElement.muted = true;
        videoElement.playsInline = true;
      }
      await waitForVideoReady(videoElement);
    }
  }

  async ensureCameraActive(videoElement) {
    if (this.mode === 'fallback') {
      return { ok: false, mode: 'fallback' };
    }
    this.resetGestureState();
    this.isDetecting = false;
    this.lastVideoTime = -1;

    if (isStreamLive(this.stream) && this.handLandmarker) {
      try {
        await this.attachVideoElement(videoElement);
        return { ok: true, mode: 'camera' };
      } catch {
        // Fall through to full re-acquisition if the existing stream failed to decode on the new video element.
      }
    }

    return this.initializeCameraAndModel(videoElement);
  }

  startTrackingLoop() {
    if (this.isRunning) {
      return;
    }
    this.isRunning = true;
    this.failedFrames = 0;
    this.lastFrameAt = performance.now();
    const tick = () => {
      if (!this.isRunning) {
        return;
      }
      this.#processCurrentVideoFrame();
      if (this.isRunning) {
        this.rafId = window.requestAnimationFrame(tick);
      }
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  stopTrackingLoop() {
    this.isRunning = false;
    this.isDetecting = false;
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  #stopStreamOnly() {
    stopMediaStream(this.stream, this.videoElement);
    this.stream = null;
    this.lastVideoTime = -1;
  }

  stopCamera() {
    this.sessionId += 1;
    this.isDetecting = false;
    this.#stopStreamOnly();
    this.videoElement = null;
  }

  dispose() {
    this.stopTrackingLoop();
    this.stopCamera();
    if (this.handLandmarker && typeof this.handLandmarker.close === 'function') {
      try {
        this.handLandmarker.close();
      } catch {
        // Ignore close error on teardown.
      }
    }
    this.handLandmarker = null;
    this.modelInitPromise = null;
    this.mode = 'uninitialized';
  }

  #reportFailure(message) {
    this.stopTrackingLoop();
    this.stopCamera();
    this.mode = 'error';
    this.emit({ hasHand: false, trackingState: 'lost', error: { title: 'Tracking interrupted', message } });
  }

  #processCurrentVideoFrame() {
    const nowMs = performance.now();

    if (this.simulatedProvider) {
      const sim = this.simulatedProvider(nowMs);
      const frame = this.detector.processFrame(
        sim?.landmarks || null,
        nowMs,
        sim?.handedness || 'Right'
      );
      this.emit(frame);
      return;
    }

    if (typeof document !== 'undefined' && document.hidden) {
      this.lastFrameAt = nowMs;
      return;
    }
    if (this.mode === 'camera' && !isStreamLive(this.stream)) {
      this.#reportFailure('Camera frames stopped. Reconnect the camera and retry.');
      return;
    }

    if (this.mode === 'camera' && nowMs - this.lastFrameAt > 5000 &&
        (this.videoElement?.readyState < 2 || this.videoElement?.currentTime === this.lastVideoTime)) {
      this.#reportFailure('Camera frames stopped. Reconnect the camera and retry.');
      return;
    }

    if (
      this.isDetecting ||
      !this.handLandmarker ||
      !this.videoElement ||
      this.videoElement.readyState < 2 ||
      this.videoElement.videoWidth === 0
    ) {
      return;
    }

    const currentTime = this.videoElement.currentTime;
    if (currentTime === this.lastVideoTime) {
      return;
    }

    this.lastFrameAt = nowMs;
    this.isDetecting = true;
    let result;
    try {
      this.lastVideoTime = currentTime;
      const timestampMs = Math.max(Math.floor(nowMs), this.lastDetectTimestampMs + 1);
      this.lastDetectTimestampMs = timestampMs;

      result = this.handLandmarker.detectForVideo(this.videoElement, timestampMs);
      this.failedFrames = 0;
    } catch {
      if (++this.failedFrames >= 10) {
        try {
          this.handLandmarker?.close?.();
        } catch {
          // A broken delegate may already be closed.
        }
        this.handLandmarker = null;
        this.modelInitPromise = null;
        this.#reportFailure('Hand detection stopped. Retry to reload tracking.');
      }
      return;
    } finally {
      this.isDetecting = false;
    }
    const landmarks = result?.landmarks?.[0] || null;
    const handedness = result?.handednesses?.[0]?.[0]?.categoryName || 'Right';
    const frame = this.detector.processFrame(landmarks, nowMs, handedness);
    this.emit(frame);
  }
}
