// Streak shields, history and milestones.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import crypto from 'node:crypto';
const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const sqlite = new DatabaseSync(':memory:'); for (const f of ['0001_init.sql', '0002_memory.sql', '0003_connected_intelligence.sql', '0004_billing.sql', '0005_orion_plus.sql', '0006_streaks.sql', '0007_voice_email_hooks.sql', '0008_streak_shields.sql', '0009_streak_comeback_nudges.sql', '0010_founders.sql', '0011_notifications.sql', '0016_user_country.sql', '0017_consent.sql']) sqlite.exec(fs.readFileSync(ROOT + '/migrations/' + f, 'utf8'));
const norm = v => v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v;
const DB = { prepare(sql) { const st = sqlite.prepare(sql); let ps = []; const o = { bind(...p) { ps = p.map(norm); return o; }, async all() { return { results: st.all(...ps) }; }, async first() { return st.get(...ps) ?? null; }, async run() { const r = st.run(...ps); return { meta: { changes: Number(r.changes) } }; } }; return o; } };
globalThis.caches = { default: { match: async () => null, put: async () => {} } };
const sent = []; const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init = {}) => { url = String(url); if (url.startsWith('https://api.stripe.com/')) { sent.push({ url, body: String(init.body) }); if (url.includes('checkout/sessions')) return Response.json({ id: 'cs_1', url: 'https://checkout.stripe.com/c/pay/cs_1' }); if (url.includes('billing_portal')) return Response.json({ url: 'https://billing.stripe.com/p/session/1' }); } return realFetch(url, init); };
const base = { DB, SESSION_SALT: 's'.repeat(24), APP_URL: 'https://orion.test', ASSETS: { fetch: async () => new Response('') } };
const env = { ...base, STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_PRICE_ID: 'price_5', STRIPE_WEBHOOK_SECRET: 'whsec_test' };
const { default: worker } = await import(ROOT + '/src/index.js');
const ok = (c, l) => { console.log((c ? 'PASS ' : 'FAIL ') + l); if (!c) process.exitCode = 1; };
const jar = { a: '', b: '', c: '' };
const as = who => async (m, p, b) => { const res = await worker.fetch(new Request('https://orion.test' + p, { method: m, headers: { 'Content-Type': 'application/json', 'X-Orion': '1', cookie: jar[who] }, body: b === undefined ? undefined : JSON.stringify(b) }), env, { waitUntil() {} }); const sc = res.headers.get('set-cookie'); if (sc?.includes('orion_sid')) jar[who] = sc.split(';')[0]; const t = await res.text(); try { return { status: res.status, body: JSON.parse(t) }; } catch { return { status: res.status, body: t }; } };
const A = as('a'), B = as('b'), C = as('c');
const day = (o = 0) => new Date(Date.now() + o * 864e5).toISOString().slice(0, 10);

await A('GET', '/api/streaks'); await A('PUT', '/api/streaks/profile', { username: 'maya' });
let r = await A('POST', '/api/streaks', { category: 'reading', title: 'Read 10 pages' }); const sid = r.body.id;
const uid = sqlite.prepare(`SELECT user_id FROM streak_members WHERE streak_id=?`).get(sid).user_id;
const setRow = (count, last, shields) => sqlite.prepare(`UPDATE streak_members SET count=?,best=?,last_day=?,shields=? WHERE streak_id=? AND user_id=?`).run(count, count, last, shields, sid, uid);
setRow(6, day(-1), 0); r = await A('POST', `/api/streaks/${sid}/checkin`, { day: day() });
ok(r.body.count === 7 && r.body.shields === 1 && r.body.earnedShield && r.body.milestone === 7, 'day 7 earns a shield and is a milestone');
setRow(10, day(-3), 2); r = await A('GET', '/api/streaks?day=' + day()); ok(r.body.streaks[0].count === 10 && r.body.streaks[0].shields === 2, 'two shields keep a streak alive across two missed days');
r = await A('POST', `/api/streaks/${sid}/checkin`, { day: day() }); ok(r.body.count === 11 && r.body.usedShields === 2 && r.body.shields === 0, 'checking in spends the shields and the count keeps going');
r = await A('GET', '/api/streaks?day=' + day()); const d = r.body.streaks[0].days; ok(d.filter(x => x[1] === 'shield').length === 2 && d.some(x => x[0] === day() && x[1] === 'done'), 'history shows shielded and checked-in days');
setRow(10, day(-3), 1); r = await A('GET', '/api/streaks?day=' + day()); ok(r.body.streaks[0].count === 0, 'not enough shields: the streak shows as broken');
r = await A('POST', `/api/streaks/${sid}/checkin`, { day: day() }); ok(r.body.count === 1 && r.body.restarted && r.body.shields === 1, 'starting over keeps the shields you had');
setRow(20, day(-1), 0); r = await A('GET', '/api/streaks/leaderboard?category=all'); ok(r.body.board[0].count === 20, 'live streaks show on the leaderboard');
setRow(20, day(-2), 1); r = await A('GET', '/api/streaks/leaderboard?category=all'); ok(r.body.board.length === 1, 'a shielded streak stays on the leaderboard');
setRow(20, day(-3), 0); r = await A('GET', '/api/streaks/leaderboard?category=all'); ok(r.body.board.length === 0, 'a broken streak drops off the leaderboard');
/* comeback */
const setFull = (count, last, shields, lost, cb) => sqlite.prepare(`UPDATE streak_members SET count=?,best=?,last_day=?,shields=?,lost_count=?,comeback=? WHERE streak_id=? AND user_id=?`).run(count, Math.max(count, 40), last, shields, lost, cb, sid, uid);
setFull(40, day(-3), 0, 0, 0); r = await A('POST', `/api/streaks/${sid}/checkin`, { day: day() });
ok(r.body.count === 1 && r.body.comeback && r.body.comeback.from === 40 && r.body.comeback.progress === 1, 'a broken 40-day streak opens a comeback');
setFull(2, day(-1), 0, 40, 2); r = await A('POST', `/api/streaks/${sid}/checkin`, { day: day() });
ok(r.body.restored && r.body.count === 43 && !r.body.comeback, 'three days in a row bring the old count back');
setFull(3, day(-3), 0, 0, 0); r = await A('POST', `/api/streaks/${sid}/checkin`, { day: day() }); ok(!r.body.comeback, 'short streaks do not get a comeback');
/* nudges */
await B('GET', '/api/streaks'); await B('PUT', '/api/streaks/profile', { username: 'leo' });
await A('POST', `/api/streaks/${sid}/invite`, { username: 'leo' }); await B('POST', `/api/streaks/${sid}/accept`);
r = await A('POST', `/api/streaks/${sid}/nudge`, { username: 'leo' }); ok(r.status === 200, 'you can nudge a friend on a shared streak');
r = await B('GET', '/api/streaks?day=' + day()); ok(r.body.streaks[0].nudgedBy[0] === 'maya', 'the friend sees who nudged them');
r = await A('GET', '/api/streaks?day=' + day()); ok(r.body.streaks[0].members[0].nudged === true, 'you see that you already nudged them');
await B('POST', `/api/streaks/${sid}/checkin`, { day: day() }); r = await A('POST', `/api/streaks/${sid}/nudge`, { username: 'leo' }); ok(r.status === 409, 'no nudging someone who already checked in');
r = await A('POST', `/api/streaks/${sid}/nudge`, { username: 'stranger' }); ok(r.status === 404, 'only friends on the streak can be nudged');
