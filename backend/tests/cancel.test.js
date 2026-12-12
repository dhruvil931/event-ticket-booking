import request from 'supertest';
import { createApp } from '../src/app.js';
import { createTestDb, resetTestDb, closeTestDb } from './helpers/testDb.js';
import { TEST_JWT_SECRET, signTestToken, insertTestUser } from './helpers/tokenHelper.js';

// Returns a UTC ISO string offset by the given number of days from now.
function offsetIsoDays(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

// Inserts an event directly into SQLite for cancellation tests.
function insertEventRow(db, overrides = {}) {
  const now = new Date().toISOString();
  const data = {
    code: 'CAN-101',
    name: 'Symphony Gala',
    venue: 'Opera House',
    category: 'concert',
    date_time: offsetIsoDays(8),
    price: 60,
    total_seats: 10,
    seats_available: 10,
    created_at: now,
    updated_at: now,
    ...overrides,
  };

  const result = db
    .prepare(
      `INSERT INTO events (code, name, venue, category, date_time, price, total_seats, seats_available, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      data.code,
      data.name,
      data.venue,
      data.category,
      data.date_time,
      data.price,
      data.total_seats,
      data.seats_available,
      data.created_at,
      data.updated_at
    );

  return Number(result.lastInsertRowid);
}

describe('Phase 6: Booking Cancellation API (POST /api/bookings/:id/cancel)', () => {
  let db;
  let dbPath;
  let app;
  let alice;
  let aliceToken;
  let bobToken;

  beforeAll(() => {
    process.env.JWT_SECRET = TEST_JWT_SECRET;
    ({ db, dbPath } = createTestDb());
    app = createApp(db);
  });

  beforeEach(() => {
    resetTestDb(db);
    alice = insertTestUser(db, {
      name: 'Alice',
      email: 'alice@example.com',
      role: 'user',
    });
    const bob = insertTestUser(db, {
      name: 'Bob',
      email: 'bob@example.com',
      role: 'user',
    });
    aliceToken = signTestToken(alice);
    bobToken = signTestToken(bob);
  });

  afterAll(() => {
    closeTestDb(db, dbPath);
  });

  test('returns 401 when unauthenticated', async () => {
    const res = await request(app).post('/api/bookings/1/cancel');

    expect(res.status).toBe(401);
  });

  test('returns 404 when booking does not exist', async () => {
    const res = await request(app)
      .post('/api/bookings/99999/cancel')
      .set('Authorization', `Bearer ${aliceToken}`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: expect.any(String) });
  });

  test('allows the booking owner to cancel and returns tickets to seats_available', async () => {
    const eventId = insertEventRow(db, { total_seats: 10, seats_available: 10 });
    const bookRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ tickets: 4 });

    const bookingId = bookRes.body.booking.id;

    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${aliceToken}`);

    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.booking).toMatchObject({
      id: bookingId,
      status: 'cancelled',
      cancelled_at: expect.any(String),
    });

    const eventRow = db.prepare('SELECT seats_available FROM events WHERE id = ?').get(eventId);
    expect(eventRow.seats_available).toBe(10);
  });

  test('returns 403 when another user tries to cancel someone else booking', async () => {
    const eventId = insertEventRow(db, { total_seats: 10, seats_available: 10 });
    const bookRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ tickets: 2 });

    const cancelRes = await request(app)
      .post(`/api/bookings/${bookRes.body.booking.id}/cancel`)
      .set('Authorization', `Bearer ${bobToken}`);

    expect(cancelRes.status).toBe(403);
    expect(cancelRes.body).toEqual({ error: expect.any(String) });
    expect(db.prepare('SELECT seats_available FROM events WHERE id = ?').get(eventId).seats_available).toBe(8);
  });

  test('returns 409 when cancelling an already cancelled booking', async () => {
    const eventId = insertEventRow(db, { total_seats: 10, seats_available: 10 });
    const bookRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ tickets: 3 });

    const bookingId = bookRes.body.booking.id;
    await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${aliceToken}`);

    const secondCancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${aliceToken}`);

    expect(secondCancelRes.status).toBe(409);
    expect(secondCancelRes.body).toEqual({ error: expect.any(String) });
    expect(db.prepare('SELECT seats_available FROM events WHERE id = ?').get(eventId).seats_available).toBe(10);
  });

  test('returns 400 when trying to cancel a booking after the event has started', async () => {
    const eventId = insertEventRow(db, {
      date_time: offsetIsoDays(-1),
      total_seats: 10,
      seats_available: 8,
    });
    const insertRes = db
      .prepare(
        `INSERT INTO bookings (user_id, event_id, tickets, total_price, booked_at, status)
         VALUES (?, ?, 2, 120, ?, 'confirmed')`
      )
      .run(alice.id, eventId, offsetIsoDays(-3));

    const cancelRes = await request(app)
      .post(`/api/bookings/${insertRes.lastInsertRowid}/cancel`)
      .set('Authorization', `Bearer ${aliceToken}`);

    expect(cancelRes.status).toBe(400);
    expect(cancelRes.body).toEqual({ error: expect.any(String) });
    expect(db.prepare('SELECT seats_available FROM events WHERE id = ?').get(eventId).seats_available).toBe(8);
  });

  test('shows the cancelled booking as cancelled in GET /api/bookings/me', async () => {
    const eventId = insertEventRow(db);
    const bookRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ tickets: 2 });

    await request(app)
      .post(`/api/bookings/${bookRes.body.booking.id}/cancel`)
      .set('Authorization', `Bearer ${aliceToken}`);

    const meRes = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${aliceToken}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.bookings[0]).toMatchObject({
      id: bookRes.body.booking.id,
      status: 'cancelled',
      cancelled_at: expect.any(String),
    });
  });

  test('allows rebooking seats that were returned after cancellation', async () => {
    const eventId = insertEventRow(db, { total_seats: 3, seats_available: 3 });

    const firstBook = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ tickets: 3 });
    expect(firstBook.status).toBe(201);

    const cancelRes = await request(app)
      .post(`/api/bookings/${firstBook.body.booking.id}/cancel`)
      .set('Authorization', `Bearer ${aliceToken}`);
    expect(cancelRes.status).toBe(200);

    const rebookRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${bobToken}`)
      .send({ tickets: 3 });
    expect(rebookRes.status).toBe(201);
    expect(db.prepare('SELECT seats_available FROM events WHERE id = ?').get(eventId).seats_available).toBe(0);
  });
});
