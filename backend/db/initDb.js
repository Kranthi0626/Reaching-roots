import { Client } from 'pg';
import dotenv from 'dotenv';
import { connect } from 'http2';

dotenv.config();

const client = new Client({
  connectionString: process.env.SUPABASE_DB_URL, // Set this in your .env file
});

const schema = `
CREATE TABLE IF NOT EXISTS Volunteer (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    area_assigned VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS VLE (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    age INTEGER,
    village VARCHAR(255) NOT NULL,
    date_of_training DATE,
    onboarding_date DATE,
    agreement_signed BOOLEAN DEFAULT FALSE,
    training_modules_completed TEXT[]
);

CREATE TABLE IF NOT EXISTS Machines (
    id SERIAL PRIMARY KEY,
    vle_id INTEGER REFERENCES VLE(id) ON DELETE CASCADE,
    cost NUMERIC(12, 2) NOT NULL,
    name VARCHAR(255) NOT NULL,
    type_of_service VARCHAR(255),
    village VARCHAR(255) NOT NULL,
    recent_maintenance_date DATE
);

CREATE TABLE IF NOT EXISTS Orders (
    id SERIAL PRIMARY KEY,
    vle_id INTEGER REFERENCES VLE(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    place VARCHAR(255) NOT NULL,
    farmer_name VARCHAR(255) NOT NULL,
    cell_no BIGINT,
    type_of_service VARCHAR(255),
    income NUMERIC(12, 2)
);
`;

async function initDb() {
 console.log(process.env.SUPABASE_DB_URL)
  try {
    await client.connect();
    await client.query(schema);
    console.log('Database initialized successfully.');
  } catch (err) {
    console.error('Error initializing database:', err);
  } finally {
    await client.end();
  }
}

initDb();