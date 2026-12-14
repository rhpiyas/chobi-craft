/**
 * Error metadata mapping for browser MediaDevices and MediaPipe camera initialization failures.
 */
export const CAMERA_ERROR_INFO = {
  'permission-denied': {
    title: 'Camera Permission Needed',
    message:
      'Chobi-Craft needs camera permission to track your hand gestures. Please allow camera access in your browser site settings and try again.',
  },
  'no-camera': {
    title: 'No Camera Detected',
    message:
      'No webcam was found on this device. Connect a webcam or switch to Mouse/Touch fallback mode to play.',
  },
  'camera-in-use': {
    title: 'Camera Already In Use',
    message:
      'Another application or browser tab is currently using your camera. Close the other camera app and retry.',
  },
  'unsupported-browser': {
    title: 'Browser Camera API Unsupported',
    message:
      'This browser does not support webcam access (navigator.mediaDevices.getUserMedia). Try a modern desktop Chromium, Firefox, or Safari browser.',
  },
  'insecure-context': {
    title: 'Secure HTTPS Connection Required',
    message:
      'Camera access requires HTTPS (or localhost). Open Chobi-Craft over a secure HTTPS URL to enable hand tracking.',
  },
  'model-load-failed': {
    title: 'Hand Tracking Model Failed to Load',
    message:
      'Could not initialize the local MediaPipe Hand Landmarker model. Check your browser WebGL/WASM support and retry.',
  },
  'camera-error': {
    title: 'Camera Initialization Error',
    message:
      'Unable to start the webcam stream cleanly. Verify your camera connection and retry.',
  },
};

export function isStreamLive(stream) {
  return Boolean(stream?.getVideoTracks?.().some((track) => track.readyState === 'live'));
}

/**
 * Normalizes a DOMException or camera setup failure into a structured error descriptor.
 * @param {unknown} error
 * @returns {{ code: string, title: string, message: string, detail: string }}
 */
export function classifyCameraError(error) {
  const errName = error?.name || '';
  const errMsg = error?.message || String(error || '');
  let code = 'camera-error';

  if (error?.code && CAMERA_ERROR_INFO[error.code]) {
    code = error.code;
  } else if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
    code = 'permission-denied';
  } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
    code = 'no-camera';
  } else if (errName === 'NotReadableError' || errName === 'TrackStartError') {
    code = 'camera-in-use';
  } else if (errName === 'SecurityError') {
    code = 'insecure-context';
  }

  const info = CAMERA_ERROR_INFO[code] || CAMERA_ERROR_INFO['camera-error'];
  return {
    code,
    title: info.title,
    message: info.message,
    detail: errMsg,
  };
}

/**
 * Checks environment prerequisites and requests video-only webcam stream (never audio).
 * @param {HTMLVideoElement} videoElement
 * @param {{ timeoutMs?: number, shouldAbort?: () => boolean }} [options]
 * @returns {Promise<MediaStream>}
 */
export async function startCameraStream(videoElement, options = {}) {
  const timeoutMs = options.timeoutMs ?? 12000;
  const shouldAbort = options.shouldAbort || (() => false);

  if (typeof window !== 'undefined' && window.isSecureContext === false) {
    const err = new Error('Camera access requires a secure HTTPS or localhost context.');
    err.code = 'insecure-context';
    throw err;
  }

  if (
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices ||
    typeof navigator.mediaDevices.getUserMedia !== 'function'
  ) {
    const err = new Error('navigator.mediaDevices.getUserMedia is unavailable.');
    err.code = 'unsupported-browser';
    throw err;
  }

  const streamPromise = navigator.mediaDevices.getUserMedia({
    video: {
      facingMode: 'user',
      width: { ideal: 640 },
      height: { ideal: 480 },
      frameRate: { ideal: 30, max: 60 },
    },
    audio: false,
  });

  let stream;
  try {
    stream = await withTimeout(streamPromise, timeoutMs, 'Timed out waiting for camera access.');
  } catch (err) {
    // The browser may still grant permission after the timeout.
    streamPromise.then((lateStream) => stopMediaStream(lateStream), () => {});
    throw err;
  }

  if (shouldAbort() || !videoElement) {
    stopMediaStream(stream);
    const err = new Error(
      shouldAbort() ? 'Camera initialization superseded.' : 'Missing video element for camera stream.'
    );
    err.code = shouldAbort() ? 'cancelled' : 'camera-error';
    throw err;
  }

  videoElement.srcObject = stream;
  videoElement.muted = true;
  videoElement.playsInline = true;

  try {
    await withTimeout(
      waitForVideoReady(videoElement),
      timeoutMs,
      'Timed out waiting for video frames.'
    );
  } catch (err) {
    stopMediaStream(stream, videoElement);
    throw err;
  }

  if (shouldAbort()) {
    stopMediaStream(stream, videoElement);
    const err = new Error('Camera initialization superseded.');
    err.code = 'cancelled';
    throw err;
  }

  return stream;
}

export function waitForVideoReady(video) {
  return new Promise((resolve, reject) => {
    const isDecoded = () => video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0;

    const finish = () => {
      if (!isDecoded()) {
        return;
      }
      cleanup();
      video
        .play()
        .then(resolve)
        .catch(() => resolve());
    };
    const fail = () => {
      cleanup();
      reject(new Error('Video element failed to load camera stream.'));
    };
    const cleanup = () => {
      video.removeEventListener('loadeddata', finish);
      video.removeEventListener('canplay', finish);
      video.removeEventListener('loadedmetadata', finish);
      video.removeEventListener('error', fail);
    };

    if (isDecoded()) {
      finish();
      return;
    }
    video.addEventListener('loadeddata', finish);
    video.addEventListener('canplay', finish);
    video.addEventListener('loadedmetadata', finish);
    video.addEventListener('error', fail, { once: true });
  });
}

function withTimeout(promise, ms, message) {
  let timerId;
  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => {
      const err = new Error(message);
      err.code = 'camera-error';
      reject(err);
    }, ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    clearTimeout(timerId);
  });
}

/**
 * Stops all active tracks on a MediaStream and detaches any bound video element.
 * @param {MediaStream | null} stream
 * @param {HTMLVideoElement | null} [videoElement]
 */
export function stopMediaStream(stream, videoElement = null) {
  if (stream && typeof stream.getTracks === 'function') {
    for (const track of stream.getTracks()) {
      try {
        track.stop();
      } catch {
        // Ignore already-stopped track cleanup failures.
      }
    }
  }
  if (videoElement && videoElement.srcObject === stream) {
    videoElement.srcObject = null;
  }
}
