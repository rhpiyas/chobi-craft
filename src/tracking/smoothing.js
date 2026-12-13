/**
 * Exponential moving average smoother with jump-clamping for jitter-free cursor coordinates.
 */
export class CursorSmoother {
  constructor(alpha = 0.36, maxJumpDistance = 0.32) {
    this.alpha = alpha;
    this.maxJumpDistance = maxJumpDistance;
    this.current = null;
  }

  reset() {
    this.current = null;
  }

  update(targetX, targetY) {
    const clampedX = Math.max(0, Math.min(1, targetX));
    const clampedY = Math.max(0, Math.min(1, targetY));

    if (!this.current) {
      this.current = { x: clampedX, y: clampedY };
      return { ...this.current };
    }

    const dx = clampedX - this.current.x;
    const dy = clampedY - this.current.y;
    const distance = Math.hypot(dx, dy);

    // Suppress wild single-frame landmark spikes by dampening extreme jumps.
    const effectiveAlpha =
      distance > this.maxJumpDistance ? Math.min(0.18, this.alpha * 0.5) : this.alpha;

    this.current = {
      x: this.current.x + dx * effectiveAlpha,
      y: this.current.y + dy * effectiveAlpha,
    };

    return { ...this.current };
  }
}

export function distance2D(a, b) {
  if (!a || !b) {
    return 0;
  }
  return Math.hypot(a.x - b.x, a.y - b.y);
}
