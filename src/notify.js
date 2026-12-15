// Reaching people outside the app, as cheaply as possible.
//   1. Notifications (Web Push): free, to phones and computers. On iPhone, Orion must be added to the Home Screen first (iOS 16.4+).
//      Pushes carry no content; the device fetches the message from /api/push/inbox while signed in.
//   2. Email: free tiers. Cloudflare Email Service when the EMAIL binding is set up, otherwise Resend (see lib.js sendEmail).
//   3. Texts: optional and paid per message (Telnyx or Twilio), only to a number the person verified with a code.
//      Free email-to-text gateways no longer work: the big US carriers shut them down.
// Due reminders go out every few minutes from the cron job: notification first, then text, then email.
import { json, bad, str, id, now, all, first, run, limited, encryptText, decryptText, parseJSON, sendMail } from './lib.js';

const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const enc = new TextEncoder();

/* VAPID keys: made once by the server and kept encrypted in the database, so there's nothing to set up */
async function vapid(env) {
  if (vapid.c) return vapid.c;
  let row = await first(env.DB, `SELECT value FROM site_content WHERE key='vapid'`), jwk, pub;
  if (row) { const v = parseJSON(row.value, {}); jwk = JSON.parse(await decryptText(env, v.priv)); pub = v.pub; }
  else {
    const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    jwk = await crypto.subtle.exportKey('jwk', kp.privateKey); pub = b64u(await crypto.subtle.exportKey('raw', kp.publicKey));
    await run(env.DB, `INSERT INTO site_content(key,value) VALUES('vapid',?) ON CONFLICT(key) DO NOTHING`, JSON.stringify({ pub, priv: await encryptText(env, JSON.stringify(jwk)) }));
    row = await first(env.DB, `SELECT value FROM site_content WHERE key='vapid'`); const v = parseJSON(row.value, {}); jwk = JSON.parse(await decryptText(env, v.priv)); pub = v.pub;
  }
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  return (vapid.c = { key, pub });
}
async function vapidAuth(env, endpoint) {
  const v = await vapid(env), aud = new URL(endpoint).origin;
  const h = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const c = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'mailto:' + (env.SUPPORT_EMAIL || 'hello@orionaiassistant.com') })));
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, v.key, enc.encode(`${h}.${c}`));
  return `vapid t=${h}.${c}.${b64u(sig)}, k=${v.pub}`;
}
/* push to every device the person turned notifications on for. Returns how many devices accepted it. */
export async function pushTo(env, uid, { title, body, url = '/#orion' }) {
  const subs = await all(env.DB, `SELECT id,endpoint FROM push_subs WHERE user_id=?`, uid); if (!subs.length) return 0;
  await run(env.DB, `INSERT INTO notif_inbox(id,user_id,title,body,url) VALUES(?,?,?,?,?)`, id('nt_'), uid, str(title, 80), str(body, 300), str(url, 200));
  let ok = 0;
  for (const s of subs) {
    try {
      const r = await fetch(s.endpoint, { method: 'POST', signal: AbortSignal.timeout(10000), headers: { Authorization: await vapidAuth(env, s.endpoint), TTL: '86400', Urgency: 'high', 'Content-Length': '0' } });
      if (r.status === 404 || r.status === 410) await run(env.DB, `DELETE FROM push_subs WHERE id=?`, s.id); else if (r.ok) ok++;
    } catch (e) { console.error('push', e.message); }
  }
  return ok;
}
/* texts, only if a provider is set up */
const smsReady = env => !!((env.TELNYX_API_KEY && env.TELNYX_FROM) || (env.TWILIO_SID && env.TWILIO_TOKEN && env.TWILIO_FROM));
/* send one text with a given provider: the server's own, or the person's own number */
async function smsWith(c, to, text) {
  if (c.provider === 'telnyx') {
    const r = await fetch('https://api.telnyx.com/v2/messages', { method: 'POST', signal: AbortSignal.timeout(10000), headers: { Authorization: `Bearer ${c.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: c.from, to, text }) });
    if (r.ok) return { ok: true };
    const j = await r.json().catch(() => ({})); return { ok: false, status: r.status, msg: j.errors?.[0]?.detail || j.errors?.[0]?.title || '' };
  }
  const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(c.sid)}/Messages.json`, { method: 'POST', signal: AbortSignal.timeout(10000), headers: { Authorization: 'Basic ' + btoa(`${c.sid}:${c.token}`), 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ From: c.from, To: to, Body: text }) });
  if (r.ok) return { ok: true };
  const j = await r.json().catch(() => ({})); return { ok: false, status: r.status, code: j.code, msg: j.message || '' };
}
const serverSms = env => env.TELNYX_API_KEY && env.TELNYX_FROM ? { provider: 'telnyx', token: env.TELNYX_API_KEY, from: env.TELNYX_FROM } : env.TWILIO_SID && env.TWILIO_TOKEN && env.TWILIO_FROM ? { provider: 'twilio', sid: env.TWILIO_SID, token: env.TWILIO_TOKEN, from: env.TWILIO_FROM } : null;
export async function sendSMS(env, to, text) { const c = serverSms(env); return c ? (await smsWith(c, to, text)).ok : false; }
/* plain-language help when someone's own provider refuses a text */
const smsHelp = r => r.status === 401 || r.code === 20003 ? 'Your account ID or token was not accepted. Copy them again from your provider\'s dashboard.'
  : r.code === 21608 || /unverified|trial/i.test(r.msg) ? 'Your Twilio trial can only text numbers you have verified. In Twilio, open Phone Numbers > Verified Caller IDs and add your phone, or upgrade the account.'
  : r.code === 21211 || r.code === 21614 ? 'That phone number does not look right. Use your mobile number, like +1 602 555 0134.'
  : r.code === 21606 || r.code === 21659 || /from/i.test(r.msg) ? 'The "from" number is not an SMS number on your account. Use the number you bought in your provider\'s dashboard.'
  : r.code === 30034 || /10dlc|a2p|campaign/i.test(r.msg) ? 'US carriers require registering your number for texting (10DLC). Finish the registration in your provider\'s dashboard, then try again.'
  : `Your provider said: ${String(r.msg || 'the text could not be sent').slice(0, 160)}`;
const e164 = raw => { const d = String(raw || '').replace(/[^\d+]/g, ''); if (/^\+[1-9]\d{7,14}$/.test(d)) return d; if (/^1?\d{10}$/.test(d)) return '+1' + d.replace(/^1(?=\d{10}$)/, ''); return null; };

/* Telegram: free messages, connected from the website in one tap */
const tgReady = env => !!env.TELEGRAM_BOT_TOKEN;
const tgApi = (env, method, body) => fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, { method: 'POST', signal: AbortSignal.timeout(10000), headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) }).then(r => r.json()).catch(() => ({ ok: false }));
async function tgSetup(env) {
  const row = await first(env.DB, `SELECT value FROM site_content WHERE key='tg_bot'`); if (row) return parseJSON(row.value, null);
  const me = await tgApi(env, 'getMe'); if (!me.ok) return null;
  const secret = [...crypto.getRandomValues(new Uint8Array(24))].map(b => b.toString(16).padStart(2, '0')).join('');
  const hook = await tgApi(env, 'setWebhook', { url: `${env.APP_URL}/api/telegram/hook`, secret_token: secret, allowed_updates: ['message'] }); if (!hook.ok) return null;
  const v = { username: me.result.username, secret: await encryptText(env, secret) };
  await run(env.DB, `INSERT INTO site_content(key,value) VALUES('tg_bot',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value`, JSON.stringify(v));
  return v;
}
export async function tgSend(env, chat, text) { if (!tgReady(env)) return false; return !!(await tgApi(env, 'sendMessage', { chat_id: chat, text })).ok; }
export async function telegramHook(env, req) {
  if (!tgReady(env)) return json({ ok: true });
  const v = await tgSetup(env); if (!v) return json({ ok: true });
  if (req.headers.get('X-Telegram-Bot-Api-Secret-Token') !== await decryptText(env, v.secret)) bad('Forbidden', 403);
  const u = await req.json().catch(() => ({})), msg = u.message; if (!msg?.chat?.id) return json({ ok: true });
  const chat = String(msg.chat.id), t = String(msg.text || '').trim(), mm = t.match(/^\/start\s+([A-Za-z0-9_-]{8,64})$/);
  if (mm) {
    const row = await first(env.DB, `SELECT user_id FROM tg_links WHERE code=? AND expires_at>?`, mm[1], now());
    if (row) { await run(env.DB, `UPDATE users SET telegram_chat=? WHERE id=?`, chat, row.user_id); await run(env.DB, `DELETE FROM tg_links WHERE code=?`, mm[1]); await tgSend(env, chat, "You're connected. Orion will send your reminders and updates here. Send /stop anytime to turn this off."); }
    else await tgSend(env, chat, 'That link expired. In Orion, open Settings > Get messages and tap Connect Telegram again.');
  } else if (/^\/stop\b/.test(t)) { await run(env.DB, `UPDATE users SET telegram_chat=NULL WHERE telegram_chat=?`, chat); await tgSend(env, chat, 'Done. Orion will not message you here anymore.'); }
  else await tgSend(env, chat, `Orion sends your reminders and updates here. To talk with Orion, open ${env.APP_URL}`);
  return json({ ok: true });
}
/* reach a person: notification first (free), then a text (if verified), then email */
export async function notify(env, uid, { title, body, url }) {
  // quiet mode ("don't disturb me until Monday"): nothing goes out until it ends; items stay on the calendar
  const q = (await first(env.DB, `SELECT json_extract(prefs,'$.quietUntil') q FROM users WHERE id=?`, uid).catch(() => null))?.q;
  if (q && Date.parse(q) > Date.now()) return false;
  if (await pushTo(env, uid, { title, body, url })) return 'push';
  const u = await first(env.DB, `SELECT email,phone_verified,telegram_chat,sms_own FROM users WHERE id=?`, uid);
  if (u?.telegram_chat && await tgSend(env, u.telegram_chat, `${title}: ${body}`.slice(0, 900))) return 'telegram';
  if (u?.phone_verified) {
    let c = null; if (u.sms_own) { try { c = JSON.parse(await decryptText(env, u.sms_own)); } catch { } }
    c = c || serverSms(env);
    if (c && (await smsWith(c, u.phone_verified, `Orion: ${body}`.slice(0, 300))).ok) return 'sms';
  }
  if (u?.email && await sendMail(env, u.email, `Orion: ${title}`, `${body}\n\nOpen Orion: ${env.APP_URL}${url || '/#orion'}`)) return 'email';
  return null;
}
/* the next time a repeating item comes round, worked out on the person's own clock */
async function nextOccurrence(env, r) {
  const tz = (await first(env.DB, `SELECT json_extract(prefs,'$.tz') tz FROM users WHERE id=?`, r.user_id))?.tz || 'UTC';
  const d = new Date(r.due_at); if (isNaN(d)) return null;
  const wd = t => { try { return new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short' }).format(t); } catch { return t.toUTCString().slice(0, 3); } };
  let n = new Date(d);
  if (r.repeat === 'daily') n = new Date(d.getTime() + 864e5);
  else if (r.repeat === 'weekly') n = new Date(d.getTime() + 7 * 864e5);
  else if (r.repeat === 'monthly') { n = new Date(d); n.setUTCMonth(n.getUTCMonth() + 1); }
  else if (r.repeat === 'weekdays') { n = new Date(d.getTime() + 864e5); while (['Sat', 'Sun'].includes(wd(n))) n = new Date(n.getTime() + 864e5); }
  else return null;
  return n.toISOString();
}
/* cron: reminders that just came due */
export async function sendDueReminders(env) {
  const due = await all(env.DB, `SELECT id,user_id,text,due_at,repeat FROM reminders WHERE done=0 AND notified=0 AND due_at IS NOT NULL AND due_at<=? AND due_at>=? LIMIT 100`, now(), new Date(Date.now() - 6 * 3600e3).toISOString());
  let n = 0;
  for (const r of due) {
    const claimed = await run(env.DB, `UPDATE reminders SET notified=1 WHERE id=? AND notified=0`, r.id); if (!claimed.meta?.changes) continue;
    if (r.repeat) { try { const nx = await nextOccurrence(env, r); if (nx) await run(env.DB, `INSERT INTO reminders(id,user_id,text,due_at,source,repeat) VALUES(?,?,?,?,?,?)`, id('r_'), r.user_id, r.text, nx, 'repeat', r.repeat); } catch (e) { console.error('repeat', e.message); } }
    try { if (await notify(env, r.user_id, { title: str(r.text, 80) || 'Reminder', body: 'Reminder from Orion · tap Done or Snooze', url: '/#calendar?rem=' + encodeURIComponent(r.id) })) n++; } catch (e) { console.error('reminder', e.message); }
  }
  return n;
}

export async function notifyApi(env, req, p, m, body, u) {
  const uid = u.id;
  if (p === '/api/push/key' && m === 'GET') return json({ publicKey: (await vapid(env)).pub });
  if (p === '/api/push/subscribe' && m === 'POST') {
    const ep = str(body.endpoint, 1000);
    if (!/^https:\/\/[a-z0-9.-]+\//i.test(ep)) bad('That is not a valid notification address.');
    const host = new URL(ep).hostname;
    if (!/(^|\.)(googleapis\.com|mozilla\.com|mozaws\.net|push\.apple\.com|notify\.windows\.com|windows\.com)$/.test(host)) bad('Notifications from that browser are not supported.');
    await run(env.DB, `INSERT INTO push_subs(id,user_id,endpoint,device) VALUES(?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET user_id=excluded.user_id`, id('ps_'), uid, ep, str(body.device, 60));
    return json({ ok: true });
  }
  if (p === '/api/push/subscribe' && m === 'DELETE') { await run(env.DB, `DELETE FROM push_subs WHERE user_id=? AND endpoint=?`, uid, str(body.endpoint, 1000)); return json({ ok: true }); }
  if (p === '/api/push/inbox' && m === 'GET') {
    const items = await all(env.DB, `SELECT id,title,body,url FROM notif_inbox WHERE user_id=? AND delivered=0 ORDER BY created_at DESC LIMIT 5`, uid);
    if (items.length) await run(env.DB, `UPDATE notif_inbox SET delivered=1 WHERE user_id=? AND delivered=0`, uid);
    return json({ items });
  }
  if (p === '/api/push/test' && m === 'POST') {
    if (await limited(env, 'pushtest:' + uid, 10, 3600e3)) bad('Too many tests. Try again later.', 429);
    const n = await pushTo(env, uid, { title: 'Orion', body: 'Notifications are on. This is how Orion reaches you.', url: '/#orion' });
    if (!n) bad('No device accepted it. Turn notifications on again on this device.', 409);
    return json({ ok: true, devices: n });
  }
  /* "notify me" / "text me": Orion sends it now or at a time */
  if (p === '/api/notify/me' && m === 'POST') {
    const text = str(body.text, 300).trim(); if (!text) bad('What should the message say?');
    if (await limited(env, 'notifyme:' + uid, 30, 3600e3)) bad('That is a lot of messages for one hour.', 429);
    if (body.at) { const at = new Date(body.at); if (isNaN(at) || at < Date.now() - 60e3) bad('Pick a time in the future.');
      await run(env.DB, `INSERT INTO reminders(id,user_id,text,due_at,source) VALUES(?,?,?,?,'notify')`, id('rm_'), uid, text, at.toISOString()); return json({ ok: true, scheduled: at.toISOString() }); }
    const via = await notify(env, uid, { title: 'Orion', body: text }); if (!via) bad('Turn on notifications or add your email first, so Orion can reach you.', 409);
    return json({ ok: true, via });
  }
  if (p === '/api/notify/status' && m === 'GET') {
    const n = await first(env.DB, `SELECT count(*) n FROM push_subs WHERE user_id=?`, uid), me = await first(env.DB, `SELECT email,phone_verified,telegram_chat,sms_own FROM users WHERE id=?`, uid);
    return json({ push: n.n > 0, devices: n.n, email: !!me?.email && !!(env.RESEND_API_KEY || env.EMAIL), telegram: { available: tgReady(env), connected: !!me?.telegram_chat },
      sms: { available: smsReady(env), own: !!me?.sms_own, verified: me?.phone_verified ? me.phone_verified.replace(/.(?=.{4})/g, '•') : null } });
  }
  if (p === '/api/telegram/link' && m === 'POST') {
    if (!tgReady(env)) bad('Telegram is not switched on for this Orion yet. Phone notifications are free and work now.', 503);
    const v = await tgSetup(env); if (!v) bad('Telegram could not be reached. Try again in a minute.', 502);
    if (await limited(env, 'tglink:' + uid, 10, 3600e3)) bad('Too many tries. Try again in an hour.', 429);
    const code = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
    await run(env.DB, `INSERT INTO tg_links(code,user_id,expires_at) VALUES(?,?,?)`, code, uid, new Date(Date.now() + 15 * 60e3).toISOString());
    return json({ url: `https://t.me/${v.username}?start=${code}`, bot: v.username });
  }
  if (p === '/api/telegram' && m === 'DELETE') { await run(env.DB, `UPDATE users SET telegram_chat=NULL WHERE id=?`, uid); return json({ ok: true }); }
  /* texts through the person's own Twilio or Telnyx number: they pay their provider directly, usually about a cent a text */
  if (p === '/api/sms/own' && m === 'PUT') {
    const provider = body.provider === 'telnyx' ? 'telnyx' : 'twilio', from = e164(body.from), to = e164(body.phone);
    const c = provider === 'telnyx' ? { provider, token: str(body.token, 200).trim(), from } : { provider, sid: str(body.sid, 64).trim(), token: str(body.token, 128).trim(), from };
    if (provider === 'twilio' && !/^AC[0-9a-f]{32}$/i.test(c.sid)) bad('The Account SID starts with AC and has 34 characters. Copy it from the Twilio Console home page.');
    if (!c.token || c.token.length < 16) bad(provider === 'twilio' ? 'Paste the Auth Token from the Twilio Console home page.' : 'Paste an API key from Telnyx > API Keys.');
    if (!from) bad('Enter the number you bought from your provider, like +1 602 555 0134.');
    if (!to) bad('Enter your mobile number, like +1 602 555 0134.');
    if (await limited(env, 'smsown:' + uid, 6, 3600e3)) bad('Too many tries. Try again in an hour.', 429);
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e6).padStart(6, '0');
    const r = await smsWith(c, to, `Your Orion code is ${code}. Texts now come from your own number.`);
    if (!r.ok) bad(smsHelp(r), 400);
    await run(env.DB, `UPDATE users SET sms_own_pending=?,phone_code=?,phone_code_exp=?,phone_number=? WHERE id=?`, await encryptText(env, JSON.stringify(c)), code, new Date(Date.now() + 10 * 60e3).toISOString(), to, uid);
    return json({ ok: true, sentTo: to.replace(/.(?=.{4})/g, '•') });
  }
  if (p === '/api/sms/own/verify' && m === 'POST') {
    const r = await first(env.DB, `SELECT phone_code,phone_code_exp,phone_number,sms_own_pending FROM users WHERE id=?`, uid);
    if (!r?.sms_own_pending || !r.phone_code || r.phone_code_exp < now() || str(body.code, 8) !== r.phone_code) bad('That code is not right or has expired.');
    await run(env.DB, `UPDATE users SET sms_own=sms_own_pending,sms_own_pending=NULL,phone_verified=?,phone_code=NULL,phone_code_exp=NULL WHERE id=?`, r.phone_number, uid);
    return json({ ok: true });
  }
  if (p === '/api/sms/own' && m === 'DELETE') { await run(env.DB, `UPDATE users SET sms_own=NULL,sms_own_pending=NULL WHERE id=?`, uid); return json({ ok: true }); }
  if (p === '/api/sms/start' && m === 'POST') {
    if (!smsReady(env)) bad('Texts are not set up on this Orion server yet. Notifications are free and work now.', 503);
    const phone = str(body.phone, 20).replace(/[^\d+]/g, ''); if (!/^\+?1?\d{10}$/.test(phone)) bad('Enter a US mobile number, like 602 555 0134.');
    const e164 = phone.startsWith('+') ? phone : '+1' + phone.replace(/^1(?=\d{10}$)/, '');
    if (await limited(env, 'smscode:' + uid, 4, 3600e3)) bad('Too many codes. Try again in an hour.', 429);
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e6).padStart(6, '0');
    await run(env.DB, `UPDATE users SET phone_code=?,phone_code_exp=?,phone_number=? WHERE id=?`, code, new Date(Date.now() + 10 * 60e3).toISOString(), e164, uid);
    if (!(await sendSMS(env, e164, `Your Orion code is ${code}. Reply STOP to opt out.`))) bad('The text could not be sent. Check the number.', 502);
    return json({ ok: true });
  }
  if (p === '/api/sms/verify' && m === 'POST') {
    const r = await first(env.DB, `SELECT phone_code,phone_code_exp,phone_number FROM users WHERE id=?`, uid);
    if (!r?.phone_code || r.phone_code_exp < now() || str(body.code, 8) !== r.phone_code) bad('That code is not right or has expired.');
    await run(env.DB, `UPDATE users SET phone_verified=?,phone_code=NULL,phone_code_exp=NULL WHERE id=?`, r.phone_number, uid);
    return json({ ok: true });
  }
  return null;
}
