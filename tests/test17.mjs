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



import { sendStreakEvening } from '../src/streaks.js';
const jar = {};
const as = async (who, m, p, b) => { cookie = jar[who] || ''; const r = await call(m, p, b); jar[who] = cookie; return r; };
await as('s', 'GET', '/api/me'); await as('s', 'POST', '/api/auth/signup', { email: 'st@example.com', name: 's', password: 'BlueOcean42', birthdate: '1990-05-01', agreeTerms: true });
const h = new Date().getUTCHours(); let o = 20 - h; if (o > 14) o -= 24; if (o < -12) o += 24;
const tz = o === 0 ? 'Etc/GMT' : `Etc/GMT${o > 0 ? '-' : '+'}${Math.abs(o)}`;
let r = await as('s', 'POST', '/api/streaks', { category: 'health', title: 'Drink water', kind: 'solo' });
ok(r.status === 200 || r.status === 201, 'streak created ' + r.status);
r = await as('s', 'GET', '/api/streaks?tz=' + encodeURIComponent(tz));
const uid = sqlite.prepare(`SELECT id FROM users WHERE email='st@example.com'`).get().id;
ok(sqlite.prepare(`SELECT json_extract(prefs,'$.tz') tz FROM users WHERE id=?`).get(uid).tz === tz, 'time zone saved from the app');
r = await as('s', 'GET', '/api/streaks?tz=Not/AZone'); ok(sqlite.prepare(`SELECT json_extract(prefs,'$.tz') tz FROM users WHERE id=?`).get(uid).tz === tz, 'bad time zone ignored');
const loc = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).map(x => [x.type, x.value]));
const yd = new Date(Date.UTC(+loc.year, +loc.month - 1, +loc.day) - 864e5).toISOString().slice(0, 10);
sqlite.prepare(`UPDATE streak_members SET count=5,last_day=? WHERE user_id=?`).run(yd, uid);
const pushes = []; const pushTo = async (e, u, msg) => { pushes.push([u, msg]); return true; };
const { limited } = await import('../src/lib.js');
let n = await sendStreakEvening(env, { pushTo, limited });
ok(n === 1 && pushes[0][0] === uid && /5-day streak/.test(pushes[0][1].title), 'evening reminder sent at 8 PM local for a streak at risk');
n = await sendStreakEvening(env, { pushTo, limited }); ok(n === 0, 'only once a day');
