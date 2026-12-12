import { AppError } from '../utils/AppError.js';
import { validatePositiveWholeNumber } from '../utils/validators.js';
import { findEventOrThrow } from './eventService.js';

// Inserts a confirmed booking row with a price snapshot at the time of purchase.
function insertBookingRecord(db, userId, event, tickets, bookedAt) {
  const totalPrice = Number((event.price * tickets).toFixed(2));
  const result = db
    .prepare(
      `INSERT INTO bookings (user_id, event_id, tickets, total_price, booked_at, status)
       VALUES (?, ?, ?, ?, ?, 'confirmed')`
    )
    .run(userId, event.id, tickets, totalPrice, bookedAt);

  return db.prepare('SELECT * FROM bookings WHERE id = ?').get(result.lastInsertRowid);
}

// Books tickets for an upcoming event inside one atomic SQLite transaction.
export function bookTickets(db, userId, eventId, rawTickets) {
  const tickets = validatePositiveWholeNumber(rawTickets, 'tickets');

  const executeBooking = db.transaction(() => {
    const event = findEventOrThrow(db, eventId);
    const now = new Date().toISOString();
    if (event.date_time <= now) {
      throw new AppError(400, 'Cannot book tickets for an event that has already started');
    }

    const updateResult = db
      .prepare('UPDATE events SET seats_available = seats_available - ?, updated_at = ? WHERE id = ? AND seats_available >= ?')
      .run(tickets, now, eventId, tickets);

    if (updateResult.changes === 0) {
      throw new AppError(400, 'Not enough seats available');
    }

    return insertBookingRecord(db, userId, event, tickets, now);
  });

  return executeBooking();
}

// Lists bookings belonging to the given user with event details, newest first.
export function listMyBookings(db, userId) {
  return db
    .prepare(
      `SELECT b.*, e.name AS event_name, e.venue AS event_venue, e.date_time AS event_date,
              e.code AS event_code, e.category AS event_category
       FROM bookings b
       JOIN events e ON e.id = b.event_id
       WHERE b.user_id = ?
       ORDER BY b.booked_at DESC, b.id DESC`
    )
    .all(userId);
}

// Verifies ownership, current booking status, and event start time before cancelling.
function validateCancellationAllowed(booking, event, userId, nowIso) {
  if (booking.user_id !== userId) {
    throw new AppError(403, 'You can only cancel your own bookings');
  }
  if (booking.status === 'cancelled') {
    throw new AppError(409, 'Booking is already cancelled');
  }
  if (event.date_time <= nowIso) {
    throw new AppError(400, 'Cannot cancel a booking after the event has started');
  }
}

// Cancels a confirmed booking and returns its tickets to the event inside one transaction.
export function cancelBooking(db, userId, bookingId) {
  const executeCancel = db.transaction(() => {
    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
    if (!booking) {
      throw new AppError(404, 'Booking not found');
    }

    const event = findEventOrThrow(db, booking.event_id);
    const now = new Date().toISOString();
    validateCancellationAllowed(booking, event, userId, now);

    db.prepare("UPDATE bookings SET status = 'cancelled', cancelled_at = ? WHERE id = ?")
      .run(now, bookingId);
    db.prepare('UPDATE events SET seats_available = seats_available + ?, updated_at = ? WHERE id = ?')
      .run(booking.tickets, now, booking.event_id);

    return db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
  });

  return executeCancel();
}
