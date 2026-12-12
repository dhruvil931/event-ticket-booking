import bcrypt from 'bcryptjs';
import { seedDatabase } from '../src/seed.js';
import { createTestDb, resetTestDb, closeTestDb } from './helpers/testDb.js';

describe('Phase 7: Seed Script', () => {
  let db;
  let dbPath;

  beforeAll(() => {
    ({ db, dbPath } = createTestDb());
  });

  beforeEach(() => {
    resetTestDb(db);
  });

  afterAll(() => {
    closeTestDb(db, dbPath);
  });

  test('creates the admin user from provided credentials with hashed password', () => {
    seedDatabase(db, {
      adminEmail: 'Admin@Example.com',
      adminPassword: 'AdminPassword123!',
    });

    const admin = db.prepare('SELECT * FROM users WHERE email = ?').get('admin@example.com');
    expect(admin).toBeDefined();
    expect(admin.role).toBe('admin');
    expect(admin.password_hash).not.toBe('AdminPassword123!');
    expect(bcrypt.compareSync('AdminPassword123!', admin.password_hash)).toBe(true);
  });

  test('creates 8 to 10 sample events across all 4 categories', () => {
    seedDatabase(db, {
      adminEmail: 'admin@example.com',
      adminPassword: 'AdminPassword123!',
    });

    const events = db.prepare('SELECT * FROM events').all();
    expect(events.length).toBeGreaterThanOrEqual(8);
    expect(events.length).toBeLessThanOrEqual(10);

    const categories = new Set(events.map((e) => e.category));
    expect(categories).toEqual(new Set(['concert', 'conference', 'sports', 'theatre']));
  });

  test('seeds future dates, varied prices, and at least one nearly sold-out event', () => {
    seedDatabase(db, {
      adminEmail: 'admin@example.com',
      adminPassword: 'AdminPassword123!',
    });

    const nowIso = new Date().toISOString();
    const events = db.prepare('SELECT * FROM events').all();

    expect(events.every((e) => e.date_time > nowIso)).toBe(true);
    expect(new Set(events.map((e) => e.price)).size).toBeGreaterThanOrEqual(4);
    expect(events.some((e) => e.seats_available > 0 && e.seats_available <= 10)).toBe(true);
  });

  test('is idempotent when run more than once', () => {
    const config = {
      adminEmail: 'admin@example.com',
      adminPassword: 'AdminPassword123!',
    };

    seedDatabase(db, config);
    const firstCount = db.prepare('SELECT COUNT(*) AS count FROM events').get().count;

    seedDatabase(db, config);
    const secondCount = db.prepare('SELECT COUNT(*) AS count FROM events').get().count;
    const adminCount = db
      .prepare("SELECT COUNT(*) AS count FROM users WHERE email = 'admin@example.com'")
      .get().count;

    expect(secondCount).toBe(firstCount);
    expect(adminCount).toBe(1);
  });

  test('throws a clear error when admin credentials are missing', () => {
    expect(() => seedDatabase(db, { adminEmail: '', adminPassword: '' })).toThrow(
      /ADMIN_EMAIL and ADMIN_PASSWORD/i
    );
  });
});
