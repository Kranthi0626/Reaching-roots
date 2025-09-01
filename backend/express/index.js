import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import Tesseract from 'tesseract.js';
import axios from 'axios';
import { fileURLToPath } from 'url';
import { insertOrdersForVLE } from '../db/orders.js'; 
import volunteerAuthRouter from './routes/Volunteer/auth.js';
dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
import vleRoutes from './routes/VLE/auth.js';
import machineRoutes from './routes/Machines/machineRoute.js';
import revenueRoutes from './routes/Revenue/RevenueRoute.js';
import analyticsRouter from './routes/analytics.js';

const app = express();
const PORT = 3000;
import cors from 'cors';
app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/vle', vleRoutes); // Use VLE routes
app.use('/machines', machineRoutes); // Use Machine routes
app.use('/revenue', revenueRoutes); // Use Revenue routes
app.use('/volunteer', volunteerAuthRouter);
app.use('/analytics', analyticsRouter);

// Multer setup for image upload
const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, 'uploads/'),
  filename: (_, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// Generate prompt for Groq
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


function parseReport(report) {
    const lines = report.split('\n').map(l => l.trim()).filter(Boolean);

    // Find VLE Id
    let vle_id = null;
    for (const line of lines) {
        if (line.toLowerCase().startsWith('vle id')) {
            vle_id = line.split(':')[1]?.trim();
            break;
        }
    }

    // Find table start
    const tableStart = lines.findIndex(l => l.startsWith('| S.No'));
    if (tableStart === -1) return { vle_id, orders: [] };

    // Parse table rows
    const orders = [];
    for (let i = tableStart + 2; i < lines.length; i++) { // skip header and separator
        const row = lines[i];
        if (!row.startsWith('|')) break;
        const cols = row.split('|').map(c => c.trim());
        if (cols.length < 5) continue;

        // Parse date and place
        let date = '', place = '';
        if (cols[2].includes(',')) {
            [date, place] = cols[2].split(',').map(s => s.trim());
        } else {
            date = cols[2];
        }

        // Parse type_of_service, farmer_name, cell_no
        let type_of_service = '', farmer_name = '', cell_no = '';
        const match = cols[3].match(/^(.+?)\s*\((.+?),\s*(.+?)\)$/);
        if (match) {
            type_of_service = match[1].trim();
            farmer_name = match[2].trim();
            cell_no = match[3].trim();
        } else {
            type_of_service = cols[3];
        }

        // Parse income
        let income = cols[4];
        if (!income || income === '') income = 0;

        orders.push({
            date,
            place,
            farmer_name,
            cell_no,
            type_of_service,
            income: Number(income)
        });
    }
    return { vle_id, orders };
}

// Improved formatter for LLM direct image output (for /upload-direct)
function parseDirectLLMReport(report) {
    const lines = report.split('\n').map(l => l.trim()).filter(Boolean);

    // Extract VLE fields
    let vle_id = null, vle_name = '', address = '', machine_details = '', cell_no = '';
    for (const line of lines) {
        if (line.toLowerCase().startsWith('vle id')) {
            vle_id = line.split(':')[1]?.trim();
        } else if (line.toLowerCase().startsWith('vle name')) {
            vle_name = line.split(':')[1]?.trim();
        } else if (line.toLowerCase().startsWith('address')) {
            address = line.split(':')[1]?.trim();
        } else if (line.toLowerCase().startsWith('machine details')) {
            machine_details = line.split(':')[1]?.trim();
        } else if (line.toLowerCase().startsWith('cell no')) {
            cell_no = line.split(':')[1]?.trim();
        }
    }

    // Find table start
    const tableStart = lines.findIndex(l => l.toLowerCase().startsWith('| s.no'));
    if (tableStart === -1) return { vle_id, vle_name, address, machine_details, cell_no, orders: [] };

    // Parse table rows
    const orders = [];
    for (let i = tableStart + 1; i < lines.length; i++) { // skip header
        const row = lines[i];
        if (!row.startsWith('|')) break;
        const cols = row.split('|').map(c => c.trim());
        if (cols.length < 6) continue;

        // Parse type_of_service, farmer_name, cell_no (from col 4)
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
            income: Number(income)
        });
    }
    return { vle_id, vle_name, address, machine_details, cell_no, orders };
}

app.post('/upload', upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const imagePath = req.file.path;

  try {
    // OCR step
    const result = await Tesseract.recognize(imagePath, 'eng');
    const ocrText = result.data.text;

    // Groq API call
    const prompt = formatPrompt(ocrText);
    console.log('Generated Prompt:', prompt);
    const groqResponse = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama-3.1-8b-instant', // or llama3-70b-8192
        messages: [
          { role: 'system', content: 'You are an expert data formatter and report generator.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0,
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );
    console.log('Groq Response:', groqResponse.data);

    const report = groqResponse.data.choices?.[0]?.message?.content || 'No report generated';
    console.log('Generated Report:', report);
    const { vle_id, orders } = parseReport(report);
    console.log('Parsed VLE Id:', vle_id);
    console.log('Parsed Orders:', orders);
    if (vle_id && orders.length > 0) {
    await insertOrdersForVLE(vle_id, orders);
    }

        res.json({ report });

  } catch (error) {
    console.error('Error:', error.message);
    res.status(500).json({ error: 'Failed to process image or generate report' });
  }
});


// New route to test sending image as base64 in OpenAI-compatible image_url format
app.post('/upload-direct', upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const imagePath = req.file.path;

  try {
    // Read image as base64
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');
    const imageMime = 'uploads/1751133804563.jpg';

    // Prepare prompt and message in OpenAI-compatible format
    const promptText = `You are a professional assistant that creates structured reports from images of documents.\n\nGiven the following image, extract:\n- VLE Id\n- VLE Name\n- Address\n- Machine Details\n- Cell No\n
    Write each one of them in one new line with no asteriks or bullet points.\n\n
    Then generate a clean report with this table:\n\n| S.No | Date | Place | Type of Service (Farmer Name, Cell No) | Income, Rs. |\n\nGroup each row like: \"Type of Service (Farmer Name, Cell No)\"\nLeave Income 0 if not found.\n\nRespond with only the final formatted report.
    
    Ensure you dont write the place twice in the type of service keep it in the place column only.`;

    const messages = [
      {
        role: 'user',
        content: [
          { type: 'text', text: promptText },
          {
            type: 'image_url',
            image_url: {
              url: `data:${imageMime};base64,${base64Image}`
            }
          }
        ]
      }
    ];

    const groqResponse = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'meta-llama/llama-4-scout-17b-16e-instruct',
        messages,
        temperature: 0,
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );
    console.log('Groq Direct Response:', groqResponse.data);

    const report = groqResponse.data.choices?.[0]?.message?.content || 'No report generated';
    console.log('Generated Direct Report:', report);
    const { vle_id, orders } = parseDirectLLMReport(report);
    console.log('Parsed VLE Id:', vle_id);
    console.log('Parsed Orders:', orders);
    if (vle_id && orders.length > 0) {
      await insertOrdersForVLE(vle_id, orders);
    }

    // Optional: delete image
    fs.unlinkSync(imagePath);

    res.json({ report });
  } catch (error) {
    console.error('Error:', error.message);
    res.status(500).json({ error: 'Failed to process image or generate report' });
  }
});



app.get('/', (req, res) => {
  res.send('POST /upload with form-data (image: file) to generate structured report.');
});



app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`Database Actvated ! URL : ${process.env.SUPABASE_DB_URL}`);
});
