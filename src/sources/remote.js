'use strict';
// Source: AI apps in the cloud (Grok, ChatGPT, Claude on the phone or the web) that report what they are
// doing through the remote connector (`coworking-agents remote`). We only know what they chose to tell us.

const { readActivity, APPS } = require('../remote');

const WORKING_FOR_MS = 10 * 60 * 1000; // "working" with no news for this long = it stopped without saying so
const GONE_MS = 2 * 3600 * 1000;       // the desk leaves after two quiet hours

let cache = { at: 0, list: [] };
function sessions(now) {
  if (now - cache.at < 1000) return cache.list;
  const out = [];
  for (const [app, r] of Object.entries(readActivity())) {
    if (!r || !r.at || now - r.at > GONE_MS || !/^[a-z0-9-]{1,20}$/.test(app)) continue;
    const meta = APPS[app] || { label: app + ' (app)', color: '#8a8f98' };
    const stale = r.status === 'working' && now - r.at > WORKING_FOR_MS;
    // a 'working' that never said 'done' is shown as stopped long ago, not as finished: we don't know which
    const state = stale ? 'asleep' : r.status === 'done' ? 'idle' : r.status === 'needs_you' ? 'needs_you' : 'thinking';
    out.push({
      agent: 'app-' + app, agentLabel: meta.label, agentColor: meta.color, coarse: true, remote: true,
      id: 'app-' + app, name: app, pid: null, kind: 'app', version: '',
      status: ['idle', 'asleep'].includes(state) ? 'idle' : 'busy', state, since: stale ? r.at : r.since || r.at, startedAt: r.startedAt || r.at, cwd: '', st: null, subagents: [],
      title: r.topic || '', doing: ['idle', 'asleep'].includes(state) ? null : { tool: meta.label, what: r.doing || '', kind: state === 'needs_you' ? 'ask' : 'thinking', for: now - r.at, ask: state === 'needs_you' ? r.doing || '' : '', options: null, multi: false, qcount: 0 },
    });
  }
  cache = { at: now, list: out };
  return out;
}

function credentials() { return { topSkills: [], skills: [], mcps: [], plugins: [] }; }

module.exports = { id: 'remote', label: 'AI apps', sessions, credentials };
