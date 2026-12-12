import express from 'express';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import { authenticate } from '../src/middleware/authenticate.js';
import { requireAdmin } from '../src/middleware/requireAdmin.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { createTestDb, resetTestDb, closeTestDb } from './helpers/testDb.js';
import { TEST_JWT_SECRET, signTestToken, insertTestUser } from './helpers/tokenHelper.js';

// Builds a minimal Express app to test authenticate and requireAdmin over HTTP.
function createMiddlewareTestApp() {
  const testApp = express();
  testApp.use(express.json());
  testApp.get('/protected', authenticate, (req, res) => {
    res.status(200).json({ user: req.user });
  });
  testApp.get('/admin-only', authenticate, requireAdmin, (req, res) => {
    res.status(200).json({ ok: true });
  });
  testApp.use(errorHandler);
  return testApp;
}

describe('Phase 1: Auth API & Middleware', () => {
  let db;
  let dbPath;
  let app;
  let middlewareApp;

  beforeAll(() => {
    process.env.JWT_SECRET = TEST_JWT_SECRET;
    ({ db, dbPath } = createTestDb());
    app = createApp(db);
    middlewareApp = createMiddlewareTestApp();
  });

  beforeEach(() => {
    resetTestDb(db);
  });

  afterAll(() => {
    closeTestDb(db, dbPath);
  });

  describe('POST /api/auth/register', () => {
    test('registers a new user with role "user" and never returns password_hash', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'password123',
      });

      expect(res.status).toBe(201);
      expect(res.body.user).toMatchObject({
        id: expect.any(Number),
        name: 'Alice',
        email: 'alice@example.com',
        role: 'user',
      });
      expect(res.body.user.password_hash).toBeUndefined();
      expect(JSON.stringify(res.body)).not.toContain('password_hash');
    });

    test('returns 409 when email is already registered', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'password123',
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice Two',
        email: 'ALICE@example.com',
        password: 'password123',
      });

      expect(res.status).toBe(409);
      expect(res.body).toEqual({ error: expect.any(String) });
    });

    test('returns 400 for an invalid email format', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Bob',
        email: 'not-an-email',
        password: 'password123',
      });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: expect.any(String) });
    });

    test('returns 400 when password is shorter than 8 characters', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Bob',
        email: 'bob@example.com',
        password: 'short',
      });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: expect.any(String) });
    });

    test('ignores client-supplied role and always assigns "user"', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Sneaky',
        email: 'sneaky@example.com',
        password: 'password123',
        role: 'admin',
      });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('user');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'password123',
      });
    });

    test('returns 200 with JWT (id, role, 1d expiry) and user without password_hash', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'alice@example.com',
        password: 'password123',
      });

      expect(res.status).toBe(200);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user).toMatchObject({
        name: 'Alice',
        email: 'alice@example.com',
        role: 'user',
      });
      expect(res.body.user.password_hash).toBeUndefined();

      const decoded = jwt.verify(res.body.token, TEST_JWT_SECRET);
      expect(decoded.id).toBe(res.body.user.id);
      expect(decoded.role).toBe('user');
      expect(decoded.exp - decoded.iat).toBe(86400);
    });

    test('returns 401 for wrong password and identical message for unknown email', async () => {
      const wrongPasswordRes = await request(app).post('/api/auth/login').send({
        email: 'alice@example.com',
        password: 'wrong-password',
      });

      const unknownEmailRes = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'password123',
      });

      expect(wrongPasswordRes.status).toBe(401);
      expect(unknownEmailRes.status).toBe(401);
      expect(wrongPasswordRes.body).toEqual({ error: expect.any(String) });
      expect(unknownEmailRes.body.error).toBe(wrongPasswordRes.body.error);
    });
  });

  describe('authenticate & requireAdmin middleware', () => {
    test('returns 401 when no Authorization token is provided', async () => {
      const res = await request(middlewareApp).get('/protected');

      expect(res.status).toBe(401);
      expect(res.body).toEqual({ error: expect.any(String) });
    });

    test('returns 401 when Authorization token is invalid or expired', async () => {
      const badTokenRes = await request(middlewareApp)
        .get('/protected')
        .set('Authorization', 'Bearer invalid.jwt.token');

      const expiredToken = jwt.sign({ id: 1, role: 'user' }, TEST_JWT_SECRET, {
        expiresIn: '-1s',
      });
      const expiredRes = await request(middlewareApp)
        .get('/protected')
        .set('Authorization', `Bearer ${expiredToken}`);

      expect(badTokenRes.status).toBe(401);
      expect(badTokenRes.body).toEqual({ error: expect.any(String) });
      expect(expiredRes.status).toBe(401);
      expect(expiredRes.body).toEqual({ error: expect.any(String) });
    });

    test('allows access to protected route when token is valid', async () => {
      const user = insertTestUser(db, {
        name: 'Alice',
        email: 'alice@example.com',
        role: 'user',
      });
      const token = signTestToken(user);

      const res = await request(middlewareApp)
        .get('/protected')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.user).toEqual({ id: user.id, role: 'user' });
    });

    test('returns 403 when a non-admin user accesses an admin-only route', async () => {
      const user = insertTestUser(db, {
        name: 'Regular User',
        email: 'user@example.com',
        role: 'user',
      });
      const token = signTestToken(user);

      const res = await request(middlewareApp)
        .get('/admin-only')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(403);
      expect(res.body).toEqual({ error: expect.any(String) });
    });

    test('allows an admin user to access an admin-only route', async () => {
      const admin = insertTestUser(db, {
        name: 'Admin User',
        email: 'admin@example.com',
        role: 'admin',
      });
      const token = signTestToken(admin);

      const res = await request(middlewareApp)
        .get('/admin-only')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ ok: true });
    });
  });
});
