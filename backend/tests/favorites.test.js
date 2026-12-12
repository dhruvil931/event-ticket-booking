import request from 'supertest';
import { createApp } from '../src/app.js';
import { createTestDb, resetTestDb, closeTestDb } from './helpers/testDb.js';
import { TEST_JWT_SECRET, signTestToken, insertTestUser } from './helpers/tokenHelper.js';

// Returns a future UTC ISO string offset by the given number of days.
function offsetIsoDays(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

// Inserts an event directly into SQLite for favorites testing.
function insertEventRow(db, overrides = {}) {
  const now = new Date().toISOString();
  const data = {
    code: 'FAV-101',
    name: 'Indie Night',
    venue: 'Velvet Club',
    category: 'concert',
    date_time: offsetIsoDays(6),
    price: 499,
    total_seats: 80,
    seats_available: 80,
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

describe('V2 Step 4: Favorites API', () => {
  let db;
  let dbPath;
  let app;
  let aliceToken;
  let bobToken;

  beforeAll(() => {
    process.env.JWT_SECRET = TEST_JWT_SECRET;
    ({ db, dbPath } = createTestDb());
    app = createApp(db);
  });

  beforeEach(() => {
    resetTestDb(db);
    const alice = insertTestUser(db, { name: 'Alice', email: 'alice@example.com', role: 'user' });
    const bob = insertTestUser(db, { name: 'Bob', email: 'bob@example.com', role: 'user' });
    aliceToken = signTestToken(alice);
    bobToken = signTestToken(bob);
  });

  afterAll(() => {
    closeTestDb(db, dbPath);
  });

  test('returns 401 when unauthenticated', async () => {
    const toggleRes = await request(app).post('/api/favorites/1');
    const listRes = await request(app).get('/api/favorites');

    expect(toggleRes.status).toBe(401);
    expect(listRes.status).toBe(401);
  });

  test('adds an event to favorites and lists it in GET /api/favorites', async () => {
    const eventId = insertEventRow(db);

    const toggleRes = await request(app)
      .post(`/api/favorites/${eventId}`)
      .set('Authorization', `Bearer ${aliceToken}`);

    expect(toggleRes.status).toBe(200);
    expect(toggleRes.body).toEqual({ favorited: true, eventId });

    const listRes = await request(app)
      .get('/api/favorites')
      .set('Authorization', `Bearer ${aliceToken}`);

    expect(listRes.status).toBe(200);
    expect(listRes.body.events.map((e) => e.id)).toEqual([eventId]);
  });

  test('removes an event from favorites when toggled a second time', async () => {
    const eventId = insertEventRow(db);

    await request(app)
      .post(`/api/favorites/${eventId}`)
      .set('Authorization', `Bearer ${aliceToken}`);

    const untoggleRes = await request(app)
      .post(`/api/favorites/${eventId}`)
      .set('Authorization', `Bearer ${aliceToken}`);

    expect(untoggleRes.status).toBe(200);
    expect(untoggleRes.body).toEqual({ favorited: false, eventId });

    const listRes = await request(app)
      .get('/api/favorites')
      .set('Authorization', `Bearer ${aliceToken}`);

    expect(listRes.status).toBe(200);
    expect(listRes.body.events).toEqual([]);
  });

  test('returns only the logged-in user favorites', async () => {
    const eventA = insertEventRow(db, { code: 'FAV-A' });
    const eventB = insertEventRow(db, { code: 'FAV-B' });

    await request(app).post(`/api/favorites/${eventA}`).set('Authorization', `Bearer ${aliceToken}`);
    await request(app).post(`/api/favorites/${eventB}`).set('Authorization', `Bearer ${bobToken}`);

    const aliceList = await request(app).get('/api/favorites').set('Authorization', `Bearer ${aliceToken}`);
    const bobList = await request(app).get('/api/favorites').set('Authorization', `Bearer ${bobToken}`);

    expect(aliceList.body.events.map((e) => e.id)).toEqual([eventA]);
    expect(bobList.body.events.map((e) => e.id)).toEqual([eventB]);
  });

  test('returns 404 when toggling favorite for a non-existent event', async () => {
    const res = await request(app)
      .post('/api/favorites/99999')
      .set('Authorization', `Bearer ${aliceToken}`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: expect.any(String) });
  });
});
