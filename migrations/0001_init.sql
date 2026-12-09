-- Orion on Cloudflare D1 (SQLite). Ids are text; times are ISO strings (UTC).

-- ---------- people ----------
-- Anyone can use Orion without signing up: the first visit creates a private account tied to the browser.
-- Adding an email later is optional and only needed to use Orion on more devices.
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE COLLATE NOCASE,
  name TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  last_active_at TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended','deleted')),
  deletion_requested_at TEXT,
  prefs TEXT NOT NULL DEFAULT '{}'
);
CREATE TABLE IF NOT EXISTS user_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  last_seen TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS agents (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'Orion',
  is_second INTEGER NOT NULL DEFAULT 0,
  mode TEXT NOT NULL DEFAULT 'independent' CHECK (mode IN ('collaborator','supervisor','independent')),
  status TEXT NOT NULL DEFAULT 'available',
  last_error TEXT,
  memory_items INTEGER NOT NULL DEFAULT 0,
  phone_number TEXT,
  config TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
-- Only paid product: a second independent agent, $5/month.
CREATE TABLE IF NOT EXISTS subscriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  agent_id TEXT,
  stripe_subscription_id TEXT UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('active','past_due','canceled','incomplete')),
  price_cents INTEGER NOT NULL DEFAULT 500 CHECK (price_cents = 500),
  started_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  canceled_at TEXT
);
CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY, subscription_id TEXT, stripe_payment_intent TEXT UNIQUE,
  amount_cents INTEGER NOT NULL, status TEXT NOT NULL CHECK (status IN ('succeeded','failed','refunded','partially_refunded')),
  failure_reason TEXT, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS refunds (
  id TEXT PRIMARY KEY, payment_id TEXT NOT NULL, stripe_refund_id TEXT, amount_cents INTEGER NOT NULL, reason TEXT, admin_id TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS calls (
  id TEXT PRIMARY KEY, agent_id TEXT, user_id TEXT,
  direction TEXT NOT NULL CHECK (direction IN ('inbound','outbound','in_app')), status TEXT NOT NULL,
  seconds INTEGER NOT NULL DEFAULT 0, cost_cents INTEGER NOT NULL DEFAULT 0, provider_call_id TEXT,
  recording_url TEXT, transcript TEXT, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS usage_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT, agent_id TEXT, kind TEXT NOT NULL, model TEXT, provider TEXT,
  tokens_in INTEGER DEFAULT 0, tokens_out INTEGER DEFAULT 0, cost_cents REAL DEFAULT 0, error TEXT, latency_ms INTEGER,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS usage_events_created ON usage_events(created_at);

-- ---------- what Orion keeps for each person ----------
CREATE TABLE IF NOT EXISTS reminders (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  text TEXT NOT NULL, due_at TEXT, done INTEGER NOT NULL DEFAULT 0, source TEXT NOT NULL DEFAULT 'app',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS reminders_user ON reminders(user_id, done, due_at);
CREATE TABLE IF NOT EXISTS goals (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL, unit TEXT NOT NULL DEFAULT '', target REAL NOT NULL CHECK (target > 0), current REAL NOT NULL DEFAULT 0,
  deadline TEXT, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS memories (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  text TEXT NOT NULL, source TEXT NOT NULL DEFAULT 'app', created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- ---------- tools, devices, tasks and missions ----------
-- per-user tool permissions: allow / ask / off. Missing row = the tool's default.
CREATE TABLE IF NOT EXISTS tool_permissions (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, tool TEXT NOT NULL, mode TEXT NOT NULL CHECK (mode IN ('allow','ask','off')),
  PRIMARY KEY (user_id, tool)
);
-- connected services (OAuth tokens are encrypted with ENCRYPTION_KEY before they are stored)
CREATE TABLE IF NOT EXISTS connections (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, provider TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'connected', scopes TEXT, token_enc TEXT, account_label TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (user_id, provider)
);
-- paired browser extensions and desktop companions
CREATE TABLE IF NOT EXISTS devices (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('extension','companion')), label TEXT NOT NULL,
  token_hash TEXT UNIQUE NOT NULL, capabilities TEXT NOT NULL DEFAULT '[]', folders TEXT NOT NULL DEFAULT '[]',
  last_seen TEXT, revoked_at TEXT, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS pairing_codes (
  code_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL, expires_at TEXT NOT NULL, used_at TEXT
);
CREATE TABLE IF NOT EXISTS missions (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, agent_id TEXT,
  objective TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','paused','done','cancelled')),
  plan TEXT NOT NULL DEFAULT '[]', planner TEXT NOT NULL DEFAULT 'template',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')), updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, mission_id TEXT, agent_id TEXT,
  title TEXT NOT NULL, tool TEXT, args TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('todo','queued','awaiting_approval','running','done','failed','cancelled')),
  target TEXT NOT NULL DEFAULT 'cloud' CHECK (target IN ('cloud','extension','companion','manual')),
  attempts INTEGER NOT NULL DEFAULT 0, max_attempts INTEGER NOT NULL DEFAULT 3, run_at TEXT,
  result TEXT, error TEXT, device_id TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')), updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS tasks_due ON tasks(status, target, run_at);
CREATE INDEX IF NOT EXISTS tasks_user ON tasks(user_id, created_at);
-- what happened, in order: the Activity page and audit trail
CREATE TABLE IF NOT EXISTS activity (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL, task_id TEXT, kind TEXT NOT NULL, detail TEXT,
  at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS activity_user ON activity(user_id, at);
-- Claude / ChatGPT connector links (optional)
CREATE TABLE IF NOT EXISTS connect_tokens (
  token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label TEXT NOT NULL DEFAULT 'Connector', scopes TEXT NOT NULL DEFAULT 'read,write',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')), last_used_at TEXT, revoked_at TEXT
);

-- ---------- admin ----------
CREATE TABLE IF NOT EXISTS admins (
  id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL COLLATE NOCASE, password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('super_admin','admin')), extra_perms TEXT NOT NULL DEFAULT '',
  mfa_secret TEXT, mfa_pending TEXT, disabled INTEGER NOT NULL DEFAULT 0, must_change_password INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash TEXT PRIMARY KEY, admin_id TEXT NOT NULL REFERENCES admins(id) ON DELETE CASCADE, mfa_ok INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')), last_seen TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  expires_at TEXT NOT NULL, ip TEXT, user_agent TEXT
);
CREATE TABLE IF NOT EXISTS admin_password_resets (token_hash TEXT PRIMARY KEY, admin_id TEXT NOT NULL, expires_at TEXT NOT NULL, used_at TEXT);
CREATE TABLE IF NOT EXISTS admin_login_history (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT, admin_id TEXT, ok INTEGER NOT NULL, reason TEXT, ip TEXT, user_agent TEXT, at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE TABLE IF NOT EXISTS audit_log (id INTEGER PRIMARY KEY AUTOINCREMENT, admin_id TEXT, action TEXT NOT NULL, target TEXT, detail TEXT, ip TEXT, at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE TABLE IF NOT EXISTS ai_config (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  providers TEXT NOT NULL DEFAULT '[{"id":"anthropic","enabled":true},{"id":"openai","enabled":true}]',
  models TEXT NOT NULL DEFAULT '[]', default_model TEXT, backup_model TEXT,
  routes TEXT NOT NULL DEFAULT '{}',
  limits TEXT NOT NULL DEFAULT '{"perUserDailyMessages":200,"monthlyBudgetUsd":500,"maxCostPerUserUsd":2}',
  voices TEXT NOT NULL DEFAULT '[{"id":"aria"},{"id":"atlas"},{"id":"nova"},{"id":"sage"}]',
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
INSERT OR IGNORE INTO ai_config(id) VALUES (1);

-- ---------- suggestions, support, content, jobs ----------
CREATE TABLE IF NOT EXISTS suggestions (
  id TEXT PRIMARY KEY, ref TEXT UNIQUE NOT NULL, user_id TEXT, email TEXT,
  category TEXT NOT NULL CHECK (category IN ('New Features','AI Intelligence','Voice and Calling','Orb and Visual Design','Memory and Personalization','Integrations','Bug Reports','Other')),
  title TEXT NOT NULL CHECK (length(title) BETWEEN 8 AND 120), body TEXT CHECK (length(body) <= 2000),
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New','Approved','Rejected','Archived','Planned','In Development','Testing','Released')),
  featured INTEGER NOT NULL DEFAULT 0, notified_at TEXT, ip_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')), updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS suggestion_notes (id INTEGER PRIMARY KEY AUTOINCREMENT, suggestion_id TEXT NOT NULL, admin_id TEXT, note TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE TABLE IF NOT EXISTS support_tickets (
  id TEXT PRIMARY KEY, ref TEXT UNIQUE NOT NULL, user_id TEXT, email TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('Bug report','Account problem','Billing question','Something else')),
  subject TEXT NOT NULL, body TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open','Pending','Resolved','Closed')),
  ip_hash TEXT, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')), updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS ticket_notes (id INTEGER PRIMARY KEY AUTOINCREMENT, ticket_id TEXT NOT NULL, admin_id TEXT, note TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE TABLE IF NOT EXISTS site_content (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')), updated_by TEXT);
CREATE TABLE IF NOT EXISTS job_runs (id INTEGER PRIMARY KEY AUTOINCREMENT, job TEXT NOT NULL, ok INTEGER NOT NULL, detail TEXT, started_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')), finished_at TEXT);
CREATE TABLE IF NOT EXISTS rate_hits (k TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS rate_hits_k ON rate_hits(k, at);
