import './styles/global.css';
import './styles/animations.css';
import './styles/entrance.css';
import './styles/camera.css';
import './styles/map.css';
import './styles/responsive.css';

import { renderEntranceScreen } from './screens/entrance.js';
import { renderCameraPermissionScreen } from './screens/cameraPermission.js';
import { renderLevelMapScreen } from './screens/levelMap.js';
import { AudioManager } from './services/audioManager.js';
import { loadSaveData, resetSaveData, saveGameData } from './services/storageManager.js';
import { HandTrackerController } from './tracking/handTracker.js';

/**
 * Coordinates top-level Chobi-Craft screen transitions and shared services.
 */
export function createAppController(root) {
  let saveData = loadSaveData();
  const audioManager = new AudioManager(saveData.settings);
  const handTracker = new HandTrackerController();
  let cleanupScreen = null;
  let inputMode = 'camera';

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
          inputMode = 'camera';
          showLevelMap();
        },
        onUseFallback() {
          inputMode = 'fallback';
          showLevelMap();
        },
        onBack() {
          showEntrance();
        },
      })
    );
  }

  function showLevelMap(newlyUnlockedId = null) {
    handTracker.stopTrackingLoop();
    handTracker.stopCamera();
    setCleanup(
      renderLevelMapScreen(root, {
        saveData,
        inputMode,
        newlyUnlockedId,
        audioManager,
        onSelectLevel(level) {
          showSelectedLevelStub(level);
        },
        onSaveSettings() {
          saveGameData(saveData);
        },
        onResetProgress() {
          saveData = resetSaveData();
          audioManager.setMusicEnabled(saveData.settings.musicEnabled);
          audioManager.setSfxEnabled(saveData.settings.sfxEnabled);
          showLevelMap();
        },
        onBackToEntrance() {
          showEntrance();
        },
      })
    );
  }

  function showSelectedLevelStub(level) {
    setCleanup(null);
    const unlocked = Boolean(saveData.levels[level.id]?.unlocked);
    root.dataset.screen = 'level-selection-stub';
    root.innerHTML = `
      <main class="boot-stage">
        <section class="boot-card">
          <h1>${level.difficulty.toUpperCase()} Level ${level.levelNumber}</h1>
          <p>${unlocked ? `${level.title} (${level.pieces} pieces)` : 'Locked — Phase 5 adds the full Level Selection Modal.'}</p>
          <p style="margin-top: 1.25rem;">
            <button type="button" id="return-map-btn" class="game-btn-primary">BACK TO MAP</button>
          </p>
        </section>
      </main>
    `;
    root.querySelector('#return-map-btn')?.addEventListener('click', () => {
      audioManager.playButtonClick();
      showLevelMap();
    });
  }

  showEntrance();

  return {
    handTracker,
    audioManager,
    getSaveData: () => saveData,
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
