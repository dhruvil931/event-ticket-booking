import request from 'supertest';
import { createApp } from '../src/app.js';
import { createTestDb, resetTestDb, closeTestDb } from './helpers/testDb.js';
import { TEST_JWT_SECRET, signTestToken, insertTestUser } from './helpers/tokenHelper.js';

// Returns a UTC ISO string offset by the given number of days from now.
function offsetIsoDays(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

// Inserts an event directly into SQLite for booking tests.
function insertEventRow(db, overrides = {}) {
  const now = new Date().toISOString();
  const data = {
    code: 'BOOK-101',
    name: 'Rock Arena Live',
    venue: 'City Dome',
    category: 'concert',
    date_time: offsetIsoDays(7),
    price: 45,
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

describe('Phase 4: Ticket Booking API (POST /api/events/:id/book)', () => {
  let db;
  let dbPath;
  let app;
  let userToken;
  let adminToken;
  let userId;

  beforeAll(() => {
    process.env.JWT_SECRET = TEST_JWT_SECRET;
    ({ db, dbPath } = createTestDb());
    app = createApp(db);
  });

  beforeEach(() => {
    resetTestDb(db);
    const user = insertTestUser(db, {
      name: 'Alice',
      email: 'alice@example.com',
      role: 'user',
    });
    const admin = insertTestUser(db, {
      name: 'Admin',
      email: 'admin@example.com',
      role: 'admin',
    });
    userId = user.id;
    userToken = signTestToken(user);
    adminToken = signTestToken(admin);
  });

  afterAll(() => {
    closeTestDb(db, dbPath);
  });

  test('returns 401 when unauthenticated', async () => {
    const eventId = insertEventRow(db);
    const res = await request(app).post(`/api/events/${eventId}/book`).send({ tickets: 1 });

    expect(res.status).toBe(401);
  });

  test('returns 404 when booking a non-existent event', async () => {
    const res = await request(app)
      .post('/api/events/99999/book')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1 });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: expect.any(String) });
  });

  test('books tickets, reduces seats_available, calculates total_price, and stores all booking fields', async () => {
    const eventId = insertEventRow(db, { price: 45, total_seats: 10, seats_available: 10 });

    const res = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 3 });

    expect(res.status).toBe(201);
    expect(res.body.booking).toMatchObject({
      id: expect.any(Number),
      user_id: userId,
      event_id: eventId,
      tickets: 3,
      total_price: 135,
      booked_at: expect.any(String),
      status: 'confirmed',
      cancelled_at: null,
    });

    const eventRow = db.prepare('SELECT seats_available FROM events WHERE id = ?').get(eventId);
    expect(eventRow.seats_available).toBe(7);
  });

  test('rejects invalid ticket values (0, -1, 1.5, "2", null, missing) and leaves seats unchanged', async () => {
    const eventId = insertEventRow(db, { total_seats: 10, seats_available: 10 });
    const badPayloads = [
      { tickets: 0 },
      { tickets: -1 },
      { tickets: 1.5 },
      { tickets: '2' },
      { tickets: null },
      {},
    ];

    for (const payload of badPayloads) {
      const res = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(payload);

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: expect.any(String) });
    }

    const eventRow = db.prepare('SELECT seats_available FROM events WHERE id = ?').get(eventId);
    expect(eventRow.seats_available).toBe(10);
  });

  test('rejects booking more tickets than available and leaves seats unchanged', async () => {
    const eventId = insertEventRow(db, { total_seats: 5, seats_available: 3 });

    const res = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 4 });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: expect.any(String) });
    const eventRow = db.prepare('SELECT seats_available FROM events WHERE id = ?').get(eventId);
    expect(eventRow.seats_available).toBe(3);
  });

  test('succeeds when booking the exact remaining seats and rejects when sold out', async () => {
    const eventId = insertEventRow(db, { total_seats: 4, seats_available: 4 });

    const lastSeatsRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 4 });

    expect(lastSeatsRes.status).toBe(201);
    expect(db.prepare('SELECT seats_available FROM events WHERE id = ?').get(eventId).seats_available).toBe(0);

    const soldOutRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1 });

    expect(soldOutRes.status).toBe(400);
    expect(soldOutRes.body).toEqual({ error: expect.any(String) });
  });

  test('rejects booking an event that has already started', async () => {
    const eventId = insertEventRow(db, {
      date_time: offsetIsoDays(-1),
      total_seats: 10,
      seats_available: 10,
    });

    const res = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: expect.any(String) });
    expect(db.prepare('SELECT seats_available FROM events WHERE id = ?').get(eventId).seats_available).toBe(10);
  });

  test('preserves historical booking total_price when event price changes later', async () => {
    const eventId = insertEventRow(db, { price: 50, total_seats: 10, seats_available: 10 });

    const bookRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(bookRes.status).toBe(201);
    expect(bookRes.body.booking.total_price).toBe(100);

    await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ price: 120 });

    const storedBooking = db
      .prepare('SELECT total_price FROM bookings WHERE id = ?')
      .get(bookRes.body.booking.id);
    expect(storedBooking.total_price).toBe(100);
  });

  test('never oversells when 10 parallel requests compete for 5 seats', async () => {
    const eventId = insertEventRow(db, { total_seats: 5, seats_available: 5 });

    const requests = Array.from({ length: 10 }, () =>
      request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 })
    );

    const responses = await Promise.all(requests);
    const successes = responses.filter((r) => r.status === 201);
    const failures = responses.filter((r) => r.status === 400);

    expect(successes).toHaveLength(5);
    expect(failures).toHaveLength(5);

    const eventRow = db.prepare('SELECT seats_available FROM events WHERE id = ?').get(eventId);
    expect(eventRow.seats_available).toBe(0);

    const bookingCount = db
      .prepare("SELECT COUNT(*) AS count FROM bookings WHERE event_id = ? AND status = 'confirmed'")
      .get(eventId).count;
    expect(bookingCount).toBe(5);
  });
});
