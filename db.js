const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');

const db = new Database(path.join(__dirname, 'tracker.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name TEXT,
    role TEXT DEFAULT 'staff',
    active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now','localtime'))
  );

  CREATE TABLE IF NOT EXISTS audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    username TEXT,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_name TEXT,
    detail TEXT,
    created_at TEXT DEFAULT (datetime('now','localtime'))
  );

  CREATE TABLE IF NOT EXISTS appliance_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    sort_order INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now','localtime'))
  );

  CREATE TABLE IF NOT EXISTS condos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now','localtime'))
  );

  CREATE TABLE IF NOT EXISTS units (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    condo_id INTEGER,
    name TEXT NOT NULL,
    block TEXT,
    owner_name TEXT,
    owner_behavior TEXT,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now','localtime')),
    FOREIGN KEY (condo_id) REFERENCES condos(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS rooms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    unit_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    type TEXT DEFAULT 'Normal',
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now','localtime')),
    FOREIGN KEY (unit_id) REFERENCES units(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS appliances (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room_id INTEGER NOT NULL,
    type TEXT NOT NULL,
    brand TEXT,
    model TEXT,
    purchased_date TEXT,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now','localtime')),
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS attachments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    appliance_id INTEGER NOT NULL,
    kind TEXT NOT NULL,
    filename TEXT NOT NULL,
    original_name TEXT,
    mime_type TEXT,
    uploaded_by TEXT,
    created_at TEXT DEFAULT (datetime('now','localtime')),
    FOREIGN KEY (appliance_id) REFERENCES appliances(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS service_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    appliance_id INTEGER NOT NULL,
    service_date TEXT NOT NULL,
    next_service_date TEXT,
    issue TEXT,
    action_taken TEXT,
    technician TEXT,
    cost REAL,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now','localtime')),
    FOREIGN KEY (appliance_id) REFERENCES appliances(id) ON DELETE CASCADE
  );
`);

// Migration: older databases have a units table without condo_id — add it,
// then make sure no unit is left without a condo (group orphans into one).
const unitCols = db.prepare("PRAGMA table_info(units)").all();
if (!unitCols.some(c => c.name === 'condo_id')) {
  db.exec('ALTER TABLE units ADD COLUMN condo_id INTEGER');
}
const orphans = db.prepare('SELECT id, name FROM units WHERE condo_id IS NULL').all();
if (orphans.length) {
  let condo = db.prepare('SELECT id FROM condos ORDER BY id LIMIT 1').get();
  if (!condo) {
    const info = db.prepare('INSERT INTO condos (name) VALUES (?)').run(orphans[0].name || 'My Condo');
    condo = { id: info.lastInsertRowid };
  }
  db.prepare('UPDATE units SET condo_id = ? WHERE condo_id IS NULL').run(condo.id);
}

// Seed the default appliance types on first run (admins can edit later).
const typeCount = db.prepare('SELECT COUNT(*) as c FROM appliance_types').get().c;
if (typeCount === 0) {
  const defaults = ['Air Cond', 'Fan', 'Refrigerator', 'Washing Machine', 'Dryer', 'Water Dispenser', 'Induction Cooker', 'Oven', 'Microwave', 'Water Heater', 'Other'];
  const insert = db.prepare('INSERT INTO appliance_types (name, sort_order) VALUES (?, ?)');
  defaults.forEach((name, i) => insert.run(name, i));
}

// Seed a default admin account on first run so someone can log in.
const userCount = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
if (userCount === 0) {
  const hash = bcrypt.hashSync('admin123', 10);
  db.prepare('INSERT INTO users (username, password_hash, full_name, role) VALUES (?, ?, ?, ?)')
    .run('admin', hash, 'Administrator', 'admin');
  console.log('>> Default login created — username: admin  password: admin123  (please change after first login)');
}

module.exports = db;
