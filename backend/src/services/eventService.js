import { AppError } from '../utils/AppError.js';
import { validateEventInput, validateSearchQuery, validatePositiveWholeNumber } from '../utils/validators.js';

// Fetches a single event by ID or throws 404 when it does not exist.
export function findEventOrThrow(db, eventId) {
  const event = db.prepare('SELECT * FROM events WHERE id = ?').get(eventId);
  if (!event) {
    throw new AppError(404, 'Event not found');
  }
  return event;
}

// Merges incoming update fields over existing event defaults before validation.
function mergeEventInput(existing, input) {
  return {
    code: existing.code,
    name: existing.name,
    venue: existing.venue,
    category: existing.category,
    dateTime: existing.date_time,
    price: existing.price,
    seats: existing.total_seats,
    ...(input || {}),
  };
}

// Calculates new seats_available and rejects totals lower than tickets already sold.
function computeUpdatedSeats(existing, newTotalSeats) {
  const ticketsSold = existing.total_seats - existing.seats_available;
  if (newTotalSeats < ticketsSold) {
    throw new AppError(400, 'Total seats cannot be lower than tickets already sold');
  }
  return newTotalSeats - ticketsSold;
}

// Creates a new event with unique code and sets seats_available equal to total_seats.
export function createEvent(db, input) {
  const data = validateEventInput(input);
  const existing = db.prepare('SELECT id FROM events WHERE code = ?').get(data.code);
  if (existing) {
    throw new AppError(409, 'Event code already exists');
  }

  const now = new Date().toISOString();
  const result = db
    .prepare(
      `INSERT INTO events (code, name, venue, category, date_time, price, total_seats, seats_available, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(data.code, data.name, data.venue, data.category, data.dateTime, data.price, data.seats, data.seats, now, now);

  return findEventOrThrow(db, Number(result.lastInsertRowid));
}

// Lists only upcoming events sorted chronologically from soonest to latest.
export function listUpcomingEvents(db) {
  const now = new Date().toISOString();
  return db
    .prepare('SELECT * FROM events WHERE date_time > ? ORDER BY date_time ASC')
    .all(now);
}

// Updates an event, checking code uniqueness and preserving already sold seats.
export function updateEvent(db, eventId, input) {
  const existing = findEventOrThrow(db, eventId);
  const data = validateEventInput(mergeEventInput(existing, input));
  const duplicate = db.prepare('SELECT id FROM events WHERE code = ? AND id != ?').get(data.code, eventId);
  if (duplicate) {
    throw new AppError(409, 'Event code already exists');
  }

  const seatsAvailable = computeUpdatedSeats(existing, data.seats);
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE events
     SET code = ?, name = ?, venue = ?, category = ?, date_time = ?, price = ?, total_seats = ?, seats_available = ?, updated_at = ?
     WHERE id = ?`
  ).run(data.code, data.name, data.venue, data.category, data.dateTime, data.price, data.seats, seatsAvailable, now, eventId);

  return findEventOrThrow(db, eventId);
}

// Deletes an event unless it still has confirmed bookings.
export function deleteEvent(db, eventId) {
  findEventOrThrow(db, eventId);
  const confirmed = db
    .prepare("SELECT id FROM bookings WHERE event_id = ? AND status = 'confirmed' LIMIT 1")
    .get(eventId);
  if (confirmed) {
    throw new AppError(409, 'Cancel bookings first before deleting this event');
  }

  const removeTx = db.transaction(() => {
    db.prepare("DELETE FROM bookings WHERE event_id = ? AND status = 'cancelled'").run(eventId);
    db.prepare('DELETE FROM events WHERE id = ?').run(eventId);
  });
  removeTx();
}

// Builds a parameterized WHERE clause combining active search filters with AND.
function buildSearchWhere(filters, nowIso) {
  const conditions = ['date_time > ?'];
  const params = [nowIso];

  for (const field of ['name', 'venue', 'category']) {
    if (filters[field]) {
      conditions.push(`LOWER(${field}) LIKE ?`);
      params.push(`%${filters[field].toLowerCase()}%`);
    }
  }

  const rangeBounds = [
    ['date_time >= ?', filters.dateFrom],
    ['date_time <= ?', filters.dateTo],
    ['price >= ?', filters.minPrice],
    ['price <= ?', filters.maxPrice],
  ];
  for (const [clause, value] of rangeBounds) {
    if (value !== undefined) {
      conditions.push(clause);
      params.push(value);
    }
  }
  return { whereSql: conditions.join(' AND '), params };
}

// Searches upcoming events matching all provided filter criteria, sorted by date.
export function searchEvents(db, query) {
  const filters = validateSearchQuery(query);
  const { whereSql, params } = buildSearchWhere(filters, new Date().toISOString());
  return db
    .prepare(`SELECT * FROM events WHERE ${whereSql} ORDER BY date_time ASC`)
    .all(...params);
}

// Adds extra seats to an existing event by increasing both total and available counts.
export function addSeatsToEvent(db, eventId, rawSeats) {
  const seatsToAdd = validatePositiveWholeNumber(rawSeats, 'seats');
  findEventOrThrow(db, eventId);
  const now = new Date().toISOString();

  db.prepare(
    `UPDATE events
     SET total_seats = total_seats + ?, seats_available = seats_available + ?, updated_at = ?
     WHERE id = ?`
  ).run(seatsToAdd, seatsToAdd, now, eventId);

  return findEventOrThrow(db, eventId);
}
