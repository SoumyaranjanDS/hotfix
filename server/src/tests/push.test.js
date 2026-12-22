import { describe, expect, it } from 'vitest';
import { pickNotificationMessage } from '../services/pushService.js';

describe('pushService notification cycle', () => {
  it('picks praise message when recently active and rotates through cycle', () => {
    const now = new Date('2026-12-22T15:00:00Z');
    const recentUser = {
      gamification: {
        currentStreak: 3,
        lastActiveDate: new Date('2026-12-22T10:00:00Z'),
      },
    };
    const m0 = pickNotificationMessage(recentUser, 0, now);
    const m1 = pickNotificationMessage(recentUser, 1, now);
    expect(m0.body).toContain('Glad you are utilizing your time');
    expect(m1.body).not.toBe(m0.body);
  });

  it('picks scroll-nudge message when idle 24-48h', () => {
    const now = new Date('2026-12-22T15:00:00Z');
    const idleUser = {
      gamification: {
        currentStreak: 4,
        lastActiveDate: new Date('2026-12-21T10:00:00Z'),
      },
    };
    const m0 = pickNotificationMessage(idleUser, 0, now);
    expect(m0.body).toContain('scrolling in other apps');
  });
});
