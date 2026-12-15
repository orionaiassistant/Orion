// Accounts: email + password sign-up and login, secure reset links.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import crypto from 'node:crypto';
const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const sqlite = new DatabaseSync(':memory:'); for (const f of ['0001_init.sql', '0002_memory.sql', '0003_connected_intelligence.sql', '0004_billing.sql', '0005_orion_plus.sql', '0006_streaks.sql', '0007_voice_email_hooks.sql', '0008_streak_shields.sql', '0009_streak_comeback_nudges.sql', '0010_founders.sql', '0011_notifications.sql', '0012_messages.sql', '0013_user_passwords.sql', '0016_user_country.sql', '0017_consent.sql', '0018_ui_i18n.sql', '0019_recurring.sql']) sqlite.exec(fs.readFileSync(ROOT + '/migrations/' + f, 'utf8'));
const norm = v => v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v;
const DB = { prepare(sql) { const st = sqlite.prepare(sql); let ps = []; const o = { bind(...p) { ps = p.map(norm); return o; }, async all() { return { results: st.all(...ps) }; }, async first() { return st.get(...ps) ?? null; }, async run() { const r = st.run(...ps); return { meta: { changes: Number(r.changes) } }; } }; return o; } };
globalThis.caches = { default: { match: async () => null, put: async () => {} } };
const mails = [], hooksHit = [], eleven = [];
globalThis.fetch = async (url, init = {}) => { url = String(url);
  if (url.startsWith('https://api.resend.com/')) { mails.push(JSON.parse(init.body)); return Response.json({ id: 'm1' }); }
  if (url.startsWith('https://hooks.zapier.com/')) { hooksHit.push(JSON.parse(init.body)); return new Response('ok'); }
  if (url.startsWith('https://api.elevenlabs.io/')) { eleven.push({ url, body: JSON.parse(init.body) }); return new Response(new Uint8Array([1, 2, 3]), { headers: { 'Content-Type': 'audio/mpeg' } }); }
  throw new Error('unexpected fetch ' + url); };
const ttsCalls = [];
const env = { DB, SESSION_SALT: 's'.repeat(24), APP_URL: 'https://orion.test', ASSETS: { fetch: async () => new Response('') }, ENCRYPTION_KEY: 'ab'.repeat(32), RESEND_API_KEY: 're_test',
  AI: { run: async (model, inp) => { ttsCalls.push({ model, inp }); return new Response(new Uint8Array([9, 9])); } } };
const { default: worker, runJobs } = await import(ROOT + '/src/index.js');
const { hashPassword } = await import(ROOT + '/src/lib.js');
const { hookUrlOk } = await import(ROOT + '/src/mailer.js');
const ok = (c, l) => { console.log((c ? 'PASS ' : 'FAIL ') + l); if (!c) process.exitCode = 1; };
let cookie = '', adminCookie = '';
const call = async (m, p, b) => { const res = await worker.fetch(new Request('https://orion.test' + p, { method: m, headers: { 'Content-Type': 'application/json', 'X-Orion': '1', cookie }, body: b === undefined ? undefined : JSON.stringify(b) }), env, { waitUntil() {} }); const sc = res.headers.get('set-cookie'); if (sc?.includes('orion_sid')) cookie = sc.split(';')[0]; const ct = res.headers.get('content-type') || ''; if (ct.includes('audio')) return { status: res.status, audio: new Uint8Array(await res.arrayBuffer()), headers: res.headers }; const t = await res.text(); try { return { status: res.status, body: JSON.parse(t) }; } catch { return { status: res.status, body: t }; } };

const ctxw = { waitUntil(p) { return p } };
await call("GET","/api/me");
let s = await call('POST', '/api/auth/signup', { email: 'sam@example.com', name: 'Sam Park', password: 'short', birthdate: '1990-05-01', agreeTerms: true }); ok(s.status === 400 && /8 characters/.test(s.body.error), 'sign-up: weak password is refused with a clear reason');
s = await call('POST', '/api/auth/signup', { email: 'sam@example.com', name: 'Sam Park', password: 'BlueOcean42', birthdate: '1990-05-01', agreeTerms: true }); await new Promise(r => setTimeout(r, 20));
const urow = sqlite.prepare(`SELECT id,email,name,password_hash FROM users WHERE email='sam@example.com'`).get();
ok(s.status === 201 && urow && /^pbkdf2\$/.test(urow.password_hash) && urow.name === 'Sam Park', 'sign-up: account saved with a hashed password (never plain text)');
ok(mails.some(x => x.subject === 'Welcome to Orion' && /api\/auth\/verify\?t=/.test(x.html)), 'sign-up: welcome email with a confirm link');
s = await call('POST', '/api/auth/signup', { email: 'SAM@example.com', password: 'BlueOcean42', birthdate: '1990-05-01', agreeTerms: true }); ok(s.status === 409, 'sign-up: the same email twice is refused');
cookie = ''; await call('GET', '/api/me');
s = await call('POST', '/api/auth/login', { email: 'sam@example.com', password: 'WrongPass99' }); ok(s.status === 401 && /don't match/.test(s.body.error), 'login: wrong password is refused');
s = await call('POST', '/api/auth/login', { email: 'Sam@Example.com', password: 'BlueOcean42' }); ok(s.status === 200, 'login: right password works (email is not case sensitive)');
let me2 = await call('GET', '/api/me'); ok(me2.body.id === urow.id && me2.body.signedIn, 'login: you are now in your own account');
for (let i = 0; i < 9; i++) await call('POST', '/api/auth/login', { email: 'sam@example.com', password: 'nope' + i });
s = await call('POST', '/api/auth/login', { email: 'sam@example.com', password: 'BlueOcean42' }); ok(s.status === 429, 'login: too many wrong tries are slowed down');
s = await call('POST', '/api/auth/forgot', { email: 'nobody@example.com' }); ok(s.status === 200 && /If that email/.test(s.body.message), "forgot: same answer whether or not the email exists (doesn't reveal accounts)");
const before = mails.length; s = await call('POST', '/api/auth/forgot', { email: 'sam@example.com' }); await new Promise(r => setTimeout(r, 20));
const rm = mails.slice(before).find(x => x.subject === 'Reset your Orion password'); const tok = rm && (rm.text.match(/#reset\/([\w-]+)/) || [])[1];
ok(rm && tok && /email-logo/.test(rm.html), 'forgot: a branded reset email with a one-time link');
s = await call('POST', '/api/auth/reset', { token: tok, password: 'NewHarbor77' }); ok(s.status === 200, 'reset: a new password is set');
s = await call('POST', '/api/auth/reset', { token: tok, password: 'Another55x' }); ok(s.status === 400 && /expired|used/.test(s.body.error), 'reset: the link only works once');
ok(sqlite.prepare(`SELECT count(*) n FROM user_sessions WHERE user_id=?`).get(urow.id).n === 1, 'reset: old sessions are signed out, only the new one stays');
sqlite.prepare(`DELETE FROM rate_hits WHERE k LIKE 'login%'`).run(); cookie = ''; await call('GET', '/api/me'); s = await call('POST', '/api/auth/login', { email: 'sam@example.com', password: 'NewHarbor77' }); ok(s.status === 200, 'login works with the new password');
s = await call('POST', '/api/auth/logout'); me2 = await call('GET', '/api/me'); ok(me2.body.id !== urow.id, 'logout: signed out');
