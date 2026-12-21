export function calculateXp(isCorrect, comboCount = 0) {
  if (!isCorrect) return 2; // small participation XP
  const multiplier = Math.min(3, 1 + Math.floor(comboCount / 3) * 0.5);
  return Math.round(10 * multiplier);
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
