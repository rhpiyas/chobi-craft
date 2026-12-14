/**
 * Exponential moving average smoother with jump-clamping for jitter-free cursor coordinates.
 */
export class CursorSmoother {
  constructor(alpha = 0.36, maxJumpDistance = 0.32) {
    this.alpha = alpha;
    this.maxJumpDistance = maxJumpDistance;
    this.current = null;
    this.pendingJump = null;
  }

  reset() {
    this.current = null;
    this.pendingJump = null;
  }

  update(targetX, targetY, adaptive = false) {
    const clampedX = Math.max(0, Math.min(1, targetX));
    const clampedY = Math.max(0, Math.min(1, targetY));

    if (!this.current) {
      this.current = { x: clampedX, y: clampedY };
      return { ...this.current };
    }

    const dx = clampedX - this.current.x;
    const dy = clampedY - this.current.y;
    const distance = Math.hypot(dx, dy);

    // A single implausible jump is usually noise. Follow a confirmed jump promptly.
    if (adaptive && distance > this.maxJumpDistance &&
        (!this.pendingJump || distance2D(this.pendingJump, { x: clampedX, y: clampedY }) > 0.22)) {
      this.pendingJump = { x: clampedX, y: clampedY };
      return { ...this.current };
    }
    this.pendingJump = null;
    // Dampen small tremors without adding the same lag to deliberate motion.
    const effectiveAlpha = adaptive
      ? Math.min(0.86, this.alpha + Math.max(0, distance - 0.008) * 5)
      : this.alpha;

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
