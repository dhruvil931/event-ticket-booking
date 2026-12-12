import { AppError } from '../utils/AppError.js';

// Blocks access unless the authenticated user holds the admin role.
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError(403, 'Admin access required'));
  }
  return next();
}
