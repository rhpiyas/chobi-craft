import './styles/global.css';
import './styles/animations.css';
import './styles/entrance.css';
import './styles/camera.css';
import './styles/responsive.css';

import { renderEntranceScreen } from './screens/entrance.js';
import { renderCameraPermissionScreen } from './screens/cameraPermission.js';
import { AudioManager } from './services/audioManager.js';
import { loadSaveData, saveGameData } from './services/storageManager.js';
import { HandTrackerController } from './tracking/handTracker.js';

/**
 * Coordinates top-level Chobi-Craft screen transitions and shared services.
 */
export function createAppController(root) {
  const saveData = loadSaveData();
  const audioManager = new AudioManager(saveData.settings);
  const handTracker = new HandTrackerController();
  let cleanupScreen = null;

  function setCleanup(fn) {
    if (typeof cleanupScreen === 'function') {
      cleanupScreen();
      cleanupScreen = null;
    }
    cleanupScreen = fn || null;
  }

  function showEntrance() {
    handTracker.stopTrackingLoop();
    handTracker.stopCamera();
    setCleanup(
      renderEntranceScreen(root, {
        audioManager,
        onSoundChange(enabled) {
          saveData.settings.musicEnabled = enabled;
          saveData.settings.sfxEnabled = enabled;
          saveGameData(saveData);
        },
        onEnterArena() {
          showCameraPermission();
        },
      })
    );
  }

  function showCameraPermission() {
    setCleanup(
      renderCameraPermissionScreen(root, {
        handTracker,
        audioManager,
        onReady() {
          showLevelMapStub('camera');
        },
        onUseFallback() {
          showLevelMapStub('fallback');
        },
        onBack() {
          showEntrance();
        },
      })
    );
  }

  function showLevelMapStub(inputMode) {
    setCleanup(null);
    root.dataset.screen = 'level-map';
    root.innerHTML = `
      <main class="boot-stage">
        <section class="boot-card" aria-label="Adventure Map Preview">
          <h1>Adventure Map Ready</h1>
          <p>Input mode: ${inputMode === 'fallback' ? 'Mouse / Touch Fallback' : 'MediaPipe Hand Tracking'} • Phase 4 mounts the 30-level map here.</p>
          <p style="margin-top: 1.25rem;">
            <button type="button" id="back-to-camera-btn" class="game-btn-secondary">Camera Setup</button>
          </p>
        </section>
      </main>
    `;
    const backBtn = root.querySelector('#back-to-camera-btn');
    backBtn?.addEventListener('click', () => {
      audioManager.playButtonClick();
      showCameraPermission();
    });
  }

  showEntrance();

  return {
    handTracker,
    audioManager,
    destroy() {
      setCleanup(null);
      handTracker.dispose();
      audioManager.stopMusic();
    },
  };
}

if (typeof document !== 'undefined') {
  const appRoot = document.getElementById('app');
  if (appRoot) {
    window.__CHOBI_APP__ = createAppController(appRoot);
  }
}
