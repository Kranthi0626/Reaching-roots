import express from 'express';
import { Client } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

function getClient() {
  return new Client({ connectionString: process.env.SUPABASE_DB_URL });
}

// GET /admin/stats — global summary
router.get('/stats', async (req, res) => {
  const client = getClient();
  await client.connect();
  try {
    const [vleRes, volRes, reportsRes, revenueRes, topVillageRes, topVLERes] = await Promise.all([
      client.query('SELECT COUNT(*) AS total FROM VLE'),
      client.query('SELECT COUNT(*) AS total FROM Volunteer'),
      client.query('SELECT COUNT(*) AS total FROM Orders'),
      client.query('SELECT COALESCE(SUM(income), 0) AS total FROM Orders'),
      client.query(`
        SELECT v.village, COALESCE(SUM(o.income), 0) AS revenue
        FROM VLE v LEFT JOIN Orders o ON v.id = o.vle_id
        GROUP BY v.village ORDER BY revenue DESC LIMIT 1
      `),
      client.query(`
        SELECT v.name, COALESCE(SUM(o.income), 0) AS revenue
        FROM VLE v LEFT JOIN Orders o ON v.id = o.vle_id
        GROUP BY v.id, v.name ORDER BY revenue DESC LIMIT 1
      `),
    ]);

    res.json({
      totalVLEs: Number(vleRes.rows[0].total),
      totalVolunteers: Number(volRes.rows[0].total),
      totalReports: Number(reportsRes.rows[0].total),
      totalRevenue: Number(revenueRes.rows[0].total),
      topVillage: topVillageRes.rows[0]?.village || 'N/A',
      topVLE: topVLERes.rows[0]?.name || 'N/A',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await client.end();
  }
});

// GET /admin/vles — all VLEs with stats
router.get('/vles', async (req, res) => {
  const client = getClient();
  await client.connect();
  try {
    const result = await client.query(`
      SELECT v.id, v.name, v.village, v.age, v.onboarding_date,
             COUNT(o.id) AS order_count,
             COALESCE(SUM(o.income), 0) AS total_revenue
      FROM VLE v
      LEFT JOIN Orders o ON v.id = o.vle_id
      GROUP BY v.id ORDER BY total_revenue DESC
    `);
    res.json({ vles: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await client.end();
  }
});

// GET /admin/volunteers — all volunteers
router.get('/volunteers', async (req, res) => {
  const client = getClient();
  await client.connect();
  try {
    const result = await client.query(`
      SELECT vol.id, vol.name, vol.email, vol.area_assigned, vol.role,
             COUNT(uh.id) AS upload_count
      FROM Volunteer vol
      LEFT JOIN UploadHistory uh ON vol.id = uh.volunteer_id
      GROUP BY vol.id ORDER BY upload_count DESC
    `);
    res.json({ volunteers: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await client.end();
  }
});

// GET /admin/villages — villages ranked by revenue
router.get('/villages', async (req, res) => {
  const client = getClient();
  await client.connect();
  try {
    const result = await client.query(`
      SELECT v.village,
             COUNT(DISTINCT v.id) AS vle_count,
             COALESCE(SUM(o.income), 0) AS total_revenue,
             COUNT(o.id) AS total_orders
      FROM VLE v
      LEFT JOIN Orders o ON v.id = o.vle_id
      GROUP BY v.village
      ORDER BY total_revenue DESC
    `);
    res.json({ villages: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await client.end();
  }
});

// GET /admin/recent-uploads — last 20 uploads
router.get('/recent-uploads', async (req, res) => {
  const client = getClient();
  await client.connect();
  try {
    const result = await client.query(`
      SELECT uh.*, vol.name AS volunteer_name
      FROM UploadHistory uh
      LEFT JOIN Volunteer vol ON uh.volunteer_id = vol.id
      ORDER BY uh.upload_date DESC LIMIT 20
    `);
    res.json({ uploads: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await client.end();
  }
});

// GET /admin/revenue-trend — monthly revenue last 12 months
router.get('/revenue-trend', async (req, res) => {
  const client = getClient();
  await client.connect();
  try {
    const result = await client.query(`
      SELECT TO_CHAR(DATE_TRUNC('month', date), 'Mon YYYY') AS month,
             DATE_TRUNC('month', date) AS month_date,
             COALESCE(SUM(income), 0) AS revenue
      FROM Orders
      WHERE date >= NOW() - INTERVAL '12 months'
      GROUP BY month_date, month
      ORDER BY month_date ASC
    `);
    res.json({ trend: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await client.end();
  }
});

// GET /admin/machine-usage — service type counts
router.get('/machine-usage', async (req, res) => {
  const client = getClient();
  await client.connect();
  try {
    const result = await client.query(`
      SELECT type_of_service, COUNT(*) AS count, COALESCE(SUM(income), 0) AS revenue
      FROM Orders
      WHERE type_of_service IS NOT NULL AND type_of_service != ''
      GROUP BY type_of_service
      ORDER BY count DESC
    `);
    res.json({ usage: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await client.end();
  }
});

// GET /admin/top-vles — top 10 earning VLEs
router.get('/top-vles', async (req, res) => {
  const client = getClient();
  await client.connect();
  try {
    const result = await client.query(`
      SELECT v.id, v.name, v.village,
             COUNT(o.id) AS orders,
             COALESCE(SUM(o.income), 0) AS revenue
      FROM VLE v
      LEFT JOIN Orders o ON v.id = o.vle_id
      GROUP BY v.id, v.name, v.village
      ORDER BY revenue DESC LIMIT 10
    `);
    res.json({ vles: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await client.end();
  }
});

export default router;
