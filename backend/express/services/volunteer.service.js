import { Client } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

function getClient() {
  return new Client({ connectionString: process.env.SUPABASE_DB_URL });
}

export async function getAssignedVillages(volunteerId) {
  const client = getClient();
  await client.connect();
  try {
    // 1. Get assigned villages
    const villagesRes = await client.query(
      'SELECT village_name FROM VolunteerVillages WHERE volunteer_id = $1 ORDER BY village_name ASC',
      [volunteerId]
    );

    const villages = [];
    for (const row of villagesRes.rows) {
      const villageName = row.village_name;

      // 2. Count VLEs
      const vlesRes = await client.query(
        'SELECT COUNT(*) FROM VLE WHERE LOWER(village) = LOWER($1)',
        [villageName]
      );

      // 3. Count Machines
      const machinesRes = await client.query(
        'SELECT COUNT(*) FROM Machines WHERE LOWER(village) = LOWER($1)',
        [villageName]
      );

      // 4. Count Reports (Orders)
      const reportsRes = await client.query(
        'SELECT COUNT(*) FROM Orders o JOIN VLE v ON o.vle_id = v.id WHERE LOWER(v.village) = LOWER($1)',
        [villageName]
      );

      // 5. Last Upload
      const lastUploadRes = await client.query(
        'SELECT MAX(upload_date) FROM UploadHistory WHERE LOWER(village) = LOWER($1)',
        [villageName]
      );

      villages.push({
        village: villageName,
        vles: parseInt(vlesRes.rows[0].count, 10),
        machines: parseInt(machinesRes.rows[0].count, 10),
        reports: parseInt(reportsRes.rows[0].count, 10),
        lastUpload: lastUploadRes.rows[0].max ? lastUploadRes.rows[0].max : null
      });
    }

    return villages;
  } finally {
    await client.end();
  }
}

export async function getVillageDetails(villageName) {
  const client = getClient();
  await client.connect();
  try {
    // 1. Fetch VLEs
    const vlesRes = await client.query(
      'SELECT id, name FROM VLE WHERE LOWER(village) = LOWER($1) ORDER BY name ASC',
      [villageName]
    );

    // 2. Fetch Machines
    const machinesRes = await client.query(
      'SELECT id, name, type_of_service, status FROM Machines WHERE LOWER(village) = LOWER($1) ORDER BY name ASC',
      [villageName]
    );

    // 3. Fetch Recent Uploads
    const uploadsRes = await client.query(
      'SELECT id, upload_date, status, revenue FROM UploadHistory WHERE LOWER(village) = LOWER($1) ORDER BY upload_date DESC LIMIT 15',
      [villageName]
    );

    return {
      village: villageName,
      vles: vlesRes.rows,
      machines: machinesRes.rows,
      recentUploads: uploadsRes.rows
    };
  } finally {
    await client.end();
  }
}

export async function getVolunteervles(volunteerId) {
  const client = getClient();
  await client.connect();
  try {
    const query = `
      SELECT DISTINCT v.id, v.name, v.village
      FROM VLE v
      JOIN VolunteerVillages vv ON LOWER(v.village) = LOWER(vv.village_name)
      WHERE vv.volunteer_id = $1
      ORDER BY v.name ASC
    `;
    const res = await client.query(query, [volunteerId]);
    return res.rows;
  } finally {
    await client.end();
  }
}

