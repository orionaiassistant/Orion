// Streaks: one check-in per day, 8 categories, streaks shared with friends by username, and an opt-in leaderboard.
// The leaderboard shows only usernames, categories and counts, and only for people who chose a username and left it on.
import { json, bad, str, id, all, first, run, limited } from './lib.js';
import { badgesFor } from './founders.js';

export const CATS = ['fitness', 'reading', 'learning', 'mindful', 'health', 'money', 'creative', 'gratitude'];
// curated streak types per category: each has its own leaderboard. Custom streaks count toward the category board.
export const KINDS = {
  fitness: ['walk10', 'stretch5', 'move20', 'squats10', 'stairs', 'dance'],
  reading: ['pages5', 'read10', 'audiobook', 'article', 'bedtime', 'chapter'],
  learning: ['language10', 'word', 'lesson', 'instrument', 'puzzle', 'fact'],
  mindful: ['breathe2', 'meditate5', 'noscreen5', 'notice3', 'reflect', 'outside'],
  health: ['water', 'produce', 'meds', 'bed11', 'floss', 'vitamins'],
  money: ['logspend', 'nospend', 'save5', 'balance', 'cook', 'skipbuy'],
  creative: ['write3', 'sketch', 'photo', 'music10', 'newdish', 'idea'],
  gratitude: ['grateful1', 'thank', 'kind', 'text', 'moment', 'compliment']
};
const RESERVED = new Set(['orion', 'admin', 'support', 'help', 'system', 'anthropic', 'staff', 'moderator', 'root', 'null', 'undefined']);
const DAY = 86400e3;
const ymd = t => new Date(t).toISOString().slice(0, 10);
const dayNum = d => Math.round(Date.parse(d + 'T00:00:00Z') / DAY);
export const nameOk = n => typeof n === 'string' && /^[a-z0-9_.]{3,20}$/i.test(n) && !/^[._]|[._]$|\.\./.test(n) && !RESERVED.has(n.toLowerCase());

/* the local day the person is in: trust the app's date only within a day of server time (time zones) */
function today(body) {
  const d = typeof body?.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.day) ? body.day : ymd(Date.now());
  if (Math.abs(dayNum(d) - dayNum(ymd(Date.now()))) > 1) bad('That date is not today.');
  return d;
}
/* a streak is alive if the last check-in was today or yesterday, or if shields can cover every day missed since */
const alive = (m, d) => m.last_day && dayNum(d) - dayNum(m.last_day) <= 1 + (m.shields || 0) ? m.count : 0;
export const MILESTONES = [3, 7, 14, 30, 50, 100, 200, 365, 500, 1000];
const MAX_SHIELDS = 2;
const dayStr = n => new Date(n * DAY).toISOString().slice(0, 10);

export async function streakApi(env, req, p, m, body, u) {
  if (!p.startsWith('/api/streaks')) return null;
  const uid = u.id, url = new URL(req.url);
  const me = await first(env.DB, `SELECT username,on_board FROM users WHERE id=?`, uid);
  const d = today(m === 'GET' ? { day: url.searchParams.get('day') } : body);

  if (p === '/api/streaks' && m === 'GET') {
    // remember the person's time zone so evening "keep your streak" reminders arrive at their 8 PM
    const tz = str(url.searchParams.get('tz'), 64);
    if (tz) { let okTz = false; try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); okTz = true } catch { }
      if (okTz) await run(env.DB, `UPDATE users SET prefs=json_set(coalesce(prefs,'{}'),'$.tz',?) WHERE id=? AND coalesce(json_extract(prefs,'$.tz'),'')<>?`, tz, uid, tz).catch(() => { }); }
    const rows = await all(env.DB, `SELECT s.id,s.category,s.kind,s.title,s.owner_id,sm.status,sm.count,sm.best,sm.last_day,sm.shields,sm.lost_count,sm.comeback,iu.username invited_by
      FROM streak_members sm JOIN streaks s ON s.id=sm.streak_id LEFT JOIN users iu ON iu.id=sm.invited_by WHERE sm.user_id=? AND sm.status IN ('active','invited') ORDER BY s.created_at`, uid);
    const ids = rows.map(r => r.id), members = ids.length ? await all(env.DB, `SELECT sm.streak_id,sm.user_id,sm.status,sm.count,sm.last_day,sm.shields,u.id uid,u.username FROM streak_members sm JOIN users u ON u.id=sm.user_id WHERE sm.streak_id IN (${ids.map(() => '?').join(',')}) AND sm.status IN ('active','invited')`, ...ids) : [];
    /* the last 6 weeks of check-ins, for the calendar and the week row */
    const hist = ids.length ? await all(env.DB, `SELECT streak_id,day,kind FROM streak_days WHERE user_id=? AND day>=? AND streak_id IN (${ids.map(() => '?').join(',')})`, uid, dayStr(dayNum(d) - 41), ...ids) : [];
    const nudges = ids.length ? await all(env.DB, `SELECT n.streak_id,u.username FROM streak_nudges n JOIN users u ON u.id=n.from_id WHERE n.to_id=? AND n.day=?`, uid, d) : [];
    const sent = ids.length ? await all(env.DB, `SELECT streak_id,to_id FROM streak_nudges WHERE from_id=? AND day=?`, uid, d) : [];
    const cheersIn = ids.length ? await all(env.DB, `SELECT c.streak_id,c.kind,u.username FROM streak_cheers c JOIN users u ON u.id=c.from_id WHERE c.to_id=? AND c.day>=?`, uid, dayStr(dayNum(d) - 1)) : [];
    const cheersOut = ids.length ? await all(env.DB, `SELECT streak_id,to_id,kind FROM streak_cheers WHERE from_id=? AND day=?`, uid, d) : [];
    const notes = ids.length ? await all(env.DB, `SELECT streak_id,day,note,mood FROM streak_days WHERE user_id=? AND kind='done' AND (note IS NOT NULL OR mood IS NOT NULL) AND day>=? ORDER BY day DESC LIMIT 60`, uid, dayStr(dayNum(d) - 30)) : [];
    /* a comeback is open while the new run is unbroken and under 3 days */
    const cb = r => r.lost_count > 0 && alive(r, d) > 0 && r.comeback < 3 ? { from: r.lost_count, progress: r.comeback } : null;
    const mb = await badgesFor(env, members.map(x => x.uid));
    const view = r => ({ id: r.id, shields: r.shields || 0, comeback: cb(r), nudgedBy: nudges.filter(n => n.streak_id === r.id).map(n => n.username || 'friend'), cheers: cheersIn.filter(c => c.streak_id === r.id).map(c => ({ from: c.username || 'friend', kind: c.kind })), notes: notes.filter(x => x.streak_id === r.id).slice(0, 7).map(x => ({ day: x.day, note: x.note || '', mood: x.mood || null })), days: hist.filter(h => h.streak_id === r.id).map(h => [h.day, h.kind]), category: r.category, kind: r.kind || null, title: r.title, mine: r.owner_id === uid, count: alive(r, d), best: r.best, checkedToday: r.last_day === d,
      members: members.filter(x => x.streak_id === r.id && x.user_id !== uid).map(x => ({ username: x.username || 'friend', status: x.status, count: alive(x, d), checkedToday: x.last_day === d, cheered: (cheersOut.find(n => n.streak_id === x.streak_id && n.to_id === x.user_id) || {}).kind || null, nudged: sent.some(n => n.streak_id === r.id && n.to_id === x.uid), badges: mb[x.uid] || [] })) });
    /* community, counted anonymously: how many people showed up today, and how many keep a streak alive */
    const ct = await first(env.DB, `SELECT count(DISTINCT user_id) n FROM streak_days WHERE day=?`, d).catch(() => null);
    const ca = await first(env.DB, `SELECT count(DISTINCT user_id) n FROM streak_members WHERE status='active' AND count>0 AND julianday(?)-julianday(last_day) <= 1 + shields`, d).catch(() => null);
    const community = { today: ct?.n || 0, active: ca?.n || 0 };
    return json({ day: d, community, username: me?.username || null, onBoard: !!me?.on_board, categories: CATS,
      streaks: rows.filter(r => r.status === 'active').map(view), invites: rows.filter(r => r.status === 'invited').map(r => ({ ...view(r), from: r.invited_by })) });
  }

  // name check: is a username free to take, or does a friend with that name exist? (only shared usernames are public anyway)
  if (p === '/api/streaks/name' && m === 'GET') {
    const n = String(url.searchParams.get('u') || '').trim().replace(/^@/, '').slice(0, 20);
    if (!nameOk(n)) return json({ name: n, valid: false, available: false, exists: false, self: false });
    const row = await first(env.DB, `SELECT id FROM users WHERE lower(username)=lower(?)`, n);
    return json({ name: n, valid: true, available: !row, exists: !!row && row.id !== uid, self: !!row && row.id === uid });
  }

  if (p === '/api/streaks/profile' && m === 'PUT') {
    if (body.username !== undefined) {
      const n = str(body.username, 20).replace(/^@/, '');
      if (!nameOk(n)) bad('Usernames are 3–20 letters, numbers, dots or underscores.');
      const taken = await first(env.DB, `SELECT id FROM users WHERE lower(username)=lower(?) AND id<>?`, n, uid);
      if (taken) bad('That username is taken. Try another.', 409);
      await run(env.DB, `UPDATE users SET username=? WHERE id=?`, n, uid);
    }
    if (body.onBoard !== undefined) await run(env.DB, `UPDATE users SET on_board=? WHERE id=?`, body.onBoard ? 1 : 0, uid);
    const r = await first(env.DB, `SELECT username,on_board FROM users WHERE id=?`, uid);
    return json({ username: r.username, onBoard: !!r.on_board });
  }

  if (p === '/api/streaks/leaderboard' && m === 'GET') {
    const cat = url.searchParams.get('category'), kind = url.searchParams.get('kind'), since = ymd(Date.now() - 2 * DAY);
    const args = [d]; let where = `sm.status='active' AND julianday(?)-julianday(sm.last_day) <= 1 + sm.shields AND sm.count>0 AND u.username IS NOT NULL AND u.on_board=1 AND u.status='active'`;
    if (CATS.includes(cat)) { where += ` AND s.category=?`; args.push(cat); if (KINDS[cat].includes(kind)) { where += ` AND s.kind=?`; args.push(kind); } }
    const rows = await all(env.DB, `SELECT u.id uid,u.username,s.category,max(sm.count) count FROM streak_members sm JOIN streaks s ON s.id=sm.streak_id JOIN users u ON u.id=sm.user_id
      WHERE ${where} GROUP BY u.id${CATS.includes(cat) ? '' : ',s.category'} ORDER BY count DESC, u.username LIMIT 200`, ...args);
    /* one line per person: their longest live streak */
    const seen = new Set(), list = [];
    for (const r of rows) { if (seen.has(r.uid)) continue; seen.add(r.uid); list.push(r); if (list.length >= 50) break; }
    let rank = 0, prev = null;
    const bmap = await badgesFor(env, list.map(r => r.uid));
    const out = list.map((r, i) => { if (r.count !== prev) { rank = i + 1; prev = r.count; } return { rank, username: r.username, category: r.category, count: r.count, you: r.uid === uid, badges: bmap[r.uid] || [] }; });
    return json({ category: CATS.includes(cat) ? cat : 'all', kind: CATS.includes(cat) && KINDS[cat].includes(kind) ? kind : null, board: out, youOnBoard: !!(me?.username && me.on_board) });
  }

  if (p === '/api/streaks' && m === 'POST') {
    const cat = CATS.includes(body.category) ? body.category : bad('Pick one of the 8 categories.');
    const title = str(body.title, 60) || bad('Give your streak a name.');
    const kind = KINDS[cat].includes(body.kind) ? body.kind : null;
    const n = await first(env.DB, `SELECT count(*) n FROM streak_members WHERE user_id=? AND status='active'`, uid);
    if (n.n >= 30) bad('You can have up to 30 streaks at once.');
    const sid = id('st_');
    await run(env.DB, `INSERT INTO streaks(id,owner_id,category,kind,title) VALUES(?,?,?,?,?)`, sid, uid, cat, kind, title);
    await run(env.DB, `INSERT INTO streak_members(streak_id,user_id,status) VALUES(?,?,'active')`, sid, uid);
    const invited = [], missing = [];
    for (const name of (Array.isArray(body.invite) ? body.invite : []).slice(0, 10)) { const r = await invite(sid, name); (r ? invited : missing).push(name); }
    return json({ id: sid, invited, missing }, 201);
  }

  const mm = p.match(/^\/api\/streaks\/([\w-]+)\/(checkin|invite|accept|decline|leave|nudge|cheer|note)$/);
  if (mm && m === 'POST') {
    const [, sid, act] = mm;
    const row = await first(env.DB, `SELECT * FROM streak_members WHERE streak_id=? AND user_id=?`, sid, uid);
    if (!row || row.status === 'left') bad('Not found', 404);
    if (act === 'accept' || act === 'decline') {
      if (row.status !== 'invited') bad('There is no invite to answer.', 409);
      if (act === 'accept') await run(env.DB, `UPDATE streak_members SET status='active' WHERE streak_id=? AND user_id=?`, sid, uid);
      else await run(env.DB, `DELETE FROM streak_members WHERE streak_id=? AND user_id=?`, sid, uid);
      return json({ ok: true });
    }
    if (row.status !== 'active') bad('Accept the invite first.', 409);
    if (act === 'leave') { await run(env.DB, `UPDATE streak_members SET status='left' WHERE streak_id=? AND user_id=?`, sid, uid); return json({ ok: true }); }
    if (act === 'nudge') {
      if (!me?.username) bad('Choose a username first, so your friend knows who nudged them.', 409);
      const n = str(body.username, 21).replace(/^@/, '');
      const to = nameOk(n) && await first(env.DB, `SELECT u.id,sm.last_day FROM users u JOIN streak_members sm ON sm.user_id=u.id AND sm.streak_id=? AND sm.status='active' WHERE lower(u.username)=lower(?)`, sid, n);
      if (!to || to.id === uid) bad('That friend is not on this streak.', 404);
      if (to.last_day === d) bad('They already checked in today.', 409);
      if (await limited(env, 'nudge:' + uid, 30, DAY)) bad('Too many nudges today. Try again tomorrow.', 429);
      await run(env.DB, `INSERT INTO streak_nudges(streak_id,from_id,to_id,day) VALUES(?,?,?,?) ON CONFLICT DO NOTHING`, sid, uid, to.id, d);
      return json({ ok: true });
    }
    if (act === 'cheer') {
      if (!me?.username) bad('Choose a username first, so your friend knows who cheered.', 409);
      const kind = ['clap', 'fire', 'star', 'heart', 'muscle'].includes(body.kind) ? body.kind : 'clap';
      const n = str(body.username, 21).replace(/^@/, '');
      const to = nameOk(n) && await first(env.DB, `SELECT u.id FROM users u JOIN streak_members sm ON sm.user_id=u.id AND sm.streak_id=? AND sm.status='active' WHERE lower(u.username)=lower(?)`, sid, n);
      if (!to || to.id === uid) bad('That friend is not on this streak.', 404);
      if (await limited(env, 'cheer:' + uid, 60, DAY)) bad('Lots of cheering today! Try again tomorrow.', 429);
      await run(env.DB, `INSERT INTO streak_cheers(streak_id,from_id,to_id,day,kind) VALUES(?,?,?,?,?) ON CONFLICT(streak_id,from_id,to_id,day) DO UPDATE SET kind=excluded.kind`, sid, uid, to.id, d, kind);
      return json({ ok: true, kind });
    }
    if (act === 'note') {
      const note = str(body.note, 280), mood = ['great', 'good', 'okay', 'tough'].includes(body.mood) ? body.mood : null;
      const r = await run(env.DB, `UPDATE streak_days SET note=?,mood=? WHERE streak_id=? AND user_id=? AND day=? AND kind='done'`, note || null, mood, sid, uid, d);
      if (!r.meta?.changes) bad('Check in first, then add a note.', 409);
      return json({ ok: true });
    }
    if (act === 'invite') {
      if (!me?.username) bad('Choose a username first, so your friend knows who invited them.', 409);
      const ok = await invite(sid, body.username); if (!ok) bad('No one has that username yet. Check the spelling.', 404);
      return json({ ok: true, invited: str(body.username, 20) });
    }
    /* check in: once a day. Missed days are covered by shields if you have enough; otherwise the count starts over */
    if (row.last_day === d) return json({ already: true, count: row.count, best: row.best, shields: row.shields || 0 });
    if (row.last_day && dayNum(row.last_day) > dayNum(d)) bad('That date is not today.');
    const gap = row.last_day ? dayNum(d) - dayNum(row.last_day) : 0, missed = Math.max(0, gap - 1);
    let shields = row.shields || 0, used = 0, count;
    if (row.last_day && gap === 1) count = row.count + 1;
    else if (row.last_day && missed <= shields) { used = missed; shields -= missed; count = row.count + 1; }
    else count = 1;
    if (count === 1) shields = Math.min(shields, MAX_SHIELDS);
    /* comeback: a broken streak of 7+ days opens a 3-day window; finishing it brings the old count back */
    let lost = row.lost_count || 0, cbk = row.comeback || 0, restored = false;
    if (count === 1 && row.last_day) { const prev = row.count; lost = prev >= 7 && missed <= 4 ? prev : 0; cbk = lost ? 1 : 0; }
    else if (lost && cbk < 3) { cbk++; if (cbk >= 3) { count = lost + count; lost = 0; cbk = 0; restored = true; } }
    const earned = count % 7 === 0 && shields < MAX_SHIELDS; if (earned) shields++;
    const best = Math.max(row.best, count);
    const best2 = Math.max(best, count);
    await run(env.DB, `UPDATE streak_members SET count=?,best=?,last_day=?,shields=?,lost_count=?,comeback=? WHERE streak_id=? AND user_id=?`, count, best2, d, shields, lost, cbk, sid, uid);
    for (let i = 1; i <= used; i++) await run(env.DB, `INSERT INTO streak_days(streak_id,user_id,day,kind) VALUES(?,?,?,'shield') ON CONFLICT DO NOTHING`, sid, uid, dayStr(dayNum(row.last_day) + i));
    await run(env.DB, `INSERT INTO streak_days(streak_id,user_id,day,kind) VALUES(?,?,?,'done') ON CONFLICT DO NOTHING`, sid, uid, d);
    return json({ count, best: best2, shields, usedShields: used, earnedShield: earned, restarted: !!row.last_day && count === 1 && !restored, restored, comeback: lost ? { from: lost, progress: cbk } : null, milestone: MILESTONES.includes(count) ? count : null });
  }
  return null;

  async function invite(sid, name) {
    const n = str(name, 21).replace(/^@/, ''); if (!nameOk(n)) return false;
    if (await limited(env, 'invite:' + uid, 40, DAY)) bad('Too many invites today. Try again tomorrow.', 429);
    const to = await first(env.DB, `SELECT id FROM users WHERE lower(username)=lower(?) AND status='active'`, n);
    if (!to || to.id === uid) return false;
    await run(env.DB, `INSERT INTO streak_members(streak_id,user_id,status,invited_by) VALUES(?,?,'invited',?) ON CONFLICT(streak_id,user_id) DO NOTHING`, sid, to.id, uid);
    return true;
  }
}

/* Evening reminder, like Duolingo: at 8 PM in each person's own time zone, if a streak is still
   alive (checked in yesterday) but not done today, send one push: "Your streak ends at midnight". */
export async function sendStreakEvening(env, { pushTo, limited }) {
  const rows = await all(env.DB, `SELECT u.id uid, json_extract(u.prefs,'$.tz') tz, s.title, sm.count, sm.last_day FROM streak_members sm JOIN streaks s ON s.id=sm.streak_id JOIN users u ON u.id=sm.user_id
    WHERE sm.status='active' AND sm.count>0 AND json_extract(u.prefs,'$.tz') IS NOT NULL AND u.status='active' LIMIT 3000`).catch(() => []);
  const by = new Map(); for (const r of rows) { if (!by.has(r.uid)) by.set(r.uid, []); by.get(r.uid).push(r); }
  let sent = 0;
  for (const [uid, list] of by) {
    let parts; try { parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: list[0].tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value])); } catch { continue; }
    if (+parts.hour !== 20) continue;
    // a streak day runs 4 AM to 4 AM local (same rule as the app), so at 8 PM it is still today's date
    const sd = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: list[0].tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(Date.now() - 4 * 36e5)).map(x => [x.type, x.value]));
    const day = `${sd.year}-${sd.month}-${sd.day}`, yday = dayStr(dayNum(day) - 1);
    const risk = list.filter(r => r.last_day === yday).sort((a, b) => b.count - a.count)[0];
    if (!risk) continue;
    if (await limited(env, `stk-eve:${uid}:${day}`, 1, DAY)) continue;
    const ok = await pushTo(env, uid, { title: `Keep your ${risk.count}-day streak`, body: `"${String(risk.title).slice(0, 60)}" is still open tonight. One check-in keeps it going.`, url: '/#streaks' }).catch(() => false);
    if (ok) sent++;
  }
  return sent;
}
