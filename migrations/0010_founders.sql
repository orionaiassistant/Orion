-- Orion Founding Supporter Program: one-time contributions (never a subscription) that unlock badges and perks.
CREATE TABLE IF NOT EXISTS contributions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tier TEXT NOT NULL CHECK (tier IN ('supporter','pioneer','visionary')),
  amount_cents INTEGER NOT NULL CHECK (amount_cents >= 1000),
  currency TEXT NOT NULL DEFAULT 'usd',
  stripe_session_id TEXT UNIQUE,
  stripe_payment_intent TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','refunded')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  paid_at TEXT
);
CREATE INDEX IF NOT EXISTS contributions_user ON contributions(user_id, status);
-- Badges a person has earned. Founder badges come from paid contributions; other badges can be added later.
CREATE TABLE IF NOT EXISTS user_badges (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge TEXT NOT NULL,
  earned_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (user_id, badge)
);
-- Feature voting (Pioneer and above).
CREATE TABLE IF NOT EXISTS feature_votes (
  suggestion_id TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (suggestion_id, user_id)
);
-- A public profile is shown only for people who chose a username; this lets them hide it.
ALTER TABLE users ADD COLUMN profile_public INTEGER NOT NULL DEFAULT 1;
