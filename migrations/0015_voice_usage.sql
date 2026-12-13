-- per-person daily voice seconds, and one '_global' row per month for premium voice spend (micro-dollars)
CREATE TABLE IF NOT EXISTS voice_usage (
  user_id TEXT NOT NULL,
  day TEXT NOT NULL,
  premium_sec INTEGER NOT NULL DEFAULT 0,
  total_sec INTEGER NOT NULL DEFAULT 0,
  cost_micro INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);
