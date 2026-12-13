import './styles/global.css';
import { GAME_TAGLINE, GAME_TITLE } from './data/gameConfig.js';
import { LEVELS } from './data/levels.js';

/**
 * Renders the initial Phase 1 application shell verification view.
 * Subsequent phases replace this mount flow with full game screen modules.
 * @param {HTMLElement} root
 */
export function mountBootstrapShell(root) {
  if (!root) {
    return;
  }

  root.dataset.screen = 'boot';
  root.innerHTML = `
    <main class="boot-stage">
      <section class="boot-card" aria-label="Chobi-Craft Initialization">
        <h1>${GAME_TITLE}</h1>
        <p>${GAME_TAGLINE} • ${LEVELS.length} Adventure Levels Ready</p>
      </section>
    </main>
  `;
}

if (typeof document !== 'undefined') {
  const appRoot = document.getElementById('app');
  if (appRoot) {
    mountBootstrapShell(appRoot);
  }
}
