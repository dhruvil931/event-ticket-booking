import { getUserProfile, updateUserProfile } from '../services/userService.js';

// Handles GET /api/users/me to return the signed-in user's profile and booking stats.
export function getMe(req, res, next) {
  try {
    const profile = getUserProfile(req.app.locals.db, req.user.id);
    res.status(200).json(profile);
  } catch (err) {
    next(err);
  }
}

// Handles PUT /api/users/me to update the signed-in user's name or password.
export function updateMe(req, res, next) {
  try {
    const updated = updateUserProfile(req.app.locals.db, req.user.id, req.body);
    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
}
