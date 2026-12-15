// Consent: minimum age + Terms at sign-up, existing-account consent, auto-renewal consent and emails.
// (based on test5 harness) Orion Plus ($9.99/month, a second Orion): Stripe Checkout, signed webhooks, portal. Nothing is charged without real Stripe keys.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import crypto from 'node:crypto';
const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const sqlite = new DatabaseSync(':memory:'); for (const f of ['0001_init.sql', '0002_memory.sql', '0003_connected_intelligence.sql', '0004_billing.sql', '0005_orion_plus.sql', '0006_streaks.sql', '0007_voice_email_hooks.sql', '0008_streak_shields.sql', '0009_streak_comeback_nudges.sql', '0010_founders.sql', '0011_notifications.sql', '0012_messages.sql', '0013_user_passwords.sql', '0014_projects_cheers.sql', '0015_voice_usage.sql', '0016_user_country.sql', '0017_consent.sql', '0018_ui_i18n.sql', '0019_recurring.sql']) sqlite.exec(fs.readFileSync(ROOT + '/migrations/' + f, 'utf8'));
const norm = v => v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v;
const DB = { prepare(sql) { const st = sqlite.prepare(sql); let ps = []; const o = { bind(...p) { ps = p.map(norm); return o; }, async all() { return { results: st.all(...ps) }; }, async first() { return st.get(...ps) ?? null; }, async run() { const r = st.run(...ps); return { meta: { changes: Number(r.changes) } }; } }; return o; } };
globalThis.caches = { default: { match: async () => null, put: async () => {} } };
const sent = []; const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init = {}) => { url = String(url); if (url.startsWith('https://api.resend.com/')) { mails.push(JSON.parse(init.body)); return Response.json({ id: 'em' }); } if (url.startsWith('https://api.stripe.com/')) { sent.push({ url, body: String(init.body) }); if (url.includes('checkout/sessions')) return Response.json({ id: 'cs_1', url: 'https://checkout.stripe.com/c/pay/cs_1' }); if (url.includes('billing_portal')) return Response.json({ url: 'https://billing.stripe.com/p/session/1' }); } return realFetch(url, init); };
const base = { DB, SESSION_SALT: 's'.repeat(24), APP_URL: 'https://orion.test', ASSETS: { fetch: async () => new Response('') } };
const mails = []; const env = { ...base, RESEND_API_KEY: 're_test', STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_PRICE_ID: 'price_5', STRIPE_WEBHOOK_SECRET: 'whsec_test' };
const { default: worker } = await import(ROOT + '/src/index.js');
let cookie = ''; const call = async (m, p, b, e = env, headers = {}) => { const res = await worker.fetch(new Request('https://orion.test' + p, { method: m, headers: { 'Content-Type': 'application/json', 'X-Orion': '1', cookie, ...headers }, body: b === undefined ? undefined : typeof b === 'string' ? b : JSON.stringify(b) }), e, { waitUntil() {} }); const sc = res.headers.get('set-cookie'); if (sc?.includes('orion_sid')) cookie = sc.split(';')[0]; const t = await res.text(); try { return { status: res.status, body: JSON.parse(t) }; } catch { return { status: res.status, body: t }; } };
const ok = (c, l) => { console.log((c ? 'PASS ' : 'FAIL ') + l); if (!c) process.exitCode = 1; };
const sign = (payload, secret = 'whsec_test', t = Math.floor(Date.now() / 1000)) => `t=${t},v1=${crypto.createHmac('sha256', secret).update(`${t}.${payload}`).digest('hex')}`;


const fresh = async () => { cookie = ''; await call('GET', '/api/me'); };
const su = (b) => call('POST', '/api/auth/signup', { email: 'kid' + Math.random().toString(36).slice(2, 7) + '@example.com', name: 'K', password: 'BlueOcean42', ...b });
const ymd = (yearsAgo, dayShift = 0) => { const d = new Date(); d.setUTCFullYear(d.getUTCFullYear() - yearsAgo); d.setUTCDate(d.getUTCDate() + dayShift); return d.toISOString().slice(0, 10); };

await fresh(); let r = await su({ agreeTerms: true });
ok(r.status === 400 && /date of birth/.test(r.body.error), 'sign-up: birth date required');
r = await su({ birthdate: ymd(20) }); ok(r.status === 400 && /Terms/.test(r.body.error), 'sign-up: must agree to Terms and Privacy Policy');
r = await su({ birthdate: '2030-01-01', agreeTerms: true }); ok(r.status === 400, 'sign-up: future birth date refused');
r = await su({ birthdate: '2010-02-31', agreeTerms: true }); ok(r.status === 400, 'sign-up: impossible date refused');
await fresh(); r = await su({ birthdate: ymd(13, 1), agreeTerms: true }); ok(r.status === 403, 'sign-up: one day short of 13 is refused');
ok(!sqlite.prepare(`SELECT 1 FROM users WHERE email LIKE 'kid%'`).get(), 'refused sign-up saves no account');
r = await su({ birthdate: ymd(30), agreeTerms: true }); ok(r.status === 403, 'after an under-age try, the same browser cannot retry with another date');
await fresh(); r = await su({ birthdate: ymd(13), agreeTerms: true }); ok(r.status === 201, 'sign-up: exactly 13 today is allowed');
const row = sqlite.prepare(`SELECT terms_accepted_at,terms_version,age_confirmed_at FROM users WHERE email=?`).get(r.body.email);
ok(row.terms_accepted_at && row.terms_version === '2026-12-13' && row.age_confirmed_at, 'consent and age check recorded (birth date not stored)');
ok(!Object.keys(sqlite.prepare(`SELECT * FROM users LIMIT 1`).get()).some(k => /birth/.test(k)), 'no birth date column exists');
ok((await call('GET', '/api/me')).body.needsConsent === false, 'new account does not need to consent again');

// an older account made before the age check
await fresh(); r = await su({ birthdate: ymd(25), agreeTerms: true }); const oldEmail = r.body.email;
sqlite.prepare(`UPDATE users SET terms_version=NULL,age_confirmed_at=NULL,terms_accepted_at=NULL WHERE email=?`).run(oldEmail);
ok((await call('GET', '/api/me')).body.needsConsent === true, 'older account is asked to confirm age and Terms');
r = await call('POST', '/api/account/consent', { birthdate: ymd(25) }); ok(r.status === 400, 'consent needs the Terms box');
r = await call('POST', '/api/account/consent', { birthdate: ymd(25), agreeTerms: true }); ok(r.status === 200 && (await call('GET', '/api/me')).body.needsConsent === false, 'older account confirms and continues');
await fresh(); r = await su({ birthdate: ymd(25), agreeTerms: true }); const kidEmail = r.body.email; const kidId = sqlite.prepare(`SELECT id FROM users WHERE email=?`).get(kidEmail).id;
sqlite.prepare(`UPDATE users SET age_confirmed_at=NULL,terms_version=NULL WHERE id=?`).run(kidId);
sqlite.prepare(`INSERT INTO memories(id,user_id,text) VALUES('mk',?,'secret')`).run(kidId);
r = await call('POST', '/api/account/consent', { birthdate: ymd(10), agreeTerms: true });
ok(r.status === 403 && r.body.underage, 'older account under 13: refused');
const kid = sqlite.prepare(`SELECT status,email FROM users WHERE id=?`).get(kidId);
ok(kid.status === 'deleted' && !kid.email && !sqlite.prepare(`SELECT 1 FROM memories WHERE user_id=?`).get(kidId), "under-13 account's data is erased");

// auto-renewal
await fresh(); r = await su({ birthdate: ymd(30), agreeTerms: true }); const buyer = sqlite.prepare(`SELECT id,email FROM users WHERE email=?`).get(r.body.email);
r = await call('POST', '/api/billing/checkout', {}); ok(r.status === 400 && /renewal terms/.test(r.body.error), 'checkout refused until the renewal box is ticked');
sent.length = 0; r = await call('POST', '/api/billing/checkout', { agreeRenewal: true });
const q = new URLSearchParams(sent.find(x => x.url.includes('checkout/sessions')).body);
ok(r.body.url && q.get('metadata[renewal_terms]') === 'plus-2026-12-13' && q.get('metadata[renewal_consent_at]') && /renews automatically/.test(q.get('custom_text[submit][message]')), 'consent time and terms go to Stripe; hosted page shows the terms by the pay button');
ok((await call('GET', '/api/billing')).body.terms.includes('$9.99'), 'renewal terms available to the app');
mails.length = 0;
const evt = JSON.stringify({ type: 'checkout.session.completed', data: { object: { mode: 'subscription', client_reference_id: buyer.id, subscription: 'sub_c1', customer: 'cus_c1', metadata: { renewal_consent_at: '2026-12-13T10:00:00Z', renewal_terms: 'plus-2026-12-13' } } } });
await call('POST', '/api/billing/webhook', evt, env, { 'stripe-signature': sign(evt) });
const sb = sqlite.prepare(`SELECT renewal_consent_at,renewal_terms FROM subscriptions WHERE stripe_subscription_id='sub_c1'`).get();
ok(sb.renewal_consent_at === '2026-12-13T10:00:00Z' && sb.renewal_terms === 'plus-2026-12-13', 'consent stored with the subscription');
ok(mails.length === 1 && mails[0].to[0] === buyer.email && /confirmed/.test(mails[0].subject) && /renews automatically/.test(mails[0].text) && /cancel/i.test(mails[0].text), 'confirmation email with terms and how to cancel');
await call('POST', '/api/billing/webhook', evt, env, { 'stripe-signature': sign(evt) }); ok(mails.length === 1, 'no duplicate confirmation on a repeated webhook');
const { sendRenewalNotices } = await import(ROOT + '/src/billing.js');
mails.length = 0; await sendRenewalNotices(env); ok(mails.length === 0, 'no yearly reminder before a year has passed');
sqlite.prepare(`UPDATE subscriptions SET started_at=? WHERE stripe_subscription_id='sub_c1'`).run(new Date(Date.now() - 366 * 864e5).toISOString());
sqlite.prepare(`DELETE FROM rate_hits WHERE k='job:renewal'`).run();
await sendRenewalNotices(env); ok(mails.length === 1 && /yearly reminder/.test(mails[0].subject), 'yearly reminder sent after a year');
sqlite.prepare(`DELETE FROM rate_hits WHERE k='job:renewal'`).run();
await sendRenewalNotices(env); ok(mails.length === 1, 'and only once that year');
