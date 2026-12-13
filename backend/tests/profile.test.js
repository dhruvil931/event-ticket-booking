import request from 'supertest';
import { createApp } from '../src/app.js';
import { createTestDb, resetTestDb, closeTestDb } from './helpers/testDb.js';
import { TEST_JWT_SECRET, signTestToken, insertTestUser } from './helpers/tokenHelper.js';

describe('V2 Step 8: User Profile API (/api/users/me)', () => {
  let db;
  let dbPath;
  let app;
  let alice;
  let aliceToken;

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
      password: 'Password123!',
      role: 'user',
    });
    aliceToken = signTestToken(alice);
  });

  afterAll(() => {
    closeTestDb(db, dbPath);
  });

  describe('GET /api/users/me', () => {
    test('returns 401 when unauthenticated', async () => {
      const res = await request(app).get('/api/users/me');

      expect(res.status).toBe(401);
    });

    test('returns user profile without password_hash and confirmed booking stats', async () => {
      const now = new Date().toISOString();
      const ev = db
        .prepare(
          `INSERT INTO events (code, name, venue, category, date_time, price, total_seats, seats_available, created_at, updated_at)
           VALUES ('PRF-1', 'Jazz Gala', 'Hall', 'concert', '2027-01-10T18:00:00.000Z', 500, 50, 47, ?, ?)`
        )
        .run(now, now);

      db.prepare(
        `INSERT INTO bookings (user_id, event_id, tickets, total_price, booked_at, status)
         VALUES (?, ?, 2, 1000, ?, 'confirmed'), (?, ?, 1, 500, ?, 'cancelled')`
      ).run(alice.id, ev.lastInsertRowid, now, alice.id, ev.lastInsertRowid, now);

      const res = await request(app)
        .get('/api/users/me')
        .set('Authorization', `Bearer ${aliceToken}`);

      expect(res.status).toBe(200);
      expect(res.body.user).toMatchObject({
        id: alice.id,
        name: 'Alice',
        email: 'alice@example.com',
        role: 'user',
        created_at: expect.any(String),
      });
      expect(res.body.user.password_hash).toBeUndefined();
      expect(JSON.stringify(res.body)).not.toContain('password_hash');
      expect(res.body.stats).toEqual({ ticketsBooked: 2, totalSpent: 1000 });
    });
  });

  describe('PUT /api/users/me', () => {
    test('returns 401 when unauthenticated', async () => {
      const res = await request(app).put('/api/users/me').send({ name: 'New Name' });

      expect(res.status).toBe(401);
    });

    test('updates name and validates non-empty name', async () => {
      const badRes = await request(app)
        .put('/api/users/me')
        .set('Authorization', `Bearer ${aliceToken}`)
        .send({ name: '   ' });

      expect(badRes.status).toBe(400);
      expect(badRes.body).toEqual({ error: expect.any(String) });

      const okRes = await request(app)
        .put('/api/users/me')
        .set('Authorization', `Bearer ${aliceToken}`)
        .send({ name: 'Alice Updated', role: 'admin' });

      expect(okRes.status).toBe(200);
      expect(okRes.body.user.name).toBe('Alice Updated');
      expect(okRes.body.user.role).toBe('user');
      expect(okRes.body.user.password_hash).toBeUndefined();
    });

    test('requires oldPassword and rejects wrong oldPassword with 401 when changing password', async () => {
      const missingOldRes = await request(app)
        .put('/api/users/me')
        .set('Authorization', `Bearer ${aliceToken}`)
        .send({ newPassword: 'NewPassword123!' });

      expect(missingOldRes.status).toBe(400);

      const wrongOldRes = await request(app)
        .put('/api/users/me')
        .set('Authorization', `Bearer ${aliceToken}`)
        .send({ oldPassword: 'WrongPassword!', newPassword: 'NewPassword123!' });

      expect(wrongOldRes.status).toBe(401);
      expect(wrongOldRes.body).toEqual({ error: expect.any(String) });
    });

    test('rejects short newPassword and updates password when oldPassword matches', async () => {
      const shortRes = await request(app)
        .put('/api/users/me')
        .set('Authorization', `Bearer ${aliceToken}`)
        .send({ oldPassword: 'Password123!', newPassword: 'short' });

      expect(shortRes.status).toBe(400);

      const okRes = await request(app)
        .put('/api/users/me')
        .set('Authorization', `Bearer ${aliceToken}`)
        .send({ oldPassword: 'Password123!', newPassword: 'NewPassword456!' });

      expect(okRes.status).toBe(200);

      const loginRes = await request(app).post('/api/auth/login').send({
        email: 'alice@example.com',
        password: 'NewPassword456!',
      });
      expect(loginRes.status).toBe(200);
    });
  });
});
