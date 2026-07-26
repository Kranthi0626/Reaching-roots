import { Client } from 'pg';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../express/.env') });

const client = new Client({ connectionString: process.env.SUPABASE_DB_URL });

async function seedAdmin() {
  await client.connect();
  try {
    const hashedPassword = await bcrypt.hash('reachingroots', 10);
    await client.query(
      `INSERT INTO Admin (name, email, password)
       VALUES ($1, $2, $3)
       ON CONFLICT (email) DO NOTHING`,
      ['NGO Admin', 'reachingroots@gmail.com', hashedPassword]
    );
    console.log('✅ Admin seeded: reachingroots@gmail.com / reachingroots');
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
  } finally {
    await client.end();
  }
}

seedAdmin();
