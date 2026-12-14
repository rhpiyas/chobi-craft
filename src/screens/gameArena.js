import { DIFFICULTIES } from '../data/gameConfig.js';
import { GestureGameplayBridge } from '../game/gameEngine.js';
import { PuzzleEngine } from '../game/puzzleEngine.js';
import { calculateScore, calculateStars, evaluateLevelCompletion } from '../game/scoring.js';
import { formatClock, PuzzleTimer } from '../game/timer.js';
import { loadPuzzleImage } from '../services/assetLoader.js';
import { drawHandSkeletonOverlay } from '../tracking/gestureCursor.js';
import { assetUrl } from '../utils/assetUrl.js';

/**
 * Full Game Arena screen managing puzzle initialization, canvas loop,
 * gesture gameplay bridge, interactive tutorial, tracking-loss pause, and pointer fallback.
 */
export function renderGameArenaScreen(
  root,
  {
    level,
    inputMode,
    showTutorial = false,
    handTracker,
    audioManager,
    onTutorialComplete,
    onSoundChange,
    onUseFallback,
    onBackToMap,
    onLevelComplete,
  }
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
            <h2>Hand Controls</h2>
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

        <div id="arena-tutorial-overlay" class="countdown-overlay" hidden>
          <div class="game-modal-card tutorial-card" role="dialog" aria-modal="true" aria-labelledby="tutorial-title">
            <h2 id="tutorial-title" class="modal-title">How to Play with Gestures</h2>
            <div class="tutorial-steps-grid">
              <div class="tutorial-step">
                <span class="tutorial-step-num">1</span>
                <strong>Move</strong>
                <p>Point your index finger to glide the blue cursor across the tray.</p>
              </div>
              <div class="tutorial-step">
                <span class="tutorial-step-num">2</span>
                <strong>Pinch &amp; Grab</strong>
                <p>Pinch your thumb and index finger together over a piece to pick it up.</p>
              </div>
              <div class="tutorial-step">
                <span class="tutorial-step-num">3</span>
                <strong>Snap &amp; Score</strong>
                <p>Separate your fingers over the matching board slot to lock it in!</p>
              </div>
            </div>
            <div class="level-modal-actions" style="margin-top: 1.2rem;">
              <button type="button" id="tutorial-start-btn" class="game-btn-primary">START PUZZLE</button>
            </div>
          </div>
        </div>

        <div id="arena-countdown-overlay" class="countdown-overlay" aria-live="assertive">
          <div id="countdown-number" class="countdown-number countdown-number--prep">Loading...</div>
        </div>

        <div id="arena-camera-error-overlay" class="countdown-overlay" hidden>
          <div class="game-modal-card" role="alertdialog" aria-modal="true" aria-labelledby="arena-cam-err-title" style="text-align: center;">
            <h2 id="arena-cam-err-title" class="modal-title">Camera Unavailable</h2>
            <p id="arena-cam-err-msg" style="margin: 0 0 1.25rem; color: #cbd5e1;"></p>
            <div class="level-modal-actions">
              <button type="button" id="arena-cam-retry-btn" class="game-btn-primary">RETRY CAMERA</button>
              <button type="button" id="arena-cam-fallback-btn" class="game-btn-secondary">USE MOUSE / TOUCH</button>
              <button type="button" id="arena-cam-back-btn" class="game-btn-ghost">BACK TO MAP</button>
            </div>
          </div>
        </div>

        <div id="arena-tracking-lost-overlay" class="countdown-overlay" hidden>
          <div class="game-modal-card" style="text-align: center;">
            <h2 class="modal-title">Hand Tracking Paused</h2>
            <p style="margin: 0 0 1.2rem; color: #cbd5e1;">
              Hold your hand clearly in front of the camera to resume automatically.
            </p>
            <div class="level-modal-actions">
              <button type="button" id="tracking-resume-fallback-btn" class="game-btn-secondary">
                Use Mouse / Touch
              </button>
            </div>
          </div>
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
  const camOverlay = root.querySelector('#arena-cam-overlay');
  const trackingBadge = root.querySelector('#arena-tracking-badge');
  const gestureLabel = root.querySelector('#arena-gesture-label');
  const tutorialOverlay = root.querySelector('#arena-tutorial-overlay');
  const tutorialStartBtn = root.querySelector('#tutorial-start-btn');
  const countdownOverlay = root.querySelector('#arena-countdown-overlay');
  const countdownNumber = root.querySelector('#countdown-number');
  const cameraErrorOverlay = root.querySelector('#arena-camera-error-overlay');
  const cameraErrTitle = root.querySelector('#arena-cam-err-title');
  const cameraErrMsg = root.querySelector('#arena-cam-err-msg');
  const cameraRetryBtn = root.querySelector('#arena-cam-retry-btn');
  const cameraFallbackBtn = root.querySelector('#arena-cam-fallback-btn');
  const cameraBackBtn = root.querySelector('#arena-cam-back-btn');
  const trackingLostOverlay = root.querySelector('#arena-tracking-lost-overlay');
  const trackingFallbackBtn = root.querySelector('#tracking-resume-fallback-btn');
  const pauseOverlay = root.querySelector('#arena-pause-overlay');
  const timerValue = root.querySelector('#arena-timer-value');
  const scoreValue = root.querySelector('#arena-score-value');
  const starsPill = root.querySelector('#arena-stars-pill');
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
  let gestureBridge = null;
  let unsubscribeTracker = null;
  let isCountingDown = true;
  let isPaused = false;
  let activePointerId = null;
  let interrupted = false;
  let tutorialPending = showTutorial;
  let isTrackingLostPaused = false;
  let isCompleted = false;
  const timer = new PuzzleTimer();
  let lastFrameTime = performance.now();
  let pointerState = { visible: false, x: 0, y: 0, isPinching: false };
  let toastTimeout = null;
  let activeInputMode = inputMode;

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
    const elapsedSec = timer.getElapsedSeconds();
    timerValue.textContent = formatClock(elapsedSec);
    progressValue.textContent = `${engine.getPlacedCount()} / ${level.pieces}`;
    if (scoreValue) {
      const projected =
        isCountingDown || elapsedSec <= 0
          ? diff.baseScore * 2
          : calculateScore(elapsedSec, level);
      scoreValue.textContent = String(projected);
    }
    if (starsPill) {
      const projectedStars = calculateStars(elapsedSec, level);
      const starEls = starsPill.querySelectorAll('.hud-star');
      starEls.forEach((el, idx) => {
        el.classList.toggle('hud-star--lit', idx < projectedStars);
      });
    }
  }

  function handleReleaseOutcome(result) {
    if (result.outcome === 'snapped') {
      audioManager.playCorrectPlace();
      updateHud();
      if (result.completed && !isCompleted) {
        isCompleted = true;
        const elapsedSeconds = timer.stop();
        const evaluation = evaluateLevelCompletion(elapsedSeconds, level);
        if (onLevelComplete) {
          onLevelComplete({ level, ...evaluation });
        } else {
          showToast(`Complete! ${evaluation.score} pts • ${evaluation.stars}★`, 'success');
        }
      }
    } else if (result.outcome === 'incorrect') {
      audioManager.playIncorrectPlace();
      showToast('Try another spot!', 'warn');
    }
  }

  function renderLoop(now) {
    if (disposed) {
      return;
    }
    const dt = Math.max(0, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    if (engine) {
      if (!isCountingDown && !isPaused && !isTrackingLostPaused && !isCompleted) {
        timer.tick(dt);
        updateHud();
      }
      engine.stepAnimations(Math.min(dt, 0.1));
      const ctx = puzzleCanvas.getContext('2d');
      const activeCursor =
        gestureBridge?.cursor?.visible && activeInputMode !== 'fallback'
          ? gestureBridge.cursor
          : pointerState;
      engine.render(ctx, activeCursor);
    }

    rafId = window.requestAnimationFrame(renderLoop);
  }

  function startCountdown() {
    isCountingDown = true;
    timer.reset();
    updateHud();
    countdownOverlay.hidden = false;
    const steps = ['3', '2', '1', 'GO!'];
    let idx = 0;
    countdownNumber.classList.remove('countdown-number--prep');

    const advance = () => {
      if (disposed) {
        return;
      }
      if (idx >= steps.length) {
        countdownOverlay.hidden = true;
        isCountingDown = false;
        timer.start();
        lastFrameTime = performance.now();
        return;
      }
      const token = steps[idx];
      countdownNumber.textContent = token;
      audioManager.playCountdownTick(token === 'GO!');
      idx += 1;
      countdownTimer = window.setTimeout(advance, token === 'GO!' ? 420 : 560);
    };
    advance();
  }

  let arenaDebugApi = null;
  let initAttempt = 0;

  async function initCameraForArena() {
    if (activeInputMode === 'fallback') {
      trackingBadge.textContent = 'Mouse / Touch Ready';
      gestureLabel.textContent = 'Mouse / Touch Mode';
      return true;
    }

    const res = await handTracker.ensureCameraActive(videoEl);
    if (disposed || res?.cancelled) {
      return false;
    }
    if (!res?.ok) {
      throw new Error('Camera unavailable. Retry or use Mouse / Touch.');
    }
    handTracker.startTrackingLoop();
    trackingBadge.textContent = 'Hand Tracking Active';
    gestureLabel.textContent = 'Show Hand';
    return true;
  }

  function showArenaCameraError(errInfo) {
    countdownOverlay.hidden = true;
    cameraErrTitle.textContent = errInfo?.title || 'Camera Initialization Error';
    cameraErrMsg.textContent =
      errInfo?.message || 'Unable to start the webcam stream cleanly. Please retry.';
    cameraErrorOverlay.hidden = false;
    trackingBadge.textContent = 'Camera Error';
    gestureLabel.textContent = 'Retry Needed';
  }

  function finishArenaStartup() {
    if (disposed) {
      return;
    }
    cameraErrorOverlay.hidden = true;
    lastFrameTime = performance.now();
    if (rafId === null) {
      rafId = window.requestAnimationFrame(renderLoop);
    }

    isTrackingLostPaused = false;
    countdownOverlay.hidden = true;
    if (interrupted) {
      interrupted = false;
      if (!isPaused) timer.resume();
    } else if (tutorialPending) {
      isCountingDown = true;
      countdownOverlay.hidden = true;
      tutorialOverlay.hidden = false;
    } else {
      startCountdown();
    }
  }

  async function initArena() {
    initAttempt += 1;
    const currentAttempt = initAttempt;
    syncCanvasDimensions();
    const width = Math.max(320, boardArea.clientWidth || 720);
    const height = Math.max(320, boardArea.clientHeight || 520);

    let puzzleImg = null;
    try {
      puzzleImg = await loadPuzzleImage(level.imagePath);
    } catch {
      if (!disposed && currentAttempt === initAttempt) {
        countdownOverlay.hidden = true;
        cameraErrTitle.textContent = 'Puzzle unavailable';
        cameraErrMsg.textContent = 'Could not load the puzzle image. Please retry.';
        cameraRetryBtn.textContent = 'RETRY PUZZLE';
        cameraFallbackBtn.hidden = true;
        cameraErrorOverlay.hidden = false;
      }
      return;
    }

    if (disposed || currentAttempt !== initAttempt) {
      return;
    }

    engine = new PuzzleEngine({
      level,
      image: puzzleImg,
      playfieldWidth: width,
      playfieldHeight: height,
    });
    updateHud();

    gestureBridge = new GestureGameplayBridge({
      engine,
      audioManager,
      onOutcome: handleReleaseOutcome,
      onTrackingStateChange({ paused, state }) {
        if (disposed || activeInputMode === 'fallback') {
          return;
        }
        isTrackingLostPaused = paused;
        trackingLostOverlay.hidden = !paused;
        if (paused) {
          timer.pause();
          trackingBadge.textContent = 'Hand Lost • Paused';
        } else if (state === 'tracking') {
          if (!isCountingDown && !isPaused && !isCompleted) {
            timer.resume();
          }
          trackingBadge.textContent = 'Hand Tracking Active';
          lastFrameTime = performance.now();
        }
      },
    });

    unsubscribeTracker?.();
    unsubscribeTracker = handTracker.subscribe((frame) => {
      if (disposed) {
        return;
      }
      if (frame.error && !isCompleted) {
        window.clearTimeout(countdownTimer);
        interrupted = !isCountingDown;
        timer.pause();
        cancelDrag();
        gestureBridge.reset();
        isTrackingLostPaused = true;
        trackingLostOverlay.hidden = true;
        tutorialOverlay.hidden = true;
        showArenaCameraError(frame.error);
        return;
      }
      drawHandSkeletonOverlay(camOverlay, frame);
      if (activeInputMode !== 'fallback') {
        gestureLabel.textContent = frame.hasHand
          ? `${frame.handedness}: ${frame.gestureLabel}`
          : frame.gestureLabel;
      }
      gestureBridge.handleFrame(frame, {
        isCountingDown,
        isManualPaused: isPaused,
        isCompleted,
      });
    });

    arenaDebugApi = {
      getEngine: () => engine,
      getElapsedMs: () => timer.getElapsedMs(),
      injectHandFrame(landmarks, handedness = 'Right') {
        const frame = handTracker.detector.processFrame(landmarks, performance.now(), handedness);
        handTracker.emit(frame);
        return frame;
      },
    };
    window.__CHOBI_ARENA__ = arenaDebugApi;

    try {
      const ready = await initCameraForArena();
      if (!ready || disposed || currentAttempt !== initAttempt) {
        return;
      }
      finishArenaStartup();
    } catch (errInfo) {
      if (!disposed && currentAttempt === initAttempt) {
        showArenaCameraError(errInfo);
      }
    }
  }

  function toCanvasCoords(clientX, clientY) {
    const rect = puzzleCanvas.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  }

  const handlePointerDown = (e) => {
    if (!engine || engine.activePieceId || isCountingDown || isPaused || isTrackingLostPaused || isCompleted) {
      return;
    }
    const { x, y } = toCanvasCoords(e.clientX, e.clientY);
    pointerState = { visible: true, x, y, isPinching: true };
    const grabbed = engine.grabAt(x, y);
    if (grabbed) {
      audioManager.playGrab();
      activePointerId = e.pointerId;
      puzzleCanvas.setPointerCapture?.(e.pointerId);
    }
  };

  const handlePointerMove = (e) => {
    if (!engine || (engine.activePieceId && activePointerId !== e.pointerId)) {
      return;
    }
    const { x, y } = toCanvasCoords(e.clientX, e.clientY);
    pointerState.x = x;
    pointerState.y = y;
    pointerState.visible = true;
    if (isCountingDown || isPaused || isTrackingLostPaused || isCompleted) {
      return;
    }
    if (engine.activePieceId) {
      engine.dragTo(x, y);
    } else {
      engine.updateHover(x, y);
    }
  };

  function cancelDrag() {
    activePointerId = null;
    pointerState.isPinching = false;
    if (engine?.activePieceId) {
      const piece = engine.getPieceById(engine.activePieceId);
      engine.activePieceId = null;
      if (piece && !piece.locked) {
        piece.onBoard = false;
        piece.x = piece.homeX;
        piece.y = piece.homeY;
      }
    }
  }

  const handlePointerUp = (e) => {
    if (activePointerId !== e.pointerId) return;
    if (e.type === 'pointercancel' || isPaused || isTrackingLostPaused) {
      cancelDrag();
      return;
    }
    activePointerId = null;
    pointerState.isPinching = false;
    if (!engine || isCountingDown || isPaused || isTrackingLostPaused || isCompleted) {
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
  function resetFrameClock() {
    lastFrameTime = performance.now();
  }
  document.addEventListener('visibilitychange', resetFrameClock);
  window.addEventListener('resize', syncCanvasDimensions);

  puzzleCanvas.addEventListener('pointerdown', handlePointerDown);
  puzzleCanvas.addEventListener('pointermove', handlePointerMove);
  puzzleCanvas.addEventListener('pointerup', handlePointerUp);
  puzzleCanvas.addEventListener('pointercancel', handlePointerUp);

  tutorialStartBtn?.addEventListener('click', () => {
    audioManager.playButtonClick();
    tutorialOverlay.hidden = true;
    tutorialPending = false;
    onTutorialComplete?.();
    startCountdown();
  });

  function useFallback() {
    audioManager.playButtonClick();
    activeInputMode = 'fallback';
    isTrackingLostPaused = false;
    trackingLostOverlay.hidden = true;
    handTracker.enableFallbackMode();
    onUseFallback?.();
    trackingBadge.textContent = 'Mouse / Touch Fallback';
    gestureLabel.textContent = 'Fallback Mode';
    lastFrameTime = performance.now();
  }

  trackingFallbackBtn?.addEventListener('click', () => {
    useFallback();
    if (!isPaused && !isCountingDown && !isCompleted) timer.resume();
  });

  const togglePause = (forcePause = null) => {
    if (isCountingDown || isCompleted) {
      return;
    }
    isPaused = forcePause !== null ? forcePause : !isPaused;
    if (isPaused) {
      cancelDrag();
      timer.pause();
    } else if (!isTrackingLostPaused) {
      timer.resume();
    }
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
    isTrackingLostPaused = false;
    isCompleted = false;
    pauseOverlay.hidden = true;
    trackingLostOverlay.hidden = true;
    pauseBtn.textContent = 'Pause';
    cancelDrag();
    handTracker.resetGestureState();
    gestureBridge.reset();
    if (activeInputMode === 'camera') trackingBadge.textContent = 'Hand Tracking Active';
    timer.reset();
    engine.reset();
    updateHud();
    startCountdown();
  };

  cameraRetryBtn?.addEventListener('click', async () => {
    audioManager.playButtonClick();
    cameraErrorOverlay.hidden = true;
    if (!engine) {
      cameraRetryBtn.textContent = 'RETRY CAMERA';
      cameraFallbackBtn.hidden = false;
      countdownOverlay.hidden = false;
      initArena();
      return;
    }
    countdownNumber.textContent = 'Connecting Camera...';
    countdownNumber.classList.add('countdown-number--prep');
    countdownOverlay.hidden = false;
    const retryAttempt = ++initAttempt;
    try {
      const ready = await initCameraForArena();
      if (!ready || disposed || retryAttempt !== initAttempt) {
        return;
      }
      finishArenaStartup();
    } catch (errInfo) {
      if (!disposed && retryAttempt === initAttempt) {
        showArenaCameraError(errInfo);
      }
    }
  });

  cameraFallbackBtn?.addEventListener('click', () => {
    useFallback();
    finishArenaStartup();
  });

  hintBtn?.addEventListener('click', () => {
    audioManager.playButtonClick();
    if (!engine || isCountingDown || isPaused || isTrackingLostPaused || isCompleted) {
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
    onSoundChange?.(next);
    soundBtn.setAttribute('aria-pressed', next ? 'true' : 'false');
    soundBtn.textContent = next ? 'Sound On' : 'Sound Off';
  });

  const goBack = () => {
    audioManager.playButtonClick();
    onBackToMap();
  };
  backBtn?.addEventListener('click', goBack);
  pauseMapBtn?.addEventListener('click', goBack);
  cameraBackBtn?.addEventListener('click', goBack);

  initArena();

  return () => {
    disposed = true;
    initAttempt += 1;
    window.clearTimeout(countdownTimer);
    window.clearTimeout(toastTimeout);
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
    }
    unsubscribeTracker?.();
    resizeObserver?.disconnect();
    document.removeEventListener('visibilitychange', resetFrameClock);
    window.removeEventListener('resize', syncCanvasDimensions);
    puzzleCanvas.removeEventListener('pointerdown', handlePointerDown);
    puzzleCanvas.removeEventListener('pointermove', handlePointerMove);
    puzzleCanvas.removeEventListener('pointerup', handlePointerUp);
    puzzleCanvas.removeEventListener('pointercancel', handlePointerUp);
    handTracker.stopTrackingLoop();
    handTracker.stopCamera();
    if (arenaDebugApi && window.__CHOBI_ARENA__ === arenaDebugApi) {
      delete window.__CHOBI_ARENA__;
    }
  };
}
