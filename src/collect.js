'use strict';
const { gitState } = require('./git');
// Merges the sources (one per AI) and builds the office state.
// Read-only: nothing here writes to the AIs' directories or talks to the network.

const os = require('os');
const path = require('path');
const { processList } = require('./proc');
const { resolveRepo, newest, dayKey } = require('./util');

// Claude does not log the effort per session: it comes from the settings (project local > project > user)
const effortCache = new Map();
function claudeEffort(cwd) {
  const hit = effortCache.get(cwd); if (hit && Date.now() - hit.at < 30000) return hit.v;
  let v = '';
  for (const f of [cwd && path.join(cwd, '.claude', 'settings.local.json'), cwd && path.join(cwd, '.claude', 'settings.json'), path.join(os.homedir(), '.claude', 'settings.json')].filter(Boolean)) {
    try { const j = JSON.parse(require('fs').readFileSync(f, 'utf8')); if (typeof j.effortLevel === 'string') { v = j.effortLevel; break; } } catch {}
  }
  effortCache.set(cwd, { at: Date.now(), v }); return v;
}

const SOURCES = [require('./sources/claude'), require('./sources/codex'), require('./sources/process'), require('./sources/remote')];

const PENDING_STALE_MS = 6000;           // tool stalled this long = running or waiting for permission
const ASLEEP_MS = 20 * 60 * 1000;
const EDIT_WINDOW_MS = 15 * 60 * 1000;   // window for "two sessions editing the same checkout"

// Process table (shared, cross-platform): who is whose child and when it started.
function processTable(now) {
  const kids = new Map();
  for (const p of processList()) { if (!kids.has(p.ppid)) kids.set(p.ppid, []); kids.get(p.ppid).push({ pid: p.pid, start: now - p.secs * 1000, cmd: p.cmd }); }
  return kids;
}

// A Claude Code Bash runs in a child shell ("zsh -c source …/shell-snapshots/…").
// Shell spawned after the request = the command is running; none = still waiting for approval.
function shellRunning(pid, since, now) {
  const kids = processTable(now).get(pid) || [];
  return kids.some(k => k.start >= since - 2000 && /shell-snapshots|^\/bin\/(ba|z)?sh -c|^(ba|z)?sh -c|bash(\.exe)?"? -c|powershell|pwsh|cmd\.exe/i.test(k.cmd));
}

// Stalled tool: instant ones (edit, read) only stall when awaiting approval (never in the modes that don't ask for them);
// Bash is measured by its process;
// inherently slow ones (web, MCP, subagents) count as work, unless the mode always asks.
const INSTANT = new Set(['edit', 'read']);
const FREE_INSTANT = new Set(['acceptEdits', 'auto', 'dontAsk', 'bypassPermissions']); // modes where reading and editing never ask
function stalledState(st, pend, pid, now) {
  if (st.explicitApprovals) return pend.kind;
  // tools called together are written back together: a quick read waits on a command running beside it
  if (pid && [...st.pending.values()].some(x => x.kind === 'terminal' && x !== pend && shellRunning(pid, x.ts, now))) return 'terminal';
  if (pend.kind === 'terminal' && pid) return shellRunning(pid, pend.ts, now) ? 'terminal' : 'waiting';
  if (INSTANT.has(pend.kind)) return FREE_INSTANT.has(st.permissionMode) ? pend.kind : 'waiting';
  const mode = st.permissionMode || 'default';
  return mode === 'default' && now - pend.ts > 30000 ? 'waiting' : pend.kind;
}

function stateOf(status, st, now, pid) {
  if (!st) return status === 'busy' ? 'thinking' : 'idle';
  if (status !== 'busy') return now - Math.max(st.lastTs, st.mtime) > ASLEEP_MS ? 'asleep' : 'idle';
  const pend = newest(st.pending);
  if (!pend) return 'thinking';
  if (pend.kind === 'ask') return 'needs_you';
  const stale = !['delegate', 'thinking'].includes(pend.kind) && now - pend.ts > PENDING_STALE_MS && now - st.mtime > PENDING_STALE_MS;
  return stale ? stalledState(st, pend, pid, now) : pend.kind;
}

// Merges the markers into continuous segments [from, to, kind] within the requested window.
function segments(events, from, to, open) {
  const out = [];
  const ev = events.filter(e => e.ts >= from - 6 * 3600 * 1000 && e.ts <= to);
  for (let i = 0; i < ev.length; i++) {
    const a = Math.max(ev[i].ts, from), b = Math.min(i + 1 < ev.length ? ev[i + 1].ts : (open ? to : ev[i].ts + 5000), to);
    if (b <= a) continue;
    const last = out[out.length - 1];
    if (last && last.kind === ev[i].kind && last.to >= a - 1000) last.to = b;
    else out.push({ from: a, to: b, kind: ev[i].kind });
  }
  return out;
}

// today's numbers for one session (same math as the daily report)
function todayStats(st, now) {
  const d = new Date(now), since = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const segs = segments(st.events, since, now, true);
  const evs = st.events.filter(e => e.ts >= since);
  return {
    activeMs: segs.filter(x => x.kind !== 'idle').reduce((a, x) => a + (x.to - x.from), 0),
    tools: evs.filter(e => !['idle', 'thinking'].includes(e.kind)).length,
    prompts: evs.filter(e => e.kind === 'thinking').length,
    files: [...st.files.values()].filter(at => at >= since).length,
    outTokens: st.outByDay[dayKey(now)] || 0,
  };
}

function relFile(f) {
  const r = resolveRepo(path.dirname(f));
  return r ? { repo: r.name, rel: path.relative(r.worktree, f), abs: f } : { repo: '', rel: path.basename(f), abs: f };
}

function person(s, now) {
  const st = s.st;
  const cwd = (st && st.cwd) || s.cwd;
  const repo = resolveRepo(cwd);
  const pend = st ? newest(st.pending) : null;
  const edits = st ? [...st.edits.values()].filter(e => now - e.at < EDIT_WINDOW_MS) : [];
  return {
    agent: s.agent, agentLabel: s.agentLabel || '', agentColor: s.agentColor || '', coarse: !!s.coarse, remote: !!s.remote, id: s.id, name: s.name, pid: s.pid, kind: s.kind, entrypoint: s.entrypoint || '', version: s.version,
    compactedAt: st ? st.compactedAt || 0 : 0,
    status: s.status, state: !st && s.state ? s.state : stateOf(s.status, st, now, s.pid), since: s.since, startedAt: s.startedAt,
    title: st ? st.title : s.title || '', cwd, branch: st ? st.branch : '',
    repo: repo ? { name: repo.name, path: repo.repo, worktree: repo.worktree, isWorktree: repo.isWorktree } : null,
    git: repo ? gitState(repo.worktree) : null,
    model: st ? st.model : '', effort: (st && st.effort) || (s.agent === 'claude' ? claudeEffort(cwd) : ''), ctx: st ? st.ctx : 0, ctxMax: st ? st.ctxMax : 0, turns: st ? st.turns : 0,
    doing: pend ? { tool: pend.name, what: pend.what, kind: pend.kind, for: now - pend.ts, ask: pend.ask || '', options: pend.options || null, multi: !!pend.multi, qcount: pend.qcount || 0 } : s.doing || null,
    timeline: st ? segments(st.events, now - 3600 * 1000, now, true) : [],
    files: st ? [...st.files.entries()].filter(([, at]) => now - at < EDIT_WINDOW_MS).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([f, at]) => ({ ...relFile(f), at })) : [],
    permissionMode: st ? st.permissionMode || '' : '',
    usage: st ? { ...st.usage } : null,
    cost: st && !(st.costUnpriced && !st.cost) ? { usd: st.cost, partial: !!st.costUnpriced } : null,
    lastActivity: st ? st.lastTs || 0 : 0, // the last line the agent wrote to its log
    lastPrompt: st ? st.lastPrompt || '' : '', lastPromptAt: st ? st.lastPromptAt || 0 : 0,
    lastReply: st ? st.lastReply || '' : '', lastReplyLong: st ? st.lastReplyLong || '' : '', lastReplyAt: st ? st.lastReplyAt || 0 : 0,
    today: st ? todayStats(st, now) : null,
    recent: st ? st.recent.slice(-8).reverse().map(r => ({ tool: r.name, what: r.what, kind: r.kind, ts: r.ts })) : [],
    skills: st ? st.skills : {}, mcps: st ? st.mcps : {}, tools: st ? st.tools : {},
    editing: edits.map(e => ({ worktree: e.repo.worktree, repo: e.repo.name, at: e.at })),
    subagents: s.subagents || [],
    lastActivity: st ? Math.max(st.lastTs, st.mtime) : 0,
  };
}

function snapshot({ privacy = false } = {}) {
  const now = Date.now();
  const people = [], credentials = {}, agents = [], limits = {};
  for (const src of SOURCES) {
    let list = [];
    try { list = src.sessions(now); } catch {}
    for (const s of list) { try { people.push(person(s, now)); } catch {} }
    if (!['process', 'remote'].includes(src.id)) { try { credentials[src.id] = src.credentials(); } catch {} }
    try { if (src.limits) limits[src.id] = src.limits(); } catch {}
    agents.push({ id: src.id, label: src.label, sessions: list.length });
  }
  people.sort((a, b) => a.startedAt - b.startedAt);

  // two or more sessions (of any AI) editing the same checkout in the last few minutes
  const byTree = new Map();
  for (const p of people) for (const e of p.editing) {
    if (!byTree.has(e.worktree)) byTree.set(e.worktree, { worktree: e.worktree, repo: e.repo, who: new Set() });
    byTree.get(e.worktree).who.add(p.id);
  }
  const clashes = [...byTree.values()].filter(c => c.who.size > 1)
    .map(c => ({ worktree: privacy ? '' : c.worktree, repo: c.repo, who: [...c.who] }));

  // the same file in the hands of two sessions is worse than the same repo
  const byFile = new Map();
  for (const p of people) for (const f of p.files) {
    if (!byFile.has(f.abs)) byFile.set(f.abs, { file: f.rel, repo: f.repo, who: new Set() });
    byFile.get(f.abs).who.add(p.id);
  }
  const fileClashes = [...byFile.values()].filter(c => c.who.size > 1).map(c => ({ file: privacy ? '' : c.file, repo: c.repo, who: [...c.who] }));
  for (const p of people) p.files = p.files.map(({ abs, ...f }) => f);

  // private mode (screen sharing): nothing that identifies a project, person or machine
  const alias = new Map();
  const aliasOf = name => { if (!name) return name; if (!alias.has(name)) alias.set(name, 'repo ' + String.fromCharCode(65 + (alias.size % 26)) + (alias.size >= 26 ? alias.size : '')); return alias.get(name); };
  if (privacy) for (const c of clashes) c.repo = aliasOf(c.repo);
  if (privacy) for (const c of fileClashes) c.repo = aliasOf(c.repo);
  if (privacy) people.forEach((p, i) => {
    p.name = p.agent + '-' + (i + 1); p.branch = '';
    if (p.doing && p.doing.tool.startsWith('mcp__')) p.doing.tool = 'MCP';
    p.recent = p.recent.map(r => ({ ...r, tool: r.tool.startsWith('mcp__') ? 'MCP' : r.tool }));
    p.files = p.files.map(f => ({ ...f, repo: aliasOf(f.repo) }));
    p.editing = p.editing.map(e => ({ ...e, repo: aliasOf(e.repo) }));
    if (p.repo) p.repo = { ...p.repo, name: aliasOf(p.repo.name) };
    p.mcps = {}; p.skills = {};
  });
  if (privacy) for (const p of people) {
    p.title = ''; p.cwd = ''; p.doing = p.doing && { ...p.doing, what: '' };
    if (p.repo) p.repo = { name: p.repo.name, path: '', worktree: '', isWorktree: p.repo.isWorktree };
    p.editing = p.editing.map(e => ({ ...e, worktree: '' }));
    p.recent = p.recent.map(r => ({ ...r, what: '' }));
    p.subagents = p.subagents.map(a => ({ ...a, description: '', doing: '' }));
    p.files = p.files.map(f => ({ ...f, rel: '' }));
    p.lastPrompt = ''; p.lastReply = ''; p.lastReplyLong = '';
    if (p.doing) { p.doing.ask = ''; p.doing.options = null; }
  }
  const hn = os.hostname().replace(/\.local$/, '');
  return { now, host: privacy || /^[\d.:]+$/.test(hn) ? '' : hn, platform: process.platform, agents, people, clashes, fileClashes, limits, credentials: privacy ? {} : credentials };
}

// Daily report: every conversation touched since midnight, open or already closed.
function report({ privacy = false } = {}) {
  const alias = new Map(), aliasOf = name => { if (!name) return name; if (!alias.has(name)) alias.set(name, 'repo ' + String.fromCharCode(65 + (alias.size % 26)) + (alias.size >= 26 ? alias.size : '')); return alias.get(name); };
  const now = Date.now(), d = new Date(now);
  const since = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), key = dayKey(now);
  const live = new Map(snapshot({ privacy }).people.map(p => [p.id, p]));
  const rows = [], fileCount = new Map();
  for (const src of SOURCES) {
    let list = [];
    try { list = src.today ? src.today(since) : []; } catch {}
    for (const { agent, id, st, title } of list) {
      const segs = segments(st.events, since, now, live.has(id));
      const activeMs = segs.filter(x => x.kind !== 'idle').reduce((a, x) => a + (x.to - x.from), 0);
      const evToday = st.events.filter(e => e.ts >= since);
      const tools = evToday.filter(e => !['idle', 'thinking'].includes(e.kind)).length;
      const files = [...st.files.entries()].filter(([, at]) => at >= since).map(([f]) => f);
      for (const f of files) fileCount.set(f, (fileCount.get(f) || 0) + 1);
      if (!tools && !activeMs) continue;
      const repo = resolveRepo(st.cwd);
      const p = live.get(id);
      rows.push({
        agent, id, name: p ? p.name : '', live: !!p, title: privacy ? '' : (st.title || title || ''),
        repo: repo ? (privacy ? aliasOf(repo.name) : repo.name) : '', activeMs, tools, turns: evToday.filter(e => e.kind === 'idle').length,
        files: files.length, outTokens: st.outByDay[key] || 0, first: evToday.length ? evToday[0].ts : 0, usd: st.cost || 0, unpriced: !!st.costUnpriced,
        waits: segs.filter(x => x.kind === 'ask').map(x => ({ from: x.from, ms: x.to - x.from })), // measured: the agent asked and waited for your answer
      });
    }
  }
  rows.sort((a, b) => b.activeMs - a.activeMs);
  const topFiles = [...fileCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([f, n]) => ({ ...relFile(f), n })).map(({ abs, ...f }) => privacy ? { ...f, rel: '', repo: aliasOf(f.repo) } : f);
  const sum = k => rows.reduce((a, r) => a + r[k], 0);
  return { since, now, rows, topFiles, totals: { sessions: rows.length, activeMs: sum('activeMs'), tools: sum('tools'), files: fileCount.size, outTokens: sum('outTokens'), turns: sum('turns') } };
}

// the files the agents touched most in the last days: how many sessions edited each one, which AIs, and when last
function hotFiles({ days = 7, privacy = false } = {}) {
  if (privacy) return [];
  const since = Date.now() - days * 864e5, byFile = new Map();
  for (const src of SOURCES) {
    let list = []; try { list = src.today ? src.today(since) : []; } catch {}
    for (const { agent, st } of list) for (const [f, at] of st.files.entries()) {
      if (at < since) continue;
      const e = byFile.get(f) || byFile.set(f, { sessions: 0, agents: new Set(), last: 0 }).get(f);
      e.sessions++; e.agents.add(agent); e.last = Math.max(e.last, at);
    }
  }
  return [...byFile.entries()].sort((a, b) => b[1].sessions - a[1].sessions || b[1].last - a[1].last).slice(0, 40)
    .map(([f, e]) => { const { abs, ...rel } = relFile(f); return { ...rel, sessions: e.sessions, agents: [...e.agents], last: e.last }; });
}

// sessions that ended within the last hour, with their measured timeline, so the replay can show them too
function ended({ privacy = false } = {}) {
  const now = Date.now(), since = now - 3600 * 1000, live = new Set(snapshot().people.map(p => p.id)), out = [];
  for (const src of SOURCES) {
    let list = []; try { list = src.today ? src.today(since) : []; } catch {}
    for (const { agent, id, st, title } of list) {
      if (live.has(id)) continue;
      const tl = segments(st.events, since, now, false).filter(g => g.kind !== 'idle' || g.to - g.from < 3600e3);
      if (!tl.length) continue;
      const repo = resolveRepo(st.cwd);
      out.push({ id, agent, name: (privacy ? '' : (st.title || title || '')).slice(0, 40) || agent + '-' + String(id).slice(0, 4), title: privacy ? '' : (st.title || title || ''),
        repo: repo && !privacy ? { name: repo.name, worktree: repo.worktree } : null, cwd: privacy ? '' : st.cwd || '', timeline: tl, startedAt: tl[0].from, endedAt: tl[tl.length - 1].to, ended: true });
    }
  }
  return out.slice(0, 40);
}

module.exports = { hotFiles, snapshot, report, ended };
