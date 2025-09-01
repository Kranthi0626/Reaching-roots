import express from 'express';
import { Client } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

function getClient() {
  return new Client({ connectionString: process.env.SUPABASE_DB_URL });
}

// Route: GET /orders/revenue/:vleId
router.get('/revenue/:vleId', async (req, res) => {
  const vleId = parseInt(req.params.vleId);

  if (isNaN(vleId)) {
    return res.status(400).json({ error: 'Invalid VLE ID' });
  }

  const client = getClient();
  await client.connect();

  try {
    const result = await client.query(
      `SELECT COALESCE(SUM(income), 0) AS total_income FROM Orders WHERE vle_id = $1`,
      [vleId]
    );

    res.json({
      vle_id: vleId,
      total_income: parseFloat(result.rows[0].total_income),
    });
  } catch (error) {
    console.error('❌ Error fetching revenue:', error.message);
    res.status(500).json({ error: 'Internal server error while fetching revenue' });
  } finally {
    await client.end();
  }
});

export default router;
