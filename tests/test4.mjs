// Connected Intelligence: optional Claude / OpenAI / Gemini keys. Orion must work without any of them.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const sqlite = new DatabaseSync(':memory:'); for (const f of ['0001_init.sql', '0002_memory.sql', '0003_connected_intelligence.sql', '0004_billing.sql', '0005_orion_plus.sql', '0016_user_country.sql', '0017_consent.sql']) sqlite.exec(fs.readFileSync(ROOT + '/migrations/' + f, 'utf8'));
const norm = v => v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v;
const DB = { prepare(sql) { const st = sqlite.prepare(sql); let ps = []; const o = { bind(...p) { ps = p.map(norm); return o; }, async all() { return { results: st.all(...ps) }; }, async first() { return st.get(...ps) ?? null; }, async run() { const r = st.run(...ps); return { meta: { changes: Number(r.changes) } }; } }; return o; } };
globalThis.caches = { default: { match: async () => null, put: async () => {} } };
const K = { claude: 'sk-ant-api03-GOODKEY1234567890abcdef', claudeBad: 'sk-ant-api03-BADKEY1234567890abcdef', claudeBroke: 'sk-ant-api03-NOCREDIT1234567890abcd', openai: 'sk-proj-GOODKEY1234567890abcdefgh', gemini: 'AIzaSyGOODKEY1234567890abcdefghijklm' };
const seen = { anthropic: [], openai: [], gemini: [], wai: [] }; let claudeDown = false, claudeRevoked = false;
const AI = { async run(model, input) { if (model.includes('bge')) return { data: input.text.map(() => [1, 0, 0]) }; seen.wai.push(input.messages[0].content); return { response: 'Orion here.' }; } };
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init = {}) => {
  url = String(url); const h = init.headers || {};
  if (url.includes('api.anthropic.com')) {
    const key = h['x-api-key'];
    if (key === K.claudeBad || (claudeRevoked && key === K.claude)) return new Response(JSON.stringify({ error: { type: 'authentication_error', message: 'invalid x-api-key' } }), { status: 401 });
    if (url.includes('/v1/models')) return Response.json({ data: [{ id: 'claude-sonnet-9-9' }, { id: 'claude-haiku-9-9' }] });
    if (key === K.claudeBroke) return new Response(JSON.stringify({ error: { message: 'Your credit balance is too low to access the Anthropic API.' } }), { status: 400 });
    if (claudeDown) return new Response('overloaded ' + key, { status: 529 });
    const b = JSON.parse(init.body); seen.anthropic.push(b);
    return Response.json({ content: [{ type: 'text', text: 'Claude answered.' }], usage: { input_tokens: 2, output_tokens: 2 } });
  }
  if (url.includes('api.openai.com')) {
    if (url.endsWith('/v1/models')) return Response.json({ data: [{ id: 'gpt-4o', created: 1 }, { id: 'gpt-9-mini', created: 9 }, { id: 'gpt-9-audio', created: 10 }, { id: 'dall-e-3', created: 11 }] });
    const b = JSON.parse(init.body); seen.openai.push(b); return Response.json({ choices: [{ message: { content: 'OpenAI answered.' } }], usage: { prompt_tokens: 1, completion_tokens: 1 } });
  }
  if (url.includes('generativelanguage.googleapis.com')) {
    if (url.includes('/models?')) return Response.json({ models: [{ name: 'models/gemini-3.5-flash', supportedGenerationMethods: ['generateContent'] }, { name: 'models/gemini-3.8-flash', supportedGenerationMethods: ['generateContent'] }, { name: 'models/gemini-3.8-flash-lite', supportedGenerationMethods: ['generateContent'] }, { name: 'models/embedding-001', supportedGenerationMethods: ['embedContent'] }] });
    const b = JSON.parse(init.body); seen.gemini.push({ url, b });
    if (b.tools && !b.contents.some(c => c.parts.some(p => p.functionResponse))) return Response.json({ candidates: [{ content: { parts: [{ functionCall: { name: 'reminders__add', args: { text: 'Water plants' } } }] } }] });
    return Response.json({ candidates: [{ content: { parts: [{ text: 'Gemini answered.' }] } }], usageMetadata: { promptTokenCount: 3, candidatesTokenCount: 2 } });
  }
  return realFetch(url, init);
};
const env = { DB, AI, SESSION_SALT: 's'.repeat(24), APP_URL: 'https://orion.test', ENCRYPTION_KEY: 'b'.repeat(64), ASSETS: { fetch: async () => new Response('') } };
const { default: worker } = await import(ROOT + '/src/index.js');
let cookie = ''; const call = async (m, p, b, e = env) => { const res = await worker.fetch(new Request('https://orion.test' + p, { method: m, headers: { 'Content-Type': 'application/json', 'X-Orion': '1', cookie }, body: b ? JSON.stringify(b) : undefined }), e, { waitUntil() {} }); const sc = res.headers.get('set-cookie'); if (sc?.includes('orion_sid')) cookie = sc.split(';')[0]; const t = await res.text(); let j; try { j = JSON.parse(t); } catch { j = t; } return { status: res.status, body: j, raw: t }; };
const ok = (c, l) => { console.log((c ? 'PASS ' : 'FAIL ') + l); if (!c) process.exitCode = 1; };
const dbText = () => JSON.stringify(sqlite.prepare(`SELECT * FROM provider_keys`).all()) + JSON.stringify(sqlite.prepare(`SELECT * FROM activity`).all()) + JSON.stringify(sqlite.prepare(`SELECT * FROM usage_events`).all());
const noKeys = s => !Object.values(K).some(k => s.includes(k));

let r = await call('GET', '/api/ai');
ok(r.body.prefs.mode === 'orion' && r.body.providers.every(p => !p.connected && p.status === 'not_connected'), 'new user: Orion only by default, nothing connected');
r = await call('POST', '/api/assist', { text: 'what is a good name for a cat' }); ok(r.body.reply === 'Orion here.' && r.body.brain === 'Orion', 'new user gets answers with no account or key');
await call('POST', '/api/memory', { text: 'My cat is named Pixel' });
// bad keys
r = await call('PUT', '/api/ai/providers/anthropic', { key: K.claudeBad }); ok(r.status === 400 && /didn't accept that key/.test(r.body.error) && !r.body.connected, 'invalid key: clear error');
ok(sqlite.prepare(`SELECT count(*) n FROM provider_keys`).get().n === 0, 'a key that fails its test is never saved');
r = await call('PUT', '/api/ai/providers/openai', { key: K.claude }); ok(r.status === 400 && /looks like a Anthropic key|Paste it under Claude/.test(r.body.error), 'key pasted under the wrong provider is caught');
r = await call('PUT', '/api/ai/providers/anthropic', { key: 'sk-ant short' }); ok(r.status === 400 && /complete API key/.test(r.body.error), 'partial key is caught');
r = await call('PUT', '/api/ai/providers/anthropic', { key: K.claudeBroke }); ok(r.status === 400 && /no credit/.test(r.body.error), 'key without credit: told to add billing, not connected');
// good key
r = await call('PUT', '/api/ai/providers/anthropic', { key: K.claude }); ok(r.body.connected && r.body.model === 'claude-sonnet-9-9', 'valid Claude key connects after a real test');
ok(noKeys(r.raw) && noKeys(dbText()), 'key never returned, never stored in plain text, never in logs');
r = await call('GET', '/api/ai'); const c = r.body.providers.find(p => p.id === 'anthropic');
ok(c.connected && c.hint === K.claude.slice(-4) && noKeys(r.raw), 'status shows connected with only the last 4 characters');
// Orion only ignores connected keys
r = await call('POST', '/api/assist', { text: 'Write me a detailed plan to explain photosynthesis to kids' }); ok(r.body.brain === 'Orion' && seen.anthropic.length === 1, 'Orion only mode never calls an outside provider, even with a key');
// enhanced
await call('PUT', '/api/ai/mode', { mode: 'enhanced' });
r = await call('POST', '/api/assist', { text: 'Write a short essay explaining why my cat Pixel sleeps so much' });
ok(r.body.brain === 'Claude' && r.body.models.includes('Claude'), 'enhanced: Orion picks Claude for a writing task and says so');
ok(!JSON.stringify(seen.anthropic.at(-1)).includes('Pixel is') && !JSON.stringify(seen.anthropic.at(-1).system).includes('My cat is named Pixel'), 'memories are not sent to an outside provider unless allowed');
r = await call('POST', '/api/assist', { text: 'hi' }); ok(r.body.brain === 'Orion', 'enhanced: quick messages stay with Orion');
await call('PUT', '/api/ai/mode', { shareMemory: true });
await call('POST', '/api/assist', { text: 'Write a short essay about my cat Pixel' }); ok(JSON.stringify(seen.anthropic.at(-1).system).includes('My cat is named Pixel'), 'memories go to the provider only after the person allows it');
claudeDown = true; r = await call('POST', '/api/assist', { text: 'Write a long essay about the ocean' }); claudeDown = false;
ok(r.status === 200 && r.body.reply === 'Orion here.' && r.body.brain === 'Orion', 'provider down: Orion answers instead, nothing breaks');
ok(noKeys(dbText()), 'provider errors are logged without the key');
// gemini + custom + tools
r = await call('PUT', '/api/ai/providers/gemini', { key: K.gemini }); ok(r.body.connected && r.body.model === 'gemini-3.8-flash', 'Gemini connects and picks its newest Flash model');
await call('PUT', '/api/ai/mode', { mode: 'custom', preferred: 'gemini', allowed: ['gemini', 'anthropic'] });
r = await call('POST', '/api/assist', { text: 'remind me to water the plants' });
ok(r.body.brain === 'Gemini' && r.body.done.some(d => d.tool === 'reminders.add') && sqlite.prepare(`SELECT count(*) n FROM reminders WHERE text LIKE '%plants%'`).get().n === 1, 'custom: preferred Gemini answers and its tool call really runs');
const gb = seen.gemini.find(x => x.b.tools).b; ok(!JSON.stringify(gb.tools).includes('additionalProperties') && gb.contents.at(-1)?.parts?.[0]?.functionResponse === undefined, 'Gemini gets tool schemas it accepts');
ok(seen.gemini.some(x => x.b.contents.some(c => c.parts.some(p => p.functionResponse?.name === 'reminders__add'))), 'Gemini tool results go back with the right name');
// openai connect, compare
r = await call('PUT', '/api/ai/providers/openai', { key: K.openai }); ok(r.body.connected && r.body.model === 'gpt-9-mini', 'OpenAI connects and skips audio/image models');
await call('PUT', '/api/ai/mode', { compare: true, preferred: 'anthropic', allowed: ['anthropic', 'openai'] });
r = await call('POST', '/api/assist', { text: 'Write a summary of the French revolution' });
ok(r.body.brain === 'Claude' && r.body.review?.by === 'ChatGPT models' && r.body.models.some(x => /check/.test(x)), 'second opinion: a different model checks the answer');
// re-test: revoked key is marked failed and no longer used
claudeRevoked = true; r = await call('POST', '/api/ai/providers/anthropic/test'); claudeRevoked = false;
ok(r.status === 400 && !r.body.connected, 're-test of a revoked key fails clearly');
r = await call('GET', '/api/ai'); ok(r.body.providers.find(p => p.id === 'anthropic').status === 'failed', 'a failed provider is not shown as connected');
const before = seen.anthropic.length; r = await call('POST', '/api/assist', { text: 'Write an essay on rivers' }); ok(seen.anthropic.length === before && r.body.brain !== 'Claude', 'a failed provider is never used');
// disconnect
r = await call('DELETE', '/api/ai/providers/anthropic'); ok(r.body.ok && !sqlite.prepare(`SELECT 1 FROM provider_keys WHERE provider='anthropic'`).get(), 'disconnect deletes the stored key');
for (const p of ['gemini', 'openai']) await call('DELETE', '/api/ai/providers/' + p);
r = await call('POST', '/api/assist', { text: 'Write an essay on mountains' }); ok(r.body.brain === 'Orion', 'with every provider removed, Orion keeps working');
// server without secure storage
r = await call('PUT', '/api/ai/providers/openai', { key: K.openai }, { ...env, ENCRYPTION_KEY: undefined }); ok(r.status === 503 && /works fully without/.test(r.body.error), 'no secure storage: refuses to take keys, explains Orion still works');
r = await call('POST', '/api/assist', { text: 'hi' }, { ...env, AI: undefined }); ok(r.body.mode === 'local', 'no model at all: on-device engine still answers');
r = await call('POST', '/api/assist', { text: 'hello there' }, { ...env, AI: { run: async m => { if (m.includes('bge')) return { data: [[1, 0, 0]] }; throw new Error('overloaded'); } } });
ok(r.status === 200 && r.body.mode === 'unavailable' && /try again/i.test(r.body.reason), 'models down: a clear reason and what to do, not a crash');
