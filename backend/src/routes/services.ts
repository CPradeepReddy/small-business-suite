import { Router } from 'express';
import { pool } from '../db/pool';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM services ORDER BY name');
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'Failed to fetch services' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM services WHERE id = $1', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Service not found' });
    res.json(rows[0]);
  } catch {
    res.status(500).json({ error: 'Failed to fetch service' });
  }
});

router.post('/', async (req, res) => {
  const { name, description, base_price, duration_minutes } = req.body;
  if (!name || base_price === undefined)
    return res.status(400).json({ error: 'name and base_price are required' });
  try {
    const { rows } = await pool.query(
      'INSERT INTO services (name, description, base_price, duration_minutes) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, description ?? null, base_price, duration_minutes ?? null]
    );
    res.status(201).json(rows[0]);
  } catch {
    res.status(500).json({ error: 'Failed to create service' });
  }
});

router.put('/:id', async (req, res) => {
  const { name, description, base_price, duration_minutes } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE services SET
        name = COALESCE($1, name),
        description = COALESCE($2, description),
        base_price = COALESCE($3, base_price),
        duration_minutes = COALESCE($4, duration_minutes)
       WHERE id = $5 RETURNING *`,
      [name, description, base_price, duration_minutes, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Service not found' });
    res.json(rows[0]);
  } catch {
    res.status(500).json({ error: 'Failed to update service' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM services WHERE id = $1', [req.params.id]);
    if (!rowCount) return res.status(404).json({ error: 'Service not found' });
    res.status(204).send();
  } catch {
    res.status(500).json({ error: 'Failed to delete service' });
  }
});

export default router;
