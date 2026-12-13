-- Sign-up consent (Terms + Privacy Policy, minimum age) and auto-renewal consent records.
-- The birth date itself is never stored: only that the age check passed, and when.
ALTER TABLE users ADD COLUMN terms_accepted_at TEXT;
ALTER TABLE users ADD COLUMN terms_version TEXT;
ALTER TABLE users ADD COLUMN age_confirmed_at TEXT;
ALTER TABLE subscriptions ADD COLUMN renewal_consent_at TEXT;
ALTER TABLE subscriptions ADD COLUMN renewal_terms TEXT;
ALTER TABLE subscriptions ADD COLUMN renewal_notice_at TEXT;
