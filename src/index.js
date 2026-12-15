import { billingWebhook, sendRenewalNotices } from './billing.js';
import { VOICES, speak } from './voice.js';
// Orion on Cloudflare: one Worker serves the website (static assets), the API, the admin API and the Claude/ChatGPT connector.
import { json, bad, str, id, now, addMs, all, first, run, setCookie, sha256, token, emailOk, parseJSON, limited, ipHash, clientIp, makeRef, encryptText, HttpError, sendMail } from './lib.js';
import { userApi, deviceApi, welcomeEmail } from './api.js';
import { adminApi } from './admin.js';
import { mcp } from './mcp.js';
import { i18nApi } from './i18n.js';
import { sendDueEmails } from './mailer.js';
import { sendDueReminders, telegramHook, pushTo } from './notify.js';
import { sendStreakEvening } from './streaks.js';
import { TOOL, execute, log } from './tools.js';

const CATS = ['New Features', 'AI Intelligence', 'Voice and Calling', 'Orb and Visual Design', 'Memory and Personalization', 'Integrations', 'Bug Reports', 'Other'];
const VPROFILE = { aria: 'warm and clear', atlas: 'calm and low', nova: 'bright and upbeat', sage: 'measured and precise' };
const SEC = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'DENY', 'Strict-Transport-Security': 'max-age=31536000; includeSubDomains' };

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), p = url.pathname;
    try {
      let res;
      if (p === '/mcp' || p.startsWith('/mcp/')) res = await mcp(req, env, url);
      else if (p.startsWith('/admin/api/')) res = await adminApi(req, env, url);
      else if (p.startsWith('/api/device/')) {        // the extension and companion authenticate with a device token, not cookies, so open CORS is safe here
        const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'POST' };
        if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
        res = await deviceApi(req, env, url).catch(e => { if (e instanceof HttpError) return json({ error: e.message }, e.status); throw e; });
        res = new Response(res.body, res); for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
      }
      else if (p.startsWith('/api/')) res = (await publicApi(req, env, url, ctx)) || await userApi(req, env, url, ctx);
      else res = await env.ASSETS.fetch(req);
      const out = new Response(res.body, res); for (const [k, v] of Object.entries(SEC)) out.headers.set(k, v); return out;
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message, ...(e.extra || {}) }, e.status, SEC);
      console.error(e); return json({ error: 'Something went wrong. Please try again.' }, 500, SEC);
    }
  },
  // Background engine (Cron Trigger every few minutes): runs queued cloud tasks with retries, releases stuck device tasks, tidies up.
  async scheduled(controller, env, ctx) { ctx.waitUntil(runJobs(env)); }
};

// ---------- public routes (no session needed) ----------
async function publicApi(req, env, url, ctx) {
  const p = url.pathname, m = req.method;
  if (p === '/api/billing/webhook' && m === 'POST') return billingWebhook(env, req);
  if (p === '/api/telegram/hook' && m === 'POST') return telegramHook(env, req);
  if (p === '/api/health') return json({ ok: true, time: now(), brain: env.AI ? 'orion' : 'on-device' });
  if (p === '/api/content' && m === 'GET') return json(Object.fromEntries((await all(env.DB, `SELECT key,value FROM site_content WHERE key NOT LIKE 'stripe%' AND key NOT LIKE 'vapid%' AND key NOT LIKE 'tg_%' AND key NOT LIKE 'eleven%' AND key NOT LIKE '%secret%' AND key NOT LIKE '%lock%'`)).map(r => [r.key, parseJSON(r.value, null)])), 200, { 'Cache-Control': 'public, max-age=60' });
  if (p === '/api/roadmap' && m === 'GET') return json({ note: parseJSON((await first(env.DB, `SELECT value FROM site_content WHERE key='roadmap_note'`))?.value, null), items: await all(env.DB, `SELECT ref,title,category,status FROM suggestions WHERE status IN ('Planned','In Development','Testing','Released') ORDER BY featured DESC, updated_at DESC`) }, 200, { 'Cache-Control': 'public, max-age=60' });
  if (p === '/api/suggestions/mine' && m === 'GET') { const refs = String(url.searchParams.get('refs') || '').split(',').filter(r => /^ORN-[A-Z0-9]{6}$/.test(r)).slice(0, 50); if (!refs.length) return json([]); return json(await all(env.DB, `SELECT ref,title,status,created_at,notified_at IS NOT NULL notified FROM suggestions WHERE ref IN (${refs.map(() => '?').join(',')})`, ...refs)); }
  if ((p === '/api/suggestions' || p === '/api/support') && m === 'POST') {
    if (req.headers.get('X-Orion') !== '1') bad('Forbidden', 403);
    const b = await req.json().catch(() => ({})); if (b.website) return json({ ok: true });                              // honeypot
    const ih = await ipHash(clientIp(req), env.SESSION_SALT);
    if (await limited(env, p + ':' + ih, 5, 3600e3)) bad('Too many from here. Try again later.', 429);
    if (p === '/api/suggestions') {
      const t = str(b.title, 120), body = str(b.body, 2000), c = CATS.includes(b.category) ? b.category : 'Other'; if (t.length < 8) bad('Add a few more words so we understand the idea.'); if (b.email && !emailOk(b.email)) bad("That email doesn't look right.");
      const dup = await first(env.DB, `SELECT ref FROM suggestions WHERE lower(title)=lower(?)`, t); if (dup) bad(`That idea is already in, as ${dup.ref}.`, 409);
      const ref = makeRef('ORN'); await run(env.DB, `INSERT INTO suggestions(id,ref,category,title,body,email,ip_hash) VALUES(?,?,?,?,?,?,?)`, id('s_'), ref, c, t, body || null, b.email || null, ih); return json({ ref }, 201);
    }
    const s = str(b.subject, 120), body = str(b.body, 4000), type = ['Bug report', 'Account problem', 'Billing question', 'Something else'].includes(b.type) ? b.type : 'Something else';
    // link the message to the signed-in account, and use its email if none was typed
    let uidS = null, acctEmail = null; { const sid = (req.headers.get('cookie') || '').match(/__Host-orion_sid=([^;]+)/); if (sid) { const r = await first(env.DB, `SELECT u.id,u.email FROM user_sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?`, await sha256(sid[1]), now()); if (r) { uidS = r.id; acctEmail = r.email; } } }
    const email = emailOk(b.email) ? b.email : acctEmail;
    if (s.length < 4 || body.length < 10) bad('Add a subject and a few details.'); if (!emailOk(email)) bad('Add an email so we can reply.');
    const ref = makeRef('SUP'); await run(env.DB, `INSERT INTO support_tickets(id,ref,email,type,subject,body,ip_hash,user_id) VALUES(?,?,?,?,?,?,?,?)`, id('k_'), ref, email, type, s, body, ih, uidS); return json({ ref }, 201);
  }
  if (p === '/api/i18n' && m === 'POST') { if (req.headers.get('X-Orion') !== '1') bad('Forbidden', 403); return i18nApi(env, req, await req.json().catch(() => ({}))); }
  if (p === '/api/voice/preview' && m === 'POST') return voicePreview(req, env, ctx);
  if (p === '/api/ops/email-preview' && m === 'GET') {           // one-time preview link: sends the welcome email to the owner admin only
    const th = await sha256(url.searchParams.get('t') || ''), row = await first(env.DB, `SELECT value FROM site_content WHERE key='ops_preview'`);
    const v = row && parseJSON(row.value, null); if (!v || v.hash !== th || v.used || Date.parse(v.expires) < Date.now()) return json({ ok: false, error: 'This preview link has expired.' }, 410);
    await run(env.DB, `UPDATE site_content SET value=? WHERE key='ops_preview'`, JSON.stringify({ ...v, used: true }));
    const ad = await first(env.DB, `SELECT email FROM admins WHERE role='super_admin' AND disabled=0 ORDER BY created_at LIMIT 1`); if (!ad) return json({ ok: false, error: 'No admin found.' }, 404);
    const w = welcomeEmail(env, { name: 'Brandon', link: `${env.APP_URL}/#orion`, climate: false, confirmDays: 7 });
    const ok = await sendMail(env, ad.email, w.subject + ' (preview)', w.text, w.html);
    return json({ ok, sentTo: ad.email.replace(/^(.).*(@.*)$/, '$1•••$2') });
  }
  if (p === '/api/auth/verify' && m === 'GET') {                // confirm-your-email link from the welcome email
    const th = await sha256(url.searchParams.get('t') || ''), pc = await first(env.DB, `SELECT user_id,kind FROM pairing_codes WHERE code_hash=? AND used_at IS NULL AND expires_at>? AND kind LIKE 'verify:%'`, th, now());
    if (!pc) return Response.redirect(`${env.APP_URL}/#orion?verified=expired`, 302);
    await run(env.DB, `UPDATE pairing_codes SET used_at=? WHERE code_hash=?`, now(), th);
    await run(env.DB, `UPDATE users SET email_verified_at=coalesce(email_verified_at,?) WHERE id=? AND email=?`, now(), pc.user_id, pc.kind.slice(7));
    return Response.redirect(`${env.APP_URL}/#orion?verified=1`, 302);
  }
  if (p === '/api/signin/verify' && m === 'GET') {               // optional email link: same Orion on another device
    const th = await sha256(url.searchParams.get('t') || ''), pc = await first(env.DB, `SELECT user_id,kind FROM pairing_codes WHERE code_hash=? AND used_at IS NULL AND expires_at>? AND kind LIKE 'email:%'`, th, now());
    if (!pc) return Response.redirect(`${env.APP_URL}/#signin?expired=1`, 302);
    await run(env.DB, `UPDATE pairing_codes SET used_at=? WHERE code_hash=?`, now(), th);
    const email = pc.kind.slice(6), existing = await first(env.DB, `SELECT id FROM users WHERE email=? AND status='active'`, email);
    const uid = existing?.id || pc.user_id; if (!existing) await run(env.DB, `UPDATE users SET email=? WHERE id=?`, email, uid);
    const t = token(); await run(env.DB, `INSERT INTO user_sessions(token_hash,user_id,expires_at) VALUES(?,?,?)`, await sha256(t), uid, addMs(31536000e3));
    return new Response(null, { status: 302, headers: { Location: `${env.APP_URL}/#orion`, 'Set-Cookie': setCookie('__Host-orion_sid', t, 31536000) } });
  }
  if (p === '/api/oauth/google/callback' && m === 'GET') {
    const th = await sha256(url.searchParams.get('state') || ''), pc = await first(env.DB, `SELECT user_id FROM pairing_codes WHERE code_hash=? AND kind='oauth:google' AND used_at IS NULL AND expires_at>?`, th, now());
    if (!pc || !url.searchParams.get('code')) return Response.redirect(`${env.APP_URL}/#integrations?google=failed`, 302);
    await run(env.DB, `UPDATE pairing_codes SET used_at=? WHERE code_hash=?`, now(), th);
    const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code: url.searchParams.get('code'), client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, redirect_uri: `${env.APP_URL}/api/oauth/google/callback`, grant_type: 'authorization_code' }) });
    if (!r.ok) return Response.redirect(`${env.APP_URL}/#integrations?google=failed`, 302);
    const j = await r.json(), claims = j.id_token ? parseJSON(atob(j.id_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')), {}) : {};
    const enc = await encryptText(env, JSON.stringify({ access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Date.now() + j.expires_in * 1000 }));
    await run(env.DB, `INSERT INTO connections(user_id,provider,status,scopes,token_enc,account_label) VALUES(?,?,?,?,?,?) ON CONFLICT(user_id,provider) DO UPDATE SET status='connected',scopes=excluded.scopes,token_enc=excluded.token_enc,account_label=excluded.account_label`, pc.user_id, 'google', 'connected', j.scope || '', enc, claims.email || 'Google');
    await log(env, pc.user_id, 'connected', { provider: 'google' });
    return Response.redirect(`${env.APP_URL}/#integrations?google=connected`, 302);
  }
  return null;
}

// Real voice previews, cached at Cloudflare's edge so repeat plays are instant.
async function voicePreview(req, env, ctx) {
  const b = await req.json().catch(() => ({})), vid = String(b.voice || ''), name = (str(b.name, 24).replace(/[^\p{L} '\-]/gu, '') || 'Orion');
  if (VOICES[vid]) {                                                   // Orion's four voices: the real engine, cached per voice
    const key = new Request(`https://cache.orion/voice2/${vid}`), hit = await caches.default.match(key); if (hit) return hit;
    if (await limited(env, 'vp:' + await ipHash(clientIp(req), env.SESSION_SALT), 30, 600e3)) bad('Too many previews. Try again in a few minutes.', 429);
    const { res } = await speak(env, { text: "Hi, I'm Orion. I can plan your day, remember what matters, and keep everything on track.", voice: vid, mode: 'standard', tone: 'excited' });
    const out = new Response(await res.arrayBuffer(), { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=86400' } });
    ctx.waitUntil(caches.default.put(key, out.clone())); return out;
  }
  if (!VPROFILE[vid]) bad('Unknown voice');
  const cache = caches.default, key = new Request(`https://cache.orion/voice/${vid}/${encodeURIComponent(name.toLowerCase())}`);
  const hit = await cache.match(key); if (hit) return hit;
  if (await limited(env, 'vp:' + await ipHash(clientIp(req), env.SESSION_SALT), 30, 600e3)) bad('Too many previews. Try again in a few minutes.', 429);
  const v = parseJSON((await first(env.DB, `SELECT voices FROM ai_config WHERE id=1`))?.voices, []).find(x => x.id === vid);
  if (!v?.provider || !v?.voiceId) bad('This voice is not connected yet.', 503);
  const line = `Hi, I'm Orion. I can plan your day, remember what matters, and keep everything on track.`;
  let r;
  if (/eleven/i.test(v.provider)) { if (!env.ELEVENLABS_API_KEY) bad('Voice provider not configured.', 503); r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(v.voiceId)}?output_format=mp3_44100_64`, { method: 'POST', headers: { 'xi-api-key': env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json', Accept: 'audio/mpeg' }, body: JSON.stringify({ text: line, model_id: env.ELEVENLABS_MODEL || 'eleven_flash_v2_5' }) }); }
  else if (/openai/i.test(v.provider)) { if (!env.OPENAI_API_KEY) bad('Voice provider not configured.', 503); r = await fetch('https://api.openai.com/v1/audio/speech', { method: 'POST', headers: { Authorization: `Bearer ${env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: env.OPENAI_TTS_MODEL || 'gpt-4o-mini-tts', voice: v.voiceId, input: line, instructions: `Speak in a ${VPROFILE[vid]} voice, like a refined, composed AI butler: calm, articulate, quietly warm, with a soft British polish.`, response_format: 'mp3' }) }); }
  else bad('Previews support ElevenLabs or OpenAI voices.', 503);
  if (!r.ok) { console.error('tts', r.status); bad('The voice service did not respond. Try again.', 502); }
  const res = new Response(await r.arrayBuffer(), { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=86400' } });
  ctx.waitUntil(cache.put(key, res.clone())); return res;
}

// ---------- background jobs ----------
export async function runJobs(env) {
  const started = now(); let ran = 0, failed = 0;
  try {
    // emails people asked Orion to send them
    try { ran += await sendDueEmails(env); } catch (e) { console.error('outbox', e); }
    // reminders that came due: a free notification first, then a text or email
    try { ran += await sendDueReminders(env); } catch (e) { console.error('reminders', e); }
    // 8 PM local: one push to keep a streak alive
    try { ran += await sendStreakEvening(env, { pushTo, limited }); } catch (e) { console.error('streak evening', e); }
    try { ran += await sendRenewalNotices(env); } catch (e) { console.error('renewal notices', e); }
    // cloud tasks that were approved/queued (e.g. from missions or Claude) run here, with backoff between attempts
    const due = await all(env.DB, `SELECT * FROM tasks WHERE target='cloud' AND status='queued' AND (run_at IS NULL OR run_at<=?) ORDER BY created_at LIMIT 25`, now());
    for (const t of due) {
      const claimed = await run(env.DB, `UPDATE tasks SET status='running',attempts=attempts+1,updated_at=? WHERE id=? AND status='queued'`, now(), t.id); if (!claimed.meta?.changes) continue;
      try { const res = await execute(env, t.user_id, TOOL[t.tool], parseJSON(t.args, {})); await run(env.DB, `UPDATE tasks SET status='done',result=?,updated_at=? WHERE id=?`, JSON.stringify(res).slice(0, 50000), now(), t.id); await log(env, t.user_id, 'done', { title: t.title }, t.id); ran++; }
      catch (e) { const retry = t.attempts + 1 < t.max_attempts && !(e instanceof HttpError && e.status < 500); await run(env.DB, `UPDATE tasks SET status=?,error=?,run_at=?,updated_at=? WHERE id=?`, retry ? 'queued' : 'failed', e.message, addMs(60e3 * 2 ** (t.attempts + 1)), now(), t.id); if (!retry) { failed++; await log(env, t.user_id, 'failed', { title: t.title, error: e.message }, t.id); } }
    }
    // device tasks stuck "running" for 15 minutes go back in the queue once, then fail
    await run(env.DB, `UPDATE tasks SET status=CASE WHEN attempts<max_attempts THEN 'queued' ELSE 'failed' END, error=coalesce(error,'The device stopped responding.'), device_id=NULL, updated_at=? WHERE status='running' AND target IN ('extension','companion') AND updated_at<?`, now(), new Date(Date.now() - 15 * 60e3).toISOString());
    await run(env.DB, `DELETE FROM pairing_codes WHERE expires_at<?`, new Date(Date.now() - 864e5).toISOString());
    await run(env.DB, `DELETE FROM user_sessions WHERE expires_at<?`, now());
    await run(env.DB, `DELETE FROM admin_sessions WHERE expires_at<?`, now());
    await run(env.DB, `INSERT INTO job_runs(job,ok,detail,started_at,finished_at) VALUES('task_engine',1,?,?,?)`, `ran ${ran}, failed ${failed}`, started, now());
  } catch (e) { console.error('jobs', e); await run(env.DB, `INSERT INTO job_runs(job,ok,detail,started_at,finished_at) VALUES('task_engine',0,?,?,?)`, String(e.message).slice(0, 300), started, now()); }
}
