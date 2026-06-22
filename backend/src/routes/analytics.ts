import { Router } from 'express';
import { pool } from '../db/pool';

const router = Router();

// Booking trends — count per day for the last N days
router.get('/booking-trends', async (req, res) => {
  const days = parseInt(req.query.days as string) || 30;
  try {
    const { rows } = await pool.query(
      `SELECT
         DATE(scheduled_at) AS date,
         COUNT(*) AS total,
         COUNT(*) FILTER (WHERE status = 'completed') AS completed,
         COUNT(*) FILTER (WHERE status = 'cancelled') AS cancelled
       FROM bookings
       WHERE scheduled_at >= NOW() - INTERVAL '${days} days'
       GROUP BY DATE(scheduled_at)
       ORDER BY date ASC`
    );
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'Failed to fetch booking trends' });
  }
});

// Revenue by service type
router.get('/revenue-by-service', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT
         s.name AS service_name,
         COUNT(b.id) AS booking_count,
         SUM(b.price) AS total_revenue,
         AVG(b.price) AS avg_revenue
       FROM bookings b
       JOIN services s ON b.service_id = s.id
       WHERE b.status = 'completed'
       GROUP BY s.id, s.name
       ORDER BY total_revenue DESC`
    );
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'Failed to fetch revenue by service' });
  }
});

// Invoice status summary
router.get('/invoice-summary', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT
         status,
         COUNT(*) AS count,
         SUM(total) AS total_value
       FROM invoices
       GROUP BY status
       ORDER BY status`
    );
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'Failed to fetch invoice summary' });
  }
});

// KPI cards — revenue this month, outstanding balance, upcoming bookings
router.get('/kpis', async (req, res) => {
  try {
    const [revenueRes, outstandingRes, upcomingRes, clientsRes] = await Promise.all([
      pool.query(
        `SELECT COALESCE(SUM(total), 0) AS revenue_this_month
         FROM invoices
         WHERE status = 'paid'
           AND DATE_TRUNC('month', issue_date) = DATE_TRUNC('month', CURRENT_DATE)`
      ),
      pool.query(
        `SELECT COALESCE(SUM(total), 0) AS outstanding
         FROM invoices WHERE status IN ('sent', 'overdue')`
      ),
      pool.query(
        `SELECT COUNT(*) AS upcoming_bookings
         FROM bookings WHERE scheduled_at > NOW() AND status IN ('pending', 'confirmed')`
      ),
      pool.query(`SELECT COUNT(*) AS total_clients FROM clients`),
    ]);

    res.json({
      revenue_this_month: parseFloat(revenueRes.rows[0].revenue_this_month),
      outstanding_balance: parseFloat(outstandingRes.rows[0].outstanding),
      upcoming_bookings: parseInt(upcomingRes.rows[0].upcoming_bookings),
      total_clients: parseInt(clientsRes.rows[0].total_clients),
    });
  } catch {
    res.status(500).json({ error: 'Failed to fetch KPIs' });
  }
});

// Monthly revenue trend — last 12 months
router.get('/monthly-revenue', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT
         TO_CHAR(DATE_TRUNC('month', issue_date), 'YYYY-MM') AS month,
         COALESCE(SUM(total), 0) AS revenue
       FROM invoices
       WHERE status = 'paid'
         AND issue_date >= NOW() - INTERVAL '12 months'
       GROUP BY DATE_TRUNC('month', issue_date)
       ORDER BY month ASC`
    );
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'Failed to fetch monthly revenue' });
  }
});

export default router;
