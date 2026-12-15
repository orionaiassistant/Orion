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
await as('v', 'GET', '/api/me'); await as('v', 'POST', '/api/auth/signup', { email: 'vo@example.com', name: 'v', password: 'BlueOcean42', birthdate: '1990-05-01', agreeTerms: true });
env.VOICE_PREMIUM_SEC_FREE = '10'; env.VOICE_TOTAL_SEC_FREE = '30'; env.VOICE_BUDGET_USD = '3';
const seen = []; const prevRun = env.AI.run; env.AI.run = async (model, inp) => { seen.push(model); if (/tts|aura|inworld/.test(model)) return { audio: btoa('abc') }; return prevRun(model, inp); };
const say = n => as('v', 'POST', '/api/voice', { text: 'x'.repeat(15 * n) });
let r = await say(8); ok(r.status === 200 && seen.at(-1) === 'google/gemini-3.8-flash-tts', 'voice: premium Gemini voice while under the daily premium seconds');
r = await say(8); ok(r.status === 200 && seen.at(-1) !== 'google/gemini-3.8-flash-tts', 'voice: past premium seconds it switches to the standard voice');
r = await say(8); ok(r.status === 200, 'voice: still speaks under the daily total');
r = await say(8); ok(r.status === 429 && r.body.code === 'voice_daily', 'voice: past the daily total it asks to continue in chat');
r = await as('v', 'GET', '/api/voice/info'); ok(r.body.today && r.body.today.usedSec === 24 && r.body.today.limitSec === 30, 'voice: info reports today\'s usage');
const g = sqlite.prepare(`SELECT cost_micro FROM voice_usage WHERE user_id='_global'`).get(); ok(g && g.cost_micro === 8 * 290, 'voice: premium spend is tracked for the month');
sqlite.prepare(`UPDATE voice_usage SET cost_micro=? WHERE user_id='_global'`).run(3e6);
sqlite.prepare(`DELETE FROM voice_usage WHERE user_id<>'_global'`).run();
r = await say(2); ok(r.status === 200 && seen.at(-1) !== 'google/gemini-3.8-flash-tts', 'voice: monthly budget reached, premium voice is never used');
