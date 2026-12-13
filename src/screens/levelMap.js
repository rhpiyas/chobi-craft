import { DIFFICULTIES, MAX_TOTAL_STARS } from '../data/gameConfig.js';
import { LEVELS } from '../data/levels.js';
import { assetUrl } from '../utils/assetUrl.js';
import { renderCrystalScenery, renderForestScenery, renderMeadowScenery } from './mapScenery.js';
import { openSettingsModal } from './settings.js';

const REGION_LIST = [
  { key: 'easy', renderer: renderMeadowScenery },
  { key: 'medium', renderer: renderForestScenery },
  { key: 'hard', renderer: renderCrystalScenery },
];

// Smooth double-S curve coordinates (%) giving every node generous diagonal clearance.
const NODE_X_CURVE = [48, 76, 52, 24, 44, 74, 52, 24, 36, 54];

function buildRegionPositions(levels) {
  const topOffsetPct = 11;
  const stepYPct = 8.9;
  return levels.map((level, idx) => ({
    level,
    xPct: NODE_X_CURVE[idx % NODE_X_CURVE.length],
    yPct: topOffsetPct + idx * stepYPct,
  }));
}

function renderStarsMarkup(stars) {
  return [1, 2, 3]
    .map(
      (idx) =>
        `<span class="node-star ${idx <= stars ? 'node-star--earned' : ''}" aria-hidden="true">★</span>`
    )
    .join('');
}

function buildWindingPathSvg(positions, { hasPrevRegion, hasNextRegion }) {
  if (positions.length < 2) {
    return '';
  }

  const pts = positions.map((pos) => ({
    x: pos.xPct * 10,
    y: pos.yPct * 9.8,
  }));

  const first = pts[0];
  const last = pts[pts.length - 1];

  let fullPath = hasPrevRegion
    ? `M 500 0 C 500 ${first.y * 0.5}, ${first.x} ${first.y * 0.5}, ${first.x} ${first.y}`
    : `M ${first.x} ${first.y}`;

  for (let i = 1; i < pts.length; i += 1) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const midY = (prev.y + curr.y) / 2;
    fullPath += ` C ${prev.x} ${midY}, ${curr.x} ${midY}, ${curr.x} ${curr.y}`;
  }

  if (hasNextRegion) {
    const midEndY = (last.y + 980) / 2;
    fullPath += ` C ${last.x} ${midEndY}, 500 ${midEndY}, 500 980`;
  }

  return `
    <svg class="region-path-svg" viewBox="0 0 1000 980" preserveAspectRatio="none" aria-hidden="true">
      <path d="${fullPath}" fill="none" stroke="rgba(15, 23, 42, 0.52)" stroke-width="26" stroke-linecap="round" />
      <path d="${fullPath}" fill="none" stroke="#fef3c7" stroke-width="14" stroke-linecap="round" stroke-dasharray="18 16" opacity="0.88" />
    </svg>
  `;
}

export function getTotalEarnedStars(saveData) {
  return LEVELS.reduce((sum, level) => sum + (saveData.levels[level.id]?.stars || 0), 0);
}

export function findRecommendedLevelId(saveData) {
  const nextPlayable = LEVELS.find((lvl) => {
    const state = saveData.levels[lvl.id];
    return state?.unlocked && !state?.completed;
  });
  if (nextPlayable) {
    return nextPlayable.id;
  }
  const unlockedLevels = LEVELS.filter((lvl) => saveData.levels[lvl.id]?.unlocked);
  return unlockedLevels[unlockedLevels.length - 1]?.id || 'easy-01';
}

/**
 * Mounts the continuous 3-region Adventure Level Map home screen.
 * @param {HTMLElement} root
 * @param {{
 *   saveData: any,
 *   inputMode: 'camera' | 'fallback',
 *   newlyUnlockedId?: string | null,
 *   audioManager: import('../services/audioManager.js').AudioManager,
 *   onSelectLevel: (level: any) => void,
 *   onSaveSettings: () => void,
 *   onResetProgress: () => void,
 *   onBackToEntrance: () => void,
 * }} options
 * @returns {() => void}
 */
export function renderLevelMapScreen(
  root,
  {
    saveData,
    inputMode,
    newlyUnlockedId = null,
    audioManager,
    onSelectLevel,
    onSaveSettings,
    onResetProgress,
    onBackToEntrance,
  }
) {
  root.dataset.screen = 'level-map';
  const totalStars = getTotalEarnedStars(saveData);
  const recommendedId = findRecommendedLevelId(saveData);
  let closeSettings = null;

  const regionsHtml = REGION_LIST.map(({ key, renderer }, regionIdx) => {
    const diff = DIFFICULTIES[key];
    const regionLevels = LEVELS.filter((lvl) => lvl.difficulty === key);
    const positioned = buildRegionPositions(regionLevels);
    const hasPrevRegion = regionIdx > 0;
    const hasNextRegion = regionIdx < REGION_LIST.length - 1;

    const nodesHtml = positioned
      .map(({ level, xPct, yPct }) => {
        const progress = saveData.levels[level.id] || {
          unlocked: false,
          completed: false,
          stars: 0,
        };
        const isCurrent = level.id === recommendedId;
        const isJustUnlocked = level.id === newlyUnlockedId;
        const stateClass = !progress.unlocked
          ? 'map-node--locked'
          : progress.completed
            ? 'map-node--completed'
            : 'map-node--available';

        return `
          <button
            type="button"
            class="map-node ${stateClass} ${isCurrent ? 'map-node--current' : ''} ${isJustUnlocked ? 'map-node--just-unlocked' : ''}"
            data-level-id="${level.id}"
            data-difficulty="${level.difficulty}"
            style="left: ${xPct}%; top: ${yPct}%;"
            aria-label="${diff.label} Level ${level.levelNumber}: ${level.title} (${!progress.unlocked ? 'Locked' : progress.completed ? `Completed, ${progress.stars} stars` : 'Available'})"
          >
            ${isCurrent ? '<span class="node-pointer-badge" aria-hidden="true">NEXT</span>' : ''}
            <span class="node-disc">
              <span class="node-num">${level.levelNumber}</span>
              ${
                !progress.unlocked
                  ? '<span class="node-lock-icon" aria-hidden="true">🔒</span>'
                  : progress.completed
                    ? '<span class="node-check-badge" aria-hidden="true">✓</span>'
                    : ''
              }
            </span>
            <span class="node-stars">${progress.completed ? renderStarsMarkup(progress.stars) : ''}</span>
            <span class="node-caption">${level.title}</span>
          </button>
        `;
      })
      .join('');

    return `
      <section id="region-${key}" class="map-region map-region--${key}" aria-label="${diff.label}: ${diff.regionName}">
        ${renderer()}
        <header class="region-banner">
          <span class="region-diff-tag">${diff.label} • 10 Levels</span>
          <h2 class="region-title">${diff.regionName}</h2>
          <p class="region-subtitle">${diff.regionSubtitle}</p>
        </header>
        ${buildWindingPathSvg(positioned, { hasPrevRegion, hasNextRegion })}
        <div class="region-nodes-layer">
          ${nodesHtml}
        </div>
      </section>
    `;
  }).join('');

  root.innerHTML = `
    <div class="map-shell">
      <header class="map-hud">
        <div class="map-hud-brand">
          <button type="button" id="map-home-btn" class="hud-icon-btn" title="Back to Entrance" aria-label="Back to Entrance">
            <img src="${assetUrl('assets/logos/chobi-craft-logo.svg')}" alt="" width="34" height="22" />
          </button>
          <div>
            <h1 class="map-hud-title">Adventure Map</h1>
            <span class="map-hud-mode">${inputMode === 'fallback' ? 'Mouse / Touch Mode' : 'Hand Tracking Ready'}</span>
          </div>
        </div>

        <nav class="map-region-pills" aria-label="Jump to region">
          <button type="button" class="region-jump-btn region-jump-btn--easy" data-target="region-easy">Green Meadow</button>
          <button type="button" class="region-jump-btn region-jump-btn--medium" data-target="region-medium">Mystic Forest</button>
          <button type="button" class="region-jump-btn region-jump-btn--hard" data-target="region-hard">Crystal Kingdom</button>
        </nav>

        <div class="map-hud-stats">
          <div class="stars-counter-pill" aria-label="Total earned stars">
            <span class="stars-counter-star" aria-hidden="true">★</span>
            <span id="total-stars-value">${totalStars} / ${MAX_TOTAL_STARS}</span>
          </div>
          <button type="button" id="map-settings-btn" class="hud-icon-btn" aria-label="Open settings" title="Settings">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.4 1.09H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
          </button>
        </div>
      </header>

      <main class="map-world-scroll" id="map-world-scroll">
        <div class="map-world-track">
          ${regionsHtml}
        </div>
      </main>
    </div>
  `;

  // Auto-scroll smoothly to the latest unlocked recommended level on map open.
  const currentNode = root.querySelector(`.map-node[data-level-id="${recommendedId}"]`);
  if (currentNode && typeof currentNode.scrollIntoView === 'function') {
    window.requestAnimationFrame(() => {
      currentNode.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  const worldEl = root.querySelector('#map-world-scroll');
  const jumpButtons = root.querySelectorAll('.region-jump-btn');
  const handleJump = (event) => {
    audioManager.playButtonClick();
    const targetId = event.currentTarget.dataset.target;
    const section = root.querySelector(`#${targetId}`);
    if (section && typeof section.scrollIntoView === 'function') {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
  jumpButtons.forEach((btn) => btn.addEventListener('click', handleJump));

  const handleWorldClick = (event) => {
    const nodeBtn = event.target.closest('.map-node');
    if (!nodeBtn) {
      return;
    }
    const level = LEVELS.find((lvl) => lvl.id === nodeBtn.dataset.levelId);
    if (!level) {
      return;
    }
    audioManager.playButtonClick();
    onSelectLevel(level);
  };
  worldEl?.addEventListener('click', handleWorldClick);

  const homeBtn = root.querySelector('#map-home-btn');
  const handleHome = () => {
    audioManager.playButtonClick();
    onBackToEntrance();
  };
  homeBtn?.addEventListener('click', handleHome);

  const settingsBtn = root.querySelector('#map-settings-btn');
  const handleSettings = () => {
    audioManager.playButtonClick();
    if (closeSettings) {
      return;
    }
    closeSettings = openSettingsModal(root, {
      saveData,
      audioManager,
      onSaveSettings,
      onResetProgress,
      onClose() {
        closeSettings = null;
      },
    });
  };
  settingsBtn?.addEventListener('click', handleSettings);

  return () => {
    closeSettings?.();
    jumpButtons.forEach((btn) => btn.removeEventListener('click', handleJump));
    worldEl?.removeEventListener('click', handleWorldClick);
    homeBtn?.removeEventListener('click', handleHome);
    settingsBtn?.removeEventListener('click', handleSettings);
  };
}
