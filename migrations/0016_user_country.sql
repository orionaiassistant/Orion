-- the visitor's country (two-letter code from Cloudflare), for the admin briefing
ALTER TABLE users ADD COLUMN country TEXT;
CREATE INDEX IF NOT EXISTS users_country ON users(country);
