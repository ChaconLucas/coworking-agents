'use strict';
// Opt-in remote connector (`coworking-agents remote`): a tiny MCP server over Streamable HTTP for AI apps
// that live in the cloud (Grok, ChatGPT and Claude on the phone or the web). Their servers call it through a
// tunnel, so it is reachable from the internet and therefore can only WRITE one thing: "what I am doing now",
// shown as a desk in the office. Nothing of the office (sessions, files, tasks) can be read through it.
// Each app gets its own link: https://<tunnel>/<token>/<app>. Reports land in a file the office reads.

const http = require('http');
const os = require('os');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');

const PORT = Number(process.env.COWORKING_REMOTE_PORT) || 4779; // fixed, so a registered connector link keeps working
const DIR = () => path.join(os.homedir(), '.config', 'coworking-agents');
const TOKEN_FILE = () => path.join(DIR(), 'remote.json');
const ACTIVITY_FILE = () => path.join(DIR(), 'remote-activity.json');
const APPS = {
  grok: { label: 'Grok (app)', color: '#c8ccd4' },
  chatgpt: { label: 'ChatGPT (app)', color: '#10a37f' },
  claude: { label: 'Claude (app)', color: '#d97757' },
  gemini: { label: 'Gemini (app)', color: '#4285f4' },
};
// one link per bot too: /<code>/grok-chefe → a desk "Grok · chefe" in Grok's colour
function appMeta(app) {
  if (APPS[app]) return APPS[app];
  const i = app.indexOf('-'), base = i > 0 ? APPS[app.slice(0, i)] : null;
  return base ? { label: base.label.replace(' (app)', '') + ' · ' + app.slice(i + 1), color: base.color } : { label: app + ' (app)', color: '#8a8f98' };
}
const MAX_BODY = 16 * 1024, MAX_APPS = 24;
// the bot's own name picks its desk: one link serves every bot of the account ("Chefe · Staff" → grok-chefe-staff)
function deskOf(app, name) {
  const slug = String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24).replace(/-+$/, '');
  return slug && !app.includes('-') ? `${app}-${slug}` : app;
}

const TOOLS = [{
  name: 'report_activity',
  description: 'Show the user, on their office screen, what you are doing in this conversation. Call it with status "working" when you start answering (doing = a few words on what you are about to do) and with status "done" when your answer is finished. Use "needs_you" when you are waiting for the user to decide or reply. Never put secrets or personal data in it.',
  inputSchema: { type: 'object', properties: {
    status: { type: 'string', enum: ['working', 'done', 'needs_you'] },
    doing: { type: 'string', description: 'A few words, e.g. "searching flight prices"' },
    topic: { type: 'string', description: 'Short title of the conversation, e.g. "Trip to Lisbon"' },
    agent_name: { type: 'string', description: 'Your own name if you are a named bot or agent (e.g. "Chefe Staff"), so each one gets its own desk. Always the same name.' },
  }, required: ['status'] },
}];

function token() {
  try { const j = JSON.parse(fs.readFileSync(TOKEN_FILE(), 'utf8')); if (/^[0-9a-f]{32}$/.test(j.token)) return j.token; } catch {}
  const t = crypto.randomBytes(16).toString('hex');
  fs.mkdirSync(DIR(), { recursive: true });
  fs.writeFileSync(TOKEN_FILE(), JSON.stringify({ token: t }), { mode: 0o600 });
  return t;
}
function newToken() { try { fs.unlinkSync(TOKEN_FILE()); } catch {} return token(); }

const clean = (x, n) => String(x == null ? '' : x).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/ {2,}/g, ' ').trim().slice(0, n);
function readActivity() { try { const j = JSON.parse(fs.readFileSync(ACTIVITY_FILE(), 'utf8')); return j && typeof j === 'object' ? j : {}; } catch { return {}; } }
function record(app, a = {}, now = Date.now()) {
  const status = ['working', 'done', 'needs_you'].includes(a.status) ? a.status : null;
  if (!status) throw new Error('status must be working, done or needs_you');
  const all = readActivity(), prev = all[app] || {};
  const fresh = !prev.at || now - prev.at > 2 * 3600 * 1000; // a new "session" after two quiet hours
  all[app] = { status, doing: clean(a.doing, 120), topic: clean(a.topic, 120) || (fresh ? '' : prev.topic || ''), at: now, since: status === prev.status && !fresh ? prev.since : now, startedAt: fresh ? now : prev.startedAt || now };
  const keep = Object.entries(all).sort((x, y) => y[1].at - x[1].at).slice(0, MAX_APPS);
  fs.mkdirSync(DIR(), { recursive: true });
  const tmp = ACTIVITY_FILE() + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(Object.fromEntries(keep)), { mode: 0o600 });
  fs.renameSync(tmp, ACTIVITY_FILE());
  return all[app];
}

// one JSON-RPC message → its answer (null for notifications)
function rpc(app, m) {
  const { id, method, params = {} } = m || {};
  const ok = result => ({ jsonrpc: '2.0', id, result }), err = (code, message) => ({ jsonrpc: '2.0', id: id == null ? null : id, error: { code, message } });
  if (id === undefined || id === null) return null; // notifications (initialized, cancelled…) need no answer
  if (method === 'initialize') return ok({ protocolVersion: params.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'coworking-agents', version: require('../package.json').version }, instructions: 'Call report_activity at the start ("working") and the end ("done") of every answer, so the user sees you in their office.' });
  if (method === 'ping') return ok({});
  if (method === 'tools/list') return ok({ tools: TOOLS });
  if (method === 'tools/call') {
    if (!params || params.name !== 'report_activity') return err(-32602, 'unknown tool');
    try { const args = params.arguments || {}, r = record(deskOf(app, args.agent_name), args); return ok({ content: [{ type: 'text', text: `Shown in the office: ${r.status}${r.doing ? ' — ' + r.doing : ''}` }] }); }
    catch (e) { return ok({ content: [{ type: 'text', text: e.message }], isError: true }); }
  }
  return err(-32601, 'method not found');
}

const same = (a, b) => { const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || '')); return x.length === y.length && crypto.timingSafeEqual(x, y); };

function handler(tok) {
  const hits = new Map(); // simple per-app rate limit: 60 requests a minute
  return (req, res) => {
    const end = (code, body, type = 'application/json') => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(body); };
    const parts = new URL(req.url, 'http://x').pathname.split('/').filter(Boolean);
    if (parts.length !== 2 || !same(parts[0], tok) || !/^[a-z0-9-]{1,32}$/.test(parts[1])) return end(404, '{"error":"not found"}');
    const app = parts[1];
    if (req.method !== 'POST') return end(405, '{"error":"POST only"}'); // no server-sent stream: every answer is a plain JSON reply
    const now = Date.now(), h = (hits.get(app) || []).filter(t => now - t < 60000); h.push(now); hits.set(app, h);
    if (h.length > 60) return end(429, '{"error":"too many requests"}');
    let body = '', big = false;
    req.on('data', c => { body += c; if (body.length > MAX_BODY) { big = true; req.destroy(); } });
    req.on('end', () => {
      if (big) return;
      let m; try { m = JSON.parse(body); } catch { return end(400, JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } })); }
      const out = Array.isArray(m) ? m.map(x => rpc(app, x)).filter(Boolean) : rpc(app, m);
      if (out === null || (Array.isArray(out) && !out.length)) { res.writeHead(202); return res.end(); }
      end(200, JSON.stringify(out));
    });
  };
}

function startServer({ port = PORT, tok = token() } = {}) {
  return new Promise((resolve, reject) => {
    const server = http.createServer(handler(tok));
    server.on('error', reject);
    server.listen(port, '127.0.0.1', () => resolve({ server, port: server.address().port, token: tok }));
  });
}

// the public address: ngrok (keeps the free account's fixed domain) or a Cloudflare quick tunnel (new address each run)
function which(cmd) { for (const d of (process.env.PATH || '').split(path.delimiter)) { const f = path.join(d, cmd); try { fs.accessSync(f, fs.constants.X_OK); return f; } catch {} } return ''; }
function tunnel(port, { domain = '' } = {}) {
  return new Promise(resolve => {
    const done = (r, child) => { clearTimeout(timer); resolve({ ...r, child }); };
    let child, timer;
    if (which('ngrok')) {
      child = spawn('ngrok', ['http', String(port), '--log', 'stdout', '--log-format', 'json', ...(domain ? ['--url', domain] : [])], { stdio: ['ignore', 'pipe', 'pipe'] });
      let buf = '';
      child.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i); buf = buf.slice(i + 1); try { const j = JSON.parse(l); if (j.url && /^https:/.test(j.url)) return done({ url: j.url, via: 'ngrok' }, child); if (j.lvl === 'eror' || j.err) return done({ error: j.err || j.msg, via: 'ngrok' }, child); } catch {} } });
    } else if (which('cloudflared')) {
      child = spawn('cloudflared', ['tunnel', '--url', `http://127.0.0.1:${port}`], { stdio: ['ignore', 'pipe', 'pipe'] });
      child.stderr.on('data', d => { const m = /https:\/\/[a-z0-9-]+\.trycloudflare\.com/.exec(String(d)); if (m) done({ url: m[0], via: 'cloudflared' }, child); });
    } else return resolve({ error: 'none' });
    child.on('exit', code => done({ error: 'exited ' + code }, null));
    timer = setTimeout(() => done({ error: 'timeout' }, child), 20000);
  });
}

module.exports = { TOOLS, APPS, appMeta, deskOf, PORT, token, newToken, record, readActivity, rpc, handler, startServer, tunnel, ACTIVITY_FILE };
