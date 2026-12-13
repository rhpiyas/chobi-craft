import { DIFFICULTIES } from '../data/gameConfig.js';
import { PuzzleEngine } from '../game/puzzleEngine.js';
import { loadPuzzleImage } from '../services/assetLoader.js';
import { assetUrl } from '../utils/assetUrl.js';

function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

/**
 * Full Game Arena screen managing puzzle initialization, canvas loop,
 * controls (Pause, Restart, Hint, Sound, Back), and pointer/gesture hooks.
 */
export function renderGameArenaScreen(
  root,
  { level, inputMode, handTracker, audioManager, onBackToMap, onLevelComplete }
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
          <div class="metric-pill" id="arena-stars-pill" aria-label="Projected star rating">
            <span class="hud-star hud-star--lit">★</span>
            <span class="hud-star hud-star--lit">★</span>
            <span class="hud-star hud-star--lit">★</span>
          </div>
        </div>

        <div class="arena-hud-controls">
          <button type="button" id="arena-hint-btn" class="hud-ctrl-btn">Hint</button>
          <button type="button" id="arena-pause-btn" class="hud-ctrl-btn">Pause</button>
          <button type="button" id="arena-restart-btn" class="hud-ctrl-btn">Restart</button>
          <button type="button" id="arena-sound-btn" class="hud-ctrl-btn" aria-pressed="${audioManager.isSoundActive() ? 'true' : 'false'}">
            ${audioManager.isSoundActive() ? 'Sound On' : 'Sound Off'}
          </button>
          <button type="button" id="arena-back-btn" class="game-btn-ghost">Back to Map</button>
        </div>
      </header>

      <main class="arena-stage">
        <section class="arena-board-area" id="arena-board-area" aria-label="Puzzle Board Area">
          <canvas id="puzzle-canvas" class="puzzle-canvas"></canvas>
          <div id="arena-feedback-toast" class="arena-feedback-toast" hidden></div>
        </section>

        <aside class="arena-side-panel">
          <div class="arena-cam-card">
            <video id="arena-cam-video" class="arena-cam-video" autoplay muted playsinline></video>
            <canvas id="arena-cam-overlay" class="arena-cam-overlay" width="240" height="180"></canvas>
            <div class="arena-cam-label" id="arena-gesture-label">
              ${inputMode === 'fallback' ? 'Mouse / Touch Mode' : 'Preparing Camera...'}
            </div>
          </div>

          <div class="arena-guide-card">
            <h2>Controls</h2>
            <p id="arena-tracking-badge" class="tracking-status-badge">
              ${inputMode === 'fallback' ? 'Mouse / Touch Ready' : 'Verifying Hand Tracking...'}
            </p>
            <ul class="arena-tips-list">
              <li>Move index finger to aim cursor.</li>
              <li>Pinch thumb &amp; index to grab a piece.</li>
              <li>Release near target slot to snap!</li>
            </ul>
          </div>
        </aside>

        <div id="arena-countdown-overlay" class="countdown-overlay" aria-live="assertive">
          <div id="countdown-number" class="countdown-number">3</div>
        </div>

        <div id="arena-pause-overlay" class="countdown-overlay" hidden>
          <div class="game-modal-card" style="text-align: center;">
            <h2 class="modal-title">Game Paused</h2>
            <p style="margin: 0 0 1.25rem; color: #cbd5e1;">Timer is paused while you take a breather.</p>
            <div class="level-modal-actions">
              <button type="button" id="pause-resume-btn" class="game-btn-primary">RESUME</button>
              <button type="button" id="pause-restart-btn" class="game-btn-secondary">RESTART</button>
              <button type="button" id="pause-map-btn" class="game-btn-ghost">BACK TO MAP</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  `;

  const boardArea = root.querySelector('#arena-board-area');
  const puzzleCanvas = root.querySelector('#puzzle-canvas');
  const videoEl = root.querySelector('#arena-cam-video');
  const trackingBadge = root.querySelector('#arena-tracking-badge');
  const gestureLabel = root.querySelector('#arena-gesture-label');
  const countdownOverlay = root.querySelector('#arena-countdown-overlay');
  const countdownNumber = root.querySelector('#countdown-number');
  const pauseOverlay = root.querySelector('#arena-pause-overlay');
  const timerValue = root.querySelector('#arena-timer-value');
  const progressValue = root.querySelector('#arena-progress-value');
  const feedbackToast = root.querySelector('#arena-feedback-toast');

  const hintBtn = root.querySelector('#arena-hint-btn');
  const pauseBtn = root.querySelector('#arena-pause-btn');
  const restartBtn = root.querySelector('#arena-restart-btn');
  const soundBtn = root.querySelector('#arena-sound-btn');
  const backBtn = root.querySelector('#arena-back-btn');
  const resumeBtn = root.querySelector('#pause-resume-btn');
  const pauseRestartBtn = root.querySelector('#pause-restart-btn');
  const pauseMapBtn = root.querySelector('#pause-map-btn');

  let disposed = false;
  let countdownTimer = null;
  let rafId = null;
  let engine = null;
  let isCountingDown = true;
  let isPaused = false;
  let isCompleted = false;
  let activeElapsedMs = 0;
  let lastFrameTime = performance.now();
  let pointerState = { visible: false, x: 0, y: 0, isPinching: false };
  let toastTimeout = null;

  function showToast(text, kind = 'info') {
    if (!feedbackToast) {
      return;
    }
    feedbackToast.textContent = text;
    feedbackToast.dataset.kind = kind;
    feedbackToast.hidden = false;
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => {
      if (!disposed) {
        feedbackToast.hidden = true;
      }
    }, 1200);
  }

  function syncCanvasDimensions() {
    const width = Math.max(320, boardArea.clientWidth || 720);
    const height = Math.max(320, boardArea.clientHeight || 520);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    puzzleCanvas.width = Math.floor(width * dpr);
    puzzleCanvas.height = Math.floor(height * dpr);
    puzzleCanvas.style.width = `${width}px`;
    puzzleCanvas.style.height = `${height}px`;

    const ctx = puzzleCanvas.getContext('2d');
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (engine) {
      engine.resize(width, height);
    }
  }

  function updateHud() {
    if (!engine) {
      return;
    }
    timerValue.textContent = formatClock(activeElapsedMs / 1000);
    progressValue.textContent = `${engine.getPlacedCount()} / ${level.pieces}`;
  }

  function handleReleaseOutcome(result) {
    if (result.outcome === 'snapped') {
      audioManager.playTone(783.99, 0.12, 'triangle', 0.25, 0);
      audioManager.playTone(1046.5, 0.16, 'triangle', 0.25, 0.06);
      updateHud();
      if (result.completed && !isCompleted) {
        isCompleted = true;
        const elapsedSeconds = Math.max(0.5, activeElapsedMs / 1000);
        if (onLevelComplete) {
          onLevelComplete({ level, elapsedSeconds });
        } else {
          showToast('Puzzle Complete!', 'success');
        }
      }
    } else if (result.outcome === 'incorrect') {
      audioManager.playTone(220, 0.14, 'sawtooth', 0.14, 0);
      showToast('Try another spot!', 'warn');
    }
  }

  function renderLoop(now) {
    if (disposed) {
      return;
    }
    const dt = Math.min(0.1, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    if (engine) {
      if (!isCountingDown && !isPaused && !isCompleted) {
        activeElapsedMs += dt * 1000;
        updateHud();
      }
      engine.stepAnimations(dt);
      const ctx = puzzleCanvas.getContext('2d');
      engine.render(ctx, pointerState);
    }

    rafId = window.requestAnimationFrame(renderLoop);
  }

  function startCountdown() {
    isCountingDown = true;
    countdownOverlay.hidden = false;
    const steps = ['3', '2', '1', 'GO!'];
    let idx = 0;

    const advance = () => {
      if (disposed) {
        return;
      }
      if (idx >= steps.length) {
        countdownOverlay.hidden = true;
        isCountingDown = false;
        lastFrameTime = performance.now();
        return;
      }
      const token = steps[idx];
      countdownNumber.textContent = token;
      audioManager.playTone(
        token === 'GO!' ? 880 : 523.25,
        token === 'GO!' ? 0.2 : 0.1,
        'triangle',
        0.22
      );
      idx += 1;
      countdownTimer = window.setTimeout(advance, token === 'GO!' ? 420 : 560);
    };
    advance();
  }

  async function initArena() {
    syncCanvasDimensions();
    const width = Math.max(320, boardArea.clientWidth || 720);
    const height = Math.max(320, boardArea.clientHeight || 520);

    const [puzzleImg] = await Promise.all([
      loadPuzzleImage(level.imagePath),
      inputMode !== 'fallback'
        ? handTracker
            .ensureCameraActive(videoEl)
            .then(() => {
              if (!disposed) {
                handTracker.startTrackingLoop();
                trackingBadge.textContent = 'Hand Tracking Active';
                gestureLabel.textContent = 'Show Hand';
              }
            })
            .catch(() => {
              if (!disposed) {
                trackingBadge.textContent = 'Mouse / Touch Fallback';
                gestureLabel.textContent = 'Camera Unavailable';
              }
            })
        : Promise.resolve(),
    ]);

    if (disposed) {
      return;
    }

    engine = new PuzzleEngine({
      level,
      image: puzzleImg,
      playfieldWidth: width,
      playfieldHeight: height,
    });
    updateHud();

    window.__CHOBI_ARENA__ = {
      getEngine: () => engine,
      getElapsedMs: () => activeElapsedMs,
    };

    lastFrameTime = performance.now();
    rafId = window.requestAnimationFrame(renderLoop);
    startCountdown();
  }

  function toCanvasCoords(clientX, clientY) {
    const rect = puzzleCanvas.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  }

  const handlePointerDown = (e) => {
    if (!engine || isCountingDown || isPaused || isCompleted) {
      return;
    }
    const { x, y } = toCanvasCoords(e.clientX, e.clientY);
    pointerState = { visible: true, x, y, isPinching: true };
    const grabbed = engine.grabAt(x, y);
    if (grabbed) {
      audioManager.playTone(440, 0.06, 'sine', 0.2);
      puzzleCanvas.setPointerCapture?.(e.pointerId);
    }
  };

  const handlePointerMove = (e) => {
    if (!engine) {
      return;
    }
    const { x, y } = toCanvasCoords(e.clientX, e.clientY);
    pointerState.x = x;
    pointerState.y = y;
    pointerState.visible = true;
    if (isCountingDown || isPaused || isCompleted) {
      return;
    }
    if (engine.activePieceId) {
      engine.dragTo(x, y);
    } else {
      engine.updateHover(x, y);
    }
  };

  const handlePointerUp = (e) => {
    pointerState.isPinching = false;
    if (!engine || isCountingDown || isPaused || isCompleted) {
      return;
    }
    const result = engine.releaseActive();
    handleReleaseOutcome(result);
    puzzleCanvas.releasePointerCapture?.(e.pointerId);
  };

  const resizeObserver =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => syncCanvasDimensions())
      : null;
  resizeObserver?.observe(boardArea);
  window.addEventListener('resize', syncCanvasDimensions);

  puzzleCanvas.addEventListener('pointerdown', handlePointerDown);
  puzzleCanvas.addEventListener('pointermove', handlePointerMove);
  puzzleCanvas.addEventListener('pointerup', handlePointerUp);
  puzzleCanvas.addEventListener('pointercancel', handlePointerUp);

  const togglePause = (forcePause = null) => {
    if (isCountingDown || isCompleted) {
      return;
    }
    isPaused = forcePause !== null ? forcePause : !isPaused;
    pauseOverlay.hidden = !isPaused;
    pauseBtn.textContent = isPaused ? 'Resume' : 'Pause';
    lastFrameTime = performance.now();
  };

  const restartLevel = () => {
    if (!engine) {
      return;
    }
    window.clearTimeout(countdownTimer);
    isPaused = false;
    isCompleted = false;
    pauseOverlay.hidden = true;
    pauseBtn.textContent = 'Pause';
    activeElapsedMs = 0;
    engine.reset();
    updateHud();
    startCountdown();
  };

  hintBtn?.addEventListener('click', () => {
    audioManager.playButtonClick();
    if (!engine || isCountingDown || isPaused || isCompleted) {
      return;
    }
    const hintPiece = engine.triggerHint();
    if (hintPiece) {
      showToast('Look for the glowing target slot!', 'info');
    }
  });

  pauseBtn?.addEventListener('click', () => {
    audioManager.playButtonClick();
    togglePause();
  });

  resumeBtn?.addEventListener('click', () => {
    audioManager.playButtonClick();
    togglePause(false);
  });

  restartBtn?.addEventListener('click', () => {
    audioManager.playButtonClick();
    restartLevel();
  });

  pauseRestartBtn?.addEventListener('click', () => {
    audioManager.playButtonClick();
    restartLevel();
  });

  soundBtn?.addEventListener('click', () => {
    audioManager.unlock();
    const next = !audioManager.isSoundActive();
    audioManager.setAllEnabled(next);
    soundBtn.setAttribute('aria-pressed', next ? 'true' : 'false');
    soundBtn.textContent = next ? 'Sound On' : 'Sound Off';
  });

  const goBack = () => {
    audioManager.playButtonClick();
    onBackToMap();
  };
  backBtn?.addEventListener('click', goBack);
  pauseMapBtn?.addEventListener('click', goBack);

  initArena();

  return () => {
    disposed = true;
    window.clearTimeout(countdownTimer);
    window.clearTimeout(toastTimeout);
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
    }
    resizeObserver?.disconnect();
    window.removeEventListener('resize', syncCanvasDimensions);
    puzzleCanvas.removeEventListener('pointerdown', handlePointerDown);
    puzzleCanvas.removeEventListener('pointermove', handlePointerMove);
    puzzleCanvas.removeEventListener('pointerup', handlePointerUp);
    puzzleCanvas.removeEventListener('pointercancel', handlePointerUp);
    handTracker.stopTrackingLoop();
    handTracker.stopCamera();
    if (window.__CHOBI_ARENA__) {
      delete window.__CHOBI_ARENA__;
    }
  };
}
