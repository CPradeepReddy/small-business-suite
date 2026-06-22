import { Router } from 'express';
import { pool } from '../db/pool';

const router = Router();

router.get('/', async (req, res) => {
  const { status } = req.query;
  let query = `
    SELECT i.*, c.name AS client_name, c.email AS client_email
    FROM invoices i
    LEFT JOIN clients c ON i.client_id = c.id
    WHERE 1=1
  `;
  const params: string[] = [];
  if (status) { query += ` AND i.status = $1`; params.push(status as string); }
  query += ' ORDER BY i.created_at DESC';

  try {
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [invoiceRes, itemsRes] = await Promise.all([
      pool.query(
        `SELECT i.*, c.name AS client_name, c.email AS client_email, c.address AS client_address
         FROM invoices i LEFT JOIN clients c ON i.client_id = c.id WHERE i.id = $1`,
        [req.params.id]
      ),
      pool.query('SELECT * FROM invoice_items WHERE invoice_id = $1', [req.params.id]),
    ]);
    if (!invoiceRes.rows.length) return res.status(404).json({ error: 'Invoice not found' });
    res.json({ ...invoiceRes.rows[0], items: itemsRes.rows });
  } catch {
    res.status(500).json({ error: 'Failed to fetch invoice' });
  }
});

router.post('/', async (req, res) => {
  const { client_id, booking_id, invoice_number, due_date, subtotal, tax_rate, notes, items } = req.body;
  if (!client_id || !invoice_number || !due_date || subtotal === undefined)
    return res.status(400).json({ error: 'client_id, invoice_number, due_date, and subtotal are required' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      `INSERT INTO invoices (client_id, booking_id, invoice_number, due_date, subtotal, tax_rate, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [client_id, booking_id ?? null, invoice_number, due_date, subtotal, tax_rate ?? 0, notes ?? null]
    );
    const invoice = rows[0];
    if (items?.length) {
      for (const item of items) {
        await client.query(
          'INSERT INTO invoice_items (invoice_id, description, quantity, unit_price) VALUES ($1, $2, $3, $4)',
          [invoice.id, item.description, item.quantity ?? 1, item.unit_price]
        );
      }
    }
    await client.query('COMMIT');
    res.status(201).json(invoice);
  } catch (err: any) {
    await client.query('ROLLBACK');
    if (err.code === '23505') return res.status(409).json({ error: 'Invoice number already exists' });
    res.status(500).json({ error: 'Failed to create invoice' });
  } finally {
    client.release();
  }
});

router.patch('/:id/status', async (req, res) => {
  const { status } = req.body;
  const valid = ['draft', 'sent', 'paid', 'overdue', 'cancelled'];
  if (!valid.includes(status))
    return res.status(400).json({ error: `status must be one of: ${valid.join(', ')}` });
  try {
    const { rows } = await pool.query(
      'UPDATE invoices SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Invoice not found' });
    res.json(rows[0]);
  } catch {
    res.status(500).json({ error: 'Failed to update invoice status' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM invoices WHERE id = $1', [req.params.id]);
    if (!rowCount) return res.status(404).json({ error: 'Invoice not found' });
    res.status(204).send();
  } catch {
    res.status(500).json({ error: 'Failed to delete invoice' });
  }
});

export default router;
