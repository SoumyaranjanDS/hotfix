export const LEVEL_ORDER = ['learner', 'intern', 'junior', 'sde1', 'sde2', 'senior', 'staff'];
export const MIN_LEVEL_CUTOFF_RATIO = 0.45;
export const MIN_LEVEL_CUTOFF_PCT = 45;

export function getLevelOrder(levelKey) {
  const idx = LEVEL_ORDER.indexOf(levelKey);
  return idx === -1 ? 0 : idx;
}

export function getNextLevelKey(currentKey) {
  const idx = LEVEL_ORDER.indexOf(currentKey);
  if (idx === -1 || idx >= LEVEL_ORDER.length - 1) return null;
  return LEVEL_ORDER[idx + 1];
}

export function computeNextReview(prev = {}, isCorrect, now = new Date()) {
  let { intervalDays = 1, easeFactor = 2.5, repetitions = 0 } = prev;

  if (isCorrect) {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 3;
    else intervalDays = Math.round(intervalDays * easeFactor);
    repetitions += 1;
    easeFactor = Math.min(2.8, easeFactor + 0.05);
  } else {
    repetitions = 0;
    intervalDays = 0.25; // bring missed questions back sooner (6h)
    easeFactor = Math.max(1.3, easeFactor - 0.2);
  }

  const nextReviewAt = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);
  return { nextReviewAt, intervalDays, easeFactor, repetitions };
}

export function evaluateProgressUpdate(progressState, isCorrect, isBossPost, levelConfig = {}) {
  const targetAccuracy = levelConfig.targetAccuracy ?? 0.8;
  const windowSize = levelConfig.windowSize ?? 8;
  const requireBossPost = levelConfig.requireBossPost ?? true;
  const hasBossInLevel = levelConfig.hasBossInLevel ?? true;

  const totalQuestions = Math.max(0, levelConfig.totalQuestions ?? 0);
  const solvedCount = Math.max(0, levelConfig.solvedCount ?? 0);
  const cutoffRatio = levelConfig.minCutoffRatio ?? MIN_LEVEL_CUTOFF_RATIO;
  const requiredSolved = totalQuestions > 0 ? Math.ceil(totalQuestions * cutoffRatio) : 0;
  const solvedPct =
    totalQuestions > 0 ? Math.min(100, Math.round((solvedCount / totalQuestions) * 100)) : 0;
  const meetsCutoff = totalQuestions > 0 && solvedCount >= requiredSolved;

  const currentLevelKey = progressState.currentLevelKey || 'learner';
  const nextLevelKey = getNextLevelKey(currentLevelKey);
  const recentWindow = [...(progressState.recentWindow || []), Boolean(isCorrect)].slice(-windowSize);

  const correctCount = recentWindow.filter(Boolean).length;
  const accuracy = recentWindow.length > 0 ? correctCount / recentWindow.length : 0;
  const windowFull = recentWindow.length >= windowSize;
  const meetsAccuracy = windowFull && accuracy >= targetAccuracy;

  let newLevelKey = currentLevelKey;
  let inPracticeMode = progressState.inPracticeMode || false;
  let bossPassed = progressState.bossPassed || false;
  let leveledUpTo = null;
  let finalWindow = recentWindow;

  const bossSatisfied = !requireBossPost || !hasBossInLevel || isBossPost;

  if (nextLevelKey) {
    if (meetsCutoff && meetsAccuracy && bossSatisfied) {
      if (!requireBossPost || !hasBossInLevel || isCorrect) {
        newLevelKey = nextLevelKey;
        inPracticeMode = false;
        bossPassed = false;
        leveledUpTo = nextLevelKey;
        finalWindow = [];
      } else {
        inPracticeMode = true;
      }
    } else if (isBossPost && !isCorrect && meetsAccuracy) {
      inPracticeMode = true;
    } else if (windowFull && !meetsAccuracy) {
      // Fall short -> practice mode, never demote
      inPracticeMode = true;
    } else if (meetsAccuracy && inPracticeMode) {
      inPracticeMode = false;
    }
  }

  const prevHighest = progressState.highestUnlockedLevelKey || currentLevelKey;
  const highestUnlockedLevelKey =
    getLevelOrder(newLevelKey) > getLevelOrder(prevHighest) ? newLevelKey : prevHighest;

  const readyForBoss = Boolean(
    nextLevelKey &&
      !leveledUpTo &&
      meetsCutoff &&
      finalWindow.length >= windowSize &&
      accuracy >= targetAccuracy
  );

  return {
    currentLevelKey: newLevelKey,
    highestUnlockedLevelKey,
    nextLevelKey: getNextLevelKey(newLevelKey),
    inPracticeMode,
    bossPassed,
    recentWindow: finalWindow,
    windowCount: finalWindow.length,
    windowSize,
    accuracy: Math.round(accuracy * 100),
    solvedCount,
    totalQuestions,
    requiredSolved,
    solvedPct,
    requiredPct: Math.round(cutoffRatio * 100),
    meetsCutoff,
    readyForBoss,
    leveledUpTo,
  };
}
