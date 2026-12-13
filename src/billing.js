// Orion Plus: $9.99/month through Stripe Checkout unlocks a second, independent Orion. This is Orion's only paid upgrade.
//
//   POST /api/billing/checkout   start a Stripe Checkout session (signed-in or anonymous Orion account)
//   POST /api/billing/portal     open Stripe's customer portal to update the card or cancel
//   GET  /api/billing            the person's plan
//   POST /api/billing/webhook    Stripe tells Orion what happened (signature checked; the only source of truth)
//
// Needs STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET. STRIPE_PRICE_ID is optional: without it, the $9.99/month price is created inline at checkout.
// Access rule (hasPlus): 'active' or 'past_due' (Stripe is retrying a failed card). 'canceled' locks the second Orion; its data stays.
// Without them the endpoints say plainly that payments aren't set up; nothing pretends to charge.
import { json, bad, now, first, run, id, encryptText, decryptText, parseJSON, all, sendMail, limited } from './lib.js';
import { founderWebhook } from './founders.js';

/* Auto-renewal terms (California Bus. & Prof. Code 17600+). Shown next to the pay button, agreed to with a checkbox,
   repeated in the confirmation email and once a year after that. Keep these three in step if the price ever changes. */
export const RENEWAL_TERMS_V = 'plus-2026-12-13';
export const RENEWAL_TERMS = 'Orion Plus costs $9.99 per month (plus any tax) and renews automatically every month until you cancel. You can cancel any time online in Orion (menu, then Orion Plus, then Manage subscription). If you cancel, you keep Plus until the end of the month you already paid for, and you will not be charged again.';
const manageUrl = env => `${(env.APP_URL || 'https://orionaiassistant.com').replace(/\/$/, '')}/#second`;
async function renewalEmail(env, to, first) {
  const subject = first ? 'Your Orion Plus subscription is confirmed' : 'A yearly reminder about your Orion Plus subscription';
  const text = `${first ? 'Thanks for subscribing to Orion Plus.' : 'This is your yearly reminder that your Orion Plus subscription is still active.'}\n\n` +
    `Here are your subscription terms:\n${RENEWAL_TERMS}\n\nTo cancel or manage your subscription, open:\n${manageUrl(env)}\n\n` +
    `Questions? Reply to this email or write to ${env.SUPPORT_EMAIL || 'support@orionaiassistant.com'}.`;
  try { return await sendMail(env, to, subject, text); } catch { return false; }
}

const stripe = async (env, path, params, version) => {
  const r = await fetch('https://api.stripe.com/v1/' + path, { method: 'POST', signal: AbortSignal.timeout(15000), headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, 'Content-Type': 'application/x-www-form-urlencoded', ...(version ? { 'Stripe-Version': version } : {}) }, body: new URLSearchParams(params) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error?.message || `Stripe error ${r.status}`);
  return j;
};
const ready = env => !!env.STRIPE_SECRET_KEY;
const PLUS_LINE = env => env.STRIPE_PRICE_ID ? { 'line_items[0][price]': env.STRIPE_PRICE_ID } : { 'line_items[0][price_data][currency]': 'usd', 'line_items[0][price_data][unit_amount]': '999', 'line_items[0][price_data][recurring][interval]': 'month', 'line_items[0][price_data][product_data][name]': 'Orion Plus: a second Orion' };
const NOT_READY = 'Payments are not set up on this Orion server yet, so nothing can be charged. Your free Orion keeps working.';

export async function billingApi(env, req, p, m, body, u) {
  if (p === '/api/billing' && m === 'GET') {
    const s = await first(env.DB, `SELECT status,started_at,canceled_at,current_period_end FROM subscriptions WHERE user_id=? ORDER BY started_at DESC LIMIT 1`, u.id);
    return json({ available: ready(env), plan: 'Orion Plus', price: 9.99, currency: 'usd', interval: 'month', terms: RENEWAL_TERMS, renews: 'Renews every month until you cancel. Cancel anytime; you keep Plus until the end of the paid month.', subscription: s || null, plus: await hasPlus(env, u.id) });
  }
  if (p === '/api/billing/checkout' && m === 'POST') {
    await ensureWebhook(env);
    if (!ready(env)) bad(NOT_READY, 503);
    if (await hasPlus(env, u.id)) bad('You already have Orion Plus. Manage it from Orion Plus in the menu.', 409);
    if (body.agreeRenewal !== true) bad('Please tick the box to agree to the renewal terms before you pay.');
    const consentAt = now();
    const base = env.APP_URL.replace(/\/$/, '');
    const embedded = !!body.embedded && !!env.STRIPE_PUBLISHABLE_KEY;
    const params = embedded
      // embedded payment form on Orion's own page (Checkout Studio settings)
      ? { ui_mode: 'form', mode: 'subscription', ...PLUS_LINE(env), 'line_items[0][quantity]': '1', client_reference_id: u.id, 'metadata[user_id]': u.id, 'subscription_data[metadata][user_id]': u.id,
          return_url: `${base}/#second?paid=1&session_id={CHECKOUT_SESSION_ID}`, allow_promotion_codes: 'false',
          billing_address_collection: 'auto', 'phone_number_collection[enabled]': 'false', 'automatic_tax[enabled]': 'false', payment_method_collection: 'always', submit_type: 'auto', integration_identifier: 'custom_embedded_web_0001' }
      : { mode: 'subscription', ...PLUS_LINE(env), 'line_items[0][quantity]': '1', client_reference_id: u.id, 'metadata[user_id]': u.id, 'subscription_data[metadata][user_id]': u.id,
          success_url: `${base}/#second?paid=1`, cancel_url: `${base}/#second?canceled=1`, allow_promotion_codes: 'false' };
    if (u.email) params.customer_email = u.email;
    params['metadata[renewal_consent_at]'] = consentAt; params['metadata[renewal_terms]'] = RENEWAL_TERMS_V;
    params['subscription_data[metadata][renewal_consent_at]'] = consentAt; params['subscription_data[metadata][renewal_terms]'] = RENEWAL_TERMS_V;
    if (!embedded) params['custom_text[submit][message]'] = RENEWAL_TERMS;   // Stripe's hosted page shows the terms by the pay button too
    await run(env.DB, `INSERT INTO activity(user_id,kind,detail) VALUES(?,?,?)`, u.id, 'renewal_consent', JSON.stringify({ at: consentAt, terms: RENEWAL_TERMS_V })).catch(() => { });
    const s = await stripe(env, 'checkout/sessions', params, embedded ? '2026-03-25.dahlia' : undefined);
    return json(embedded ? { client_secret: s.client_secret, publishable_key: env.STRIPE_PUBLISHABLE_KEY } : { url: s.url });
  }
  if (p === '/api/billing/portal' && m === 'POST') {
    if (!ready(env)) bad(NOT_READY, 503);
    const s = await first(env.DB, `SELECT stripe_customer_id FROM subscriptions WHERE user_id=? AND stripe_customer_id IS NOT NULL ORDER BY started_at DESC LIMIT 1`, u.id);
    if (!s) bad("There's no subscription to manage yet.", 404);
    const r = await stripe(env, 'billing_portal/sessions', { customer: s.stripe_customer_id, return_url: env.APP_URL.replace(/\/$/, '') + '/#second' });
    return json({ url: r.url });
  }
  return null;
}

/* Stripe tells Orion about payments through a webhook. If STRIPE_WEBHOOK_SECRET isn't set, Orion creates the webhook
   in your Stripe account itself (the first time payments are used) and keeps its signing secret encrypted in the database. */
const EVENTS = ['checkout.session.completed', 'customer.subscription.created', 'customer.subscription.updated', 'customer.subscription.deleted', 'invoice.payment_failed', 'charge.refunded'];
async function whsec(env) {
  if (env.STRIPE_WEBHOOK_SECRET) return env.STRIPE_WEBHOOK_SECRET;
  const r = await first(env.DB, `SELECT value FROM site_content WHERE key='stripe_webhook'`);
  if (!r) return null; try { return await decryptText(env, parseJSON(r.value, {}).secret); } catch { return null; }
}
export async function ensureWebhook(env) {
  if (!env.STRIPE_SECRET_KEY || env.STRIPE_WEBHOOK_SECRET || !env.APP_URL) return;
  if (await first(env.DB, `SELECT 1 FROM site_content WHERE key='stripe_webhook'`)) return;
  const claim = await run(env.DB, `INSERT INTO site_content(key,value) VALUES('stripe_webhook_lock',?) ON CONFLICT(key) DO NOTHING`, now()); if (!claim.meta?.changes) return;
  try {
    const url = env.APP_URL.replace(/\/$/, '') + '/api/billing/webhook', body = new URLSearchParams({ url, description: 'Orion payments (Orion Plus and Founding Supporters)', 'metadata[app]': 'orion' });
    EVENTS.forEach((e, i) => body.append(`enabled_events[${i}]`, e));
    const r = await fetch('https://api.stripe.com/v1/webhook_endpoints', { method: 'POST', signal: AbortSignal.timeout(15000), headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body });
    const j = await r.json().catch(() => ({})); if (!r.ok || !j.secret) throw new Error(j.error?.message || 'Stripe webhook not created');
    await run(env.DB, `INSERT INTO site_content(key,value) VALUES('stripe_webhook',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value`, JSON.stringify({ id: j.id, url, secret: await encryptText(env, j.secret) }));
  } catch (e) { console.error('stripe webhook setup', e.message); await run(env.DB, `DELETE FROM site_content WHERE key='stripe_webhook_lock'`); }
}

// Stripe signature: header "t=TIMESTAMP,v1=HEX"; HMAC-SHA256 over `${t}.${rawBody}` with the webhook secret.
async function verify(env, raw, header) {
  const secret = await whsec(env);
  if (!secret || !header) return false;
  const parts = Object.fromEntries(header.split(',').map(x => x.split('=')).filter(x => x.length === 2).map(([k, v]) => [k, v]));
  const sigs = header.split(',').filter(x => x.startsWith('v1=')).map(x => x.slice(3)), t = Number(parts.t);
  if (!t || Math.abs(Date.now() / 1000 - t) > 300 || !sigs.length) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = [...new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${t}.${raw}`)))].map(b => b.toString(16).padStart(2, '0')).join('');
  return sigs.some(s => s.length === mac.length && [...s].reduce((d, c, i) => d | (c.charCodeAt(0) ^ mac.charCodeAt(i)), 0) === 0);
}
const STATUS = { active: 'active', trialing: 'active', past_due: 'past_due', unpaid: 'past_due', canceled: 'canceled', incomplete: 'incomplete', incomplete_expired: 'canceled', paused: 'canceled' };

export async function billingWebhook(env, req) {
  const raw = await req.text();
  if (!(await verify(env, raw, req.headers.get('stripe-signature')))) return json({ error: 'Bad signature' }, 400);
  const ev = JSON.parse(raw), o = ev.data?.object || {};
  if (await founderWebhook(env, ev)) return json({ ok: true });              // one-time Founding Supporter contributions
  if (ev.type === 'checkout.session.completed' && o.mode === 'subscription') {
    const uid = o.client_reference_id || o.metadata?.user_id; if (!uid || !(await first(env.DB, `SELECT 1 FROM users WHERE id=?`, uid))) return json({ ok: true, ignored: 'unknown user' });
    const existed = await first(env.DB, `SELECT 1 FROM subscriptions WHERE stripe_subscription_id=?`, o.subscription);
    await run(env.DB, `INSERT INTO subscriptions(id,user_id,stripe_subscription_id,stripe_customer_id,status,price_cents,renewal_consent_at,renewal_terms) VALUES(?,?,?,?, 'active',999,?,?)
      ON CONFLICT(stripe_subscription_id) DO UPDATE SET status='active',stripe_customer_id=excluded.stripe_customer_id`, id('sub_'), uid, o.subscription, o.customer, o.metadata?.renewal_consent_at || null, o.metadata?.renewal_terms || null);
    if (!existed) { const to = (await first(env.DB, `SELECT email FROM users WHERE id=?`, uid))?.email || o.customer_details?.email || o.customer_email; if (to) await renewalEmail(env, to, true); }
    await syncAgents(env, uid);
    await run(env.DB, `INSERT INTO activity(user_id,kind,detail) VALUES(?,?,?)`, uid, 'subscribed', JSON.stringify({ plan: 'Orion Plus', price: '$9.99/month' }));
  } else if (ev.type?.startsWith('customer.subscription.')) {
    const st = ev.type === 'customer.subscription.deleted' ? 'canceled' : (STATUS[o.status] || 'incomplete');
    await run(env.DB, `UPDATE subscriptions SET status=?,canceled_at=CASE WHEN ?='canceled' THEN coalesce(canceled_at,?) ELSE NULL END,current_period_end=? WHERE stripe_subscription_id=?`, st, st, now(), o.current_period_end ? new Date(o.current_period_end * 1000).toISOString() : null, o.id);
    const row = await first(env.DB, `SELECT user_id FROM subscriptions WHERE stripe_subscription_id=?`, o.id); if (row) await syncAgents(env, row.user_id);
  } else if (ev.type === 'invoice.paid' || ev.type === 'invoice.payment_failed') {
    const sub = await first(env.DB, `SELECT id FROM subscriptions WHERE stripe_subscription_id=?`, o.subscription);
    if (sub && o.payment_intent) await run(env.DB, `INSERT INTO payments(id,subscription_id,stripe_payment_intent,amount_cents,status,failure_reason) VALUES(?,?,?,?,?,?) ON CONFLICT(stripe_payment_intent) DO UPDATE SET status=excluded.status`,
      id('pay_'), sub.id, o.payment_intent, o.amount_paid || o.amount_due || 999, ev.type === 'invoice.paid' ? 'succeeded' : 'failed', ev.type === 'invoice.paid' ? null : 'Card declined or payment failed');
    if (sub && ev.type === 'invoice.payment_failed') await run(env.DB, `UPDATE subscriptions SET status='past_due' WHERE id=?`, sub.id);
    if (sub && ev.type === 'invoice.paid') await run(env.DB, `UPDATE subscriptions SET status='active' WHERE id=? AND status='past_due'`, sub.id);
  }
  return json({ ok: true });
}

// ---------- entitlements, enforced here on the server ----------
export const hasPlus = async (env, uid) => !!(await first(env.DB, `SELECT 1 FROM subscriptions WHERE user_id=? AND status IN ('active','past_due')`, uid));
// Lock the second Orion when Plus ends; unlock it (with everything as it was) when Plus comes back.
export async function syncAgents(env, uid) {
  const on = await hasPlus(env, uid);
  await run(env.DB, `UPDATE agents SET status=? WHERE user_id=? AND is_second=1 AND status IN ('available','locked')`, on ? 'available' : 'locked', uid);
}

/* Once a year after someone subscribes, remind them of the renewal terms and how to cancel. Runs with the scheduled jobs. */
export async function sendRenewalNotices(env) {
  if (await limited(env, 'job:renewal', 1, 3600e3)) return 0;                     // at most once an hour
  const yearAgo = new Date(Date.now() - 365 * 864e5).toISOString();
  const due = await all(env.DB, `SELECT s.id,u.email FROM subscriptions s JOIN users u ON u.id=s.user_id WHERE s.status='active' AND u.email IS NOT NULL
    AND coalesce(s.renewal_notice_at,s.started_at) <= ? LIMIT 50`, yearAgo);
  let sent = 0;
  for (const r of due) if (await renewalEmail(env, r.email, false)) { await run(env.DB, `UPDATE subscriptions SET renewal_notice_at=? WHERE id=?`, now(), r.id); sent++; }
  return sent;
}
