/**
 * server.js — NVIDIA Company Profile Server
 * Node.js Express backend serving static pages and API endpoints.
 * Handles database interaction by reading/writing to JSON data files.
 */

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS and JSON body parsing
app.use(cors());
app.use(express.json());

// Paths to database files
const COMPANY_DB_PATH = path.join(__dirname, 'data', 'company.json');
const COMMENTS_DB_PATH = path.join(__dirname, 'data', 'comments.json');
const CONTACTS_DB_PATH = path.join(__dirname, 'data', 'contacts.json');

// Initial seed comments to populate comments.json if empty or missing
const SEED_COMMENTS = [
  {
    id: 'seed-001',
    name: 'Dr. Sarah Mitchell',
    role: 'AI Research Scientist, MIT',
    product: 'H100 Tensor Core GPU',
    rating: 5,
    comment: 'The H100 completely transformed our LLM training pipeline. We went from 6 weeks per training run to under 4 days. The NVLink interconnect between 8 GPUs is seamless — no bottlenecks, no surprises. NVIDIA\'s CUDA ecosystem matures with every release.',
    timestamp: '2025-11-15T09:30:00Z',
    approved: true
  },
  {
    id: 'seed-002',
    name: 'Marcus Reinholt',
    role: 'Senior 3D Artist, Industrial Light & Magic',
    product: 'RTX 4090 & Omniverse',
    rating: 5,
    comment: 'RTX path tracing in Omniverse is jaw-dropping. Real-time GI that we used to bake overnight now renders interactively. The DLSS 3 Frame Generation is a game changer for viewport performance on complex USD scenes.',
    timestamp: '2025-12-02T14:15:00Z',
    approved: true
  },
  {
    id: 'seed-003',
    name: 'Kenji Yamamoto',
    role: 'Lead Engineer, Toyota Mobility Foundation',
    product: 'DRIVE Thor Platform',
    rating: 4,
    comment: 'DRIVE Thor gives us the compute headroom we need for multi-sensor fusion at ASIL-D safety levels. Integration with DriveWorks was smoother than previous platforms. Documentation could be more comprehensive for edge cases, hence 4 stars.',
    timestamp: '2025-12-20T11:00:00Z',
    approved: true
  },
  {
    id: 'seed-004',
    name: 'Priya Sharma',
    role: 'ML Infrastructure Lead, Anthropic',
    product: 'DGX H200',
    rating: 5,
    comment: 'Switched our entire training cluster to DGX H200. The HBM3e memory bandwidth eliminates the memory wall that was holding back our 70B+ parameter models. The NIM microservices make inference deployment actually pleasant. Exceptional hardware.',
    timestamp: '2026-01-08T08:45:00Z',
    approved: true
  },
  {
    id: 'seed-005',
    name: 'Alex Chen',
    role: 'Competitive Gamer & Streamer',
    product: 'GeForce RTX 5090',
    rating: 5,
    comment: 'I stream at 4K60 while gaming at 4K144 — and my CPU barely flinches. DLSS 4 Multi Frame Generation is witchcraft. Valorant at 500+ FPS with NVIDIA Reflex Ultra is genuinely unfair. Best GPU money can buy, period.',
    timestamp: '2026-02-14T20:30:00Z',
    approved: true
  }
];

// Helper: Read a JSON file or return default value
function readJsonFile(filePath, defaultValue = []) {
  try {
    if (!fs.existsSync(filePath)) {
      // Create folder if missing
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(filePath, JSON.stringify(defaultValue, null, 2), 'utf8');
      return defaultValue;
    }
    const rawData = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(rawData);
  } catch (error) {
    console.error(`Error reading database file at ${filePath}:`, error);
    return defaultValue;
  }
}

// Helper: Write JSON to file
function writeJsonFile(filePath, data) {
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error(`Error writing database file at ${filePath}:`, error);
    return false;
  }
}

// Ensure comments database is initialized with seed comments
readJsonFile(COMMENTS_DB_PATH, SEED_COMMENTS);

// ── API ENDPOINTS ──

// 1. Get Company Profile details
app.get('/api/company', (req, res) => {
  const companyData = readJsonFile(COMPANY_DB_PATH, {});
  if (Object.keys(companyData).length === 0) {
    return res.status(404).json({ error: 'Company data database not initialized.' });
  }
  res.json(companyData);
});

// 2. Get all approved comments
app.get('/api/comments', (req, res) => {
  const comments = readJsonFile(COMMENTS_DB_PATH, SEED_COMMENTS);
  res.json(comments);
});

// 3. Post a new comment
app.post('/api/comments', (req, res) => {
  const { name, role, product, rating, comment } = req.body;

  // Simple validation
  if (!name || name.trim().length < 2) {
    return res.status(400).json({ error: 'Name must be at least 2 characters.' });
  }
  if (!role || role.trim().length < 3) {
    return res.status(400).json({ error: 'Role must be at least 3 characters.' });
  }
  if (!product || product.trim() === '') {
    return res.status(400).json({ error: 'Please select a product.' });
  }
  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
  }
  if (!comment || comment.trim().length < 20) {
    return res.status(400).json({ error: 'Comment must be at least 20 characters.' });
  }

  const comments = readJsonFile(COMMENTS_DB_PATH, SEED_COMMENTS);

  const newComment = {
    id: 'usr-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name: name.trim(),
    role: role.trim(),
    product: product.trim(),
    rating: parseInt(rating),
    comment: comment.trim(),
    timestamp: new Date().toISOString(),
    approved: true // Auto-approved for this assignment
  };

  comments.unshift(newComment); // Newest first
  const success = writeJsonFile(COMMENTS_DB_PATH, comments);

  if (!success) {
    return res.status(500).json({ error: 'Failed to write comment to database.' });
  }

  res.status(201).json(newComment);
});

// 4. Post contact form submission
app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body;

  // Validation
  if (!name || name.trim().length < 2) {
    return res.status(400).json({ error: 'Name must be at least 2 characters.' });
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email.trim())) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!subject || subject.trim().length < 5) {
    return res.status(400).json({ error: 'Subject must be at least 5 characters.' });
  }
  if (!message || message.trim().length < 20) {
    return res.status(400).json({ error: 'Message must be at least 20 characters.' });
  }

  const contacts = readJsonFile(CONTACTS_DB_PATH, []);

  const newContact = {
    id: 'msg-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name: name.trim(),
    email: email.trim(),
    subject: subject.trim(),
    message: message.trim(),
    timestamp: new Date().toISOString()
  };

  contacts.push(newContact);
  const success = writeJsonFile(CONTACTS_DB_PATH, contacts);

  if (!success) {
    return res.status(500).json({ error: 'Failed to save message to database.' });
  }

  res.status(201).json({ success: true, message: 'Message logged successfully.' });
});

// Serve static web files from the current folder
app.use(express.static(path.join(__dirname)));

// Start listening
app.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(`🚀 NVIDIA Company Profile Server running at:`);
  console.log(`👉 http://localhost:${PORT}`);
  console.log(`===================================================`);
});
