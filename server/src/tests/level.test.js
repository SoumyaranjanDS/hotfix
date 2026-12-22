import { describe, expect, it } from 'vitest';
import { calculateXp, getXpLevelInfo, updateStreakState } from '../services/gamificationService.js';
import { computeNextReview, evaluateProgressUpdate, getNextLevelKey } from '../services/levelService.js';

describe('levelService', () => {
  it('promotes user when >= 45% solved, accuracy >= 80%, and boss post passes', () => {
    const state = {
      currentLevelKey: 'learner',
      recentWindow: [true, true, true, true, true, true, true],
      inPracticeMode: false,
    };
    const res = evaluateProgressUpdate(state, true, true, {
      targetAccuracy: 0.8,
      windowSize: 8,
      requireBossPost: true,
      totalQuestions: 100,
      solvedCount: 45,
      hasBossInLevel: true,
    });
    expect(res.meetsCutoff).toBe(true);
    expect(res.solvedPct).toBe(45);
    expect(res.leveledUpTo).toBe('intern');
    expect(res.currentLevelKey).toBe('intern');
    expect(res.highestUnlockedLevelKey).toBe('intern');
    expect(res.recentWindow).toEqual([]);
  });

  it('blocks level-up when solved questions are below 45% cutoff even with 100% accuracy and boss pass', () => {
    const state = {
      currentLevelKey: 'learner',
      recentWindow: [true, true, true, true, true, true, true],
      inPracticeMode: false,
    };
    const res = evaluateProgressUpdate(state, true, true, {
      targetAccuracy: 0.8,
      windowSize: 8,
      requireBossPost: true,
      totalQuestions: 100,
      solvedCount: 44,
      hasBossInLevel: true,
    });
    expect(res.meetsCutoff).toBe(false);
    expect(res.solvedPct).toBe(44);
    expect(res.requiredSolved).toBe(45);
    expect(res.leveledUpTo).toBeNull();
    expect(res.currentLevelKey).toBe('learner');
    expect(res.readyForBoss).toBe(false);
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
      totalQuestions: 100,
      solvedCount: 50,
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
  it('applies level, style, combo, and repeat multipliers to XP', () => {
    expect(calculateXp(true, 0, { levelKey: 'learner', postType: 'mcq' })).toBe(10);
    expect(calculateXp(true, 6, { levelKey: 'learner', postType: 'mcq' })).toBe(15);
    expect(calculateXp(true, 0, { levelKey: 'learner', postType: 'boss-post' })).toBe(25);
    expect(calculateXp(true, 0, { levelKey: 'intern', postType: 'fix-bug' })).toBe(26);
    expect(calculateXp(true, 0, { levelKey: 'learner', postType: 'mcq', isRepeat: true })).toBe(3);
    expect(calculateXp(false, 5)).toBe(2);
  });

  it('computes progressive XP level info', () => {
    const lv1 = getXpLevelInfo(0);
    expect(lv1.xpLevel).toBe(1);
    expect(lv1.xpForNextLevel).toBe(100);

    const lv2 = getXpLevelInfo(120);
    expect(lv2.xpLevel).toBe(2);
    expect(lv2.xpInLevel).toBe(20);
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
