const LEVEL_BASE_XP = {
  learner: 10,
  intern: 15,
  junior: 20,
  sde1: 28,
  sde2: 38,
  senior: 50,
  staff: 65,
};

const STYLE_MULTIPLIER = {
  mcq: 1.0,
  'spot-line': 1.0,
  'true-or-myth': 1.0,
  'refactor-pick': 1.0,
  'what-prints': 1.0,
  'fill-blank': 1.25,
  'arrange-code': 1.25,
  'read-error': 1.25,
  'complexity-call': 1.25,
  'add-component': 1.25,
  'predict-output': 1.5,
  'short-answer': 1.5,
  'match-nodes': 1.5,
  'command-type': 1.5,
  'edge-case-hunt': 1.5,
  'type-the-fix': 1.5,
  'fix-bug': 1.75,
  'workflow-design': 1.75,
  'query-builder': 1.75,
  'boss-post': 2.5,
  'speed-round': 2.5,
};

export function calculateXp(isCorrect, comboCount = 0, options = {}) {
  if (!isCorrect) return 2; // small participation XP
  const { levelKey = 'learner', postType = 'mcq', isRepeat = false } = options;
  const base = LEVEL_BASE_XP[levelKey] ?? 10;
  const styleMult = STYLE_MULTIPLIER[postType] ?? 1.0;
  const comboMult = 1 + Math.min(1.5, Math.floor(comboCount / 3) * 0.25);
  const raw = Math.round(base * styleMult * comboMult);
  if (isRepeat) {
    return Math.max(3, Math.round(raw * 0.25));
  }
  return raw;
}

export function getXpLevelInfo(totalXp = 0) {
  const safeXp = Math.max(0, Math.floor(totalXp));
  let xpLevel = 1;
  let thresholdStart = 0;

  while (true) {
    const neededForNext = Math.round(100 * Math.pow(xpLevel, 1.35));
    if (safeXp < thresholdStart + neededForNext) {
      const xpInLevel = safeXp - thresholdStart;
      const progressPct = Math.min(100, Math.round((xpInLevel / neededForNext) * 100));
      return {
        xpLevel,
        totalXp: safeXp,
        xpInLevel,
        xpForNextLevel: neededForNext,
        progressPct,
      };
    }
    thresholdStart += neededForNext;
    xpLevel += 1;
  }
}

export function updateStreakState(gamification = {}, now = new Date()) {
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const last = gamification.lastActiveDate ? new Date(gamification.lastActiveDate) : null;

  let currentStreak = gamification.currentStreak || 0;
  let longestStreak = gamification.longestStreak || 0;

  if (!last) {
    currentStreak = 1;
  } else {
    const lastUtc = Date.UTC(last.getUTCFullYear(), last.getUTCMonth(), last.getUTCDate());
    const diffDays = Math.round((todayUtc - lastUtc) / (24 * 60 * 60 * 1000));
    if (diffDays === 1) {
      currentStreak += 1;
    } else if (diffDays > 1) {
      currentStreak = 1;
    }
  }

  if (currentStreak > longestStreak) {
    longestStreak = currentStreak;
  }

  return {
    currentStreak,
    longestStreak,
    lastActiveDate: now,
  };
}
