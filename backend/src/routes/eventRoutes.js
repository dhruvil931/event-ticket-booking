import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { create, getById, list, search, update, remove, addSeats } from '../controllers/eventController.js';
import { book } from '../controllers/bookingController.js';

// Creates the event router; /search is registered before /:id routes.
export function createEventRouter() {
  const router = Router();
  router.use(authenticate);

  router.get('/', list);
  router.get('/search', search);
  router.get('/:id', getById);
  router.post('/:id/book', book);
  router.post('/:id/add-seats', requireAdmin, addSeats);
  router.post('/', requireAdmin, create);
  router.put('/:id', requireAdmin, update);
  router.delete('/:id', requireAdmin, remove);

  return router;
}
