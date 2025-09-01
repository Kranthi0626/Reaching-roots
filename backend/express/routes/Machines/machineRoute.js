import express from 'express';
import { Client } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

function getClient() {
  return new Client({ connectionString: process.env.SUPABASE_DB_URL });
}

// ✅ Allocate a machine to a VLE
router.post('/allocate', async (req, res) => {
  const { vle_id, cost, name, type_of_service, village, recent_maintenance_date } = req.body;

  if (!vle_id || !cost || !name || !village) {
    return res.status(400).json({ error: 'Missing required fields: vle_id, cost, name, or village.' });
  }

  const client = getClient();
  await client.connect();

  try {
    const result = await client.query(
      `
      INSERT INTO Machines 
        (vle_id, cost, name, type_of_service, village, recent_maintenance_date)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *;
      `,
      [
        vle_id,
        parseFloat(cost),
        name,
        type_of_service || null,
        village,
        recent_maintenance_date ? new Date(recent_maintenance_date) : null,
      ]
    );

    res.status(201).json({
      message: '✅ Machine allocated to VLE successfully',
      machine: result.rows[0],
    });
  } catch (error) {
    console.error('❌ Error allocating machine:', error.message);
    res.status(500).json({ error: 'Internal server error while allocating machine' });
  } finally {
    await client.end();
  }
});

export default router;
