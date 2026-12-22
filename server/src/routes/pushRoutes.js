import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { PushSubscription } from '../models/PushSubscription.js';
import { User } from '../models/User.js';
import { pickNotificationMessage, sendPushToUser } from '../services/pushService.js';

export const pushRouter = Router();

const subscribeSchema = z.object({
  endpoint: z.string().min(1),
  keys: z
    .object({
      p256dh: z.string().optional().default(''),
      auth: z.string().optional().default(''),
    })
    .optional()
    .default({ p256dh: '', auth: '' }),
});

pushRouter.get('/vapid-public-key', (_req, res) => {
  res.json({
    enabled: Boolean(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY),
    publicKey: env.VAPID_PUBLIC_KEY || '',
  });
});

pushRouter.get('/status', requireAuth, async (req, res, next) => {
  try {
    const count = await PushSubscription.countDocuments({ userId: req.user.sub });
    res.json({ subscribed: count > 0 });
  } catch (err) {
    next(err);
  }
});

pushRouter.post('/subscribe', requireAuth, validateBody(subscribeSchema), async (req, res, next) => {
  try {
    const { endpoint, keys } = req.body;
    await PushSubscription.updateOne(
      { endpoint },
      {
        $set: {
          userId: req.user.sub,
          endpoint,
          keys,
          userAgent: req.headers['user-agent'] || '',
        },
      },
      { upsert: true }
    );
    res.json({ subscribed: true });
  } catch (err) {
    next(err);
  }
});

pushRouter.post('/unsubscribe', requireAuth, async (req, res, next) => {
  try {
    const { endpoint } = req.body || {};
    if (endpoint) {
      await PushSubscription.deleteOne({ userId: req.user.sub, endpoint });
    } else {
      await PushSubscription.deleteMany({ userId: req.user.sub });
    }
    res.json({ subscribed: false });
  } catch (err) {
    next(err);
  }
});

pushRouter.get('/admin/stats', requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const [totalSubscriptions, userIds] = await Promise.all([
      PushSubscription.countDocuments(),
      PushSubscription.distinct('userId'),
    ]);
    res.json({
      totalSubscriptions,
      subscribedUsers: userIds.length,
      vapidConfigured: Boolean(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY),
    });
  } catch (err) {
    next(err);
  }
});

const broadcastSchema = z.object({
  mode: z.enum(['custom', 'cycle']).optional().default('custom'),
  title: z.string().trim().max(80).optional().default('hotfix'),
  body: z.string().trim().max(240).optional().default(''),
  url: z.string().trim().max(200).optional().default('/feed'),
});

pushRouter.post('/admin/broadcast', requireAuth, requireAdmin, validateBody(broadcastSchema), async (req, res, next) => {
  try {
    const { mode, title, body, url } = req.body;
    const userIds = await PushSubscription.distinct('userId');
    let sent = 0;
    let failed = 0;

    if (mode === 'cycle') {
      const users = await User.find({ _id: { $in: userIds } })
        .select('_id gamification.currentStreak gamification.lastActiveDate')
        .lean();
      for (let i = 0; i < users.length; i++) {
        const msg = pickNotificationMessage(users[i], i, new Date());
        const r = await sendPushToUser(users[i]._id, {
          title: msg.title,
          body: msg.body,
          url: url || '/feed',
        });
        sent += r.sent;
        failed += r.failed;
      }
    } else {
      for (const uid of userIds) {
        const r = await sendPushToUser(uid, {
          title: title || 'hotfix',
          body: body || 'Time for a quick 1-minute code fix!',
          url: url || '/feed',
        });
        sent += r.sent;
        failed += r.failed;
      }
    }

    res.json({
      usersTargeted: userIds.length,
      sent,
      failed,
    });
  } catch (err) {
    next(err);
  }
});
