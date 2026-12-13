// Shared projects: plan and do something together. The owner invites friends by username,
// Orion can break the goal into tasks, anyone on the project can add, assign and tick tasks,
// and the owner marks it completed or ends it. Members can leave at any time.
import { json, bad, str, id, all, first, run, limited } from './lib.js';
import { chat } from './ai.js';
import { notify } from './notify.js';
import { nameOk } from './streaks.js';

const now = () => new Date().toISOString();
const MAX_TASKS = 60, MAX_MEMBERS = 12;

async function load(env, pid, uid) {
  const p = await first(env.DB, `SELECT * FROM projects WHERE id=?`, pid);
  if (!p) bad('Not found', 404);
  const me = await first(env.DB, `SELECT role,status FROM project_members WHERE project_id=? AND user_id=?`, pid, uid);
  if (!me || me.status === 'left') bad('Not found', 404);
  return { p, me };
}
const event = (env, pid, uid, kind, text) => run(env.DB, `INSERT INTO project_events(id,project_id,user_id,kind,text) VALUES(?,?,?,?,?)`, id('pe_'), pid, uid, kind, str(text, 400));
const touch = (env, pid) => run(env.DB, `UPDATE projects SET updated_at=? WHERE id=?`, now(), pid);

async function view(env, p, uid) {
  const members = await all(env.DB, `SELECT pm.user_id,pm.role,pm.status,u.username FROM project_members pm JOIN users u ON u.id=pm.user_id WHERE pm.project_id=? AND pm.status!='left' ORDER BY pm.role='owner' DESC, pm.created_at`, p.id);
  const tasks = await all(env.DB, `SELECT t.id,t.title,t.done,t.assignee_id,t.done_at,a.username assignee,d.username done_by FROM project_tasks t LEFT JOIN users a ON a.id=t.assignee_id LEFT JOIN users d ON d.id=t.done_by WHERE t.project_id=? ORDER BY t.done, t.position, t.created_at`, p.id);
  const events = await all(env.DB, `SELECT e.kind,e.text,e.created_at,u.username FROM project_events e LEFT JOIN users u ON u.id=e.user_id WHERE e.project_id=? ORDER BY e.created_at DESC LIMIT 30`, p.id);
  return {
    id: p.id, title: p.title, goal: p.goal || '', due: p.due_day || null, status: p.status, createdAt: p.created_at, closedAt: p.closed_at,
    owner: members.find(m => m.role === 'owner')?.username || null, youOwn: p.owner_id === uid,
    members: members.map(m => ({ username: m.username || 'friend', role: m.role, status: m.status, you: m.user_id === uid })),
    tasks: tasks.map(t => ({ id: t.id, title: t.title, done: !!t.done, assignee: t.assignee || null, mine: t.assignee_id === uid, doneBy: t.done_by || null })),
    events: events.map(e => ({ kind: e.kind, text: e.text, at: e.created_at, by: e.username || null }))
  };
}

async function addMember(env, p, fromUid, fromName, name) {
  const n = str(name, 21).replace(/^@/, '').trim();
  if (!nameOk(n)) return null;
  const u = await first(env.DB, `SELECT id,username FROM users WHERE lower(username)=lower(?)`, n);
  if (!u || u.id === fromUid) return null;
  const count = await first(env.DB, `SELECT count(*) n FROM project_members WHERE project_id=? AND status!='left'`, p.id);
  if ((count?.n || 0) >= MAX_MEMBERS) bad(`A project can have up to ${MAX_MEMBERS} people.`, 409);
  const had = await first(env.DB, `SELECT status FROM project_members WHERE project_id=? AND user_id=?`, p.id, u.id);
  if (had && had.status !== 'left') return u.username;
  await run(env.DB, `INSERT INTO project_members(project_id,user_id,role,status,invited_by) VALUES(?,?,'member','invited',?) ON CONFLICT(project_id,user_id) DO UPDATE SET status='invited',invited_by=excluded.invited_by`, p.id, u.id, fromUid);
  try { await notify(env, u.id, { title: 'Project invite', body: `@${fromName} invited you to work on "${p.title}" together.`, url: '/#projects' }); } catch { }
  return u.username;
}

/* Orion breaks the goal into a short, doable task list */
async function plan(env, p, uid, members) {
  const who = members.filter(m => m.status === 'active').map(m => '@' + m.username).join(', ');
  const sys = `You help small groups plan shared projects. Reply with JSON only: {"tasks":[{"title":"...","assignee":"username or null"}]}. 4 to 8 tasks, each one clear action under 70 characters, in a sensible order. Spread the work fairly across the people listed when it makes sense; use null when anyone can do it. Use only usernames from the list. Never include anything unsafe.`;
  const user = `Project: ${p.title}\nGoal: ${p.goal || '(not given)'}\nPeople: ${who || 'just the owner'}`;
  let out;
  try { const r = await chat(env, { system: sys, messages: [{ role: 'user', content: user }], json: true, maxTokens: 600, light: true, userId: uid }); const raw = String(r?.text || '{}'); const mt = raw.match(/\{[\s\S]*\}/); out = JSON.parse(mt ? mt[0] : raw); } catch { out = null; }
  const list = Array.isArray(out?.tasks) ? out.tasks : [];
  if (!list.length) bad("Orion couldn't plan this one right now. Try again in a moment, or add tasks yourself.", 503);
  return list.slice(0, 8).map(t => ({ title: str(t.title, 120).trim(), assignee: typeof t.assignee === 'string' ? t.assignee.replace(/^@/, '') : null })).filter(t => t.title);
}

export async function projectApi(env, req, p, m, body, u) {
  if (!p.startsWith('/api/projects')) return null;
  const uid = u.id;
  const me = await first(env.DB, `SELECT username FROM users WHERE id=?`, uid);
  const myName = me?.username || null;

  if (p === '/api/projects' && m === 'GET') {
    const rows = await all(env.DB, `SELECT p.*,pm.status mstatus,pm.role,iu.username invited_by FROM projects p JOIN project_members pm ON pm.project_id=p.id AND pm.user_id=? LEFT JOIN users iu ON iu.id=pm.invited_by WHERE pm.status!='left' ORDER BY p.status='active' DESC, p.updated_at DESC LIMIT 50`, uid);
    const ids = rows.map(r => r.id);
    const counts = ids.length ? await all(env.DB, `SELECT project_id,count(*) n,sum(done) d FROM project_tasks WHERE project_id IN (${ids.map(() => '?').join(',')}) GROUP BY project_id`, ...ids) : [];
    const people = ids.length ? await all(env.DB, `SELECT pm.project_id,u.username FROM project_members pm JOIN users u ON u.id=pm.user_id WHERE pm.status='active' AND pm.project_id IN (${ids.map(() => '?').join(',')})`, ...ids) : [];
    return json({
      username: myName,
      projects: rows.filter(r => r.mstatus === 'active').map(r => { const c = counts.find(x => x.project_id === r.id); return { id: r.id, title: r.title, goal: r.goal || '', status: r.status, due: r.due_day, tasks: c?.n || 0, done: c?.d || 0, people: people.filter(x => x.project_id === r.id).map(x => x.username || 'friend'), youOwn: r.role === 'owner', updatedAt: r.updated_at }; }),
      invites: rows.filter(r => r.mstatus === 'invited' && r.status === 'active').map(r => ({ id: r.id, title: r.title, goal: r.goal || '', from: r.invited_by || 'a friend' }))
    });
  }

  if (p === '/api/projects' && m === 'POST') {
    if (await limited(env, 'proj:' + uid, 20, 86400e3)) bad('You have started a lot of projects today. Try again tomorrow.', 429);
    const title = str(body.title, 80).trim(); if (title.length < 2) bad('Give your project a short name.');
    const goal = str(body.goal, 400).trim();
    const due = typeof body.due === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.due) ? body.due : null;
    const pid = id('pj_');
    await run(env.DB, `INSERT INTO projects(id,owner_id,title,goal,due_day) VALUES(?,?,?,?,?)`, pid, uid, title, goal || null, due);
    await run(env.DB, `INSERT INTO project_members(project_id,user_id,role,status) VALUES(?,?,'owner','active')`, pid, uid);
    await event(env, pid, uid, 'start', `started the project`);
    const proj = await first(env.DB, `SELECT * FROM projects WHERE id=?`, pid);
    const invited = [], missing = [];
    const names = Array.isArray(body.invite) ? body.invite : String(body.invite || '').split(/[\s,]+/);
    if (names.filter(Boolean).length && !myName) bad('Choose a username first (on the Streaks page), so friends know who invited them.', 409);
    for (const n of names.filter(Boolean).slice(0, 10)) { const r = await addMember(env, proj, uid, myName, n); (r ? invited : missing).push(String(n).replace(/^@/, '')); }
    if (invited.length) await event(env, pid, uid, 'invite', `invited ${invited.map(x => '@' + x).join(', ')}`);
    return json({ project: await view(env, proj, uid), invited, missing }, 201);
  }

  const mm = p.match(/^\/api\/projects\/([\w-]+)(?:\/(invite|respond|leave|status|plan|note|tasks)(?:\/([\w-]+))?)?$/);
  if (!mm) return null;
  const [, pid, act, tid] = mm;

  if (act === 'respond' && m === 'POST') {
    const row = await first(env.DB, `SELECT status FROM project_members WHERE project_id=? AND user_id=?`, pid, uid);
    if (!row || row.status !== 'invited') bad('There is no invite to answer.', 409);
    if (body.accept) { await run(env.DB, `UPDATE project_members SET status='active' WHERE project_id=? AND user_id=?`, pid, uid); await event(env, pid, uid, 'join', 'joined the project'); await touch(env, pid); }
    else await run(env.DB, `DELETE FROM project_members WHERE project_id=? AND user_id=?`, pid, uid);
    return json({ ok: true });
  }

  const { p: proj, me: mem } = await load(env, pid, uid);
  if (mem.status !== 'active') bad('Accept the invite first.', 409);
  const owner = mem.role === 'owner';
  const open = proj.status === 'active';

  if (!act && m === 'GET') return json({ project: await view(env, proj, uid) });

  if (act === 'status' && m === 'POST') {
    if (!owner) bad('Only the person who started the project can do that.', 403);
    const st = body.status; if (!['active', 'completed', 'ended'].includes(st)) bad('Unknown status.');
    await run(env.DB, `UPDATE projects SET status=?,closed_at=?,updated_at=? WHERE id=?`, st, st === 'active' ? null : now(), now(), pid);
    await event(env, pid, uid, st, st === 'completed' ? 'marked the project completed 🎉' : st === 'ended' ? 'ended the project' : 'reopened the project');
    if (st === 'completed') { const ppl = await all(env.DB, `SELECT user_id FROM project_members WHERE project_id=? AND status='active' AND user_id!=?`, pid, uid); for (const x of ppl) { try { await notify(env, x.user_id, { title: 'Project completed', body: `"${proj.title}" is done. Nice work, team!`, url: '/#projects' }); } catch { } } }
    return json({ project: await view(env, { ...proj, status: st }, uid) });
  }
  if (act === 'leave' && m === 'POST') {
    if (owner) bad('You started this project. End it instead of leaving.', 409);
    await run(env.DB, `UPDATE project_members SET status='left' WHERE project_id=? AND user_id=?`, pid, uid);
    await run(env.DB, `UPDATE project_tasks SET assignee_id=NULL WHERE project_id=? AND assignee_id=? AND done=0`, pid, uid);
    await event(env, pid, uid, 'leave', 'left the project');
    return json({ ok: true });
  }
  if (!open) bad('This project is closed. Reopen it to make changes.', 409);

  if (act === 'invite' && m === 'POST') {
    if (!myName) bad('Choose a username first (on the Streaks page), so friends know who invited them.', 409);
    if (await limited(env, 'pinv:' + uid, 40, 86400e3)) bad('Too many invites today. Try again tomorrow.', 429);
    const r = await addMember(env, proj, uid, myName, body.username); if (!r) bad('No one has that username yet. Check the spelling.', 404);
    await event(env, pid, uid, 'invite', `invited @${r}`); await touch(env, pid);
    return json({ project: await view(env, proj, uid) });
  }
  if (act === 'note' && m === 'POST') {
    const text = str(body.text, 400).trim(); if (!text) bad('Write a short update.');
    if (await limited(env, 'pnote:' + uid, 120, 86400e3)) bad('Too many updates today.', 429);
    await event(env, pid, uid, 'note', text); await touch(env, pid);
    return json({ project: await view(env, proj, uid) });
  }
  if (act === 'plan' && m === 'POST') {
    if (await limited(env, 'pplan:' + uid, 15, 86400e3)) bad('Orion has planned a lot today. Try again tomorrow.', 429);
    const members = (await view(env, proj, uid)).members;
    const items = await plan(env, proj, uid, members);
    const have = await first(env.DB, `SELECT count(*) n, max(position) mp FROM project_tasks WHERE project_id=?`, pid);
    let pos = (have?.mp || 0) + 1;
    for (const t of items.slice(0, Math.max(0, MAX_TASKS - (have?.n || 0)))) {
      const a = t.assignee && members.find(x => x.username.toLowerCase() === t.assignee.toLowerCase() && x.status === 'active');
      const aid = a ? (await first(env.DB, `SELECT id FROM users WHERE lower(username)=lower(?)`, a.username))?.id : null;
      await run(env.DB, `INSERT INTO project_tasks(id,project_id,title,assignee_id,created_by,position) VALUES(?,?,?,?,?,?)`, id('pt_'), pid, t.title, aid || null, uid, pos++);
    }
    await event(env, pid, null, 'orion', `Orion planned ${items.length} tasks`); await touch(env, pid);
    return json({ project: await view(env, proj, uid) });
  }
  if (act === 'tasks' && !tid && m === 'POST') {
    const title = str(body.title, 120).trim(); if (!title) bad('Write the task.');
    const n = await first(env.DB, `SELECT count(*) n, max(position) mp FROM project_tasks WHERE project_id=?`, pid);
    if ((n?.n || 0) >= MAX_TASKS) bad(`A project can have up to ${MAX_TASKS} tasks.`, 409);
    let aid = null; if (body.assignee) { const a = await first(env.DB, `SELECT u.id FROM users u JOIN project_members pm ON pm.user_id=u.id AND pm.project_id=? AND pm.status='active' WHERE lower(u.username)=lower(?)`, pid, str(body.assignee, 21).replace(/^@/, '')); aid = a?.id || null; }
    await run(env.DB, `INSERT INTO project_tasks(id,project_id,title,assignee_id,created_by,position) VALUES(?,?,?,?,?,?)`, id('pt_'), pid, title, aid, uid, (n?.mp || 0) + 1);
    await touch(env, pid);
    return json({ project: await view(env, proj, uid) }, 201);
  }
  if (act === 'tasks' && tid && (m === 'PATCH' || m === 'DELETE')) {
    const t = await first(env.DB, `SELECT * FROM project_tasks WHERE id=? AND project_id=?`, tid, pid); if (!t) bad('Not found', 404);
    if (m === 'DELETE') { await run(env.DB, `DELETE FROM project_tasks WHERE id=?`, tid); await touch(env, pid); return json({ project: await view(env, proj, uid) }); }
    if (body.done !== undefined) {
      const d = body.done ? 1 : 0;
      await run(env.DB, `UPDATE project_tasks SET done=?,done_by=?,done_at=? WHERE id=?`, d, d ? uid : null, d ? now() : null, tid);
      if (d) await event(env, pid, uid, 'done', `finished "${t.title}"`);
    }
    if (body.assignee !== undefined) {
      let aid = null; if (body.assignee) { const a = await first(env.DB, `SELECT u.id FROM users u JOIN project_members pm ON pm.user_id=u.id AND pm.project_id=? AND pm.status='active' WHERE lower(u.username)=lower(?)`, pid, str(body.assignee, 21).replace(/^@/, '')); if (!a) bad('That person is not on this project.', 404); aid = a.id; }
      await run(env.DB, `UPDATE project_tasks SET assignee_id=? WHERE id=?`, aid, tid);
    }
    if (body.title !== undefined) { const ti = str(body.title, 120).trim(); if (ti) await run(env.DB, `UPDATE project_tasks SET title=? WHERE id=?`, ti, tid); }
    await touch(env, pid);
    return json({ project: await view(env, proj, uid) });
  }
  return null;
}
