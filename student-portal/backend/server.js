/**
 * Student Service Portal - Backend Server
 * Express.js REST API with JSON file-based persistence
 */

const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Path to JSON database file
const DB_PATH = path.join(__dirname, 'database.json');

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors()); // Allow cross-origin requests from frontend
app.use(express.json()); // Parse JSON request bodies
app.use(express.static(path.join(__dirname, '../frontend'))); // Serve frontend files

// ─── Helper: Read DB ──────────────────────────────────────────────────────────
function readDB() {
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    // If file doesn't exist or is corrupted, return empty array
    return [];
  }
}

// ─── Helper: Write DB ─────────────────────────────────────────────────────────
function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

// ─── Initialize DB if not exists ─────────────────────────────────────────────
if (!fs.existsSync(DB_PATH)) {
  writeDB([]);
  console.log('✅ database.json created');
}

// ─── API Routes ───────────────────────────────────────────────────────────────

/**
 * POST /api/data
 * Save a new contact form submission to JSON database
 */
app.post('/api/data', (req, res) => {
  try {
    const { name, email, message } = req.body;

    // Basic server-side validation
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, error: 'All fields are required.' });
    }

    // Read existing data
    const submissions = readDB();

    // Create new entry with auto-incremented ID
    const newEntry = {
      id: submissions.length > 0 ? submissions[submissions.length - 1].id + 1 : 1,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      message: message.trim(),
      timestamp: new Date().toISOString()
    };

    // Append and save
    submissions.push(newEntry);
    writeDB(submissions);

    console.log(`📥 New submission saved: ID ${newEntry.id} — ${newEntry.name}`);
    res.status(201).json({ success: true, data: newEntry });

  } catch (err) {
    console.error('Error saving data:', err);
    res.status(500).json({ success: false, error: 'Internal server error.' });
  }
});

/**
 * GET /api/data
 * Retrieve all contact form submissions from JSON database
 */
app.get('/api/data', (req, res) => {
  try {
    const submissions = readDB();
    console.log(`📤 Fetched ${submissions.length} submission(s)`);
    res.status(200).json({ success: true, data: submissions });
  } catch (err) {
    console.error('Error reading data:', err);
    res.status(500).json({ success: false, error: 'Internal server error.' });
  }
});

/**
 * POST /api/login
 * Basic credential check for admin access
 */
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  // Hardcoded credentials (for demo purposes)
  const ADMIN_USER = 'admin';
  const ADMIN_PASS = 'admin123';

  if (username === ADMIN_USER && password === ADMIN_PASS) {
    res.json({ success: true, message: 'Login successful' });
  } else {
    res.status(401).json({ success: false, message: 'Invalid username or password.' });
  }
});

// ─── Catch-all: serve index.html for SPA-style routing ───────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Student Service Portal running at http://localhost:${PORT}`);
  console.log(`📁 Database: ${DB_PATH}`);
  console.log(`🔑 Admin login → username: admin | password: admin123\n`);
});
