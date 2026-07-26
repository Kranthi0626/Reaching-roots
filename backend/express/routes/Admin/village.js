import express from 'express';
import { Client } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

function getClient() {
  return new Client({ connectionString: process.env.SUPABASE_DB_URL });
}

// GET /admin/village/:name — full village profile
router.get('/:name', async (req, res) => {
  const { name } = req.params;
  const client = getClient();
  await client.connect();
  try {
    const [vlesRes, revenueRes, machinesRes, monthlyRes, farmersRes] = await Promise.all([
      client.query(`
        SELECT v.id, v.name, v.age, v.onboarding_date, v.agreement_signed,
               COUNT(o.id) AS orders, COALESCE(SUM(o.income), 0) AS revenue
        FROM VLE v LEFT JOIN Orders o ON v.id = o.vle_id
        WHERE LOWER(v.village) = LOWER($1)
        GROUP BY v.id ORDER BY revenue DESC
      `, [name]),
      client.query(`
        SELECT COALESCE(SUM(o.income), 0) AS total_revenue, COUNT(o.id) AS total_orders
        FROM Orders o JOIN VLE v ON o.vle_id = v.id
        WHERE LOWER(v.village) = LOWER($1)
      `, [name]),
      client.query(`
        SELECT m.* FROM Machines m
        JOIN VLE v ON m.vle_id = v.id
        WHERE LOWER(v.village) = LOWER($1)
      `, [name]),
      client.query(`
        SELECT TO_CHAR(DATE_TRUNC('month', o.date), 'Mon YYYY') AS month,
               DATE_TRUNC('month', o.date) AS month_date,
               COALESCE(SUM(o.income), 0) AS revenue
        FROM Orders o JOIN VLE v ON o.vle_id = v.id
        WHERE LOWER(v.village) = LOWER($1) AND o.date >= NOW() - INTERVAL '12 months'
        GROUP BY month_date, month ORDER BY month_date ASC
      `, [name]),
      client.query(`
        SELECT COUNT(DISTINCT o.farmer_name) AS farmer_count
        FROM Orders o JOIN VLE v ON o.vle_id = v.id
        WHERE LOWER(v.village) = LOWER($1)
      `, [name]),
    ]);

    if (vlesRes.rows.length === 0) {
      return res.status(404).json({ error: 'Village not found' });
    }

    res.json({
      village: name,
      totalRevenue: Number(revenueRes.rows[0].total_revenue),
      totalOrders: Number(revenueRes.rows[0].total_orders),
      farmerCount: Number(farmersRes.rows[0].farmer_count),
      vles: vlesRes.rows,
      machines: machinesRes.rows,
      monthlyRevenue: monthlyRes.rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await client.end();
  }
});

export default router;
