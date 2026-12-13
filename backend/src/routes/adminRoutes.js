import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { getStats } from '../controllers/adminController.js';

// Creates the admin analytics router; all routes require an admin JWT.
export function createAdminRouter() {
  const router = Router();
  router.use(authenticate, requireAdmin);

  router.get('/stats', getStats);

  return router;
}
