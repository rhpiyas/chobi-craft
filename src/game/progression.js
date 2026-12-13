import { getLevelById, getNextLevelId, LEVELS } from '../data/levels.js';
import { saveGameData } from '../services/storageManager.js';

/**
 * Applies level completion results to saveData, unlocking the next level sequentially,
 * preserving highest scores/stars/fastest times, and persisting to LocalStorage.
 */
export function recordLevelCompletion(saveData, { level, score, stars, completionTime }) {
  const existing = saveData.levels[level.id] || {
    unlocked: true,
    completed: false,
    bestScore: 0,
    bestTime: null,
    stars: 0,
  };

  const previousBestScore = existing.bestScore || 0;
  const isNewRecord = score > previousBestScore;
  const nextBestScore = Math.max(previousBestScore, score);
  const nextStars = Math.max(existing.stars || 0, stars);
  const nextBestTime =
    existing.bestTime === null
      ? completionTime
      : Math.min(existing.bestTime, completionTime);

  saveData.levels[level.id] = {
    unlocked: true,
    completed: true,
    bestScore: nextBestScore,
    bestTime: nextBestTime,
    stars: nextStars,
  };

  const nextLevelId = getNextLevelId(level.id);
  let newlyUnlocked = false;
  if (nextLevelId && saveData.levels[nextLevelId]) {
    if (!saveData.levels[nextLevelId].unlocked) {
      saveData.levels[nextLevelId].unlocked = true;
      newlyUnlocked = true;
    }
    const nextLevelObj = getLevelById(nextLevelId);
    if (nextLevelObj) {
      saveData.currentRegion = nextLevelObj.difficulty;
    }
  }

  saveGameData(saveData);

  const totalStars = LEVELS.reduce((sum, lvl) => sum + (saveData.levels[lvl.id]?.stars || 0), 0);
  const completedCount = LEVELS.filter((lvl) => saveData.levels[lvl.id]?.completed).length;

  return {
    previousBestScore,
    bestScore: nextBestScore,
    bestTime: nextBestTime,
    isNewRecord,
    nextLevelId,
    newlyUnlocked,
    totalStars,
    completedCount,
    isFinalGameComplete: level.id === 'hard-10',
  };
}
