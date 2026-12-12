import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

export const TEST_JWT_SECRET = 'test-jwt-secret-for-unit-tests';

// Signs a JWT for a given user id and role so tests can call protected routes.
export function signTestToken(user, options = {}) {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET || TEST_JWT_SECRET,
    { expiresIn: '1d', ...options }
  );
}

// Inserts a user directly into SQLite (useful for seeding an admin in tests).
export function insertTestUser(db, { name, email, password = 'Password123!', role = 'user' }) {
  const passwordHash = bcrypt.hashSync(password, 10);
  const createdAt = new Date().toISOString();
  const result = db
    .prepare(
      'INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)'
    )
    .run(name, email.toLowerCase(), passwordHash, role, createdAt);

  return {
    id: Number(result.lastInsertRowid),
    name,
    email: email.toLowerCase(),
    role,
    created_at: createdAt,
  };
}
