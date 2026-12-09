// End-to-end test of the Orion Worker against a real SQLite database (D1 is SQLite).
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const sqlite = new DatabaseSync(':memory:');
sqlite.exec(fs.readFileSync(ROOT + '/migrations/0001_init.sql', 'utf8')); sqlite.exec(fs.readFileSync(ROOT + '/migrations/0002_memory.sql', 'utf8')); sqlite.exec(fs.readFileSync(ROOT + '/migrations/0003_connected_intelligence.sql', 'utf8')); sqlite.exec(fs.readFileSync(ROOT + '/migrations/0004_billing.sql', 'utf8')); sqlite.exec(fs.readFileSync(ROOT + '/migrations/0005_orion_plus.sql', 'utf8'));
const norm = v => v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v;
const DB = { prepare(sql) { const st = sqlite.prepare(sql); let params = []; const o = {
  bind(...p) { params = p.map(norm); return o; },
  async all() { return { results: st.all(...params) }; },
  async first() { return st.get(...params) ?? null; },
  async run() { const r = /\breturning\b/i.test(sql) ? (st.all(...params), { changes: 1 }) : st.run(...params); return { meta: { changes: Number(r.changes) } }; } }; return o; } };
globalThis.caches = { default: { match: async () => null, put: async () => {} } };
const env = { DB, SESSION_SALT: 'salt-for-tests-1234567890', APP_URL: 'https://orion.test', ENCRYPTION_KEY: 'a'.repeat(64), ASSETS: { fetch: async () => new Response('<html>site</html>', { headers: { 'Content-Type': 'text/html' } }) } };
const { default: worker, runJobs } = await import(ROOT + '/src/index.js');
const ctx = { waitUntil() {} };
let cookie = '', adminCookie = '';
async function call(method, path, body, headers = {}) {
  const h = { 'Content-Type': 'application/json', 'X-Orion': '1', ...headers }; if (cookie && !headers.noCookie) h.cookie = cookie; delete h.noCookie;
  const res = await worker.fetch(new Request('https://orion.test' + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined }), env, ctx);
  const sc = res.headers.get('set-cookie'); if (sc && sc.includes('orion_sid')) cookie = sc.split(';')[0];
  const t = await res.text(); let j; try { j = JSON.parse(t); } catch { j = t; } return { status: res.status, body: j, headers: res.headers };
}
const ok = (cond, label) => { console.log((cond ? 'PASS ' : 'FAIL ') + label); if (!cond) process.exitCode = 1; };

let r = await call('GET', '/'); ok(r.status === 200 && r.headers.get('x-frame-options') === 'DENY', 'website served with security headers');
r = await call('GET', '/api/me'); ok(r.status === 200 && r.body.id && !r.body.signedIn && cookie, 'no sign-in needed: private account created on first visit');
r = await call('GET', '/api/me'); const uid = r.body.id; ok(r.body.agents.length === 1, 'same account on next request, one Orion agent');
r = await call('POST', '/api/assist', { text: 'hello' }); ok(r.body.mode === 'local', 'no model configured → Orion answers with its own engine');
r = await call('GET', '/api/tools'); ok(r.body.length > 20 && r.body.find(t => t.name === 'reminders.add').available && !r.body.find(t => t.name === 'browser.read_tab').available, 'tool registry lists tools; browser tools unavailable until extension is paired');
r = await call('POST', '/api/tools/run', { tool: 'reminders.add', args: { text: 'Pay rent', due: '2026-12-04T09:00:00-07:00' } }); ok(r.body.status === 'done' && r.body.result.id, 'cloud tool runs immediately when allowed');
r = await call('POST', '/api/tools/permission', { tool: 'calendar.create', mode: 'allow' }); ok(r.status === 400, 'sensitive tools cannot be set to allow');
r = await call('POST', '/api/tools/permission', { tool: 'reminders.add', mode: 'ask' }); ok(r.status === 200, 'permission changed to ask');
r = await call('POST', '/api/tools/run', { tool: 'reminders.add', args: { text: 'Call mom' } }); ok(r.body.status === 'awaiting_approval', 'ask mode creates an approval request');
const appr = r.body.task.id; r = await call('POST', `/api/tasks/${appr}/approve`); ok(r.body.status === 'done', 'approving runs it');
r = await call('POST', '/api/missions', { objective: 'Help me launch a business in 30 days' }); ok(r.status === 201 && r.body.planner === 'template' && r.body.plan.length === 4, 'mission planned by Orion\'s own templates (no model needed)');
r = await call('GET', '/api/missions'); ok(r.body[0].tasks.length >= 10, 'mission steps saved as tasks');
const step = r.body[0].tasks[0].id; r = await call('POST', `/api/tasks/${step}/done`); ok(r.body.ok, 'manual mission step checked off');
// device pairing + a browser task end to end
r = await call('POST', '/api/devices/pair-code', { kind: 'extension' }); const code = r.body.code; ok(/^\d{6}$/.test(code), 'pairing code created');
r = await call('POST', '/api/device/pair', { code, label: 'Chrome on Mac', capabilities: ['browser.read_tab', 'files.list'] }, { noCookie: true }); const dtok = r.body.deviceToken; ok(dtok && r.body.deviceId, 'extension paired with code');
r = await call('POST', '/api/device/pair', { code }, { noCookie: true }); ok(r.status === 400, 'code cannot be reused');
r = await call('POST', '/api/tools/run', { tool: 'browser.read_tab', args: {} }); ok(r.body.status === 'awaiting_approval', 'reading the tab asks first');
const bt = r.body.task.id; await call('POST', `/api/tasks/${bt}/approve`);
r = await call('POST', '/api/device/next', {}, { noCookie: true, authorization: 'Bearer ' + dtok }); ok(r.body.task?.id === bt && r.body.task.tool === 'browser.read_tab', 'extension receives the approved task');
r = await call('POST', `/api/device/tasks/${bt}/result`, { ok: true, result: { title: 'Example', text: 'Hello' } }, { noCookie: true, authorization: 'Bearer ' + dtok }); ok(r.body.ok, 'extension reports the result');
r = await call('GET', '/api/tasks'); ok(r.body.find(t => t.id === bt).status === 'done', 'task marked done only after the device confirmed it');
r = await call('POST', '/api/stop'); ok(r.body.ok, 'emergency stop');
r = await call('POST', '/api/device/next', {}, { noCookie: true, authorization: 'Bearer ' + dtok }); ok(r.body.stop === true, 'devices see the stop');
r = await call('POST', '/api/tools/run', { tool: 'goals.list', args: {} }); ok(r.status === 423, 'tools refuse while stopped');
await call('POST', '/api/resume');
r = await call('POST', '/api/device/next', {}, { noCookie: true, authorization: 'Bearer bogus-token' }); ok(r.status === 401, 'unpaired device rejected');
// connector for Claude / ChatGPT (optional)
r = await call('POST', '/api/connector-links', { label: 'claude' }); const link = r.body.url; ok(link?.startsWith('https://orion.test/mcp/'), 'connector link created');
const mpath = new URL(link).pathname;
r = await call('POST', mpath, { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } }, { noCookie: true }); ok(r.body.result?.serverInfo?.name === 'orion', 'MCP initialize');
r = await call('POST', mpath, { jsonrpc: '2.0', id: 2, method: 'tools/list' }, { noCookie: true }); ok(r.body.result.tools.length === 8, 'MCP lists 8 tools');
r = await call('POST', mpath, { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'orion_remember', arguments: { text: 'Prefers morning workouts' } } }, { noCookie: true }); ok(r.body.result?.structuredContent?.text === 'Prefers morning workouts', 'Claude can save to Orion memory');
r = await call('POST', '/mcp/' + 'x'.repeat(60), { jsonrpc: '2.0', id: 4, method: 'tools/list' }, { noCookie: true }); ok(r.status === 401, 'bad connector link rejected');
// public
r = await call('POST', '/api/suggestions', { category: 'Integrations', title: 'Let Orion read my Notion pages', body: 'Please' }); ok(/^ORN-/.test(r.body.ref), 'suggestion submitted with reference');
r = await call('POST', '/api/suggestions', { category: 'Integrations', title: 'Let Orion read my Notion pages' }); ok(r.status === 409, 'duplicate suggestion caught');
r = await call('POST', '/api/support', { type: 'Bug report', subject: 'Call dropped', body: 'It dropped after a minute.', email: 'a@b.co' }); ok(/^SUP-/.test(r.body.ref), 'support ticket submitted');
r = await call('POST', '/api/voice/preview', { voice: 'aria', name: 'Orion' }); ok(r.status === 503, 'voice preview says not connected until a voice is set up');
// admin
const { hashPassword } = await import(ROOT + '/src/lib.js');
sqlite.prepare(`INSERT INTO admins(id,email,password_hash,role) VALUES('ad1','owner@example.com',?, 'super_admin')`).run(await hashPassword('CorrectHorse42x'));
const adm = async (m, p, b) => { const res = await worker.fetch(new Request('https://orion.test/admin/api' + p, { method: m, headers: { 'Content-Type': 'application/json', 'X-Orion-Admin': '1', cookie: adminCookie }, body: b ? JSON.stringify(b) : undefined }), env, ctx); const sc = res.headers.get('set-cookie'); if (sc) adminCookie = sc.split(';')[0]; return { status: res.status, body: await res.json() }; };
r = await adm('POST', '/login', { email: 'owner@example.com', password: 'wrong-password-1A' }); ok(r.status === 401, 'admin wrong password rejected');
r = await adm('POST', '/login', { email: 'owner@example.com', password: 'CorrectHorse42x' }); ok(r.status === 200 && adminCookie.includes('orion_admin'), 'admin signs in');
r = await adm('GET', '/dashboard'); ok(r.body.users === 1 && r.body.mrrCents === 0, 'dashboard shows real counts');
r = await adm('GET', '/suggestions'); const sid = r.body[0].id; ok(r.body.length === 1, 'suggestion in admin inbox');
r = await adm('PATCH', '/suggestions/' + sid, { status: 'Planned' }); ok(r.body.ok, 'admin moves idea to Planned');
r = await call('GET', '/api/roadmap'); ok(r.body.items.length === 1, 'public roadmap shows it');
r = await adm('GET', '/health'); ok(r.body.database === 'ok', 'health check');
r = await adm('POST', '/mfa/setup'); ok(r.body.secret?.length >= 32, 'MFA setup');
r = await adm('POST', '/logout'); r = await adm('GET', '/dashboard'); ok(r.status === 401, 'admin signed out');
// background engine
sqlite.prepare(`INSERT INTO tasks(id,user_id,title,tool,args,status,target) VALUES('tq',?, 'Queued reminder','reminders.add','{"text":"From the queue"}','queued','cloud')`).run(uid);
await runJobs(env); ok(sqlite.prepare(`SELECT status FROM tasks WHERE id='tq'`).get().status === 'done', 'cron engine runs queued cloud tasks');
r = await call('GET', '/api/activity'); ok(r.body.length > 10, 'activity history recorded');
// security: state-changing call without the app header
r = await call('POST', '/api/stop', null, { 'X-Orion': '0' }); ok(r.status === 403, 'cross-site requests blocked');
