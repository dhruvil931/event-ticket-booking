import request from 'supertest';
import { createApp } from '../src/app.js';
import { createTestDb, resetTestDb, closeTestDb } from './helpers/testDb.js';
import { TEST_JWT_SECRET, signTestToken, insertTestUser } from './helpers/tokenHelper.js';

// Returns a UTC ISO string offset by the given number of days from now.
function offsetIsoDays(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

// Inserts an event directly into SQLite for add-seats and my-bookings tests.
function insertEventRow(db, overrides = {}) {
  const now = new Date().toISOString();
  const data = {
    code: 'SEAT-101',
    name: 'Tech Expo 2026',
    venue: 'Expo Hall',
    category: 'conference',
    date_time: offsetIsoDays(10),
    price: 75,
    total_seats: 50,
    seats_available: 30,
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

// Inserts a booking directly into SQLite with an explicit booked_at timestamp.
function insertBookingRow(db, { userId, eventId, tickets, totalPrice, bookedAt }) {
  const result = db
    .prepare(
      `INSERT INTO bookings (user_id, event_id, tickets, total_price, booked_at, status)
       VALUES (?, ?, ?, ?, ?, 'confirmed')`
    )
    .run(userId, eventId, tickets, totalPrice, bookedAt);

  return Number(result.lastInsertRowid);
}

describe('Phase 5: Add Seats & My Bookings APIs', () => {
  let db;
  let dbPath;
  let app;
  let adminToken;
  let alice;
  let aliceToken;
  let bob;

  beforeAll(() => {
    process.env.JWT_SECRET = TEST_JWT_SECRET;
    ({ db, dbPath } = createTestDb());
    app = createApp(db);
  });

  beforeEach(() => {
    resetTestDb(db);
    const admin = insertTestUser(db, {
      name: 'Admin',
      email: 'admin@example.com',
      role: 'admin',
    });
    alice = insertTestUser(db, {
      name: 'Alice',
      email: 'alice@example.com',
      role: 'user',
    });
    bob = insertTestUser(db, {
      name: 'Bob',
      email: 'bob@example.com',
      role: 'user',
    });
    adminToken = signTestToken(admin);
    aliceToken = signTestToken(alice);
  });

  afterAll(() => {
    closeTestDb(db, dbPath);
  });

  describe('POST /api/events/:id/add-seats', () => {
    test('allows an admin to add seats, increasing total_seats and seats_available', async () => {
      const eventId = insertEventRow(db, { total_seats: 50, seats_available: 30 });

      const res = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 50 });

      expect(res.status).toBe(200);
      expect(res.body.event).toMatchObject({
        id: eventId,
        total_seats: 100,
        seats_available: 80,
      });
    });

    test('returns 403 when a non-admin user tries to add seats', async () => {
      const eventId = insertEventRow(db, { total_seats: 50, seats_available: 30 });

      const res = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${aliceToken}`)
        .send({ seats: 20 });

      expect(res.status).toBe(403);
      expect(res.body).toEqual({ error: expect.any(String) });
    });

    test('returns 401 when unauthenticated', async () => {
      const eventId = insertEventRow(db);

      const res = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .send({ seats: 10 });

      expect(res.status).toBe(401);
    });

    test('returns 404 when event does not exist', async () => {
      const res = await request(app)
        .post('/api/events/99999/add-seats')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 10 });

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: expect.any(String) });
    });

    test('rejects invalid seat values (0, -5, 2.5, "10", null, missing) and leaves seats unchanged', async () => {
      const eventId = insertEventRow(db, { total_seats: 50, seats_available: 30 });
      const badPayloads = [
        { seats: 0 },
        { seats: -5 },
        { seats: 2.5 },
        { seats: '10' },
        { seats: null },
        {},
      ];

      for (const payload of badPayloads) {
        const res = await request(app)
          .post(`/api/events/${eventId}/add-seats`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send(payload);

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: expect.any(String) });
      }

      const row = db.prepare('SELECT total_seats, seats_available FROM events WHERE id = ?').get(eventId);
      expect(row).toEqual({ total_seats: 50, seats_available: 30 });
    });
  });

  describe('GET /api/bookings/me', () => {
    test('returns 401 when unauthenticated', async () => {
      const res = await request(app).get('/api/bookings/me');

      expect(res.status).toBe(401);
    });

    test('returns only the logged-in user bookings with event details sorted newest first', async () => {
      const event1 = insertEventRow(db, {
        code: 'EVT-A',
        name: 'Older Show',
        venue: 'Hall A',
        date_time: offsetIsoDays(5),
      });
      const event2 = insertEventRow(db, {
        code: 'EVT-B',
        name: 'Newer Show',
        venue: 'Hall B',
        date_time: offsetIsoDays(12),
      });

      const olderId = insertBookingRow(db, {
        userId: alice.id,
        eventId: event1,
        tickets: 2,
        totalPrice: 150,
        bookedAt: '2026-12-01T10:00:00.000Z',
      });
      const newerId = insertBookingRow(db, {
        userId: alice.id,
        eventId: event2,
        tickets: 1,
        totalPrice: 75,
        bookedAt: '2026-12-05T10:00:00.000Z',
      });
      insertBookingRow(db, {
        userId: bob.id,
        eventId: event1,
        tickets: 3,
        totalPrice: 225,
        bookedAt: '2026-12-06T10:00:00.000Z',
      });

      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${aliceToken}`);

      expect(res.status).toBe(200);
      expect(res.body.bookings).toHaveLength(2);
      expect(res.body.bookings.map((b) => b.id)).toEqual([newerId, olderId]);
      expect(res.body.bookings[0]).toMatchObject({
        id: newerId,
        user_id: alice.id,
        event_id: event2,
        tickets: 1,
        total_price: 75,
        status: 'confirmed',
        event_name: 'Newer Show',
        event_venue: 'Hall B',
        event_date: expect.any(String),
      });
    });

    test('returns an empty list when the user has no bookings', async () => {
      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${aliceToken}`);

      expect(res.status).toBe(200);
      expect(res.body.bookings).toEqual([]);
    });
  });
});
