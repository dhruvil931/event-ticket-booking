import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { openDatabase } from '../../src/db.js';

// Creates an isolated temporary SQLite database file for a test suite.
export function createTestDb() {
  const uniqueId = crypto.randomUUID();
  const dbPath = path.join(os.tmpdir(), `event-ticket-test-${uniqueId}.db`);
  const db = openDatabase(dbPath);
  return { db, dbPath };
}

// Clears all table rows in foreign-key order so each test starts with a clean DB.
export function resetTestDb(db) {
  db.exec(`
    DELETE FROM favorites;
    DELETE FROM bookings;
    DELETE FROM events;
    DELETE FROM users;
    DELETE FROM sqlite_sequence;
  `);
}

// Closes the database connection and deletes the temporary SQLite file from disk.
export function closeTestDb(db, dbPath) {
  db.close();
  for (const suffix of ['', '-wal', '-shm']) {
    const file = `${dbPath}${suffix}`;
    if (fs.existsSync(file)) {
      fs.unlinkSync(file);
    }
  }
}
