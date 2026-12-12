import { bookTickets, listMyBookings, cancelBooking } from '../services/bookingService.js';
import { parsePositiveId } from '../utils/validators.js';

// Handles POST /api/events/:id/book to reserve tickets for the logged-in user.
export function book(req, res, next) {
  try {
    const eventId = parsePositiveId(req.params.id, 'event ID');
    const tickets = req.body ? req.body.tickets : undefined;
    const booking = bookTickets(req.app.locals.db, req.user.id, eventId, tickets);
    res.status(201).json({ booking });
  } catch (err) {
    next(err);
  }
}

// Handles GET /api/bookings/me to return the logged-in user's bookings.
export function listMine(req, res, next) {
  try {
    const bookings = listMyBookings(req.app.locals.db, req.user.id);
    res.status(200).json({ bookings });
  } catch (err) {
    next(err);
  }
}

// Handles POST /api/bookings/:id/cancel to cancel a booking and return seats.
export function cancel(req, res, next) {
  try {
    const bookingId = parsePositiveId(req.params.id, 'booking ID');
    const booking = cancelBooking(req.app.locals.db, req.user.id, bookingId);
    res.status(200).json({ booking });
  } catch (err) {
    next(err);
  }
}
