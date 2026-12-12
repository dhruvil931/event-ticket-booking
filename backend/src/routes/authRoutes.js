import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { register, login } from '../controllers/authController.js';

// Builds a rate limiter to protect login and registration from brute-force requests.
function createAuthRateLimiter(maxRequests = 50) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many authentication attempts, please try again later' },
  });
}

// Creates the authentication router for user registration and login.
export function createAuthRouter(options = {}) {
  const router = Router();
  router.use(createAuthRateLimiter(options.rateLimitMax));
  router.post('/register', register);
  router.post('/login', login);
  return router;
}
