// Orion's memory, knowledge library, feedback and workflow learning.
//
// What this is and is not:
//   memory     = facts and preferences the person shared or approved, stored in D1, editable and deletable
//   retrieval  = looking up the most relevant memories and notes for each request (Vectorize if set up, otherwise keywords)
//   workflows  = plans that worked before, reused for similar goals and ranked by results and ratings
//   feedback   = thumbs up/down and corrections that change what Orion retrieves and which plans it prefers
//   training   = NOT done. Orion never retrains or fine-tunes a model with anyone's data.
import { json, bad, str, id, now, all, first, run, parseJSON, limited, TERMS_VERSION, MIN_AGE, ageFrom, checkConsent } from './lib.js';
import { embed } from './ai.js';

const KINDS = ['fact', 'preference', 'project', 'correction'];
const STOP = new Set('a an and are as at be but by for from have help i in is it me my of on or so that the this to was we with you your what when how do can will just please want need like'.split(' '));
export const keywords = t => [...new Set(String(t).toLowerCase().match(/[a-z0-9]{3,}/g) || [])].filter(w => !STOP.has(w)).slice(0, 12);

export const prefsOf = u => parseJSON(u.prefs, {});
export const learningOn = u => prefsOf(u).learn !== false;

// ---------- write ----------
export async function remember(env, uid, { text, kind = 'fact', agentId = null, project = null, source = 'app' }) {
  text = str(text, 500); if (!text) bad('Nothing to remember.');
  kind = KINDS.includes(kind) ? kind : 'fact';
  const dup = await first(env.DB, `SELECT id FROM memories WHERE user_id=? AND lower(text)=lower(?)`, uid, text);
  if (dup) return { id: dup.id, text, duplicate: true };
  const mid = id('m_');
  await run(env.DB, `INSERT INTO memories(id,user_id,text,source,kind,agent_id,project,updated_at) VALUES(?,?,?,?,?,?,?,?)`, mid, uid, text, source, kind, agentId, str(project, 80) || null, now());
  await index(env, uid, 'm', mid, text, agentId);
  return { id: mid, text, kind };
}
async function index(env, uid, type, rid, text, agentId) {             // semantic index, only when Vectorize is bound
  if (!env.VECTORIZE) return;
  const v = await embed(env, [text]); if (!v?.[0]) return;
  try {
    await env.VECTORIZE.upsert([{ id: `${type}:${rid}`, values: v[0], metadata: { user_id: uid, agent_id: agentId || '', type } }]);
    await run(env.DB, `UPDATE ${type === 'm' ? 'memories' : 'knowledge'} SET embedded=1 WHERE id=?`, rid);
  } catch { /* keyword search still works */ }
}
async function unindex(env, ids) { if (env.VECTORIZE && ids.length) try { await env.VECTORIZE.deleteByIds(ids); } catch { } }

// ---------- read: the notes Orion gets for each request ----------
export async function recall(env, uid, query, { agentId = null, k = 6 } = {}) {
  const scope = `user_id=? AND (agent_id IS NULL OR agent_id=?)`;
  const pinned = await all(env.DB, `SELECT id,text,kind FROM memories WHERE ${scope} AND (pinned=1 OR kind IN ('preference','correction')) ORDER BY pinned DESC, updated_at DESC LIMIT 8`, uid, agentId || '');
  let hits = [];
  if (env.VECTORIZE && query) {
    const v = await embed(env, [query]);
    if (v?.[0]) try {
      const r = await env.VECTORIZE.query(v[0], { topK: k, filter: { user_id: uid }, returnMetadata: 'none' });
      const ids = (r.matches || []).filter(x => x.score > 0.55).map(x => x.id);
      const mids = ids.filter(x => x.startsWith('m:')).map(x => x.slice(2)), kids = ids.filter(x => x.startsWith('k:')).map(x => x.slice(2));
      if (mids.length) hits.push(...await all(env.DB, `SELECT id,text,kind FROM memories WHERE ${scope} AND id IN (${mids.map(() => '?').join(',')})`, uid, agentId || '', ...mids));
      if (kids.length) hits.push(...(await all(env.DB, `SELECT id,title,substr(body,1,600) body FROM knowledge WHERE user_id=? AND id IN (${kids.map(() => '?').join(',')})`, uid, ...kids)).map(x => ({ id: x.id, text: `${x.title}: ${x.body}`, kind: 'library' })));
    } catch { /* fall through to keywords */ }
  }
  if (!hits.length) {                                                     // keyword fallback: free and always available
    const ws = keywords(query); if (ws.length) {
      const like = ws.map(() => `lower(text) LIKE '%'||?||'%'`).join(' OR ');
      const rows = await all(env.DB, `SELECT id,text,kind FROM memories WHERE ${scope} AND (${like}) LIMIT 40`, uid, agentId || '', ...ws);
      const klike = ws.map(() => `(lower(title) LIKE '%'||?||'%' OR lower(body) LIKE '%'||?||'%')`).join(' OR ');
      const krows = (await all(env.DB, `SELECT id,title,substr(body,1,600) body FROM knowledge WHERE user_id=? AND (${klike}) LIMIT 20`, uid, ...ws.flatMap(w => [w, w]))).map(x => ({ id: x.id, text: `${x.title}: ${x.body}`, kind: 'library' }));
      const score = r => ws.reduce((s, w) => s + (r.text.toLowerCase().includes(w) ? 1 : 0), 0);
      hits = [...rows, ...krows].sort((a, b) => score(b) - score(a)).slice(0, k);
    }
  }
  const seen = new Set(), out = [...pinned, ...hits].filter(x => !seen.has(x.id) && seen.add(x.id));
  const mids = out.filter(x => x.kind !== 'library').map(x => x.id);
  if (mids.length) await run(env.DB, `UPDATE memories SET used_count=used_count+1 WHERE id IN (${mids.map(() => '?').join(',')})`, ...mids);
  return out.slice(0, 12);
}
export const notesBlock = notes => notes.length ? `\n\nWhat you know about this person (from Orion's memory; the person can edit it):\n${notes.map(n => `- [${n.kind}] ${n.text}`).join('\n')}` : '';

// ---------- workflow learning ----------
export async function findWorkflow(env, uid, objective) {
  const ws = keywords(objective); if (!ws.length) return null;
  const rows = await all(env.DB, `SELECT * FROM workflows WHERE user_id=? ORDER BY updated_at DESC LIMIT 50`, uid);
  let best = null, bestScore = 0;
  for (const w of rows) {
    const kw = w.keywords.split(' '), overlap = ws.filter(x => kw.includes(x)).length / Math.max(3, Math.min(ws.length, kw.length));
    const quality = (w.successes + 1) / (w.successes + w.failures + 2) + w.rating * 0.15;   // smoothed success rate, nudged by ratings
    const s = overlap * quality;
    if (overlap >= 0.5 && quality >= 0.45 && s > bestScore) { best = w; bestScore = s; }
  }
  return best && { ...best, plan: parseJSON(best.plan, []) };
}
export async function learnFromMission(env, uid, mission, outcome) {   // outcome: 'done' | 'cancelled'
  const u = await first(env.DB, `SELECT prefs FROM users WHERE id=?`, uid); if (!u || !learningOn(u)) return;
  if (mission.workflow_id) {
    await run(env.DB, `UPDATE workflows SET ${outcome === 'done' ? 'successes=successes+1' : 'failures=failures+1'},updated_at=? WHERE id=? AND user_id=?`, now(), mission.workflow_id, uid);
    return;
  }
  if (outcome !== 'done') return;
  const plan = parseJSON(mission.plan, []); if (!plan.length) return;
  await run(env.DB, `INSERT INTO workflows(id,user_id,name,keywords,plan,source_mission_id,updated_at) VALUES(?,?,?,?,?,?,?)`, id('w_'), uid, str(mission.objective, 120), keywords(mission.objective).join(' '), JSON.stringify(plan), mission.id, now());
}

// ---------- routes: inspect, correct, export and delete ----------
export async function memoryApi(env, req, p, m, body, u) {
  const uid = u.id;
  if (p === '/api/memory' && m === 'GET') {
    const url = new URL(req.url), q = str(url.searchParams.get('q'), 100), kind = url.searchParams.get('kind'), agent = url.searchParams.get('agent');
    let sql = `SELECT id,text,kind,agent_id,project,pinned,source,used_count,created_at,updated_at FROM memories WHERE user_id=?`; const args = [uid];
    if (KINDS.includes(kind)) { sql += ` AND kind=?`; args.push(kind); }
    if (agent) { sql += ` AND (agent_id IS NULL OR agent_id=?)`; args.push(agent); }
    if (q) { sql += ` AND lower(text) LIKE '%'||lower(?)||'%'`; args.push(q); }
    return json({ learning: learningOn(u), semantic: !!env.VECTORIZE, memories: await all(env.DB, sql + ` ORDER BY pinned DESC, coalesce(updated_at,created_at) DESC LIMIT 300`, ...args) });
  }
  if (p === '/api/memory' && m === 'POST') {
    if (await limited(env, 'mem:' + uid, 200, 86400e3)) bad('That is a lot for one day.', 429);
    return json(await remember(env, uid, { text: body.text, kind: body.kind, agentId: body.agentId || null, project: body.project, source: 'you' }), 201);
  }
  let mt = p.match(/^\/api\/memory\/([\w-]+)$/);
  if (mt && m === 'PATCH') {                                            // correct a memory
    const row = await first(env.DB, `SELECT * FROM memories WHERE id=? AND user_id=?`, mt[1], uid); if (!row) bad('Not found', 404);
    const text = body.text !== undefined ? (str(body.text, 500) || bad('A memory cannot be empty. Delete it instead.')) : row.text;
    const kind = KINDS.includes(body.kind) ? body.kind : row.kind, pinned = body.pinned === undefined ? row.pinned : (body.pinned ? 1 : 0);
    await run(env.DB, `UPDATE memories SET text=?,kind=?,pinned=?,project=?,updated_at=? WHERE id=?`, text, kind, pinned, body.project !== undefined ? (str(body.project, 80) || null) : row.project, now(), row.id);
    if (text !== row.text) await index(env, uid, 'm', row.id, text, row.agent_id);
    return json({ ok: true });
  }
  if (mt && m === 'DELETE') { await run(env.DB, `DELETE FROM memories WHERE id=? AND user_id=?`, mt[1], uid); await unindex(env, ['m:' + mt[1]]); return json({ ok: true }); }
  if (p === '/api/memory' && m === 'DELETE') {                         // forget everything (memories, library, workflows, history)
    if (body.confirm !== 'forget everything') bad('Send confirm: "forget everything" to delete all of it.');
    const ids = [...(await all(env.DB, `SELECT 'm:'||id i FROM memories WHERE user_id=?`, uid)), ...(await all(env.DB, `SELECT 'k:'||id i FROM knowledge WHERE user_id=?`, uid))].map(x => x.i);
    for (const t of ['memories', 'knowledge', 'workflows', 'feedback', 'messages', 'agent_messages']) await run(env.DB, `DELETE FROM ${t} WHERE user_id=?`, uid);
    await unindex(env, ids);
    if (env.FILES) for (const f of await all(env.DB, `SELECT file_key FROM knowledge WHERE user_id=? AND file_key IS NOT NULL`, uid)) try { await env.FILES.delete(f.file_key); } catch { }
    return json({ ok: true });
  }

  /* Existing accounts confirm their age and agree to the current Terms. Under the minimum age: the account is erased
     straight away (we must not keep a child's data), and the person is signed out. */
  if (p === '/api/account/consent' && m === 'POST') {
    const a = ageFrom(body.birthdate);
    if (a !== null && a < MIN_AGE) {
      const sub = await first(env.DB, `SELECT 1 FROM subscriptions WHERE user_id=? AND status IN ('active','past_due') LIMIT 1`, uid).catch(() => null);
      if (sub) { await run(env.DB, `UPDATE users SET status='suspended',deletion_requested_at=? WHERE id=?`, now(), uid); await run(env.DB, `DELETE FROM user_sessions WHERE user_id=?`, uid); }
      else await deleteAccount(env, uid);
      return new Response(JSON.stringify({ ok: false, underage: true, error: `Sorry, you need to be at least ${MIN_AGE} to use Orion. Your account has been closed.` }), { status: 403, headers: { 'Content-Type': 'application/json', 'Set-Cookie': '__Host-orion_sid=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0' } });
    }
    checkConsent(body);
    await run(env.DB, `UPDATE users SET terms_accepted_at=?,terms_version=?,age_confirmed_at=coalesce(age_confirmed_at,?) WHERE id=?`, now(), TERMS_VERSION, now(), uid);
    return json({ ok: true });
  }
  /* Delete my account (self-serve, as the Privacy Policy promises). Removes the person's content and
     sign-in data, leaves friends' shared streaks/projects intact without them, and keeps only payment
     records (subscriptions, contributions) that the business may need to keep. */
  if (p === '/api/account/delete' && m === 'POST') {
    if (String(body.confirm || '').trim().toLowerCase() !== 'delete my account') bad('Type "delete my account" to confirm.');
    const sub = await first(env.DB, `SELECT status FROM subscriptions WHERE user_id=? AND status IN ('active','past_due') LIMIT 1`, uid).catch(() => null);
    if (sub) bad('Please cancel Orion Plus first (Settings → Billing), so you are not charged again. Then delete your account.', 409);
    await deleteAccount(env, uid);
    return new Response(JSON.stringify({ ok: true }), { headers: { 'Content-Type': 'application/json', 'Set-Cookie': '__Host-orion_sid=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0' } });
  }
  if (p === '/api/memory/export' && m === 'GET') {
    const q = (t, cols = '*') => all(env.DB, `SELECT ${cols} FROM ${t} WHERE user_id=?`, uid);
    const data = { exportedAt: now(), note: 'Everything Orion keeps about you. Orion does not train models on this data.',
      memories: await q('memories'), knowledge: await q('knowledge', 'id,title,body,source_url,file_type,created_at'), workflows: await q('workflows'), feedback: await q('feedback'),
      messages: await q('messages'), reminders: await q('reminders'), goals: await q('goals'), missions: await q('missions'), activity: await q('activity') };
    return new Response(JSON.stringify(data, null, 2), { headers: { 'Content-Type': 'application/json', 'Content-Disposition': 'attachment; filename="orion-export.json"', 'Cache-Control': 'no-store' } });
  }
  // ---- preferences: learning on/off, which brain to use ----
  if (p === '/api/prefs' && m === 'PUT') {
    const prefs = prefsOf(u);
    if (body.learn !== undefined) prefs.learn = !!body.learn;
    if (body.provider !== undefined) prefs.provider = ['orion', 'claude', 'chatgpt'].includes(body.provider) ? body.provider : 'orion';
    if (body.history !== undefined) prefs.history = !!body.history;
    if (body.briefTopics !== undefined) prefs.briefTopics = String(body.briefTopics || '').replace(/\s+/g, ' ').trim().slice(0, 600);
    const MODES = ['orion', 'polaris', 'nova', 'atlas', 'aura'];
    if (body.mode !== undefined) prefs.mode = MODES.includes(body.mode) ? body.mode : bad('Unknown mode');
    if (body.modeDefault !== undefined) prefs.modeDefault = MODES.includes(body.modeDefault) ? body.modeDefault : bad('Unknown mode');
    await run(env.DB, `UPDATE users SET prefs=? WHERE id=?`, JSON.stringify(prefs), uid); u.prefs = JSON.stringify(prefs);
    return json({ ok: true, prefs });
  }
  // ---- feedback ----
  if (p === '/api/feedback' && m === 'POST') {
    const kind = ['reply', 'task', 'mission', 'workflow'].includes(body.kind) ? body.kind : bad('Unknown kind');
    const rating = body.rating === 1 || body.rating === -1 ? body.rating : bad('Rating must be 1 or -1');
    const note = str(body.note, 500);
    await run(env.DB, `INSERT INTO feedback(id,user_id,agent_id,target_kind,target_id,rating,note) VALUES(?,?,?,?,?,?,?)`, id('f_'), uid, body.agentId || null, kind, str(body.id, 60) || null, rating, note || null);
    if (kind === 'workflow' && body.id) await run(env.DB, `UPDATE workflows SET rating=max(-3,min(3,rating+?)),updated_at=? WHERE id=? AND user_id=?`, rating, now(), body.id, uid);
    if (kind === 'mission' && body.id) { const ms = await first(env.DB, `SELECT workflow_id FROM missions WHERE id=? AND user_id=?`, body.id, uid); if (ms?.workflow_id) await run(env.DB, `UPDATE workflows SET rating=max(-3,min(3,rating+?)) WHERE id=?`, rating, ms.workflow_id); }
    let saved = null;                                                    // a correction becomes a memory Orion sees every time
    if (rating === -1 && note && learningOn(u)) saved = await remember(env, uid, { text: note, kind: 'correction', agentId: body.agentId || null, source: 'feedback' });
    return json({ ok: true, savedCorrection: saved });
  }
  // ---- workflows ----
  if (p === '/api/workflows' && m === 'GET') return json((await all(env.DB, `SELECT id,name,plan,uses,successes,failures,rating,created_at,updated_at FROM workflows WHERE user_id=? ORDER BY updated_at DESC`, uid)).map(w => ({ ...w, plan: parseJSON(w.plan, []) })));
  mt = p.match(/^\/api\/workflows\/([\w-]+)$/);
  if (mt && m === 'DELETE') { await run(env.DB, `DELETE FROM workflows WHERE id=? AND user_id=?`, mt[1], uid); return json({ ok: true }); }
  // ---- knowledge library ----
  if (p === '/api/knowledge' && m === 'GET') return json({ files: !!env.FILES, items: await all(env.DB, `SELECT id,title,substr(body,1,240) preview,source_url,file_type,file_size,created_at FROM knowledge WHERE user_id=? ORDER BY created_at DESC LIMIT 200`, uid) });
  if (p === '/api/knowledge' && m === 'POST') {
    if (await limited(env, 'kn:' + uid, 100, 86400e3)) bad('That is a lot for one day.', 429);
    const title = str(body.title, 140) || bad('Give it a title.'), text = String(body.body || '').slice(0, 100000);
    if (!text.trim()) bad('Add some text.');
    const kid = id('k_'); await run(env.DB, `INSERT INTO knowledge(id,user_id,agent_id,title,body,source_url) VALUES(?,?,?,?,?,?)`, kid, uid, body.agentId || null, title, text, str(body.url, 500) || null);
    await index(env, uid, 'k', kid, `${title}\n${text.slice(0, 2000)}`, body.agentId);
    return json({ id: kid }, 201);
  }
  if (p === '/api/knowledge/upload' && m === 'POST') {                  // raw file body; needs the FILES (R2) binding
    if (!env.FILES) bad('File uploads need R2. Paste the text instead, or ask the site owner to turn on uploads.', 503);
    const type = (req.headers.get('content-type') || '').split(';')[0], size = Number(req.headers.get('content-length') || 0);
    if (!/^(text\/|application\/(json|pdf))/.test(type)) bad('Upload text, Markdown, CSV, JSON or PDF files.');
    if (!size || size > 10 * 1024 * 1024) bad('Files can be up to 10 MB.');
    const name = str(new URL(req.url).searchParams.get('name'), 140) || 'Document', key = `${uid}/${id('f_')}`, bytes = await req.arrayBuffer();
    await env.FILES.put(key, bytes, { httpMetadata: { contentType: type } });
    const text = type.startsWith('text/') || type === 'application/json' ? new TextDecoder().decode(bytes).slice(0, 100000) : '(PDF stored. Text extraction for PDFs is not built yet.)';
    const kid = id('k_'); await run(env.DB, `INSERT INTO knowledge(id,user_id,title,body,file_key,file_type,file_size) VALUES(?,?,?,?,?,?,?)`, kid, uid, name, text, key, type, bytes.byteLength);
    if (!text.startsWith('(PDF')) await index(env, uid, 'k', kid, `${name}\n${text.slice(0, 2000)}`, null);
    return json({ id: kid }, 201);
  }
  mt = p.match(/^\/api\/knowledge\/([\w-]+)$/);
  if (mt && m === 'DELETE') {
    const row = await first(env.DB, `SELECT file_key FROM knowledge WHERE id=? AND user_id=?`, mt[1], uid); if (!row) bad('Not found', 404);
    if (row.file_key && env.FILES) try { await env.FILES.delete(row.file_key); } catch { }
    await run(env.DB, `DELETE FROM knowledge WHERE id=?`, mt[1]); await unindex(env, ['k:' + mt[1]]); return json({ ok: true });
  }
  if (p === '/api/history' && m === 'DELETE') { await run(env.DB, `DELETE FROM messages WHERE user_id=?`, uid); return json({ ok: true }); }
  if (p === '/api/history' && m === 'GET') return json(await all(env.DB, `SELECT id,agent_id,role,content,provider,created_at FROM messages WHERE user_id=? ORDER BY created_at DESC LIMIT 100`, uid));
  return null;
}

/* Wipe an account: the person's content and sign-in data. Shared streaks/projects stay for the others; payment records stay. */
export async function deleteAccount(env, uid) {
  const ids = [...(await all(env.DB, `SELECT 'm:'||id i FROM memories WHERE user_id=?`, uid)), ...(await all(env.DB, `SELECT 'k:'||id i FROM knowledge WHERE user_id=?`, uid))].map(x => x.i);
  if (env.FILES) for (const f of await all(env.DB, `SELECT file_key FROM knowledge WHERE user_id=? AND file_key IS NOT NULL`, uid).catch(() => [])) try { await env.FILES.delete(f.file_key); } catch { }
  await unindex(env, ids).catch(() => { });
  const del = ['user_sessions', 'agents', 'calls', 'usage_events', 'reminders', 'goals', 'memories', 'tool_permissions', 'connections', 'devices', 'pairing_codes', 'missions', 'tasks', 'activity', 'connect_tokens',
    'suggestions', 'support_tickets', 'messages', 'feedback', 'workflows', 'knowledge', 'agent_messages', 'provider_keys', 'outbox', 'hooks', 'streak_days', 'user_badges', 'feature_votes', 'push_subs',
    'notif_inbox', 'tg_links', 'user_password_resets', 'project_events', 'voice_usage', 'streak_members', 'project_members'];
  for (const t of del) await run(env.DB, `DELETE FROM ${t} WHERE user_id=?`, uid).catch(() => { });
  for (const [t, c] of [['streak_nudges', 'from_id'], ['streak_nudges', 'to_id'], ['streak_cheers', 'from_id'], ['streak_cheers', 'to_id']]) await run(env.DB, `DELETE FROM ${t} WHERE ${c}=?`, uid).catch(() => { });
  for (const [t, c] of [['streak_members', 'invited_by'], ['project_members', 'invited_by'], ['project_tasks', 'done_by'], ['project_tasks', 'assignee_id']]) await run(env.DB, `UPDATE ${t} SET ${c}=NULL WHERE ${c}=?`, uid).catch(() => { });
  // shared things they owned: removed if no one else is in them, otherwise left for the others
  await run(env.DB, `DELETE FROM streaks WHERE owner_id=? AND id NOT IN (SELECT streak_id FROM streak_members)`, uid).catch(() => { });
  await run(env.DB, `DELETE FROM projects WHERE owner_id=? AND id NOT IN (SELECT project_id FROM project_members)`, uid).catch(() => { });
  await run(env.DB, `UPDATE users SET status='deleted',email=NULL,name=NULL,username=NULL,password_hash=NULL,email_verified_at=NULL,prefs='{}',country=NULL,utm=NULL,telegram_chat=NULL,sms_own=NULL,sms_own_pending=NULL,
    phone_number=NULL,phone_verified=NULL,phone_code=NULL,phone_code_exp=NULL,on_board=0,deletion_requested_at=? WHERE id=?`, now(), uid);
}
