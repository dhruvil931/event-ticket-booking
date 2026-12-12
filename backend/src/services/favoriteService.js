import { findEventOrThrow } from './eventService.js';

// Adds or removes an event from the user's favorites and returns the new state.
export function toggleFavorite(db, userId, eventId) {
  findEventOrThrow(db, eventId);
  const existing = db
    .prepare('SELECT 1 FROM favorites WHERE user_id = ? AND event_id = ?')
    .get(userId, eventId);

  if (existing) {
    db.prepare('DELETE FROM favorites WHERE user_id = ? AND event_id = ?').run(userId, eventId);
    return { favorited: false, eventId };
  }

  const now = new Date().toISOString();
  db.prepare('INSERT INTO favorites (user_id, event_id, created_at) VALUES (?, ?, ?)').run(
    userId,
    eventId,
    now
  );
  return { favorited: true, eventId };
}

// Lists all events favorited by the logged-in user, sorted by event date ascending.
export function listUserFavorites(db, userId) {
  return db
    .prepare(
      `SELECT e.*
       FROM favorites f
       JOIN events e ON e.id = f.event_id
       WHERE f.user_id = ?
       ORDER BY e.date_time ASC`
    )
    .all(userId);
}
