-- Streak shields (like a streak freeze): earn one every 7 days in a row, hold up to 2.
-- A shield covers one missed day automatically, so the count keeps going.
ALTER TABLE streak_members ADD COLUMN shields INTEGER NOT NULL DEFAULT 0;
-- One row per day you checked in (kind 'done') or a shield covered you (kind 'shield'). Feeds the calendar and the week row.
CREATE TABLE IF NOT EXISTS streak_days (
  streak_id TEXT NOT NULL REFERENCES streaks(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'done' CHECK (kind IN ('done','shield')),
  PRIMARY KEY (streak_id, user_id, day)
);
CREATE INDEX IF NOT EXISTS streak_days_user ON streak_days(user_id, day);
