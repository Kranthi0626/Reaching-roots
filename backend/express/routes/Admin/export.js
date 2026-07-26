import express from 'express';
import { Client } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

function getClient() {
  return new Client({ connectionString: process.env.SUPABASE_DB_URL });
}

// GET /admin/export/monthly?month=YYYY-MM
router.get('/monthly', async (req, res) => {
  const { month } = req.query;
  if (!month) return res.status(400).json({ error: 'month query param required (YYYY-MM)' });

  const client = getClient();
  await client.connect();
  try {
    const result = await client.query(`
      SELECT o.id, v.name AS vle_name, v.village,
             o.date, o.place, o.farmer_name, o.cell_no, o.type_of_service, o.income
      FROM Orders o
      JOIN VLE v ON o.vle_id = v.id
      WHERE TO_CHAR(o.date, 'YYYY-MM') = $1
      ORDER BY o.date ASC
    `, [month]);
    res.json({ rows: result.rows, month });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await client.end();
  }
});

// GET /admin/export/village?village=Warangal
router.get('/village', async (req, res) => {
  const { village } = req.query;
  if (!village) return res.status(400).json({ error: 'village query param required' });

  const client = getClient();
  await client.connect();
  try {
    const result = await client.query(`
      SELECT o.id, v.name AS vle_name, v.village,
             o.date, o.place, o.farmer_name, o.cell_no, o.type_of_service, o.income
      FROM Orders o
      JOIN VLE v ON o.vle_id = v.id
      WHERE LOWER(v.village) = LOWER($1)
      ORDER BY o.date DESC
    `, [village]);
    res.json({ rows: result.rows, village });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await client.end();
  }
});

// GET /admin/export/vle?vleId=5
router.get('/vle', async (req, res) => {
  const { vleId } = req.query;
  if (!vleId) return res.status(400).json({ error: 'vleId query param required' });

  const client = getClient();
  await client.connect();
  try {
    const result = await client.query(`
      SELECT o.id, v.name AS vle_name, v.village,
             o.date, o.place, o.farmer_name, o.cell_no, o.type_of_service, o.income
      FROM Orders o
      JOIN VLE v ON o.vle_id = v.id
      WHERE o.vle_id = $1
      ORDER BY o.date DESC
    `, [vleId]);
    res.json({ rows: result.rows, vleId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await client.end();
  }
});

export default router;
