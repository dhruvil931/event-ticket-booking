import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { toggle, list } from '../controllers/favoriteController.js';

// Creates the favorites router; all endpoints require an authenticated user.
export function createFavoriteRouter() {
  const router = Router();
  router.use(authenticate);

  router.get('/', list);
  router.post('/:eventId', toggle);

  return router;
}
