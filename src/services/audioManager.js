/**
 * Web Audio synthesizer for Chobi-Craft background music themes and game sound effects.
 * Respects browser autoplay policies by activating AudioContext only after user gesture.
 */
export class AudioManager {
  constructor(initialSettings = {}) {
    this.ctx = null;
    this.musicEnabled = initialSettings.musicEnabled ?? true;
    this.sfxEnabled = initialSettings.sfxEnabled ?? true;
    this.musicVolume = initialSettings.musicVolume ?? 0.45;
    this.sfxVolume = initialSettings.sfxVolume ?? 0.7;
    this.musicTimer = null;
    this.activeTheme = null;
    this.stepIndex = 0;
  }

  unlock() {
    if (typeof window === 'undefined') {
      return false;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return false;
    }
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.musicEnabled && this.activeTheme && this.musicTimer === null) {
      this.startMusic(this.activeTheme);
    }
    return true;
  }

  isSoundActive() {
    return this.musicEnabled || this.sfxEnabled;
  }

  setAllEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    this.sfxEnabled = Boolean(enabled);
    if (!this.musicEnabled) {
      this.stopMusic(false);
    } else if (this.activeTheme) {
      this.startMusic(this.activeTheme);
    }
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    if (!this.musicEnabled) {
      this.stopMusic(false);
    } else if (this.activeTheme) {
      this.startMusic(this.activeTheme);
    }
  }

  setSfxEnabled(enabled) {
    this.sfxEnabled = Boolean(enabled);
  }

  playTone(freq, duration = 0.12, type = 'sine', volume = 0.2, delay = 0) {
    if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') {
      return;
    }
    const startTime = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.0005, volume * this.sfxVolume),
      startTime + 0.015
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  playButtonClick() {
    this.unlock();
    this.playTone(523.25, 0.08, 'triangle', 0.24, 0);
    this.playTone(659.25, 0.1, 'triangle', 0.22, 0.04);
  }

  playButtonHover() {
    if (!this.ctx || this.ctx.state !== 'running') {
      return;
    }
    this.playTone(784, 0.05, 'sine', 0.08, 0);
  }

  playGrab() {
    this.playTone(440, 0.06, 'sine', 0.2, 0);
    this.playTone(587.33, 0.07, 'triangle', 0.14, 0.03);
  }

  playCorrectPlace() {
    this.playTone(659.25, 0.1, 'triangle', 0.24, 0);
    this.playTone(987.77, 0.16, 'triangle', 0.26, 0.06);
  }

  playIncorrectPlace() {
    this.playTone(260, 0.11, 'sawtooth', 0.14, 0);
    this.playTone(210, 0.14, 'sawtooth', 0.12, 0.06);
  }

  playCountdownTick(isGo = false) {
    if (isGo) {
      this.playTone(783.99, 0.12, 'triangle', 0.25, 0);
      this.playTone(1046.5, 0.24, 'triangle', 0.28, 0.07);
    } else {
      this.playTone(523.25, 0.1, 'triangle', 0.2, 0);
    }
  }

  playLevelUnlocked() {
    this.playTone(587.33, 0.1, 'triangle', 0.22, 0);
    this.playTone(739.99, 0.12, 'triangle', 0.22, 0.08);
    this.playTone(880.0, 0.2, 'triangle', 0.25, 0.16);
  }

  playStarReward(starIndex = 0) {
    this.playTone(659.25 + starIndex * 140, 0.18, 'triangle', 0.25, 0);
  }

  playVictoryFanfare(isGrandFinale = false) {
    const notes = isGrandFinale
      ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98]
      : [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      this.playTone(freq, idx === notes.length - 1 ? 0.36 : 0.14, 'triangle', 0.26, idx * 0.1);
    });
  }

  startMusic(theme = 'entrance') {
    if (this.activeTheme === theme && this.musicTimer !== null) {
      return;
    }
    this.activeTheme = theme;
    this.stopMusic(false);
    if (!this.musicEnabled || !this.ctx || typeof window === 'undefined') {
      return;
    }

    const melodies = {
      entrance: [261.63, 329.63, 392.0, 523.25, 440.0, 392.0, 329.63, 293.66],
      map: [293.66, 369.99, 440.0, 587.33, 493.88, 440.0, 369.99, 329.63],
      arena: [329.63, 392.0, 493.88, 659.25, 587.33, 493.88, 392.0, 349.23],
    };
    const notes = melodies[theme] || melodies.entrance;

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') {
        return;
      }
      const freq = notes[this.stepIndex % notes.length];
      const playBass = this.stepIndex % 2 === 0;
      this.stepIndex += 1;

      const startTime = this.ctx.currentTime;
      this.#scheduleMusicNote(freq, 'sine', 0.055 * this.musicVolume, 0.42, startTime);
      if (playBass) {
        this.#scheduleMusicNote(freq / 2, 'triangle', 0.03 * this.musicVolume, 0.48, startTime);
      }
    }, 460);
  }

  #scheduleMusicNote(freq, type, peakGain, duration, startTime) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0005, peakGain), startTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  stopMusic(clearTheme = true) {
    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (clearTheme) {
      this.activeTheme = null;
    }
  }
}
