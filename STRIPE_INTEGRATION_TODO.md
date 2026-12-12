# Stripe integration: remaining steps

Orion now supports Stripe's **embedded payment form** (`ui_mode: "form"`) for Orion Plus and Founders. The form opens in a window on Orion's own page. If the embedded form can't be used, Orion automatically falls back to the Stripe-hosted Checkout page, so payments keep working either way.

## Values to Replace

All required values already use real settings in this project. There are no placeholders in the code.

**Files containing the Checkout Session calls:**
- [src/billing.js](src/billing.js) (Orion Plus, subscription)
- [src/founders.js](src/founders.js) (Founding Supporter, one-time payment)

| Field | Current Value | What to Set |
|-------|--------------|-------------|
| mode | `subscription` (Plus), `payment` (Founders) | Already correct. |
| return_url | `https://orionaiassistant.com/#second?paid=1&session_id={CHECKOUT_SESSION_ID}` and `.../#founders?thanks=1&session_id={CHECKOUT_SESSION_ID}` | Already set from `APP_URL`. Reused from the old success URLs. |
| line_items | Plus: `STRIPE_PRICE_ID` if set, otherwise a $9.99/month price built in code. Founders: the tier amount ($10 / $25 / $100, or a custom amount) | Already correct. |

## Configured Parameters

These parameters were configured in Checkout Studio and are set for the embedded form.

**Files containing these parameters:**
- [src/billing.js](src/billing.js)
- [src/founders.js](src/founders.js)

| Parameter | Value |
|-----------|-------|
| ui_mode | form |
| billing_address_collection | auto |
| phone_number_collection | { enabled: false } |
| automatic_tax | { enabled: false } |
| payment_method_collection | always (Plus only; it applies to subscriptions) |
| submit_type | auto |
| integration_identifier | custom_embedded_web_0001 |

Embedded calls send the header `Stripe-Version: 2026-03-25.dahlia`. The hosted-page fallback keeps its original parameters.

**Parameters removed from the embedded calls** (they belong to the hosted page): `success_url`, `cancel_url`. Founders' `submit_type: "pay"` becomes `auto` in the embedded call, as configured in Checkout Studio. Kept as-is: `client_reference_id`, `metadata`, `subscription_data[metadata]`, `payment_intent_data[metadata]`, `customer_email`, `allow_promotion_codes` (false), `custom_text`, `line_items`.

## Setup

1. **Add your publishable key** (the only step left):
   Cloudflare dashboard → Workers & Pages → **orion** → Settings → Variables and Secrets → **Add** → type **Secret** → name `STRIPE_PUBLISHABLE_KEY` → value: your live publishable key (starts with `pk_live_`, from https://dashboard.stripe.com/apikeys). Choose **Secret** so it survives every deploy.
   Until it is added, Orion uses the Stripe-hosted page.
2. Already set: `STRIPE_SECRET_KEY` (secret). The webhook is created automatically on the first checkout (`/api/billing/webhook`).
3. Stripe.js loads from `https://js.stripe.com/dahlia/stripe.js` at checkout time (never bundled or self-hosted).

## How it works

1. The person taps **Get Orion Plus** or a Founders tier.
2. Orion's server creates a Checkout Session with `ui_mode: "form"` and returns only `{ client_secret, publishable_key }`.
3. The browser loads Stripe.js, calls `stripe.initCheckoutFormSdk({ clientSecret, appearance })`, mounts the form, and confirms on submit. Card details stay inside Stripe's secure frame.
4. Stripe sends the person to the `return_url`, and the signed `checkout.session.completed` webhook unlocks Plus or records the Founders contribution. Nothing unlocks from the browser alone.

**New files:** `public/ui76.js` (the payment window). **Tests:** `tests/test5.mjs` checks the parameters, the API version, and the fallback.

## Testing

Use test mode keys (`sk_test_…` / `pk_test_…`) with card `4242 4242 4242 4242`, any future date and any CVC. Card `4000 0000 0000 9995` shows a decline. Card `4000 0025 0000 3155` triggers a 3D Secure check.

## Next steps

- Watch payments in Admin → Money and Admin → Founders.
- Turn on Stripe Climate at 1% before switching on the climate pledge (Admin → Site).

## Resources

- https://support.stripe.com
- https://docs.stripe.com/mcp
