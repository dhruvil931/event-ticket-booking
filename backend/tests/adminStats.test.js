import request from 'supertest';
import { createApp } from '../src/app.js';
import { createTestDb, resetTestDb, closeTestDb } from './helpers/testDb.js';
import { TEST_JWT_SECRET, signTestToken, insertTestUser } from './helpers/tokenHelper.js';

// Inserts an event directly into SQLite for admin stats testing.
function insertEventRow(db, data) {
  const now = new Date().toISOString();
  const res = db
    .prepare(
      `INSERT INTO events (code, name, venue, category, date_time, price, total_seats, seats_available, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      data.code,
      data.name,
      data.venue || 'Arena',
      data.category,
      data.date_time || '2027-02-10T18:00:00.000Z',
      data.price,
      data.total_seats ?? 100,
      data.seats_available ?? 100,
      now,
      now
    );
  return Number(res.lastInsertRowid);
}

describe('V2 Step 9: Admin Stats API (GET /api/admin/stats)', () => {
  let db;
  let dbPath;
  let app;
  let adminToken;
  let userToken;
  let alice;
  let bob;

  beforeAll(() => {
    process.env.JWT_SECRET = TEST_JWT_SECRET;
    ({ db, dbPath } = createTestDb());
    app = createApp(db);
  });

  beforeEach(() => {
    resetTestDb(db);
    const admin = insertTestUser(db, { name: 'Admin', email: 'admin@example.com', role: 'admin' });
    alice = insertTestUser(db, { name: 'Alice', email: 'alice@example.com', role: 'user' });
    bob = insertTestUser(db, { name: 'Bob', email: 'bob@example.com', role: 'user' });
    adminToken = signTestToken(admin);
    userToken = signTestToken(alice);
  });

  afterAll(() => {
    closeTestDb(db, dbPath);
  });

  test('returns 401 when unauthenticated and 403 for a regular user', async () => {
    const anonRes = await request(app).get('/api/admin/stats');
    expect(anonRes.status).toBe(401);

    const userRes = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${userToken}`);
    expect(userRes.status).toBe(403);
  });

  test('computes accurate totals and excludes cancelled bookings from ticketsSold and revenue', async () => {
    const now = new Date().toISOString();
    const concertId = insertEventRow(db, {
      code: 'ADM-1',
      name: 'Rock Fest',
      category: 'concert',
      price: 500,
      total_seats: 100,
      seats_available: 97,
    });
    const sportsId = insertEventRow(db, {
      code: 'ADM-2',
      name: 'Derby Cup',
      category: 'sports',
      price: 1000,
      total_seats: 50,
      seats_available: 48,
    });

    db.prepare(
      `INSERT INTO bookings (user_id, event_id, tickets, total_price, booked_at, status)
       VALUES
         (?, ?, 3, 1500, ?, 'confirmed'),
         (?, ?, 2, 2000, ?, 'confirmed'),
         (?, ?, 4, 2000, ?, 'cancelled')`
    ).run(alice.id, concertId, now, bob.id, sportsId, now, bob.id, concertId, now);

    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.summary).toEqual({
      totalEvents: 2,
      ticketsSold: 5,
      revenue: 3500,
      activeUsers: 2,
    });

    expect(res.body.bookingsByCategory).toEqual(
      expect.arrayContaining([
        { category: 'concert', tickets: 3, revenue: 1500 },
        { category: 'sports', tickets: 2, revenue: 2000 },
      ])
    );

    expect(res.body.revenueByEvent).toEqual([
      { eventId: sportsId, code: 'ADM-2', name: 'Derby Cup', ticketsSold: 2, revenue: 2000 },
      { eventId: concertId, code: 'ADM-1', name: 'Rock Fest', ticketsSold: 3, revenue: 1500 },
    ]);

    expect(res.body.bookings).toHaveLength(3);
  });
});
