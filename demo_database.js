// Demo script — shows exactly what ends up in the database, using only
// Node's built-in sqlite module (no npm packages required).
const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const dbPath = path.join(__dirname, 'demo_data.db');
const db = new DatabaseSync(dbPath);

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
    action TEXT NOT NULL,
    user_agent TEXT
  );
`);

const insertVisit = db.prepare(
  `INSERT INTO visits (created_at, path, referrer, user_agent) VALUES (?, ?, ?, ?)`
);
const insertResumeEvent = db.prepare(
  `INSERT INTO resume_events (created_at, action, user_agent) VALUES (?, ?, ?)`
);

// ---- simulate some real visitors hitting the site ----
const sampleVisits = [
  { path: '/', referrer: 'https://www.linkedin.com/in/harsha-sai-5b3351405/', ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X)' },
  { path: '/', referrer: 'https://github.com/harsha24-coder', ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0' },
  { path: '/', referrer: '', ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1' },
  { path: '/', referrer: 'https://www.google.com/', ua: 'Mozilla/5.0 (Linux; Android 14) Chrome/126.0' },
];
sampleVisits.forEach(v => {
  insertVisit.run(new Date().toISOString(), v.path, v.referrer, v.ua);
});

// ---- simulate someone viewing then downloading the resume ----
insertResumeEvent.run(new Date().toISOString(), 'view', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0');
insertResumeEvent.run(new Date().toISOString(), 'download', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0');
insertResumeEvent.run(new Date().toISOString(), 'view', 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X)');

// ---- now show what the database actually contains ----
console.log('\n=== visits table ===');
console.table(db.prepare(`SELECT id, created_at, path, referrer FROM visits ORDER BY id`).all());

console.log('\n=== resume_events table ===');
console.table(db.prepare(`SELECT id, created_at, action FROM resume_events ORDER BY id`).all());

console.log('\n=== totals (what the admin dashboard shows) ===');
const totalVisits = db.prepare(`SELECT COUNT(*) AS n FROM visits`).get().n;
const totalViews = db.prepare(`SELECT COUNT(*) AS n FROM resume_events WHERE action = 'view'`).get().n;
const totalDownloads = db.prepare(`SELECT COUNT(*) AS n FROM resume_events WHERE action = 'download'`).get().n;
console.log({ totalVisits, totalViews, totalDownloads });
