# Maintenance Tracker

Internal web app for tracking appliance maintenance across rental properties.

Hierarchy: **Condo → Unit → Room → Appliance → Service Record**. Each appliance
can store receipts / warranty cards. Bilingual UI (中文 / English) with a toggle.

## Tech

Node.js + Express + SQLite (better-sqlite3) + EJS. Sessions via express-session,
passwords hashed with bcryptjs, file uploads via multer.

## Setup

```bash
npm install
node server.js
```

Then open http://localhost:3000

A default admin account is created on first run — **username `admin`, password
`admin123`**. Change it immediately after logging in (top-right → your name →
change password).

## Configuration

- `SESSION_SECRET` (optional env var) — set this to keep login sessions stable
  across restarts. If unset, a random secret is generated each start (restarting
  logs everyone out).

## Notes

- The SQLite database (`tracker.db`) and uploaded files (`uploads/`) are git-ignored.
- Roles: `admin` (manage users + appliance types) and `staff` (edit data).
- All create/edit/delete actions are recorded in the Activity Log.
