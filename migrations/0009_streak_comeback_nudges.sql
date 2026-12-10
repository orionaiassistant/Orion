-- Comeback: if a streak of 7+ days breaks, check in 3 days in a row and the old count comes back.
ALTER TABLE streak_members ADD COLUMN lost_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE streak_members ADD COLUMN comeback INTEGER NOT NULL DEFAULT 0;
-- Nudges between friends on a shared streak: at most one per person, per friend, per day.
CREATE TABLE IF NOT EXISTS streak_nudges (
  streak_id TEXT NOT NULL REFERENCES streaks(id) ON DELETE CASCADE,
  from_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  to_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  PRIMARY KEY (streak_id, from_id, to_id, day)
);
CREATE INDEX IF NOT EXISTS streak_nudges_to ON streak_nudges(to_id, day);
