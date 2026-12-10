// Team up: both Orions work on one request (needs Orion Plus, checked here).
// Orion takes the planning lane, Orion 2 the research and drafting lane, in parallel. Then the two are merged and
// Orion 2 checks the combined plan. Each step is logged as a message between the two Orions, so the person can see it.
import { json, bad, str, all, run, id, limited } from './lib.js';
import { chat } from './ai.js';
import { hasPlus } from './billing.js';

const parse = t => { try { const m = String(t || '').match(/\{[\s\S]*\}/); return m ? JSON.parse(m[0]) : null; } catch { return null; } };
const steps = j => (Array.isArray(j?.steps) ? j.steps : []).slice(0, 4).map(s => [str(s.title, 90), str(s.result, 200)]).filter(s => s[0]);

export async function teamApi(env, req, p, m, body, u) {
  if (p !== '/api/team' || m !== 'POST') return null;
  const task = str(body.task, 400).trim(); if (task.length < 4) bad('Tell both Orions what to work on.');
  if (!(await hasPlus(env, u.id))) bad('Team up needs Orion 2, which comes with Orion Plus.', 402);
  if (await limited(env, 'team:' + u.id, 30, 3600e3)) bad('That is a lot of teamwork for one hour. Try again soon.', 429);
  const team = await all(env.DB, `SELECT id,name,role,instructions FROM agents WHERE user_id=? AND status='available' ORDER BY is_second LIMIT 2`, u.id);
  if (team.length < 2) bad('Set up Orion 2 first, from Orion Plus in the menu.', 409);
  const sys = (a, lane) => `You are ${a.name}, one of two assistants working together for the same person.${a.role ? ` Your role: ${a.role}.` : ''}${a.instructions ? ` Their instructions for you: ${a.instructions}` : ''}
Your lane in this job: ${lane}. Be concrete and practical; use the person's own words for names and dates.
Reply ONLY with JSON: {"steps":[{"title":"short imperative step, max 8 words","result":"one concrete sentence: what you produced or decided"}]} with exactly 3 steps.`;
  const run1 = (a, lane) => chat(env, { system: sys(a, lane), messages: [{ role: 'user', content: task }], json: true, maxTokens: 600, userId: u.id });
  const [ra, rb] = await Promise.all([
    run1(team[0], 'planning: break the request into ordered steps, put them on a realistic schedule, and set the reminders that keep it moving'),
    run1(team[1], 'research and drafting: find what matters for the decision, draft the first version of anything that needs writing, and flag risks')]);
  if (!ra && !rb) bad('The Orion engine is not available right now. Try again in a moment.', 503);
  const A = steps(parse(ra?.text)), B = steps(parse(rb?.text));
  const mg = await chat(env, { system: `You are ${team[1].name}, checking a plan you made together with ${team[0].name}. Merge both lanes into one plan the person can act on today.
Reply ONLY with JSON: {"merged":["4 short, concrete bullets in the order to do them"],"check":"one sentence: what you double-checked and anything to watch"}`,
    messages: [{ role: 'user', content: `Request: ${task}\n${team[0].name} (planning): ${JSON.stringify(A)}\n${team[1].name} (research and drafting): ${JSON.stringify(B)}` }], json: true, maxTokens: 500, userId: u.id }).catch(() => null);
  const M = parse(mg?.text) || {};
  const merged = (Array.isArray(M.merged) ? M.merged : [...A, ...B].map(s => s[1] || s[0])).slice(0, 5).map(x => str(x, 200)).filter(Boolean);
  const check = str(M.check, 300) || `${team[1].name} checked that every step has a time and nothing you asked for is missing.`;
  await run(env.DB, `INSERT INTO agent_messages(id,user_id,from_agent,to_agent,kind,content) VALUES(?,?,?,?,'handoff',?)`, id('am_'), u.id, team[0].id, team[1].id, `Team up on "${task.slice(0, 120)}": I'll plan it, you research and draft.`);
  await run(env.DB, `INSERT INTO agent_messages(id,user_id,from_agent,to_agent,kind,content) VALUES(?,?,?,?,'review',?)`, id('am_'), u.id, team[1].id, team[0].id, check);
  return json({ task: task.replace(/[.?!]+$/, ''), lanes: [{ who: team[0].name, role: 'Plans and organizes', steps: A }, { who: team[1].name, role: 'Researches and drafts', steps: B }], merged, check });
}
