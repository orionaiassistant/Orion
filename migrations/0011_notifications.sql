-- Free phone and computer notifications (Web Push), optional texts, and reminders that reach you when they're due.
CREATE TABLE IF NOT EXISTS push_subs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL UNIQUE,
  device TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS push_subs_user ON push_subs(user_id);
-- What a notification says. Pushes carry no content: the phone fetches it from here, signed in, so nothing private travels through the push service.
CREATE TABLE IF NOT EXISTS notif_inbox (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL, body TEXT NOT NULL, url TEXT,
  delivered INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS notif_inbox_user ON notif_inbox(user_id, delivered);
-- Texts (only when a text provider is set up): a verified number, with a one-time code.
ALTER TABLE users ADD COLUMN phone_verified TEXT;
ALTER TABLE users ADD COLUMN phone_code TEXT;
ALTER TABLE users ADD COLUMN phone_code_exp TEXT;
-- Reminders: remember which ones already reached the person.
ALTER TABLE reminders ADD COLUMN notified INTEGER NOT NULL DEFAULT 0;
