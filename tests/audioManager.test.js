import { describe, expect, it } from 'vitest';
import { AudioManager } from '../src/services/audioManager.js';

describe('AudioManager', () => {
  it('handles mute/unmute, theme switching, and all named game SFX safely', () => {
    const audio = new AudioManager({ musicEnabled: true, sfxEnabled: true });
    expect(audio.isSoundActive()).toBe(true);

    audio.setAllEnabled(false);
    expect(audio.isSoundActive()).toBe(false);

    audio.setMusicEnabled(true);
    audio.setSfxEnabled(true);
    expect(audio.isSoundActive()).toBe(true);

    expect(() => {
      audio.startMusic('entrance');
      audio.startMusic('map');
      audio.startMusic('arena');
      audio.playButtonHover();
      audio.playButtonClick();
      audio.playGrab();
      audio.playCorrectPlace();
      audio.playIncorrectPlace();
      audio.playCountdownTick(false);
      audio.playCountdownTick(true);
      audio.playLevelUnlocked();
      audio.playStarReward(0);
      audio.playVictoryFanfare(false);
      audio.playVictoryFanfare(true);
      audio.stopMusic();
    }).not.toThrow();
  });
});
