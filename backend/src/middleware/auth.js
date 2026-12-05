import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/helpers.js';
import { verifyAuthToken } from '../utils/jwt.js';

export async function authenticate(req, res, next) {
  try {
    const token = req.cookies?.[env.cookie.name];
    if (!token) {
      return next(new ApiError(401, 'Authentication required. Please sign in.'));
    }

    const decoded = verifyAuthToken(token);
    const rows = await query(
      'SELECT id, name, email, phone, role, is_active FROM users WHERE id = ? LIMIT 1',
      [decoded.id]
    );

    if (!rows.length || !rows[0].is_active) {
      return next(new ApiError(401, 'Account not found or inactive.'));
    }

    req.user = rows[0];
    next();
  } catch (error) {
    return next(new ApiError(401, 'Invalid or expired session. Please sign in again.'));
  }
}

export async function optionalAuth(req, res, next) {
  try {
    const token = req.cookies?.[env.cookie.name];
    if (!token) return next();
    const decoded = verifyAuthToken(token);
    const rows = await query(
      'SELECT id, name, email, phone, role, is_active FROM users WHERE id = ? LIMIT 1',
      [decoded.id]
    );
    if (rows.length && rows[0].is_active) {
      req.user = rows[0];
    }
  } catch {
    // Ignore invalid optional token
  }
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.'));
    }
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, 'Access denied. Insufficient permissions.'));
    }
    next();
  };
}
