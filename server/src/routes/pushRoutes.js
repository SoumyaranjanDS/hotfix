import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { PushSubscription } from '../models/PushSubscription.js';
import { sendPushToUser } from '../services/pushService.js';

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

pushRouter.post('/test', requireAuth, async (req, res, next) => {
  try {
    const result = await sendPushToUser(req.user.sub, {
      title: 'hotfix',
      body: 'Push notifications are live! Keep your streak going.',
      url: '/feed',
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});
