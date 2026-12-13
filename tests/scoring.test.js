import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels.js';
import {
  calculateScore,
  calculateStars,
  evaluateLevelCompletion,
} from '../src/game/scoring.js';
import { formatClock, PuzzleTimer } from '../src/game/timer.js';

describe('scoring and star ratings', () => {
  it('computes difficulty-weighted scores and caps speed bonus at 2x safely without division by zero', () => {
    const easy4 = LEVELS.find((l) => l.id === 'easy-01');
    const medium = LEVELS.find((l) => l.id === 'medium-01');
    const hard = LEVELS.find((l) => l.id === 'hard-01');

    // Zero or near-zero completion safely caps at 2 * baseScore
    expect(calculateScore(0, easy4)).toBe(2000);
    expect(calculateScore(10, easy4)).toBe(2000);
    expect(calculateScore(20, easy4)).toBe(1000);
    expect(calculateScore(40, easy4)).toBe(500);

    expect(calculateScore(30, medium)).toBe(4000);
    expect(calculateScore(60, medium)).toBe(2000);

    expect(calculateScore(55, hard)).toBe(6000);
    expect(calculateScore(110, hard)).toBe(3000);
  });

  it('evaluates star threshold boundaries across all puzzle types', () => {
    const easy4 = LEVELS.find((l) => l.id === 'easy-01'); // gold 20, silver 40
    const easy6 = LEVELS.find((l) => l.id === 'easy-04'); // gold 35, silver 65
    const medium = LEVELS.find((l) => l.id === 'medium-01'); // gold 60, silver 110
    const hard = LEVELS.find((l) => l.id === 'hard-01'); // gold 110, silver 200

    expect(calculateStars(20, easy4)).toBe(3);
    expect(calculateStars(20.1, easy4)).toBe(2);
    expect(calculateStars(40, easy4)).toBe(2);
    expect(calculateStars(40.1, easy4)).toBe(1);
    expect(calculateStars(999, easy4)).toBe(1);

    expect(calculateStars(35, easy6)).toBe(3);
    expect(calculateStars(65, easy6)).toBe(2);
    expect(calculateStars(66, easy6)).toBe(1);

    expect(calculateStars(60, medium)).toBe(3);
    expect(calculateStars(110, medium)).toBe(2);
    expect(calculateStars(111, medium)).toBe(1);

    expect(calculateStars(110, hard)).toBe(3);
    expect(calculateStars(200, hard)).toBe(2);
    expect(calculateStars(250, hard)).toBe(1);

    const summary = evaluateLevelCompletion(15, easy4);
    expect(summary).toEqual({
      completionTime: 15,
      score: 1333,
      stars: 3,
    });
  });

  it('ignores paused duration and freezes immediately on stop in PuzzleTimer', () => {
    const timer = new PuzzleTimer();
    timer.tick(5);
    expect(timer.getElapsedSeconds()).toBe(0);

    timer.start();
    timer.tick(12.5);
    expect(timer.getElapsedSeconds()).toBeCloseTo(12.5, 4);

    timer.pause();
    timer.tick(30);
    expect(timer.getElapsedSeconds()).toBeCloseTo(12.5, 4);

    timer.resume();
    timer.tick(2.5);
    expect(timer.stop()).toBeCloseTo(15, 4);
    timer.tick(20);
    expect(timer.getElapsedSeconds()).toBeCloseTo(15, 4);
    expect(formatClock(75)).toBe('01:15');
  });
});
