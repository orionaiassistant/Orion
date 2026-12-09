-- Orion's own memory and learning. None of this retrains a model: it is stored knowledge that Orion looks up
-- (retrieval), plans it reuses (workflow learning), and ratings that change which plans it prefers.

-- memories: what Orion knows about the person, per agent, editable and deletable by the person
ALTER TABLE memories ADD COLUMN kind TEXT NOT NULL DEFAULT 'fact';          -- fact | preference | project | correction
ALTER TABLE memories ADD COLUMN agent_id TEXT;                                -- null = shared by all of the person's Orions
ALTER TABLE memories ADD COLUMN project TEXT;
ALTER TABLE memories ADD COLUMN pinned INTEGER NOT NULL DEFAULT 0;
ALTER TABLE memories ADD COLUMN used_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE memories ADD COLUMN updated_at TEXT;
ALTER TABLE memories ADD COLUMN embedded INTEGER NOT NULL DEFAULT 0;          -- 1 = also stored in Vectorize
CREATE INDEX IF NOT EXISTS memories_user ON memories(user_id, agent_id, created_at);

-- conversation history kept in the cloud (only when the person is using Orion online)
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, agent_id TEXT,
  role TEXT NOT NULL CHECK (role IN ('user','assistant','agent')), content TEXT NOT NULL,
  provider TEXT, model TEXT, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS messages_user ON messages(user_id, agent_id, created_at);

-- ratings and corrections from the person
CREATE TABLE IF NOT EXISTS feedback (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, agent_id TEXT,
  target_kind TEXT NOT NULL CHECK (target_kind IN ('reply','task','mission','workflow')), target_id TEXT,
  rating INTEGER NOT NULL CHECK (rating IN (-1,1)), note TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- learned workflows: plans that worked, reused and ranked by results and ratings
CREATE TABLE IF NOT EXISTS workflows (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, agent_id TEXT,
  name TEXT NOT NULL, keywords TEXT NOT NULL, plan TEXT NOT NULL, source_mission_id TEXT,
  uses INTEGER NOT NULL DEFAULT 0, successes INTEGER NOT NULL DEFAULT 1, failures INTEGER NOT NULL DEFAULT 0, rating INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')), updated_at TEXT
);
CREATE INDEX IF NOT EXISTS workflows_user ON workflows(user_id);

-- knowledge library: notes, saved pages and uploaded documents (file bytes live in R2 when it is set up)
CREATE TABLE IF NOT EXISTS knowledge (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, agent_id TEXT,
  title TEXT NOT NULL, body TEXT NOT NULL, source_url TEXT, file_key TEXT, file_type TEXT, file_size INTEGER,
  embedded INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS knowledge_user ON knowledge(user_id, created_at);

-- messages between a person's two Orions (collaborator / supervisor modes)
CREATE TABLE IF NOT EXISTS agent_messages (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  from_agent TEXT NOT NULL, to_agent TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'note', content TEXT NOT NULL, mission_id TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- Orion's own models are the default; external providers are optional
UPDATE ai_config SET providers='[{"id":"workers-ai","enabled":true},{"id":"anthropic","enabled":true},{"id":"openai","enabled":true}]' WHERE id=1;

-- missions remember which learned workflow they came from, so results can be credited back to it
ALTER TABLE missions ADD COLUMN workflow_id TEXT;
