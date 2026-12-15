// Orion's calendar tools: add (dedupe, conflicts, repeat), update, delete, list; app endpoints; repeating items roll forward.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import crypto from 'node:crypto';
const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const sqlite = new DatabaseSync(':memory:'); for (const f of ['0001_init.sql', '0002_memory.sql', '0003_connected_intelligence.sql', '0004_billing.sql', '0005_orion_plus.sql', '0006_streaks.sql', '0007_voice_email_hooks.sql', '0008_streak_shields.sql', '0009_streak_comeback_nudges.sql', '0010_founders.sql', '0011_notifications.sql', '0012_messages.sql', '0013_user_passwords.sql', '0014_projects_cheers.sql', '0015_voice_usage.sql', '0016_user_country.sql', '0017_consent.sql', '0018_ui_i18n.sql', '0019_recurring.sql']) sqlite.exec(fs.readFileSync(ROOT + '/migrations/' + f, 'utf8'));
const norm = v => v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v;
const DB = { prepare(sql) { const st = sqlite.prepare(sql); let ps = []; const o = { bind(...p) { ps = p.map(norm); return o; }, async all() { return { results: st.all(...ps) }; }, async first() { return st.get(...ps) ?? null; }, async run() { const r = st.run(...ps); return { meta: { changes: Number(r.changes) } }; } }; return o; } };
globalThis.caches = { default: { match: async () => null, put: async () => {} } };
const env = { DB, SESSION_SALT: 's'.repeat(24), APP_URL: 'https://orion.test', ASSETS: { fetch: async () => new Response('') } };
const { useTool } = await import(ROOT + '/src/tools.js');
const { sendDueReminders } = await import(ROOT + '/src/notify.js');
const ok = (c, l) => { console.log((c ? 'PASS ' : 'FAIL ') + l); if (!c) process.exitCode = 1; };
sqlite.exec(`INSERT INTO users(id,email,prefs) VALUES('u1','a@b.co','{"tz":"America/Phoenix"}'),('u2','c@d.co','{}')`);
const T = (n, a, u = 'u1') => useTool(env, u, n, a, { via: 'assistant', approved: true }).then(r => r.result);
const add = await T('reminders.add', { text: 'Lunch with Cara', due: '2026-12-15T14:00:00-07:00' });
ok(add.id && add.due_at === '2026-12-15T21:00:00.000Z', 'add lands at the right UTC time');
const dup = await T('reminders.add', { text: 'lunch with cara', due: '2026-12-15T14:00:00-07:00' });
ok(dup.already && dup.id === add.id, 'same item at the same time is not added twice');
const c = await T('reminders.add', { text: 'Dentist', due: '2026-12-15T14:30:00-07:00' });
ok(c.conflicts && c.conflicts[0].id === add.id, 'a clash within an hour is reported');
const up = await T('reminders.update', { id: add.id, due: '2026-12-16T15:00:00-07:00' });
ok(up.updated && up.due_at === '2026-12-16T22:00:00.000Z' && !up.conflicts, 'move to Wednesday 3pm');
let other; try { await T('reminders.delete', { id: add.id }, 'u2'); other = 'deleted'; } catch (e) { other = e.status || e.message; }
ok(other === 404, "another user can't remove my item");
const del = await T('reminders.delete', { id: add.id });
ok(del.deleted && !(await DB.prepare('SELECT 1 FROM reminders WHERE id=?').bind(add.id).first()), 'remove');
const list = await T('reminders.list', {});
ok(list.reminders.length === 1 && list.reminders[0].text === 'Dentist', 'list shows what is left');
// repeating: a weekday item due Friday rolls to Monday
const past = new Date(Date.now() - 60e3).toISOString();
const r = await T('reminders.add', { text: 'Standup', due: past, repeat: 'weekdays' });
sqlite.exec(`UPDATE reminders SET due_at='${past}' WHERE id='${r.id}'`);
await sendDueReminders(env).catch(() => 0);
const next = sqlite.prepare(`SELECT due_at,repeat FROM reminders WHERE text='Standup' AND id<>? `).get(r.id);
ok(next && next.repeat === 'weekdays' && Date.parse(next.due_at) > Date.now() && !['Sat', 'Sun'].includes(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Phoenix', weekday: 'short' }).format(new Date(next.due_at))), 'repeating item creates the next one on a weekday');
// quiet mode
const q = await T('orion.quiet', { until: new Date(Date.now() + 2 * 864e5).toISOString() });
ok(q.quiet === true, 'quiet mode on');
const { notify } = await import(ROOT + '/src/notify.js');
ok((await notify(env, 'u1', { title: 'x', body: 'y' })) === false, 'nothing is sent during quiet mode');
let bad2; try { await T('orion.quiet', { until: '2020-01-01T00:00:00Z' }); } catch (e) { bad2 = e.status; } ok(bad2 === 400, 'a time in the past is refused');
ok((await T('orion.quiet', { clear: true })).quiet === false, 'quiet mode off');
// a brand-new sign-up gets exactly one welcome email, and the delivery is logged
{ const mails = []; const real = globalThis.fetch; globalThis.fetch = async (u, i = {}) => String(u).startsWith('https://api.resend.com/') ? (mails.push(JSON.parse(i.body)), Response.json({ id: 'em' })) : real(u, i);
  const env2 = { ...env, RESEND_API_KEY: 're_test' }; const { default: worker } = await import(ROOT + '/src/index.js');
  let cookie = ''; const call = async (m, p, b) => { const r = await worker.fetch(new Request('https://orion.test' + p, { method: m, headers: { 'Content-Type': 'application/json', 'X-Orion': '1', cookie }, body: b ? JSON.stringify(b) : undefined }), env2, { waitUntil: p => p }); const sc = r.headers.get('set-cookie'); if (sc) cookie = sc.split(';')[0]; return { s: r.status, j: await r.json().catch(() => ({})) }; };
  await call('GET', '/api/me');
  const su = await call('POST', '/api/auth/signup', { email: 'newbie@example.com', password: 'Str0ng-pass-123!', name: 'Newbie', birthdate: '2000-01-01', agreeTerms: true });
  await new Promise(r => setTimeout(r, 50));
  ok(su.s === 201, 'new account is created');
  ok(mails.filter(m => (Array.isArray(m.to) ? m.to : [m.to]).includes('newbie@example.com')).length === 1, 'exactly one welcome email goes to the new address');
  ok(/welcome|orion/i.test(mails[0]?.subject || ''), 'it is the welcome email: ' + (mails[0]?.subject || ''));
  const again = await call('POST', '/api/auth/signup', { email: 'newbie@example.com', password: 'Str0ng-pass-123!', birthdate: '2000-01-01', agreeTerms: true });
  ok(again.s === 409 && mails.length === 1, 'signing up twice is refused and sends nothing more');
  const log = sqlite.prepare(`SELECT ok,provider,to_domain FROM mail_log ORDER BY rowid DESC LIMIT 1`).get();
  ok(log && log.ok === 1 && log.provider === 'resend' && log.to_domain === 'example.com', 'delivery is logged (domain only)');
  globalThis.fetch = real; }
// find by words + day, no id needed
await T('reminders.add', { text: "Cara's lunch meeting", due: '2026-12-15T14:00:00-07:00' });
const byWords = await T('reminders.delete', { match: 'cara lunch', on: '2026-12-15' });
ok(byWords.deleted && /Cara/.test(byWords.text), 'remove by words and day (no id)');
await T('reminders.add', { text: 'Gym', due: '2026-12-16T07:00:00-07:00' }); await T('reminders.add', { text: 'Gym', due: '2026-12-18T07:00:00-07:00' });
let amb; try { await T('reminders.update', { match: 'gym', due: '2026-12-16T08:00:00-07:00' }); } catch (e) { amb = e.status; } ok(amb === 409, 'two matches: asks which one');
const mv = await T('reminders.update', { match: 'gym', on: '2026-12-18', due: '2026-12-19T09:00:00-07:00' });
ok(mv.updated && mv.due_at === '2026-12-19T16:00:00.000Z' && mv.text === 'Gym', 'move the Friday gym to Saturday 9am by words + day');
// done / snooze straight from a notification
{ const { default: worker } = await import(ROOT + '/src/index.js'); let cookie = '';
  const call = async (m, p, b) => { const r = await worker.fetch(new Request('https://orion.test' + p, { method: m, headers: { 'Content-Type': 'application/json', 'X-Orion': '1', cookie }, body: b ? JSON.stringify(b) : undefined }), env, { waitUntil: p => p }); const sc = r.headers.get('set-cookie'); if (sc) cookie = sc.split(';')[0]; return { s: r.status, j: await r.json().catch(() => ({})) }; };
  await call('GET', '/api/me'); const me = sqlite.prepare(`SELECT id FROM users ORDER BY rowid DESC LIMIT 1`).get();
  const rem = await useTool(env, me.id, 'reminders.add', { text: 'Stretch', due: new Date(Date.now() - 60e3).toISOString() }, { approved: true }).then(r => r.result);
  const sn = await call('POST', `/api/reminders/${rem.id}/snooze`, { minutes: 10 });
  ok(sn.s === 200 && Math.abs(Date.parse(sn.j.due_at) - Date.now() - 600e3) < 5000, 'snooze moves it 10 minutes out');
  const other = await call('POST', `/api/reminders/${add.id}/done`); ok(other.s === 404, "can't touch someone else's reminder");
  const dn = await call('POST', `/api/reminders/${rem.id}/done`); ok(dn.s === 200 && sqlite.prepare('SELECT done FROM reminders WHERE id=?').get(rem.id).done === 1, 'done from the notification'); }
