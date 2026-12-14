import { drawHandSkeletonOverlay } from '../tracking/gestureCursor.js';

/**
 * Mounts the Camera Permission & MediaPipe Hand Landmarker verification screen.
 * @param {HTMLElement} root
 * @param {{
 *   handTracker: import('../tracking/handTracker.js').HandTrackerController,
 *   audioManager: import('../services/audioManager.js').AudioManager,
 *   onReady: () => void,
 *   onUseFallback: () => void,
 *   onBack: () => void,
 * }} options
 * @returns {() => void}
 */
export function renderCameraPermissionScreen(
  root,
  { handTracker, audioManager, onReady, onUseFallback, onBack }
) {
  root.dataset.screen = 'camera-permission';

  root.innerHTML = `
    <main class="camera-screen">
      <section class="camera-card" aria-label="Camera Setup and Hand Tracking">
        <div class="camera-badge-icon" aria-hidden="true">
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
            <circle cx="12" cy="13" r="4"></circle>
          </svg>
        </div>

        <h1 class="camera-title">Hand Tracking Camera Setup</h1>
        <p class="camera-copy">
          Chobi-Craft uses your webcam to track hand movements and pinch gestures in real time
          so you can grab and assemble puzzle pieces touch-free.
        </p>

        <div class="camera-privacy-pill">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
          </svg>
          <span>Local browser processing only • No audio • Never recorded</span>
        </div>

        <div id="camera-preview-box" class="camera-preview-box" hidden>
          <video id="camera-setup-video" class="camera-preview-video" autoplay muted playsinline></video>
          <canvas id="camera-setup-overlay" class="camera-preview-overlay" width="360" height="270"></canvas>
          <div id="camera-tracking-pill" class="camera-preview-pill">Tracking Active</div>
        </div>

        <div id="camera-loader" class="camera-loader" hidden>
          <div class="camera-spinner" aria-hidden="true"></div>
          <p id="camera-loader-text" class="camera-copy" style="margin: 0;">
            Starting camera &amp; loading MediaPipe Hand Landmarker...
          </p>
        </div>

        <div id="camera-error-box" class="camera-error-box" role="alert" hidden>
          <h2 id="camera-error-title"></h2>
          <p id="camera-error-message"></p>
        </div>

        <div class="camera-actions">
          <button type="button" id="camera-enable-btn" class="game-btn-primary">
            ENABLE CAMERA
          </button>
          <button type="button" id="camera-continue-btn" class="game-btn-primary" hidden>
            ENTER ADVENTURE MAP
          </button>
          <button type="button" id="camera-retry-btn" class="game-btn-secondary" hidden>
            RETRY CAMERA
          </button>
          <button type="button" id="camera-fallback-btn" class="game-btn-secondary" hidden>
            PLAY WITH MOUSE / TOUCH
          </button>
          <button type="button" id="camera-back-btn" class="game-btn-ghost">
            BACK
          </button>
        </div>
      </section>
    </main>
  `;

  const previewBox = root.querySelector('#camera-preview-box');
  const videoEl = root.querySelector('#camera-setup-video');
  const overlayCanvas = root.querySelector('#camera-setup-overlay');
  const trackingPill = root.querySelector('#camera-tracking-pill');
  const loaderBox = root.querySelector('#camera-loader');
  const errorBox = root.querySelector('#camera-error-box');
  const errorTitle = root.querySelector('#camera-error-title');
  const errorMessage = root.querySelector('#camera-error-message');

  const enableBtn = root.querySelector('#camera-enable-btn');
  const continueBtn = root.querySelector('#camera-continue-btn');
  const retryBtn = root.querySelector('#camera-retry-btn');
  const fallbackBtn = root.querySelector('#camera-fallback-btn');
  const backBtn = root.querySelector('#camera-back-btn');

  let disposed = false;
  let autoAdvanceTimer = null;

  const unsubscribe = handTracker.subscribe((frame) => {
    if (disposed) {
      return;
    }
    if (frame.error) {
      showErrorState(frame.error);
      return;
    }
    drawHandSkeletonOverlay(overlayCanvas, frame);
    if (trackingPill) {
      trackingPill.textContent = frame.hasHand
        ? `${frame.handedness} Hand: ${frame.gestureLabel}`
        : 'Camera Ready • Show Hand';
    }
  });

  function clearAutoAdvance() {
    if (autoAdvanceTimer !== null) {
      window.clearTimeout(autoAdvanceTimer);
      autoAdvanceTimer = null;
    }
  }

  function showLoadingState() {
    clearAutoAdvance();
    errorBox.hidden = true;
    previewBox.hidden = true;
    loaderBox.hidden = false;
    enableBtn.hidden = true;
    continueBtn.hidden = true;
    retryBtn.hidden = true;
    fallbackBtn.hidden = true;
  }

  function showReadyState() {
    errorBox.hidden = true;
    loaderBox.hidden = true;
    previewBox.hidden = false;
    enableBtn.hidden = true;
    continueBtn.hidden = false;
    retryBtn.hidden = true;
    fallbackBtn.hidden = true;

    handTracker.startTrackingLoop();
    autoAdvanceTimer = window.setTimeout(() => {
      if (!disposed) {
        proceedToMap();
      }
    }, 1100);
  }

  function showErrorState(errInfo) {
    clearAutoAdvance();
    loaderBox.hidden = true;
    previewBox.hidden = true;
    errorBox.hidden = false;
    errorTitle.textContent = errInfo.title;
    errorMessage.textContent = errInfo.message;
    enableBtn.hidden = true;
    continueBtn.hidden = true;
    retryBtn.hidden = false;
    fallbackBtn.hidden = false;
  }

  function proceedToMap() {
    clearAutoAdvance();
    handTracker.stopTrackingLoop();
    // Stop webcam feed while navigating the level map; model stays cached in memory.
    handTracker.stopCamera();
    onReady();
  }

  async function requestCameraSetup() {
    showLoadingState();
    try {
      await handTracker.initializeCameraAndModel(videoEl);
      if (disposed) {
        handTracker.stopCamera();
        return;
      }
      showReadyState();
    } catch (errInfo) {
      if (!disposed) {
        showErrorState(errInfo);
      }
    }
  }

  const handleEnable = () => {
    audioManager.playButtonClick();
    requestCameraSetup();
  };

  const handleRetry = () => {
    audioManager.playButtonClick();
    requestCameraSetup();
  };

  const handleContinue = () => {
    audioManager.playButtonClick();
    proceedToMap();
  };

  const handleFallback = () => {
    audioManager.playButtonClick();
    clearAutoAdvance();
    handTracker.enableFallbackMode();
    onUseFallback();
  };

  const handleBack = () => {
    audioManager.playButtonClick();
    clearAutoAdvance();
    handTracker.stopTrackingLoop();
    handTracker.stopCamera();
    onBack();
  };

  enableBtn?.addEventListener('click', handleEnable);
  retryBtn?.addEventListener('click', handleRetry);
  continueBtn?.addEventListener('click', handleContinue);
  fallbackBtn?.addEventListener('click', handleFallback);
  backBtn?.addEventListener('click', handleBack);

  return () => {
    disposed = true;
    clearAutoAdvance();
    unsubscribe();
    handTracker.stopTrackingLoop();
    enableBtn?.removeEventListener('click', handleEnable);
    retryBtn?.removeEventListener('click', handleRetry);
    continueBtn?.removeEventListener('click', handleContinue);
    fallbackBtn?.removeEventListener('click', handleFallback);
    backBtn?.removeEventListener('click', handleBack);
  };
}
