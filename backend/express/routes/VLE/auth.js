import express from 'express';
import { Client } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

function getClient() {
  return new Client({ connectionString: process.env.SUPABASE_DB_URL });
}

// Create a new VLE
router.post('/create', async (req, res) => {
  const {
    name,
    age, // ✅ new field
    village,
    date_of_training,
    onboarding_date,
    agreement_signed,
    training_modules_completed
  } = req.body;

  const client = getClient();
  await client.connect();

  try {
    const result = await client.query(
      `
      INSERT INTO VLE 
        (name, age, village, date_of_training, onboarding_date, agreement_signed, training_modules_completed)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`,
      [
        name,
        age || null, // ✅ make it nullable if not provided
        village,
        date_of_training ? new Date(date_of_training) : null,
        onboarding_date ? new Date(onboarding_date) : null,
        agreement_signed ?? false,
        Array.isArray(training_modules_completed) ? training_modules_completed : []
      ]
    );

    // Optional: Reset the sequence (dev only)
    await client.query(`SELECT setval('vle_id_seq', (SELECT MAX(id) FROM VLE))`);

    res.status(201).json({
      message: '✅ VLE created successfully',
      vle: result.rows[0]
    });

  } catch (error) {
    if (error.code === '23505') {
      res.status(409).json({ error: '❌ A VLE with this ID or unique field already exists.' });
    } else {
      console.error('❌ Error inserting VLE:', error.message);
      res.status(500).json({ error: 'Internal server error while creating VLE' });
    }
  } finally {
    await client.end(); // Always close the connection
  }
});



router.get('/get-all', async (req, res) => {
  const client = getClient();
  await client.connect();

  try {
    const result = await client.query('SELECT * FROM VLE ORDER BY id DESC');
    res.json({ vles: result.rows });
  } catch (error) {
    console.error('❌ Error fetching VLEs:', error.message);
    res.status(500).json({ error: 'Internal server error while fetching VLEs' });
  } finally {
    await client.end();
  }
});

export default router;
