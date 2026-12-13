import { DIFFICULTIES } from '../data/gameConfig.js';

const MIN_SAFE_TIME_SECONDS = 0.5;

/**
 * Computes earned star rating (1..3) from completion seconds and level thresholds.
 * @param {number} completionSeconds
 * @param {{ goldTime: number, silverTime: number }} level
 * @returns {1 | 2 | 3}
 */
export function calculateStars(completionSeconds, level) {
  const safeTime = Math.max(0, Number(completionSeconds) || 0);
  if (safeTime <= level.goldTime) {
    return 3;
  }
  if (safeTime <= level.silverTime) {
    return 2;
  }
  return 1;
}

/**
 * Computes final score using base score * min(2, targetTime / completionTime),
 * safely avoiding division-by-zero on ultra-fast completions.
 * @param {number} completionSeconds
 * @param {{ difficulty: string, targetTime: number }} level
 * @returns {number}
 */
export function calculateScore(completionSeconds, level) {
  const diff = DIFFICULTIES[level.difficulty] || DIFFICULTIES.easy;
  const safeTime = Math.max(
    MIN_SAFE_TIME_SECONDS,
    Number.isFinite(completionSeconds) ? completionSeconds : level.targetTime
  );
  const multiplier = Math.min(2, level.targetTime / safeTime);
  return Math.round(diff.baseScore * multiplier);
}

/**
 * Returns full completion metrics for a finished puzzle level.
 */
export function evaluateLevelCompletion(completionSeconds, level) {
  const roundedTime = Number(Math.max(0.1, completionSeconds).toFixed(2));
  return {
    completionTime: roundedTime,
    score: calculateScore(roundedTime, level),
    stars: calculateStars(roundedTime, level),
  };
}
