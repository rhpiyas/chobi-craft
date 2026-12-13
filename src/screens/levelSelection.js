import { DIFFICULTIES } from '../data/gameConfig.js';
import { LEVELS } from '../data/levels.js';

function formatTime(seconds) {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0) {
    return '—';
  }
  return `${seconds.toFixed(1)}s`;
}

function getPreviousLevel(level) {
  const idx = LEVELS.findIndex((item) => item.id === level.id);
  return idx > 0 ? LEVELS[idx - 1] : null;
}

/**
 * Displays the animated Level Selection modal over the Adventure Map.
 * Unlocked levels show stats and PLAY; locked levels explain how to unlock them.
 * @param {HTMLElement} container
 * @param {{
 *   level: any,
 *   progress: any,
 *   audioManager: import('../services/audioManager.js').AudioManager,
 *   onPlay: (level: any) => void,
 *   onClose: () => void,
 * }} options
 * @returns {() => void}
 */
export function openLevelSelectionModal(
  container,
  { level, progress, audioManager, onPlay, onClose }
) {
  const diff = DIFFICULTIES[level.difficulty];
  const unlocked = Boolean(progress?.unlocked);
  const stars = progress?.stars || 0;
  const bestScore = progress?.bestScore || 0;
  const bestTime = progress?.bestTime || null;
  const prevLevel = getPreviousLevel(level);
  const prevDiff = prevLevel ? DIFFICULTIES[prevLevel.difficulty] : null;

  const backdrop = document.createElement('div');
  backdrop.className = 'game-modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-labelledby', 'level-modal-title');

  const starsHtml = [1, 2, 3]
    .map(
      (idx) =>
        `<span class="modal-star ${idx <= stars ? 'modal-star--earned' : ''}" aria-hidden="true">★</span>`
    )
    .join('');

  backdrop.innerHTML = `
    <div class="game-modal-card level-modal-card level-modal-card--${level.difficulty}">
      <button type="button" class="modal-close-x" id="level-modal-close-x" aria-label="Close modal">&times;</button>

      <div class="level-modal-badge">${diff.label} • ${diff.regionName}</div>
      <h2 id="level-modal-title" class="level-modal-title">
        Level ${level.levelNumber}: ${level.title}
      </h2>
      <p class="level-modal-theme">${level.theme} • ${level.pieces} Puzzle Pieces (${level.rows}×${level.cols})</p>

      ${
        unlocked
          ? `
        <div class="level-modal-stars" aria-label="Previously earned stars: ${stars} of 3">
          ${starsHtml}
        </div>
        <div class="level-modal-stats">
          <div class="stat-box">
            <span class="stat-label">Best Score</span>
            <strong class="stat-value" id="modal-best-score">${bestScore > 0 ? bestScore : '—'}</strong>
          </div>
          <div class="stat-box">
            <span class="stat-label">Best Time</span>
            <strong class="stat-value" id="modal-best-time">${formatTime(bestTime)}</strong>
          </div>
          <div class="stat-box">
            <span class="stat-label">3★ Target</span>
            <strong class="stat-value">${level.goldTime}s</strong>
          </div>
        </div>
        <div class="level-modal-actions">
          <button type="button" id="level-modal-play-btn" class="game-btn-primary level-play-btn">
            PLAY
          </button>
          <button type="button" id="level-modal-close-btn" class="game-btn-ghost">
            Close
          </button>
        </div>
      `
          : `
        <div class="level-locked-panel">
          <div class="level-locked-icon" aria-hidden="true">🔒</div>
          <p class="level-locked-copy">
            ${
              prevLevel
                ? `Complete <strong>${prevDiff.label} Level ${prevLevel.levelNumber} (${prevLevel.title})</strong> with at least 1 star to unlock this puzzle.`
                : 'Complete the previous level to unlock this puzzle.'
            }
          </p>
        </div>
        <div class="level-modal-actions">
          <button type="button" id="level-modal-close-btn" class="game-btn-secondary">
            Back to Map
          </button>
        </div>
      `
      }
    </div>
  `;

  container.appendChild(backdrop);

  const closeX = backdrop.querySelector('#level-modal-close-x');
  const closeBtn = backdrop.querySelector('#level-modal-close-btn');
  const playBtn = backdrop.querySelector('#level-modal-play-btn');

  const close = () => {
    backdrop.remove();
    onClose?.();
  };

  const handleBackdrop = (e) => {
    if (e.target === backdrop) {
      audioManager.playButtonClick();
      close();
    }
  };
  const handleClose = () => {
    audioManager.playButtonClick();
    close();
  };
  const handlePlay = () => {
    audioManager.playButtonClick();
    backdrop.remove();
    onPlay(level);
  };

  backdrop.addEventListener('click', handleBackdrop);
  closeX?.addEventListener('click', handleClose);
  closeBtn?.addEventListener('click', handleClose);
  playBtn?.addEventListener('click', handlePlay);

  return () => {
    backdrop.removeEventListener('click', handleBackdrop);
    backdrop.remove();
  };
}
