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
      'INSERT INTO Volunteer (name, email, password, area_assigned, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, area_assigned, role',
      [name, email, hashedPassword, area_assigned, 'volunteer']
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
    // 1. Try checking Volunteer table first
    const volunteerResult = await client.query('SELECT * FROM Volunteer WHERE email = $1', [email]);
    if (volunteerResult.rows.length > 0) {
      const volunteer = volunteerResult.rows[0];
      const isMatch = await bcrypt.compare(password, volunteer.password);
      if (isMatch) {
        return res.json({
          id: volunteer.id,
          name: volunteer.name,
          email: volunteer.email,
          area_assigned: volunteer.area_assigned,
          role: volunteer.role || 'volunteer',
        });
      }
    }

    // 2. If no volunteer matched, check Admin table (allow unified login screen entry)
    const adminResult = await client.query('SELECT * FROM Admin WHERE email = $1', [email]);
    if (adminResult.rows.length > 0) {
      const admin = adminResult.rows[0];
      const isMatch = await bcrypt.compare(password, admin.password);
      if (isMatch) {
        return res.json({
          id: admin.id,
          name: admin.name,
          email: admin.email,
          role: 'admin',
        });
      }
    }

    return res.status(401).json({ error: 'Invalid email or password' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await client.end();
  }
});

export default router;
