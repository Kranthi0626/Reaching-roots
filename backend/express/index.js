import dns from 'dns';
dns.setDefaultResultOrder('ipv4first');

import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import Tesseract from 'tesseract.js';
import axios from 'axios';
import { fileURLToPath } from 'url';
import { insertOrdersForVLE } from '../db/orders.js';
import { Client } from 'pg';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';

// Auth routes
import volunteerAuthRouter from './routes/Volunteer/auth.js';
import volunteerHistoryRouter from './routes/Volunteer/history.js';
import volunteerRoutes from './routes/volunteer.routes.js';
import adminAuthRouter from './routes/Admin/auth.js';
import adminStatsRouter from './routes/Admin/stats.js';
import adminInsightsRouter from './routes/Admin/insights.js';
import adminExportRouter from './routes/Admin/export.js';
import adminVillageRouter from './routes/Admin/village.js';

// Feature routes
import vleRoutes from './routes/VLE/auth.js';
import machineRoutes from './routes/Machines/machineRoute.js';
import revenueRoutes from './routes/Revenue/RevenueRoute.js';
import analyticsRouter from './routes/analytics.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize Google Gen AI
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

// ─── Routes ────────────────────────────────────────────────────────────────
app.use('/vle', vleRoutes);
app.use('/machines', machineRoutes);
app.use('/revenue', revenueRoutes);
app.use('/volunteer', volunteerAuthRouter);
app.use('/volunteer', volunteerHistoryRouter);
app.use('/volunteer', volunteerRoutes);
app.use('/analytics', analyticsRouter);
app.use('/admin', adminAuthRouter);
app.use('/admin', adminStatsRouter);
app.use('/admin/insights', adminInsightsRouter);
app.use('/admin/export', adminExportRouter);
app.use('/admin/village', adminVillageRouter);

// ─── Multer ────────────────────────────────────────────────────────────────
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadsDir),
  filename: (_, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// ─── Helpers ───────────────────────────────────────────────────────────────
function getClient() {
  return new Client({ connectionString: process.env.SUPABASE_DB_URL });
}

const formatPrompt = (ocrText) => `
You are a professional assistant that creates structured reports from OCR text.
The document starts with a VLEId, VLE name, address, machine details, and a cell number.
They are followed by a table of orders with details like date, place, farmer name, cell number, type of service, and income.

Given the OCR text below, extract:
- VLE Id
- VLE Name
- Address
- Machine Details
- Cell No
Each in one new line

Then generate a clean report with this table:

| S.No | Date | Place | Type of Service | FarmerName |Cell no| | Income, Rs. |

Group each row like: "Type of Service (Farmer Name, Cell No)"
Leave Income 0 if not found.

### OCR TEXT:
${ocrText}

Respond with only the final formatted report.
`;

function parseDirectLLMReport(report) {
  const lines = report.split('\n').map(l => l.trim()).filter(Boolean);
  let vle_id = null, vle_name = '', address = '', machine_details = '', cell_no = '';

  for (const line of lines) {
    if (line.toLowerCase().startsWith('vle id')) vle_id = line.split(':')[1]?.trim();
    else if (line.toLowerCase().startsWith('vle name')) vle_name = line.split(':')[1]?.trim();
    else if (line.toLowerCase().startsWith('address')) address = line.split(':')[1]?.trim();
    else if (line.toLowerCase().startsWith('machine details')) machine_details = line.split(':')[1]?.trim();
    else if (line.toLowerCase().startsWith('cell no')) cell_no = line.split(':')[1]?.trim();
  }

  const tableStart = lines.findIndex(l => l.toLowerCase().startsWith('| s.no'));
  if (tableStart === -1) return { vle_id, vle_name, address, machine_details, cell_no, orders: [] };

  const orders = [];
  for (let i = tableStart + 1; i < lines.length; i++) {
    const row = lines[i];
    if (!row.startsWith('|')) break;
    const cols = row.split('|').map(c => c.trim());
    if (cols.length < 6) continue;

    let type_of_service = '', farmer_name = '', order_cell_no = '';
    const match = cols[4].match(/^([^(]+)?\s*\(([^,]*),?\s*([^)]*)\)?$/);
    if (match) {
      type_of_service = (match[1] || '').trim();
      farmer_name = (match[2] || '').trim();
      order_cell_no = (match[3] || '').trim();
    } else {
      type_of_service = cols[4];
    }

    let income = cols[5];
    if (!income || income === '') income = 0;

    orders.push({
      date: cols[2],
      place: cols[3],
      farmer_name,
      cell_no: order_cell_no,
      type_of_service,
      income: Number(income),
    });
  }
  return { vle_id, vle_name, address, machine_details, cell_no, orders };
}

// ─── Upload Routes ─────────────────────────────────────────────────────────

// LEGACY: POST /upload — OCR via Tesseract (unchanged)
app.post('/upload', upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const imagePath = req.file.path;
  try {
    const result = await Tesseract.recognize(imagePath, 'eng');
    const ocrText = result.data.text;
    const prompt = formatPrompt(ocrText);
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    const report = response.text || '';
    res.json({ report });
  } catch (error) {
    res.status(500).json({ error: 'Failed to process image' });
  }
});

// NEW STEP 1: POST /upload-extract — OCR + LLM, returns structured JSON, does NOT save to DB
app.post('/upload-extract', upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const imagePath = req.file.path;

  try {
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');
    const imageMime = req.file.mimetype;

    const schema = {
      type: 'OBJECT',
      properties: {
        vle_id: { type: 'STRING' },
        vle_name: { type: 'STRING' },
        address: { type: 'STRING' },
        machine_details: { type: 'STRING' },
        cell_no: { type: 'STRING' },
        orders: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              date: { type: 'STRING' },
              place: { type: 'STRING' },
              farmer_name: { type: 'STRING' },
              cell_no: { type: 'STRING' },
              type_of_service: { type: 'STRING' },
              income: { type: 'NUMBER' }
            },
            required: ['date', 'place', 'farmer_name', 'cell_no', 'type_of_service', 'income']
          }
        }
      },
      required: ['vle_id', 'vle_name', 'address', 'machine_details', 'cell_no', 'orders']
    };

    const promptText = `You are a professional assistant that digitizes VLE Service Reports from images.
Extract all high-level VLE details (VLE ID, VLE Name, Address, Machine Details, Cell No) and the complete list of service records/orders listed in the table.
Make sure to clean up any markdown table artifacts. For each service order, parse Suresh and his cell number into separate "farmer_name" and "cell_no" properties.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        promptText,
        {
          inlineData: {
            mimeType: imageMime,
            data: base64Image,
          },
        },
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: schema,
      }
    });

    const parsed = JSON.parse(response.text || '{}');

    fs.unlinkSync(imagePath);
    res.json({ ...parsed, rawReport: response.text });
  } catch (error) {
    console.error('Extract error:', error);
    if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
    res.status(500).json({ error: 'Failed to extract data from image' });
  }
});

// NEW STEP 2: POST /upload-confirm — accepts verified JSON and writes to DB
app.post('/upload-confirm', async (req, res) => {
  const { vle_id, orders, volunteer_id, village, vle_name, cell_no, machine_details } = req.body;

  if (!vle_id || !orders || !Array.isArray(orders)) {
    return res.status(400).json({ error: 'vle_id and orders are required' });
  }

  const client = getClient();
  await client.connect();
  try {
    // 1. Ensure VLE exists in DB
    const vleRes = await client.query('SELECT * FROM VLE WHERE id = $1', [vle_id]);
    if (vleRes.rows.length === 0) {
      console.log(`VLE with ID ${vle_id} not found. Creating a new VLE record...`);
      await client.query(
        `INSERT INTO VLE (id, name, age, village, onboarding_date, agreement_signed, training_modules_completed)
         VALUES ($1, $2, $3, $4, NOW(), true, $5)`,
        [vle_id, vle_name || 'Autogenerated VLE', 30, village || 'Unknown', []]
      );
    }

    // 2. Insert Orders
    if (orders.length > 0) {
      await insertOrdersForVLE(vle_id, orders);
    }

    // 3. Log to UploadHistory if volunteer_id provided
    if (volunteer_id) {
      const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.income) || 0), 0);
      await client.query(
        `INSERT INTO UploadHistory (volunteer_id, vle_id, village, revenue, status) VALUES ($1, $2, $3, $4, 'success')`,
        [volunteer_id, vle_id, village || null, totalRevenue]
      );
    }

    res.json({ success: true, message: `✅ ${orders.length} orders saved for VLE ${vle_id}` });
  } catch (error) {
    console.error('Confirm error:', error.message);
    res.status(500).json({ error: 'Failed to save data to database: ' + error.message });
  } finally {
    await client.end();
  }
});

// LEGACY: POST /upload-direct (kept for backward compat — now calls extract+confirm internally)
app.post('/upload-direct', upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const imagePath = req.file.path;
  try {
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');
    const imageMime = req.file.mimetype;
    const promptText = `You are a professional assistant. From the document image extract VLE Id, VLE Name, Address, Machine Details, Cell No (one per line), then a table: | S.No | Date | Place | Type of Service (Farmer Name, Cell No) | Income, Rs. | Respond with only the formatted report.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        promptText,
        {
          inlineData: {
            mimeType: imageMime,
            data: base64Image,
          },
        },
      ],
    });

    const report = response.text || '';
    const { vle_id, orders } = parseDirectLLMReport(report);
    if (vle_id && orders.length > 0) await insertOrdersForVLE(vle_id, orders);
    fs.unlinkSync(imagePath);
    res.json({ report });
  } catch (error) {
    if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
    res.status(500).json({ error: 'Failed to process image' });
  }
});

app.get('/', (req, res) => {
  res.send('🌱 Reaching Roots API — POST /upload-extract then /upload-confirm');
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`Database Actvated ! URL : ${process.env.SUPABASE_DB_URL}`);
});

