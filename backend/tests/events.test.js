import request from 'supertest';
import { createApp } from '../src/app.js';
import { createTestDb, resetTestDb, closeTestDb } from './helpers/testDb.js';
import { TEST_JWT_SECRET, signTestToken, insertTestUser } from './helpers/tokenHelper.js';

// Returns a UTC ISO string offset by the given number of days from now.
function offsetIsoDays(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

// Builds a valid event payload for POST /api/events with optional overrides.
function makeEventPayload(overrides = {}) {
  return {
    code: 'EVT-101',
    name: 'Summer Jazz Night',
    venue: 'Blue Note Hall',
    category: 'concert',
    dateTime: offsetIsoDays(10),
    price: 49.5,
    seats: 100,
    ...overrides,
  };
}

// Inserts an event directly in SQLite (used to set up past events or pre-existing rows).
function insertEventRow(db, overrides = {}) {
  const now = new Date().toISOString();
  const data = {
    code: 'EVT-SEED',
    name: 'Seeded Event',
    venue: 'Main Arena',
    category: 'conference',
    date_time: offsetIsoDays(5),
    price: 25,
    total_seats: 50,
    seats_available: 50,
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

describe('Phase 2: Events CRUD API', () => {
  let db;
  let dbPath;
  let app;
  let adminToken;
  let userToken;
  let userId;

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
    const user = insertTestUser(db, {
      name: 'Regular User',
      email: 'user@example.com',
      role: 'user',
    });
    userId = user.id;
    adminToken = signTestToken(admin);
    userToken = signTestToken(user);
  });

  afterAll(() => {
    closeTestDb(db, dbPath);
  });

  describe('POST /api/events', () => {
    test('allows an admin to create a valid event with seats_available equal to total_seats', async () => {
      const payload = makeEventPayload();
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      expect(res.status).toBe(201);
      expect(res.body.event).toMatchObject({
        id: expect.any(Number),
        code: 'EVT-101',
        name: 'Summer Jazz Night',
        venue: 'Blue Note Hall',
        category: 'concert',
        price: 49.5,
        total_seats: 100,
        seats_available: 100,
      });
    });

    test('returns 403 when a regular user tries to create an event', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send(makeEventPayload());

      expect(res.status).toBe(403);
      expect(res.body).toEqual({ error: expect.any(String) });
    });

    test('returns 409 when creating an event with a duplicate code', async () => {
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(makeEventPayload({ code: 'DUP-1' }));

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(makeEventPayload({ code: 'DUP-1', name: 'Another Event' }));

      expect(res.status).toBe(409);
      expect(res.body).toEqual({ error: expect.any(String) });
    });

    test('returns 400 for invalid price, seats, category, or date format', async () => {
      const badPayloads = [
        makeEventPayload({ price: -10 }),
        makeEventPayload({ seats: -5 }),
        makeEventPayload({ seats: 12.5 }),
        makeEventPayload({ category: 'festival' }),
        makeEventPayload({ dateTime: 'not-a-date' }),
      ];

      for (const payload of badPayloads) {
        const res = await request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(payload);

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: expect.any(String) });
      }
    });

    test('returns 400 when event date is in the past', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(makeEventPayload({ dateTime: offsetIsoDays(-1) }));

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: expect.any(String) });
    });
  });

  describe('GET /api/events', () => {
    test('returns 401 when no token is provided', async () => {
      const res = await request(app).get('/api/events');

      expect(res.status).toBe(401);
      expect(res.body).toEqual({ error: expect.any(String) });
    });

    test('returns only upcoming events sorted by date ascending', async () => {
      insertEventRow(db, { code: 'PAST-1', name: 'Old Show', date_time: offsetIsoDays(-2) });
      insertEventRow(db, { code: 'LATER-1', name: 'Later Show', date_time: offsetIsoDays(15) });
      insertEventRow(db, { code: 'SOON-1', name: 'Sooner Show', date_time: offsetIsoDays(3) });

      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.events.map((e) => e.code)).toEqual(['SOON-1', 'LATER-1']);
    });
  });

  describe('PUT /api/events/:id', () => {
    test('updates event fields and adjusts seats_available relative to seats sold', async () => {
      const eventId = insertEventRow(db, {
        code: 'UPD-1',
        total_seats: 100,
        seats_available: 80, // 20 tickets already sold
      });

      const res = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(makeEventPayload({ code: 'UPD-1', name: 'Updated Show', seats: 120, price: 60 }));

      expect(res.status).toBe(200);
      expect(res.body.event).toMatchObject({
        id: eventId,
        code: 'UPD-1',
        name: 'Updated Show',
        total_seats: 120,
        seats_available: 100,
        price: 60,
      });
    });

    test('returns 400 when reducing total seats below already sold tickets', async () => {
      const eventId = insertEventRow(db, {
        code: 'UPD-LOW',
        total_seats: 100,
        seats_available: 70, // 30 tickets already sold
      });

      const res = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(makeEventPayload({ code: 'UPD-LOW', seats: 25 }));

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: expect.any(String) });
    });

    test('returns 409 when changing code to one used by another event', async () => {
      insertEventRow(db, { code: 'FIRST-1' });
      const secondId = insertEventRow(db, { code: 'SECOND-2' });

      const res = await request(app)
        .put(`/api/events/${secondId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(makeEventPayload({ code: 'FIRST-1' }));

      expect(res.status).toBe(409);
      expect(res.body).toEqual({ error: expect.any(String) });
    });

    test('returns 404 when updating a non-existent event', async () => {
      const res = await request(app)
        .put('/api/events/99999')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(makeEventPayload());

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: expect.any(String) });
    });
  });

  describe('DELETE /api/events/:id', () => {
    test('deletes an existing event that has no confirmed bookings', async () => {
      const eventId = insertEventRow(db, { code: 'DEL-1' });

      const res = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      const row = db.prepare('SELECT id FROM events WHERE id = ?').get(eventId);
      expect(row).toBeUndefined();
    });

    test('returns 409 when deleting an event with confirmed bookings', async () => {
      const eventId = insertEventRow(db, { code: 'DEL-BOOKED' });
      db.prepare(
        `INSERT INTO bookings (user_id, event_id, tickets, total_price, booked_at, status)
         VALUES (?, ?, 2, 50, ?, 'confirmed')`
      ).run(userId, eventId, new Date().toISOString());

      const res = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/cancel bookings first/i);
    });

    test('returns 404 when deleting a non-existent event', async () => {
      const res = await request(app)
        .delete('/api/events/99999')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: expect.any(String) });
    });
  });

  describe('GET /api/events/:id', () => {
    test('returns 401 when unauthenticated', async () => {
      const eventId = insertEventRow(db, { code: 'DET-401' });

      const res = await request(app).get(`/api/events/${eventId}`);

      expect(res.status).toBe(401);
    });

    test('returns 200 with full event details when event exists', async () => {
      const eventId = insertEventRow(db, {
        code: 'DET-101',
        name: 'Acoustic Evening',
        venue: 'Blue Hall',
        category: 'concert',
        price: 799,
        total_seats: 120,
        seats_available: 45,
      });

      const res = await request(app)
        .get(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.event).toMatchObject({
        id: eventId,
        code: 'DET-101',
        name: 'Acoustic Evening',
        venue: 'Blue Hall',
        category: 'concert',
        price: 799,
        total_seats: 120,
        seats_available: 45,
      });
    });

    test('returns 404 when event does not exist', async () => {
      const res = await request(app)
        .get('/api/events/99999')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: expect.any(String) });
    });
  });
});
