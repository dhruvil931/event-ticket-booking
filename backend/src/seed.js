import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { openDatabase } from './db.js';

// Returns a future UTC ISO timestamp offset by the given number of days.
function daysFromNow(days, hourUtc = 18) {
  const date = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  date.setUTCHours(hourUtc, 0, 0, 0);
  return date.toISOString();
}

// Returns 9 realistic sample events spanning all four categories and varied price tiers.
function buildSampleEvents() {
  return [
    { code: 'CON-201', name: 'Neon Skyline Tour', venue: 'Starlight Arena', category: 'concert', dateTime: daysFromNow(5, 19), price: 79, totalSeats: 200, seatsAvailable: 145 },
    { code: 'CON-202', name: 'Acoustic Rooftop Sessions', venue: 'The Glass Atrium', category: 'concert', dateTime: daysFromNow(12, 20), price: 45, totalSeats: 120, seatsAvailable: 6 },
    { code: 'CONF-301', name: 'JS Systems Summit', venue: 'Metro Convention Hall', category: 'conference', dateTime: daysFromNow(8, 9), price: 199, totalSeats: 300, seatsAvailable: 210 },
    { code: 'CONF-302', name: 'Open Source Design Day', venue: 'Civic Innovation Hub', category: 'conference', dateTime: daysFromNow(18, 10), price: 0, totalSeats: 150, seatsAvailable: 92 },
    { code: 'SPT-401', name: 'City Derby Finals', venue: 'National Olympic Stadium', category: 'sports', dateTime: daysFromNow(10, 17), price: 95, totalSeats: 500, seatsAvailable: 310 },
    { code: 'SPT-402', name: 'Grand Slam Exhibition', venue: 'Harbor Tennis Center', category: 'sports', dateTime: daysFromNow(24, 15), price: 120, totalSeats: 180, seatsAvailable: 88 },
    { code: 'THT-501', name: 'The Tempest Revival', venue: 'Royal Lyric Theatre', category: 'theatre', dateTime: daysFromNow(7, 19), price: 65, totalSeats: 160, seatsAvailable: 74 },
    { code: 'THT-502', name: 'Midnight Improv Showcase', venue: 'Crescent Stage', category: 'theatre', dateTime: daysFromNow(15, 21), price: 29, totalSeats: 90, seatsAvailable: 42 },
    { code: 'CON-203', name: 'Symphony Under Stars', venue: 'Botanical Amphitheatre', category: 'concert', dateTime: daysFromNow(30, 18), price: 55, totalSeats: 250, seatsAvailable: 190 },
  ];
}

// Ensures the configured admin account exists without duplicating it on re-runs.
function seedAdminUser(db, adminEmail, adminPassword) {
  if (!adminEmail || !adminPassword) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required to seed the database');
  }
  const email = adminEmail.trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) return;

  const passwordHash = bcrypt.hashSync(adminPassword, 10);
  db.prepare(
    'INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run('System Admin', email, passwordHash, 'admin', new Date().toISOString());
}

// Inserts sample events while ignoring any event code that is already present.
function seedSampleEvents(db) {
  const now = new Date().toISOString();
  const insertStmt = db.prepare(
    `INSERT OR IGNORE INTO events
     (code, name, venue, category, date_time, price, total_seats, seats_available, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  for (const event of buildSampleEvents()) {
    insertStmt.run(
      event.code, event.name, event.venue, event.category,
      event.dateTime, event.price, event.totalSeats, event.seatsAvailable, now, now
    );
  }
}

// Seeds the admin user and sample events inside one idempotent transaction.
export function seedDatabase(db, { adminEmail, adminPassword }) {
  const runSeed = db.transaction(() => {
    seedAdminUser(db, adminEmail, adminPassword);
    seedSampleEvents(db);
  });
  runSeed();
}

// Loads .env, opens the SQLite database file, and runs the seed script from the CLI.
async function runSeedCli() {
  await import('dotenv/config');
  const db = openDatabase(process.env.DB_PATH);
  try {
    seedDatabase(db, {
      adminEmail: process.env.ADMIN_EMAIL,
      adminPassword: process.env.ADMIN_PASSWORD,
    });
    console.log('Database seeded successfully');
  } finally {
    db.close();
  }
}

const currentFile = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === currentFile) {
  runSeedCli();
}
