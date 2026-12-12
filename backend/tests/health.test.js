import request from 'supertest';
import { createApp } from '../src/app.js';
import { createTestDb, resetTestDb, closeTestDb } from './helpers/testDb.js';

describe('Health Check API (GET /api/health)', () => {
  let db;
  let dbPath;
  let app;

  beforeAll(() => {
    ({ db, dbPath } = createTestDb());
    app = createApp(db);
  });

  beforeEach(() => {
    resetTestDb(db);
  });

  afterAll(() => {
    closeTestDb(db, dbPath);
  });

  test('returns 200 and { status: "ok" } when server and database are healthy', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});
