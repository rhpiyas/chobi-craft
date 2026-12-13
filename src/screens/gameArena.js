import { DIFFICULTIES } from '../data/gameConfig.js';
import { assetUrl } from '../utils/assetUrl.js';

/**
 * Phase 5 Game Arena navigation & 3-2-1-GO countdown shell.
 * Ensures timer only starts once tracking readiness & countdown finish.
 */
export function renderGameArenaScreen(
  root,
  { level, inputMode, handTracker, audioManager, onBackToMap }
) {
  const diff = DIFFICULTIES[level.difficulty];
  root.dataset.screen = 'game-arena';

  root.innerHTML = `
    <div class="arena-shell">
      <header class="arena-hud">
        <div class="arena-hud-left">
          <img src="${assetUrl('assets/logos/chobi-craft-logo.svg')}" alt="" width="38" height="24" />
          <div>
            <span class="arena-diff-pill arena-diff-pill--${level.difficulty}">${diff.label} • Level ${level.levelNumber}</span>
            <h1 class="arena-level-name">${level.title}</h1>
          </div>
        </div>

        <div class="arena-hud-metrics">
          <div class="metric-pill">
            <span>Time</span>
            <strong id="arena-timer-value">00:00</strong>
          </div>
          <div class="metric-pill">
            <span>Score</span>
            <strong id="arena-score-value">${diff.baseScore}</strong>
          </div>
          <div class="metric-pill">
            <span>Progress</span>
            <strong id="arena-progress-value">0 / ${level.pieces}</strong>
          </div>
        </div>

        <div class="arena-hud-controls">
          <button type="button" id="arena-back-btn" class="game-btn-ghost">Back to Map</button>
        </div>
      </header>

      <main class="arena-stage">
        <section class="arena-board-area" aria-label="Puzzle Board Area">
          <div class="arena-board-placeholder">
            <p>${level.rows}×${level.cols} Puzzle Board (${level.pieces} pieces)</p>
            <span id="arena-tracking-badge" class="tracking-status-badge">
              ${inputMode === 'fallback' ? 'Mouse / Touch Ready' : 'Verifying Hand Tracking...'}
            </span>
          </div>
        </section>

        <aside class="arena-side-panel">
          <div class="arena-cam-card">
            <video id="arena-cam-video" class="arena-cam-video" autoplay muted playsinline></video>
            <canvas id="arena-cam-overlay" class="arena-cam-overlay" width="240" height="180"></canvas>
            <div class="arena-cam-label" id="arena-gesture-label">
              ${inputMode === 'fallback' ? 'Fallback Mode' : 'Preparing Camera...'}
            </div>
          </div>
        </aside>

        <div id="arena-countdown-overlay" class="countdown-overlay" aria-live="assertive">
          <div id="countdown-number" class="countdown-number">3</div>
        </div>
      </main>
    </div>
  `;

  const videoEl = root.querySelector('#arena-cam-video');
  const trackingBadge = root.querySelector('#arena-tracking-badge');
  const gestureLabel = root.querySelector('#arena-gesture-label');
  const countdownOverlay = root.querySelector('#arena-countdown-overlay');
  const countdownNumber = root.querySelector('#countdown-number');
  const timerValue = root.querySelector('#arena-timer-value');
  const backBtn = root.querySelector('#arena-back-btn');

  let disposed = false;
  let countdownTimer = null;
  let elapsedTimer = null;
  let elapsedSeconds = 0;

  async function initAndRunCountdown() {
    if (inputMode !== 'fallback') {
      try {
        await handTracker.ensureCameraActive(videoEl);
        if (disposed) {
          return;
        }
        handTracker.startTrackingLoop();
        trackingBadge.textContent = 'Hand Tracking Active';
        gestureLabel.textContent = 'Show Hand';
      } catch {
        if (disposed) {
          return;
        }
        trackingBadge.textContent = 'Mouse / Touch Fallback';
        gestureLabel.textContent = 'Camera Unavailable';
      }
    }

    const steps = ['3', '2', '1', 'GO!'];
    let idx = 0;
    const advance = () => {
      if (disposed) {
        return;
      }
      if (idx >= steps.length) {
        countdownOverlay.hidden = true;
        startDemoTimer();
        return;
      }
      const token = steps[idx];
      countdownNumber.textContent = token;
      countdownNumber.dataset.step = token;
      audioManager.playTone(token === 'GO!' ? 880 : 523.25, token === 'GO!' ? 0.2 : 0.1, 'triangle', 0.22);
      idx += 1;
      countdownTimer = window.setTimeout(advance, token === 'GO!' ? 450 : 600);
    };
    advance();
  }

  function startDemoTimer() {
    if (elapsedTimer !== null) {
      return;
    }
    elapsedTimer = window.setInterval(() => {
      elapsedSeconds += 1;
      const mins = String(Math.floor(elapsedSeconds / 60)).padStart(2, '0');
      const secs = String(elapsedSeconds % 60).padStart(2, '0');
      timerValue.textContent = `${mins}:${secs}`;
    }, 1000);
  }

  initAndRunCountdown();

  const handleBack = () => {
    audioManager.playButtonClick();
    onBackToMap();
  };
  backBtn?.addEventListener('click', handleBack);

  return () => {
    disposed = true;
    if (countdownTimer !== null) {
      window.clearTimeout(countdownTimer);
    }
    if (elapsedTimer !== null) {
      window.clearInterval(elapsedTimer);
    }
    handTracker.stopTrackingLoop();
    handTracker.stopCamera();
    backBtn?.removeEventListener('click', handleBack);
  };
}
