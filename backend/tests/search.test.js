import request from 'supertest';
import { createApp } from '../src/app.js';
import { createTestDb, resetTestDb, closeTestDb } from './helpers/testDb.js';
import { TEST_JWT_SECRET, signTestToken, insertTestUser } from './helpers/tokenHelper.js';

// Returns a UTC ISO string offset by the given number of days from now.
function offsetIsoDays(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

// Inserts an event directly into SQLite for search filter tests.
function insertEventRow(db, data) {
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO events (code, name, venue, category, date_time, price, total_seats, seats_available, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    data.code,
    data.name,
    data.venue,
    data.category,
    data.date_time,
    data.price,
    data.seats ?? 100,
    data.seats ?? 100,
    now,
    now
  );
}

describe('Phase 3: Event Search API (GET /api/events/search)', () => {
  let db;
  let dbPath;
  let app;
  let userToken;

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
    userToken = signTestToken(user);

    insertEventRow(db, {
      code: 'CON-1',
      name: 'Midnight Jazz Festival',
      venue: 'Grand Symphony Hall',
      category: 'concert',
      date_time: offsetIsoDays(5),
      price: 50,
    });
    insertEventRow(db, {
      code: 'TECH-1',
      name: 'Cloud Architecture Summit',
      venue: 'Metro Convention Center',
      category: 'conference',
      date_time: offsetIsoDays(10),
      price: 150,
    });
    insertEventRow(db, {
      code: 'SPT-1',
      name: 'Championship Finals',
      venue: 'National Stadium',
      category: 'sports',
      date_time: offsetIsoDays(20),
      price: 80,
    });
    insertEventRow(db, {
      code: 'THT-1',
      name: 'Hamlet Live Stage',
      venue: 'Royal Playhouse',
      category: 'theatre',
      date_time: offsetIsoDays(15),
      price: 35,
    });
  });

  afterAll(() => {
    closeTestDb(db, dbPath);
  });

  test('returns 401 when no token is provided', async () => {
    const res = await request(app).get('/api/events/search?name=Jazz');

    expect(res.status).toBe(401);
  });

  test('filters events by partial name', async () => {
    const res = await request(app)
      .get('/api/events/search?name=Jazz')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.events.map((e) => e.code)).toEqual(['CON-1']);
  });

  test('filters events by partial venue', async () => {
    const res = await request(app)
      .get('/api/events/search?venue=Convention')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.events.map((e) => e.code)).toEqual(['TECH-1']);
  });

  test('filters events by partial category', async () => {
    const res = await request(app)
      .get('/api/events/search?category=sport')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.events.map((e) => e.code)).toEqual(['SPT-1']);
  });

  test('filters events by dateFrom and dateTo range', async () => {
    const dateFrom = encodeURIComponent(offsetIsoDays(8));
    const dateTo = encodeURIComponent(offsetIsoDays(16));

    const res = await request(app)
      .get(`/api/events/search?dateFrom=${dateFrom}&dateTo=${dateTo}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.events.map((e) => e.code)).toEqual(['TECH-1', 'THT-1']);
  });

  test('filters events by minPrice and maxPrice range', async () => {
    const res = await request(app)
      .get('/api/events/search?minPrice=40&maxPrice=100')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.events.map((e) => e.code)).toEqual(['CON-1', 'SPT-1']);
  });

  test('combines multiple filters with AND logic', async () => {
    const res = await request(app)
      .get('/api/events/search?category=concert&venue=Symphony&minPrice=30&maxPrice=60')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.events.map((e) => e.code)).toEqual(['CON-1']);
  });

  test('returns an empty array when no events match the filters', async () => {
    const res = await request(app)
      .get('/api/events/search?name=NonExistentShow')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.events).toEqual([]);
  });

  test('matches name, venue, and category case-insensitively', async () => {
    const res = await request(app)
      .get('/api/events/search?name=hamlet&venue=ROYAL&category=THEATRE')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.events.map((e) => e.code)).toEqual(['THT-1']);
  });

  test('returns 400 when dateFrom is after dateTo or minPrice exceeds maxPrice', async () => {
    const badDatesRes = await request(app)
      .get(
        `/api/events/search?dateFrom=${encodeURIComponent(offsetIsoDays(10))}&dateTo=${encodeURIComponent(offsetIsoDays(2))}`
      )
      .set('Authorization', `Bearer ${userToken}`);

    const badPriceRes = await request(app)
      .get('/api/events/search?minPrice=200&maxPrice=50')
      .set('Authorization', `Bearer ${userToken}`);

    expect(badDatesRes.status).toBe(400);
    expect(badDatesRes.body).toEqual({ error: expect.any(String) });
    expect(badPriceRes.status).toBe(400);
    expect(badPriceRes.body).toEqual({ error: expect.any(String) });
  });
});
