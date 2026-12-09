// Streaks: one check-in per day, 8 categories, streaks shared with friends by username, and an opt-in leaderboard.
// The leaderboard shows only usernames, categories and counts, and only for people who chose a username and left it on.
import { json, bad, str, id, all, first, run, limited } from './lib.js';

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
/* a streak is alive if the last check-in was today or yesterday (allowing a day for time zones on the server side) */
const alive = (m, d) => m.last_day && dayNum(d) - dayNum(m.last_day) <= 1 ? m.count : 0;

export async function streakApi(env, req, p, m, body, u) {
  if (!p.startsWith('/api/streaks')) return null;
  const uid = u.id, url = new URL(req.url);
  const me = await first(env.DB, `SELECT username,on_board FROM users WHERE id=?`, uid);
  const d = today(m === 'GET' ? { day: url.searchParams.get('day') } : body);

  if (p === '/api/streaks' && m === 'GET') {
    const rows = await all(env.DB, `SELECT s.id,s.category,s.kind,s.title,s.owner_id,sm.status,sm.count,sm.best,sm.last_day,iu.username invited_by
      FROM streak_members sm JOIN streaks s ON s.id=sm.streak_id LEFT JOIN users iu ON iu.id=sm.invited_by WHERE sm.user_id=? AND sm.status IN ('active','invited') ORDER BY s.created_at`, uid);
    const ids = rows.map(r => r.id), members = ids.length ? await all(env.DB, `SELECT sm.streak_id,sm.user_id,sm.status,sm.count,sm.last_day,u.username FROM streak_members sm JOIN users u ON u.id=sm.user_id WHERE sm.streak_id IN (${ids.map(() => '?').join(',')}) AND sm.status IN ('active','invited')`, ...ids) : [];
    const view = r => ({ id: r.id, category: r.category, kind: r.kind || null, title: r.title, mine: r.owner_id === uid, count: alive(r, d), best: r.best, checkedToday: r.last_day === d,
      members: members.filter(x => x.streak_id === r.id && x.user_id !== uid).map(x => ({ username: x.username || 'friend', status: x.status, count: alive(x, d), checkedToday: x.last_day === d })) });
    return json({ day: d, username: me?.username || null, onBoard: !!me?.on_board, categories: CATS,
      streaks: rows.filter(r => r.status === 'active').map(view), invites: rows.filter(r => r.status === 'invited').map(r => ({ ...view(r), from: r.invited_by })) });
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
    const args = [since]; let where = `sm.status='active' AND sm.last_day>=? AND sm.count>0 AND u.username IS NOT NULL AND u.on_board=1 AND u.status='active'`;
    if (CATS.includes(cat)) { where += ` AND s.category=?`; args.push(cat); if (KINDS[cat].includes(kind)) { where += ` AND s.kind=?`; args.push(kind); } }
    const rows = await all(env.DB, `SELECT u.id uid,u.username,s.category,max(sm.count) count FROM streak_members sm JOIN streaks s ON s.id=sm.streak_id JOIN users u ON u.id=sm.user_id
      WHERE ${where} GROUP BY u.id${CATS.includes(cat) ? '' : ',s.category'} ORDER BY count DESC, u.username LIMIT 200`, ...args);
    /* one line per person: their longest live streak */
    const seen = new Set(), list = [];
    for (const r of rows) { if (seen.has(r.uid)) continue; seen.add(r.uid); list.push(r); if (list.length >= 50) break; }
    let rank = 0, prev = null;
    const out = list.map((r, i) => { if (r.count !== prev) { rank = i + 1; prev = r.count; } return { rank, username: r.username, category: r.category, count: r.count, you: r.uid === uid }; });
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

  const mm = p.match(/^\/api\/streaks\/([\w-]+)\/(checkin|invite|accept|decline|leave)$/);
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
    if (act === 'invite') {
      if (!me?.username) bad('Choose a username first, so your friend knows who invited them.', 409);
      const ok = await invite(sid, body.username); if (!ok) bad('No one has that username yet. Check the spelling.', 404);
      return json({ ok: true, invited: str(body.username, 20) });
    }
    /* check in: once a day; a missed day starts the count over */
    if (row.last_day === d) return json({ already: true, count: row.count, best: row.best });
    if (row.last_day && dayNum(row.last_day) > dayNum(d)) bad('That date is not today.');
    const count = row.last_day && dayNum(d) - dayNum(row.last_day) === 1 ? row.count + 1 : 1, best = Math.max(row.best, count);
    await run(env.DB, `UPDATE streak_members SET count=?,best=?,last_day=? WHERE streak_id=? AND user_id=?`, count, best, d, sid, uid);
    return json({ count, best, restarted: !!row.last_day && count === 1, milestone: [3, 7, 14, 30, 60, 100, 365].includes(count) ? count : null });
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
