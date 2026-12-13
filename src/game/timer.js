/**
 * Precision pause-aware gameplay timer tracking only active play duration.
 */
export class PuzzleTimer {
  constructor() {
    this.elapsedMs = 0;
    this.running = false;
    this.stopped = false;
  }

  reset() {
    this.elapsedMs = 0;
    this.running = false;
    this.stopped = false;
  }

  start() {
    this.stopped = false;
    this.running = true;
  }

  pause() {
    this.running = false;
  }

  resume() {
    if (!this.stopped) {
      this.running = true;
    }
  }

  stop() {
    this.running = false;
    this.stopped = true;
    return this.getElapsedSeconds();
  }

  tick(dtSeconds) {
    if (!this.running || this.stopped || !Number.isFinite(dtSeconds) || dtSeconds <= 0) {
      return;
    }
    this.elapsedMs += dtSeconds * 1000;
  }

  getElapsedMs() {
    return this.elapsedMs;
  }

  getElapsedSeconds() {
    return this.elapsedMs / 1000;
  }
}

export function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}
