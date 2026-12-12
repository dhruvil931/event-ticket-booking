import { registerUser, loginUser } from '../services/authService.js';

// Handles POST /api/auth/register HTTP requests and returns the created user.
export function register(req, res, next) {
  try {
    const user = registerUser(req.app.locals.db, req.body);
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
}

// Handles POST /api/auth/login HTTP requests and returns JWT + user profile.
export function login(req, res, next) {
  try {
    const data = loginUser(req.app.locals.db, req.body);
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
}
