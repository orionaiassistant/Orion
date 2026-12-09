// Orion Voice. Orion owns the layer: voice identity, mode personality and delivery, and which engine speaks.
// Engines are swappable:
//   premium: ElevenLabs (streaming, most expressive)   needs ELEVENLABS_API_KEY + a voice ID per Orion voice
//   default: Deepgram Aura-2 on Cloudflare Workers AI   no extra account; works the moment the Worker is deployed
//   last resort: the device's own voice (handled in the app)
import { json, bad, str, id, all, first, run, limited } from './lib.js';

/* Orion's four voices. Same names everywhere; the engine behind each can change without the app noticing. */
export const VOICES = {
  bright: { label: 'Bright', gender: 'female', aura: 'thalia', eleven: 'ELEVEN_VOICE_BRIGHT' },
  warm:   { label: 'Warm',   gender: 'female', aura: 'helena', eleven: 'ELEVEN_VOICE_WARM' },
  smooth: { label: 'Smooth', gender: 'male',   aura: 'arcas',  eleven: 'ELEVEN_VOICE_SMOOTH' },
  calm:   { label: 'Calm',   gender: 'male',   aura: 'orion',  eleven: 'ELEVEN_VOICE_CALM' }
};
export const TTS_MODEL = '@cf/deepgram/aura-2-en';

/* Each mode keeps the same voice but changes its delivery. ElevenLabs reads these settings directly;
   for Aura-2 the personality comes through the words themselves (see MODE_GUIDE in ai.js). */
export const DELIVERY = {
  standard: { speed: 1.0, stability: 0.5, style: 0.25 },
  polaris:  { speed: 1.04, stability: 0.62, style: 0.18 }, // precise, composed
  nova:     { speed: 1.08, stability: 0.38, style: 0.55 }, // energetic, inventive
  atlas:    { speed: 0.96, stability: 0.66, style: 0.2 },  // thoughtful, grounded
  aura:     { speed: 1.06, stability: 0.35, style: 0.65 }  // uplifting, warm, high energy
};

const elevenId = (env, v) => env[VOICES[v].eleven] || null;
export function engines(env) { return { eleven: !!env.ELEVENLABS_API_KEY && Object.keys(VOICES).some(v => elevenId(env, v)), aura: !!env.AI }; }

/* speak: returns a streaming Response of MP3 audio, plus which engine was used */
export async function speak(env, { text, voice, mode, engine }) {
  const v = VOICES[voice] ? voice : 'bright', d = DELIVERY[mode] || DELIVERY.standard, t0 = Date.now();
  const want = engine || (engines(env).eleven && elevenId(env, v) ? 'eleven' : 'aura');
  if (want === 'eleven') {
    const vid = elevenId(env, v); if (!env.ELEVENLABS_API_KEY || !vid) bad('ElevenLabs is not set up for this voice.', 503);
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(vid)}/stream?output_format=mp3_44100_64&optimize_streaming_latency=3`, {
      method: 'POST', headers: { 'xi-api-key': env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({ text, model_id: env.ELEVENLABS_MODEL || 'eleven_flash_v2_5', voice_settings: { stability: d.stability, similarity_boost: 0.8, style: d.style, speed: d.speed, use_speaker_boost: true } })
    });
    if (!r.ok) { if (engine) bad('ElevenLabs did not respond (' + r.status + ').', 502); return speak(env, { text, voice: v, mode, engine: 'aura' }); }
    return { res: r, engine: 'eleven', firstByteMs: Date.now() - t0 };
  }
  if (!env.AI) bad('Voice is not set up on this server yet.', 503);
  const out = await env.AI.run(TTS_MODEL, { text, speaker: VOICES[v].aura, encoding: 'mp3' }, { returnRawResponse: true });
  const res = out instanceof Response ? out : new Response(out);
  return { res, engine: 'aura', firstByteMs: Date.now() - t0 };
}

export async function voiceApi(env, req, p, m, body, u) {
  if (p === '/api/voice/info' && m === 'GET') return json({ voices: Object.entries(VOICES).map(([id, v]) => ({ id, label: v.label, gender: v.gender })), engines: engines(env) });
  if (p !== '/api/voice' || m !== 'POST') return null;
  const text = str(body.text, 900).trim(); if (!text) bad('Nothing to say.');
  if (await limited(env, 'voice:' + u.id, 150, 3600e3)) bad('That is a lot of talking for one hour. Try again soon.', 429);
  const mode = DELIVERY[body.mode] ? body.mode : 'standard';
  const { res, engine } = await speak(env, { text, voice: body.voice, mode });
  return new Response(res.body, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, max-age=600', 'X-Orion-Voice-Engine': engine } });
}

/* ---------- Voice Lab (admins): same script, every engine, measured ---------- */
export async function voiceLabApi(env, p, m, body, admin) {
  if (!p.startsWith('/voicelab')) return null;
  if (p === '/voicelab' && m === 'GET') {
    const rows = await all(env.DB, `SELECT provider,voice,mode,count(*) n,round(avg(first_byte_ms)) fb,round(avg(total_ms)) total,round(avg(naturalness),1) naturalness,round(avg(clarity),1) clarity,round(avg(expressive),1) expressive,round(avg(pronunciation),1) pronunciation FROM voice_lab GROUP BY provider,voice,mode ORDER BY provider,voice,mode`);
    return json({ engines: engines(env), voices: Object.keys(VOICES), modes: Object.keys(DELIVERY), results: rows,
      cost: { aura: 'Workers AI Aura-2: billed per character by Cloudflare (see Workers AI pricing)', eleven: 'ElevenLabs: billed per character by your plan' } });
  }
  if (p === '/voicelab/run' && m === 'POST') {
    const script = str(body.text, 600).trim() || bad('Add a script.'), engine = body.engine === 'eleven' ? 'eleven' : 'aura', voice = VOICES[body.voice] ? body.voice : 'bright', mode = DELIVERY[body.mode] ? body.mode : 'standard';
    const t0 = Date.now(), { res, firstByteMs } = await speak(env, { text: script, voice, mode, engine });
    const buf = await res.arrayBuffer(), total = Date.now() - t0;
    const lid = id('vl_'); await run(env.DB, `INSERT INTO voice_lab(id,provider,voice,mode,script,first_byte_ms,total_ms,bytes,admin_id) VALUES(?,?,?,?,?,?,?,?,?)`, lid, engine, voice, mode, script, firstByteMs, total, buf.byteLength, admin.id);
    return new Response(buf, { headers: { 'Content-Type': 'audio/mpeg', 'X-Lab-Id': lid, 'X-First-Byte-Ms': String(firstByteMs), 'X-Total-Ms': String(total) } });
  }
  const mm = p.match(/^\/voicelab\/([\w-]+)\/rate$/);
  if (mm && m === 'POST') {
    const sc = k => Math.max(1, Math.min(5, parseInt(body[k], 10) || 0)) || null;
    await run(env.DB, `UPDATE voice_lab SET naturalness=?,clarity=?,expressive=?,pronunciation=?,notes=? WHERE id=?`, sc('natural'), sc('clarity'), sc('expressive'), sc('pronunciation'), str(body.notes, 300), mm[1]);
    return json({ ok: true });
  }
  return null;
}
