// Connected Intelligence: optional AI providers a person can connect with their own API key.
//
// Rules this file enforces:
//   - Orion never needs any of this. Mode "orion" (the default) uses Orion's own models only.
//   - Keys are tested with a real request before they are saved, and a provider is "connected" only after a test succeeds.
//   - Keys are encrypted with AES-GCM before they reach the database, are never returned to the browser,
//     and are scrubbed from every error message and log line.
//   - Private notes (memories) go to an outside provider only if the person turned that on.
import { json, bad, str, now, all, first, run, parseJSON, limited, encryptText, decryptText, HttpError } from './lib.js';

export const PROVIDERS = {
  anthropic: { name: 'Claude', maker: 'Anthropic', keysUrl: 'https://platform.claude.com/settings/keys', console: 'Claude Console', billingUrl: 'https://platform.claude.com/settings/billing',
    enables: 'Careful writing, long documents and step-by-step reasoning.', strengths: ['writing', 'reasoning', 'long'], keyLooks: /^sk-ant-/ },
  openai: { name: 'ChatGPT models', maker: 'OpenAI', keysUrl: 'https://platform.openai.com/api-keys', console: 'OpenAI Platform', billingUrl: 'https://platform.openai.com/settings/organization/billing',
    enables: 'Fast all-round answers, tools and structured planning.', strengths: ['general', 'tools', 'json'], keyLooks: /^sk-(?!ant-)/ },
  gemini: { name: 'Gemini', maker: 'Google', keysUrl: 'https://aistudio.google.com/apikey', console: 'Google AI Studio', billingUrl: 'https://aistudio.google.com/',
    enables: 'Very long context and quick research summaries.', strengths: ['long', 'research', 'general'], keyLooks: /^AIza|^[A-Za-z0-9_-]{30,}$/ }
};
const ORDER = ['anthropic', 'openai', 'gemini'];

export const scrub = (s, key) => String(s || '').split(key || '\u0000').join('[key]').replace(/sk-[A-Za-z0-9_-]{8,}|AIza[0-9A-Za-z_-]{20,}/g, '[key]').slice(0, 300);

// ---------- talking to each provider ----------
const TO = 20000;
/* Every provider's own model list is read live, so newly released models show up and retired ones disappear
   without an Orion update. Orion then picks a sensible default (a fast, capable, current model) and the person can change it. */
const SKIP = /(audio|realtime|tts|transcribe|search|image|embedding|moderation|vision|instruct|codex|computer|live|aqa|learnlm|\d{4}-\d{2}-\d{2}|-\d{3}$)/;
async function availableModels(provider, key) {
  if (provider === 'anthropic') {
    const r = await fetch('https://api.anthropic.com/v1/models?limit=100', { headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01' }, signal: AbortSignal.timeout(TO) });
    if (!r.ok) return { status: r.status, text: await r.text() };
    const ids = ((await r.json()).data || []).map(m => ({ id: m.id, name: m.display_name || m.id }));            // newest first
    return { models: ids, pick: (ids.find(i => /sonnet/.test(i.id)) || ids.find(i => /haiku/.test(i.id)) || ids[0])?.id };
  }
  if (provider === 'openai') {
    const r = await fetch('https://api.openai.com/v1/models', { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(TO) });
    if (!r.ok) return { status: r.status, text: await r.text() };
    const ms = ((await r.json()).data || []).filter(m => /^(gpt-\d|o\d)/.test(m.id) && !SKIP.test(m.id) && !/preview|nano|-pro\b/.test(m.id)).sort((a, b) => (b.created || 0) - (a.created || 0));
    const pick = ms.find(m => /terra/.test(m.id)) || ms.find(m => /mini/.test(m.id)) || ms.find(m => /sol/.test(m.id)) || ms[0];
    return { models: ms.slice(0, 12).map(m => ({ id: m.id, name: m.id })), pick: pick?.id };
  }
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': key }, signal: AbortSignal.timeout(TO) });
  if (!r.ok) return { status: r.status, text: await r.text() };
  const ver = n => parseFloat((n.match(/gemini-([\d.]+)/) || [])[1] || 0);
  const ms = ((await r.json()).models || []).map(m => ({ id: m.name.replace('models/', ''), name: m.displayName || m.name, methods: m.supportedGenerationMethods || [] }))
    .filter(m => m.methods.includes('generateContent') && /^gemini-/.test(m.id) && !SKIP.test(m.id) && !/preview|exp|lite|tts/.test(m.id)).sort((a, b) => ver(b.id) - ver(a.id));
  const pick = ms.find(m => /flash/.test(m.id)) || ms[0];
  return { models: ms.slice(0, 12).map(({ id, name }) => ({ id, name })), pick: pick?.id };
}
async function listModels(provider, key) { const r = await availableModels(provider, key); return r.status ? r : { model: r.pick }; }
/* a stored model was retired by the provider: pick its current replacement and remember it */
export async function healModel(env, uid, provider, key) {
  try { const r = await availableModels(provider, key); if (r.status || !r.pick) return null;
    await run(env.DB, `UPDATE provider_keys SET model=?,updated_at=? WHERE user_id=? AND provider=?`, r.pick, now(), uid, provider); return r.pick; } catch { return null; }
}
// a real one-word request: proves the key works AND that the account can actually run a model (billing, quota)
async function ping(provider, key, model) {
  const { complete } = await import('./ai.js');
  return complete({ provider, id: model, key }, 'Reply with the single word: ready', [{ role: 'user', content: 'ready?' }], [], 8, false);
}
function explain(provider, status, text) {
  const P = PROVIDERS[provider], t = String(text || '').toLowerCase();
  if (status === 401 || /invalid.*key|incorrect api key|api key not valid|authentication/.test(t)) return `${P.maker} didn't accept that key. Copy the whole key again from ${P.console} and make sure it hasn't been deleted.`;
  if (status === 402 || /credit|billing|insufficient_quota|quota|payment/.test(t)) return `The key is real, but the ${P.maker} account has no credit yet. Add billing in ${P.console}, then test again.`;
  if (status === 403 || /permission|not allowed|forbidden/.test(t)) return `${P.maker} says this key isn't allowed to use its models. Check the key's permissions or project in ${P.console}.`;
  if (status === 429) return `${P.maker} is rate-limiting this key right now. Wait a minute and test again.`;
  if (status === 404) return `${P.maker} couldn't find a model for this key. Make sure the key belongs to an account with model access.`;
  if (!status) return `Couldn't reach ${P.maker}. Check your connection and try again.`;
  return `${P.maker} returned an error (${status}). Try again in a moment.`;
}
export async function testKey(provider, key) {
  try {
    const lm = await listModels(provider, key);
    if (lm.status) return { ok: false, error: explain(provider, lm.status, scrub(lm.text, key)) };
    if (!lm.model) return { ok: false, error: explain(provider, 404) };
    await ping(provider, key, lm.model);
    return { ok: true, model: lm.model };
  } catch (e) {
    const st = Number((String(e.message).match(/ (\d{3}):/) || [])[1]) || 0;
    return { ok: false, error: explain(provider, st, scrub(e.message, key)) };
  }
}

// ---------- routing: which outside models, if any, may answer this request ----------
export const aiPrefs = u => { const a = parseJSON(u.prefs, {}).ai || {}; return { mode: ['orion', 'enhanced', 'custom'].includes(a.mode) ? a.mode : 'orion', preferred: a.preferred || null, allowed: Array.isArray(a.allowed) ? a.allowed : ORDER, shareMemory: !!a.shareMemory, showModels: a.showModels !== false, compare: !!a.compare }; };
async function connectedKeys(env, uid) {
  if (!env.ENCRYPTION_KEY) return [];
  const rows = await all(env.DB, `SELECT provider,key_enc,model FROM provider_keys WHERE user_id=? AND status='connected'`, uid);
  const out = [];
  for (const r of rows) try { out.push({ provider: r.provider, id: r.model, key: await decryptText(env, r.key_enc), label: PROVIDERS[r.provider]?.name || r.provider, external: true }); } catch { /* unreadable key: skip, never break Orion */ }
  return out;
}
// need: {tools, json, light, text}. Returns {external:[models...], orionFirst:boolean, shareMemory}
export async function route(env, u, need = {}) {
  const pr = aiPrefs(u);
  if (pr.mode === 'orion') return { external: [], orionFirst: true, shareMemory: false, prefs: pr };
  let ext = await connectedKeys(env, u.id);
  if (!ext.length) return { external: [], orionFirst: true, shareMemory: false, prefs: pr };
  if (pr.mode === 'custom') {
    ext = ext.filter(m => pr.allowed.includes(m.provider)).sort((a, b) => (b.provider === pr.preferred) - (a.provider === pr.preferred) || ORDER.indexOf(a.provider) - ORDER.indexOf(b.provider));
    return { external: ext, orionFirst: false, shareMemory: pr.shareMemory, prefs: pr };
  }
  // enhanced: Orion picks. Outside models for bigger asks, Orion's own for quick ones.
  const t = String(need.text || ''), big = need.json || t.length > 280 || /\b(write|draft|essay|analy[sz]e|compare|plan|strategy|explain|summari[sz]e|code|research|review|rewrite|proposal|report)\b/i.test(t);
  const want = /\b(long|document|pdf|research|summari[sz]e)\b/i.test(t) ? 'long' : /\b(write|draft|essay|rewrite|explain|reason|why)\b/i.test(t) ? 'writing' : need.tools ? 'tools' : 'general';
  ext.sort((a, b) => (PROVIDERS[b.provider].strengths.includes(want)) - (PROVIDERS[a.provider].strengths.includes(want)) || ORDER.indexOf(a.provider) - ORDER.indexOf(b.provider));
  return { external: ext, orionFirst: !big, shareMemory: pr.shareMemory, prefs: pr };
}

// ---------- routes ----------
export async function aiApi(env, req, p, m, body, u) {
  const uid = u.id;
  if (p === '/api/ai' && m === 'GET') {
    const rows = await all(env.DB, `SELECT provider,key_hint,status,model,verified_at,last_error,updated_at FROM provider_keys WHERE user_id=?`, uid);
    return json({ ready: true, native: env.AI ? 'workers-ai' : 'on-device', secureStorage: !!env.ENCRYPTION_KEY, prefs: aiPrefs(u),
      providers: ORDER.map(id => { const r = rows.find(x => x.provider === id), P = PROVIDERS[id]; return { id, name: P.name, maker: P.maker, enables: P.enables, keysUrl: P.keysUrl, billingUrl: P.billingUrl, console: P.console,
        status: r ? r.status : 'not_connected', connected: r?.status === 'connected', hint: r?.key_hint || null, model: r?.status === 'connected' ? r.model : null, verifiedAt: r?.verified_at || null, error: r?.last_error || null }; }) });
  }
  if (p === '/api/ai/mode' && m === 'PUT') {
    const prefs = parseJSON(u.prefs, {}), a = prefs.ai || {};
    if (body.mode !== undefined) a.mode = ['orion', 'enhanced', 'custom'].includes(body.mode) ? body.mode : bad('Mode must be orion, enhanced or custom.');
    if (body.preferred !== undefined) a.preferred = body.preferred === null || ORDER.includes(body.preferred) ? body.preferred : bad('Unknown provider');
    if (body.allowed !== undefined) a.allowed = (Array.isArray(body.allowed) ? body.allowed : []).filter(x => ORDER.includes(x));
    for (const k of ['shareMemory', 'showModels', 'compare']) if (body[k] !== undefined) a[k] = !!body[k];
    prefs.ai = a; await run(env.DB, `UPDATE users SET prefs=? WHERE id=?`, JSON.stringify(prefs), uid); u.prefs = JSON.stringify(prefs);
    return json({ ok: true, prefs: aiPrefs(u) });
  }
  const mm = p.match(/^\/api\/ai\/providers\/(anthropic|openai|gemini)\/models?$/);
  if (mm) {                                                          // see the provider's current models, and pick one
    const row = await first(env.DB, `SELECT key_enc,model FROM provider_keys WHERE user_id=? AND provider=? AND status='connected'`, uid, mm[1]);
    if (!row) bad(`${PROVIDERS[mm[1]].name} isn't connected.`, 404);
    const key = await decryptText(env, row.key_enc), r = await availableModels(mm[1], key);
    if (r.status) bad(explain(mm[1], r.status, scrub(r.text, key)), 400);
    if (m === 'GET') return json({ current: row.model, recommended: r.pick, models: r.models });
    if (m === 'PUT') {
      const want = str(body.model, 120); if (!r.models.some(x => x.id === want)) bad('Pick one of the models listed for your account.');
      await run(env.DB, `UPDATE provider_keys SET model=?,updated_at=? WHERE user_id=? AND provider=?`, want, now(), uid, mm[1]);
      return json({ ok: true, model: want });
    }
  }
  const mt = p.match(/^\/api\/ai\/providers\/(anthropic|openai|gemini)(\/test)?$/);
  if (!mt) return null;
  const provider = mt[1], P = PROVIDERS[provider];
  if (m === 'DELETE') {                                              // disconnect and delete the stored key
    await run(env.DB, `DELETE FROM provider_keys WHERE user_id=? AND provider=?`, uid, provider);
    const prefs = parseJSON(u.prefs, {}); if (prefs.ai?.preferred === provider) { prefs.ai.preferred = null; await run(env.DB, `UPDATE users SET prefs=? WHERE id=?`, JSON.stringify(prefs), uid); }
    await run(env.DB, `INSERT INTO activity(user_id,kind,detail) VALUES(?,?,?)`, uid, 'disconnected', JSON.stringify({ provider: P.name, keyDeleted: true }));
    return json({ ok: true });
  }
  if (!env.ENCRYPTION_KEY) bad('Secure key storage is not set up on this Orion server yet, so keys cannot be saved. Orion works fully without them.', 503);
  if (await limited(env, 'aikey:' + uid, 12, 3600e3)) bad('Too many tries. Wait a little while before testing again.', 429);
  let key;
  if (mt[2] && m === 'POST') {                                       // test the key we already have
    const r = await first(env.DB, `SELECT key_enc FROM provider_keys WHERE user_id=? AND provider=?`, uid, provider); if (!r) bad(`${P.name} isn't connected.`, 404);
    key = await decryptText(env, r.key_enc);
  } else if (!mt[2] && m === 'PUT') {
    key = String(body.key || '').trim().replace(/^["']|["']$/g, '');
    if (!key) bad(`Paste your ${P.maker} API key.`);
    if (/\s/.test(key) || key.length < 20 || key.length > 300) bad("That doesn't look like a complete API key. Copy it again and paste the whole thing.");
    for (const [other, O] of Object.entries(PROVIDERS)) if (other !== provider && O.keyLooks.test(key) && !P.keyLooks.test(key)) bad(`That looks like ${/^[AEIOU]/.test(O.maker) ? "an" : "a"} ${O.maker} key. Paste it under ${O.name} instead.`);
  } else bad('Not found', 404);
  const t = await testKey(provider, key);
  if (!t.ok) {
    if (mt[2]) await run(env.DB, `UPDATE provider_keys SET status='failed',last_error=?,updated_at=? WHERE user_id=? AND provider=?`, t.error, now(), uid, provider);
    return json({ ok: false, connected: false, error: t.error }, 400);       // a new key that fails is never saved
  }
  if (!mt[2]) await run(env.DB, `INSERT INTO provider_keys(user_id,provider,key_enc,key_hint,status,model,verified_at,updated_at) VALUES(?,?,?,?,'connected',?,?,?)
     ON CONFLICT(user_id,provider) DO UPDATE SET key_enc=excluded.key_enc,key_hint=excluded.key_hint,status='connected',model=excluded.model,verified_at=excluded.verified_at,last_error=NULL,updated_at=excluded.updated_at`,
    uid, provider, await encryptText(env, key), key.slice(-4), t.model, now(), now());
  else await run(env.DB, `UPDATE provider_keys SET status='connected',model=?,verified_at=?,last_error=NULL,updated_at=? WHERE user_id=? AND provider=?`, t.model, now(), now(), uid, provider);
  await run(env.DB, `INSERT INTO activity(user_id,kind,detail) VALUES(?,?,?)`, uid, 'connected', JSON.stringify({ provider: P.name }));
  return json({ ok: true, connected: true, model: t.model, message: `${P.name} is connected. Orion tested it and it works.` });
}
