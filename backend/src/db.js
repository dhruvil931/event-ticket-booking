import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';

// Ensures the parent directory exists before SQLite opens or creates the DB file.
function ensureDirectoryExists(dbPath) {
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// Creates the users table to store registered accounts and their roles.
function createUsersTable(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
      created_at TEXT NOT NULL
    )
  `);
}

// Creates the events table to store ticketed events, prices, and seat counts.
function createEventsTable(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      venue TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('concert', 'conference', 'sports', 'theatre')),
      date_time TEXT NOT NULL,
      price REAL NOT NULL CHECK (price >= 0),
      total_seats INTEGER NOT NULL CHECK (total_seats >= 0),
      seats_available INTEGER NOT NULL CHECK (seats_available >= 0),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_events_date_time ON events(date_time);
    CREATE INDEX IF NOT EXISTS idx_events_category ON events(category);
  `);
}

// Creates the bookings table to link users and events with a price snapshot.
function createBookingsTable(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      event_id INTEGER NOT NULL,
      tickets INTEGER NOT NULL CHECK (tickets >= 1),
      total_price REAL NOT NULL,
      booked_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
      cancelled_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (event_id) REFERENCES events(id)
    )
  `);
}

// Creates the favorites table linking users to their saved events.
function createFavoritesTable(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS favorites (
      user_id INTEGER NOT NULL,
      event_id INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, event_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
    )
  `);
}

// Opens a real SQLite file database, enables foreign keys, and initializes tables.
export function openDatabase(dbPath = process.env.DB_PATH || './data/tickets.db') {
  ensureDirectoryExists(dbPath);
  const db = new Database(dbPath);
  db.pragma('foreign_keys = ON');
  createUsersTable(db);
  createEventsTable(db);
  createBookingsTable(db);
  createFavoritesTable(db);
  return db;
}
