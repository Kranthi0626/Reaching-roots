import express from 'express';
import bcrypt from 'bcryptjs';
import { Client } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

function getClient() {
  return new Client({ connectionString: process.env.SUPABASE_DB_URL });
}

// Volunteer Signup
router.post('/signup', async (req, res) => {
  const { name, email, password, area_assigned } = req.body;
  const client = getClient();
  await client.connect();
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await client.query(
      'INSERT INTO Volunteer (name, email, password, area_assigned) VALUES ($1, $2, $3, $4) RETURNING id, name, email, area_assigned',
      [name, email, hashedPassword, area_assigned]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await client.end();
  }
});

// Volunteer Signin
router.post('/signin', async (req, res) => {
  const { email, password } = req.body;
  const client = getClient();
  await client.connect();
  try {
    const result = await client.query('SELECT * FROM Volunteer WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const volunteer = result.rows[0];
    const isMatch = await bcrypt.compare(password, volunteer.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    res.json({ id: volunteer.id, name: volunteer.name, email: volunteer.email, area_assigned: volunteer.area_assigned });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await client.end();
  }
});

export default router;
