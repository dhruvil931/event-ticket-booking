import { getAdminDashboardStats } from '../services/adminService.js';

// Handles GET /api/admin/stats to return summary metrics, charts, and bookings.
export function getStats(req, res, next) {
  try {
    const stats = getAdminDashboardStats(req.app.locals.db);
    res.status(200).json(stats);
  } catch (err) {
    next(err);
  }
}
