// Optional: let Claude or ChatGPT use Orion. Remote MCP server (Streamable HTTP, JSON responses).
// Calls go through the same tool registry, so the user's permissions and approvals apply.
import { json, first, run, now, sha256, limited } from './lib.js';
import { TOOL, useTool } from './tools.js';

const EXPOSE = { orion_today: 'orion.today', orion_list_reminders: 'reminders.list', orion_add_reminder: 'reminders.add', orion_complete_reminder: 'reminders.complete',
  orion_goals: 'goals.list', orion_log_goal_progress: 'goals.log', orion_remember: 'memory.save', orion_recall: 'memory.search' };
const list = scopes => Object.entries(EXPOSE).filter(([, n]) => scopes.includes('write') || TOOL[n].risk === 'read').map(([wire, n]) => {
  const t = TOOL[n]; return { name: wire, title: t.title, description: t.description, inputSchema: t.input, annotations: { readOnlyHint: t.risk === 'read', destructiveHint: false } };
});

export async function mcp(req, env, url) {
  if (req.method === 'GET') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  if (req.method === 'DELETE') return new Response(null, { status: 204 });
  if (req.method !== 'POST') return new Response(null, { status: 405 });
  const fromPath = url.pathname.split('/')[2] || '', h = req.headers.get('authorization') || '', tok = fromPath || (h.startsWith('Bearer ') ? h.slice(7) : '');
  const row = tok.length >= 40 && await first(env.DB, `SELECT c.user_id,c.scopes,c.label,c.token_hash FROM connect_tokens c JOIN users u ON u.id=c.user_id WHERE c.token_hash=? AND c.revoked_at IS NULL AND u.status='active'`, await sha256(tok));
  if (!row) return json({ jsonrpc: '2.0', id: null, error: { code: -32001, message: 'This connector link is not valid. Create a new one in Orion → Integrations.' } }, 401, { 'WWW-Authenticate': 'Bearer' });
  if (await limited(env, 'mcp:' + row.token_hash.slice(0, 16), 120, 60e3)) return json({ jsonrpc: '2.0', id: null, error: { code: -32002, message: 'Too many requests. Try again in a minute.' } }, 429);
  if (Math.random() < 0.2) await run(env.DB, `UPDATE connect_tokens SET last_used_at=? WHERE token_hash=?`, now(), row.token_hash);
  const scopes = row.scopes.split(','), source = /chatgpt/i.test(row.label) ? 'chatgpt' : 'claude';
  const one = async m => {
    if (!m || m.jsonrpc !== '2.0' || typeof m.method !== 'string') return { jsonrpc: '2.0', id: m?.id ?? null, error: { code: -32600, message: 'Invalid request' } };
    if (m.id === undefined) return null;
    const ok = result => ({ jsonrpc: '2.0', id: m.id, result });
    switch (m.method) {
      case 'initialize': return ok({ protocolVersion: m.params?.protocolVersion || '2025-06-18', capabilities: { tools: { listChanged: false } }, serverInfo: { name: 'orion', title: 'Orion', version: '1.1.0' },
        instructions: "Orion is the user's personal assistant. Use these tools to read and update the user's reminders, goals and memory. Ask before adding or changing things the user did not ask for." });
      case 'ping': return ok({});
      case 'tools/list': return ok({ tools: list(scopes) });
      case 'tools/call': {
        const name = EXPOSE[m.params?.name]; if (!name) return { jsonrpc: '2.0', id: m.id, error: { code: -32602, message: 'Unknown tool' } };
        if (TOOL[name].risk !== 'read' && !scopes.includes('write')) return ok({ content: [{ type: 'text', text: 'This connector link is read-only.' }], isError: true });
        try {
          const r = await useTool(env, row.user_id, name, { ...(m.params.arguments || {}), _source: source }, { via: source, approved: true });
          if (r.status !== 'done') return ok({ content: [{ type: 'text', text: 'Saved in Orion and waiting for the user to approve it there.' }] });
          return ok({ content: [{ type: 'text', text: JSON.stringify(r.result) }], structuredContent: r.result });
        } catch (e) { return ok({ content: [{ type: 'text', text: e.message }], isError: true }); }
      }
      default: return { jsonrpc: '2.0', id: m.id, error: { code: -32601, message: 'Method not found' } };
    }
  };
  const body = await req.json().catch(() => null);
  if (Array.isArray(body)) { const out = (await Promise.all(body.map(one))).filter(Boolean); return out.length ? json(out) : new Response(null, { status: 202 }); }
  const out = await one(body); return out ? json(out) : new Response(null, { status: 202 });
}
