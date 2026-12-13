/**
 * Renders an accessible game Settings modal with audio controls and two-step Reset Progress confirmation.
 * @param {HTMLElement} container
 * @param {{
 *   saveData: any,
 *   audioManager: import('../services/audioManager.js').AudioManager,
 *   onSaveSettings: () => void,
 *   onResetProgress: () => void,
 *   onClose: () => void,
 * }} options
 * @returns {() => void}
 */
export function openSettingsModal(
  container,
  { saveData, audioManager, onSaveSettings, onResetProgress, onClose }
) {
  const modalRoot = document.createElement('div');
  modalRoot.className = 'game-modal-backdrop';
  modalRoot.setAttribute('role', 'dialog');
  modalRoot.setAttribute('aria-modal', 'true');
  modalRoot.setAttribute('aria-labelledby', 'settings-modal-title');

  let confirmingReset = false;

  modalRoot.innerHTML = `
    <div class="game-modal-card">
      <button type="button" class="modal-close-x" id="settings-close-x" aria-label="Close settings">&times;</button>
      <h2 id="settings-modal-title" class="modal-title">Game Settings</h2>

      <div class="settings-list">
        <label class="settings-row">
          <span>Background Music</span>
          <input type="checkbox" id="setting-music-toggle" ${saveData.settings.musicEnabled ? 'checked' : ''} />
        </label>

        <label class="settings-row">
          <span>Sound Effects</span>
          <input type="checkbox" id="setting-sfx-toggle" ${saveData.settings.sfxEnabled ? 'checked' : ''} />
        </label>

        <label class="settings-row">
          <span>Music Volume</span>
          <input type="range" id="setting-music-vol" min="0" max="1" step="0.05" value="${saveData.settings.musicVolume}" />
        </label>

        <label class="settings-row">
          <span>SFX Volume</span>
          <input type="range" id="setting-sfx-vol" min="0" max="1" step="0.05" value="${saveData.settings.sfxVolume}" />
        </label>
      </div>

      <div class="settings-danger-zone">
        <button type="button" id="reset-progress-btn" class="game-btn-danger">
          RESET PROGRESS
        </button>
        <div id="reset-confirm-box" class="reset-confirm-box" hidden>
          <p>Reset all unlocked levels, scores, and stars back to Level 1?</p>
          <div class="reset-confirm-actions">
            <button type="button" id="confirm-reset-yes" class="game-btn-danger">Yes, Reset</button>
            <button type="button" id="confirm-reset-no" class="game-btn-ghost">Cancel</button>
          </div>
        </div>
      </div>
    </div>
  `;

  container.appendChild(modalRoot);

  const closeX = modalRoot.querySelector('#settings-close-x');
  const musicToggle = modalRoot.querySelector('#setting-music-toggle');
  const sfxToggle = modalRoot.querySelector('#setting-sfx-toggle');
  const musicVol = modalRoot.querySelector('#setting-music-vol');
  const sfxVol = modalRoot.querySelector('#setting-sfx-vol');
  const resetBtn = modalRoot.querySelector('#reset-progress-btn');
  const confirmBox = modalRoot.querySelector('#reset-confirm-box');
  const confirmYes = modalRoot.querySelector('#confirm-reset-yes');
  const confirmNo = modalRoot.querySelector('#confirm-reset-no');

  const close = () => {
    modalRoot.remove();
    onClose?.();
  };

  const handleBackdropClick = (e) => {
    if (e.target === modalRoot) {
      audioManager.playButtonClick();
      close();
    }
  };

  const handleMusicToggle = () => {
    saveData.settings.musicEnabled = musicToggle.checked;
    audioManager.setMusicEnabled(musicToggle.checked);
    onSaveSettings();
  };

  const handleSfxToggle = () => {
    saveData.settings.sfxEnabled = sfxToggle.checked;
    audioManager.setSfxEnabled(sfxToggle.checked);
    onSaveSettings();
  };

  const handleMusicVol = () => {
    saveData.settings.musicVolume = Number(musicVol.value);
    audioManager.musicVolume = saveData.settings.musicVolume;
    onSaveSettings();
  };

  const handleSfxVol = () => {
    saveData.settings.sfxVolume = Number(sfxVol.value);
    audioManager.sfxVolume = saveData.settings.sfxVolume;
    onSaveSettings();
  };

  const handleResetClick = () => {
    audioManager.playButtonClick();
    confirmingReset = !confirmingReset;
    confirmBox.hidden = !confirmingReset;
  };

  const handleConfirmYes = () => {
    audioManager.playButtonClick();
    close();
    onResetProgress();
  };

  const handleConfirmNo = () => {
    audioManager.playButtonClick();
    confirmingReset = false;
    confirmBox.hidden = true;
  };

  const handleCloseX = () => {
    audioManager.playButtonClick();
    close();
  };

  modalRoot.addEventListener('click', handleBackdropClick);
  closeX?.addEventListener('click', handleCloseX);
  musicToggle?.addEventListener('change', handleMusicToggle);
  sfxToggle?.addEventListener('change', handleSfxToggle);
  musicVol?.addEventListener('input', handleMusicVol);
  sfxVol?.addEventListener('input', handleSfxVol);
  resetBtn?.addEventListener('click', handleResetClick);
  confirmYes?.addEventListener('click', handleConfirmYes);
  confirmNo?.addEventListener('click', handleConfirmNo);

  return () => {
    modalRoot.removeEventListener('click', handleBackdropClick);
    modalRoot.remove();
  };
}
