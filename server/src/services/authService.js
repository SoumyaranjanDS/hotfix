import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import { User } from '../models/User.js';
import { getXpLevelInfo } from './gamificationService.js';
import { addUsernameToBloom } from './usernameBloomService.js';

export function signAuthToken(payload) {
  if (!env.JWT_EXPIRES_IN || env.JWT_EXPIRES_IN === 'never') {
    return jwt.sign(payload, env.JWT_SECRET);
  }
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

export function verifyAuthToken(token) {
  return jwt.verify(token, env.JWT_SECRET);
}

export function sanitizeUser(user) {
  return {
    id: user._id.toString(),
    email: user.email,
    username: user.username,
    fullName: user.fullName || '',
    avatarUrl: user.avatarUrl,
    role: user.role,
    preferences: user.preferences,
    gamification: {
      ...(user.gamification?.toObject ? user.gamification.toObject() : user.gamification),
      ...getXpLevelInfo(user.gamification?.totalXp ?? 0),
    },
    createdAt: user.createdAt,
  };
}

function buildTokenForUser(user) {
  return signAuthToken({
    sub: user._id.toString(),
    role: user.role,
    username: user.username,
  });
}

export function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function generateUniqueUsername(base) {
  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 18);
  const seed = cleaned.length >= 3 ? cleaned : `dev_${crypto.randomBytes(2).toString('hex')}`;

  let candidate = seed;
  for (let i = 0; i < 5; i++) {
    const exists = await User.exists({
      username: new RegExp(`^${escapeRegex(candidate)}$`, 'i'),
    });
    if (!exists) return candidate;
    candidate = `${seed.slice(0, 18)}_${crypto.randomBytes(2).toString('hex')}`;
  }
  return `dev_${crypto.randomBytes(4).toString('hex')}`;
}

export async function registerUser(input) {
  const existing = await User.findOne({
    $or: [
      { email: input.email },
      { username: new RegExp(`^${escapeRegex(input.username)}$`, 'i') },
    ],
  });
  if (existing) {
    throw new AppError(
      existing.email === input.email ? 'Email already registered' : 'Username already taken',
      409,
      'USER_EXISTS'
    );
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await User.create({
    email: input.email,
    username: input.username,
    passwordHash,
  });
  addUsernameToBloom(user.username);

  return { user: sanitizeUser(user), token: buildTokenForUser(user) };
}

export async function loginUser(input) {
  const identifier = input.identifier.toLowerCase();
  const user = await User.findOne({
    $or: [{ email: identifier }, { username: input.identifier }],
  }).select('+passwordHash');

  if (!user || !user.passwordHash) {
    throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
  }
  if (user.isBanned) {
    throw new AppError('Account is suspended', 403, 'ACCOUNT_BANNED');
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) {
    throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
  }

  return { user: sanitizeUser(user), token: buildTokenForUser(user) };
}

export async function findOrCreateGoogleUser(profile) {
  let user = await User.findOne({
    $or: [{ googleId: profile.googleId }, { email: profile.email.toLowerCase() }],
  });

  if (user) {
    if (user.isBanned) {
      throw new AppError('Account is suspended', 403, 'ACCOUNT_BANNED');
    }
    if (!user.googleId) {
      user.googleId = profile.googleId;
    }
    if (!user.avatarUrl && profile.avatarUrl) {
      user.avatarUrl = profile.avatarUrl;
    }
    if (!user.fullName && profile.fullName) {
      user.fullName = profile.fullName;
    }
    await user.save();
  } else {
    const username = await generateUniqueUsername(profile.suggestedUsername);
    user = await User.create({
      email: profile.email.toLowerCase(),
      username,
      fullName: profile.fullName || '',
      avatarUrl: profile.avatarUrl,
      googleId: profile.googleId,
    });
    addUsernameToBloom(user.username);
  }

  return { user: sanitizeUser(user), token: buildTokenForUser(user) };
}
