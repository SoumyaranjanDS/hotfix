export const LEVEL_ORDER = ['learner', 'intern', 'junior', 'sde1', 'sde2', 'senior', 'staff'];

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

  if (nextLevelKey) {
    if (isBossPost && meetsAccuracy) {
      if (isCorrect) {
        newLevelKey = nextLevelKey;
        inPracticeMode = false;
        bossPassed = false;
        leveledUpTo = nextLevelKey;
        finalWindow = [];
      } else {
        inPracticeMode = true;
      }
    } else if (!requireBossPost && meetsAccuracy) {
      newLevelKey = nextLevelKey;
      inPracticeMode = false;
      leveledUpTo = nextLevelKey;
      finalWindow = [];
    } else if (windowFull && !meetsAccuracy) {
      // Fall short -> practice mode, never demote
      inPracticeMode = true;
    } else if (meetsAccuracy && inPracticeMode) {
      inPracticeMode = false;
    }
  }

  const readyForBoss = Boolean(nextLevelKey && !leveledUpTo && finalWindow.length >= windowSize && accuracy >= targetAccuracy);

  return {
    currentLevelKey: newLevelKey,
    nextLevelKey: getNextLevelKey(newLevelKey),
    inPracticeMode,
    bossPassed,
    recentWindow: finalWindow,
    windowCount: finalWindow.length,
    windowSize,
    accuracy: Math.round(accuracy * 100),
    readyForBoss,
    leveledUpTo,
  };
}
