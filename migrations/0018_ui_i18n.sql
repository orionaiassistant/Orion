-- Shared cache of interface translations (the app's own labels, never user content)
CREATE TABLE IF NOT EXISTS ui_i18n (
  lang TEXT NOT NULL,
  src TEXT NOT NULL,
  out TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (lang, src)
);

-- Delivery log for outgoing email (domain only, never the full address or contents)
CREATE TABLE IF NOT EXISTS mail_log (
  at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  to_domain TEXT,
  subject TEXT,
  ok INTEGER NOT NULL,
  provider TEXT,
  detail TEXT
);
