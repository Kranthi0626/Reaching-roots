import express from 'express';
import { Client } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

function getClient() {
  return new Client({ connectionString: process.env.SUPABASE_DB_URL });
}

// GET /volunteer/:id/history
router.get('/:id/history', async (req, res) => {
  const { id } = req.params;
  const client = getClient();
  await client.connect();
  try {
    const result = await client.query(`
      SELECT uh.*, v.name AS vle_name
      FROM UploadHistory uh
      LEFT JOIN VLE v ON uh.vle_id = v.id
      WHERE uh.volunteer_id = $1
      ORDER BY uh.upload_date DESC
    `, [id]);
    res.json({ history: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await client.end();
  }
});

export default router;
