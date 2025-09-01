import { Client } from 'pg';

export async function insertOrdersForVLE(vle_id, orders) {
  const client = new Client({ connectionString: process.env.SUPABASE_DB_URL });
  await client.connect();

  try {
    console.log('Inserting orders for VLE:', vle_id);
    console.log('Orders:', orders);
    // Generate sequential placeholders for each order
    const insertQuery = `
      INSERT INTO Orders (
        vle_id, date, place, farmer_name, cell_no, type_of_service, income
      ) VALUES
      ${orders.map((_, i) =>
        `($${i * 7 + 1}, $${i * 7 + 2}, $${i * 7 + 3}, $${i * 7 + 4}, $${i * 7 + 5}, $${i * 7 + 6}, $${i * 7 + 7})`
      ).join(', ')}
      RETURNING *;
    `;

    // For each order, push vle_id and all order fields in sequence
    const values = [];
    for (const order of orders) {
      values.push(
        vle_id,
        order.date,
        order.place,
        order.farmer_name,
        order.cell_no,
        order.type_of_service,
        order.income
      );
    }

    const res = await client.query(insertQuery, values);
    return res.rows;
  } finally {
    await client.end();
  }
}