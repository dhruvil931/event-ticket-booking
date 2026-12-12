import { AppError } from './AppError.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const EVENT_CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

// Checks whether a value is a non-empty string matching a standard email shape.
export function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_PATTERN.test(email.trim());
}

// Validates and normalizes registration fields before creating a user account.
export function validateRegisterInput(body) {
  const { name, email, password } = body || {};
  if (typeof name !== 'string' || name.trim().length === 0) {
    throw new AppError(400, 'Name is required');
  }
  if (!isValidEmail(email)) {
    throw new AppError(400, 'Please provide a valid email address');
  }
  if (typeof password !== 'string' || password.length < 8) {
    throw new AppError(400, 'Password must be at least 8 characters long');
  }
  return { name: name.trim(), email: email.trim().toLowerCase(), password };
}

// Validates and normalizes login credentials before checking the user record.
export function validateLoginInput(body) {
  const { email, password } = body || {};
  if (typeof email !== 'string' || email.trim().length === 0) {
    throw new AppError(400, 'Email and password are required');
  }
  if (typeof password !== 'string' || password.length === 0) {
    throw new AppError(400, 'Email and password are required');
  }
  return { email: email.trim().toLowerCase(), password };
}

// Ensures a required text field is a non-empty string and trims whitespace.
export function validateRequiredText(value, fieldName) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new AppError(400, `${fieldName} is required`);
  }
  return value.trim();
}

// Validates an ISO date string and ensures it represents a future point in time.
export function validateFutureDate(dateTime) {
  if (typeof dateTime !== 'string' || dateTime.trim().length === 0) {
    throw new AppError(400, 'Valid future dateTime is required');
  }
  const parsed = new Date(dateTime);
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError(400, 'Invalid dateTime format');
  }
  if (parsed.getTime() <= Date.now()) {
    throw new AppError(400, 'Event dateTime must be in the future');
  }
  return parsed.toISOString();
}

// Validates that an event payload has valid category, price, seats, and future date.
export function validateEventInput(body) {
  const data = body || {};
  const code = validateRequiredText(data.code, 'Event code');
  const name = validateRequiredText(data.name, 'Event name');
  const venue = validateRequiredText(data.venue, 'Venue');
  if (!EVENT_CATEGORIES.includes(data.category)) {
    throw new AppError(400, `Category must be one of: ${EVENT_CATEGORIES.join(', ')}`);
  }
  if (typeof data.price !== 'number' || !Number.isFinite(data.price) || data.price < 0) {
    throw new AppError(400, 'Price must be a number of 0 or more');
  }
  if (!Number.isInteger(data.seats) || data.seats < 0) {
    throw new AppError(400, 'Seats must be a whole number of 0 or more');
  }
  const dateTime = validateFutureDate(data.dateTime);
  return { code, name, venue, category: data.category, dateTime, price: data.price, seats: data.seats };
}

// Parses a route parameter into a positive integer ID or throws a 400 error.
export function parsePositiveId(rawId, label = 'ID') {
  const parsed = Number(rawId);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new AppError(400, `Invalid ${label}`);
  }
  return parsed;
}

// Validates that a numeric input is a real whole number of at least 1.
export function validatePositiveWholeNumber(value, fieldName) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
    throw new AppError(400, `${fieldName} must be a whole number of at least 1`);
  }
  return value;
}

// Parses an optional date query param into a UTC ISO string (or end-of-day for date-only bounds).
function parseOptionalDate(raw, endOfDay = false) {
  if (raw === undefined || raw === '') return undefined;
  const isoInput = endOfDay && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T23:59:59.999Z` : raw;
  const parsed = new Date(isoInput);
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError(400, 'Invalid date filter');
  }
  return parsed.toISOString();
}

// Parses an optional numeric query param and ensures it is a non-negative number.
function parseOptionalPrice(raw, label) {
  if (raw === undefined || raw === '') return undefined;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new AppError(400, `${label} must be a non-negative number`);
  }
  return parsed;
}

// Validates and normalizes optional event search query filters and range bounds.
export function validateSearchQuery(query) {
  const q = query || {};
  const dateFrom = parseOptionalDate(q.dateFrom, false);
  const dateTo = parseOptionalDate(q.dateTo, true);
  if (dateFrom && dateTo && dateFrom > dateTo) {
    throw new AppError(400, 'dateFrom cannot be after dateTo');
  }

  const minPrice = parseOptionalPrice(q.minPrice, 'minPrice');
  const maxPrice = parseOptionalPrice(q.maxPrice, 'maxPrice');
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    throw new AppError(400, 'minPrice cannot exceed maxPrice');
  }

  return {
    name: typeof q.name === 'string' ? q.name.trim() : '',
    venue: typeof q.venue === 'string' ? q.venue.trim() : '',
    category: typeof q.category === 'string' ? q.category.trim() : '',
    dateFrom,
    dateTo,
    minPrice,
    maxPrice,
  };
}
