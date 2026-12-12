import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { listMine, cancel } from '../controllers/bookingController.js';

// Creates the bookings router; all routes require a valid authenticated user.
export function createBookingRouter() {
  const router = Router();
  router.use(authenticate);

  router.get('/me', listMine);
  router.post('/:id/cancel', cancel);

  return router;
}
