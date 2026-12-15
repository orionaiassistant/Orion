// Admin console additions: user detail, founders, streaks, moderation, email test, content.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import crypto from 'node:crypto';
const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const sqlite = new DatabaseSync(':memory:'); for (const f of ['0001_init.sql', '0002_memory.sql', '0003_connected_intelligence.sql', '0004_billing.sql', '0005_orion_plus.sql', '0006_streaks.sql', '0007_voice_email_hooks.sql', '0008_streak_shields.sql', '0009_streak_comeback_nudges.sql', '0010_founders.sql', '0011_notifications.sql', '0012_messages.sql', '0016_user_country.sql', '0017_consent.sql', '0018_ui_i18n.sql', '0019_recurring.sql']) sqlite.exec(fs.readFileSync(ROOT + '/migrations/' + f, 'utf8'));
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
await call('GET', '/api/me'); const me = await call('GET', '/api/me'); const uid = me.body.id;
sqlite.prepare(`UPDATE users SET email='pat@example.com',username='patty' WHERE id=?`).run(uid);
sqlite.prepare(`INSERT INTO contributions(id,user_id,tier,amount_cents,status,paid_at) VALUES('c1',?,'pioneer',2500,'paid',?)`).run(uid, new Date().toISOString());
sqlite.prepare(`INSERT INTO streaks(id,owner_id,category,title) VALUES('s1',?,'reading','Read 5 pages')`).run(uid);
sqlite.prepare(`INSERT INTO streak_members(streak_id,user_id,count,best,last_day) VALUES('s1',?,12,12,?)`).run(uid, new Date().toISOString().slice(0,10));
sqlite.prepare(`INSERT INTO streak_days(streak_id,user_id,day) VALUES('s1',?,?)`).run(uid, new Date().toISOString().slice(0,10));
sqlite.prepare(`INSERT INTO admins(id,email,password_hash,role) VALUES('ad1','owner@example.com',?, 'super_admin')`).run(await hashPassword('CorrectHorse42x'));
const adm = async (m, p, b) => { const res = await worker.fetch(new Request('https://orion.test/admin/api' + p, { method: m, headers: { 'Content-Type': 'application/json', 'X-Orion-Admin': '1', cookie: adminCookie }, body: b ? JSON.stringify(b) : undefined }), env, { waitUntil() {} }); const sc = res.headers.get('set-cookie'); if (sc) adminCookie = sc.split(';')[0]; const t = await res.text(); let body; try { body = JSON.parse(t) } catch { body = t } return { status: res.status, body }; };
ok((await adm('GET', '/founders')).status === 401, 'founders needs an admin');
await adm('POST', '/login', { email: 'owner@example.com', password: 'CorrectHorse42x' });
let r = await adm('GET', `/users/${uid}`); ok(r.status === 200 && r.body.founder.cents === 2500 && r.body.streaks[0].count === 12 && /•••/.test(r.body.email), 'user detail: founder total, streaks, masked email');
r = await adm('GET', '/founders'); ok(r.body.people === 1 && r.body.cents === 2500 && r.body.tiers[0].tier === 'pioneer' && r.body.recent[0].username === 'patty' && !/pat@/.test(JSON.stringify(r.body)), 'founders: totals by tier, masked emails');
r = await adm('GET', '/streaks'); ok(r.body.streaks === 1 && r.body.today === 1 && r.body.top[0].count === 12 && r.body.categories[0].category === 'reading', 'streaks: totals, today, leaders, categories');
r = await adm('POST', `/users/${uid}/clear-username`); ok(r.body.ok && sqlite.prepare(`SELECT username,on_board FROM users WHERE id=?`).get(uid).username === null, 'moderation: a username can be cleared from the board');
r = await adm('PUT', '/content/announcement', { value: { text: 'New: streak leagues', on: true } }); r = await adm('GET', '/content'); ok(r.body.announcement.value.text === 'New: streak leagues', 'content: saved and read back');
r = await adm('POST', '/email/test'); ok(r.body.ok && mails.at(-1).to[0] === 'owner@example.com', 'email test: sends to the signed-in admin');
globalThis.fetch = async (url, init) => String(url).startsWith('https://api.resend.com/') ? Response.json({ message: 'The orionaiassistant.com domain is not verified.' }, { status: 403 }) : Response.json({});
r = await adm('POST', '/email/test'); ok(!r.body.ok && /not verified/.test(r.body.detail), 'email test: shows the real reason when sending fails');
// welcome email and branded emails
globalThis.fetch = async (url, init = {}) => { if (String(url).startsWith('https://api.resend.com/')) { mails.push(JSON.parse(init.body)); return Response.json({ id: 'm2' }); } return Response.json({}); };
r = await call('POST', '/api/signin', { email: 'new@example.com', name: 'Jamie Lee', welcome: true });
{ const w = mails.at(-1); ok(r.body.ok && w.subject === 'Welcome to Orion' && /email-logo(-2)?\.png/.test(w.html) && /Confirm my email/.test(w.html) && /\/api\/signin\/verify\?t=/.test(w.html) && /Hi Jamie,/.test(w.html) && w.text.includes('verify?t='), 'welcome email: logo, greeting by name, confirm button, plain-text version');
  ok(sqlite.prepare(`SELECT name FROM users WHERE id=?`).get(uid).name !== null, 'the name is saved'); }
r = await call('POST', '/api/signin', { email: 'new@example.com' }); ok(/Sign in to Orion/.test(mails.at(-1).html) && /email-logo/.test(mails.at(-1).html), 'every email carries the Orion logo and one clear button');
