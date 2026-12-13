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

  function setCleanup(fn) {
    closeActiveModal?.();
    closeActiveModal = null;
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
      })
    );
  }

  function showGameArena(level) {
    const needsTutorial = !saveData.tutorialCompleted && level.id === 'easy-01';
    setCleanup(
      renderGameArenaScreen(root, {
        level,
        inputMode,
        showTutorial: needsTutorial,
        handTracker,
        audioManager,
        onTutorialComplete() {
          saveData.tutorialCompleted = true;
          saveGameData(saveData);
        },
        onLevelComplete(result) {
          const summary = recordLevelCompletion(saveData, result);
          window.__CHOBI_LAST_COMPLETION__ = { ...result, ...summary };
          audioManager.playTone(523.25, 0.14, 'triangle', 0.26, 0);
          audioManager.playTone(659.25, 0.14, 'triangle', 0.26, 0.1);
          audioManager.playTone(783.99, 0.18, 'triangle', 0.28, 0.2);
          audioManager.playTone(1046.5, 0.34, 'triangle', 0.3, 0.32);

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
      })
    );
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
