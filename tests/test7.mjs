// Streaks: check-ins, shared streaks by username, and the opt-in leaderboard.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import crypto from 'node:crypto';
const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const sqlite = new DatabaseSync(':memory:'); for (const f of ['0001_init.sql', '0002_memory.sql', '0003_connected_intelligence.sql', '0004_billing.sql', '0005_orion_plus.sql', '0006_streaks.sql', '0007_voice_email_hooks.sql', '0008_streak_shields.sql', '0009_streak_comeback_nudges.sql', '0010_founders.sql', '0011_notifications.sql', '0016_user_country.sql', '0017_consent.sql']) sqlite.exec(fs.readFileSync(ROOT + '/migrations/' + f, 'utf8'));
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

// voice: default engine needs no key
let r = await call('GET', '/api/voice/info'); ok(r.body.voices.length === 1 && r.body.voice === 'orion' && r.body.engines.aura && !r.body.engines.eleven, 'one Orion voice, default engine ready with no key');
r = await call('POST', '/api/voice', { text: 'Good morning.', voice: 'smooth', mode: 'nova' }); ok(r.status === 200 && r.headers.get('x-orion-voice-engine') === 'inworld' && ttsCalls.at(-1).inp.voice_id === 'Ashley' && /^\[speak energetic and inventive\] Good morning\.$/.test(ttsCalls.at(-1).inp.text), 'Inworld speaks with Orion\'s voice and the mode\'s delivery');
{ const keep = env.AI; env.AI = { run: async (model, inp) => { ttsCalls.push({ model, inp }); if (model === 'inworld/tts-2') throw new Error('down'); return new Response(new Uint8Array([9, 9])); } };
  r = await call('POST', '/api/voice', { text: 'Sorry, that was a hard day.', voice: 'smooth', mode: 'nova', tone: 'empathetic' }); ok(r.status === 200 && r.headers.get('x-orion-voice-engine') === 'aura' && ttsCalls.at(-1).inp.speaker === 'thalia', 'if Inworld is down, Aura-2 speaks with the mapped voice'); env.AI = keep; }
r = await call('POST', '/api/voice', { text: 'That was a hard day.', voice: 'bright', tone: 'empathetic' }); ok(/gentle and caring/.test(ttsCalls.at(-1).inp.text), 'the tone of what is said shapes the delivery');
r = await call('POST', '/api/voice', { text: '**Done!** See https://x.y/z', voice: 'bright' }); ok(!/\*|https/.test(ttsCalls.at(-1).inp.text) && /the link in your chat/.test(ttsCalls.at(-1).inp.text), 'markdown and links are cleaned up before speaking');
env.ELEVENLABS_API_KEY = 'xi_test'; env.ELEVEN_VOICE_ORION = 'vid_orion';
r = await call('POST', '/api/voice', { text: 'You did it!', voice: 'warm', mode: 'aura', tone: 'excited' }); ok(r.headers.get('x-orion-voice-engine') === 'eleven' && eleven.at(-1).url.includes('/vid_orion/stream') && eleven.at(-1).body.model_id === 'eleven_v4_turbo' && eleven.at(-1).body.text.startsWith('[excited]') && eleven.at(-1).body.voice_settings.speed === 1.06, 'premium engine (Eleven v4 Turbo) speaks with the mode and the tone');
delete env.ELEVEN_VOICE_ORION; r = await call('POST', '/api/voice', { text: 'Hello.', voice: 'calm', mode: 'atlas' }); ok(r.headers.get('x-orion-voice-engine') === 'eleven' && eleven.at(-1).url.includes('/21m00Tcm4TlvDq8ikWAM/stream'), 'with only an ElevenLabs key, Orion uses a default premium voice'); env.ELEVEN_VOICE_ORION = 'vid_orion';
delete env.ELEVENLABS_API_KEY;

// email me
const me = await call('GET', '/api/me'); const uid = me.body.id;
r = await call('POST', '/api/email/me', { text: 'Pay the electric bill' }); ok(r.status === 409, 'no email until the person confirms one');
sqlite.prepare(`UPDATE users SET email='me@example.com' WHERE id=?`).run(uid);
r = await call('POST', '/api/email/me', { subject: 'Reminder', text: 'Pay the electric bill' }); ok(r.body.status === 'sent' && mails.at(-1).to.includes('me@example.com') && /electric bill/.test(mails.at(-1).text), 'email me: sent now, only to my own address');
const later = new Date(Date.now() + 3 * 3600e3).toISOString();
r = await call('POST', '/api/email/me', { subject: 'Call Mom', text: 'Call Mom tonight', at: later }); ok(r.status === 201 && r.body.status === 'queued', 'email me later: scheduled');
r = await call('GET', '/api/email'); ok(r.body.scheduled.length === 1, 'scheduled emails are listed');
await runJobs(env); ok(mails.length === 1, 'not sent before its time');
sqlite.prepare(`UPDATE outbox SET send_at=? WHERE status='queued'`).run(new Date(Date.now() - 1000).toISOString());
await runJobs(env); ok(mails.length === 2 && mails.at(-1).subject === 'Call Mom', 'the background engine sends it on time');
ok((await call('POST', '/api/email/me', { text: 'x', at: new Date(Date.now() + 400 * 864e5).toISOString() })).status === 400, 'no scheduling past a year');

// webhooks
ok(!hookUrlOk('http://hooks.zapier.com/x') && !hookUrlOk('https://127.0.0.1/x') && !hookUrlOk('https://localhost/x') && !hookUrlOk('https://metadata.google.internal/x') && !!hookUrlOk('https://hooks.zapier.com/hooks/catch/1/abc'), 'webhook addresses: https and public only');
r = await call('POST', '/api/hooks', { name: 'Zapier', url: 'https://hooks.zapier.com/hooks/catch/1/abc' }); const hid = r.body.id; ok(r.status === 201 && r.body.host === 'hooks.zapier.com', 'a Zapier webhook connects');
r = await call('GET', '/api/hooks'); ok(r.body.hooks.length === 1 && !JSON.stringify(r.body).includes('catch/1/abc'), 'the secret webhook address is never sent back');
r = await call('POST', `/api/hooks/${hid}/send`, { text: 'Add milk to my shopping list' }); ok(r.body.ok && hooksHit.at(-1).text === 'Add milk to my shopping list' && hooksHit.at(-1).source === 'orion', 'Orion hands a task to the automation');
r = await call('POST', '/api/me/utm', { source: 'tryholo', campaign: 'launch' }); await call('POST', '/api/me/utm', { source: 'other' }); ok(JSON.parse(sqlite.prepare(`SELECT utm FROM users WHERE id=?`).get(uid).utm).source === 'tryholo', 'first ad source is kept for attribution');

// Voice Lab
sqlite.prepare(`INSERT INTO admins(id,email,password_hash,role) VALUES('ad1','owner@example.com',?, 'super_admin')`).run(await hashPassword('CorrectHorse42x'));
const adm = async (m, p, b) => { const res = await worker.fetch(new Request('https://orion.test/admin/api' + p, { method: m, headers: { 'Content-Type': 'application/json', 'X-Orion-Admin': '1', cookie: adminCookie }, body: b ? JSON.stringify(b) : undefined }), env, { waitUntil() {} }); const sc = res.headers.get('set-cookie'); if (sc?.includes('orion_admin')) adminCookie = sc.split(';')[0]; const ct = res.headers.get('content-type') || ''; if (ct.includes('audio')) return { status: res.status, headers: res.headers }; const t = await res.text(); try { return { status: res.status, body: JSON.parse(t) }; } catch { return { status: res.status, body: t }; } };
ok((await adm('GET', '/voicelab')).status === 401, 'Voice Lab needs an admin');
await adm('POST', '/login', { email: 'owner@example.com', password: 'CorrectHorse42x' });
r = await adm('POST', '/voicelab/run', { text: 'Your three o\'clock moved to four.', engine: 'aura', voice: 'bright', mode: 'polaris' }); const lid = r.headers.get('x-lab-id'); ok(r.status === 200 && lid && r.headers.get('x-total-ms') !== null, 'Voice Lab runs a script and measures latency');
await adm('POST', `/voicelab/${lid}/rate`, { natural: 4, clarity: 5, expressive: 3, pronunciation: 5 });
r = await adm('GET', '/voicelab'); ok(r.body.results[0].naturalness === 4 && r.body.modes.includes('aura'), 'ratings roll up per engine, voice and mode');
{ const keep = env.AI; env.AI = { run: async (model, inp) => { ok(model === '@cf/openai/whisper-large-v3-turbo' && typeof inp.audio === 'string', 'speech goes to Whisper as base64'); return { text: ' Plan my week ' }; } };
  const res = await worker.fetch(new Request('https://orion.test/api/voice/listen', { method: 'POST', headers: { 'Content-Type': 'audio/webm', 'X-Orion': '1', cookie }, body: new Uint8Array([1, 2, 3, 4]) }), env, { waitUntil() {} });
  const j = await res.json(); ok(res.status === 200 && j.text === 'Plan my week', 'spoken words come back as text'); env.AI = keep; }
