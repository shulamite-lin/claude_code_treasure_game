// Express server: signup/signin auth routes and score saving endpoint
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db');

const app = express();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-prod';

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

// Middleware: verifies Bearer JWT token, attaches decoded user to req.user
function requireAuth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// POST /api/auth/signup — creates a new user, returns JWT
app.post('/api/auth/signup', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }
  const hash = await bcrypt.hash(password, 10);
  try {
    const result = db.prepare(
      'INSERT INTO users (email, password_hash) VALUES (?, ?)'
    ).run(email, hash);
    const token = jwt.sign(
      { id: result.lastInsertRowid, email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({ token, user: { id: result.lastInsertRowid, email } });
  } catch {
    res.status(409).json({ error: 'Email already in use' });
  }
});

// POST /api/auth/signin — validates credentials, returns JWT
app.post('/api/auth/signin', async (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  const token = jwt.sign(
    { id: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
  res.json({ token, user: { id: user.id, email: user.email } });
});

// POST /api/scores — saves a game score for the authenticated user
app.post('/api/scores', requireAuth, (req, res) => {
  const { score } = req.body;
  if (score === undefined) return res.status(400).json({ error: 'Score required' });
  db.prepare('INSERT INTO scores (user_id, score) VALUES (?, ?)').run(req.user.id, score);
  res.json({ ok: true });
});

app.listen(4000, () => console.log('Server running on http://localhost:4000'));
