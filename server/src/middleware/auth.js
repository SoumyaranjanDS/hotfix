import { verifyAuthToken } from '../services/authService.js';
import { AppError } from './errorHandler.js';

export function requireAuth(req, _res, next) {
  const cookieToken = req.cookies?.token;
  const header = req.headers.authorization;
  const bearerToken = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
  const token = cookieToken || bearerToken;

  if (!token) {
    next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    return;
  }

  try {
    req.user = verifyAuthToken(token);
    next();
  } catch {
    next(new AppError('Invalid or expired token', 401, 'TOKEN_EXPIRED'));
  }
}

export function requireAdmin(req, _res, next) {
  if (!req.user) {
    next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    return;
  }
  if (req.user.role !== 'admin') {
    next(new AppError('Admin access required', 403, 'FORBIDDEN'));
    return;
  }
  next();
}
