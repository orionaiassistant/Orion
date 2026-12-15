// Shared helpers: D1 access, responses, cookies, crypto (WebCrypto only: no packages), rate limits.

export const now = () => new Date().toISOString();
export const addMs = ms => new Date(Date.now() + ms).toISOString();
export const id = (p = '') => p + crypto.randomUUID().replace(/-/g, '').slice(0, 20);

export class HttpError extends Error { constructor(status, message, extra) { super(message); this.status = status; this.extra = extra; } }
export const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } });
export const bad = (msg, status = 400) => { throw new HttpError(status, msg); };
export const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
export const emailOk = e => typeof e === 'string' && e.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
export const parseJSON = (s, d) => { try { return JSON.parse(s); } catch { return d; } };

// D1 helpers
export const all = async (db, sql, ...p) => (await db.prepare(sql).bind(...p).all()).results || [];
export const first = (db, sql, ...p) => db.prepare(sql).bind(...p).first();
export const run = (db, sql, ...p) => db.prepare(sql).bind(...p).run();

export function cookies(req) {
  const out = {}; for (const part of (req.headers.get('cookie') || '').split(';')) { const i = part.indexOf('='); if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim()); }
  return out;
}
export const setCookie = (name, val, maxAge, sameSite = 'Lax') => `${name}=${val}; Path=/; HttpOnly; Secure; SameSite=${sameSite}; Max-Age=${maxAge}`;
export const clientIp = req => req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || '0.0.0.0';

// ---------- crypto ----------
const enc = new TextEncoder();
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const unhex = h => new Uint8Array(h.match(/.{2}/g).map(x => parseInt(x, 16)));
export const sha256 = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
export const token = (bytes = 32) => { const b = crypto.getRandomValues(new Uint8Array(bytes)); return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export const ipHash = (ip, salt) => sha256(`${salt}:${ip}`);

// PBKDF2-SHA256 at 100,000 iterations: the most Cloudflare's WebCrypto allows.
const ITER = 100000;
export async function hashPassword(pw) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITER }, key, 256);
  return `pbkdf2$${ITER}$${hex(salt)}$${hex(bits)}`;
}
export async function checkPassword(pw, stored) {
  const [alg, it, saltHex, hashHex] = String(stored || '').split('$'); if (alg !== 'pbkdf2' || typeof pw !== 'string') return false;
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unhex(saltHex), iterations: +it }, key, 256));
  let diff = bits.length ^ hashHex.length; for (let i = 0; i < bits.length; i++) diff |= bits.charCodeAt(i) ^ (hashHex.charCodeAt(i) || 0);
  return diff === 0;
}
export function passwordProblems(pw) {
  const p = []; if (typeof pw !== 'string' || pw.length < 12) p.push('at least 12 characters');
  if (!/[a-z]/.test(pw || '') || !/[A-Z]/.test(pw || '')) p.push('upper and lower case letters'); if (!/\d/.test(pw || '')) p.push('a number'); return p;
}

// AES-GCM for stored third-party tokens (key = ENCRYPTION_KEY secret, 32 bytes hex)
async function aesKey(env) { if (!env.ENCRYPTION_KEY || env.ENCRYPTION_KEY.length < 64) throw new HttpError(503, 'Encryption key is not configured.'); return crypto.subtle.importKey('raw', unhex(env.ENCRYPTION_KEY.slice(0, 64)), 'AES-GCM', false, ['encrypt', 'decrypt']); }
export async function encryptText(env, text) { const iv = crypto.getRandomValues(new Uint8Array(12)); const c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(env), enc.encode(text)); return hex(iv) + ':' + hex(c); }
export async function decryptText(env, blob) { const [iv, c] = blob.split(':'); return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unhex(iv) }, await aesKey(env), unhex(c))); }

// TOTP (RFC 6238) for admin MFA
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function newTotpSecret() { const b = crypto.getRandomValues(new Uint8Array(20)); let bits = 0, val = 0, out = ''; for (const x of b) { val = (val << 8) | x; bits += 8; while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; } } if (bits) out += B32[(val << (5 - bits)) & 31]; return out; }
function b32dec(s) { let bits = 0, val = 0; const out = []; for (const c of s.replace(/=+$/, '').toUpperCase()) { const i = B32.indexOf(c); if (i < 0) continue; val = (val << 5) | i; bits += 5; if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; } } return new Uint8Array(out); }
async function totpAt(secret, counter) {
  const msg = new ArrayBuffer(8), v = new DataView(msg); v.setUint32(0, Math.floor(counter / 2 ** 32)); v.setUint32(4, counter >>> 0);
  const key = await crypto.subtle.importKey('raw', b32dec(secret), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const h = new Uint8Array(await crypto.subtle.sign('HMAC', key, msg)), o = h[h.length - 1] & 15;
  return String((((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1e6).padStart(6, '0');
}
export async function verifyTotp(secret, code, t = Date.now()) {
  if (!secret || !/^\d{6}$/.test(String(code || ''))) return false; const c = Math.floor(t / 30000);
  for (const d of [-1, 0, 1]) if (await totpAt(secret, c + d) === String(code)) return true; return false;
}
export const totpUri = (secret, email) => `otpauth://totp/Orion%20Admin:${encodeURIComponent(email)}?secret=${secret}&issuer=Orion%20Admin`;

export function makeRef(prefix) { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', b = crypto.getRandomValues(new Uint8Array(6)); return prefix + '-' + [...b].map(x => A[x % A.length]).join(''); }

// rate limit backed by D1 so it holds across Cloudflare's many isolates
export async function limited(env, key, max, windowMs) {
  const t = Date.now();
  if (Math.random() < 0.02) await run(env.DB, `DELETE FROM rate_hits WHERE at < ?`, t - 86400000);
  const row = await first(env.DB, `SELECT count(*) n FROM rate_hits WHERE k=? AND at>?`, key, t - windowMs);
  if ((row?.n || 0) >= max) return true;
  await run(env.DB, `INSERT INTO rate_hits(k,at) VALUES(?,?)`, key, t); return false;
}

const escH = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* Orion's email look: the logo at the top, a clean white card, one clear button, a quiet footer. */
export function emailHtml(env, { title, intro = '', blocks = '', cta = null, footer = '' }) {
  const app = env.APP_URL || 'https://orionaiassistant.com', logo = `${app}/email-logo-3.png`;
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escH(title)}</title></head>
<body style="margin:0;padding:0;background:#F3F6FC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Roboto,Helvetica,Arial,sans-serif;color:#0F172A">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F6FC;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td align="center" style="padding:6px 0 18px"><a href="${app}" style="text-decoration:none;color:#0F172A"><img src="${logo}" width="52" height="52" alt="Orion" style="display:block;border:0;border-radius:50%;margin:0 auto 8px"><span style="font-size:18px;font-weight:700;letter-spacing:-.01em;color:#0F172A">Orion</span></a></td></tr>
<tr><td style="background:#ffffff;border-radius:20px;padding:32px 28px;border:1px solid #E6EAF2">
<h1 style="margin:0 0 12px;font-size:24px;line-height:1.25;letter-spacing:-.02em;color:#0F172A">${escH(title)}</h1>
${intro ? `<p style="margin:0 0 18px;font-size:16px;line-height:1.6;color:#334155">${intro}</p>` : ''}
${cta ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0 22px"><tr><td style="border-radius:999px;background:#2563EB"><a href="${escH(cta.url)}" style="display:inline-block;padding:14px 26px;font-size:16px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:999px">${escH(cta.label)}</a></td></tr></table>` : ''}
${blocks}
</td></tr>
<tr><td align="center" style="padding:18px 12px 0;font-size:12.5px;line-height:1.6;color:#64748B">${footer || 'You got this email because of your Orion account.'}<br><a href="${app}" style="color:#2563EB;text-decoration:none">orionaiassistant.com</a></td></tr>
</table></td></tr></table></body></html>`;
}
/* plain text becomes the same branded email: paragraphs, links, and the first link as the button */
function textToHtml(env, subject, text) {
  const urls = String(text).match(/https?:\/\/\S+/g) || [], first = urls[0];
  const paras = String(text).split(/\n{2,}/).map(p => p.trim()).filter(Boolean).filter(p => !(first && p === first))
    .map(p => `<p style="margin:0 0 14px;font-size:15.5px;line-height:1.6;color:#334155">${escH(p).replace(/\n/g, '<br>').replace(/https?:\/\/[^\s<]+/g, u => u === first ? '' : `<a href="${u}" style="color:#2563EB">${u}</a>`)}</p>`).join('');
  const label = /sign-?in/i.test(subject) ? 'Sign in to Orion' : /password|invite/i.test(subject) ? 'Set your password' : /idea|shipped/i.test(subject) ? 'See what\'s new' : 'Open Orion';
  return emailHtml(env, { title: subject.replace(/^Orion:\s*/, ''), blocks: paras, cta: first ? { label, url: first.replace(/[).,]+$/, '') } : null });
}
const mailLog = async (env, to, subject, ok, provider, detail) => { try { await env.DB.prepare(`INSERT INTO mail_log(to_domain,subject,ok,provider,detail) VALUES(?,?,?,?,?)`).bind(String(to || '').split('@')[1] || null, String(subject || '').slice(0, 120), ok ? 1 : 0, provider, detail ? String(detail).slice(0, 300) : null).run(); } catch { } };
export async function sendMail(env, to, subject, text, html) {
  // 1) Cloudflare Email Service (the EMAIL binding): free to verified addresses, 3,000 a month included on Workers Paid.
  // 2) Resend: free for 3,000 a month (100 a day). Set RESEND_API_KEY.
  const from = env.MAIL_FROM || 'Orion <hello@orionaiassistant.com>';
  const body = html || textToHtml(env, subject, text);
  if (env.EMAIL?.send) {
    try { const m = from.match(/^(.*?)\s*<([^>]+)>$/); await env.EMAIL.send({ to, from: m ? { name: m[1] || 'Orion', email: m[2] } : from, subject, text, html: body }); await mailLog(env, to, subject, true, 'cloudflare'); return true; }
    catch (e) { console.warn('cloudflare email', e.code || e.message); }
  }
  if (!env.RESEND_API_KEY) { console.warn('Email not configured:', subject); await mailLog(env, to, subject, false, 'none', 'No email service set up'); return false; }
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from, to: [to], subject, text, html: body, reply_to: env.SUPPORT_EMAIL || undefined }) });
  if (!r.ok) { const d = (await r.text()).slice(0, 300); console.error('email', r.status, d); await mailLog(env, to, subject, false, 'resend', r.status + ' ' + d); } else await mailLog(env, to, subject, true, 'resend');
  return r.ok;
}

/* ---------- sign-up consent: Terms version and minimum age ---------- */
export const TERMS_VERSION = '2026-12-13';
export const MIN_AGE = 13;
// Age in whole years from a YYYY-MM-DD birth date, or null if the date isn't real / is in the future / is silly.
export function ageFrom(bd, today = new Date()) {
  const mt = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(bd || '')); if (!mt) return null;
  const [y, m, d] = [+mt[1], +mt[2], +mt[3]], dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d || dt > today || y < 1900) return null;
  let a = today.getUTCFullYear() - y; if (today.getUTCMonth() + 1 < m || (today.getUTCMonth() + 1 === m && today.getUTCDate() < d)) a--;
  return a;
}
// Checks a sign-up / consent request. Throws a friendly error; returns nothing when all is well.
export function checkConsent(body) {
  const a = ageFrom(body.birthdate);
  if (a === null) bad('Please enter your real date of birth.');
  if (a < MIN_AGE) bad(`Sorry, you need to be at least ${MIN_AGE} to use Orion.`, 403);
  if (body.agreeTerms !== true) bad('Please agree to the Terms of Service and Privacy Policy to continue.');
}
