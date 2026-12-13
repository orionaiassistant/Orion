// Orion's own brain (Workers AI stub), optional providers, memory controls, workflow learning and two-agent modes.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const sqlite = new DatabaseSync(':memory:'); for (const f of ['0001_init.sql', '0002_memory.sql', '0003_connected_intelligence.sql', '0004_billing.sql', '0005_orion_plus.sql', '0016_user_country.sql', '0017_consent.sql']) sqlite.exec(fs.readFileSync(ROOT + '/migrations/' + f, 'utf8'));
const norm = v => v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v;
const DB = { prepare(sql) { const st = sqlite.prepare(sql); let ps = []; const o = { bind(...p) { ps = p.map(norm); return o; }, async all() { return { results: st.all(...ps) }; }, async first() { return st.get(...ps) ?? null; }, async run() { const r = st.run(...ps); return { meta: { changes: Number(r.changes) } }; } }; return o; } };
globalThis.caches = { default: { match: async () => null, put: async () => {} } };
const seen = []; let aiMode = 'plain';
const AI = { async run(model, input) {
  if (model.includes('bge')) return { data: input.text.map(t => [t.length % 7, 1, 0]) };
  seen.push({ model, system: input.messages?.[0]?.content || '', tools: (input.tools || []).length, last: input.messages?.at(-1)?.content });
  if (aiMode === 'tool' && !input.messages.some(m => m.role === 'tool')) return { response: null, tool_calls: [{ name: 'memory__save', arguments: { text: 'Prefers morning workouts', kind: 'preference' } }] };
  if (input.response_format) return { response: JSON.stringify({ milestones: [{ title: 'Plan', steps: [{ title: 'Pick a date' }] }, { title: 'Do', steps: [{ title: 'Start' }] }] }) };
  return { response: 'Orion here.', usage: { prompt_tokens: 5, completion_tokens: 3 } };
} };
const vec = new Map();
const VECTORIZE = { async upsert(v) { v.forEach(x => vec.set(x.id, x)); }, async query(q, o) { return { matches: [...vec.values()].filter(x => x.metadata.user_id === o.filter.user_id).map(x => ({ id: x.id, score: 0.9 })) }; }, async deleteByIds(ids) { ids.forEach(i => vec.delete(i)); } };
let anthropicCalls = 0; const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => { if (String(url).includes('anthropic')) { anthropicCalls++; return Response.json({ content: [{ type: 'text', text: 'Claude answered as Orion.' }], usage: { input_tokens: 1, output_tokens: 1 } }); } return realFetch(url, init); };
const env = { DB, AI, SESSION_SALT: 's'.repeat(24), APP_URL: 'https://orion.test', ASSETS: { fetch: async () => new Response('') } };
const { default: worker } = await import(ROOT + '/src/index.js');
let cookie = ''; const call = async (m, p, b, e = env) => { const res = await worker.fetch(new Request('https://orion.test' + p, { method: m, headers: { 'Content-Type': 'application/json', 'X-Orion': '1', cookie }, body: b ? JSON.stringify(b) : undefined }), e, { waitUntil() {} }); const sc = res.headers.get('set-cookie'); if (sc?.includes('orion_sid')) cookie = sc.split(';')[0]; const t = await res.text(); try { return JSON.parse(t); } catch { return t; } };
const ok = (c, l) => { console.log((c ? 'PASS ' : 'FAIL ') + l); if (!c) process.exitCode = 1; };

let me = await call('GET', '/api/me'); const uid = me.id;
ok(me.ai && me.aiMode === 'orion', "Orion's own brain is ready with no outside account or key (mode: Orion only)");
let r = await call('POST', '/api/assist', { text: 'hello' });
ok(r.mode === 'model' && r.reply === 'Orion here.' && r.brain === 'Orion' && seen.at(-1).model.startsWith('@cf/'), 'answers with Workers AI by default');
ok(/never call yourself by a model/.test(seen.at(-1).system), 'keeps the Orion identity whichever model answers');
// memory
r = await call('POST', '/api/memory', { text: 'My sister is named Maya', kind: 'fact' }); const mem = r.id;
ok(r.id && sqlite.prepare(`SELECT count(*) n FROM memories`).get().n === 1, 'memory saved');
r = await call('POST', '/api/assist', { text: 'what should I get maya for her birthday' });
ok(seen.at(-1).system.includes('My sister is named Maya'), 'relevant memories are given to the model (retrieval)');
r = await call('PATCH', '/api/memory/' + mem, { text: 'My sister is named Maya Lopez', pinned: true });
r = await call('GET', '/api/memory'); ok(r.memories[0].text.endsWith('Lopez') && r.memories[0].pinned === 1, 'memory corrected and pinned');
aiMode = 'tool'; r = await call('POST', '/api/assist', { text: 'I like working out in the morning' }); aiMode = 'plain';
ok(r.done.some(d => d.tool === 'memory.save') && sqlite.prepare(`SELECT kind FROM memories WHERE text LIKE '%morning%'`).get()?.kind === 'preference', 'Orion saves a preference it learned');
await call('PUT', '/api/prefs', { learn: false });
aiMode = 'tool'; r = await call('POST', '/api/assist', { text: 'I like tea' }); aiMode = 'plain';
ok(seen.at(-2).tools > 0 && !/memory\.save/.test(seen.at(-2).system) && sqlite.prepare(`SELECT count(*) n FROM memories`).get().n === 2, 'learning off: no new memories are saved');
await call('PUT', '/api/prefs', { learn: true });
r = await call('POST', '/api/feedback', { kind: 'reply', rating: -1, note: 'Keep answers under three sentences' });
ok(r.savedCorrection?.text && (await call('POST', '/api/assist', { text: 'tell me about mars' }), seen.at(-1).system.includes('three sentences')), 'a thumbs-down correction is remembered and used every time');
// knowledge + semantic search
r = await call('POST', '/api/knowledge', { title: 'Lease', body: 'Rent is due on the 3rd. Landlord: Dana.' }, { ...env, VECTORIZE });
ok(r.id && vec.has('k:' + r.id), 'library note stored and indexed in Vectorize');
await call('POST', '/api/assist', { text: 'when is rent due' }, { ...env, VECTORIZE });
ok(seen.at(-1).system.includes('Rent is due on the 3rd'), 'semantic retrieval pulls from the library');
// history + export + delete all
r = await call('GET', '/api/history'); ok(r.length >= 6 && r.some(m => m.role === 'assistant' && m.provider === 'workers-ai'), 'conversation history kept in the cloud');
r = await call('GET', '/api/memory/export'); ok(r.memories.length >= 2 && r.knowledge.length === 1 && /does not train/.test(r.note), 'export contains everything');
// workflow learning
r = await call('POST', '/api/missions', { objective: 'Launch my candle shop online' }); const m1 = r.id;
ok(r.planner === 'model', 'mission planned with Orion\'s own model');
const steps = sqlite.prepare(`SELECT id FROM tasks WHERE mission_id=?`).all(m1); for (const s of steps) await call('POST', `/api/tasks/${s.id}/done`);
ok(sqlite.prepare(`SELECT count(*) n FROM workflows`).get().n === 1, 'finished mission becomes a learned workflow');
r = await call('POST', '/api/missions', { objective: 'Launch my soap shop online' });
ok(r.planner === 'learned' && r.plan[0].title === 'Plan', 'similar goal reuses the learned workflow');
const wf = sqlite.prepare(`SELECT id FROM workflows`).get().id;
await call('POST', '/api/feedback', { kind: 'workflow', id: wf, rating: -1 }); await call('POST', '/api/feedback', { kind: 'workflow', id: wf, rating: -1 }); await call('PATCH', '/api/missions/' + r.id, { status: 'cancelled' });
r = await call('POST', '/api/missions', { objective: 'Launch my tea shop online' });
ok(r.planner !== 'learned', 'a workflow that failed and was rated down stops being reused');
// two agents
const a2 = 'a_second'; sqlite.prepare(`INSERT INTO agents(id,user_id,name,is_second,mode) VALUES(?,?,?,1,'supervisor')`).run(a2, uid, 'Nova');
sqlite.prepare(`INSERT INTO subscriptions(id,user_id,status,price_cents) VALUES('s1',?,'active',500)`).run(uid);
r = await call('POST', '/api/assist', { text: 'draft a note to my landlord' });
ok(r.review?.by === 'Nova' && sqlite.prepare(`SELECT count(*) n FROM agent_messages WHERE kind='review'`).get().n === 1, 'supervisor mode: second Orion reviews and leaves a note');
sqlite.prepare(`UPDATE agents SET mode='collaborator' WHERE id=?`).run(a2);
r = await call('POST', '/api/missions', { objective: 'Organize a family reunion in June' });
const owners = new Set(sqlite.prepare(`SELECT agent_id FROM tasks WHERE mission_id=?`).all(r.id).map(x => x.agent_id));
ok(r.split && owners.size === 2 && sqlite.prepare(`SELECT count(*) n FROM agent_messages WHERE kind='handoff'`).get().n === 1, 'collaborator mode: the two Orions split the mission and hand off');
r = await call('GET', '/api/memory?agent=' + a2); ok(Array.isArray(r.memories), 'memory can be scoped per agent');
r = await call('DELETE', '/api/memory', { confirm: 'nope' }); ok(/forget everything/.test(r.error || ''), 'deleting everything needs an explicit confirm');
r = await call('DELETE', '/api/memory', { confirm: 'forget everything' }, { ...env, VECTORIZE });
ok(r.ok && sqlite.prepare(`SELECT (SELECT count(*) FROM memories)+(SELECT count(*) FROM knowledge)+(SELECT count(*) FROM messages)+(SELECT count(*) FROM workflows) n`).get().n === 0 && vec.size === 0, 'forget everything clears memory, library, history, workflows and the vector index');
r = await call('POST', '/api/assist', { text: 'hi' }, { ...env, AI: undefined }); ok(r.mode === 'local', 'with no model at all, the on-device engine still answers');
// signature modes shape the answer, never the capabilities
await call('PUT', '/api/prefs', { modeDefault: 'aura', mode: 'atlas' });
r = await call('POST', '/api/assist', { text: 'what is inflation' }); ok(/ATLAS/.test(seen.at(-1).system) && r.signature === 'atlas', 'the selected mode guides the answer');
r = await call('POST', '/api/assist', { text: 'help me budget', mode: 'aura' }); ok(/licensed professional/.test(seen.at(-1).system) && /still help fully/.test(seen.at(-1).system), 'AURA carries finance and health safeguards; modes never limit help');
r = await call('PUT', '/api/prefs', { mode: 'jarvis' }); ok(r.status === undefined ? /Unknown mode/.test(r.error || '') : true, 'unknown modes are rejected');
const pr = JSON.parse(sqlite.prepare(`SELECT prefs FROM users LIMIT 1`).get().prefs); ok(pr.modeDefault === 'aura' && pr.mode === 'atlas', 'mode and default startup mode are saved on the server');
