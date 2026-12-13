// Admin Control Center API (/admin/api/*). Separate accounts, sessions and cookie from customers.
import { voiceLabApi } from './voice.js';
import { chat } from './ai.js';
import { json, bad, str, id, now, addMs, all, first, run, cookies, setCookie, sha256, token, emailOk, parseJSON, limited, clientIp, sendMail, emailHtml,
  hashPassword, checkPassword, passwordProblems, newTotpSecret, verifyTotp, totpUri } from './lib.js';

const COOKIE = '__Host-orion_admin', SUPER_ONLY = ['ai', 'billing', 'admins', 'security', 'recordings'];
const CATS = ['New Features', 'AI Intelligence', 'Voice and Calling', 'Orb and Visual Design', 'Memory and Personalization', 'Integrations', 'Bug Reports', 'Other'];
const IDEA = ['New', 'Approved', 'Rejected', 'Archived', 'Planned', 'In Development', 'Testing', 'Released'], TICKET = ['Open', 'Pending', 'Resolved', 'Closed'];
const can = (a, perm) => a.role === 'super_admin' || !SUPER_ONLY.includes(perm) || a.extra_perms.split(',').includes(perm);

export async function adminApi(req, env, url) {
  const p = url.pathname.replace(/^\/admin\/api/, ''), m = req.method, ip = clientIp(req);
  if (m !== 'GET' && req.headers.get('X-Orion-Admin') !== '1') bad('Forbidden', 403);
  const body = m === 'GET' ? {} : await req.json().catch(() => ({}));
  const audit = (a, action, target, detail) => run(env.DB, `INSERT INTO audit_log(admin_id,action,target,detail,ip) VALUES(?,?,?,?,?)`, a?.id || null, action, target || null, detail ? JSON.stringify(detail) : null, ip);
  const idle = (+env.ADMIN_IDLE_MINUTES || 30) * 60e3, hours = +env.ADMIN_SESSION_HOURS || 12;

  async function load() {
    const tok = cookies(req)[COOKIE]; if (!tok) return null; const th = await sha256(tok);
    const s = await first(env.DB, `SELECT s.token_hash,s.mfa_ok,s.last_seen,a.id,a.email,a.role,a.extra_perms,a.mfa_secret,a.disabled,a.must_change_password FROM admin_sessions s JOIN admins a ON a.id=s.admin_id WHERE s.token_hash=? AND s.expires_at>?`, th, now());
    if (!s || s.disabled) return null;
    if (Date.now() - Date.parse(s.last_seen) > idle) { await run(env.DB, `DELETE FROM admin_sessions WHERE token_hash=?`, th); return null; }
    await run(env.DB, `UPDATE admin_sessions SET last_seen=? WHERE token_hash=?`, now(), th); return s;
  }
  async function need(perm) {
    const s = await load(); if (!s) bad('Please sign in.', 401);
    if (s.mfa_secret && !s.mfa_ok) bad('Enter your authentication code.', 401);
    if (perm && !can(s, perm)) { await audit(s, 'denied', perm); bad('You do not have access to this.', 403); } return s;
  }
  const start = async (a, mfaOk) => { const t = token(); await run(env.DB, `INSERT INTO admin_sessions(token_hash,admin_id,mfa_ok,expires_at,ip,user_agent) VALUES(?,?,?,?,?,?)`, await sha256(t), a.id, mfaOk ? 1 : 0, addMs(hours * 3600e3), ip, str(req.headers.get('user-agent'), 300)); return setCookie(COOKIE, t, hours * 3600, 'Strict'); };

  // ---------- auth ----------
  if (p === '/login' && m === 'POST') {
    const email = str(body.email, 160).toLowerCase();
    if (await limited(env, 'alogin:' + ip, 10, 900e3) || await limited(env, 'alogin:' + email, 5, 900e3)) bad('Too many attempts. Wait 15 minutes and try again.', 429);
    const a = await first(env.DB, `SELECT * FROM admins WHERE email=?`, email), ok = a && !a.disabled && await checkPassword(body.password, a.password_hash);
    await run(env.DB, `INSERT INTO admin_login_history(email,admin_id,ok,reason,ip,user_agent) VALUES(?,?,?,?,?,?)`, email, a?.id || null, ok ? 1 : 0, ok ? null : 'bad_credentials', ip, str(req.headers.get('user-agent'), 300));
    if (!ok) bad("That email and password don't match.", 401);
    return json({ mfaRequired: !!a.mfa_secret, mustChangePassword: !!a.must_change_password, role: a.role }, 200, { 'Set-Cookie': await start(a, !a.mfa_secret) });
  }
  if (p === '/login/mfa' && m === 'POST') {
    const s = await load(); if (!s) bad('Please sign in.', 401); if (await limited(env, 'amfa:' + s.id, 6, 600e3)) bad('Too many attempts.', 429);
    if (!await verifyTotp(s.mfa_secret, body.code)) bad('That code is not right.', 401);
    await run(env.DB, `UPDATE admin_sessions SET mfa_ok=1 WHERE token_hash=?`, s.token_hash); return json({ ok: true });
  }
  if (p === '/logout' && m === 'POST') { const t = cookies(req)[COOKIE]; if (t) await run(env.DB, `DELETE FROM admin_sessions WHERE token_hash=?`, await sha256(t)); return json({ ok: true }, 200, { 'Set-Cookie': setCookie(COOKIE, '', 0, 'Strict') }); }
  if (p === '/password/forgot' && m === 'POST') {
    const email = str(body.email, 160).toLowerCase();
    if (!await limited(env, 'aforgot:' + ip, 5, 3600e3)) {
      const a = await first(env.DB, `SELECT id,email FROM admins WHERE email=? AND disabled=0`, email);
      if (a) { const t = token(); await run(env.DB, `INSERT INTO admin_password_resets(token_hash,admin_id,expires_at) VALUES(?,?,?)`, await sha256(t), a.id, addMs(30 * 60e3)); await sendMail(env, a.email, 'Reset your Orion admin password', `Use this link within 30 minutes:\n${env.APP_URL}/#admin-reset/${t}\n\nIf you didn't ask for this, ignore this email.`); }
    }
    return json({ ok: true, message: 'If that email belongs to an admin, a reset link is on its way.' });
  }
  if (p === '/password/reset' && m === 'POST') {
    const probs = passwordProblems(body.password); if (probs.length) bad('Password needs ' + probs.join(', ') + '.');
    const th = await sha256(String(body.token || '')), r = await first(env.DB, `SELECT admin_id FROM admin_password_resets WHERE token_hash=? AND used_at IS NULL AND expires_at>?`, th, now());
    if (!r) bad('This link has expired. Ask for a new one.');
    await run(env.DB, `UPDATE admin_password_resets SET used_at=? WHERE token_hash=?`, now(), th);
    await run(env.DB, `UPDATE admins SET password_hash=?,must_change_password=0 WHERE id=?`, await hashPassword(body.password), r.admin_id);
    await run(env.DB, `DELETE FROM admin_sessions WHERE admin_id=?`, r.admin_id); await audit({ id: r.admin_id }, 'password_reset'); return json({ ok: true });
  }
  if (p === '/me' && m === 'GET') { const s = await need(); return json({ email: s.email, role: s.role, perms: s.extra_perms, mfa: !!s.mfa_secret, mustChangePassword: !!s.must_change_password }); }
  if (p === '/account/password' && m === 'POST') {
    const s = await need(), a = await first(env.DB, `SELECT password_hash FROM admins WHERE id=?`, s.id);
    if (!await checkPassword(body.current, a.password_hash)) bad('Your current password is not right.', 401);
    const probs = passwordProblems(body.password); if (probs.length) bad('Password needs ' + probs.join(', ') + '.');
    await run(env.DB, `UPDATE admins SET password_hash=?,must_change_password=0 WHERE id=?`, await hashPassword(body.password), s.id);
    await run(env.DB, `DELETE FROM admin_sessions WHERE admin_id=? AND token_hash<>?`, s.id, s.token_hash); await audit(s, 'password_changed'); return json({ ok: true });
  }
  if (p === '/account/email' && m === 'POST') {
    const s = await need(), a = await first(env.DB, `SELECT password_hash FROM admins WHERE id=?`, s.id);
    if (!await checkPassword(body.current, a.password_hash)) bad('Your current password is not right.', 401); if (!emailOk(body.email)) bad("That email doesn't look right.");
    await run(env.DB, `UPDATE admins SET email=? WHERE id=?`, body.email.toLowerCase(), s.id); await audit(s, 'email_changed', null, { from: s.email, to: body.email });
    await sendMail(env, s.email, 'Your Orion admin email changed', `The admin email on your account was changed to ${body.email}. If this wasn't you, contact your Super Admin right away.`); return json({ ok: true });
  }
  if (p === '/mfa/setup' && m === 'POST') { const s = await need(), sec = newTotpSecret(); await run(env.DB, `UPDATE admins SET mfa_pending=? WHERE id=?`, sec, s.id); return json({ secret: sec, uri: totpUri(sec, s.email) }); }
  if (p === '/mfa/enable' && m === 'POST') { const s = await need(), r = await first(env.DB, `SELECT mfa_pending FROM admins WHERE id=?`, s.id); if (!await verifyTotp(r?.mfa_pending, body.code)) bad('That code is not right.'); await run(env.DB, `UPDATE admins SET mfa_secret=mfa_pending,mfa_pending=NULL WHERE id=?`, s.id); await run(env.DB, `UPDATE admin_sessions SET mfa_ok=1 WHERE token_hash=?`, s.token_hash); await audit(s, 'mfa_enabled'); return json({ ok: true }); }
  if (p === '/mfa/disable' && m === 'POST') { const s = await need(); if (!await verifyTotp(s.mfa_secret, body.code)) bad('That code is not right.'); await run(env.DB, `UPDATE admins SET mfa_secret=NULL WHERE id=?`, s.id); await audit(s, 'mfa_disabled'); return json({ ok: true }); }

  // ---------- data (real queries only) ----------
  const month = new Date(); month.setUTCDate(1); month.setUTCHours(0, 0, 0, 0); const M = month.toISOString(), ago = d => new Date(Date.now() - d * 864e5).toISOString();
  if (p.startsWith('/voicelab')) { const s = await need(); const r = await voiceLabApi(env, p, m, body, s); if (r) return r; }

  /* ---------- Admin Orion: a briefing on arrival, and a chat about the real numbers ---------- */
  const COUNTRY = c => { try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(c) } catch { return c } };
  async function adminStats(fin) {
    const day0 = new Date(); day0.setUTCHours(0, 0, 0, 0); const D0 = day0.toISOString(), Y0 = new Date(day0 - 864e5).toISOString();
    const q = async (sql, ...a) => { try { return (await first(env.DB, sql, ...a)) || {} } catch { return {} } }, qa = async (sql, ...a) => { try { return await all(env.DB, sql, ...a) } catch { return [] } };
    const [u, act, today, yday, wk, countries, subs, ai, tk, sg, chk, voice, plus, recentSug, sources] = await Promise.all([
      q(`SELECT count(*) n, sum(email IS NOT NULL) accounts FROM users WHERE status<>'deleted'`),
      q(`SELECT sum(last_active_at>?) dau, sum(last_active_at>?) wau, sum(last_active_at>?) mau FROM users WHERE status<>'deleted'`, ago(1), ago(7), ago(30)),
      q(`SELECT count(*) visitors, sum(email IS NOT NULL) signups FROM users WHERE created_at>=?`, D0),
      q(`SELECT count(*) visitors, sum(email IS NOT NULL) signups FROM users WHERE created_at>=? AND created_at<?`, Y0, D0),
      q(`SELECT count(*) visitors, sum(email IS NOT NULL) signups FROM users WHERE created_at>?`, ago(7)),
      qa(`SELECT country, count(*) people, sum(email IS NOT NULL) accounts FROM users WHERE status<>'deleted' AND country IS NOT NULL GROUP BY 1 ORDER BY 2 DESC LIMIT 12`),
      q(`SELECT count(*) n, coalesce(sum(price_cents),0) mrr FROM subscriptions WHERE status='active'`),
      q(`SELECT count(*) msgs, coalesce(sum(cost_cents),0) cost FROM usage_events WHERE kind='ai_message' AND created_at>?`, ago(1)),
      q(`SELECT count(*) n FROM support_tickets WHERE status='Open'`),
      q(`SELECT count(*) n FROM suggestions WHERE status='New'`),
      q(`SELECT count(*) n, count(DISTINCT user_id) people FROM streak_days WHERE day=?`, D0.slice(0, 10)),
      q(`SELECT cost_micro FROM voice_usage WHERE user_id='_global' AND day=?`, D0.slice(0, 7)),
      q(`SELECT count(*) n FROM subscriptions WHERE status='active' AND started_at>?`, ago(7)),
      qa(`SELECT title, category FROM suggestions WHERE created_at>? ORDER BY created_at DESC LIMIT 3`, ago(7)),
      qa(`SELECT coalesce(json_extract(prefs,'$.src.utm_source'),'direct') source, count(*) people FROM users WHERE created_at>? GROUP BY 1 ORDER BY 2 DESC LIMIT 5`, ago(7))]);
    let version = null; try { const r = await env.ASSETS.fetch(new Request('https://assets.local/version.json')); version = r.ok ? (await r.json()).v : null } catch { }
    return {
      asOf: new Date().toISOString(), version,
      people: { total: u.n || 0, accounts: u.accounts || 0, activeToday: act.dau || 0, activeThisWeek: act.wau || 0, activeThisMonth: act.mau || 0 },
      today: { visitors: today.visitors || 0, signups: today.signups || 0 }, yesterday: { visitors: yday.visitors || 0, signups: yday.signups || 0 }, last7Days: { visitors: wk.visitors || 0, signups: wk.signups || 0 },
      countries: countries.map(c => ({ country: COUNTRY(c.country), code: c.country, people: c.people, accounts: c.accounts || 0 })),
      topSources7d: sources, streakCheckinsToday: { checkins: chk.n || 0, people: chk.people || 0 },
      plus: { active: subs.n || 0, newThisWeek: plus.n || 0, mrrUSD: fin ? (subs.mrr || 0) / 100 : 'hidden for your role' },
      ai24h: { messages: ai.msgs || 0, costUSD: fin ? (ai.cost || 0) / 100 : 'hidden for your role' }, premiumVoiceThisMonthUSD: ((voice?.cost_micro) || 0) / 1e6,
      inbox: { openSupportTickets: tk.n || 0, newSuggestions: sg.n || 0, latestSuggestions: recentSug }
    };
  }
  const ADMIN_SYS = `You are Orion, speaking privately with the person who runs the Orion app (the admin). You have live numbers from Orion's database, given below as JSON.
Rules: only state numbers that are in the data; if something isn't in the data, say you don't have it. Never invent users, quotes or figures. People are counted, never named. Be brief, warm and useful, like a sharp chief of staff. Plain text, no markdown headings; short lines are fine.`;

  /* visits by country for the admin map: everyone who opened Orion (visitors), and who made an account */
  if (p === '/visits' && m === 'GET') {
    await need();
    const r = url.searchParams.get('range'), days = r === '1' ? 1 : r === '7' ? 7 : r === '30' ? 30 : 0;
    const since = days ? ago(days) : '0000';
    const rows = await all(env.DB, `SELECT country code, count(*) visitors, sum(email IS NOT NULL) accounts, sum(last_active_at>?) active7 FROM users WHERE status<>'deleted' AND country IS NOT NULL AND created_at>? GROUP BY 1 ORDER BY 2 DESC`, ago(7), since).catch(() => []);
    const unk = await first(env.DB, `SELECT count(*) n FROM users WHERE status<>'deleted' AND country IS NULL AND created_at>?`, since).catch(() => ({ n: 0 }));
    return json({ range: days || 'all', countries: rows.map(x => ({ code: x.code, name: COUNTRY(x.code), visitors: x.visitors, accounts: x.accounts || 0, active7: x.active7 || 0 })), unknown: unk?.n || 0 });
  }
  if (p === '/briefing' && m === 'GET') {
    const s = await need(), fin = can(s, 'billing'), st = await adminStats(fin);
    const cacheKey = 'admin_brief_' + (fin ? 'f' : 'n'), cached = await first(env.DB, `SELECT value,updated_at FROM site_content WHERE key=?`, cacheKey).catch(() => null);
    if (cached && Date.now() - new Date(cached.updated_at) < 15 * 60e3 && url.searchParams.get('fresh') !== '1') { const c = parseJSON(cached.value, {}); return json({ stats: st, text: c.text, ai: c.ai, cached: true }); }
    let text = null, ai = false;
    try {
      const r = await chat(env, { system: ADMIN_SYS + '\n\nDATA:\n' + JSON.stringify(st), messages: [{ role: 'user', content: 'Give me my briefing for right now in 4 to 6 short lines: how many people, growth today vs yesterday, where people are from, what needs my attention (support, suggestions), and one suggestion for what to do next. Start with a one-line greeting.' }], light: true, maxTokens: 380 });
      if (r?.text) { text = String(r.text).trim().slice(0, 1400); ai = true; }
    } catch { }
    if (!text) {
      const top = st.countries.slice(0, 3).map(c => `${c.country} (${c.people})`).join(', ');
      text = [`Here's where Orion stands.`, `${st.people.total} people in total, ${st.people.accounts} with accounts. ${st.people.activeToday} active today, ${st.people.activeThisWeek} this week.`,
        `Today: ${st.today.visitors} visitors and ${st.today.signups} sign-ups (yesterday: ${st.yesterday.visitors} and ${st.yesterday.signups}).`,
        top ? `Top countries: ${top}.` : `Countries will show here as people visit (Orion just started recording them).`,
        `Needs you: ${st.inbox.openSupportTickets} open support tickets, ${st.inbox.newSuggestions} new suggestions.`].join('\n');
    }
    await run(env.DB, `INSERT INTO site_content(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')`, cacheKey, JSON.stringify({ text, ai })).catch(() => { });
    return json({ stats: st, text, ai });
  }
  if (p === '/assistant' && m === 'POST') {
    const s = await need(), fin = can(s, 'billing');
    if (await limited(env, 'admin-orion:' + s.id, 60, 3600e3)) bad('That is a lot of questions for one hour. Try again soon.', 429);
    const msgs = (Array.isArray(body.messages) ? body.messages : []).slice(-12).map(x => ({ role: x.role === 'assistant' ? 'assistant' : 'user', content: str(x.content, 1500) })).filter(x => x.content);
    if (!msgs.length || msgs[msgs.length - 1].role !== 'user') bad('Ask me something.');
    const st = await adminStats(fin);
    const r = await chat(env, { system: ADMIN_SYS + '\n\nDATA:\n' + JSON.stringify(st), messages: msgs, maxTokens: 600 }).catch(() => null);
    if (!r?.text) bad('Orion could not answer right now. Try again in a moment.', 503);
    return json({ reply: String(r.text).trim(), stats: st });
  }
  if (p === '/dashboard' && m === 'GET') {
    const s = await need(), fin = can(s, 'billing');
    const [u, act, subs, canc, ai, ph, recent, tasks] = await Promise.all([
      first(env.DB, `SELECT count(*) n FROM users WHERE status<>'deleted'`), first(env.DB, `SELECT sum(last_active_at>?) dau, sum(last_active_at>?) mau FROM users WHERE status<>'deleted'`, ago(1), ago(30)),
      first(env.DB, `SELECT count(*) n, coalesce(sum(price_cents),0) mrr FROM subscriptions WHERE status='active'`), first(env.DB, `SELECT count(*) n FROM subscriptions WHERE canceled_at>?`, M),
      first(env.DB, `SELECT count(*) msgs, coalesce(sum(cost_cents),0) cost FROM usage_events WHERE kind='ai_message' AND created_at>?`, M),
      first(env.DB, `SELECT coalesce(sum(seconds),0) secs, coalesce(sum(cost_cents),0) cost, count(*) calls FROM calls WHERE created_at>?`, M),
      all(env.DB, `SELECT action,target,at FROM audit_log ORDER BY id DESC LIMIT 10`), first(env.DB, `SELECT count(*) n, sum(status='failed') failed FROM tasks WHERE created_at>?`, ago(1))]);
    const day0 = new Date(); day0.setUTCHours(0, 0, 0, 0); const D0 = day0.toISOString();
    const fun = await first(env.DB, `SELECT sum(email IS NOT NULL) accounts, sum(created_at>?) visitorsToday, sum(email IS NOT NULL AND created_at>?) accountsToday, sum(created_at>?) visitors7, sum(email IS NOT NULL AND created_at>?) accounts7 FROM users WHERE status<>'deleted'`, D0, D0, ago(7), ago(7));
    const daily = await all(env.DB, `SELECT substr(created_at,1,10) day, count(*) visitors, sum(email IS NOT NULL) accounts FROM users WHERE created_at>? GROUP BY 1 ORDER BY 1`, ago(14));
    return json({ funnel: { accounts: fun.accounts || 0, visitorsToday: fun.visitorsToday || 0, accountsToday: fun.accountsToday || 0, visitors7: fun.visitors7 || 0, accounts7: fun.accounts7 || 0, daily }, users: u.n, dau: act.dau || 0, mau: act.mau || 0, activeSubscriptions: subs.n, mrrCents: fin ? subs.mrr : null, cancellationsThisMonth: canc.n, ai: { messages: ai.msgs, costCents: fin ? ai.cost : null }, phone: { calls: ph.calls, minutes: Math.round(ph.secs / 60), costCents: fin ? ph.cost : null }, tasksToday: tasks.n, tasksFailedToday: tasks.failed || 0, recent });
  }
  if (p === '/users' && m === 'GET') {
    await need('users'); const q = str(url.searchParams.get('q'), 100), page = Math.max(0, +url.searchParams.get('page') || 0);
    const rows = await all(env.DB, `SELECT u.id,u.name,u.email,u.created_at,u.last_active_at,u.status,u.deletion_requested_at,
      EXISTS(SELECT 1 FROM subscriptions s WHERE s.user_id=u.id AND s.status='active') premium,(SELECT count(*) FROM agents a WHERE a.user_id=u.id) agents,
      (SELECT count(*) FROM tasks t WHERE t.user_id=u.id AND t.created_at>?) tasks30 FROM users u WHERE (?='' OR u.email LIKE '%'||?||'%' OR u.name LIKE '%'||?||'%') ORDER BY u.created_at DESC LIMIT 50 OFFSET ?`, ago(30), q, q, q, page * 50);
    return json(rows.map(r => ({ ...r, email: r.email ? r.email.replace(/^(.).*(@.*)$/, '$1•••$2') : null })));
  }
  let mt = p.match(/^\/users\/([\w-]+)\/(suspend|restore|delete)$/);
  if (mt && m === 'POST') {
    const s = await need('users');
    if (mt[2] === 'delete') { const u = await first(env.DB, `SELECT deletion_requested_at FROM users WHERE id=?`, mt[1]); if (!u?.deletion_requested_at) bad('This user has not asked for deletion.'); await run(env.DB, `UPDATE users SET status='deleted',email=NULL,name=NULL WHERE id=?`, mt[1]); for (const t of ['agents', 'reminders', 'goals', 'memories', 'tasks', 'missions', 'devices', 'connections', 'connect_tokens', 'user_sessions']) await run(env.DB, `DELETE FROM ${t} WHERE user_id=?`, mt[1]); }
    else await run(env.DB, `UPDATE users SET status=? WHERE id=? AND status<>'deleted'`, mt[2] === 'suspend' ? 'suspended' : 'active', mt[1]);
    await audit(s, 'user_' + mt[2], mt[1]); return json({ ok: true });
  }
  if (p === '/ai' && m === 'GET') {
    await need('ai'); const r = await first(env.DB, `SELECT * FROM ai_config WHERE id=1`);
    const usage = await all(env.DB, `SELECT model,provider,count(*) calls,sum(error IS NOT NULL) errors,coalesce(sum(cost_cents),0) cost,avg(latency_ms) latency FROM usage_events WHERE kind='ai_message' AND created_at>? GROUP BY 1,2 ORDER BY calls DESC`, ago(30));
    return json({ ...Object.fromEntries(Object.entries(r).map(([k, v]) => [k, parseJSON(v, v)])), keysConfigured: { workersAI: !!env.AI, vectorize: !!env.VECTORIZE, files: !!env.FILES, gateway: !!env.AI_GATEWAY_ID, anthropic: !!env.ANTHROPIC_API_KEY, openai: !!env.OPENAI_API_KEY, elevenlabs: !!env.ELEVENLABS_API_KEY, brave: !!env.BRAVE_API_KEY, google: !!env.GOOGLE_CLIENT_ID }, usage });
  }
  if (p === '/ai' && m === 'PUT') {
    const s = await need('ai'), b = body, J = v => v === undefined ? null : JSON.stringify(v);
    const models = Array.isArray(b.models) ? b.models.slice(0, 50).map(x => ({ id: str(x.id, 100), provider: str(x.provider, 40), enabled: x.enabled !== false })).filter(x => x.id) : undefined;
    const voices = Array.isArray(b.voices) ? b.voices.slice(0, 20).map(v => ({ id: str(v.id, 40), provider: str(v.provider, 40) || null, voiceId: str(v.voiceId, 120) || null })) : undefined;
    await run(env.DB, `UPDATE ai_config SET providers=coalesce(?,providers),models=coalesce(?,models),default_model=coalesce(?,default_model),backup_model=coalesce(?,backup_model),routes=coalesce(?,routes),limits=coalesce(?,limits),voices=coalesce(?,voices),updated_at=? WHERE id=1`,
      J(b.providers), J(models), b.default_model ?? null, b.backup_model ?? null, J(b.routes), J(b.limits), J(voices), now());
    await audit(s, 'ai_config_updated', null, { fields: Object.keys(b) }); return json({ ok: true });
  }
  if (p === '/agents' && m === 'GET') { await need(); return json({ summary: await first(env.DB, `SELECT sum(is_second) second,count(*) total,sum(status='error') errors,sum(memory_items) memory FROM agents`), modes: await all(env.DB, `SELECT mode,count(*) n FROM agents WHERE is_second=1 GROUP BY mode`), devices: await first(env.DB, `SELECT sum(kind='extension') extensions,sum(kind='companion') companions FROM devices WHERE revoked_at IS NULL`) }); }
  if (p === '/subscriptions' && m === 'GET') { await need('billing'); return json({ subscriptions: await all(env.DB, `SELECT id,user_id,status,started_at,canceled_at,price_cents FROM subscriptions ORDER BY started_at DESC LIMIT 200`), failedPayments: await all(env.DB, `SELECT id,amount_cents,failure_reason,created_at FROM payments WHERE status='failed' ORDER BY created_at DESC LIMIT 100`), refunds: await all(env.DB, `SELECT id,amount_cents,reason,created_at FROM refunds ORDER BY created_at DESC LIMIT 100`) }); }
  if (p === '/refunds' && m === 'POST') {
    const s = await need('billing'); if (!env.STRIPE_SECRET_KEY) bad('Stripe is not configured.', 503);
    const pay = await first(env.DB, `SELECT id,stripe_payment_intent,amount_cents FROM payments WHERE id=? AND status='succeeded'`, body.paymentId); if (!pay) bad('Payment not found or not refundable.', 404);
    const amount = Math.min(pay.amount_cents, Math.max(1, +body.amountCents || pay.amount_cents));
    const r = await fetch('https://api.stripe.com/v1/refunds', { method: 'POST', headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ payment_intent: pay.stripe_payment_intent, amount: String(amount) }) });
    const j = await r.json(); if (!r.ok) bad(j.error?.message || 'Stripe refused the refund.', 502);
    await run(env.DB, `INSERT INTO refunds(id,payment_id,stripe_refund_id,amount_cents,reason,admin_id) VALUES(?,?,?,?,?,?)`, id('rf_'), pay.id, j.id, amount, str(body.reason, 300), s.id);
    await run(env.DB, `UPDATE payments SET status=? WHERE id=?`, amount === pay.amount_cents ? 'refunded' : 'partially_refunded', pay.id); await audit(s, 'refund', pay.id, { amount }); return json({ ok: true, refundId: j.id });
  }
  if (p === '/suggestions' && m === 'GET') {
    await need(); const st = IDEA.includes(url.searchParams.get('status')) ? url.searchParams.get('status') : null, cat = CATS.includes(url.searchParams.get('category')) ? url.searchParams.get('category') : null, q = str(url.searchParams.get('q'), 100);
    return json(await all(env.DB, `SELECT id,ref,category,title,body,status,featured,email IS NOT NULL has_email,notified_at,created_at FROM suggestions WHERE (? IS NULL OR status=?) AND (? IS NULL OR category=?) AND (?='' OR title LIKE '%'||?||'%' OR body LIKE '%'||?||'%' OR ref=upper(?)) ORDER BY featured DESC, created_at DESC LIMIT 300`, st, st, cat, cat, q, q, q, q));
  }
  mt = p.match(/^\/suggestions\/([\w-]+)(\/notes|\/notify)?$/);
  if (mt) {
    const s = await need();
    if (!mt[2] && m === 'PATCH') { if (body.status && !IDEA.includes(body.status)) bad('Unknown status'); if (body.category && !CATS.includes(body.category)) bad('Unknown category'); const r = await first(env.DB, `UPDATE suggestions SET status=coalesce(?,status),category=coalesce(?,category),featured=coalesce(?,featured),updated_at=? WHERE id=? RETURNING ref`, body.status || null, body.category || null, typeof body.featured === 'boolean' ? (body.featured ? 1 : 0) : null, now(), mt[1]); if (!r) bad('Not found', 404); await audit(s, 'suggestion_updated', r.ref, body); return json({ ok: true }); }
    if (mt[2] === '/notes' && m === 'GET') return json(await all(env.DB, `SELECT note,created_at FROM suggestion_notes WHERE suggestion_id=? ORDER BY id`, mt[1]));
    if (mt[2] === '/notes' && m === 'POST') { const n = str(body.note, 2000); if (!n) bad('Empty note'); await run(env.DB, `INSERT INTO suggestion_notes(suggestion_id,admin_id,note) VALUES(?,?,?)`, mt[1], s.id, n); return json({ ok: true }, 201); }
    if (mt[2] === '/notify' && m === 'POST') { const x = await first(env.DB, `SELECT ref,title,email,status,notified_at FROM suggestions WHERE id=?`, mt[1]); if (!x || x.status !== 'Released' || !x.email) bad('Only released ideas with an email can be notified.'); if (x.notified_at) bad('Already notified.', 409); if (!await sendMail(env, x.email, 'Your Orion idea just shipped', `Good news! "${x.title}" (${x.ref}) is now live in Orion. Thanks for helping shape it.`)) bad('Email is not configured.', 503); await run(env.DB, `UPDATE suggestions SET notified_at=? WHERE id=?`, now(), mt[1]); await audit(s, 'suggestion_notified', x.ref); return json({ ok: true }); }
  }
  if (p === '/phone' && m === 'GET') {
    const s = await need(); const sum = await first(env.DB, `SELECT count(*) calls,sum(direction='inbound') inbound,sum(direction='outbound') outbound,sum(direction='in_app') in_app,sum(status<>'completed') failed,coalesce(sum(seconds),0) secs,coalesce(sum(cost_cents),0) cost FROM calls WHERE created_at>?`, ago(30));
    if (!can(s, 'billing')) sum.cost = null; return json({ ...sum, numbers: await first(env.DB, `SELECT sum(phone_number IS NOT NULL) assigned,sum(phone_number IS NOT NULL AND is_second=1) second FROM agents`), recent: await all(env.DB, `SELECT id,direction,status,seconds,created_at FROM calls ORDER BY created_at DESC LIMIT 50`) });
  }
  mt = p.match(/^\/calls\/([\w-]+)\/transcript$/);
  if (mt && m === 'GET') { const s = await need('recordings'); const r = await first(env.DB, `SELECT transcript,recording_url FROM calls WHERE id=?`, mt[1]); if (!r) bad('Not found', 404); await audit(s, 'transcript_viewed', mt[1]); return json(r); }
  if (p === '/analytics' && m === 'GET') {
    const s = await need(), fin = can(s, 'billing');
    const [growth, models, features, conv, tools] = await Promise.all([all(env.DB, `SELECT strftime('%Y-%W',created_at) wk,count(*) n FROM users GROUP BY 1 ORDER BY 1 DESC LIMIT 26`), all(env.DB, `SELECT coalesce(model,'unknown') model,count(*) n FROM usage_events WHERE kind='ai_message' AND created_at>? GROUP BY 1 ORDER BY 2 DESC LIMIT 10`, ago(30)), all(env.DB, `SELECT substr(kind,9) feature,count(*) n FROM usage_events WHERE kind LIKE 'feature:%' AND created_at>? GROUP BY 1 ORDER BY 2 DESC LIMIT 12`, ago(30)), first(env.DB, `SELECT (SELECT count(DISTINCT user_id) FROM subscriptions WHERE status='active') premium,(SELECT count(*) FROM users WHERE status<>'deleted') users`), all(env.DB, `SELECT tool,count(*) n,sum(status='failed') failed FROM tasks WHERE created_at>? AND tool IS NOT NULL GROUP BY 1 ORDER BY 2 DESC LIMIT 15`, ago(30))]);
    const sources = await all(env.DB, `SELECT coalesce(json_extract(prefs,'$.src.utm_source'),'direct') source,coalesce(json_extract(prefs,'$.src.utm_campaign'),'') campaign,count(*) users,sum(CASE WHEN email IS NOT NULL THEN 1 ELSE 0 END) signups FROM users WHERE created_at>? GROUP BY 1,2 ORDER BY 3 DESC LIMIT 30`, ago(90));
    return json({ growth, models, features, tools, sources, conversionRate: conv.users ? conv.premium / conv.users : 0, revenue: fin ? await all(env.DB, `SELECT substr(created_at,1,7) month,sum(amount_cents) cents FROM payments WHERE status IN ('succeeded','partially_refunded') GROUP BY 1 ORDER BY 1 DESC LIMIT 12`) : null });
  }
  if (p === '/support' && m === 'GET') { await need(); const st = TICKET.includes(url.searchParams.get('status')) ? url.searchParams.get('status') : null, q = str(url.searchParams.get('q'), 100); return json(await all(env.DB, `SELECT id,ref,type,subject,body,status,created_at,updated_at FROM support_tickets WHERE (? IS NULL OR status=?) AND (?='' OR subject LIKE '%'||?||'%' OR ref=upper(?)) ORDER BY created_at DESC LIMIT 300`, st, st, q, q, q)); }
  mt = p.match(/^\/support\/([\w-]+)(\/notes)?$/);
  if (mt) {
    const s = await need();
    if (!mt[2] && m === 'PATCH') { if (!TICKET.includes(body.status)) bad('Unknown status'); const r = await first(env.DB, `UPDATE support_tickets SET status=?,updated_at=? WHERE id=? RETURNING ref`, body.status, now(), mt[1]); if (!r) bad('Not found', 404); await audit(s, 'ticket_status', r.ref, { status: body.status }); return json({ ok: true }); }
    if (mt[2] && m === 'GET') return json(await all(env.DB, `SELECT note,created_at FROM ticket_notes WHERE ticket_id=? ORDER BY id`, mt[1]));
    if (mt[2] && m === 'POST') { const n = str(body.note, 2000); if (!n) bad('Empty note'); await run(env.DB, `INSERT INTO ticket_notes(ticket_id,admin_id,note) VALUES(?,?,?)`, mt[1], s.id, n); return json({ ok: true }, 201); }
  }
  mt = p.match(/^\/content\/([\w]+)$/);
  if (mt && m === 'PUT') {
    const s = await need(); if (!['announcement', 'maintenance', 'hero_sub', 'roadmap_note', 'pricing_note', 'faqs', 'features', 'climate'].includes(mt[1])) bad('Unknown content key');
    const v = JSON.stringify(body.value ?? null); if (v.length > 20000) bad('Too long');
    await run(env.DB, `INSERT INTO site_content(key,value,updated_by) VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=?,updated_by=excluded.updated_by`, mt[1], v, s.id, now()); await audit(s, 'content_updated', mt[1]); return json({ ok: true });
  }
  if (p === '/health' && m === 'GET') {
    await need(); const t0 = Date.now(); let dbOk = true; try { await first(env.DB, 'SELECT 1'); } catch { dbOk = false; }
    return json({ api: 'ok', database: dbOk ? 'ok' : 'down', dbLatencyMs: Date.now() - t0, jobs: dbOk ? await all(env.DB, `SELECT job,ok,detail,max(started_at) started_at FROM job_runs GROUP BY job`) : [], aiErrorsLastHour: (await first(env.DB, `SELECT count(*) n FROM usage_events WHERE error IS NOT NULL AND created_at>?`, new Date(Date.now() - 3600e3).toISOString())).n, stuckTasks: (await first(env.DB, `SELECT count(*) n FROM tasks WHERE status='running' AND updated_at<?`, new Date(Date.now() - 3600e3).toISOString())).n,
      configured: { workersAI: !!env.AI, vectorize: !!env.VECTORIZE, files: !!env.FILES, anthropic: !!env.ANTHROPIC_API_KEY, openai: !!env.OPENAI_API_KEY, elevenlabs: !!env.ELEVENLABS_API_KEY, brave: !!env.BRAVE_API_KEY, google: !!env.GOOGLE_CLIENT_ID, stripe: !!env.STRIPE_SECRET_KEY, email: !!(env.RESEND_API_KEY || env.EMAIL), texts: !!(env.TELNYX_API_KEY && env.TELNYX_FROM) || !!(env.TWILIO_SID && env.TWILIO_TOKEN && env.TWILIO_FROM), encryption: !!env.ENCRYPTION_KEY } });
  }
  if (p === '/security/audit' && m === 'GET') { await need('security'); return json(await all(env.DB, `SELECT l.action,l.target,l.detail,l.ip,l.at,a.email FROM audit_log l LEFT JOIN admins a ON a.id=l.admin_id ORDER BY l.id DESC LIMIT 500`)); }
  if (p === '/security/logins' && m === 'GET') { await need('security'); return json(await all(env.DB, `SELECT email,ok,reason,ip,user_agent,at FROM admin_login_history ORDER BY id DESC LIMIT 300`)); }
  if (p === '/admins' && m === 'GET') { await need('admins'); return json(await all(env.DB, `SELECT id,email,role,extra_perms,mfa_secret IS NOT NULL mfa,disabled,created_at FROM admins ORDER BY created_at`)); }
  if (p === '/admins' && m === 'POST') {
    const s = await need('admins'), email = str(body.email, 160).toLowerCase(); if (!emailOk(email)) bad("That email doesn't look right.");
    const aid = id('ad_'), perms = (body.perms || []).filter(x => SUPER_ONLY.includes(x)).join(',');
    const r = await run(env.DB, `INSERT OR IGNORE INTO admins(id,email,password_hash,role,extra_perms,must_change_password) VALUES(?,?,?,?,?,1)`, aid, email, await hashPassword(token()), body.role === 'super_admin' ? 'super_admin' : 'admin', perms);
    if (!r.meta?.changes) bad('That admin already exists.', 409);
    const t = token(); await run(env.DB, `INSERT INTO admin_password_resets(token_hash,admin_id,expires_at) VALUES(?,?,?)`, await sha256(t), aid, addMs(48 * 3600e3));
    await sendMail(env, email, "You've been invited to Orion Admin", `Set your password within 48 hours:\n${env.APP_URL}/#admin-reset/${t}`); await audit(s, 'admin_invited', email, { perms }); return json({ ok: true }, 201);
  }
  mt = p.match(/^\/admins\/([\w-]+)$/);
  if (mt && m === 'PATCH') {
    const s = await need('admins'); if (mt[1] === s.id && (body.disabled || body.role === 'admin')) bad("You can't demote or disable yourself.");
    await run(env.DB, `UPDATE admins SET role=coalesce(?,role),extra_perms=coalesce(?,extra_perms),disabled=coalesce(?,disabled) WHERE id=?`, ['admin', 'super_admin'].includes(body.role) ? body.role : null, Array.isArray(body.perms) ? body.perms.filter(x => SUPER_ONLY.includes(x)).join(',') : null, typeof body.disabled === 'boolean' ? (body.disabled ? 1 : 0) : null, mt[1]);
    if (body.disabled) await run(env.DB, `DELETE FROM admin_sessions WHERE admin_id=?`, mt[1]); await audit(s, 'admin_updated', mt[1], body); return json({ ok: true });
  }

  // ---- added: user detail, founders, streaks, moderation, email test, site content ----
  mt = p.match(/^\/users\/([\w-]+)$/);
  if (mt && m === 'GET') {
    await need('users'); const u = await first(env.DB, `SELECT id,name,email,username,created_at,last_active_at,status,deletion_requested_at,on_board FROM users WHERE id=?`, mt[1]); if (!u) bad('Not found', 404);
    const [sub, founder, badges, streaks, usage, tickets] = await Promise.all([
      first(env.DB, `SELECT status,started_at,canceled_at,price_cents FROM subscriptions WHERE user_id=? ORDER BY started_at DESC LIMIT 1`, u.id),
      first(env.DB, `SELECT coalesce(sum(amount_cents),0) cents,max(tier) tier,count(*) n FROM contributions WHERE user_id=? AND status='paid'`, u.id),
      all(env.DB, `SELECT badge,earned_at FROM user_badges WHERE user_id=?`, u.id),
      all(env.DB, `SELECT s.title,s.category,m.count,m.best,m.last_day,m.shields FROM streak_members m JOIN streaks s ON s.id=m.streak_id WHERE m.user_id=? AND m.status='active'`, u.id),
      first(env.DB, `SELECT count(*) msgs,coalesce(sum(cost_cents),0) cost FROM usage_events WHERE user_id=? AND created_at>?`, u.id, ago(30)),
      first(env.DB, `SELECT count(*) n FROM support_tickets WHERE user_id=?`, u.id).catch(() => ({ n: 0 }))]);
    return json({ ...u, email: u.email ? u.email.replace(/^(.).*(@.*)$/, '$1•••$2') : null, subscription: sub, founder, badges, streaks, usage30: usage, tickets: tickets?.n || 0 });
  }
  mt = p.match(/^\/users\/([\w-]+)\/clear-username$/);
  if (mt && m === 'POST') { const s = await need('users'); await run(env.DB, `UPDATE users SET username=NULL,on_board=0 WHERE id=?`, mt[1]); await audit(s, 'username_cleared', mt[1]); return json({ ok: true }); }
  if (p === '/founders' && m === 'GET') {
    const s = await need(), fin = can(s, 'billing');
    const [tiers, tot, recent, wk] = await Promise.all([
      all(env.DB, `SELECT tier,count(DISTINCT user_id) people,coalesce(sum(amount_cents),0) cents FROM contributions WHERE status='paid' GROUP BY tier`),
      first(env.DB, `SELECT count(DISTINCT user_id) people,coalesce(sum(amount_cents),0) cents,sum(status='refunded') refunded,sum(status='pending') pending FROM contributions`),
      all(env.DB, `SELECT c.id,c.tier,c.amount_cents,c.status,c.created_at,c.paid_at,u.username,u.email FROM contributions c LEFT JOIN users u ON u.id=c.user_id ORDER BY c.created_at DESC LIMIT 100`),
      all(env.DB, `SELECT substr(paid_at,1,10) day,coalesce(sum(amount_cents),0) cents,count(*) n FROM contributions WHERE status='paid' AND paid_at>? GROUP BY 1 ORDER BY 1`, ago(30))]);
    const mask = e => e ? e.replace(/^(.).*(@.*)$/, '$1•••$2') : null;
    return json({ tiers: tiers.map(t => ({ ...t, cents: fin ? t.cents : null })), people: tot.people || 0, cents: fin ? tot.cents : null, refunded: tot.refunded || 0, pending: tot.pending || 0, daily: fin ? wk : wk.map(d => ({ day: d.day, n: d.n })), recent: recent.map(r => ({ ...r, email: mask(r.email), amount_cents: fin ? r.amount_cents : null })) });
  }
  if (p === '/streaks' && m === 'GET') {
    await need(); const today = new Date().toISOString().slice(0, 10);
    const [tot, days, cats, top, shields] = await Promise.all([
      first(env.DB, `SELECT count(DISTINCT streak_id) streaks,count(DISTINCT user_id) people,sum(count>=7) week,sum(count>=30) month,max(best) best FROM streak_members WHERE status='active'`),
      all(env.DB, `SELECT day,count(*) n,sum(kind='shield') shields FROM streak_days WHERE day>=? GROUP BY day ORDER BY day`, new Date(Date.now() - 13 * 864e5).toISOString().slice(0, 10)),
      all(env.DB, `SELECT s.category,count(*) n FROM streak_members m JOIN streaks s ON s.id=m.streak_id WHERE m.status='active' GROUP BY 1 ORDER BY 2 DESC`),
      all(env.DB, `SELECT u.id user_id,u.username,s.title,s.category,m.count,m.best FROM streak_members m JOIN streaks s ON s.id=m.streak_id JOIN users u ON u.id=m.user_id WHERE m.status='active' ORDER BY m.count DESC LIMIT 25`),
      first(env.DB, `SELECT coalesce(sum(shields),0) n FROM streak_members WHERE status='active'`)]);
    return json({ ...tot, today: (days.find(d => d.day === today) || { n: 0 }).n, days, categories: cats, top, shieldsHeld: shields.n });
  }
  if (p === '/content' && m === 'GET') { await need(); return json(Object.fromEntries((await all(env.DB, `SELECT key,value,updated_at FROM site_content WHERE key IN ('announcement','maintenance','hero_sub','roadmap_note','pricing_note','faqs','features','climate')`)).map(r => [r.key, { value: parseJSON(r.value, null), updated_at: r.updated_at }]))); }
  if (p === '/email/preview' && m === 'POST') {                // send yourself what users receive
    const s = await need(), kind = body.kind === 'reset' ? 'reset' : 'welcome';
    const { welcomeEmail } = await import('./api.js');
    let ok;
    if (kind === 'welcome') { const w = welcomeEmail(env, { name: (s.email || '').split('@')[0], link: `${env.APP_URL}/#orion`, confirmDays: 7 }); ok = await sendMail(env, s.email, w.subject + ' (preview)', w.text, w.html); }
    else ok = await sendMail(env, s.email, 'Reset your Orion password (preview)', `Someone asked to reset the password for your Orion account.\n\n${env.APP_URL}/#signin\n\nThe link works once, for 30 minutes. If this wasn't you, ignore this email; your password stays the same.`);
    await audit(s, 'email_preview', kind); return json({ ok, to: s.email, detail: ok ? `Sent the ${kind} email to ${s.email}.` : 'Sending failed. Check the email service in System.' });
  }
  if (p === '/email/test' && m === 'POST') {
    const s = await need(); const from = env.MAIL_FROM || 'Orion <hello@orionaiassistant.com>';
    if (!env.RESEND_API_KEY && !env.EMAIL) return json({ ok: false, detail: 'No email service is set up (RESEND_API_KEY is missing).' });
    if (env.RESEND_API_KEY) { const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from, to: [s.email], subject: 'Orion admin: test email', text: 'If you can read this, Orion can send email.', html: emailHtml(env, { title: 'Test email', intro: 'If you can read this, Orion can send email, with its logo and all.' }) }) });
      const j = await r.json().catch(() => ({})); await audit(s, 'email_test', s.email, { ok: r.ok }); return json({ ok: r.ok, to: s.email, from, detail: r.ok ? 'Sent. Check your inbox (and spam).' : (j.message || ('Resend said ' + r.status)) }); }
    const ok = await sendMail(env, s.email, 'Orion admin: test email', 'If you can read this, Orion can send email.'); return json({ ok, to: s.email, from, detail: ok ? 'Sent.' : 'Sending failed.' });
  }
  bad('Not found', 404);
}
