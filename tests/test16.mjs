// Admin console additions: user detail, founders, streaks, moderation, email test, content.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import crypto from 'node:crypto';
const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const sqlite = new DatabaseSync(':memory:'); for (const f of ['0001_init.sql', '0002_memory.sql', '0003_connected_intelligence.sql', '0004_billing.sql', '0005_orion_plus.sql', '0006_streaks.sql', '0007_voice_email_hooks.sql', '0008_streak_shields.sql', '0009_streak_comeback_nudges.sql', '0010_founders.sql', '0011_notifications.sql', '0012_messages.sql', '0013_user_passwords.sql', '0014_projects_cheers.sql', '0015_voice_usage.sql', '0016_user_country.sql', '0017_consent.sql', '0018_ui_i18n.sql', '0019_recurring.sql']) sqlite.exec(fs.readFileSync(ROOT + '/migrations/' + f, 'utf8'));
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

ok((await adm('GET', '/briefing')).status === 401, 'briefing needs an admin');
await adm('POST', '/login', { email: 'owner@example.com', password: 'CorrectHorse42x' });
sqlite.prepare(`UPDATE users SET country='US' WHERE id=?`).run(uid);
let r = await adm('GET', '/briefing'); if (r.status !== 200) console.log('DBG', r.status, JSON.stringify(r.body).slice(0,300));
ok(r.status === 200 && typeof r.body.text === 'string' && r.body.text.length > 10, 'briefing: returns text');
ok(r.body.stats.people.total >= 1 && r.body.stats.countries[0].code === 'US' && r.body.stats.inbox && r.body.stats.today, 'briefing: real stats incl. countries');
ok(!/pat@example/.test(JSON.stringify(r.body)), 'briefing: no emails');
env.AI.run = async (model, inp) => ({ response: 'You have 1 person so far, from the United States.' });
r = await adm('POST', '/assistant', { messages: [{ role: 'user', content: 'How many people do we have?' }] });
ok(r.status === 200 && typeof r.body.reply === 'string', 'admin Orion answers');
r = await adm('POST', '/assistant', { messages: [] }); ok(r.status === 400, 'admin Orion needs a question');
const u2 = await call('GET', '/api/me'); ok(u2.status === 200, 'session still works with the country column');

sqlite.prepare(`UPDATE users SET country='CA' WHERE id<>?`).run(uid);
r = await adm('GET', '/visits?range=all');
ok(r.status === 200 && r.body.countries.some(c => c.code === 'US' && c.name === 'United States'), 'visits map: countries with names');
r = await adm('GET', '/visits?range=1'); ok(r.status === 200 && Array.isArray(r.body.countries), 'visits map: range works');
