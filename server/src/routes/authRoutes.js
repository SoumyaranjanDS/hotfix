import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';
import { validateBody } from '../middleware/validate.js';
import { Category } from '../models/Category.js';
import { User } from '../models/User.js';
import { UserLevelProgress } from '../models/UserLevelProgress.js';
import {
  escapeRegex,
  findOrCreateGoogleUser,
  loginUser,
  registerUser,
  sanitizeUser,
  signAuthToken,
} from '../services/authService.js';
import { getLevelOrder } from '../services/levelService.js';
import {
  addUsernameToBloom,
  bloomMightContainUsername,
  ensureUsernameBloomInitialized,
  exportUsernameBloom,
} from '../services/usernameBloomService.js';
import { loginSchema, registerSchema } from '../validators/authValidator.js';

export const authRouter = Router();

const PERSISTENT_COOKIE_MS = 400 * 24 * 60 * 60 * 1000;

function cookieOptions() {
  const isProd = env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  };
}

function setAuthCookie(res, token) {
  res.cookie('token', token, {
    ...cookieOptions(),
    maxAge: PERSISTENT_COOKIE_MS,
  });
}

function clearAuthCookie(res) {
  res.clearCookie('token', cookieOptions());
}

authRouter.get('/providers', (_req, res) => {
  res.json({
    google: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
  });
});

authRouter.post('/register', authRateLimiter, validateBody(registerSchema), async (req, res, next) => {
  try {
    const { user, token } = await registerUser(req.body);
    setAuthCookie(res, token);
    res.status(201).json({ user, token });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', authRateLimiter, validateBody(loginSchema), async (req, res, next) => {
  try {
    const { user, token } = await loginUser(req.body);
    setAuthCookie(res, token);
    res.json({ user, token });
  } catch (err) {
    next(err);
  }
});

const adminLoginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

authRouter.post('/admin-login', authRateLimiter, validateBody(adminLoginSchema), async (req, res, next) => {
  try {
    const email = req.body.email.toLowerCase();
    const { password } = req.body;

    if (
      env.ADMIN_EMAIL &&
      env.ADMIN_PASSWORD &&
      email === env.ADMIN_EMAIL.toLowerCase() &&
      password === env.ADMIN_PASSWORD
    ) {
      let adminUser = await User.findOne({ email });
      const passwordHash = await bcrypt.hash(password, 12);
      if (!adminUser) {
        adminUser = await User.create({
          email,
          username: 'soumya_admin',
          fullName: 'Admin',
          passwordHash,
          role: 'admin',
          preferences: { onboardingCompleted: true, placementCompleted: true },
        });
      } else {
        adminUser.role = 'admin';
        adminUser.passwordHash = passwordHash;
        await adminUser.save();
      }
      const token = signAuthToken({
        sub: adminUser._id.toString(),
        role: adminUser.role,
        username: adminUser.username,
      });
      setAuthCookie(res, token);
      res.json({ user: sanitizeUser(adminUser), token });
      return;
    }

    const { user, token } = await loginUser({ identifier: email, password });
    if (user.role !== 'admin') {
      throw new AppError('Admin privileges required', 403, 'ADMIN_REQUIRED');
    }
    setAuthCookie(res, token);
    res.json({ user, token });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user?.sub);
    if (!user) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
});

const updateProfileSchema = z.object({
  avatarUrl: z.string().min(1).max(2_000_000).optional(),
  fullName: z.string().trim().max(60).optional(),
  username: z
    .string()
    .trim()
    .min(3)
    .max(24)
    .regex(/^[a-zA-Z0-9_]+$/)
    .optional(),
  startingLevel: z
    .enum(['learner', 'intern', 'junior', 'sde1', 'sde2', 'senior', 'staff'])
    .optional(),
  onboardingCompleted: z.boolean().optional(),
});

authRouter.get('/cloudinary-signature', requireAuth, (_req, res) => {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    res.json({ enabled: false });
    return;
  }

  const timestamp = Math.round(Date.now() / 1000);
  const folder = 'hotfix/avatars';
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`;
  const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

  res.json({
    enabled: true,
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    timestamp,
    folder,
    signature,
  });
});

authRouter.get('/username-bloom', requireAuth, async (_req, res, next) => {
  try {
    await ensureUsernameBloomInitialized();
    res.json(exportUsernameBloom());
  } catch (err) {
    next(err);
  }
});

authRouter.get('/username-available', requireAuth, async (req, res, next) => {
  try {
    const raw = String(req.query.username || '').trim();
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(raw)) {
      res.json({ available: false, reason: 'invalid_format' });
      return;
    }

    await ensureUsernameBloomInitialized();
    if (!bloomMightContainUsername(raw)) {
      res.json({ available: true, source: 'bloom' });
      return;
    }

    const exists = await User.exists({
      _id: { $ne: req.user.sub },
      username: new RegExp(`^${escapeRegex(raw)}$`, 'i'),
    });
    res.json({ available: !exists, source: 'db' });
  } catch (err) {
    next(err);
  }
});

authRouter.patch('/profile', requireAuth, validateBody(updateProfileSchema), async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.avatarUrl !== undefined) updates.avatarUrl = req.body.avatarUrl;
    if (req.body.fullName !== undefined) updates.fullName = req.body.fullName;
    if (req.body.username !== undefined) {
      const taken = await User.exists({
        _id: { $ne: req.user.sub },
        username: new RegExp(`^${escapeRegex(req.body.username)}$`, 'i'),
      });
      if (taken) {
        throw new AppError('Username already taken', 409, 'USERNAME_TAKEN');
      }
      updates.username = req.body.username;
    }
    if (req.body.onboardingCompleted !== undefined) {
      updates['preferences.onboardingCompleted'] = req.body.onboardingCompleted;
    }

    const user = await User.findByIdAndUpdate(
      req.user.sub,
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!user) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }
    if (req.body.username !== undefined) {
      addUsernameToBloom(user.username);
    }

    if (req.body.startingLevel) {
      const categories = await Category.find({ isActive: true }).lean();
      const existingProgress = await UserLevelProgress.find({ userId: req.user.sub }).lean();
      let maxUnlockedIdx = 0;
      for (const p of existingProgress) {
        const idx = Math.max(
          getLevelOrder(p.highestUnlockedLevelKey || 'learner'),
          getLevelOrder(p.currentLevelKey || 'learner')
        );
        if (idx > maxUnlockedIdx) maxUnlockedIdx = idx;
      }

      const requestedIdx = getLevelOrder(req.body.startingLevel);
      if (requestedIdx > maxUnlockedIdx) {
        throw new AppError(
          'Solve at least 45% of questions in your current level to unlock the next level',
          403,
          'LEVEL_LOCKED'
        );
      }

      await Promise.all(
        categories.map((cat) =>
          UserLevelProgress.updateOne(
            { userId: req.user.sub, categoryId: cat._id },
            {
              $set: {
                currentLevelKey: req.body.startingLevel,
                recentWindow: [],
                inPracticeMode: false,
              },
            },
            { upsert: true }
          )
        )
      );
    }

    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
});

// --- Google OAuth ---
authRouter.get('/oauth/google', (_req, res, next) => {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    next(new AppError('Google OAuth is not configured', 501, 'OAUTH_NOT_CONFIGURED'));
    return;
  }
  const state = crypto.randomBytes(16).toString('hex');
  res.cookie('oauth_state', state, {
    ...cookieOptions(),
    maxAge: 10 * 60 * 1000,
  });

  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: `${env.OAUTH_CALLBACK_BASE_URL}/google/callback`,
    response_type: 'code',
    scope: 'openid email profile',
    state,
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

authRouter.get('/oauth/google/callback', async (req, res) => {
  try {
    const { code, state } = req.query;
    const expectedState = req.cookies?.oauth_state;
    res.clearCookie('oauth_state', cookieOptions());

    if (!code || !state || state !== expectedState) {
      res.redirect(`${env.CLIENT_URL}/auth?error=oauth_state_mismatch`);
      return;
    }

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: String(code),
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: `${env.OAUTH_CALLBACK_BASE_URL}/google/callback`,
        grant_type: 'authorization_code',
      }),
    });
    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      res.redirect(`${env.CLIENT_URL}/auth?error=oauth_token_failed`);
      return;
    }

    const profileRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = await profileRes.json();

    if (!profile.id || !profile.email) {
      res.redirect(`${env.CLIENT_URL}/auth?error=oauth_profile_incomplete`);
      return;
    }

    const { user, token } = await findOrCreateGoogleUser({
      googleId: profile.id,
      email: profile.email,
      fullName: profile.name || '',
      suggestedUsername: profile.name || profile.email.split('@')[0],
      avatarUrl: profile.picture,
    });

    setAuthCookie(res, token);
    const targetPath = user.preferences?.onboardingCompleted ? '/' : '/onboarding';
    res.redirect(`${env.CLIENT_URL}${targetPath}#token=${encodeURIComponent(token)}`);
  } catch {
    res.redirect(`${env.CLIENT_URL}/auth?error=oauth_failed`);
  }
});
