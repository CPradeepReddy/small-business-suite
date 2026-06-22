import { Router } from 'express';
import { pool } from '../db/pool';

const router = Router();

router.get('/', async (req, res) => {
  const { status, from, to } = req.query;
  let query = `
    SELECT b.*, c.name AS client_name, c.email AS client_email,
           s.name AS service_name, s.base_price AS service_base_price
    FROM bookings b
    LEFT JOIN clients c ON b.client_id = c.id
    LEFT JOIN services s ON b.service_id = s.id
    WHERE 1=1
  `;
  const params: (string | Date)[] = [];
  let i = 1;
  if (status) { query += ` AND b.status = $${i++}`; params.push(status as string); }
  if (from)   { query += ` AND b.scheduled_at >= $${i++}`; params.push(from as string); }
  if (to)     { query += ` AND b.scheduled_at <= $${i++}`; params.push(to as string); }
  query += ' ORDER BY b.scheduled_at DESC';

  try {
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT b.*, c.name AS client_name, s.name AS service_name
       FROM bookings b
       LEFT JOIN clients c ON b.client_id = c.id
       LEFT JOIN services s ON b.service_id = s.id
       WHERE b.id = $1`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Booking not found' });
    res.json(rows[0]);
  } catch {
    res.status(500).json({ error: 'Failed to fetch booking' });
  }
});

router.post('/', async (req, res) => {
  const { client_id, service_id, scheduled_at, notes, price } = req.body;
  if (!client_id || !service_id || !scheduled_at)
    return res.status(400).json({ error: 'client_id, service_id, and scheduled_at are required' });
  try {
    const { rows } = await pool.query(
      `INSERT INTO bookings (client_id, service_id, scheduled_at, notes, price)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [client_id, service_id, scheduled_at, notes ?? null, price ?? null]
    );
    res.status(201).json(rows[0]);
  } catch {
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

router.patch('/:id/status', async (req, res) => {
  const { status } = req.body;
  const valid = ['pending', 'confirmed', 'completed', 'cancelled'];
  if (!valid.includes(status))
    return res.status(400).json({ error: `status must be one of: ${valid.join(', ')}` });
  try {
    const { rows } = await pool.query(
      'UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Booking not found' });
    res.json(rows[0]);
  } catch {
    res.status(500).json({ error: 'Failed to update booking status' });
  }
});

router.put('/:id', async (req, res) => {
  const { client_id, service_id, scheduled_at, status, notes, price } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE bookings SET
        client_id = COALESCE($1, client_id),
        service_id = COALESCE($2, service_id),
        scheduled_at = COALESCE($3, scheduled_at),
        status = COALESCE($4, status),
        notes = COALESCE($5, notes),
        price = COALESCE($6, price)
       WHERE id = $7 RETURNING *`,
      [client_id, service_id, scheduled_at, status, notes, price, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Booking not found' });
    res.json(rows[0]);
  } catch {
    res.status(500).json({ error: 'Failed to update booking' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM bookings WHERE id = $1', [req.params.id]);
    if (!rowCount) return res.status(404).json({ error: 'Booking not found' });
    res.status(204).send();
  } catch {
    res.status(500).json({ error: 'Failed to delete booking' });
  }
});

export default router;
