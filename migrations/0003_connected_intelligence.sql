-- Connected Intelligence: a person's own, optional API keys for outside AI providers.
-- key_enc is AES-GCM ciphertext (ENCRYPTION_KEY secret); the plain key is never stored or returned.
CREATE TABLE IF NOT EXISTS provider_keys (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK (provider IN ('anthropic','openai','gemini')),
  key_enc TEXT NOT NULL, key_hint TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('connected','failed')),
  model TEXT, verified_at TEXT, last_error TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')), updated_at TEXT,
  PRIMARY KEY (user_id, provider)
);
