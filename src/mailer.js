// "Orion, email me…": emails go only to the signed-in person's own verified address, now or at a set time.
// Webhooks: connect Zapier, Make, n8n or any automation that accepts a webhook, so Orion can hand tasks to thousands of apps.
import { json, bad, str, id, now, all, first, run, limited, sendMail, encryptText, decryptText } from './lib.js';

const DAY = 864e5;

export async function emailApi(env, req, p, m, body, u) {
  if (!p.startsWith('/api/email')) return null;
  if (p === '/api/email' && m === 'GET') {
    return json({ ready: !!env.RESEND_API_KEY, to: u.email || null,
      scheduled: await all(env.DB, `SELECT id,subject,send_at,status FROM outbox WHERE user_id=? AND status='queued' ORDER BY send_at LIMIT 50`, u.id) });
  }
  if (p === '/api/email/me' && m === 'POST') {
    if (!u.email) bad('Add and confirm your email first (Settings → Sign in on other devices), then I can email you.', 409);
    if (!env.RESEND_API_KEY) bad('Email is not set up on this server yet.', 503);
    const subject = str(body.subject, 120).trim() || 'A note from Orion', text = str(body.text, 4000).trim() || bad('What should the email say?');
    if (await limited(env, 'mail:' + u.id, 30, DAY)) bad('That is the email limit for today. Try again tomorrow.', 429);
    let at = body.at ? new Date(body.at) : null;
    if (at && isNaN(at)) bad('That time is not valid.');
    if (at && at.getTime() > Date.now() + 366 * DAY) bad('I can schedule emails up to a year ahead.');
    const eid = id('em_'), sendAt = at && at.getTime() > Date.now() + 60e3 ? at.toISOString() : now();
    await run(env.DB, `INSERT INTO outbox(id,user_id,subject,body,send_at) VALUES(?,?,?,?,?)`, eid, u.id, subject, text, sendAt);
    if (sendAt === now() || new Date(sendAt) <= new Date()) { await deliver(env, { id: eid, user_id: u.id, subject, body: text, attempts: 0 }, u.email); const r = await first(env.DB, `SELECT status FROM outbox WHERE id=?`, eid); return json({ id: eid, status: r.status, to: u.email }); }
    return json({ id: eid, status: 'queued', sendAt, to: u.email }, 201);
  }
  const mm = p.match(/^\/api\/email\/([\w-]+)$/);
  if (mm && m === 'DELETE') { await run(env.DB, `UPDATE outbox SET status='cancelled' WHERE id=? AND user_id=? AND status='queued'`, mm[1], u.id); return json({ ok: true }); }
  return null;
}

async function deliver(env, e, to) {
  const footer = `\n\n—\nSent by Orion because you asked. Manage scheduled emails in Orion → Settings.`;
  let ok = false, err = null;
  try { ok = await sendMail(env, to, e.subject, e.body + footer); } catch (x) { err = x.message; }
  if (ok) await run(env.DB, `UPDATE outbox SET status='sent',attempts=attempts+1 WHERE id=?`, e.id);
  else await run(env.DB, `UPDATE outbox SET status=CASE WHEN attempts+1>=3 THEN 'failed' ELSE 'queued' END,attempts=attempts+1,error=?,send_at=? WHERE id=?`, err || 'Email service did not accept it', new Date(Date.now() + 10 * 60e3).toISOString(), e.id);
  return ok;
}

export async function sendDueEmails(env) {
  const due = await all(env.DB, `SELECT o.*,u.email FROM outbox o JOIN users u ON u.id=o.user_id WHERE o.status='queued' AND o.send_at<=? ORDER BY o.send_at LIMIT 50`, now());
  let sent = 0; for (const e of due) { if (!e.email) { await run(env.DB, `UPDATE outbox SET status='failed',error='No confirmed email' WHERE id=?`, e.id); continue; } if (await deliver(env, e, e.email)) sent++; }
  return sent;
}

/* ---------- webhooks ---------- */
const PRIVATE = /^(localhost|.*\.local|.*\.internal|.*\.localhost|metadata\.google\.internal)$/i;
const isIp = h => /^\d{1,3}(\.\d{1,3}){3}$/.test(h) || h.includes(':');
export function hookUrlOk(raw) {
  let u; try { u = new URL(raw); } catch { return null; }
  if (u.protocol !== 'https:' || u.username || u.password || u.port && u.port !== '443') return null;
  const h = u.hostname.toLowerCase(); if (PRIVATE.test(h) || isIp(h) || !h.includes('.')) return null;
  return u;
}

export async function hooksApi(env, req, p, m, body, u) {
  if (!p.startsWith('/api/hooks')) return null;
  if (p === '/api/hooks' && m === 'GET') return json({ hooks: await all(env.DB, `SELECT id,name,host,last_status,created_at FROM hooks WHERE user_id=? ORDER BY created_at`, u.id) });
  if (p === '/api/hooks' && m === 'POST') {
    const url = hookUrlOk(str(body.url, 500)); if (!url) bad('Use the https webhook address your automation tool gives you (for example from Zapier, Make or n8n).');
    const name = str(body.name, 40).trim() || url.hostname;
    const n = await first(env.DB, `SELECT count(*) n FROM hooks WHERE user_id=?`, u.id); if (n.n >= 10) bad('You can connect up to 10 webhooks.');
    const hid = id('hk_'); await run(env.DB, `INSERT INTO hooks(id,user_id,name,url_enc,host) VALUES(?,?,?,?,?)`, hid, u.id, name, await encryptText(env, url.toString()), url.hostname);
    return json({ id: hid, name, host: url.hostname }, 201);
  }
  const mm = p.match(/^\/api\/hooks\/([\w-]+)(\/send)?$/); if (!mm) return null;
  const h = await first(env.DB, `SELECT * FROM hooks WHERE id=? AND user_id=?`, mm[1], u.id); if (!h) bad('Not found', 404);
  if (!mm[2] && m === 'DELETE') { await run(env.DB, `DELETE FROM hooks WHERE id=?`, h.id); return json({ ok: true }); }
  if (mm[2] && m === 'POST') {
    if (await limited(env, 'hook:' + u.id, 60, 3600e3)) bad('Too many automation calls this hour. Try again soon.', 429);
    const payload = { source: 'orion', text: str(body.text, 4000), data: typeof body.data === 'object' && body.data ? body.data : undefined, sentAt: now() };
    const url = hookUrlOk(await decryptText(env, h.url_enc)); if (!url) bad('This webhook address is no longer allowed.', 400);
    let status = 0; try { const r = await fetch(url.toString(), { method: 'POST', headers: { 'Content-Type': 'application/json', 'User-Agent': 'Orion-Webhook/1' }, body: JSON.stringify(payload), redirect: 'manual', signal: AbortSignal.timeout(10000) }); status = r.status; } catch { status = 0; }
    await run(env.DB, `UPDATE hooks SET last_status=? WHERE id=?`, status, h.id);
    if (status < 200 || status >= 300) bad(status ? `Your automation answered with an error (${status}). Check it in ${h.host}.` : `Could not reach ${h.host}. Check that the automation is turned on.`, 502);
    return json({ ok: true, status });
  }
  return null;
}
