-- Stripe Checkout for the second Orion ($5/month)
ALTER TABLE subscriptions ADD COLUMN stripe_customer_id TEXT;
ALTER TABLE subscriptions ADD COLUMN current_period_end TEXT;
