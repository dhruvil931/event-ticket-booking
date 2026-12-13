import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { getMe, updateMe } from '../controllers/userController.js';

// Creates the user profile router; all endpoints require a valid JWT.
export function createUserRouter() {
  const router = Router();
  router.use(authenticate);

  router.get('/me', getMe);
  router.put('/me', updateMe);

  return router;
}
