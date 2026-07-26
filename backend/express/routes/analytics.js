import express from 'express';
import { Client } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

function getClient() {
  return new Client({ connectionString: process.env.SUPABASE_DB_URL });
}

// GET /analytics/vle/:vleId/analytics
router.get('/vle/:vleId/analytics', async (req, res) => {
  const { vleId } = req.params;
  const client = getClient();
  await client.connect();
  try {
    const vleResult = await client.query('SELECT * FROM VLE WHERE id = $1', [vleId]);
    if (vleResult.rows.length === 0) {
      return res.status(404).json({ error: 'No user found with that VLE ID' });
    }
    const vleName = vleResult.rows[0].name;

    const [activitiesResult, earningsResult, reportsResult] = await Promise.all([
      client.query('SELECT COUNT(*) AS total FROM Orders WHERE vle_id = $1', [vleId]),
      client.query('SELECT COALESCE(SUM(income), 0) AS total FROM Orders WHERE vle_id = $1', [vleId]),
      client.query(
        'SELECT date, place, farmer_name, cell_no, type_of_service, income FROM Orders WHERE vle_id = $1 ORDER BY date DESC LIMIT 10',
        [vleId]
      ),
    ]);

    const recentReports = reportsResult.rows.map(r => ({
      date: r.date,
      place: r.place,
      farmerName: r.farmer_name,
      cellNo: r.cell_no,
      typeOfService: r.type_of_service,
      earnings: r.income,
    }));

    res.json({
      vleId,
      vleName,
      totalActivities: Number(activitiesResult.rows[0].total),
      totalEarnings: Number(earningsResult.rows[0].total),
      recentReports,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await client.end();
  }
});

// GET /analytics/vle/:vleId/monthly-revenue — monthly breakdown
router.get('/vle/:vleId/monthly-revenue', async (req, res) => {
  const { vleId } = req.params;
  const client = getClient();
  await client.connect();
  try {
    const result = await client.query(`
      SELECT TO_CHAR(DATE_TRUNC('month', date), 'Mon YY') AS month,
             DATE_TRUNC('month', date) AS month_date,
             COALESCE(SUM(income), 0) AS revenue,
             COUNT(*) AS orders
      FROM Orders
      WHERE vle_id = $1 AND date >= NOW() - INTERVAL '12 months'
      GROUP BY month_date, month
      ORDER BY month_date ASC
    `, [vleId]);
    res.json({ monthly: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await client.end();
  }
});

// GET /analytics/vle/:vleId/service-breakdown
router.get('/vle/:vleId/service-breakdown', async (req, res) => {
  const { vleId } = req.params;
  const client = getClient();
  await client.connect();
  try {
    const result = await client.query(`
      SELECT type_of_service, COUNT(*) AS count, COALESCE(SUM(income), 0) AS revenue
      FROM Orders
      WHERE vle_id = $1 AND type_of_service IS NOT NULL
      GROUP BY type_of_service ORDER BY count DESC
    `, [vleId]);
    res.json({ services: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await client.end();
  }
});

export default router;
