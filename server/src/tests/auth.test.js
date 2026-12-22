import { describe, expect, it, vi } from 'vitest';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { signAuthToken, verifyAuthToken } from '../services/authService.js';
import {
  addUsernameToBloom,
  bloomMightContainUsername,
  exportUsernameBloom,
  resetUsernameBloomForTests,
} from '../services/usernameBloomService.js';
import { loginSchema, registerSchema } from '../validators/authValidator.js';

describe('auth validators', () => {
  it('accepts valid registration input and normalizes email', () => {
    const parsed = registerSchema.parse({
      email: '  Dev@Example.COM ',
      username: 'dev_user1',
      password: 'password123',
    });
    expect(parsed.email).toBe('dev@example.com');
    expect(parsed.username).toBe('dev_user1');
  });

  it('rejects short password or invalid username', () => {
    expect(() =>
      registerSchema.parse({ email: 'a@b.com', username: 'a!', password: '123' })
    ).toThrow();
  });

  it('requires identifier and password for login', () => {
    const parsed = loginSchema.parse({ identifier: 'dev_user1', password: 'secret' });
    expect(parsed.identifier).toBe('dev_user1');
    expect(() => loginSchema.parse({ identifier: '', password: '' })).toThrow();
  });
});

describe('single JWT auth', () => {
  it('signs and verifies auth JWT', () => {
    const token = signAuthToken({ sub: 'u123', role: 'user', username: 'dev' });
    const decoded = verifyAuthToken(token);
    expect(decoded.sub).toBe('u123');
    expect(decoded.role).toBe('user');
    expect(decoded.username).toBe('dev');
  });
});

describe('auth middleware', () => {
  it('rejects missing token in requireAuth', () => {
    const req = { cookies: {}, headers: {} };
    const next = vi.fn();
    requireAuth(req, {}, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 401 }));
  });

  it('allows valid cookie or bearer token and enforces admin role', () => {
    const token = signAuthToken({ sub: 'u1', role: 'user', username: 'alice' });
    const req = { cookies: { token }, headers: {} };
    const next = vi.fn();

    requireAuth(req, {}, next);
    expect(req.user?.sub).toBe('u1');
    expect(next).toHaveBeenCalledWith();

    const adminNext = vi.fn();
    requireAdmin(req, {}, adminNext);
    expect(adminNext).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 403 }));
  });
});

describe('usernameBloomService', () => {
  it('adds usernames case-insensitively and exports compact bitset', () => {
    resetUsernameBloomForTests();
    addUsernameToBloom('Soumya_Dev');
    expect(bloomMightContainUsername('soumya_dev')).toBe(true);
    expect(bloomMightContainUsername('SOUMYA_DEV')).toBe(true);
    expect(bloomMightContainUsername('unseen_handle_99123')).toBe(false);
    const exported = exportUsernameBloom();
    expect(exported.bitCount).toBe(65536);
    expect(exported.hashCount).toBe(5);
    expect(typeof exported.bitsBase64).toBe('string');
  });
});
