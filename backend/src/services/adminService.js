// Computes top-level counts and confirmed-only sales totals for the admin dashboard.
function getSummaryStats(db) {
  const totalEvents = db.prepare('SELECT COUNT(*) AS count FROM events').get().count;
  const activeUsers = db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'user'").get().count;
  const sales = db
    .prepare(
      `SELECT COALESCE(SUM(tickets), 0) AS ticketsSold,
              COALESCE(SUM(total_price), 0) AS revenue
       FROM bookings
       WHERE status = 'confirmed'`
    )
    .get();

  return {
    totalEvents,
    ticketsSold: sales.ticketsSold,
    revenue: Number(sales.revenue.toFixed(2)),
    activeUsers,
  };
}

// Aggregates confirmed ticket volume and revenue grouped by event category.
function getCategoryBreakdown(db) {
  return db
    .prepare(
      `SELECT e.category,
              COALESCE(SUM(b.tickets), 0) AS tickets,
              COALESCE(SUM(b.total_price), 0) AS revenue
       FROM bookings b
       JOIN events e ON e.id = b.event_id
       WHERE b.status = 'confirmed'
       GROUP BY e.category
       ORDER BY tickets DESC`
    )
    .all();
}

// Aggregates confirmed tickets sold and revenue per event, highest revenue first.
function getRevenueByEvent(db) {
  return db
    .prepare(
      `SELECT e.id AS eventId,
              e.code,
              e.name,
              COALESCE(SUM(b.tickets), 0) AS ticketsSold,
              COALESCE(SUM(b.total_price), 0) AS revenue
       FROM events e
       LEFT JOIN bookings b ON b.event_id = e.id AND b.status = 'confirmed'
       GROUP BY e.id
       ORDER BY revenue DESC, e.id ASC`
    )
    .all();
}

// Lists bookings joined with user and event info so admins can inspect per-event bookings.
function getAdminBookings(db) {
  return db
    .prepare(
      `SELECT b.id, b.event_id, b.tickets, b.total_price, b.status, b.booked_at,
              u.name AS user_name, u.email AS user_email, e.name AS event_name
       FROM bookings b
       JOIN users u ON u.id = b.user_id
       JOIN events e ON e.id = b.event_id
       ORDER BY b.booked_at DESC, b.id DESC`
    )
    .all();
}

// Collects all admin dashboard statistics while excluding cancelled bookings from revenue.
export function getAdminDashboardStats(db) {
  return {
    summary: getSummaryStats(db),
    bookingsByCategory: getCategoryBreakdown(db),
    revenueByEvent: getRevenueByEvent(db),
    bookings: getAdminBookings(db),
  };
}
