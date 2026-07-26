import { Client } from 'pg';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../express/.env') });

const client = new Client({ connectionString: process.env.SUPABASE_DB_URL });

const migration = `
-- Add role to Volunteer table
ALTER TABLE Volunteer ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'volunteer';

-- Admin table
CREATE TABLE IF NOT EXISTS Admin (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- UploadHistory table
CREATE TABLE IF NOT EXISTS UploadHistory (
    id SERIAL PRIMARY KEY,
    volunteer_id INTEGER REFERENCES Volunteer(id) ON DELETE SET NULL,
    vle_id INTEGER,
    village VARCHAR(255),
    upload_date TIMESTAMP DEFAULT NOW(),
    status VARCHAR(50) DEFAULT 'success',
    revenue NUMERIC(12,2) DEFAULT 0
);

-- Machine maintenance columns
ALTER TABLE Machines ADD COLUMN IF NOT EXISTS purchase_date DATE;
ALTER TABLE Machines ADD COLUMN IF NOT EXISTS next_maintenance_date DATE;
ALTER TABLE Machines ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'Active';

-- Notifications table
CREATE TABLE IF NOT EXISTS Notifications (
    id SERIAL PRIMARY KEY,
    message TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'info',
    created_at TIMESTAMP DEFAULT NOW(),
    is_read BOOLEAN DEFAULT FALSE
);

-- VolunteerVillages mapping table
CREATE TABLE IF NOT EXISTS VolunteerVillages (
    id SERIAL PRIMARY KEY,
    volunteer_id INTEGER REFERENCES Volunteer(id) ON DELETE CASCADE,
    village_name VARCHAR(255) NOT NULL,
    assigned_date TIMESTAMP DEFAULT NOW(),
    UNIQUE(volunteer_id, village_name)
);
`;

async function migrate() {
  await client.connect();
  try {
    await client.query(migration);
    console.log('✅ Migration completed successfully');

    // Seed some initial volunteer assignments if volunteers exist
    const volunteersRes = await client.query('SELECT id FROM Volunteer');
    for (const row of volunteersRes.rows) {
      await client.query(`
        INSERT INTO VolunteerVillages (volunteer_id, village_name)
        VALUES ($1, 'Warangal'), ($1, 'Karimnagar')
        ON CONFLICT (volunteer_id, village_name) DO NOTHING
      `, [row.id]);
    }
    console.log('✅ Seeded volunteer village assignments');
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
  } finally {
    await client.end();
  }
}

migrate();

