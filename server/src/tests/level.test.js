import { describe, expect, it } from 'vitest';
import { calculateXp, updateStreakState } from '../services/gamificationService.js';
import { computeNextReview, evaluateProgressUpdate, getNextLevelKey } from '../services/levelService.js';

describe('levelService', () => {
  it('promotes user when accuracy >= 80% and boss post passes', () => {
    const state = {
      currentLevelKey: 'learner',
      recentWindow: [true, true, true, true, true, true, true],
      inPracticeMode: false,
    };
    const res = evaluateProgressUpdate(state, true, true, {
      targetAccuracy: 0.8,
      windowSize: 8,
      requireBossPost: true,
    });
    expect(res.leveledUpTo).toBe('intern');
    expect(res.currentLevelKey).toBe('intern');
    expect(res.recentWindow).toEqual([]);
  });

  it('moves user into practice mode without demoting when falling short', () => {
    const state = {
      currentLevelKey: 'intern',
      recentWindow: [false, false, false, true, true, false, false],
      inPracticeMode: false,
    };
    const res = evaluateProgressUpdate(state, false, false, {
      targetAccuracy: 0.8,
      windowSize: 8,
      requireBossPost: true,
    });
    expect(res.currentLevelKey).toBe('intern');
    expect(res.inPracticeMode).toBe(true);
    expect(res.leveledUpTo).toBeNull();
  });

  it('returns null nextLevelKey at staff', () => {
    expect(getNextLevelKey('staff')).toBeNull();
  });

  it('schedules missed questions sooner than mastered ones', () => {
    const now = new Date('2026-12-21T12:00:00Z');
    const wrong = computeNextReview({}, false, now);
    const right = computeNextReview({}, true, now);
    expect(wrong.nextReviewAt.getTime()).toBeLessThan(right.nextReviewAt.getTime());
  });
});

describe('gamificationService', () => {
  it('applies combo multiplier to XP', () => {
    expect(calculateXp(true, 0)).toBe(10);
    expect(calculateXp(true, 6)).toBe(20);
    expect(calculateXp(false, 5)).toBe(2);
  });

  it('increments streak on consecutive days and resets after gap', () => {
    const day1 = new Date('2026-12-20T10:00:00Z');
    const day2 = new Date('2026-12-21T10:00:00Z');
    const day4 = new Date('2026-12-23T10:00:00Z');

    const s1 = updateStreakState({}, day1);
    expect(s1.currentStreak).toBe(1);

    const s2 = updateStreakState(s1, day2);
    expect(s2.currentStreak).toBe(2);

    const s3 = updateStreakState(s2, day4);
    expect(s3.currentStreak).toBe(1);
    expect(s3.longestStreak).toBe(2);
  });
});
