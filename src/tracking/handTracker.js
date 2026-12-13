import { MEDIAPIPE_CONFIG } from '../data/gameConfig.js';
import { assetUrl } from '../utils/assetUrl.js';
import { classifyCameraError, startCameraStream, stopMediaStream } from './camera.js';
import { GestureDetector } from './gestureDetector.js';

/**
 * Manages MediaPipe HandLandmarker lifecycle, webcam frames, simulated test injection,
 * and clean resource teardown outside active gameplay.
 */
export class HandTrackerController {
  constructor(options = {}) {
    this.videoElement = null;
    this.stream = null;
    this.handLandmarker = null;
    this.detector = new GestureDetector(options.gestureConfig);
    this.rafId = null;
    this.isRunning = false;
    this.isDetecting = false;
    this.lastVideoTime = -1;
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

  async initializeModel() {
    if (this.handLandmarker) {
      return this.handLandmarker;
    }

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
      const wrapped = new Error(error?.message || 'Failed to load MediaPipe HandLandmarker');
      wrapped.code = 'model-load-failed';
      throw wrapped;
    }
  }

  /**
   * Requests camera access and initializes MediaPipe Hand Landmarker.
   * @param {HTMLVideoElement} videoElement
   */
  async initializeCameraAndModel(videoElement) {
    this.stopTrackingLoop();
    this.stopCamera();
    this.videoElement = videoElement;

    try {
      const [stream] = await Promise.all([
        startCameraStream(videoElement),
        this.initializeModel(),
      ]);
      this.stream = stream;
      this.mode = 'camera';
      this.detector.reset();
      return { ok: true, mode: 'camera' };
    } catch (error) {
      this.stopCamera();
      this.mode = 'error';
      throw classifyCameraError(error);
    }
  }

  enableFallbackMode() {
    this.stopTrackingLoop();
    this.stopCamera();
    this.mode = 'fallback';
    this.detector.reset();
  }

  attachVideoElement(videoElement) {
    this.videoElement = videoElement;
    if (videoElement && this.stream && videoElement.srcObject !== this.stream) {
      videoElement.srcObject = this.stream;
      videoElement.muted = true;
      videoElement.playsInline = true;
      videoElement.play().catch(() => {});
    }
  }

  async ensureCameraActive(videoElement) {
    if (this.mode === 'fallback') {
      return false;
    }
    this.attachVideoElement(videoElement);
    const tracks = this.stream?.getVideoTracks?.() || [];
    const hasLiveTrack = tracks.some((t) => t.readyState === 'live');
    if (hasLiveTrack && this.handLandmarker) {
      return true;
    }
    await this.initializeCameraAndModel(videoElement);
    return true;
  }

  startTrackingLoop() {
    if (this.isRunning) {
      return;
    }
    this.isRunning = true;
    const tick = () => {
      if (!this.isRunning) {
        return;
      }
      this.#processCurrentVideoFrame();
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  stopTrackingLoop() {
    this.isRunning = false;
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  stopCamera() {
    stopMediaStream(this.stream, this.videoElement);
    this.stream = null;
    this.lastVideoTime = -1;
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
    this.mode = 'uninitialized';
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

    this.isDetecting = true;
    try {
      this.lastVideoTime = currentTime;
      const result = this.handLandmarker.detectForVideo(this.videoElement, nowMs);
      const landmarks = result?.landmarks?.[0] || null;
      const handedness = result?.handednesses?.[0]?.[0]?.categoryName || 'Right';
      const frame = this.detector.processFrame(landmarks, nowMs, handedness);
      this.emit(frame);
    } catch {
      // Skip transient frame errors without crashing loop.
    } finally {
      this.isDetecting = false;
    }
  }
}
