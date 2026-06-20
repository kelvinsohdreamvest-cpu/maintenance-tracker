const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const fs = require('fs');
const db = require('./db');
const { translate } = require('./i18n');
const path = require('path');

// Where uploaded receipts / warranty cards are stored.
const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const safe = 'file-' + Date.now() + '-' + Math.round(Math.random() * 1e9) + ext;
    cb(null, safe);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15 MB
  fileFilter: (req, file, cb) => {
    const ok = /image\/(jpeg|png|gif|webp|heic)|application\/pdf/.test(file.mimetype);
    cb(ok ? null : new Error('Only images or PDF files are allowed.'), ok);
  },
});

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  // Read from env in production; fall back to a random per-start secret so no
  // secret is committed to the (public) repo. Restarting logs users out — fine
  // for an internal tool. Set SESSION_SECRET to keep sessions stable.
  secret: process.env.SESSION_SECRET || require('crypto').randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 12 }, // 12 hours
}));

// Appliance types live in the DB so admins can manage them — read fresh each time.
function getApplianceTypes() {
  return db.prepare('SELECT name FROM appliance_types ORDER BY sort_order, name').all().map(r => r.name);
}

// Make the logged-in user + current language available to every template.
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  const lang = req.session.lang || 'zh'; // default Chinese
  res.locals.lang = lang;
  res.locals.t = (key) => translate(key, lang);
  next();
});

// Language switch — must be reachable before the login gate.
app.get('/lang/:lang', (req, res) => {
  req.session.lang = req.params.lang === 'en' ? 'en' : 'zh';
  res.redirect(req.get('Referer') || '/');
});

// Record who changed what.
function audit(req, action, entityType, entityName, detail) {
  const u = req.session.user || {};
  db.prepare('INSERT INTO audit_log (user_id, username, action, entity_type, entity_name, detail) VALUES (?, ?, ?, ?, ?, ?)')
    .run(u.id || null, u.username || 'unknown', action, entityType, entityName || null, detail || null);
}

// ── Auth ─────────────────────────────────────────────────────────────────────
app.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/');
  res.render('login', { error: null });
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE username = ? AND active = 1').get((username || '').trim());
  if (!user || !bcrypt.compareSync(password || '', user.password_hash)) {
    return res.render('login', { error: 'err_login' });
  }
  req.session.user = { id: user.id, username: user.username, full_name: user.full_name, role: user.role };
  res.redirect('/');
});

app.post('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/login'));
});

// Everything below requires a logged-in user.
function requireLogin(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}
function requireAdmin(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'admin') return res.status(403).send('Admin only.');
  next();
}
app.use(requireLogin);

// Uploaded receipts/warranty cards — only reachable once logged in.
app.use('/uploads', express.static(UPLOAD_DIR));

// ── Dashboard ──────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  const totalCondos = db.prepare('SELECT COUNT(*) as c FROM condos').get().c;
  const totalUnits = db.prepare('SELECT COUNT(*) as c FROM units').get().c;
  const totalAppliances = db.prepare('SELECT COUNT(*) as c FROM appliances').get().c;

  const overdueAppliances = db.prepare(`
    SELECT a.id, a.type, a.brand,
           r.id as room_id, r.name as room_name,
           u.id as unit_id, u.name as unit_name,
           MAX(s.service_date) as last_service,
           MAX(s.next_service_date) as next_service
    FROM appliances a
    JOIN rooms r ON r.id = a.room_id
    JOIN units u ON u.id = r.unit_id
    LEFT JOIN service_records s ON s.appliance_id = a.id
    GROUP BY a.id
    HAVING next_service IS NULL OR next_service <= date('now', '+14 days')
    ORDER BY next_service ASC, last_service ASC
    LIMIT 20
  `).all();

  res.render('dashboard', { totalCondos, totalUnits, totalAppliances, overdueAppliances });
});

// ── Condos list ──────────────────────────────────────────────────────────────
// Old flat units URL now redirects to the condo browser.
app.get('/units', (req, res) => res.redirect('/condos'));

app.get('/condos', (req, res) => {
  const search = req.query.q || '';
  const condos = db.prepare(`
    SELECT c.*,
           COUNT(DISTINCT u.id) as unit_count,
           COUNT(DISTINCT a.id) as appliance_count
    FROM condos c
    LEFT JOIN units u ON u.condo_id = c.id
    LEFT JOIN rooms r ON r.unit_id = u.id
    LEFT JOIN appliances a ON a.room_id = r.id
    WHERE c.name LIKE ?
    GROUP BY c.id
    ORDER BY c.name
  `).all(`%${search}%`);
  res.render('condos', { condos, search });
});

app.get('/condos/new', (req, res) => {
  res.render('condo_form', { condo: null, error: null });
});

app.post('/condos', (req, res) => {
  const { name, notes } = req.body;
  if (!name) return res.render('condo_form', { condo: req.body, error: 'err_condo_name' });
  const info = db.prepare('INSERT INTO condos (name, notes) VALUES (?, ?)').run(name, notes || null);
  audit(req, 'created', 'condo', name, `Condo created`);
  res.redirect(`/condos/${info.lastInsertRowid}`);
});

app.get('/condos/:id/edit', (req, res) => {
  const condo = db.prepare('SELECT * FROM condos WHERE id = ?').get(req.params.id);
  if (!condo) return res.redirect('/condos');
  res.render('condo_form', { condo, error: null });
});

app.post('/condos/:id/edit', (req, res) => {
  const { name, notes } = req.body;
  const condo = db.prepare('SELECT * FROM condos WHERE id = ?').get(req.params.id);
  if (!condo) return res.redirect('/condos');
  if (!name) return res.render('condo_form', { condo: { ...condo, ...req.body }, error: 'err_condo_name' });
  db.prepare('UPDATE condos SET name=?, notes=? WHERE id=?').run(name, notes || null, req.params.id);
  audit(req, 'edited', 'condo', name, `Condo #${req.params.id} updated`);
  res.redirect(`/condos/${req.params.id}`);
});

app.post('/condos/:id/delete', (req, res) => {
  const condo = db.prepare('SELECT * FROM condos WHERE id = ?').get(req.params.id);
  if (!condo) return res.redirect('/condos');
  // Remove the condo's units first (rooms + appliances cascade off units).
  db.prepare('DELETE FROM units WHERE condo_id = ?').run(condo.id);
  db.prepare('DELETE FROM condos WHERE id = ?').run(req.params.id);
  audit(req, 'deleted', 'condo', condo.name, `Condo #${req.params.id} and all its units deleted`);
  res.redirect('/condos');
});

// ── Condo detail (its units) ─────────────────────────────────────────────────
app.get('/condos/:id', (req, res) => {
  const condo = db.prepare('SELECT * FROM condos WHERE id = ?').get(req.params.id);
  if (!condo) return res.redirect('/condos');
  const search = req.query.q || '';
  const units = db.prepare(`
    SELECT u.*, COUNT(DISTINCT r.id) as room_count, COUNT(DISTINCT a.id) as appliance_count
    FROM units u
    LEFT JOIN rooms r ON r.unit_id = u.id
    LEFT JOIN appliances a ON a.room_id = r.id
    WHERE u.condo_id = ? AND (u.name LIKE ? OR u.block LIKE ? OR u.owner_name LIKE ?)
    GROUP BY u.id
    ORDER BY u.block, u.name
  `).all(condo.id, `%${search}%`, `%${search}%`, `%${search}%`);
  res.render('condo_detail', { condo, units, search });
});

// ── Units ────────────────────────────────────────────────────────────────────
app.get('/condos/:condo_id/units/new', (req, res) => {
  const condo = db.prepare('SELECT * FROM condos WHERE id = ?').get(req.params.condo_id);
  if (!condo) return res.redirect('/condos');
  res.render('unit_form', { condo, unit: null, error: null });
});

app.post('/condos/:condo_id/units', (req, res) => {
  const { name, block, owner_name, owner_behavior, notes } = req.body;
  const condo = db.prepare('SELECT * FROM condos WHERE id = ?').get(req.params.condo_id);
  if (!condo) return res.redirect('/condos');
  if (!name) return res.render('unit_form', { condo, unit: req.body, error: 'err_unit_name' });
  const info = db.prepare('INSERT INTO units (condo_id, name, block, owner_name, owner_behavior, notes) VALUES (?, ?, ?, ?, ?, ?)').run(condo.id, name, block || null, owner_name || null, owner_behavior || null, notes || null);
  audit(req, 'created', 'unit', `${condo.name} › ${name}`, `Unit #${info.lastInsertRowid} created`);
  res.redirect(`/condos/${condo.id}`);
});

app.get('/units/:id/edit', (req, res) => {
  const unit = db.prepare('SELECT * FROM units WHERE id = ?').get(req.params.id);
  if (!unit) return res.redirect('/condos');
  const condo = db.prepare('SELECT * FROM condos WHERE id = ?').get(unit.condo_id);
  res.render('unit_form', { condo, unit, error: null });
});

app.post('/units/:id/edit', (req, res) => {
  const { name, block, owner_name, owner_behavior, notes } = req.body;
  const unit = db.prepare('SELECT * FROM units WHERE id = ?').get(req.params.id);
  if (!unit) return res.redirect('/condos');
  if (!name) {
    const condo = db.prepare('SELECT * FROM condos WHERE id = ?').get(unit.condo_id);
    return res.render('unit_form', { condo, unit: { ...unit, ...req.body }, error: 'err_unit_name' });
  }
  db.prepare('UPDATE units SET name=?, block=?, owner_name=?, owner_behavior=?, notes=? WHERE id=?').run(name, block || null, owner_name || null, owner_behavior || null, notes || null, req.params.id);
  audit(req, 'edited', 'unit', name, `Unit #${req.params.id} updated`);
  res.redirect(`/units/${req.params.id}`);
});

app.post('/units/:id/delete', (req, res) => {
  const unit = db.prepare('SELECT * FROM units WHERE id = ?').get(req.params.id);
  if (!unit) return res.redirect('/condos');
  db.prepare('DELETE FROM units WHERE id = ?').run(req.params.id);
  audit(req, 'deleted', 'unit', unit.name, `Unit #${req.params.id} and all its rooms/appliances deleted`);
  res.redirect(`/condos/${unit.condo_id}`);
});

// ── Unit detail ────────────────────────────────────────────────────────────
app.get('/units/:id', (req, res) => {
  const unit = db.prepare('SELECT u.*, c.name as condo_name FROM units u LEFT JOIN condos c ON c.id = u.condo_id WHERE u.id = ?').get(req.params.id);
  if (!unit) return res.redirect('/condos');

  const rooms = db.prepare(`
    SELECT r.*,
           COUNT(a.id) as appliance_count
    FROM rooms r
    LEFT JOIN appliances a ON a.room_id = r.id
    WHERE r.unit_id = ?
    GROUP BY r.id
    ORDER BY r.name
  `).all(unit.id);

  res.render('unit_detail', { unit, rooms });
});

// ── Rooms ──────────────────────────────────────────────────────────────────
app.get('/units/:unit_id/rooms/new', (req, res) => {
  const unit = db.prepare('SELECT * FROM units WHERE id = ?').get(req.params.unit_id);
  if (!unit) return res.redirect('/units');
  res.render('room_form', { unit, room: null, error: null });
});

app.post('/units/:unit_id/rooms', (req, res) => {
  const { name, type, notes } = req.body;
  const unit = db.prepare('SELECT * FROM units WHERE id = ?').get(req.params.unit_id);
  if (!unit) return res.redirect('/units');
  if (!name) return res.render('room_form', { unit, room: req.body, error: 'err_room_name' });
  db.prepare('INSERT INTO rooms (unit_id, name, type, notes) VALUES (?, ?, ?, ?)').run(unit.id, name, type || 'Normal', notes || null);
  audit(req, 'created', 'room', `${unit.name} › ${name}`, `Room added to unit #${unit.id}`);
  res.redirect(`/units/${unit.id}`);
});

app.get('/rooms/:id/edit', (req, res) => {
  const room = db.prepare('SELECT r.*, u.id as unit_id, u.name as unit_name FROM rooms r JOIN units u ON u.id = r.unit_id WHERE r.id = ?').get(req.params.id);
  if (!room) return res.redirect('/units');
  const unit = db.prepare('SELECT * FROM units WHERE id = ?').get(room.unit_id);
  res.render('room_form', { unit, room, error: null });
});

app.post('/rooms/:id/edit', (req, res) => {
  const { name, type, notes } = req.body;
  const room = db.prepare('SELECT * FROM rooms WHERE id = ?').get(req.params.id);
  if (!room) return res.redirect('/units');
  if (!name) {
    const unit = db.prepare('SELECT * FROM units WHERE id = ?').get(room.unit_id);
    return res.render('room_form', { unit, room: { ...room, ...req.body }, error: 'err_room_name' });
  }
  db.prepare('UPDATE rooms SET name=?, type=?, notes=? WHERE id=?').run(name, type || 'Normal', notes || null, req.params.id);
  audit(req, 'edited', 'room', name, `Room #${req.params.id} updated`);
  res.redirect(`/units/${room.unit_id}`);
});

app.post('/rooms/:id/delete', (req, res) => {
  const room = db.prepare('SELECT * FROM rooms WHERE id = ?').get(req.params.id);
  if (!room) return res.redirect('/units');
  db.prepare('DELETE FROM rooms WHERE id = ?').run(req.params.id);
  audit(req, 'deleted', 'room', room.name, `Room #${req.params.id} and its appliances deleted`);
  res.redirect(`/units/${room.unit_id}`);
});

// ── Room detail ────────────────────────────────────────────────────────────
app.get('/rooms/:id', (req, res) => {
  const room = db.prepare('SELECT r.*, u.id as unit_id, u.name as unit_name FROM rooms r JOIN units u ON u.id = r.unit_id WHERE r.id = ?').get(req.params.id);
  if (!room) return res.redirect('/units');

  const appliances = db.prepare(`
    SELECT a.*,
           MAX(s.service_date) as last_service,
           MAX(s.next_service_date) as next_service,
           COUNT(s.id) as service_count
    FROM appliances a
    LEFT JOIN service_records s ON s.appliance_id = a.id
    WHERE a.room_id = ?
    GROUP BY a.id
    ORDER BY a.type
  `).all(room.id);

  res.render('room_detail', { room, appliances, applianceTypes: getApplianceTypes() });
});

// ── Appliances ─────────────────────────────────────────────────────────────
app.get('/rooms/:room_id/appliances/new', (req, res) => {
  const room = db.prepare('SELECT r.*, u.id as unit_id, u.name as unit_name FROM rooms r JOIN units u ON u.id = r.unit_id WHERE r.id = ?').get(req.params.room_id);
  if (!room) return res.redirect('/units');
  res.render('appliance_form', { room, appliance: null, applianceTypes: getApplianceTypes(), error: null });
});

app.post('/rooms/:room_id/appliances', (req, res) => {
  const { type, brand, model, purchased_date, notes } = req.body;
  const room = db.prepare('SELECT * FROM rooms WHERE id = ?').get(req.params.room_id);
  if (!room) return res.redirect('/units');
  if (!type) return res.render('appliance_form', { room, appliance: req.body, applianceTypes: getApplianceTypes(), error: 'err_appliance_type' });
  db.prepare('INSERT INTO appliances (room_id, type, brand, model, purchased_date, notes) VALUES (?, ?, ?, ?, ?, ?)').run(room.id, type, brand || null, model || null, purchased_date || null, notes || null);
  audit(req, 'created', 'appliance', `${type}${brand ? ' (' + brand + ')' : ''}`, `Added to room #${room.id}`);
  res.redirect(`/rooms/${room.id}`);
});

app.get('/appliances/:id/edit', (req, res) => {
  const appliance = db.prepare('SELECT a.*, r.id as room_id, r.name as room_name, u.id as unit_id, u.name as unit_name FROM appliances a JOIN rooms r ON r.id = a.room_id JOIN units u ON u.id = r.unit_id WHERE a.id = ?').get(req.params.id);
  if (!appliance) return res.redirect('/units');
  const room = db.prepare('SELECT * FROM rooms WHERE id = ?').get(appliance.room_id);
  res.render('appliance_form', { room, appliance, applianceTypes: getApplianceTypes(), error: null });
});

app.post('/appliances/:id/edit', (req, res) => {
  const { type, brand, model, purchased_date, notes } = req.body;
  const appliance = db.prepare('SELECT * FROM appliances WHERE id = ?').get(req.params.id);
  if (!appliance) return res.redirect('/units');
  db.prepare('UPDATE appliances SET type=?, brand=?, model=?, purchased_date=?, notes=? WHERE id=?').run(type, brand || null, model || null, purchased_date || null, notes || null, req.params.id);
  audit(req, 'edited', 'appliance', `${type}${brand ? ' (' + brand + ')' : ''}`, `Appliance #${req.params.id} updated`);
  res.redirect(`/appliances/${appliance.id}`);
});

app.post('/appliances/:id/delete', (req, res) => {
  const appliance = db.prepare('SELECT a.*, r.id as room_id FROM appliances a JOIN rooms r ON r.id = a.room_id WHERE a.id = ?').get(req.params.id);
  if (!appliance) return res.redirect('/units');
  db.prepare('DELETE FROM appliances WHERE id = ?').run(req.params.id);
  audit(req, 'deleted', 'appliance', `${appliance.type}${appliance.brand ? ' (' + appliance.brand + ')' : ''}`, `Appliance #${req.params.id} and its records deleted`);
  res.redirect(`/rooms/${appliance.room_id}`);
});

// ── Appliance detail ───────────────────────────────────────────────────────
app.get('/appliances/:id', (req, res) => {
  const appliance = db.prepare('SELECT a.*, r.id as room_id, r.name as room_name, u.id as unit_id, u.name as unit_name FROM appliances a JOIN rooms r ON r.id = a.room_id JOIN units u ON u.id = r.unit_id WHERE a.id = ?').get(req.params.id);
  if (!appliance) return res.redirect('/units');
  const records = db.prepare('SELECT * FROM service_records WHERE appliance_id = ? ORDER BY service_date DESC').all(appliance.id);
  const attachments = db.prepare('SELECT * FROM attachments WHERE appliance_id = ? ORDER BY kind, id DESC').all(appliance.id);
  res.render('appliance_detail', { appliance, records, attachments });
});

// ── Attachments (receipts / warranty cards) ─────────────────────────────────
app.post('/appliances/:id/attachments', upload.single('file'), (req, res) => {
  const appliance = db.prepare('SELECT * FROM appliances WHERE id = ?').get(req.params.id);
  if (!appliance) return res.redirect('/units');
  if (!req.file) return res.redirect(`/appliances/${appliance.id}`);
  const kind = req.body.kind === 'Warranty Card' ? 'Warranty Card' : 'Receipt';
  db.prepare('INSERT INTO attachments (appliance_id, kind, filename, original_name, mime_type, uploaded_by) VALUES (?, ?, ?, ?, ?, ?)')
    .run(appliance.id, kind, req.file.filename, req.file.originalname, req.file.mimetype, req.session.user.username);
  audit(req, 'created', 'attachment', `${kind} — ${req.file.originalname}`, `Uploaded to appliance #${appliance.id}`);
  res.redirect(`/appliances/${appliance.id}`);
});

app.post('/attachments/:id/delete', (req, res) => {
  const att = db.prepare('SELECT * FROM attachments WHERE id = ?').get(req.params.id);
  if (!att) return res.redirect('/units');
  const filePath = path.join(UPLOAD_DIR, att.filename);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  db.prepare('DELETE FROM attachments WHERE id = ?').run(req.params.id);
  audit(req, 'deleted', 'attachment', `${att.kind} — ${att.original_name}`, `Removed from appliance #${att.appliance_id}`);
  res.redirect(`/appliances/${att.appliance_id}`);
});

// ── Service records ────────────────────────────────────────────────────────
app.get('/appliances/:id/service/new', (req, res) => {
  const appliance = db.prepare('SELECT a.*, r.id as room_id, r.name as room_name, u.id as unit_id, u.name as unit_name FROM appliances a JOIN rooms r ON r.id = a.room_id JOIN units u ON u.id = r.unit_id WHERE a.id = ?').get(req.params.id);
  if (!appliance) return res.redirect('/units');
  res.render('service_form', { appliance, record: null, error: null });
});

app.post('/appliances/:id/service', (req, res) => {
  const { service_date, next_service_date, issue, action_taken, technician, cost, notes } = req.body;
  const appliance = db.prepare('SELECT * FROM appliances WHERE id = ?').get(req.params.id);
  if (!appliance) return res.redirect('/units');
  if (!service_date) return res.render('service_form', { appliance, record: req.body, error: 'err_service_date' });
  db.prepare('INSERT INTO service_records (appliance_id, service_date, next_service_date, issue, action_taken, technician, cost, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(appliance.id, service_date, next_service_date || null, issue || null, action_taken || null, technician || null, cost ? parseFloat(cost) : null, notes || null);
  audit(req, 'created', 'service record', `${appliance.type} on ${service_date}`, issue || action_taken || 'Service logged');
  res.redirect(`/appliances/${appliance.id}`);
});

app.get('/service/:id/edit', (req, res) => {
  const record = db.prepare('SELECT * FROM service_records WHERE id = ?').get(req.params.id);
  if (!record) return res.redirect('/units');
  const appliance = db.prepare('SELECT a.*, r.id as room_id, r.name as room_name, u.id as unit_id, u.name as unit_name FROM appliances a JOIN rooms r ON r.id = a.room_id JOIN units u ON u.id = r.unit_id WHERE a.id = ?').get(record.appliance_id);
  res.render('service_form', { appliance, record, error: null });
});

app.post('/service/:id/edit', (req, res) => {
  const { service_date, next_service_date, issue, action_taken, technician, cost, notes } = req.body;
  const record = db.prepare('SELECT * FROM service_records WHERE id = ?').get(req.params.id);
  if (!record) return res.redirect('/units');
  db.prepare('UPDATE service_records SET service_date=?, next_service_date=?, issue=?, action_taken=?, technician=?, cost=?, notes=? WHERE id=?').run(service_date, next_service_date || null, issue || null, action_taken || null, technician || null, cost ? parseFloat(cost) : null, notes || null, req.params.id);
  audit(req, 'edited', 'service record', `Record on ${service_date}`, `Service record #${req.params.id} updated`);
  res.redirect(`/appliances/${record.appliance_id}`);
});

app.post('/service/:id/delete', (req, res) => {
  const record = db.prepare('SELECT * FROM service_records WHERE id = ?').get(req.params.id);
  if (!record) return res.redirect('/units');
  db.prepare('DELETE FROM service_records WHERE id = ?').run(req.params.id);
  audit(req, 'deleted', 'service record', `Record on ${record.service_date}`, `Service record #${req.params.id} deleted`);
  res.redirect(`/appliances/${record.appliance_id}`);
});

// ── Activity Log ─────────────────────────────────────────────────────────────
app.get('/activity', (req, res) => {
  const search = req.query.q || '';
  const logs = db.prepare(`
    SELECT * FROM audit_log
    WHERE username LIKE ? OR entity_type LIKE ? OR entity_name LIKE ? OR action LIKE ?
    ORDER BY id DESC
    LIMIT 300
  `).all(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
  res.render('activity', { logs, search });
});

// ── Appliance Types (admin only) ─────────────────────────────────────────────
app.get('/appliance-types', requireAdmin, (req, res) => {
  const types = db.prepare(`
    SELECT t.*, (SELECT COUNT(*) FROM appliances a WHERE a.type = t.name) as in_use
    FROM appliance_types t
    ORDER BY t.sort_order, t.name
  `).all();
  res.render('appliance_types', { types, error: null });
});

app.post('/appliance-types', requireAdmin, (req, res) => {
  const { name } = req.body;
  const clean = (name || '').trim();
  if (!clean) return res.redirect('/appliance-types');
  const exists = db.prepare('SELECT id FROM appliance_types WHERE name = ? COLLATE NOCASE').get(clean);
  if (exists) {
    const types = db.prepare(`SELECT t.*, (SELECT COUNT(*) FROM appliances a WHERE a.type = t.name) as in_use FROM appliance_types t ORDER BY t.sort_order, t.name`).all();
    return res.render('appliance_types', { types, error: 'err_type_exists' });
  }
  const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM appliance_types').get().m;
  db.prepare('INSERT INTO appliance_types (name, sort_order) VALUES (?, ?)').run(clean, maxOrder + 1);
  audit(req, 'created', 'appliance type', clean, 'New appliance type added');
  res.redirect('/appliance-types');
});

app.post('/appliance-types/:id/delete', requireAdmin, (req, res) => {
  const type = db.prepare('SELECT * FROM appliance_types WHERE id = ?').get(req.params.id);
  if (type) {
    db.prepare('DELETE FROM appliance_types WHERE id = ?').run(req.params.id);
    audit(req, 'deleted', 'appliance type', type.name, 'Removed from dropdown (existing appliances keep their type)');
  }
  res.redirect('/appliance-types');
});

// ── User Management (admin only) ─────────────────────────────────────────────
app.get('/users', requireAdmin, (req, res) => {
  const users = db.prepare('SELECT id, username, full_name, role, active, created_at FROM users ORDER BY username').all();
  res.render('users', { users, error: null });
});

app.get('/users/new', requireAdmin, (req, res) => {
  res.render('user_form', { editUser: null, error: null });
});

app.post('/users', requireAdmin, (req, res) => {
  const { username, password, full_name, role } = req.body;
  if (!username || !password) return res.render('user_form', { editUser: req.body, error: 'err_user_req' });
  const exists = db.prepare('SELECT id FROM users WHERE username = ?').get(username.trim());
  if (exists) return res.render('user_form', { editUser: req.body, error: 'err_user_exists' });
  const hash = bcrypt.hashSync(password, 10);
  db.prepare('INSERT INTO users (username, password_hash, full_name, role) VALUES (?, ?, ?, ?)').run(username.trim(), hash, full_name || null, role || 'staff');
  audit(req, 'created', 'user', username.trim(), `New ${role || 'staff'} account`);
  res.redirect('/users');
});

app.get('/users/:id/edit', requireAdmin, (req, res) => {
  const editUser = db.prepare('SELECT id, username, full_name, role, active FROM users WHERE id = ?').get(req.params.id);
  if (!editUser) return res.redirect('/users');
  res.render('user_form', { editUser, error: null });
});

app.post('/users/:id/edit', requireAdmin, (req, res) => {
  const { full_name, role, password, active } = req.body;
  const editUser = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!editUser) return res.redirect('/users');
  db.prepare('UPDATE users SET full_name=?, role=?, active=? WHERE id=?').run(full_name || null, role || 'staff', active ? 1 : 0, req.params.id);
  if (password && password.trim()) {
    db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(bcrypt.hashSync(password, 10), req.params.id);
  }
  audit(req, 'edited', 'user', editUser.username, `Account updated${password && password.trim() ? ' (password changed)' : ''}`);
  res.redirect('/users');
});

// Change own password — available to any logged-in user.
app.get('/account/password', (req, res) => {
  res.render('change_password', { error: null, done: false });
});

app.post('/account/password', (req, res) => {
  const { current_password, new_password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.session.user.id);
  if (!user || !bcrypt.compareSync(current_password || '', user.password_hash)) {
    return res.render('change_password', { error: 'err_pwd_wrong', done: false });
  }
  if (!new_password || new_password.length < 4) {
    return res.render('change_password', { error: 'err_pwd_short', done: false });
  }
  db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(bcrypt.hashSync(new_password, 10), user.id);
  audit(req, 'edited', 'user', user.username, 'Changed own password');
  res.render('change_password', { error: null, done: true });
});

// Friendly handling for upload problems (too big / wrong file type).
app.use((err, req, res, next) => {
  if (err) {
    const back = req.get('Referer') || '/units';
    return res.status(400).send(`<p style="font-family:sans-serif;padding:2rem">Upload failed: ${err.message}<br><br><a href="${back}">Go back</a></p>`);
  }
  next();
});

// ── Start ──────────────────────────────────────────────────────────────────
const PORT = 3000;
app.listen(PORT, () => console.log(`Maintenance Tracker running at http://localhost:${PORT}`));
