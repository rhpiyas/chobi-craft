import './styles/global.css';
import './styles/animations.css';
import './styles/entrance.css';
import './styles/responsive.css';

import { renderEntranceScreen } from './screens/entrance.js';
import { AudioManager } from './services/audioManager.js';
import { loadSaveData, saveGameData } from './services/storageManager.js';

/**
 * Coordinates top-level Chobi-Craft screen transitions and shared services.
 */
export function createAppController(root) {
  const saveData = loadSaveData();
  const audioManager = new AudioManager(saveData.settings);
  let cleanupScreen = null;

  function setCleanup(fn) {
    if (typeof cleanupScreen === 'function') {
      cleanupScreen();
      cleanupScreen = null;
    }
    cleanupScreen = fn || null;
  }

  function showEntrance() {
    setCleanup(
      renderEntranceScreen(root, {
        audioManager,
        onSoundChange(enabled) {
          saveData.settings.musicEnabled = enabled;
          saveData.settings.sfxEnabled = enabled;
          saveGameData(saveData);
        },
        onEnterArena() {
          showCameraGateStub();
        },
      })
    );
  }

  function showCameraGateStub() {
    setCleanup(null);
    root.dataset.screen = 'camera-permission';
    root.innerHTML = `
      <main class="boot-stage">
        <section class="boot-card" aria-label="Camera Setup Pending">
          <h1>Camera Setup</h1>
          <p>Camera permission and MediaPipe hand tracking will mount here in Phase 3.</p>
          <p style="margin-top: 1.25rem;">
            <button type="button" id="back-to-entrance-btn" class="sound-toggle-btn">Back</button>
          </p>
        </section>
      </main>
    `;
    const backBtn = root.querySelector('#back-to-entrance-btn');
    backBtn?.addEventListener('click', () => {
      audioManager.playButtonClick();
      showEntrance();
    });
  }

  showEntrance();

  return {
    destroy() {
      setCleanup(null);
      audioManager.stopMusic();
    },
  };
}

if (typeof document !== 'undefined') {
  const appRoot = document.getElementById('app');
  if (appRoot) {
    createAppController(appRoot);
  }
}
