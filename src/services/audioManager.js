/**
 * Lightweight Web Audio synthesizer for Chobi-Craft sound effects and atmospheric loops.
 * Respects browser autoplay policies by activating AudioContext only after user interaction.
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
    return true;
  }

  isSoundActive() {
    return this.musicEnabled || this.sfxEnabled;
  }

  setAllEnabled(enabled) {
    this.musicEnabled = enabled;
    this.sfxEnabled = enabled;
    if (!enabled) {
      this.stopMusic();
    } else if (this.activeTheme) {
      this.startMusic(this.activeTheme);
    }
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    if (!this.musicEnabled) {
      this.stopMusic();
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
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume * this.sfxVolume), startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  playButtonClick() {
    this.unlock();
    this.playTone(523.25, 0.08, 'triangle', 0.25, 0);
    this.playTone(659.25, 0.1, 'triangle', 0.22, 0.04);
  }

  playButtonHover() {
    if (!this.ctx || this.ctx.state !== 'running') {
      return;
    }
    this.playTone(784, 0.05, 'sine', 0.08, 0);
  }

  startMusic(theme = 'entrance') {
    this.activeTheme = theme;
    if (!this.musicEnabled || !this.ctx) {
      return;
    }
    this.stopMusic(false);

    const patterns = {
      entrance: [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 392.0],
      map: [293.66, 369.99, 440.0, 587.33, 440.0, 369.99, 329.63, 440.0],
      arena: [329.63, 392.0, 493.88, 659.25, 493.88, 392.0, 349.23, 440.0],
    };
    const notes = patterns[theme] || patterns.entrance;

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') {
        return;
      }
      const freq = notes[this.stepIndex % notes.length];
      this.stepIndex += 1;
      const startTime = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.06 * this.musicVolume, startTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.42);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + 0.45);
    }, 480);
  }

  stopMusic(clearTheme = true) {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (clearTheme) {
      this.activeTheme = null;
    }
  }
}
