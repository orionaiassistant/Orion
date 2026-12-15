// Interface translations for Orion's own labels, buttons and headings (never user content).
// Each string is translated once per language with Orion's AI and cached for everyone in D1.
import { all, run, json, bad, limited, ipHash, clientIp } from './lib.js';

export const LANGS = { en: 'English', es: 'Spanish', fr: 'French', pt: 'Portuguese (Brazil)', de: 'German', it: 'Italian', zh: 'Simplified Chinese', ja: 'Japanese', ko: 'Korean', hi: 'Hindi', th: 'Thai' };
const MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const ok = s => typeof s === 'string' && s.length > 0 && s.length <= 400 && /\p{L}/u.test(s);

async function translateBatch(env, lang, list) {
  const sys = `You translate the interface of "Orion", a friendly personal AI assistant app, from English into ${LANGS[lang]}.
Rules: keep the meaning, tone and length close to the original; use natural, everyday ${LANGS[lang]} as a native app would (informal "you" where that is normal for apps).
Never translate these names: Orion, Orion Plus, Sparky, Polaris, Nova, Atlas, Aura, Google, Gmail, Stripe, Claude, ChatGPT, Gemini, TikTok, Meta, Telegram, Twilio, Telnyx, and star or constellation names.
Keep emojis, numbers, symbols (✦ · → % $), punctuation style, and placeholders like {n} or \${x} exactly as they are.
Return only JSON: {"t":[...]} with exactly one translated string per input string, in the same order.`;
  const out = await env.AI.run(MODEL, { messages: [{ role: 'system', content: sys }, { role: 'user', content: JSON.stringify(list) }], max_tokens: 4000, temperature: 0.2,
    response_format: { type: 'json_schema', json_schema: { type: 'object', properties: { t: { type: 'array', items: { type: 'string' } } }, required: ['t'] } } });
  let r = out?.response; if (typeof r === 'string') { try { r = JSON.parse(r.slice(r.indexOf('{'), r.lastIndexOf('}') + 1)); } catch { r = null; } }
  const t = Array.isArray(r?.t) ? r.t : null;
  if (!t || t.length !== list.length) return {};
  const res = {}; list.forEach((s, i) => { const v = typeof t[i] === 'string' ? t[i].trim() : ''; if (v && v.length <= 800) res[s] = v; }); return res;
}

export async function i18nApi(env, req, body) {
  const lang = String(body.lang || ''); if (!LANGS[lang] || lang === 'en') bad('Unknown language.');
  const strings = [...new Set((Array.isArray(body.strings) ? body.strings : []).filter(ok))].slice(0, 90);
  if (!strings.length) return json({ lang, t: {} });
  const found = {};
  for (let i = 0; i < strings.length; i += 40) {
    const part = strings.slice(i, i + 40), q = part.map(() => '?').join(',');
    for (const r of await all(env.DB, `SELECT src,out FROM ui_i18n WHERE lang=? AND src IN (${q})`, lang, ...part)) found[r.src] = r.out;
  }
  const missing = strings.filter(s => !(s in found));
  if (missing.length && env.AI) {
    const ih = String(await ipHash(clientIp(req), env.SESSION_SALT).catch(() => 'x'));
    const tooMany = await limited(env, 'i18n:' + ih.slice(0, 16), 80, 3600e3) || await limited(env, 'i18n:global', 4000, 864e5);
    if (!tooMany) {
      const batches = []; for (let i = 0; i < missing.length; i += 30) batches.push(missing.slice(i, i + 30));
      const results = await Promise.all(batches.map(b => translateBatch(env, lang, b).catch(() => ({}))));
      for (const r of results) for (const [s, v] of Object.entries(r)) {
        found[s] = v; await run(env.DB, `INSERT OR IGNORE INTO ui_i18n(lang,src,out) VALUES(?,?,?)`, lang, s, v).catch(() => { });
      }
    }
  }
  return json({ lang, t: found }, 200, { 'Cache-Control': 'no-store' });
}
