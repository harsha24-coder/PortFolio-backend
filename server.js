// Portfolio backend — tracks visits and resume interactions in a real SQLite database.
// Run locally with: npm install && npm start
// Deploy for free on Render.com (see README.md for step-by-step instructions).

const express = require('express');
const cors = require('cors');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY || 'changeme'; // set a real secret in your host's env vars

app.use(cors());               // allow requests from your portfolio's domain
app.use(express.json());       // parse JSON request bodies
app.use(express.static(path.join(__dirname, 'public'))); // serves admin.html

// ---------- database setup ----------
const db = new DatabaseSync(path.join(__dirname, 'data.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS visits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL,
    path TEXT,
    referrer TEXT,
    user_agent TEXT
  );

  CREATE TABLE IF NOT EXISTS resume_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL,
    action TEXT NOT NULL,       -- 'view' or 'download'
    user_agent TEXT
  );
`);

const insertVisit = db.prepare(
  `INSERT INTO visits (created_at, path, referrer, user_agent) VALUES (?, ?, ?, ?)`
);
const insertResumeEvent = db.prepare(
  `INSERT INTO resume_events (created_at, action, user_agent) VALUES (?, ?, ?)`
);
const countVisits = db.prepare(`SELECT COUNT(*) AS n FROM visits`);
const countResumeByAction = db.prepare(
  `SELECT COUNT(*) AS n FROM resume_events WHERE action = ?`
);
const recentVisits = db.prepare(
  `SELECT created_at, path, referrer, user_agent FROM visits ORDER BY id DESC LIMIT 50`
);
const recentResumeEvents = db.prepare(
  `SELECT created_at, action, user_agent FROM resume_events ORDER BY id DESC LIMIT 50`
);

// ---------- public endpoints (called by the portfolio site) ----------

// Log a visit. Called once per page load.
app.post('/api/visit', (req, res) => {
  const { path: pagePath } = req.body || {};
  insertVisit.run(
    new Date().toISOString(),
    pagePath || '/',
    req.get('referer') || '',
    req.get('user-agent') || ''
  );
  res.json({ ok: true, totalVisits: countVisits.get().n });
});

// Log a resume view/download. Called when the visitor clicks a resume link.
app.post('/api/resume', (req, res) => {
  const { action } = req.body || {};
  if (action !== 'view' && action !== 'download') {
    return res.status(400).json({ ok: false, error: 'action must be "view" or "download"' });
  }
  insertResumeEvent.run(new Date().toISOString(), action, req.get('user-agent') || '');
  res.json({
    ok: true,
    totalViews: countResumeByAction.get('view').n,
    totalDownloads: countResumeByAction.get('download').n
  });
});

// Small public summary — safe to show on the site footer, no secrets.
app.get('/api/public-stats', (req, res) => {
  res.json({
    totalVisits: countVisits.get().n,
    totalViews: countResumeByAction.get('view').n,
    totalDownloads: countResumeByAction.get('download').n
  });
});

// ---------- private admin endpoint (needs your secret key) ----------
app.get('/api/admin/stats', (req, res) => {
  if (req.query.key !== ADMIN_KEY) {
    return res.status(401).json({ ok: false, error: 'invalid or missing key' });
  }
  res.json({
    totalVisits: countVisits.get().n,
    totalViews: countResumeByAction.get('view').n,
    totalDownloads: countResumeByAction.get('download').n,
    recentVisits: recentVisits.all(),
    recentResumeEvents: recentResumeEvents.all()
  });
});
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});
app.listen(PORT, () => {
  console.log(`Portfolio backend running on port ${PORT}`);
});
app.get('/', (req, res) => {
  res.send('Backend is running successfully 🚀');
});
