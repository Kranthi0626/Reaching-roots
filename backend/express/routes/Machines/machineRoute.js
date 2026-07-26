import express from 'express';
import { Client } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

function getClient() {
  return new Client({ connectionString: process.env.SUPABASE_DB_URL });
}

// POST /machines/allocate — Allocate a machine to a VLE
router.post('/allocate', async (req, res) => {
  const { vle_id, cost, name, type_of_service, village, recent_maintenance_date, purchase_date, next_maintenance_date } = req.body;

  if (!vle_id || !cost || !name || !village) {
    return res.status(400).json({ error: 'Missing required fields: vle_id, cost, name, or village.' });
  }

  const client = getClient();
  await client.connect();
  try {
    const result = await client.query(
      `INSERT INTO Machines (vle_id, cost, name, type_of_service, village, recent_maintenance_date, purchase_date, next_maintenance_date, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Active') RETURNING *;`,
      [
        vle_id,
        parseFloat(cost),
        name,
        type_of_service || null,
        village,
        recent_maintenance_date ? new Date(recent_maintenance_date) : null,
        purchase_date ? new Date(purchase_date) : null,
        next_maintenance_date ? new Date(next_maintenance_date) : null,
      ]
    );
    res.status(201).json({ message: '✅ Machine allocated successfully', machine: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await client.end();
  }
});

// GET /machines/all — list all machines with computed status
router.get('/all', async (req, res) => {
  const client = getClient();
  await client.connect();
  try {
    const result = await client.query(`
      SELECT m.*, v.name AS vle_name, v.village,
        CASE
          WHEN m.next_maintenance_date IS NULL THEN 'Active'
          WHEN m.next_maintenance_date < CURRENT_DATE THEN 'Overdue'
          WHEN m.next_maintenance_date <= CURRENT_DATE + INTERVAL '7 days' THEN 'Due Soon'
          ELSE 'Active'
        END AS maintenance_status
      FROM Machines m
      LEFT JOIN VLE v ON m.vle_id = v.id
      ORDER BY
        CASE
          WHEN m.next_maintenance_date IS NULL THEN 3
          WHEN m.next_maintenance_date < CURRENT_DATE THEN 1
          WHEN m.next_maintenance_date <= CURRENT_DATE + INTERVAL '7 days' THEN 2
          ELSE 3
        END ASC,
        m.id DESC
    `);
    res.json({ machines: result.rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await client.end();
  }
});

// GET /machines/due — machines with maintenance due within 7 days
router.get('/due', async (req, res) => {
  const client = getClient();
  await client.connect();
  try {
    const result = await client.query(`
      SELECT m.*, v.name AS vle_name, v.village
      FROM Machines m LEFT JOIN VLE v ON m.vle_id = v.id
      WHERE m.next_maintenance_date IS NOT NULL
        AND m.next_maintenance_date <= CURRENT_DATE + INTERVAL '7 days'
      ORDER BY m.next_maintenance_date ASC
    `);
    res.json({ machines: result.rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await client.end();
  }
});

// PUT /machines/:id/maintenance — log maintenance
router.put('/:id/maintenance', async (req, res) => {
  const { id } = req.params;
  const { recent_maintenance_date, next_maintenance_date, status } = req.body;

  const client = getClient();
  await client.connect();
  try {
    const result = await client.query(
      `UPDATE Machines SET
        recent_maintenance_date = COALESCE($1, recent_maintenance_date),
        next_maintenance_date = COALESCE($2, next_maintenance_date),
        status = COALESCE($3, status)
       WHERE id = $4 RETURNING *`,
      [
        recent_maintenance_date ? new Date(recent_maintenance_date) : null,
        next_maintenance_date ? new Date(next_maintenance_date) : null,
        status || null,
        id,
      ]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Machine not found' });
    res.json({ message: '✅ Maintenance updated', machine: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await client.end();
  }
});

export default router;
