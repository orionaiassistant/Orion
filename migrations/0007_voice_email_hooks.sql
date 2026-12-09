-- Emails Orion sends to you (now or at a set time), your automation webhooks, Voice Lab ratings, and ad attribution.
CREATE TABLE IF NOT EXISTS outbox (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  send_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','sent','failed','cancelled')),
  attempts INTEGER NOT NULL DEFAULT 0,
  error TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS outbox_due ON outbox(status, send_at);
CREATE TABLE IF NOT EXISTS hooks (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  url_enc TEXT NOT NULL,
  host TEXT NOT NULL,
  last_status INTEGER,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS hooks_user ON hooks(user_id);
CREATE TABLE IF NOT EXISTS voice_lab (
  id TEXT PRIMARY KEY,
  provider TEXT NOT NULL, voice TEXT NOT NULL, mode TEXT NOT NULL,
  script TEXT NOT NULL,
  first_byte_ms INTEGER, total_ms INTEGER, bytes INTEGER,
  naturalness INTEGER, clarity INTEGER, expressive INTEGER, pronunciation INTEGER,
  notes TEXT, admin_id TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
ALTER TABLE users ADD COLUMN utm TEXT;
