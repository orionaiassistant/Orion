-- Orion Plus: $9.99/month unlocks a second, independent Orion. Replaces the earlier $5 plan.
-- SQLite can't change a CHECK constraint in place, so the table is rebuilt with the same data.
CREATE TABLE subscriptions_new (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  agent_id TEXT,
  stripe_subscription_id TEXT UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('active','past_due','canceled','incomplete')),
  price_cents INTEGER NOT NULL DEFAULT 999 CHECK (price_cents IN (500, 999)),
  plan TEXT NOT NULL DEFAULT 'plus',
  started_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  canceled_at TEXT,
  stripe_customer_id TEXT,
  current_period_end TEXT
);
INSERT INTO subscriptions_new(id,user_id,agent_id,stripe_subscription_id,status,price_cents,started_at,canceled_at,stripe_customer_id,current_period_end)
  SELECT id,user_id,agent_id,stripe_subscription_id,status,price_cents,started_at,canceled_at,stripe_customer_id,current_period_end FROM subscriptions;
DROP TABLE subscriptions;
ALTER TABLE subscriptions_new RENAME TO subscriptions;
CREATE INDEX IF NOT EXISTS subscriptions_user ON subscriptions(user_id, status);
-- each Orion keeps its own role and instructions
ALTER TABLE agents ADD COLUMN role TEXT;
ALTER TABLE agents ADD COLUMN instructions TEXT;
