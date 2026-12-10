-- Messages people set up themselves: Telegram (free) and texts through their own Twilio or Telnyx number.
ALTER TABLE users ADD COLUMN telegram_chat TEXT;
ALTER TABLE users ADD COLUMN sms_own TEXT;
ALTER TABLE users ADD COLUMN sms_own_pending TEXT;
CREATE TABLE IF NOT EXISTS tg_links (
  code TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL
);
-- The number someone is verifying (the existing text sign-up needs this on users too).
ALTER TABLE users ADD COLUMN phone_number TEXT;
