// Vercel serverless function: handles POST /api/scores — saves score for authenticated user
const Database = require('better-sqlite3');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-prod';

// Initializes DB at /tmp/game.db and creates tables if missing
function getDb() {
  const db = new Database('/tmp/game.db');
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      email         TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at    TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS scores (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id   INTEGER NOT NULL REFERENCES users(id),
      score     INTEGER NOT NULL,
      played_at TEXT DEFAULT (datetime('now'))
    );
  `);
  return db;
}

module.exports = function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') { res.status(200).end(); return; }

  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  // Inline requireAuth
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  let user;
  try {
    user = jwt.verify(token, JWT_SECRET);
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }

  const { score } = req.body;
  if (score === undefined) return res.status(400).json({ error: 'Score required' });

  const db = getDb();
  db.prepare('INSERT INTO scores (user_id, score) VALUES (?, ?)').run(user.id, score);
  res.json({ ok: true });
}
