-- Streaks: daily check-ins in 8 categories, shared streaks with friends, and an opt-in leaderboard by username.
ALTER TABLE users ADD COLUMN username TEXT;
ALTER TABLE users ADD COLUMN on_board INTEGER NOT NULL DEFAULT 1;
CREATE UNIQUE INDEX IF NOT EXISTS users_username ON users(lower(username)) WHERE username IS NOT NULL;
CREATE TABLE IF NOT EXISTS streaks (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('fitness','reading','learning','mindful','health','money','creative','gratitude')),
  title TEXT NOT NULL,
  kind TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS streak_members (
  streak_id TEXT NOT NULL REFERENCES streaks(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('invited','active','left')),
  count INTEGER NOT NULL DEFAULT 0,
  best INTEGER NOT NULL DEFAULT 0,
  last_day TEXT,
  invited_by TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (streak_id, user_id)
);
CREATE INDEX IF NOT EXISTS streak_members_user ON streak_members(user_id, status);
CREATE INDEX IF NOT EXISTS streaks_kind ON streaks(category, kind);
CREATE INDEX IF NOT EXISTS streak_members_board ON streak_members(status, last_day, count);
