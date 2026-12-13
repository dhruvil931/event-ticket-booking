import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { createAuthRouter } from './routes/authRoutes.js';
import { createEventRouter } from './routes/eventRoutes.js';
import { createBookingRouter } from './routes/bookingRoutes.js';
import { createFavoriteRouter } from './routes/favoriteRoutes.js';
import { createUserRouter } from './routes/userRoutes.js';
import { createAdminRouter } from './routes/adminRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

// Checks that the API server and SQLite database connection are responsive.
function handleHealthCheck(db) {
  return (req, res) => {
    db.prepare('SELECT 1').get();
    res.status(200).json({ status: 'ok' });
  };
}

// Builds and configures the Express application without binding to a port.
export function createApp(db, options = {}) {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: options.corsOrigin ?? (process.env.CORS_ORIGIN || '*') }));
  app.use(express.json());
  app.locals.db = db;

  app.get('/api/health', handleHealthCheck(db));
  app.use('/api/auth', createAuthRouter({ rateLimitMax: options.authRateLimitMax }));
  app.use('/api/events', createEventRouter());
  app.use('/api/bookings', createBookingRouter());
  app.use('/api/favorites', createFavoriteRouter());
  app.use('/api/users', createUserRouter());
  app.use('/api/admin', createAdminRouter());

  app.use(errorHandler);
  return app;
}
