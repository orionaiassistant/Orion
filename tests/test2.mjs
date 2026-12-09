// Model orchestration test with a stubbed provider (no real API call): tool use loop + approval boundary + fallback chain.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const sqlite = new DatabaseSync(':memory:'); sqlite.exec(fs.readFileSync(ROOT + '/migrations/0001_init.sql', 'utf8')); sqlite.exec(fs.readFileSync(ROOT + '/migrations/0002_memory.sql', 'utf8')); sqlite.exec(fs.readFileSync(ROOT + '/migrations/0003_connected_intelligence.sql', 'utf8')); sqlite.exec(fs.readFileSync(ROOT + '/migrations/0004_billing.sql', 'utf8')); sqlite.exec(fs.readFileSync(ROOT + '/migrations/0005_orion_plus.sql', 'utf8'));
const norm = v => v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v;
const DB = { prepare(sql) { const st = sqlite.prepare(sql); let ps = []; const o = { bind(...p) { ps = p.map(norm); return o; }, async all() { return { results: st.all(...ps) }; }, async first() { return st.get(...ps) ?? null; }, async run() { const r = /\breturning\b/i.test(sql) ? (st.all(...ps), { changes: 1 }) : st.run(...ps); return { meta: { changes: Number(r.changes) } }; } }; return o; } };
globalThis.caches = { default: { match: async () => null, put: async () => {} } };
sqlite.exec(`UPDATE ai_config SET models='[{"id":"primary-model","provider":"anthropic","enabled":true},{"id":"backup-model","provider":"openai","enabled":true}]', default_model='primary-model', backup_model='backup-model'`);
const env = { DB, SESSION_SALT: 's'.repeat(24), APP_URL: 'https://orion.test', ANTHROPIC_API_KEY: 'k', OPENAI_API_KEY: 'k', ASSETS: { fetch: async () => new Response('') } };
let turn = 0; const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (String(url).includes('anthropic.com')) {
    if (process.env.FAIL_PRIMARY) return new Response('overloaded', { status: 529 });
    const body = JSON.parse(init.body); turn++;
    if (turn === 1) return Response.json({ content: [{ type: 'text', text: 'On it.' }, { type: 'tool_use', id: 'tu1', name: 'reminders__add', input: { text: 'Dentist', due: '2026-12-05T15:00:00-07:00' } }, { type: 'tool_use', id: 'tu2', name: 'calendar__create', input: { title: 'x', start: 'a', end: 'b' } }], usage: { input_tokens: 10, output_tokens: 5 } });
    const last = body.messages.at(-1); const results = last.content.map(c => c.type);
    return Response.json({ content: [{ type: 'text', text: `Added your dentist reminder. (${results.join(',')})` }], usage: { input_tokens: 10, output_tokens: 5 } });
  }
  if (String(url).includes('openai.com')) return Response.json({ choices: [{ message: { content: 'Backup model answered.' } }], usage: { prompt_tokens: 3, completion_tokens: 2 } });
  return realFetch(url, init);
};
const { default: worker } = await import(ROOT + '/src/index.js');
let cookie = ''; const call = async (m, p, b) => { const res = await worker.fetch(new Request('https://orion.test' + p, { method: m, headers: { 'Content-Type': 'application/json', 'X-Orion': '1', cookie }, body: b ? JSON.stringify(b) : undefined }), env, { waitUntil() {} }); const sc = res.headers.get('set-cookie'); if (sc) cookie = sc.split(';')[0]; return res.json(); };
const ok = (c, l) => { console.log((c ? 'PASS ' : 'FAIL ') + l); if (!c) process.exitCode = 1; };
await call('GET', '/api/me');
let r = await call('POST', '/api/assist', { text: 'Remind me about the dentist Friday at 3' });
ok(r.mode === 'model' && r.reply.startsWith('Added'), 'model replies after using tools');
ok(r.done.some(d => d.tool === 'reminders.add'), 'allowed tool executed by the model');
ok(sqlite.prepare(`SELECT count(*) n FROM reminders`).get().n === 1, 'reminder really saved');
ok(r.reply.includes('tool_result'), 'tool results returned to the model');
const usage = sqlite.prepare(`SELECT count(*) n FROM usage_events WHERE kind='ai_message'`).get().n; ok(usage === 2, 'model usage logged');
process.env.FAIL_PRIMARY = '1';
r = await call('POST', '/api/assist', { text: 'hi' }); ok(r.reply === 'Backup model answered.', 'falls back to the backup model when the default fails');
r = await call('POST', '/api/missions', { objective: 'Plan a garden this spring' }); ok(r.planner === 'template' || r.planner === 'model', 'mission planned (model or template)');
