// Telegram (free) and texts through a person's own Twilio number.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import crypto from 'node:crypto';
const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const sqlite = new DatabaseSync(':memory:'); for (const f of ['0001_init.sql', '0002_memory.sql', '0003_connected_intelligence.sql', '0004_billing.sql', '0005_orion_plus.sql', '0006_streaks.sql', '0007_voice_email_hooks.sql', '0008_streak_shields.sql', '0009_streak_comeback_nudges.sql', '0010_founders.sql', '0011_notifications.sql', '0012_messages.sql', '0016_user_country.sql', '0017_consent.sql', '0018_ui_i18n.sql', '0019_recurring.sql']) sqlite.exec(fs.readFileSync(ROOT + '/migrations/' + f, 'utf8'));
const norm = v => v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v;
const DB = { prepare(sql) { const st = sqlite.prepare(sql); let ps = []; const o = { bind(...p) { ps = p.map(norm); return o; }, async all() { return { results: st.all(...ps) }; }, async first() { return st.get(...ps) ?? null; }, async run() { const r = st.run(...ps); return { meta: { changes: Number(r.changes) } }; } }; return o; } };
globalThis.caches = { default: { match: async () => null, put: async () => {} } };
const sent = []; const realFetch = globalThis.fetch;
const tg = [], tw = []; globalThis.fetch = async (url, init = {}) => { url = String(url);
  if (url.startsWith('https://api.telegram.org/')) { const method = url.split('/').pop(), b = JSON.parse(init.body || '{}'); tg.push({ method, b });
    return new Response(JSON.stringify(method === 'getMe' ? { ok: true, result: { username: 'OrionHelperBot' } } : { ok: true, result: true })); }
  if (url.startsWith('https://api.twilio.com/')) { const b = Object.fromEntries(new URLSearchParams(init.body)); tw.push({ url, b, auth: init.headers.Authorization });
    if (b.To === '+16025550199') return new Response(JSON.stringify({ code: 21608, message: 'The number is unverified. Trial accounts cannot send messages to unverified numbers' }), { status: 400 });
    return new Response(JSON.stringify({ sid: 'SM1' }), { status: 201 }); }
  return new Response('{}'); };
const base = { DB, SESSION_SALT: 's'.repeat(24), APP_URL: 'https://orion.test', ASSETS: { fetch: async () => new Response('') } };
const env = { ENCRYPTION_KEY: 'ab'.repeat(32),  ...base, STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_PRICE_ID: 'price_5', STRIPE_WEBHOOK_SECRET: 'whsec_test' };
const { default: worker } = await import(ROOT + '/src/index.js');
let cookie = ''; const call = async (m, p, b, e = env, headers = {}) => { const res = await worker.fetch(new Request('https://orion.test' + p, { method: m, headers: { 'Content-Type': 'application/json', 'X-Orion': '1', cookie, ...headers }, body: b === undefined ? undefined : typeof b === 'string' ? b : JSON.stringify(b) }), e, { waitUntil() {} }); const sc = res.headers.get('set-cookie'); if (sc?.includes('orion_sid')) cookie = sc.split(';')[0]; const t = await res.text(); try { return { status: res.status, body: JSON.parse(t) }; } catch { return { status: res.status, body: t }; } };
const ok = (c, l) => { console.log((c ? 'PASS ' : 'FAIL ') + l); if (!c) process.exitCode = 1; };
const sign = (payload, secret = 'whsec_test', t = Math.floor(Date.now() / 1000)) => `t=${t},v1=${crypto.createHmac('sha256', secret).update(`${t}.${payload}`).digest('hex')}`;

const T = { ...env, TELEGRAM_BOT_TOKEN: '123:abc' };
let r = await call('GET', '/api/notify/status', undefined, env); ok(r.body.telegram.available === false, 'Telegram is off until the bot token is added');
r = await call('POST', '/api/telegram/link', {}, env); ok(r.status === 503, 'and connecting says so plainly');
r = await call('POST', '/api/telegram/link', {}, T); ok(r.status === 200 && /^https:\/\/t\.me\/OrionHelperBot\?start=[0-9a-f]{32}$/.test(r.body.url) && tg.some(x => x.method === 'setWebhook' && x.b.url === 'https://orion.test/api/telegram/hook'), 'connecting Telegram gives a one-tap link, and the webhook is set up automatically');
const code = r.body.url.split('=')[1], row = sqlite.prepare(`SELECT value FROM site_content WHERE key='tg_bot'`).get();
const secret = tg.find(x => x.method === 'setWebhook').b.secret_token;
r = await call('POST', '/api/telegram/hook', { message: { chat: { id: 555 }, text: '/start ' + code } }, T, { 'X-Telegram-Bot-Api-Secret-Token': 'wrong' }); ok(r.status === 403, 'a fake Telegram message is refused');
r = await call('POST', '/api/telegram/hook', { message: { chat: { id: 555 }, text: '/start ' + code } }, T, { 'X-Telegram-Bot-Api-Secret-Token': secret }); ok(r.status === 200 && sqlite.prepare(`SELECT telegram_chat FROM users LIMIT 1`).get().telegram_chat === '555', 'tapping Start in Telegram connects the account');
r = await call('GET', '/api/content', undefined, T); ok(r.status === 200 && !('tg_bot' in r.body) && !('vapid' in r.body), 'private settings never show in the public content');
r = await call('POST', '/api/notify/me', { text: 'Stretch' }, T); ok(r.body.via === 'telegram' && tg.at(-1).method === 'sendMessage' && tg.at(-1).b.chat_id === '555', 'reminders reach Telegram for free');
r = await call('POST', '/api/telegram/hook', { message: { chat: { id: 555 }, text: '/stop' } }, T, { 'X-Telegram-Bot-Api-Secret-Token': secret }); ok(!sqlite.prepare(`SELECT telegram_chat FROM users LIMIT 1`).get().telegram_chat, '/stop turns it off');
r = await call('PUT', '/api/sms/own', { provider: 'twilio', sid: 'nope', token: 'x'.repeat(32), from: '+16025550100', phone: '6025550134' }); ok(r.status === 400 && /starts with AC/.test(r.body.error), 'a wrong Twilio ID gets a clear fix');
r = await call('PUT', '/api/sms/own', { provider: 'twilio', sid: 'AC' + 'a'.repeat(32), token: 't'.repeat(32), from: '+16025550100', phone: '602 555 0199' }); ok(r.status === 400 && /Verified Caller IDs/.test(r.body.error), 'a Twilio trial explains how to verify your phone');
r = await call('PUT', '/api/sms/own', { provider: 'twilio', sid: 'AC' + 'a'.repeat(32), token: 't'.repeat(32), from: '+16025550100', phone: '602 555 0134' }); ok(r.status === 200 && tw.at(-1).b.To === '+16025550134' && /Your Orion code is \d{6}/.test(tw.at(-1).b.Body), 'a code is texted from your own number');
const c6 = tw.at(-1).b.Body.match(/\d{6}/)[0];
r = await call('POST', '/api/sms/own/verify', { code: '000000' === c6 ? '111111' : '000000' }); ok(r.status === 400, 'a wrong code is refused');
r = await call('POST', '/api/sms/own/verify', { code: c6 }); ok(r.status === 200 && !/t{32}/.test(sqlite.prepare(`SELECT sms_own FROM users LIMIT 1`).get().sms_own), 'the right code turns it on, and the token is stored encrypted');
r = await call('GET', '/api/notify/status'); ok(r.body.sms.own === true && /0134$/.test(r.body.sms.verified), 'status shows your own number is on');
r = await call('POST', '/api/notify/me', { text: 'Take vitamins' }); ok(r.body.via === 'sms' && tw.at(-1).b.From === '+16025550100' && tw.at(-1).b.Body === 'Orion: Take vitamins', 'reminders text you from your own number');
