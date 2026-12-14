import './styles/global.css';
import './styles/animations.css';
import './styles/entrance.css';
import './styles/camera.css';
import './styles/map.css';
import './styles/arena.css';
import './styles/responsive.css';

import { renderEntranceScreen } from './screens/entrance.js';
import { renderCameraPermissionScreen } from './screens/cameraPermission.js';
import { renderLevelMapScreen } from './screens/levelMap.js';
import { openLevelSelectionModal } from './screens/levelSelection.js';
import { renderGameArenaScreen } from './screens/gameArena.js';
import { openVictoryModal } from './screens/victory.js';
import { recordLevelCompletion } from './game/progression.js';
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
  let closeActiveModal = null;
  let inputMode = 'camera';

  function cleanupCurrentScreen() {
    closeActiveModal?.();
    closeActiveModal = null;
    if (typeof cleanupScreen === 'function') {
      cleanupScreen();
      cleanupScreen = null;
    }
  }

  /**
   * Always cleans up the active screen and any open modal BEFORE mounting the next screen.
   * @param {() => (() => void) | void} mountFn
   */
  function mountScreen(mountFn) {
    cleanupCurrentScreen();
    const nextCleanup = mountFn();
    cleanupScreen = typeof nextCleanup === 'function' ? nextCleanup : null;
  }

  function onSoundChange(enabled) {
    saveData.settings.musicEnabled = enabled;
    saveData.settings.sfxEnabled = enabled;
    saveGameData(saveData);
  }

  function showEntrance() {
    mountScreen(() => {
      handTracker.stopTrackingLoop();
      handTracker.stopCamera();
      audioManager.startMusic('entrance');
      return renderEntranceScreen(root, {
        audioManager,
        onSoundChange,
        onEnterArena() {
          showCameraPermission();
        },
      });
    });
  }

  function showCameraPermission() {
    mountScreen(() =>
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
    mountScreen(() => {
      handTracker.stopTrackingLoop();
      handTracker.stopCamera();
      audioManager.startMusic('map');
      if (newlyUnlockedId) {
        audioManager.playLevelUnlocked();
      }
      return renderLevelMapScreen(root, {
        saveData,
        inputMode,
        newlyUnlockedId,
        audioManager,
        onSelectLevel(level) {
          if (closeActiveModal) {
            return;
          }
          closeActiveModal = openLevelSelectionModal(root, {
            level,
            progress: saveData.levels[level.id],
            audioManager,
            onPlay(selectedLevel) {
              closeActiveModal = null;
              showGameArena(selectedLevel);
            },
            onClose() {
              closeActiveModal = null;
            },
          });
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
      });
    });
  }

  function showGameArena(level) {
    mountScreen(() => {
      const needsTutorial = !saveData.tutorialCompleted && level.id === 'easy-01';
      audioManager.startMusic('arena');
      return renderGameArenaScreen(root, {
        level,
        inputMode,
        showTutorial: needsTutorial,
        handTracker,
        audioManager,
        onSoundChange,
        onTutorialComplete() {
          saveData.tutorialCompleted = true;
          saveGameData(saveData);
        },
        onUseFallback() {
          inputMode = 'fallback';
        },
        onLevelComplete(result) {
          const summary = recordLevelCompletion(saveData, result);
          window.__CHOBI_LAST_COMPLETION__ = { ...result, ...summary };
          audioManager.playVictoryFanfare(summary.isFinalGameComplete);

          closeActiveModal?.();
          closeActiveModal = openVictoryModal(root, {
            ...result,
            ...summary,
            audioManager,
            onNextLevel(nextLvl) {
              closeActiveModal = null;
              delete window.__CHOBI_LAST_COMPLETION__;
              showGameArena(nextLvl);
            },
            onReplay(currLvl) {
              closeActiveModal = null;
              delete window.__CHOBI_LAST_COMPLETION__;
              showGameArena(currLvl);
            },
            onBackToMap() {
              closeActiveModal = null;
              const unlockedId = summary.newlyUnlocked ? summary.nextLevelId : null;
              delete window.__CHOBI_LAST_COMPLETION__;
              showLevelMap(unlockedId);
            },
          });
        },
        onBackToMap() {
          const unlockedId = window.__CHOBI_LAST_COMPLETION__?.newlyUnlocked
            ? window.__CHOBI_LAST_COMPLETION__.nextLevelId
            : null;
          delete window.__CHOBI_LAST_COMPLETION__;
          showLevelMap(unlockedId);
        },
      });
    });
  }

  showEntrance();

  return {
    handTracker,
    audioManager,
    getSaveData: () => saveData,
    destroy() {
      cleanupCurrentScreen();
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
