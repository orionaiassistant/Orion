// Shared projects and streak cheers/notes.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import crypto from 'node:crypto';
const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const sqlite = new DatabaseSync(':memory:'); for (const f of ['0001_init.sql', '0002_memory.sql', '0003_connected_intelligence.sql', '0004_billing.sql', '0005_orion_plus.sql', '0006_streaks.sql', '0007_voice_email_hooks.sql', '0008_streak_shields.sql', '0009_streak_comeback_nudges.sql', '0010_founders.sql', '0011_notifications.sql', '0012_messages.sql', '0013_user_passwords.sql', '0014_projects_cheers.sql', '0016_user_country.sql', '0017_consent.sql', '0018_ui_i18n.sql', '0019_recurring.sql']) sqlite.exec(fs.readFileSync(ROOT + '/migrations/' + f, 'utf8'));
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
for (const [w, e] of [['a', 'ana@example.com'], ['b', 'bee@example.com'], ['c', 'cy@example.com']]) { await as(w, 'GET', '/api/me'); await as(w, 'POST', '/api/auth/signup', { email: e, name: w, password: 'BlueOcean42', birthdate: '1990-05-01', agreeTerms: true }); }
await as('a', 'PUT', '/api/streaks/profile', { username: 'ana_one' }); await as('b', 'PUT', '/api/streaks/profile', { username: 'bee_two' });
// projects
let r = await as('a', 'POST', '/api/projects', { title: 'Team dinner', goal: 'Plan a dinner for 8 friends next Friday', invite: ['bee_two', 'ghost_user'] });
ok(r.status === 201 && r.body.invited.includes('bee_two') && r.body.missing.includes('ghost_user'), 'projects: create and invite a friend by username (unknown names reported)');
const pid = r.body.project.id;
r = await as('c', 'GET', '/api/projects/' + pid); ok(r.status === 404, 'projects: people not on the project cannot see it');
r = await as('b', 'GET', '/api/projects'); ok(r.body.invites.length === 1 && r.body.invites[0].from === 'ana_one', 'projects: the friend sees the invite and who sent it');
r = await as('b', 'POST', `/api/projects/${pid}/tasks`, { title: 'x' }); ok(r.status === 409, 'projects: must accept before working on it');
r = await as('b', 'POST', `/api/projects/${pid}/respond`, { accept: true }); ok(r.status === 200, 'projects: accept the invite');
r = await as('a', 'POST', `/api/projects/${pid}/plan`); const tasks = r.body.project?.tasks || [];
ok(r.status === 200 && tasks.length === 4 && tasks.find(t => t.title === 'Pick a date').assignee === 'bee_two' && tasks.find(t => t.title === 'Order food').assignee === null, 'projects: Orion plans tasks and only assigns people on the project');
const t1 = tasks.find(t => t.title === 'Pick a date');
r = await as('b', 'PATCH', `/api/projects/${pid}/tasks/${t1.id}`, { done: true }); ok(r.body.project.tasks.find(t => t.id === t1.id).done && r.body.project.events.some(e => /finished "Pick a date"/.test(e.text)), 'projects: a member ticks a task and the team sees it in the activity');
r = await as('b', 'POST', `/api/projects/${pid}/note`, { text: 'Friday at 7 works for everyone' }); ok(r.body.project.events[0].text === 'Friday at 7 works for everyone', 'projects: post an update to the team');
r = await as('b', 'POST', `/api/projects/${pid}/status`, { status: 'completed' }); ok(r.status === 403, 'projects: only the owner can complete or end it');
r = await as('a', 'POST', `/api/projects/${pid}/status`, { status: 'completed' }); ok(r.body.project.status === 'completed', 'projects: owner marks it completed');
r = await as('b', 'POST', `/api/projects/${pid}/tasks`, { title: 'late' }); ok(r.status === 409, 'projects: a closed project cannot be changed');
r = await as('a', 'POST', `/api/projects/${pid}/status`, { status: 'active' }); ok(r.body.project.status === 'active', 'projects: owner can reopen');
r = await as('b', 'POST', `/api/projects/${pid}/leave`); r = await as('b', 'GET', '/api/projects/' + pid); ok(r.status === 404, 'projects: a member can leave');
r = await as('a', 'POST', `/api/projects/${pid}/status`, { status: 'ended' }); ok(r.body.project.status === 'ended', 'projects: owner can end it');
// cheers + notes on streaks
r = await as('a', 'POST', '/api/streaks', { category: 'fitness', title: 'Walk', invite: ['bee_two'] }); const sid = r.body.id;
await as('b', 'POST', `/api/streaks/${sid}/accept`);
r = await as('a', 'POST', `/api/streaks/${sid}/note`, { note: 'x' }); ok(r.status === 409, 'streak note: needs a check-in first');
await as('a', 'POST', `/api/streaks/${sid}/checkin`, {});
r = await as('a', 'POST', `/api/streaks/${sid}/note`, { note: 'Felt great after the walk', mood: 'great' }); ok(r.status === 200, 'streak note: saved on today\'s check-in');
r = await as('b', 'POST', `/api/streaks/${sid}/cheer`, { username: 'ana_one', kind: 'fire' }); ok(r.status === 200 && r.body.kind === 'fire', 'cheer: a friend cheers your check-in');
r = await as('a', 'GET', '/api/streaks'); const sv = r.body.streaks.find(x => x.id === sid);
ok(sv.cheers.some(c => c.from === 'bee_two' && c.kind === 'fire') && sv.notes[0].note === 'Felt great after the walk', 'streaks: you see cheers from friends and your own notes');
r = await as('b', 'GET', '/api/streaks'); ok(r.body.streaks.find(x => x.id === sid).members.find(m => m.username === 'ana_one').cheered === 'fire', 'streaks: the friend sees they already cheered');
r = await as('c', 'POST', `/api/streaks/${sid}/cheer`, { username: 'ana_one' }); ok(r.status === 404, 'cheer: only people on the streak can cheer');
