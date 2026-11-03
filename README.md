<p align="center">
  <img src="docs/logo.png" width="112" alt="coworking-agents logo">
</p>

<h1 align="center">coworking-agents</h1>

<p align="center"><b>A live pixel-art office for your AI coding agents.</b><br>Every Claude Code and Codex session becomes a person at a desk.</p>

<p align="center">
  <a href="https://www.npmjs.com/package/coworking-agents"><img src="https://img.shields.io/npm/v/coworking-agents?color=e8804a" alt="npm version"></a>
  <a href="https://www.npmjs.com/package/coworking-agents"><img src="https://img.shields.io/npm/dm/coworking-agents?color=4f7fd9" alt="npm downloads"></a>
  <img src="https://img.shields.io/badge/node-%E2%89%A518-5bbf6a" alt="Node 18+">
  <img src="https://img.shields.io/badge/dependencies-0-5bbf6a" alt="zero dependencies">
  <img src="https://img.shields.io/badge/runs-100%25%20local-c75fa8" alt="runs 100% local">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-8a8494" alt="MIT license"></a>
</p>

<p align="center">
  <a href="https://portfolio-delta-five-78.vercel.app/demos/coworking/index.html?lang=en"><b>▶ Try the live demo</b></a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#see-it-in-action">See it in action</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#as-a-claude-code-plugin">Claude Code plugin</a>
</p>

<p align="center"><img src="docs/demo.webp" alt="The office at night: agents typing at their desks, toasts asking for you, the camera flying in to one agent and its side panel"></p>

At a glance you see who is working, who needs you (and what they are asking), whose turn it is, and which sessions are editing the same checkout, even across different AIs. Reply to an agent or jump to its terminal tab straight from the office.

## Try it in 10 seconds

```bash
npx coworking-agents --demo   # a fake office with every state, no sessions needed
npx coworking-agents          # your real sessions
```

Or **[open the live demo](https://portfolio-delta-five-78.vercel.app/demos/coworking/index.html?lang=en)** in your browser: nothing to install. It runs the same `--demo` office (with no server and no AI calls), so you can click the agents, open the panels and walk around.

## See it in action

<p align="center"><img src="docs/tour.webp" alt="Tour: the office, the camera flying in to an agent with its side panel, talking to an agent that finished, the usage report, the server room and the rooftop"></p>

<p align="center"><sub>The office → click an agent (camera + side panel) → talk to one that is waiting → usage report → server room → rooftop.</sub></p>

## How it works

```mermaid
flowchart LR
  CC["Claude Code<br/>~/.claude sessions + transcripts"] --> S
  CX["Codex<br/>~/.codex sessions"] --> S
  OT["Gemini CLI, Aider, OpenCode…<br/>running processes"] --> S
  S["Local Node server<br/>zero dependencies · 127.0.0.1"] -- "state of every session, every second (SSE)" --> O["The office in your browser<br/>pixel-art canvas"]
  O -- "reply · answer · compact · go to terminal" --> T["Your Terminal / iTerm tab"]
```

1. **Read, never write.** The server reads the files each AI already keeps on disk (the live-session registry and the transcripts). No hooks, nothing installed into the AIs, no model is ever called.
2. **One snapshot per second.** It works out what every session is doing (editing, in the terminal, thinking, delegating, waiting for you) and streams it to the page over Server-Sent Events.
3. **Drawn as an office.** One room per repository, one desk per session, the kitchen when it's your turn, the meeting room when it delegates, a red **!** when it needs you.

## Tour

| | |
|---|---|
| ![The office by day](docs/office-day.png) | **The office.** One room per repository, a desk per session, a shared wing with the kitchen, the glass meeting room and the nap corner. |
| ![Top bar](docs/top-bar.png) | **Top bar.** One HUD with the counters and the usage meters; the counter below is where agents waiting on you sit (4 per office, **+** slides to the next). |
| ![Talk](docs/talk.png) | **Talk.** Click a waiting agent: it says what it wants at its desk. Reply right there (typed into its Terminal/iTerm tab for Claude Code and Codex CLI) or jump to it. |
| ![Camera](docs/camera.png) | **Camera.** Click an agent and the camera flies in to its desk with a spotlight; the side panel shows everything about the session. |
| ![Panel](docs/panel.png) | **Agent panel.** Now, last request and reply, last-hour timeline, today's numbers, tokens, context, files, subagents, certificates. |
| ![Usage](docs/usage.png) | **Usage report.** Tokens per day for 14 days, all-time totals per AI and per model, rate-limit windows with reset times. |
| ![Work site](docs/work-site.png) | **Arrivals and departures.** A new session gets its room boarded up and built (planks, dust, caution tape); a closed one walks out and its desk is demolished. |
| ![Achievements](docs/achievements.png) | **Achievements.** 86 of them, five tiers each, coins for every tier, the agent of the month on top. |
| ![Paper](docs/paper.png) | **The Office Times.** Your week in headlines, written from measured history. |
| ![Trophy room](docs/trophy-room.png) | **Trophy room.** Glass cabinets with lit shelves, legend trophies in a glass case under spotlights, a crown under a dome for Legend of Legends. Click a trophy for its card. |
| ![Christmas](docs/christmas.png) | **Holidays.** Lights, snow and Santa hats at Christmas; pumpkins, bats and witch hats at Halloween; flags at Festa Junina. |
| ![Building](docs/building.png) | **Building view.** Many agents? Floors, each a live thumbnail. |
| ![House wall](docs/house-wall.png) | **House wall.** Podium of the most used skills, installed skills, MCP servers and plugins. |
| ![Night](docs/office-night.png) | **Day and night.** Lighting follows your clock; a wall switch turns the ceiling lights on or off; the rest room stays dark. |
| ![Mobile](docs/mobile.png) | **Phone.** Works on small screens too. |

## Why

When you run several AI sessions at once, you lose track of which one stopped to ask you something, which one finished, and which two are touching the same repository. coworking-agents puts all of them on one screen that you actually want to leave open.

## Quick start

```bash
npx coworking-agents              # opens http://127.0.0.1:4777 in your browser
npx coworking-agents --demo       # a fake office showing every state (no sessions needed)
npx coworking-agents --private    # hide names, branches, repos, titles and paths (screen sharing)
npx coworking-agents --port 5000  # pick a port (default 4777; falls back to a free one if taken)
npx coworking-agents --no-open    # don't open the browser
npx coworking-agents --json       # print one snapshot of the state as JSON and exit
npx coworking-agents@latest       # make sure you run the newest release (npx caches the last one)
```

Requires Node 18+. Zero dependencies. When a newer release is on npm, the terminal and the office tell you once (`--no-update-check` or `COWORKING_NO_UPDATE_CHECK=1` turns that off).

### Access token

The server only answers requests that carry a random per-run token. The CLI prints (and opens) a link like `http://127.0.0.1:4777/?t=…`; on first visit the token becomes an `HttpOnly`, `SameSite=Strict` cookie and the URL is cleaned up. Any other page, or a request without the cookie, gets a "locked" page.

Running `npx coworking-agents` a second time reuses the office that is already running instead of starting another: the link is stored in `~/.config/coworking-agents/session.json` (mode `0600`, readable only by you) and checked with a ping before reuse. `--demo`, `--private` and `--port` always start a fresh server.

### As a Claude Code plugin

```
/plugin marketplace add ChaconLucas/coworking-agents
/plugin install coworking-agents@coworking-agents
/coworking
```

`/coworking` starts the office in the background and replies with the URL. It accepts the same flags, e.g. `/coworking --private`.

## Supported AIs

| AI | What is read | A session counts as open when |
|---|---|---|
| **Claude Code** | `~/.claude/sessions/<pid>.json` (live-session registry) and `~/.claude/projects/**/<id>.jsonl` (transcripts, including subagents) | it is in the official registry and its pid is alive |
| **Codex** (CLI and app) | `~/.codex/sessions/YYYY/MM/DD/*.jsonl` and `session_index.jsonl` (titles) | a Codex process is running and the conversation was touched in the last 3 hours |

`CLAUDE_CONFIG_DIR` and `CODEX_HOME` are respected. The colored nameplate on each desk and the badge border show which AI a person is. Want another AI? See [Adding a new AI source](#adding-a-new-ai-source).

## The floor plan

- **One room per repository.** Each room has its agents' desks, a carpet in the repo's color and a sign with its name. Worktrees of the same repo share the room. A room with more than 9 agents splits into several (`api 1`, `api 2`, …).
- **A shared wing** on the right of every floor:
  - **Kitchen / lounge:** agents whose turn ended walk over for a coffee or a seat on the sofa. When **2 or more** are idle, two of them play **ping-pong**.
  - **Glass meeting room:** agents that are delegating sit here together with their subagents (shown as interns).
  - **Nap corner:** sessions idle for a long time (20+ min) lie down on bean bags.
- **Floors and Building view.** With many rooms the office gains floors, each with its own shared wing. A floor picker appears at the top, and **Building view** shows every floor as a live thumbnail with counts of who is working and who needs you; click one to go there.

![Building view: every floor as a live thumbnail](docs/building.png)

## States

| In the office | Meaning |
|---|---|
| Monitor with code being typed | **editing** a file |
| Black monitor with green text | running a command in the **terminal** |
| Monitor with a sheet of paper | **reading** or searching |
| Monitor with a globe | on the **web** |
| Thought bubble with dots | **thinking** (turn open, no tool running) |
| Off to the meeting room with interns | **delegating** to subagents |
| Turned toward you, red **!** bubble | **needs you**: it asked a question; the toast shows the actual question (or "my plan is ready" for plan mode) |
| Turned toward you, amber **?** bubble | **waiting for approval**. For a pending Bash in Claude Code this is measured: if Claude Code spawned the shell for the command, it is running; if not, it is waiting for you. Other stalled tools are judged by the permission mode |
| Hourglass bubble | a tool has been running for more than a minute |
| Walks to the kitchen / lounge | done, **your turn** |
| Lying in the nap corner, **zZ** | **asleep**: idle for 20+ minutes |
| Divider flashing red, banner on top | two sessions, of any AI, edited the same checkout in the last 15 minutes |

Click a person for the side panel: repository, branch, worktree, model, context size, turns, recent actions, subagents, most-used tools and certificates.

![Side panel for one agent](docs/panel.png)

## Help toasts

When someone needs you, a toast appears with the **agent's pixel portrait**, its name and repo, and what it wants: the question it asked, the command it wants to run, or the file it wants to edit. Finished turns show a short "Done!" toast. Up to 3 toasts show at once; the rest go behind a "+N more" button.

Each toast has **Show** (switches floor, opens the panel and scrolls to the desk) and **Go to terminal**, which brings the exact Terminal.app or iTerm2 tab running that session to the front by matching its tty (macOS only; other terminal apps such as VS Code, Cursor, Warp, Ghostty, WezTerm, kitty and Alacritty are just activated). For Codex sessions without a known process it opens the Codex app.

Agents away from their desks (kitchen, meeting room, nap corner) carry a name tag over their heads. Optional sound and system notifications can be turned on from the top bar.

## Working with your agents

- **Talk and reply:** click a waiting agent to read what it wants; type the next instruction and send it straight to its Terminal/iTerm tab (Claude Code, and Codex CLI when its terminal process can be matched), or copy it and jump there. Sessions in the Claude or Codex desktop apps can't be typed into: the button copies and opens the app.
- **Answer questions:** a single-choice question from Claude Code can be answered by clicking an option.
- **Compact:** when a Claude session that finished its turn passes 75% of its context window, a **Compact** button shows over it and sends `/compact` to its terminal tab (macOS).
- **Alerts:** a toast and a system notification when a rate limit crosses 80% / 95%, a context passes 85%, or an agent has waited 5 minutes for you; chiptunes for requests, done work, arrivals and departures.
- **Same file, same repo:** a red banner when two sessions edit the same file or checkout.
- **Git on the door:** each room sign shows uncommitted files (●), commits to push (↑) and to pull (↓), read with `git status` in the background (no fetch).
- **History and daily report:** the last 24 hours of arrivals, departures, requests and finished work; a daily report with active time, tools and files that copies as Markdown for a standup; your reply times.
- **Estimated cost:** what the tokens would cost at official API list prices (table in `src/prices.js`, dated; override in `~/.config/coworking-agents/prices.json`), priced per reply with Claude's cache-write split. Unknown models are never guessed. On a subscription this is not what you pay.
- **The queue** (`Q`): everyone waiting on you, longest wait first, with a button to answer each one.
- **Quick replies:** one click fills the reply box with "Go ahead", "Run the tests", "Commit and push" and more; you still choose to send.
- **Welcome back:** after 15+ minutes away, a card tells you what finished, who arrived or left and who is waiting.
- **Daily goal and cost alert:** set a goal of agent hours and a limit for the estimated cost of the day (daily report tab); you get told when either is reached.
- **New session:** ☰ → New session opens a Terminal tab in one of your folders and starts Claude Code or Codex (macOS; only an existing folder and those two commands are accepted).
- **Focus mode:** sounds and system notifications pause for 25 or 50 minutes.
- **Replay:** scrub or play back the last hour.

## Tasks: hand work to agents from the office

Open **Tasks** and describe the work, pick a folder, an agent (Claude Code, Codex or *Automatic*), a profile and optionally a role (Backend, Frontend, Reviewer). The agent runs in the background (`claude -p` / `codex app-server`), in its own git worktree if you tick it. You never need the terminal:

- **Permissions mid-run:** when the agent wants a tool it may not use (Claude) or to step outside its sandbox (Codex), the run pauses and the office asks: *Allow*, *Always allow* (for that task) or *Deny*, on the card, in the task and as a 🔔 notice. **Answer** its questions; it resumes the same session. **Retry**, start a **new session with a summary**, or **hand off** to the other agent with the decisions, tests and open items.
- **Review** everything since the task started: commits, staged and unstaged changes and new files, plus your test command's output (filtered to the failing lines and the tail).
- **Automatic review** (opt-in in the settings): a task that finishes with changes gets a read-only reviewer with the same AI (Claude in plan mode, Codex in a read-only sandbox; edits are refused automatically); the verdict, problems with file:line and missing tests show on the original task.
- **Ready to ship?** Concluding first lists tests, review verdict, files changed, what is not committed and the branch. *Commit* (editable message) and *Open PR* (pushes the branch and runs `gh pr create`, needs `gh auth login`) run only when you press them.
- **Schedules, chains and batches:** run a saved template every day, on weekdays or on one weekday (while the office is open); *chain* a task so it starts when the previous one ended well and receives its result (a failure stops the chain); repeat a new task in several folders at once.
- **Compare models** on your own finished tasks (cost, attempts, tests, ended well) and **search what was said**: the search box also looks in what you asked and what the agents answered over the last 7 days (never tool output, off in private mode).
- **Safety nets:** *Ready to ship?* blocks a commit that carries keys, tokens, private keys or credential files until you remove them or confirm; standing **permission rules** answer on their own (deny anywhere always wins; allow only an exact command, nothing chained); budgets **per day and per repository** hold new tasks and stop running ones.
- **GitHub (through your gh):** turn an open issue into a task, or review a pull request by number with a read-only reviewer that gets the diff as data.
- **Per repository:** standing instructions sent with every task there, and a **cleanup** of finished tasks' worktrees that never removes uncommitted work or unmerged branches.
- **Templates:** save a request you repeat (folder, agent, profile, role, test command) and fire it again with one click.
- **Queue:** priority, "after task X" dependencies, how many agents run at once and how many attempts a task gets.
- **Model and effort:** Claude `haiku`/`sonnet`/`opus` with efforts low → max; Codex models and efforts from Codex's own model list. *Save*, *More capacity*, *Apply recommendation* or pick by hand. A change made while a step runs is shown as **pending** and marked **applied** when the next step starts.
- **Click the agent:** a session started by the office shows its task, running vs pending config, cost and the same controls. A session opened elsewhere (terminal, VS Code extension, the Claude or Codex app) shows its real model and effort, the recommendation, and an **Ask this agent** box: the request continues that same conversation in the background (`claude -p --resume` / Codex `thread/resume`) with the model and effort you pick, and from then on it has the task controls. It waits while the agent is busy so two replies never mix; **Open the conversation** jumps straight to it in VS Code, the Claude app or the Codex app (reopen it there if it was already open). A session running in a terminal (Terminal, iTerm or tmux) also gets **Switch in the terminal**: the office types `/model` and `/effort` into Claude, or drives Codex's own `/model` picker choosing *this session only*, so Codex's saved default is untouched (Codex in macOS Terminal needs the Accessibility permission). While it runs the office keeps watching and, when there's a concrete reason (stuck on one step for 10+ min, context almost full, the work looks deeper or lighter than its setup), sends a notice with the recommendation: *Apply* picks it for the next request, *Not now* leaves it.
- **Cost:** per real model, tokens in/out/cache, attempts and subagents (Claude's totals include them; Codex subagents are read from their own logs, which point at the parent conversation). Unknown prices show as unknown, never as zero. Ranking by AI, task and session for today / 7 / 30 days. A budget pauses the task; when the cost is unknown it says the budget can't be enforced, and a call already running may go slightly over.
- **Recommendations:** local rules on scope, wording and attempts plus what similar finished tasks show (success with tests, cost, retries). No AI call to choose. Optional **auto-apply** up to a profile and a number of changes per task, all logged.
- **Warnings:** the same action repeated without progress, two failed attempts, a run costing over 3× the median finished task, budget reached or unenforceable. Notices carry the exact proposal: *Apply*, *See why*, *Not now*.
- **Compact:** shrinks the same session's context (Claude `/compact`, Codex compaction) without running anything else, for office tasks and for conversations opened in VS Code or the app once their context passes 50%.
- **Economy mode:** short instructions on demand (read only what's needed, no long logs, no re-exploring), filtered logs, attempt and parallel limits, resume to keep the cache, or a fresh session with a summary when the context is too big.

Tasks live in `~/.config/coworking-agents/tasks/`. In private mode names, folders, results, diffs and notice texts stay hidden.

## Notices, releases and the office admin

The 🔔 bell collects agent requests, task updates, recommendations (*Apply*, *See why*, *Not now*), cost alerts and new versions, grouped so repeats don't pile up. It keeps working with the tab in the background and recovers what was already pending when you open the office. **Releases** shows the installed version, the newest on npm (or *unavailable*), when it checked, a clickable map of every release and the notes of the newer one, with the update command for how you installed it. The office admin appears behind the top-bar counter only when there's version news: he waves the sign until you've seen it, keeps holding it until you update, then celebrates.

## As an app (optional)

The office works in any browser. If you prefer an app:

- **Create the app** (Personalise, or `npx coworking-agents install-app`): a *Coworking Agents* app made on your computer — free, no store, no signing — in Applications (macOS), the Start Menu and Desktop (Windows) or the applications menu (Linux). Opening it starts the office if needed and shows it in an app window. `uninstall-app` removes it.
- **On the phone:** turn the phone on in ☰ → 📱 Phone (or start with `--phone`) and add it to the home screen (Safari → Share → Add to Home Screen; Chrome → Add to Home screen). Its address never changes: the computer's own name on the network (`yourmac.local`, so a new Wi-Fi address doesn't matter) and port 4778, with a kept code, so the icon added once keeps working after restarts and updates. *Change the phone code* cuts every phone off.
- **Install as an app** (Personalise, or Chrome/Edge's install icon): its own window, no tabs, an icon in the Dock or taskbar. Nothing is cached; it is the same live office.
- **`npx coworking-agents --app`** opens it in an app window of Chrome, Edge, Brave or Chromium without installing anything.
- **Start with the computer:** `npx coworking-agents autostart on` (or ☰ → Settings → *Open with the computer*) starts it hidden at login with the tray icon; `autostart off` undoes it. It uses each system's own login entry (macOS LaunchAgent, Windows Startup folder, Linux XDG autostart) with the program and its arguments, never a shell line.

## More panels

The ☰ menu groups everything in three columns: **See** (tasks, costs, notices, history, repositories, past conversations, timelapse, releases), **Do** (new session, message several, tell me when…, phone, TV mode, search, replay, photo, decorate) and **Settings** (system notices, sounds, focus, walking, radio, open with the computer, language, personalise).


- **📦 Repositories:** who is in each repo now, what is not committed, to push or behind, worktrees, open tasks, PRs and today's activity.
- **📣 Message several agents:** one request to the agents you pick, typed into terminal sessions that are waiting and continued in the background for VS Code and app conversations; busy ones are left out.
- **Office events and mood:** confetti for tests passing, a PR opened or a week under the cost goal; rain when tests or a task fail; the room turns grey-blue when many agents are stuck on you and warm when everything flows.
- **Files touched most** (Repositories): what agent sessions edited most this week.
- **🖥 Tray icon** (Personalise or `--menubar`): how many are working, who needs you (red), a small bar with the fullest token limit (`●2 ▰▰▱▱▱ 41%`), today's spend, the limits, who is working on what and tasks asking permission; clicking opens the office on that agent or task, and it notifies you when nobody has the office open (outside quiet hours). macOS uses JavaScript for Automation, Windows uses PowerShell and Windows Forms, Linux uses `zenity` (icon and tooltip) or `notify-send` (notices only) — all part of the system or one package away. It reads a private status file the office writes and goes away when the office closes.
- **💬 Conversation** (click an agent): the whole conversation as a chat, a search inside it, and a box to write to it once it finished its turn. Its helpers (subagents) are listed above the chat; pick one to read its own conversation. Only what you wrote and what it answered; off in private mode.
- **▦ Task board** (Tasks → Board): queued, running, waiting on you and done; drag a card to retry, conclude or cancel it.
- **When you spend** (Costs and limits): a weekday × hour map of output tokens over the last 28 days, and under each limit when it would run out at the pace of the last hour.
- **⏰ Tell me when…:** a notice when an agent finishes (also a button in its panel), when a limit passes a level you pick, or when any agent edits a file you name.
- **🗄 Past conversations:** every Claude Code and Codex conversation from the last 60 days, open or closed, found by name, folder or what was said, and read as a chat with its helpers. Read only.
- **🎞 Day timelapse:** a picture of the office every 5 minutes (no names), turned into a ~20 s GIF in your browser. The pictures stay in this browser for 3 days.
- **👥 Everyone in the office:** the count under the office name (`6 agents +2 🤖` while helpers work); click it for every agent with its state and the helpers working for it.
- **📺 TV mode** (or `?tv=1`): full screen, only the office and big counters; Esc leaves.
- **Waiting on you today** in the daily report: measured time the agents waited on your answers and tasks stood blocked on you.
- **Sounds and do not disturb** (Personalise): each sound on or off, and a daily quiet window that mutes sounds and system notifications.

## Phone panel (opt-in)

Turn the phone on in ☰ → 📱 Phone (it stays on and starts with the office every time), or start with `npx coworking-agents --phone`: a small app for your phone on the same Wi-Fi, in the office's pixel look, updated live as things change. Scan the QR code printed in the terminal or shown in ☰ → 📱 Phone, then add it to the home screen.

- **Now:** who needs you and every agent with what it is doing.
- **Tap an agent** to see it in full: what it asks or does right now, your last request, its last answer, what it did, the files it touched, its helpers, model, context and cost. The **Conversation** tab shows the whole conversation as a chat, with a search inside it (only what you wrote and what it answered, never tool output). When it finished its turn you can **write to it**; the text is typed into its terminal, like the office does (not into the Claude app or VS Code).
- **Tasks:** answer permission questions (*Allow* / *Deny*), reply, conclude, retry or cancel, **see the changes** (summary and coloured diff) and start a new task in a folder already in use.
- **Office:** a picture of the office drawn without names. **Usage:** today's and the month's spend and the limits.

In private mode the phone shows no texts.

It is a separate server that only answers on your LAN address, with its own token (kept so the home-screen icon keeps working; *Change the phone code* replaces it), an exact Host and Origin check, and only the phone's own routes: none of the office's files, launching or windows (a task's diff is the one thing it reads, and not in private mode). The office itself stays on `127.0.0.1`. The local network link is plain HTTP, so use it only on networks you trust. With the phone panel on, **👀 Visit** creates a one-hour, read-only link (its own token) that shows only a picture of the office drawn without names and how many are working; end it any time.

## AI apps in the cloud (opt-in)

Grok, ChatGPT and Claude on the phone or the web keep their conversations on their servers, so there is nothing on disk to read. Instead they can **tell** the office what they are doing:

```bash
npx coworking-agents remote          # needs ngrok (free plan keeps one fixed address) or cloudflared
```

It prints one connector link per app (`https://<tunnel>/<code>/grok`, `…/chatgpt`, `…/claude`). In Grok: grok.com/connectors → New Connector → Custom → paste the link (custom connectors may need a paid plan). Then add to the app's custom instructions: *"In every answer, call report_activity with status working at the start and done at the end."*

Each Grok Bot has its own tools, so the connector is added to every bot you want to see. One link serves them all: the bot sends its own name (`agent_name`) and gets its own desk (*Grok · chefe-staff*); a name after the app in the link (`…/grok-chefe`) fixes the desk instead. The app gets a desk (*Grok (app)*) with the topic and what it said it is doing; *needs you* when it waits on you. It shows **only what the AI chose to report**: a "working" with no news for 10 minutes shows as stopped, and the desk leaves after two quiet hours.

Security: the connector is reachable from the internet through the tunnel, so it can only **write** one thing (`report_activity`); nothing of the office can be read through it. Each link carries a code (`--new-code` replaces it), texts are cut short, and it answers 60 calls a minute per app. Options: `--domain your.ngrok.app` (a fixed ngrok domain), `--no-tunnel` (point your own tunnel at `127.0.0.1:4779`).

## MCP (read-only)

`claude mcp add coworking -- npx coworking-agents mcp` gives other agents `list_agents`, `get_agent_status`, `get_conflicts`, `get_daily_report` and `list_tasks`. Nothing through MCP changes anything.

## Walk around (Gather-style)


The floor is wide and roomy, with a park on the left and a café on the right. ☰ → Settings → **Gather mode** (on by default): your character walks and the camera follows; zoom with the small − + on the left edge (or the - and = keys, or a pinch) from *all* (the whole floor) to 4×, drag the floor or scroll to look around, and walking or ◎ brings the camera back to you. With Gather mode off you see the whole floor across the window, without a character. Walk up to an agent and a card opens over it with what it is doing or asking and what you asked last, with buttons to open it, answer or read the conversation. At the bottom of the floor there is a garden where agents whose turn ended take a stroll.
You're in the office too, with a **YOU** tag. **WASD** or the arrow keys walk (hold **Shift** to run), a click on the floor walks you there through the doors, and walls stop you. Near an agent, a prop or a door, **Enter** talks, opens or enters. Turn it off in the ☰ menu.

## The game room and the trophy room

![The game room](docs/game-room.png)

Under the team rooms there's a game room with four doors: arcades, foosball, a pool table, an aquarium, a water cooler and bean bags, where idle agents hang out. Its props open the reports: the **newspaper rack** (the weekly paper), the **vending machine** (the shop), the **easel** (customise), the **guestbook** (history) and the **cork board** (today's date, files edited today, the daily report).

A marble portal leads to the **trophy room**, its own screen: legends with wings and a flame in lit niches between marble columns, a stained-glass arch over the crown of **Legend of Legends**, every other trophy under its own glass dome or in the side cabinets, locked ones as silhouettes. Each tier has its own award (bronze cup, silver star cup, gold ruby cup, diamond crystal, winged legend). Click one for its card.

![The trophy room](docs/trophy-room.png)

## The elevator, the rooftop and the server room

Click the elevator (or press Enter next to it) to ride between floors, up to the **rooftop**, where agents whose turn ended relax on lounge chairs under the real sky with the city lights below, and down to the **server room**, where every open session is a rack whose LEDs blink with its real state and whose bar shows its output today. Click someone on the rooftop or a rack to open that session.

![The server room](docs/servers.png)


**More rooms on the floor:** under the game room are the **library**, the **lab** and the **waiting room**. An agent that keeps reading or browsing for a while gets up and walks to the library; one that keeps running commands goes to the lab; when it moves on to something else it walks back to its desk. Who waits on you stays at the desk, waving; walk into the waiting room to see them all (a number on its door says how many). Enter next to someone opens them. You can also walk inside the rooftop, the trophy room and the server room.
## Achievements, coins and the shop

- **86 achievements**, each with five tiers from bronze to legend, measured from your history (hours, actions, streaks, nights, Friday evenings, weeks and months with work, tokens, cache, models, cost), the live office (parallel sessions, subagents, giant contexts, commits and pushes, repos and branches, quick answers, clean desks) and what you do in the office (walking, talking, the radio, the shop, customising). A few are secret.
- **Legend of Legends** when every achievement is at legend.
- **Coins:** each tier pays 10 to 50 coins (the super achievement 1000). Spend them in the **shop** on decor that appears in the office: corridor plants, a rug, a COFFEE neon, floor lamps, a disco ball, a golden statue of the agent of the month, a piano, a fountain, a turtle terrarium, a bunny, a bigger aquarium, and clothes for your character. ☰ → **Decorate** lets you drag what you bought anywhere in the office (saved in your progress file).
- **Agent of the month:** a framed portrait on the wall of the conversation with the most active time this month; the top 5 are in the achievements tab.
- **The weekly paper**, *The Office Times*, tells your week in headlines, all from measured data.
- **Weekly missions:** three new challenges every week (hours, actions, days worked, commits, pushes, quick replies, pets, fast answers, long tasks), 100 coins each.
- **Your outfit:** caps, headphones, shades, a party hat, shirts and a crown from the shop; your character wears them (pick in Customise).
- **Bug Catcher:** click an arcade in the game room: catch falling bugs with your laptop, golden ones and combos score more, three misses end the game; the best score is kept.
- **Surprises:** now and then a cake, a pigeon at the window or a golden ticket shows up; click it for coins.
- **Share:** the paper tab makes a weekly card (hours, actions, trophies, a slice of the office) and a visitor photo of the office without names, branches or the office name. It also shows this week's AI scoreboard (hours, actions, tokens per AI).
- **Progress file:** achievements, coins, purchases, avatars and settings live in `~/.config/coworking-agents/progress.json` (mode `0600`). No account needed: the app runs on your machine, so the progress is yours.

## Make it yours

![Customise](docs/customise.png)

☰ → **Customise** shows a live preview of the office on top and has 13 options: the office name (on a plaque by the elevator and in the top bar), your own look, floor (wood, dark wood, carpet, concrete, tiles, checker, marble, grass), walls (10 colours), room carpets (5 palettes), desks (5), the window view (city, beach, mountains, forest, space), the sky (automatic, always day, sunset, always night), lighting (natural, warm, cool, neon), the mascot (cat, dog, robot, fox, penguin, bunny), plants (normal or jungle), the radio station and the accent colour. The die next to an agent's face in its panel gives that agent a new look.

## A living office

- **Life:** after a long task an agent goes for a coffee or celebrates with confetti; at lunch idle agents eat a sandwich; idle ones play ping-pong and foosball or chat at the water cooler; a request waiting 2+ minutes rings the desk phone; uncommitted files pile up as paper on the desk; the desk plant grows with the session's age; a week-old session gets a cake; a room where everyone works hangs a do-not-disturb sign; after 6pm idle rooms turn their lights off; a janitor mops at night; Friday evenings bring pizza; newcomers step out of the elevator next to a punch clock; long-idle agents think funny thoughts.
- **Sky, seasons and weather:** the sun crosses the windows, the moon shows tonight's real phase, city lights follow the hour, leaves and petals fall by season (hemisphere from your time zone). Real weather is opt-in: click a window and the browser fetches it from Open-Meteo (coordinates rounded to ~1 km); rain slides down the glass.
- **Chiptune radio** (off by default): the station follows the AI working the most, the beat follows the office mood; an **ON AIR** sign lights up while anyone works.
- **Holidays:** Christmas, New Year, Halloween, Festa Junina, Carnaval and the office's birthday decorate the room and put hats on everyone (`E` turns decor off).
- **Pets:** the mascot visits whoever has waited on you the longest and likes being petted; a dog joins at 8 achievements at gold, a parrot at 16.
- **Certificates** for the skills and MCP servers each session used hang on its partition.
- **Office photo:** ☰ → Office photo saves the scene as a PNG, and the last four hang as framed photos on the game room wall.
- **Weather indoors:** umbrellas by the elevator when it rains outside (real weather on), coats on the rack in winter. And something happens if you click the `</>` neon three times.
- **Languages:** English and Brazilian Portuguese.

<p align="center"><img src="docs/mobile.png" alt="The office on a phone" width="300"></p>

## Shortcuts

| Key | Does |
|---|---|
| `1`–`9` | open the n-th agent |
| `N` | next agent that needs you (opens its talk modal) |
| `/` | quick search by name, title, repository or state |
| `Q` / `R` / `T` / `G` / `C` | queue / usage report / daily report (today) / history / achievements |
| WASD or arrows, Shift, Enter | walk, run, interact with what's near you |
| `F` | focus mode (25 min, again 50, again off) |
| `H` | replay the last hour |
| `L` | ceiling lights on/off |
| `E` | holiday decor on/off |
| `B` | building view (when there are floors) |

## Platforms

| | macOS | Linux | Windows |
|---|---|---|---|
| See sessions (Claude Code, Codex, other CLIs) | ✓ | ✓ | ✓ |
| Go to terminal | exact tab (Terminal, iTerm2) | window (needs `xdotool` or `wmctrl`) | window |
| Reply / answer / compact from the office | ✓ | tmux, else copy and go | tmux, else copy and go |
| Tasks in the background | ✓ | ✓ | ✓ (needs the CLIs on PATH) |

Linux and Windows support is written against their process tools but has not been tested on real machines yet; reports welcome. See the [roadmap](https://github.com/ChaconLucas/coworking-agents/blob/main/ROADMAP.md) for what's waiting on testing and what's next.

## Privacy and security

- **Read-only.** No hooks, nothing installed into the AIs, no configuration changed.
- **No tokens spent.** It never calls a model. The only network calls are the update check (asks npm for the latest version number, nothing else is sent; `--no-update-check` turns it off) and, only if you turn on real weather, the forecast your browser fetches from Open-Meteo.
- **Local only.** The server binds to `127.0.0.1`.
- **Host allowlist.** Requests whose `Host` header isn't `127.0.0.1`, `localhost` or `[::1]` are rejected, which blocks DNS-rebinding attacks.
- **Access token.** Every request needs the per-run token cookie (see [Access token](#access-token)). The "Go to terminal" endpoint additionally requires a custom header and a local origin.
- **Strict CSP.** `default-src 'self'`, no frames, no external scripts or fonts; the only outside connection allowed is Open-Meteo for the opt-in weather.
- **Never reads credentials.** Not Claude Code's `*.key` files, not Codex's `auth.json`. From `~/.claude.json` it reads only `skillUsage`, `pluginUsage` and `mcpServers`.
- **Secrets are masked.** Tokens, passwords, API keys and `Bearer` values inside commands are replaced with `•••` before display.
- **`--private` mode** for screen sharing hides agent names, branches, repo names (replaced by aliases like `repo A`), session titles, paths, file names, questions, skills, MCP names and the host name.

## Claude rate limits and context window

Claude Code only hands these numbers to your **status line** script, so the office reads a copy that the script saves. Add this to your status line (Python; `d` is the JSON Claude Code sends on stdin):

```python
import os, json, time
base = os.path.expanduser('~/.config/coworking-agents'); os.makedirs(base, exist_ok=True)
rl = d.get('rate_limits') or {}
if rl:
    json.dump({'at': int(time.time() * 1000), 'five_hour': rl.get('five_hour'), 'seven_day': rl.get('seven_day')}, open(base + '/claude-limits.json', 'w'))
size = (d.get('context_window') or {}).get('context_window_size')
if size and d.get('session_id'):
    p = base + '/claude-context.json'
    try: m = json.load(open(p))
    except Exception: m = {}
    m[d['session_id']] = size; json.dump(dict(list(m.items())[-200:]), open(p, 'w'))
```

Without it, the context percentage shows only once it is measurable (a reply past 200k tokens proves a 1M window); until then the panel shows the token count and "window size unknown", and no compact button appears.

## Limitations

- **Codex has no live-session registry.** "Open" means a Codex process is running and the conversation was touched in the last 3 hours, so a closed Codex chat can linger for a while.
- **Waiting vs. running** is told apart by inspecting processes (`ps`): for Claude Code's Bash it checks whether the command's shell was spawned. When the disk can't tell, the panel says so instead of guessing.
- **"Go to terminal" is macOS only.**


### Other AIs

Besides the full readers for Claude Code and Codex, these CLIs are **detected by their running process** when open in a terminal: Gemini CLI, OpenCode, Aider, Cursor Agent, Amp, Goose, Qwen Code, Crush, Droid, Kimi CLI and Grok CLI. They get their own colour and sit in the room of their working directory; their state is coarse (CPU in use = working, otherwise idle) and "Go to terminal" works for them too.

Any other tool can be added in `~/.config/coworking-agents/agents.json`:

```json
[{ "id": "mytool", "label": "My Tool", "color": "#ff8800", "match": "(^|/)mytool(\\s|$)" }]
```

`match` is a regular expression tested against the process command line.

## Adding a new AI source

Each AI is one file in `src/sources/` that exports:

```js
module.exports = {
  id: 'my-ai', label: 'My AI',
  // live sessions: { agent, id, name, pid, kind, version, status: 'busy'|'idle', since, startedAt, cwd, st, subagents }
  sessions(now) { return []; },
  // conversations touched since `since` (midnight), for the daily report: { agent, id, st, title? }
  today(since) { return []; },
  // what the cork board shows
  credentials() { return { topSkills: [], skills: [], mcps: [], plugins: [] }; },
};
```

`st` comes from `incremental()` in `src/util.js`: you write only an `absorb(state, line)` that understands your AI's transcript format and call `track()` for each tool call (and `event()` for turn starts and ends). Then register the file in `SOURCES` in `src/collect.js`, give it a color in `AGENT` in `public/js/palette.js`, and add a case to `test/run.js`.

## Development

```bash
npm test             # builds fake ~/.claude and ~/.codex folders and checks the collector and the server
npm run demo         # the fake office with every state
npm run screenshots  # regenerates docs/*.png from demo mode (needs agent-browser on PATH)
npm run video        # re-records docs/demo.webp and docs/tour.webp (needs agent-browser and img2webp)
node bin/coworking-agents.js --json   # one snapshot of the state, as JSON
```

The server also exposes `/api/state` (the snapshot, including a per-session timeline and recently edited files) and `/api/report` (today's sessions, active time, tool calls, files and output tokens).

## License

MIT, see [LICENSE](LICENSE). The Silkscreen font is under the SIL Open Font License (`public/fonts/OFL.txt`).
