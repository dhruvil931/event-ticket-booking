import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../utils/AppError.js';
import { validateRegisterInput, validateLoginInput } from '../utils/validators.js';

// Removes password_hash so sensitive credentials are never returned to callers.
export function toPublicUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    created_at: row.created_at,
  };
}

// Registers a new standard user account and hashes their password.
export function registerUser(db, input) {
  const { name, email, password } = validateRegisterInput(input);
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    throw new AppError(409, 'Email is already registered');
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const createdAt = new Date().toISOString();
  const result = db
    .prepare(
      'INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)'
    )
    .run(name, email, passwordHash, 'user', createdAt);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
  return toPublicUser(user);
}

// Authenticates credentials and returns a 1-day JWT alongside safe user details.
export function loginUser(db, input) {
  const { email, password } = validateLoginInput(input);
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  const passwordMatches = user && bcrypt.compareSync(password, user.password_hash);
  if (!passwordMatches) {
    throw new AppError(401, 'Invalid email or password');
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );

  return { token, user: toPublicUser(user) };
}
