import request from 'supertest';
import { createApp } from '../src/app.js';
import { createTestDb, resetTestDb, closeTestDb } from './helpers/testDb.js';
import { TEST_JWT_SECRET } from './helpers/tokenHelper.js';

describe('Phase 9: Security Hardening (Helmet, CORS, Auth Rate Limiting)', () => {
  let db;
  let dbPath;

  beforeAll(() => {
    process.env.JWT_SECRET = TEST_JWT_SECRET;
    ({ db, dbPath } = createTestDb());
  });

  beforeEach(() => {
    resetTestDb(db);
  });

  afterAll(() => {
    closeTestDb(db, dbPath);
  });

  test('sets Helmet security headers and CORS headers on responses', async () => {
    const app = createApp(db, { corsOrigin: 'https://stagepass.example.com' });

    const res = await request(app)
      .get('/api/health')
      .set('Origin', 'https://stagepass.example.com');

    expect(res.status).toBe(200);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['access-control-allow-origin']).toBe('https://stagepass.example.com');
  });

  test('rate-limits repeated requests on /api/auth routes with 429 JSON error', async () => {
    const app = createApp(db, { authRateLimitMax: 3 });

    for (let i = 0; i < 3; i += 1) {
      const okAttempt = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'wrong-password',
      });
      expect(okAttempt.status).toBe(401);
    }

    const blocked = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'wrong-password',
    });

    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({ error: expect.any(String) });
  });
});
