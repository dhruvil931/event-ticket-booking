import bcrypt from 'bcryptjs';
import { AppError } from '../utils/AppError.js';
import { validateRequiredText } from '../utils/validators.js';
import { toPublicUser } from './authService.js';

// Resolves the updated user name when provided, rejecting blank strings.
function resolveNextName(currentName, rawName) {
  if (rawName === undefined) return currentName;
  return validateRequiredText(rawName, 'Name');
}

// Verifies oldPassword and hashes newPassword when the user requests a password change.
function resolveNextPasswordHash(currentHash, oldPassword, newPassword) {
  if (newPassword === undefined || newPassword === '') return currentHash;
  if (typeof oldPassword !== 'string' || oldPassword.length === 0) {
    throw new AppError(400, 'Current password is required to set a new password');
  }
  if (!bcrypt.compareSync(oldPassword, currentHash)) {
    throw new AppError(401, 'Current password is incorrect');
  }
  if (typeof newPassword !== 'string' || newPassword.length < 8) {
    throw new AppError(400, 'New password must be at least 8 characters long');
  }
  return bcrypt.hashSync(newPassword, 10);
}

// Fetches the authenticated user's public profile and confirmed booking totals.
export function getUserProfile(db, userId) {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  if (!user) throw new AppError(404, 'User not found');

  const stats = db
    .prepare(
      `SELECT COALESCE(SUM(tickets), 0) AS ticketsBooked,
              COALESCE(SUM(total_price), 0) AS totalSpent
       FROM bookings
       WHERE user_id = ? AND status = 'confirmed'`
    )
    .get(userId);

  return { user: toPublicUser(user), stats };
}

// Updates the authenticated user's display name and/or password safely.
export function updateUserProfile(db, userId, body) {
  const data = body || {};
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  if (!user) throw new AppError(404, 'User not found');

  const nextName = resolveNextName(user.name, data.name);
  const nextHash = resolveNextPasswordHash(user.password_hash, data.oldPassword, data.newPassword);

  db.prepare('UPDATE users SET name = ?, password_hash = ? WHERE id = ?').run(nextName, nextHash, userId);
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  return { user: toPublicUser(updated) };
}
