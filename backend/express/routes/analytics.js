import express from 'express';
import { Client } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

function getClient() {
  return new Client({ connectionString: process.env.SUPABASE_DB_URL });
}

// GET /vle/:vleId/analytics
router.get('/vle/:vleId/analytics', async (req, res) => {
  const { vleId } = req.params;
  const client = getClient();
  await client.connect();
  try {
    // 1. Check if VLE exists and get name
    const vleResult = await client.query('SELECT * FROM VLE WHERE id = $1', [vleId]);
    if (vleResult.rows.length === 0) {
      return res.status(404).json({ error: 'No user found with that VLE ID' });
    }
    const vleName = vleResult.rows[0].name;

    // 2. Total activities = total orders for this VLE
    const activitiesResult = await client.query('SELECT COUNT(*) AS total FROM Orders WHERE vle_id = $1', [vleId]);
    const totalActivities = Number(activitiesResult.rows[0].total);

    // 3. Total earnings for this VLE
    const earningsResult = await client.query('SELECT COALESCE(SUM(income), 0) AS total FROM Orders WHERE vle_id = $1', [vleId]);
    const totalEarnings = Number(earningsResult.rows[0].total);

    // 4. Recent reports (last 10 orders)
    const reportsResult = await client.query(
      'SELECT date, place, farmer_name, cell_no, type_of_service, income FROM Orders WHERE vle_id = $1 ORDER BY date DESC LIMIT 10',
      [vleId]
    );
    const recentReports = reportsResult.rows.map(r => ({
      date: r.date,
      place: r.place,
      farmerName: r.farmer_name,
      cellNo: r.cell_no,
      typeOfService: r.type_of_service,
      earnings: r.income
    }));

    res.json({
      vleId,
      vleName,
      totalActivities,
      totalEarnings,
      recentReports
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await client.end();
  }
});

export default router;
