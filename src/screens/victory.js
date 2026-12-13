import { DIFFICULTIES, MAX_TOTAL_STARS } from '../data/gameConfig.js';
import { getLevelById } from '../data/levels.js';

function startVictoryConfetti(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return () => {};
  }

  let width = 0;
  let height = 0;
  let rafId = null;

  const colors = ['#fde047', '#38bdf8', '#f472b6', '#4ade80', '#c084fc', '#fb923c'];
  const confetti = Array.from({ length: 84 }, (_, idx) => ({
    x: Math.random(),
    y: -Math.random() * 0.6,
    w: 7 + (idx % 5) * 2,
    h: 5 + (idx % 4) * 2,
    vx: ((idx % 2 === 0 ? 1 : -1) * (20 + (idx % 4) * 14)),
    vy: 110 + (idx % 6) * 28,
    rot: idx * 0.4,
    vRot: (idx % 2 === 0 ? 1 : -1) * 3.2,
    color: colors[idx % colors.length],
  }));

  function resize() {
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  }

  resize();
  window.addEventListener('resize', resize);

  for (const item of confetti) {
    item.px = item.x * width;
    item.py = item.y * height;
  }

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let last = performance.now();

  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ctx.clearRect(0, 0, width, height);

    for (const item of confetti) {
      if (!reducedMotion) {
        item.px += item.vx * dt;
        item.py += item.vy * dt;
        item.rot += item.vRot * dt;
        if (item.py > height + 20) {
          item.py = -20;
          item.px = Math.random() * width;
        }
      }
      ctx.save();
      ctx.translate(item.px, item.py);
      ctx.rotate(item.rot);
      ctx.fillStyle = item.color;
      ctx.fillRect(-item.w / 2, -item.h / 2, item.w, item.h);
      ctx.restore();
    }

    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  rafId = window.requestAnimationFrame(tick);

  return () => {
    window.removeEventListener('resize', resize);
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
    }
  };
}

/**
 * Displays the animated LEVEL COMPLETE! (or Grand Game Completion) victory modal.
 */
export function openVictoryModal(
  container,
  {
    level,
    score,
    stars,
    completionTime,
    previousBestScore,
    isNewRecord,
    nextLevelId,
    totalStars,
    completedCount,
    isFinalGameComplete,
    audioManager,
    onNextLevel,
    onReplay,
    onBackToMap,
  }
) {
  const diff = DIFFICULTIES[level.difficulty];
  const nextLevel = nextLevelId ? getLevelById(nextLevelId) : null;

  const backdrop = document.createElement('div');
  backdrop.className = 'victory-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-labelledby', 'victory-title');

  backdrop.innerHTML = `
    <canvas class="victory-confetti-canvas" aria-hidden="true"></canvas>
    <div class="game-modal-card victory-modal-card">
      ${
        isFinalGameComplete
          ? '<div class="victory-grand-banner">🏆 GRAND MASTER • ALL 30 PUZZLES COMPLETE!</div>'
          : `<div class="level-modal-badge">${diff.label} • Level ${level.levelNumber}</div>`
      }

      <h2 id="victory-title" class="victory-title">
        ${isFinalGameComplete ? 'CHOBI-CRAFT CHAMPION!' : 'LEVEL COMPLETE!'}
      </h2>
      <p class="victory-subtitle">${level.title}</p>

      ${isNewRecord ? '<div class="new-record-pill">NEW PERSONAL RECORD!</div>' : ''}

      <div class="victory-stars-row" aria-label="Earned ${stars} out of 3 stars">
        ${[1, 2, 3]
          .map(
            (idx) =>
              `<span class="victory-star" data-star="${idx}" data-earned="${idx <= stars ? 'true' : 'false'}">★</span>`
          )
          .join('')}
      </div>

      <div class="level-modal-stats">
        <div class="stat-box">
          <span class="stat-label">Final Score</span>
          <strong class="stat-value" id="victory-score-value">${score}</strong>
        </div>
        <div class="stat-box">
          <span class="stat-label">Time</span>
          <strong class="stat-value" id="victory-time-value">${completionTime.toFixed(1)}s</strong>
        </div>
        <div class="stat-box">
          <span class="stat-label">Prev Best</span>
          <strong class="stat-value" id="victory-prev-best">${previousBestScore > 0 ? previousBestScore : '—'}</strong>
        </div>
      </div>

      ${
        isFinalGameComplete
          ? `<div class="victory-grand-stats">
               <span>Total Stars: <strong>${totalStars} / ${MAX_TOTAL_STARS} ★</strong></span>
               <span>Levels Cleared: <strong>${completedCount} / 30</strong></span>
             </div>`
          : ''
      }

      <div class="level-modal-actions">
        ${
          nextLevel
            ? `<button type="button" id="victory-next-btn" class="game-btn-primary">NEXT LEVEL</button>`
            : ''
        }
        <button type="button" id="victory-replay-btn" class="game-btn-secondary">REPLAY</button>
        <button type="button" id="victory-map-btn" class="game-btn-ghost">BACK TO MAP</button>
      </div>
    </div>
  `;

  container.appendChild(backdrop);
  const confettiCanvas = backdrop.querySelector('.victory-confetti-canvas');
  const stopConfetti = confettiCanvas ? startVictoryConfetti(confettiCanvas) : () => {};

  const starTimers = [];
  const starEls = backdrop.querySelectorAll('.victory-star');
  starEls.forEach((el, idx) => {
    if (el.dataset.earned === 'true') {
      const t = window.setTimeout(() => {
        el.classList.add('victory-star--revealed');
        audioManager?.playTone(659.25 + idx * 140, 0.16, 'triangle', 0.25);
      }, 220 + idx * 240);
      starTimers.push(t);
    }
  });

  const cleanup = () => {
    stopConfetti();
    starTimers.forEach((t) => window.clearTimeout(t));
    backdrop.remove();
  };

  backdrop.querySelector('#victory-next-btn')?.addEventListener('click', () => {
    audioManager.playButtonClick();
    cleanup();
    onNextLevel?.(nextLevel);
  });

  backdrop.querySelector('#victory-replay-btn')?.addEventListener('click', () => {
    audioManager.playButtonClick();
    cleanup();
    onReplay?.(level);
  });

  backdrop.querySelector('#victory-map-btn')?.addEventListener('click', () => {
    audioManager.playButtonClick();
    cleanup();
    onBackToMap?.();
  });

  return cleanup;
}
