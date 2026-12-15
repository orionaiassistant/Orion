// Shared projects and streak cheers/notes.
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
  AI: { run: async (model, inp) => { if (inp && inp.messages) return { response: JSON.stringify({ tasks: [{ title: 'Pick a date', assignee: 'bee_two' }, { title: 'Book the room', assignee: null }, { title: 'Send invites', assignee: 'ana_one' }, { title: 'Order food', assignee: 'nobody_here' }] }) }; ttsCalls.push({ model, inp }); return new Response(new Uint8Array([9, 9])); } } };
const { default: worker, runJobs } = await import(ROOT + '/src/index.js');
const { hashPassword } = await import(ROOT + '/src/lib.js');
const { hookUrlOk } = await import(ROOT + '/src/mailer.js');
const ok = (c, l) => { console.log((c ? 'PASS ' : 'FAIL ') + l); if (!c) process.exitCode = 1; };
let cookie = '', adminCookie = '';
const call = async (m, p, b) => { const res = await worker.fetch(new Request('https://orion.test' + p, { method: m, headers: { 'Content-Type': 'application/json', 'X-Orion': '1', cookie }, body: b === undefined ? undefined : JSON.stringify(b) }), env, { waitUntil() {} }); const sc = res.headers.get('set-cookie'); if (sc?.includes('orion_sid')) cookie = sc.split(';')[0]; const ct = res.headers.get('content-type') || ''; if (ct.includes('audio')) return { status: res.status, audio: new Uint8Array(await res.arrayBuffer()), headers: res.headers }; const t = await res.text(); try { return { status: res.status, body: JSON.parse(t) }; } catch { return { status: res.status, body: t }; } };


const jar = {};
const as = async (who, m, p, b) => { cookie = jar[who] || ''; const r = await call(m, p, b); jar[who] = cookie; return r; };
await as('d', 'GET', '/api/me'); let r = await as('d', 'POST', '/api/auth/signup', { email: 'del@example.com', name: 'Dee', password: 'BlueOcean42', birthdate: '1990-05-01', agreeTerms: true });
const uid = sqlite.prepare(`SELECT id FROM users WHERE email='del@example.com'`).get().id;
sqlite.prepare(`INSERT INTO memories(id,user_id,text) VALUES('m1',?,'likes tea')`).run(uid);
sqlite.prepare(`INSERT INTO messages(id,user_id,role,content) VALUES('x1',?,'user','hello')`).run(uid);
r = await as('d', 'POST', '/api/account/delete', { confirm: 'nope' }); ok(r.status === 400, 'delete account: needs the confirm phrase');
sqlite.prepare(`INSERT INTO subscriptions(id,user_id,status) VALUES('s1',?,'active')`).run(uid);
r = await as('d', 'POST', '/api/account/delete', { confirm: 'delete my account' }); ok(r.status === 409, 'delete account: asks to cancel Plus first');
sqlite.prepare(`UPDATE subscriptions SET status='canceled' WHERE id='s1'`).run();
r = await as('d', 'POST', '/api/account/delete', { confirm: 'Delete my account' }); ok(r.status === 200, 'delete account: works');
const u = sqlite.prepare(`SELECT status,email,name,password_hash FROM users WHERE id=?`).get(uid);
ok(u.status === 'deleted' && !u.email && !u.name && !u.password_hash, 'delete account: sign-in data removed');
ok(!sqlite.prepare(`SELECT 1 FROM memories WHERE user_id=?`).get(uid) && !sqlite.prepare(`SELECT 1 FROM messages WHERE user_id=?`).get(uid), 'delete account: memories and conversations removed');
ok(!sqlite.prepare(`SELECT 1 FROM user_sessions WHERE user_id=?`).get(uid), 'delete account: signed out everywhere');
ok(!!sqlite.prepare(`SELECT 1 FROM subscriptions WHERE user_id=?`).get(uid), 'delete account: payment record kept');
cookie='';jar.d='';await as('d','GET','/api/me');r = await as('d', 'POST', '/api/auth/signup', { email: 'del@example.com', name: 'Dee again', password: 'BlueOcean42', birthdate: '1990-05-01', agreeTerms: true }); ok(r.status === 201, 'the email can be used again');
