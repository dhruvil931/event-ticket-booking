import {
  createEvent,
  findEventOrThrow,
  listUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
  addSeatsToEvent,
} from '../services/eventService.js';
import { parsePositiveId } from '../utils/validators.js';

// Handles POST /api/events to create a new event (admin only).
export function create(req, res, next) {
  try {
    const event = createEvent(req.app.locals.db, req.body);
    res.status(201).json({ event });
  } catch (err) {
    next(err);
  }
}

// Handles GET /api/events to return upcoming events sorted by date.
export function list(req, res, next) {
  try {
    const events = listUpcomingEvents(req.app.locals.db);
    res.status(200).json({ events });
  } catch (err) {
    next(err);
  }
}

// Handles GET /api/events/search to filter upcoming events by query params.
export function search(req, res, next) {
  try {
    const events = searchEvents(req.app.locals.db, req.query);
    res.status(200).json({ events });
  } catch (err) {
    next(err);
  }
}

// Handles GET /api/events/:id to return a single event by ID.
export function getById(req, res, next) {
  try {
    const eventId = parsePositiveId(req.params.id, 'event ID');
    const event = findEventOrThrow(req.app.locals.db, eventId);
    res.status(200).json({ event });
  } catch (err) {
    next(err);
  }
}

// Handles PUT /api/events/:id to update an existing event (admin only).
export function update(req, res, next) {
  try {
    const eventId = parsePositiveId(req.params.id, 'event ID');
    const event = updateEvent(req.app.locals.db, eventId, req.body);
    res.status(200).json({ event });
  } catch (err) {
    next(err);
  }
}

// Handles DELETE /api/events/:id to delete an event without confirmed bookings (admin only).
export function remove(req, res, next) {
  try {
    const eventId = parsePositiveId(req.params.id, 'event ID');
    deleteEvent(req.app.locals.db, eventId);
    res.status(200).json({ message: 'Event deleted' });
  } catch (err) {
    next(err);
  }
}

// Handles POST /api/events/:id/add-seats to add capacity to an event (admin only).
export function addSeats(req, res, next) {
  try {
    const eventId = parsePositiveId(req.params.id, 'event ID');
    const seats = req.body ? req.body.seats : undefined;
    const event = addSeatsToEvent(req.app.locals.db, eventId, seats);
    res.status(200).json({ event });
  } catch (err) {
    next(err);
  }
}
