import { mountPlayerGuide } from './playerGuide.js';
import { GAME_TAGLINE, GAME_TITLE } from '../data/gameConfig.js';
import { assetUrl } from '../utils/assetUrl.js';

const FLOATING_PIECE_COLORS = [
  ['#38bdf8', '#0284c7'],
  ['#fde047', '#f97316'],
  ['#f472b6', '#db2777'],
  ['#6ee7b7', '#059669'],
  ['#c084fc', '#7e22ce'],
  ['#fb923c', '#ea580c'],
];

function createFloatingPieceSvg(index, [light, dark]) {
  return `
    <svg class="floating-piece floating-piece--${index + 1}" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id="fp-${index}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${light}" />
          <stop offset="100%" stop-color="${dark}" />
        </linearGradient>
      </defs>
      <path
        d="M22 26h19a9 9 0 1 1 18 0h19v18a9 9 0 1 1 0 18v18H58a9 9 0 1 0-16 0H22V61a9 9 0 1 1 0-16Z"
        fill="url(#fp-${index})"
        stroke="#0f172a"
        stroke-width="4"
        stroke-linejoin="round"
      />
      <circle cx="40" cy="44" r="5" fill="rgba(255,255,255,0.45)" />
    </svg>
  `;
}

function getSoundIconSvg(enabled) {
  if (enabled) {
    return `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor"></polygon>
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
      </svg>
    `;
  }
  return `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor"></polygon>
      <line x1="23" y1="9" x2="17" y2="15"></line>
      <line x1="17" y1="9" x2="23" y2="15"></line>
    </svg>
  `;
}

function startSparkleParticles(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return () => {};
  }

  let width = 0;
  let height = 0;
  let rafId = null;

  const palette = ['#fde047', '#7dd3fc', '#f9a8d4', '#6ee7b7', '#ffffff'];
  const particles = Array.from({ length: 42 }, (_, idx) => ({
    x: Math.random(),
    y: Math.random(),
    radius: 1.5 + (idx % 4) * 0.9,
    speedY: 0.00045 + (idx % 5) * 0.00018,
    drift: (idx % 2 === 0 ? 1 : -1) * 0.0002,
    phase: idx * 0.65,
    color: palette[idx % palette.length],
  }));

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener('resize', resize);

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  function drawFrame(now) {
    ctx.clearRect(0, 0, width, height);
    const t = now * 0.002;

    for (const p of particles) {
      if (!reducedMotion) {
        p.y -= p.speedY;
        p.x += Math.sin(t + p.phase) * p.drift;
        if (p.y < -0.04) {
          p.y = 1.04;
          p.x = Math.random();
        }
      }
      const alpha = 0.35 + 0.5 * Math.abs(Math.sin(t + p.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x * width, p.y * height, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(drawFrame);
    }
  }

  rafId = window.requestAnimationFrame(drawFrame);

  return () => {
    window.removeEventListener('resize', resize);
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
    }
  };
}

/**
 * Mounts the full-screen animated Chobi-Craft Entrance Screen.
 * @param {HTMLElement} root
 * @param {{ audioManager: import('../services/audioManager.js').AudioManager, onEnterArena: () => void, onSoundChange?: (enabled: boolean) => void }} options
 * @returns {() => void} Cleanup callback
 */
export function renderEntranceScreen(root, { audioManager, onEnterArena, onSoundChange }) {
  root.dataset.screen = 'entrance';
  const soundEnabled = audioManager.isSoundActive();

  root.innerHTML = `
    <main class="entrance-screen">
      <div class="entrance-aurora entrance-aurora--left" aria-hidden="true"></div>
      <div class="entrance-aurora entrance-aurora--right" aria-hidden="true"></div>
      <canvas class="entrance-particles" aria-hidden="true"></canvas>

      <div class="floating-pieces-layer" aria-hidden="true">
        ${FLOATING_PIECE_COLORS.map((pair, idx) => createFloatingPieceSvg(idx, pair)).join('')}
      </div>

      <svg class="entrance-hills" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 140 Q 260 55 560 128 T 1120 112 T 1440 96 L 1440 220 L 0 220 Z" fill="rgba(16, 185, 129, 0.28)" />
        <path d="M0 170 Q 340 105 720 158 T 1440 138 L 1440 220 L 0 220 Z" fill="rgba(15, 23, 42, 0.65)" />
      </svg>

      <div class="entrance-topbar">
        <button
          type="button"
          id="sound-toggle-btn"
          class="sound-toggle-btn"
          aria-pressed="${soundEnabled ? 'true' : 'false'}"
          aria-label="Toggle sound"
        >
          <span class="sound-toggle-icon">${getSoundIconSvg(soundEnabled)}</span>
          <span class="sound-toggle-label">${soundEnabled ? 'Sound On' : 'Sound Off'}</span>
        </button>
      </div>

      <section class="entrance-hero" aria-label="Chobi-Craft Entrance">
        <div class="entrance-logo-wrap">
          <img
            src="${assetUrl('assets/logos/chobi-craft-logo.svg')}"
            alt="Chobi-Craft puzzle emblem"
            class="entrance-logo-img"
            width="220"
            height="140"
          />
        </div>
        <h1 class="entrance-title">${GAME_TITLE}</h1>
        <p class="entrance-tagline">${GAME_TAGLINE}</p>

        <button type="button" id="go-to-arena-btn" class="arena-cta-btn">
          <span>GO TO ARENA</span>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="5" y1="12" x2="19" y2="12"></line>
            <polyline points="12 5 19 12 12 19"></polyline>
          </svg>
        </button>
      </section>
    </main>
  `;

  const removeGuide = mountPlayerGuide(root.querySelector('.entrance-screen'), audioManager);
  const canvas = root.querySelector('.entrance-particles');
  const stopParticles = canvas ? startSparkleParticles(canvas) : () => {};

  const soundBtn = root.querySelector('#sound-toggle-btn');
  const arenaBtn = root.querySelector('#go-to-arena-btn');

  const handleSoundToggle = () => {
    audioManager.unlock();
    const nextState = !audioManager.isSoundActive();
    audioManager.setAllEnabled(nextState);
    if (nextState) {
      audioManager.startMusic('entrance');
      audioManager.playButtonClick();
    }
    soundBtn.setAttribute('aria-pressed', nextState ? 'true' : 'false');
    soundBtn.querySelector('.sound-toggle-icon').innerHTML = getSoundIconSvg(nextState);
    soundBtn.querySelector('.sound-toggle-label').textContent = nextState ? 'Sound On' : 'Sound Off';
    onSoundChange?.(nextState);
  };

  const handleArenaHover = () => {
    audioManager.playButtonHover();
  };

  const handleArenaClick = () => {
    audioManager.unlock();
    audioManager.playButtonClick();
    onEnterArena();
  };

  soundBtn?.addEventListener('click', handleSoundToggle);
  arenaBtn?.addEventListener('mouseenter', handleArenaHover);
  arenaBtn?.addEventListener('click', handleArenaClick);

  return () => {
    removeGuide();
    stopParticles();
    soundBtn?.removeEventListener('click', handleSoundToggle);
    arenaBtn?.removeEventListener('mouseenter', handleArenaHover);
    arenaBtn?.removeEventListener('click', handleArenaClick);
  };
}
