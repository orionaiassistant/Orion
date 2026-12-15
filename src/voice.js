// Orion Voice. Orion owns the layer: voice identity, mode personality, tone, and which engine speaks.
// Engines, best first. Each one falls back to the next if it isn't set up or doesn't answer:
//   0. Gemini TTS + Voice design    Orion's own designed voice (voice_... ID from Google AI Studio); needs GEMINI_API_KEY + ORION_GEMINI_VOICE
//   0b. Gemini 3.8 Flash TTS on Workers AI  Google's flagship voice model through Orion's Cloudflare account (no Google billing);
//       a smooth preset voice (GEMINI_VOICE, default Algieba) steered with natural-language delivery cues
//   1. ElevenLabs Eleven v4 Turbo   most natural (top of the public speech leaderboards); needs ELEVENLABS_API_KEY + a voice ID per Orion voice
//   2. Inworld TTS-2 on Workers AI  expressive, steerable with natural-language cues; runs on Cloudflare, no extra account
//   3. Deepgram Aura-2 on Workers AI fast and reliable; always there when the Worker is deployed
//   4. the device's own voice       handled in the app, last resort
// Tone: every sentence is spoken with the mode's personality plus the feeling of what is being said
// (excited for good news, gentle for hard news, serious for warnings).
import { json, bad, str, id, all, first, run, limited } from './lib.js';
import { hasPlus } from './billing.js';

/* ---------- voice budget: the premium voice never spends past the monthly cap ----------
   Speech is about 15 characters a second; Gemini TTS audio is about 32 output tokens a second
   at $9 per 1M tokens, so one second of premium voice is about 290 micro-dollars (~$0.017 a minute).
   Past a person's premium seconds for the day, or past the month's budget, Orion uses its standard
   voice. Past a person's total voice time for the day, the app moves the conversation to chat. */
export const VOICE_MICRO_PER_SEC = 290;
export const voiceLimits = (env, plus) => ({
  budgetMicro: Math.round(parseFloat(env.VOICE_BUDGET_USD || '3') * 1e6),
  premiumSec: parseInt(plus ? env.VOICE_PREMIUM_SEC_PLUS || '600' : env.VOICE_PREMIUM_SEC_FREE || '90', 10),
  totalSec: parseInt(plus ? env.VOICE_TOTAL_SEC_PLUS || '2400' : env.VOICE_TOTAL_SEC_FREE || '600', 10)
});
const estSec = t => Math.max(1, Math.ceil(speakable(t).length / 15));

/* Orion's four voices. Same names everywhere; the engine behind each can change without the app noticing.
   Inworld voice names can be changed with INWORLD_VOICE_BRIGHT etc. */
export const VOICES = {
  /* Orion has one voice, like Siri: chosen for the highest quality and tuned per mode and tone.
     Change the engine voice with ORION_VOICE (Inworld name) or ELEVEN_VOICE_ORION (ElevenLabs voice ID). */
  orion:  { label: 'Orion',  gender: 'male',   aura: 'orion',  inworld: 'Dennis',  eleven: 'ELEVEN_VOICE_ORION' },
  bright: { label: 'Bright', gender: 'female', aura: 'thalia', inworld: 'Ashley',  eleven: 'ELEVEN_VOICE_BRIGHT' },
  warm:   { label: 'Warm',   gender: 'female', aura: 'helena', inworld: 'Olivia',  eleven: 'ELEVEN_VOICE_WARM' },
  smooth: { label: 'Smooth', gender: 'male',   aura: 'arcas',  inworld: 'Dennis',  eleven: 'ELEVEN_VOICE_SMOOTH' },
  calm:   { label: 'Calm',   gender: 'male',   aura: 'orion',  inworld: 'Edward',  eleven: 'ELEVEN_VOICE_CALM' }
};
export const TTS_MODEL = '@cf/deepgram/aura-2-en';
export const INWORLD_MODEL = 'inworld/tts-2';
export const GEMINI_CF_MODEL = 'google/gemini-3.8-flash-tts';
export const GEMINI_PRESETS = ['Algieba', 'Sadaltager', 'Iapetus', 'Alnilam', 'Charon', 'Orus', 'Schedar', 'Achird', 'Sulafat', 'Kore', 'Aoede', 'Achernar'];
let gcfDownUntil = 0;   // if Cloudflare can't run it (e.g. no credits), skip it for a while instead of waiting every time

/* Each mode keeps the same voice but changes its delivery. */
export const DELIVERY = {
  standard: { speed: 0.98, stability: 0.6, style: 0.22, cue: 'composed, refined and quietly warm, like a trusted butler, with a soft British polish' },
  polaris:  { speed: 1.04, stability: 0.62, style: 0.18, cue: 'calm, clear and confident' },
  nova:     { speed: 1.08, stability: 0.38, style: 0.55, cue: 'energetic and inventive' },
  atlas:    { speed: 0.96, stability: 0.66, style: 0.2, cue: 'thoughtful and grounded' },
  aura:     { speed: 1.06, stability: 0.35, style: 0.65, cue: 'warm and encouraging' }
};
const TONES = { excited: 'excited', empathetic: 'gentle and caring', serious: 'serious and clear', curious: 'curious', neutral: '' };
const ELEVEN_TAG = { excited: '[excited]', empathetic: '[softly]', serious: '[seriously]', curious: '[curious]', neutral: '' };

/* speech-ready text: no markdown, links read as a pointer to the chat, list numbers spoken naturally */
export const speakable = t => String(t || '').replace(/https?:\/\/\S+/g, 'the link in your chat').replace(/[*_#`>|~]/g, '').replace(/\s*\n+\s*/g, '. ').replace(/\s{2,}/g, ' ').trim();

/* with only an ElevenLabs key, Orion uses a well-known premade ElevenLabs voice; set ELEVEN_VOICE_ORION to pick another */
const ELEVEN_DEFAULT = { orion: 'nPczCjzI2devNBz1zQrb' };   // Brian: calm, deep, articulate male
const elevenId = (env, v) => env[VOICES[v].eleven] || (env.ELEVENLABS_API_KEY ? ELEVEN_DEFAULT[v] || null : null);
/* day one, no setup: look through the voices on the ElevenLabs account once and pick a warm, natural conversational one */
const ELEVEN_PREFER = ['Brian', 'Daniel', 'Eric', 'Chris', 'Adam', 'Roger'];
async function elevenPick(env, v) {
  if (env[VOICES[v].eleven]) return env[VOICES[v].eleven];
  if (!env.ELEVENLABS_API_KEY) return null;
  if (env.DB) { try { const row = await env.DB.prepare(`SELECT value FROM site_content WHERE key='eleven_voice'`).first(); if (row?.value) { const c = JSON.parse(row.value); if (ELEVEN_PREFER.includes(String(c.name || '').split(/\s|-/)[0]) || c.male) return c.id; } } catch { } }
  try {
    const r = await fetch('https://api.elevenlabs.io/v1/voices', { headers: { 'xi-api-key': env.ELEVENLABS_API_KEY }, signal: AbortSignal.timeout(6000) });
    const j = r.ok ? await r.json() : null, list = Array.isArray(j?.voices) ? j.voices : [];
    const byName = n => list.find(x => String(x.name || '').split(/\s|-/)[0] === n);
    const pick = ELEVEN_PREFER.map(byName).find(Boolean) || list.find(x => x.category === 'premade' && /^male/i.test(x.labels?.gender || '')) || list.find(x => x.category === 'premade');
    if (pick?.voice_id) { if (env.DB) await env.DB.prepare(`INSERT INTO site_content(key,value) VALUES('eleven_voice',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value`).bind(JSON.stringify({ id: pick.voice_id, name: pick.name })).run().catch(() => { }); return pick.voice_id; }
  } catch { }
  return ELEVEN_DEFAULT[v] || null;
}
export function engines(env) { return { gcf: !!env.AI && env.GEMINI_CF_OFF !== '1', gemini: !!env.GEMINI_API_KEY && /^voice_/.test(env.ORION_GEMINI_VOICE || ''), eleven: !!env.ELEVENLABS_API_KEY && Object.keys(VOICES).some(v => elevenId(env, v)), inworld: !!env.AI && env.INWORLD_OFF !== '1', aura: !!env.AI }; }
const order = (env, v, engine, premium = true) => engine ? [engine] : [...(premium && engines(env).gemini ? ['gemini'] : []), ...(premium && engines(env).gcf && Date.now() > gcfDownUntil ? ['gcf'] : []), ...(engines(env).eleven && elevenId(env, v) ? ['eleven'] : []), ...(engines(env).inworld ? ['inworld'] : []), 'aura'];

/* audio from Workers AI can come back as a Response, a stream, bytes, base64, or a link to the file */
async function toAudio(out) {
  if (out instanceof Response) return out.ok ? out : null;
  if (out instanceof ReadableStream || out instanceof ArrayBuffer || ArrayBuffer.isView(out)) return new Response(out);
  const a = out?.audio ?? out?.result?.audio;
  if (typeof a === 'string') {
    if (/^https:\/\//.test(a)) { const r = await fetch(a); return r.ok ? r : null; }
    const du = a.match(/^data:([^;,]+)((?:;[^;,]+)*);base64,(.*)$/s);
    if (du) {
      const bin = Uint8Array.from(atob(du[3]), c => c.charCodeAt(0)), mime = du[1].toLowerCase();
      if (/l16|pcm/.test(mime)) { const rate = parseInt((du[2].match(/rate=(\d+)/) || [])[1], 10) || 24000; return new Response(pcmToWav(bin, rate), { headers: { 'Content-Type': 'audio/wav' } }); }
      return new Response(bin, { headers: { 'Content-Type': mime } });
    }
    const bin = Uint8Array.from(atob(a), c => c.charCodeAt(0));
    const isWav = bin[0] === 82 && bin[1] === 73 && bin[2] === 70 && bin[3] === 70;   // "RIFF"
    return new Response(bin, isWav ? { headers: { 'Content-Type': 'audio/wav' } } : undefined);
  }
  return null;
}

/* Gemini TTS sends raw 16-bit PCM; wrap it in a WAV header so every browser can play it */
export function pcmToWav(pcm, rate = 24000, ch = 1) {
  const h = new DataView(new ArrayBuffer(44)), w = (o, t) => [...t].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); h.setUint32(4, 36 + pcm.length, true); w(8, 'WAVE'); w(12, 'fmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, ch, true);
  h.setUint32(24, rate, true); h.setUint32(28, rate * ch * 2, true); h.setUint16(32, ch * 2, true); h.setUint16(34, 16, true); w(36, 'data'); h.setUint32(40, pcm.length, true);
  const out = new Uint8Array(44 + pcm.length); out.set(new Uint8Array(h.buffer), 0); out.set(pcm, 44); return out;
}
async function geminiSpeak(env, say, style) {
  const model = env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-tts';
  const part = { text: say }; if (style) part.speech_metadata = { style };
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST', signal: AbortSignal.timeout(20000), headers: { 'x-goog-api-key': env.GEMINI_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ role: 'user', parts: [part] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { voice: env.ORION_GEMINI_VOICE } } } })
  });
  if (!r.ok) throw new Error('gemini ' + r.status);
  const j = await r.json(), d = j?.candidates?.[0]?.content?.parts?.find(x => x.inlineData || x.inline_data);
  const inl = d?.inlineData || d?.inline_data; if (!inl?.data) throw new Error('gemini: no audio');
  const bin = Uint8Array.from(atob(inl.data), c => c.charCodeAt(0)), mime = String(inl.mimeType || inl.mime_type || '');
  if (/wav|mpeg|mp3|ogg/.test(mime)) return new Response(bin, { headers: { 'Content-Type': mime } });
  const rate = parseInt((mime.match(/rate=(\d+)/) || [])[1], 10) || 24000;
  return new Response(pcmToWav(bin, rate), { headers: { 'Content-Type': 'audio/wav' } });
}

const withTimeout = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);

/* speak: returns a Response of MP3 audio, plus which engine was used */
const VLANG = { es: 'Spanish', fr: 'French', pt: 'Portuguese', de: 'German', it: 'Italian', zh: 'Mandarin Chinese', ja: 'Japanese', ko: 'Korean', hi: 'Hindi', th: 'Thai' };
export async function speak(env, { text, voice, mode, tone = 'neutral', engine, gvoice, premium = true, lang = null }) {
  const L = VLANG[lang] || null;
  const v = 'orion',   // one voice for everyone; older saved choices are ignored
    d = DELIVERY[mode] || DELIVERY.standard, t0 = Date.now(), say = speakable(text);
  const T = TONES[tone] !== undefined ? tone : 'neutral';
  for (const e of order(env, v, engine, premium)) {
    try {
      if (e === 'gemini') {
        if (!engines(env).gemini) throw new Error('not set up');
        const res = await geminiSpeak(env, say, [d.cue, TONES[T]].filter(Boolean).join(', '));
        return { res, engine: 'gemini', firstByteMs: Date.now() - t0 };
      }
      if (e === 'gcf') {
        if (!env.AI) throw new Error('no AI binding');
        const cue = [d.cue, TONES[T]].filter(Boolean).join(', ');
        const text = env.GEMINI_CUES === '0' ? say : L ? `Say this in ${L}, with natural native ${L} pronunciation, in a ${cue.replace(/, with a soft British polish/, '')} way, like a calm, impeccably polite AI butler: unhurried, articulate, gently warm: ${say}` : `Say this in a ${cue} way, like a calm, impeccably polite AI butler: unhurried, articulate, gently warm, with a soft British polish and a hint of dry wit: ${say}`;
        try {
          const out = await withTimeout(env.AI.run(GEMINI_CF_MODEL, { text, voice: gvoice && GEMINI_PRESETS.includes(gvoice) ? gvoice : (env.GEMINI_VOICE || 'Algieba'), temperature: 0.7 },
            env.AI_GATEWAY ? { gateway: { id: env.AI_GATEWAY } } : undefined), parseInt(env.GEMINI_TIMEOUT_MS || '4500', 10));
          const res = await toAudio(out); if (!res) throw new Error('gcf: no audio');
          return { res, engine: 'gcf', firstByteMs: Date.now() - t0 };
        } catch (x) { if (!engine) gcfDownUntil = Date.now() + 10 * 60e3; throw x; }
      }
      if (e === 'eleven') {
        const vid = await elevenPick(env, v); if (!env.ELEVENLABS_API_KEY || !vid) throw new Error('not set up');
        const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(vid)}/stream?output_format=mp3_44100_128`, {
          method: 'POST', signal: AbortSignal.timeout(15000), headers: { 'xi-api-key': env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
          body: JSON.stringify({ text: `${ELEVEN_TAG[T] ? ELEVEN_TAG[T] + ' ' : ''}${say}`, model_id: env.ELEVENLABS_MODEL || 'eleven_v4_turbo', voice_settings: { stability: d.stability, similarity_boost: 0.8, speed: d.speed, use_speaker_boost: true } })
        });
        if (!r.ok) throw new Error('eleven ' + r.status);
        return { res: r, engine: 'eleven', firstByteMs: Date.now() - t0 };
      }
      if (e === 'inworld') {
        const cue = [d.cue, TONES[T]].filter(Boolean).join(', ');
        const out = await withTimeout(env.AI.run(INWORLD_MODEL, { text: `[speak ${cue}] ${say}`, voice_id: env.ORION_VOICE || VOICES[v].inworld, output_format: 'mp3', temperature: 0.9, timestamp_type: 'none' },
          env.AI_GATEWAY ? { gateway: { id: env.AI_GATEWAY } } : undefined), 4500);
        const res = await toAudio(out); if (!res) throw new Error('inworld: no audio');
        return { res, engine: 'inworld', firstByteMs: Date.now() - t0 };
      }
      if (L) throw new Error('aura speaks English only');
      if (!env.AI) throw new Error('no AI binding');
      const out = await env.AI.run(TTS_MODEL, { text: say, speaker: VOICES[v].aura, encoding: 'mp3' }, { returnRawResponse: true });
      const res = await toAudio(out); if (!res) throw new Error('aura: no audio');
      return { res, engine: 'aura', firstByteMs: Date.now() - t0 };
    } catch (err) { if (engine) bad(`The ${engine} voice engine did not respond.`, 502); }
  }
  bad('Voice is not set up on this server yet.', 503);
}

export async function voiceApi(env, req, p, m, body, u) {
  if (p === '/api/voice/info' && m === 'GET') {
    const day = new Date().toISOString().slice(0, 10), plus = await hasPlus(env, u.id).catch(() => false), L = voiceLimits(env, plus);
    const me = await first(env.DB, `SELECT premium_sec,total_sec FROM voice_usage WHERE user_id=? AND day=?`, u.id, day).catch(() => null);
    return json({ voice: 'orion', voices: [{ id: 'orion', label: 'Orion' }], engines: engines(env), today: { usedSec: me?.total_sec || 0, limitSec: L.totalSec, premiumLeftSec: Math.max(0, L.premiumSec - (me?.premium_sec || 0)) } });
  }
  if (p !== '/api/voice' || m !== 'POST') return null;
  const text = str(body.text, 900).trim(); if (!text) bad('Nothing to say.');
  if (await limited(env, 'voice:' + u.id, 150, 3600e3)) bad('That is a lot of talking for one hour. Try again soon.', 429);
  const mode = DELIVERY[body.mode] ? body.mode : 'standard';
  const tone = ['excited', 'empathetic', 'serious', 'curious', 'neutral'].includes(body.tone) ? body.tone : 'neutral';
  // budget check before speaking
  const day = new Date().toISOString().slice(0, 10), month = day.slice(0, 7), sec = estSec(text);
  const [plus, me, g] = await Promise.all([hasPlus(env, u.id).catch(() => false),
    first(env.DB, `SELECT premium_sec,total_sec FROM voice_usage WHERE user_id=? AND day=?`, u.id, day).catch(() => null),
    first(env.DB, `SELECT cost_micro FROM voice_usage WHERE user_id='_global' AND day=?`, month).catch(() => null)]);
  const L = voiceLimits(env, plus), used = me?.total_sec || 0, prem = me?.premium_sec || 0, spent = g?.cost_micro || 0;
  if (used + sec > L.totalSec) return json({ error: "That's today's voice time. Let's keep going in chat, it's unlimited.", code: 'voice_daily', resets: 'tomorrow' }, 429);
  const premium = prem + sec <= L.premiumSec && spent + sec * VOICE_MICRO_PER_SEC <= L.budgetMicro;
  const short = text.length <= 140 && typeof caches !== 'undefined';
  const ck = short ? new Request(`https://voice-cache.orion/${premium ? 'p' : 's'}/${mode}/${tone}/${VLANG[body.lang] ? body.lang : 'en'}/${encodeURIComponent(text)}`) : null;
  if (ck) { const hit = await caches.default.match(ck).catch(() => null); if (hit) return new Response(hit.body, { headers: { 'Content-Type': hit.headers.get('Content-Type') || 'audio/mpeg', 'X-Orion-Voice-Engine': 'cache', 'Cache-Control': 'private, max-age=600' } }); }
  const lang = VLANG[body.lang] ? body.lang : null;
  const { res, engine } = await speak(env, { text, voice: body.voice, mode, tone, premium, lang });
  const isPrem = engine === 'gcf' || engine === 'gemini';
  try {
    await run(env.DB, `INSERT INTO voice_usage(user_id,day,premium_sec,total_sec) VALUES(?,?,?,?) ON CONFLICT(user_id,day) DO UPDATE SET premium_sec=premium_sec+excluded.premium_sec,total_sec=total_sec+excluded.total_sec`, u.id, day, isPrem ? sec : 0, sec);
    if (isPrem) await run(env.DB, `INSERT INTO voice_usage(user_id,day,cost_micro) VALUES('_global',?,?) ON CONFLICT(user_id,day) DO UPDATE SET cost_micro=cost_micro+excluded.cost_micro`, month, sec * VOICE_MICRO_PER_SEC);
  } catch { }
  if (ck) { const buf = await res.arrayBuffer(), ct = res.headers.get('Content-Type') || 'audio/mpeg';
    await caches.default.put(ck, new Response(buf, { headers: { 'Content-Type': ct, 'Cache-Control': 'public, max-age=604800' } })).catch(() => { });
    return new Response(buf, { headers: { 'X-Orion-Voice-Left': String(Math.max(0, L.totalSec - used - sec)), 'Content-Type': ct, 'Cache-Control': 'private, max-age=600', 'X-Orion-Voice-Engine': engine } }); }
  return new Response(res.body, { headers: { 'X-Orion-Voice-Left': String(Math.max(0, L.totalSec - used - sec)), 'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg', 'Cache-Control': 'private, max-age=600', 'X-Orion-Voice-Engine': engine } });
}

/* ---------- Voice Lab (admins): same script, every engine, measured ---------- */
export async function voiceLabApi(env, p, m, body, admin) {
  if (!p.startsWith('/voicelab')) return null;
  if (p === '/voicelab' && m === 'GET') {
    const rows = await all(env.DB, `SELECT provider,voice,mode,count(*) n,round(avg(first_byte_ms)) fb,round(avg(total_ms)) total,round(avg(naturalness),1) naturalness,round(avg(clarity),1) clarity,round(avg(expressive),1) expressive,round(avg(pronunciation),1) pronunciation FROM voice_lab GROUP BY provider,voice,mode ORDER BY provider,voice,mode`);
    return json({ engines: engines(env), geminiVoices: GEMINI_PRESETS, voices: Object.keys(VOICES), modes: Object.keys(DELIVERY), results: rows,
      cost: { gcf: 'Gemini 3.8 Flash TTS via Cloudflare: billed by Cloudflare (needs AI credits)', gemini: 'Gemini TTS: billed per token by Google', aura: 'Workers AI Aura-2: billed per character by Cloudflare', inworld: 'Inworld TTS-2 on Workers AI: billed per character by Cloudflare', eleven: 'ElevenLabs: billed per character by your plan' } });
  }
  if (p === '/voicelab/run' && m === 'POST') {
    const script = str(body.text, 600).trim() || bad('Add a script.'), engine = ['gcf', 'gemini', 'eleven', 'inworld', 'aura'].includes(body.engine) ? body.engine : 'aura', voice = VOICES[body.voice] ? body.voice : 'bright', mode = DELIVERY[body.mode] ? body.mode : 'standard';
    const t0 = Date.now(), { res, firstByteMs } = await speak(env, { text: script, voice, mode, engine, gvoice: str(body.gvoice, 30) });
    const buf = await res.arrayBuffer(), total = Date.now() - t0;
    const lid = id('vl_'); await run(env.DB, `INSERT INTO voice_lab(id,provider,voice,mode,script,first_byte_ms,total_ms,bytes,admin_id) VALUES(?,?,?,?,?,?,?,?,?)`, lid, engine, voice, mode, script, firstByteMs, total, buf.byteLength, admin.id);
    return new Response(buf, { headers: { 'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg', 'X-Lab-Id': lid, 'X-First-Byte-Ms': String(firstByteMs), 'X-Total-Ms': String(total) } });
  }
  const mm = p.match(/^\/voicelab\/([\w-]+)\/rate$/);
  if (mm && m === 'POST') {
    const sc = k => Math.max(1, Math.min(5, parseInt(body[k], 10) || 0)) || null;
    await run(env.DB, `UPDATE voice_lab SET naturalness=?,clarity=?,expressive=?,pronunciation=?,notes=? WHERE id=?`, sc('natural'), sc('clarity'), sc('expressive'), sc('pronunciation'), str(body.notes, 300), mm[1]);
    return json({ ok: true });
  }
  return null;
}

/* speech to text for browsers without built-in recognition: Whisper on Workers AI */
export const STT_MODEL = '@cf/openai/whisper-large-v3-turbo';
export async function listen(env, req, u) {
  if (!env.AI) bad('Voice is not set up on this server yet.', 503);
  if (await limited(env, 'listen:' + u.id, 200, 3600e3)) bad('That is a lot of talking for one hour. Try again soon.', 429);
  const buf = new Uint8Array(await req.arrayBuffer());
  if (!buf.length) bad('No audio received.'); if (buf.length > 4 * 1024 * 1024) bad('That recording is too long. Keep it under a minute.', 413);
  let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  const out = await env.AI.run(STT_MODEL, { audio: btoa(bin) });
  return json({ text: String(out?.text || '').trim() });
}
