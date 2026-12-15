-- Repeating calendar items: daily, weekdays, weekly or monthly. The next one is created when the current one comes due.
ALTER TABLE reminders ADD COLUMN repeat TEXT;
