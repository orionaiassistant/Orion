// Orion Founding Supporter Program.
// One-time contributions through Stripe Checkout (mode "payment", never a subscription). The tier comes from the
// total a person has contributed: $10+ Supporter, $25+ Pioneer, $100+ Visionary. Custom amounts are welcome.
// Everything a tier unlocks is checked here on the server: badges, feature voting, early access and beta invites.
//
//   GET  /api/founders                 tiers, perks, my status, how many founders so far
//   POST /api/founders/checkout        {tier} or {amount} in dollars: starts Stripe Checkout
//   GET  /api/profile/:username        public profile with earned badges (only for people who chose a username)
//   PUT  /api/profile                  {public}: show or hide my profile
//   GET  /api/features                 ideas that are open for voting, with counts
//   POST /api/features/:ref/vote       toggle my vote (Pioneer and above)
//   GET  /api/labs  PUT /api/labs      early-access features (Pioneer and above)
//   GET  /api/previews                 product previews and beta invitations (Visionary)
// Stripe tells us a payment succeeded through the webhook (billing.js calls founderWebhook). Nothing is granted before that.
import { json, bad, str, id, now, all, first, run, parseJSON, limited } from './lib.js';
import { nameOk } from './streaks.js';
import { ensureWebhook } from './billing.js';

export const TIERS = [
  { id: 'supporter', name: 'Supporter', min: 10, perks: ['An exclusive Founding Supporter badge on your public profile, leaderboards and everywhere your username appears'] },
  { id: 'pioneer', name: 'Pioneer', min: 25, perks: ['Everything in Supporter', 'Vote on upcoming features', 'Early access to selected experimental features'] },
  { id: 'visionary', name: 'Visionary', min: 100, perks: ['Everything in Pioneer', 'Priority beta invitations', 'Exclusive product previews'] }
];
const RANK = { supporter: 1, pioneer: 2, visionary: 3 };
export const tierFor = cents => cents >= 10000 ? 'visionary' : cents >= 2500 ? 'pioneer' : cents >= 1000 ? 'supporter' : null;
export const LABS = [
  { id: 'voice_next', name: 'Next-generation voice', about: 'Try Orion\'s newest voice engine before everyone else.' },
  { id: 'team_live', name: 'Live Team up view', about: 'Watch both Orions work side by side in real time.' },
  { id: 'orb_studio', name: 'Orb studio', about: 'Design your own orb colours and motion.' }
];

export async function founderOf(env, uid) {
  const r = await first(env.DB, `SELECT coalesce(sum(amount_cents),0) total, min(paid_at) since FROM contributions WHERE user_id=? AND status='paid'`, uid);
  const tier = tierFor(r?.total || 0);
  return { tier, total: r?.total || 0, since: tier ? r.since : null, vote: RANK[tier] >= 2, early: RANK[tier] >= 2, beta: RANK[tier] >= 3, previews: RANK[tier] >= 3 };
}
/* badges for a set of users, for leaderboards and community lists: { userId: ['founder_pioneer', ...] } */
export async function badgesFor(env, uids) {
  const ids = [...new Set(uids)].filter(Boolean); if (!ids.length) return {};
  const rows = await all(env.DB, `SELECT user_id,badge FROM user_badges WHERE user_id IN (${ids.map(() => '?').join(',')})`, ...ids);
  const out = {}; for (const r of rows) (out[r.user_id] = out[r.user_id] || []).push(r.badge); return out;
}
async function syncBadges(env, uid) {
  const f = await founderOf(env, uid);
  await run(env.DB, `DELETE FROM user_badges WHERE user_id=? AND badge LIKE 'founder_%'`, uid);
  if (f.tier) await run(env.DB, `INSERT INTO user_badges(user_id,badge,earned_at) VALUES(?,?,?) ON CONFLICT DO NOTHING`, uid, 'founder_' + f.tier, f.since || now());
  return f;
}
const ready = env => !!env.STRIPE_SECRET_KEY;
const stripe = async (env, path, params, version) => {
  const r = await fetch('https://api.stripe.com/v1/' + path, { method: 'POST', signal: AbortSignal.timeout(15000), headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, 'Content-Type': 'application/x-www-form-urlencoded', ...(version ? { 'Stripe-Version': version } : {}) }, body: new URLSearchParams(params) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error?.message || `Stripe error ${r.status}`); return j;
};

/* called by the Stripe webhook (signature already checked) */
export async function founderWebhook(env, ev) {
  const o = ev.data?.object || {};
  if (ev.type === 'checkout.session.completed' && o.mode === 'payment' && o.metadata?.kind === 'founder') {
    if (o.payment_status !== 'paid') return true;
    const uid = o.client_reference_id || o.metadata?.user_id; if (!uid || !(await first(env.DB, `SELECT 1 FROM users WHERE id=?`, uid))) return true;
    const cents = o.amount_total || 0, tier = tierFor(cents) || 'supporter';
    await run(env.DB, `INSERT INTO contributions(id,user_id,tier,amount_cents,currency,stripe_session_id,stripe_payment_intent,status,paid_at) VALUES(?,?,?,?,?,?,?,'paid',?)
      ON CONFLICT(stripe_session_id) DO UPDATE SET status='paid',paid_at=excluded.paid_at`, id('ct_'), uid, tier, Math.max(1000, cents), o.currency || 'usd', o.id, o.payment_intent || null, now());
    const f = await syncBadges(env, uid);
    await run(env.DB, `INSERT INTO activity(user_id,kind,detail) VALUES(?,?,?)`, uid, 'founder', JSON.stringify({ tier: f.tier, amount: (cents / 100).toFixed(2) }));
    return true;
  }
  if (ev.type === 'charge.refunded' && o.payment_intent) {
    const c = await first(env.DB, `SELECT user_id FROM contributions WHERE stripe_payment_intent=?`, o.payment_intent);
    if (c && o.refunded) { await run(env.DB, `UPDATE contributions SET status='refunded' WHERE stripe_payment_intent=?`, o.payment_intent); await syncBadges(env, c.user_id); }
    return !!c;
  }
  return false;
}

export async function founderApi(env, req, p, m, body, u) {
  const uid = u.id, url = new URL(req.url);
  if (p === '/api/founders' && m === 'GET') {
    const f = await founderOf(env, uid), n = await first(env.DB, `SELECT count(DISTINCT user_id) n FROM contributions WHERE status='paid'`);
    const me = await first(env.DB, `SELECT username FROM users WHERE id=?`, uid);
    return json({ available: ready(env), oneTime: true, currency: 'usd', tiers: TIERS, me: { ...f, username: me?.username || null }, founders: n?.n || 0,
      note: 'A one-time contribution to support Orion. It is not a subscription and never renews. It is separate from Orion Plus.' });
  }
  if (p === '/api/founders/checkout' && m === 'POST') {
    if (!ready(env)) bad('Payments are not set up on this Orion server yet, so nothing can be charged.', 503);
    await ensureWebhook(env);
    if (await limited(env, 'founder:' + uid, 10, 3600e3)) bad('Too many tries. Try again in a little while.', 429);
    const t = TIERS.find(x => x.id === body.tier);
    const dollars = t ? t.min : Math.round(Number(body.amount) * 100) / 100;
    if (!(dollars >= 10)) bad('The smallest contribution is $10.');
    if (dollars > 5000) bad('For contributions over $5,000, please contact us.');
    const cents = Math.round(dollars * 100), tier = tierFor(cents), T = TIERS.find(x => x.id === tier);
    const base = env.APP_URL.replace(/\/$/, '');
    const embedded = !!body.embedded && !!env.STRIPE_PUBLISHABLE_KEY;
    const ui = embedded
      // embedded payment form on Orion's own page (Checkout Studio settings)
      ? { ui_mode: 'form', submit_type: 'auto', return_url: `${base}/#founders?thanks=1&session_id={CHECKOUT_SESSION_ID}`, billing_address_collection: 'auto', 'phone_number_collection[enabled]': 'false', 'automatic_tax[enabled]': 'false', integration_identifier: 'custom_embedded_web_0001' }
      : { submit_type: 'pay', success_url: `${base}/#founders?thanks=1`, cancel_url: `${base}/#founders?canceled=1` };
    const s = await stripe(env, 'checkout/sessions', {
      mode: 'payment', ...ui, client_reference_id: uid, 'metadata[user_id]': uid, 'metadata[kind]': 'founder', 'metadata[tier]': tier,
      'payment_intent_data[metadata][kind]': 'founder', 'payment_intent_data[metadata][user_id]': uid,
      'line_items[0][quantity]': '1', 'line_items[0][price_data][currency]': 'usd', 'line_items[0][price_data][unit_amount]': String(cents),
      'line_items[0][price_data][product_data][name]': `Orion Founding ${T.name}`,
      'line_items[0][price_data][product_data][description]': 'One-time contribution. Not a subscription; it never renews.',
      'custom_text[submit][message]': 'One-time contribution. You will not be charged again.',
      ...(u.email ? { customer_email: u.email } : {})
    }, embedded ? '2026-03-25.dahlia' : undefined);
    await run(env.DB, `INSERT INTO contributions(id,user_id,tier,amount_cents,stripe_session_id,status) VALUES(?,?,?,?,?,'pending')`, id('ct_'), uid, tier, cents, s.id);
    return json(embedded ? { client_secret: s.client_secret, publishable_key: env.STRIPE_PUBLISHABLE_KEY, tier, amount: dollars } : { url: s.url, tier, amount: dollars });
  }
  const pm = p.match(/^\/api\/profile\/@?([\w.]{3,20})$/);
  if (pm && m === 'GET') {
    if (!nameOk(pm[1])) bad('Not found', 404);
    const r = await first(env.DB, `SELECT id,username,created_at,profile_public FROM users WHERE lower(username)=lower(?) AND status='active'`, pm[1]);
    if (!r || (!r.profile_public && r.id !== uid)) bad('This profile is private or does not exist.', 404);
    const [b, best, live, f] = await Promise.all([badgesFor(env, [r.id]), first(env.DB, `SELECT max(best) best FROM streak_members WHERE user_id=?`, r.id),
      all(env.DB, `SELECT s.category,sm.count FROM streak_members sm JOIN streaks s ON s.id=sm.streak_id WHERE sm.user_id=? AND sm.status='active' AND sm.count>0 ORDER BY sm.count DESC LIMIT 3`, r.id), founderOf(env, r.id)]);
    return json({ username: r.username, joined: r.created_at.slice(0, 7), badges: b[r.id] || [], founderSince: f.since ? f.since.slice(0, 10) : null, bestStreak: best?.best || 0, streaks: live, you: r.id === uid });
  }
  if (p === '/api/profile' && m === 'PUT') { await run(env.DB, `UPDATE users SET profile_public=? WHERE id=?`, body.public ? 1 : 0, uid); return json({ ok: true, public: !!body.public }); }
  if (p === '/api/features' && m === 'GET') {
    const f = await founderOf(env, uid);
    const rows = await all(env.DB, `SELECT s.id,s.ref,s.title,s.category,s.status,(SELECT count(*) FROM feature_votes v WHERE v.suggestion_id=s.id) votes,(SELECT 1 FROM feature_votes v WHERE v.suggestion_id=s.id AND v.user_id=?) mine
      FROM suggestions s WHERE s.status IN ('Approved','Planned') ORDER BY votes DESC, s.updated_at DESC LIMIT 40`, uid);
    return json({ canVote: f.vote, tier: f.tier, items: rows.map(r => ({ ref: r.ref, title: r.title, category: r.category, status: r.status, votes: r.votes, mine: !!r.mine })) });
  }
  const vm = p.match(/^\/api\/features\/(ORN-[A-Z0-9]{6})\/vote$/);
  if (vm && m === 'POST') {
    const f = await founderOf(env, uid); if (!f.vote) bad('Voting on upcoming features is for Pioneer and Visionary founders.', 403);
    const s = await first(env.DB, `SELECT id FROM suggestions WHERE ref=? AND status IN ('Approved','Planned')`, vm[1]); if (!s) bad('That idea is not open for voting.', 404);
    const had = await first(env.DB, `SELECT 1 FROM feature_votes WHERE suggestion_id=? AND user_id=?`, s.id, uid);
    if (had) await run(env.DB, `DELETE FROM feature_votes WHERE suggestion_id=? AND user_id=?`, s.id, uid); else await run(env.DB, `INSERT INTO feature_votes(suggestion_id,user_id) VALUES(?,?)`, s.id, uid);
    const n = await first(env.DB, `SELECT count(*) n FROM feature_votes WHERE suggestion_id=?`, s.id);
    return json({ voted: !had, votes: n.n });
  }
  if (p === '/api/labs') {
    const f = await founderOf(env, uid), prefs = parseJSON(u.prefs, {}), on = prefs.labs || {};
    if (m === 'GET') return json({ allowed: f.early, tier: f.tier, labs: LABS.map(l => ({ ...l, on: f.early && !!on[l.id] })) });
    if (m === 'PUT') {
      if (!f.early) bad('Early access is for Pioneer and Visionary founders.', 403);
      if (!LABS.some(l => l.id === body.id)) bad('Unknown feature.');
      on[body.id] = !!body.on; prefs.labs = on; await run(env.DB, `UPDATE users SET prefs=? WHERE id=?`, JSON.stringify(prefs), uid);
      return json({ ok: true, id: body.id, on: !!body.on });
    }
  }
  if (p === '/api/previews' && m === 'GET') {
    const f = await founderOf(env, uid); if (!f.previews) bad('Product previews and beta invitations are for Visionary founders.', 403);
    const c = await first(env.DB, `SELECT value FROM site_content WHERE key='founder_previews'`);
    return json({ betaInvited: true, previews: parseJSON(c?.value, []) });
  }
  return null;
}
