import express from 'express';
import { Client } from 'pg';
import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

function getClient() {
  return new Client({ connectionString: process.env.SUPABASE_DB_URL });
}

// GET /admin/insights — AI-generated insights using Groq
router.get('/insights', async (req, res) => {
  const client = getClient();
  await client.connect();
  try {
    // Gather aggregate stats
    const [statsRes, topVillagesRes, monthlyRes, serviceRes] = await Promise.all([
      client.query(`
        SELECT
          (SELECT COUNT(*) FROM VLE) AS total_vles,
          (SELECT COUNT(*) FROM Volunteer) AS total_volunteers,
          (SELECT COUNT(*) FROM Orders) AS total_orders,
          (SELECT COALESCE(SUM(income), 0) FROM Orders) AS total_revenue
      `),
      client.query(`
        SELECT v.village, COALESCE(SUM(o.income), 0) AS revenue
        FROM VLE v LEFT JOIN Orders o ON v.id = o.vle_id
        GROUP BY v.village ORDER BY revenue DESC LIMIT 3
      `),
      client.query(`
        SELECT TO_CHAR(DATE_TRUNC('month', date), 'Mon YYYY') AS month,
               COALESCE(SUM(income), 0) AS revenue
        FROM Orders
        WHERE date >= NOW() - INTERVAL '3 months'
        GROUP BY DATE_TRUNC('month', date)
        ORDER BY DATE_TRUNC('month', date) ASC
      `),
      client.query(`
        SELECT type_of_service, COUNT(*) AS count
        FROM Orders WHERE type_of_service IS NOT NULL
        GROUP BY type_of_service ORDER BY count DESC LIMIT 3
      `),
    ]);

    const stats = statsRes.rows[0];
    const context = {
      totalVLEs: stats.total_vles,
      totalVolunteers: stats.total_volunteers,
      totalOrders: stats.total_orders,
      totalRevenue: stats.total_revenue,
      topVillages: topVillagesRes.rows,
      monthlyRevenue: monthlyRes.rows,
      topServices: serviceRes.rows,
    };

    if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY === 'your_groq_api_key_here') {
      return res.json({
        insights: `📊 **Platform Summary**\n\n• ${context.totalVLEs} VLEs are actively supported across the network.\n• Total revenue generated: ₹${Number(context.totalRevenue).toLocaleString()}.\n• ${context.totalOrders} service orders recorded to date.\n• Top village: ${context.topVillages[0]?.village || 'N/A'}.\n\n⚠️ Add a Groq API key to enable AI-generated insights.`,
      });
    }

    const prompt = `You are an NGO data analyst. Based on these platform stats, generate 5 concise bullet-point insights and 1 recommendation. Be specific, actionable, and professional. Keep each bullet under 2 sentences.

Stats:
- Total VLEs: ${context.totalVLEs}
- Total Volunteers: ${context.totalVolunteers}  
- Total Service Orders: ${context.totalOrders}
- Total Revenue: ₹${Number(context.totalRevenue).toLocaleString()}
- Top 3 Villages by Revenue: ${context.topVillages.map(v => `${v.village} (₹${Number(v.revenue).toLocaleString()})`).join(', ')}
- Recent Monthly Revenue: ${context.monthlyRevenue.map(m => `${m.month}: ₹${Number(m.revenue).toLocaleString()}`).join(', ')}
- Top Services: ${context.topServices.map(s => `${s.type_of_service} (${s.count} orders)`).join(', ')}

Format as markdown bullet points starting with an emoji. End with a "💡 Recommendation:" section.`;

    const groqRes = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const insights = groqRes.data.choices?.[0]?.message?.content || 'No insights generated.';
    res.json({ insights });
  } catch (err) {
    console.error('Insights error:', err.message);
    res.status(500).json({ error: err.message });
  } finally {
    await client.end();
  }
});

export default router;
