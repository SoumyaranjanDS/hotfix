import * as webpush from 'web-push';
import { env } from '../config/env.js';
import { PushSubscription } from '../models/PushSubscription.js';
import { User } from '../models/User.js';

let configured = false;
const lastRemindedState = new Map();

const PUNCHY_MESSAGES = {
  active: [
    {
      title: 'hotfix · Nice pace',
      body: 'Glad you are utilizing your time — ready for 1 more quick fix?',
    },
    {
      title: 'hotfix · Keep rolling',
      body: 'Sharp focus today. Knock out one more 20-second ticket!',
    },
  ],
  scrollNudge: [
    {
      title: 'hotfix · Quick check',
      body: 'Wait — are you scrolling in other apps? Scroll some code instead.',
    },
    {
      title: 'hotfix · XP waiting',
      body: 'Trade 60 seconds of doomscrolling for +15 XP on hotfix.',
    },
    {
      title: 'hotfix · Streak check',
      body: 'Your streak is side-eyeing you. One quick ticket keeps it alive.',
    },
  ],
  comeback: [
    {
      title: 'hotfix · Prod alert',
      body: 'Prod has a bug with your name on it. Hop back in for a 30s fix.',
    },
    {
      title: 'hotfix · Level up',
      body: 'That 45% cutoff is waiting — knock out 3 quick questions now.',
    },
  ],
};

export function pickNotificationMessage(user = {}, cycleIndex = 0, now = new Date()) {
  const lastActive = user.gamification?.lastActiveDate
    ? new Date(user.gamification.lastActiveDate)
    : null;
  const hoursSinceActive = lastActive
    ? (now.getTime() - lastActive.getTime()) / (60 * 60 * 1000)
    : 72;

  let pool = PUNCHY_MESSAGES.scrollNudge;
  if (hoursSinceActive < 20) {
    pool = PUNCHY_MESSAGES.active;
  } else if (hoursSinceActive >= 48) {
    pool = PUNCHY_MESSAGES.comeback;
  }

  const chosen = pool[Math.abs(cycleIndex) % pool.length];
  const streak = user.gamification?.currentStreak || 0;
  if (streak > 0 && hoursSinceActive >= 20 && cycleIndex % 2 === 1) {
    return {
      title: chosen.title,
      body: `${chosen.body} (${streak}d streak on the line!)`,
    };
  }
  return chosen;
}

export function initWebPush() {
  if (configured) return true;
  if (!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY) {
    return false;
  }
  webpush.setVapidDetails(
    env.VAPID_SUBJECT || 'mailto:admin@hotfix.local',
    env.VAPID_PUBLIC_KEY,
    env.VAPID_PRIVATE_KEY
  );
  configured = true;
  return true;
}

export async function sendPushToUser(userId, payload = {}) {
  if (!initWebPush()) {
    return { sent: 0, failed: 0, reason: 'VAPID_NOT_CONFIGURED' };
  }

  const subs = await PushSubscription.find({ userId }).lean();
  const body = JSON.stringify({
    title: payload.title || 'hotfix',
    body: payload.body || 'Time for a quick 1-minute code fix!',
    url: payload.url || '/feed',
  });

  let sent = 0;
  let failed = 0;

  for (const sub of subs) {
    if (!sub.endpoint || sub.endpoint.startsWith('browser-permission://') || !sub.keys?.p256dh || !sub.keys?.auth) {
      continue;
    }
    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth },
        },
        body
      );
      sent++;
    } catch (err) {
      failed++;
      if (err.statusCode === 404 || err.statusCode === 410) {
        await PushSubscription.deleteOne({ _id: sub._id }).catch(() => {});
      }
    }
  }

  return { sent, failed };
}

export function startDailyReminderLoop() {
  if (env.NODE_ENV === 'test' || !initWebPush()) return null;

  const REMINDER_COOLDOWN_MS = 16 * 60 * 60 * 1000;
  const THIRTY_MIN_MS = 30 * 60 * 1000;

  const tick = async () => {
    try {
      const userIds = await PushSubscription.distinct('userId');
      if (!userIds.length) return;

      const users = await User.find({ _id: { $in: userIds } })
        .select('_id username gamification.currentStreak gamification.lastActiveDate')
        .lean();

      const now = Date.now();
      for (const u of users) {
        const uid = u._id.toString();
        const prevState = lastRemindedState.get(uid) || { sentAt: 0, cycleIndex: 0 };
        if (now - prevState.sentAt < REMINDER_COOLDOWN_MS) continue;

        const msg = pickNotificationMessage(u, prevState.cycleIndex, new Date(now));
        const res = await sendPushToUser(u._id, {
          title: msg.title,
          body: msg.body,
          url: '/feed',
        });
        if (res.sent > 0) {
          lastRemindedState.set(uid, {
            sentAt: now,
            cycleIndex: prevState.cycleIndex + 1,
          });
        }
      }
    } catch {
      // background reminder errors should never crash the server
    }
  };

  const timer = setInterval(tick, THIRTY_MIN_MS);
  timer.unref?.();
  return timer;
}
