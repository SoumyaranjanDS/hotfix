import * as webpush from 'web-push';
import { env } from '../config/env.js';
import { PushSubscription } from '../models/PushSubscription.js';
import { User } from '../models/User.js';

let configured = false;
const lastRemindedAt = new Map();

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

  const TWENTY_HOURS_MS = 20 * 60 * 60 * 1000;
  const ONE_HOUR_MS = 60 * 60 * 1000;

  const tick = async () => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const userIds = await PushSubscription.distinct('userId');
      if (!userIds.length) return;

      const users = await User.find({ _id: { $in: userIds } })
        .select('_id username gamification.currentStreak gamification.lastActiveDate')
        .lean();

      const now = Date.now();
      for (const u of users) {
        const uid = u._id.toString();
        const lastActive = u.gamification?.lastActiveDate
          ? new Date(u.gamification.lastActiveDate).toISOString().slice(0, 10)
          : null;
        if (lastActive === today) continue;

        const prev = lastRemindedAt.get(uid) || 0;
        if (now - prev < TWENTY_HOURS_MS) continue;

        const streak = u.gamification?.currentStreak || 0;
        const msg = streak > 0
          ? `Keep your ${streak}-day streak alive — 1 quick fix takes 20s.`
          : 'Ready for a quick 1-minute code fix?';

        const res = await sendPushToUser(u._id, {
          title: 'hotfix',
          body: msg,
          url: '/feed',
        });
        if (res.sent > 0) {
          lastRemindedAt.set(uid, now);
        }
      }
    } catch {
      // background reminder errors should never crash the server
    }
  };

  const timer = setInterval(tick, ONE_HOUR_MS);
  timer.unref?.();
  return timer;
}
