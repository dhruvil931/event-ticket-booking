import { toggleFavorite, listUserFavorites } from '../services/favoriteService.js';
import { parsePositiveId } from '../utils/validators.js';

// Handles POST /api/favorites/:eventId to toggle an event favorite.
export function toggle(req, res, next) {
  try {
    const eventId = parsePositiveId(req.params.eventId, 'event ID');
    const result = toggleFavorite(req.app.locals.db, req.user.id, eventId);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

// Handles GET /api/favorites to return the logged-in user's favorited events.
export function list(req, res, next) {
  try {
    const events = listUserFavorites(req.app.locals.db, req.user.id);
    res.status(200).json({ events });
  } catch (err) {
    next(err);
  }
}
