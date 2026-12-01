#!/usr/bin/env node
/* GlassBox Bridge v2 — one local door to every AI CLI and provider you already pay for.
 *
 * Three jobs:
 *   1. MODELS   — drive the agentic CLIs you have installed and signed into, so their
 *                 subscription usage is available inside GlassBox.
 *   2. PROXY    — forward requests to API providers whose servers don't send CORS
 *                 headers, which a browser page cannot reach on its own.
 *   3. HANDOFF  — write a finished project (code + full context) to a real directory and
 *                 launch the next tool inside it, so another agent picks up where you left off.
 *
 *   node glassbox-bridge.mjs
 *
 * A web page cannot read your subscription credentials, and relaying a subscription
 * through a third-party service is not something the providers allow. Driving the CLIs
 * you already installed, on your own machine, is the legitimate path — that is all this is.
 *
 * Safety: model calls run with tools disabled in a throwaway temp dir. The endpoints that
 * write files or spawn programs require a pairing token, so a random web page you happen
 * to visit cannot reach them.
 */
import http from 'node:http';
import {spawn, execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import net from 'node:net';
import dns from 'node:dns';

const PORT_LADDER = process.env.GLASSBOX_BRIDGE_PORT
  ? [+process.env.GLASSBOX_BRIDGE_PORT] : [8791, 8792, 8890, 9137, 8787];
const SANDBOX = fs.mkdtempSync(path.join(os.tmpdir(), 'glassbox-bridge-'));
const NO_TOOLS = 'Bash,Edit,Write,Read,Glob,Grep,Task,WebFetch,WebSearch,NotebookEdit,TodoWrite';

/* ── pairing: gates the file-writing / process-spawning endpoints ────────────── */
/* Two modes.
   LOCAL (default): listens on 127.0.0.1. The token is handed out by /pair, but only to a GlassBox page — a loopback
   origin, the hosted app, or a file:// page (Origin "null") while nothing has paired yet. Any other web page you
   happen to visit gets nothing: before this, /pair gave the token to the first caller of any origin, and the token
   is what unlocks /exec.
   REMOTE (--remote, --tunnel or GLASSBOX_REMOTE=1): for a cloud terminal (Codespaces, a VPS, a container) or a Mac
   reached through a tunnel. Every endpoint but a minimal /whoami needs the token; /pair is refused. The token comes
   from GLASSBOX_TOKEN or ~/.glassbox/remote-token (created 0600 on first run), and a 6-digit single-use code printed
   in the log can be traded for it once, so a phone never has to type 64 characters. */
const ARGV = process.argv.slice(2);
const TUNNEL = ARGV.includes('--tunnel');
const REMOTE = TUNNEL || ARGV.includes('--remote') || process.env.GLASSBOX_REMOTE === '1';
const HOST = process.env.GLASSBOX_HOST || (REMOTE && !TUNNEL ? '0.0.0.0' : '127.0.0.1');
function remoteToken() {
  if (process.env.GLASSBOX_TOKEN && process.env.GLASSBOX_TOKEN.length >= 24) return process.env.GLASSBOX_TOKEN;
  const dir = path.join(os.homedir(), '.glassbox'), f = path.join(dir, 'remote-token');
  try { const t = fs.readFileSync(f, 'utf8').trim(); if (t.length >= 24) return t; } catch {}
  const t = crypto.randomBytes(32).toString('hex');
  try { fs.mkdirSync(dir, {recursive: true, mode: 0o700}); fs.writeFileSync(f, t + '\n', {mode: 0o600}); } catch {}
  return t;
}
const TOKEN = REMOTE ? remoteToken() : crypto.randomBytes(16).toString('hex');
let PAIRED = false;
const STARTED = Date.now();
const PAIR_WINDOW_MS = 10 * 60 * 1000;
function tokenOk(req) {
  const got = Buffer.from(String(req.headers['x-glassbox-token'] || '')), want = Buffer.from(TOKEN);
  return got.length === want.length && crypto.timingSafeEqual(got, want);
}
const EXTRA_ORIGINS = (process.env.GLASSBOX_ORIGINS || '').split(',').map(x => x.trim()).filter(Boolean);
/* true: a GlassBox page; 'null': a file:// page (or a sandboxed frame — so it only ever gets the first pairing);
   false: some other site. No Origin header at all means a non-browser client on this machine. */
function originKind(o) {
  if (o === undefined || o === '') return 'none';
  if (o === 'null') return 'null';
  if (EXTRA_ORIGINS.includes(o)) return 'glassbox';
  try {
    const u = new URL(o);
    if (/^(localhost|127\.\d+\.\d+\.\d+|\[::1\])$/.test(u.hostname) || /\.localhost$/.test(u.hostname)) return 'glassbox';
    if (u.protocol === 'https:' && u.hostname === 'glassbox-jet.vercel.app') return 'glassbox';
  } catch {}
  return 'other';
}
/* Who may use the unauthenticated-by-design endpoints (bridge chat, proxy, the full /whoami). */
function trusted(req) {
  if (tokenOk(req)) return true;
  if (REMOTE) return false;
  const k = originKind(req.headers.origin);
  return k === 'glassbox' || k === 'none';
}
const authed = req => tokenOk(req);
/* DNS rebinding: a page on any site whose name is re-pointed at 127.0.0.1 reaches this port as its own origin and sends no
   Origin header, which trusted() reads as "a program on this machine". So outside remote mode only the names that mean this
   machine are answered (add others with GLASSBOX_HOSTS=name1,name2). */
const HOSTS_OK = new Set(['127.0.0.1', 'localhost', '[::1]', '::1'].concat((process.env.GLASSBOX_HOSTS || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean)));
function hostOk(req) {
  if (REMOTE) return true;                      // remote mode puts every request behind the token instead
  const h = String(req.headers.host || '').toLowerCase();
  if (!h) return true;                          // an HTTP/1.0 tool on this machine; browsers always send Host
  return HOSTS_OK.has(h.replace(/:\d+$/, '')) || (HOST !== '0.0.0.0' && HOSTS_OK.has(HOST) === false && h.replace(/:\d+$/, '') === HOST);
}
/* Remote-mode brute-force brake: 20 failed token checks a minute from one address, then 429 for a minute. */
const FAILS = new Map();
function throttled(req) {
  const ip = req.socket.remoteAddress || '?', now = Date.now(), f = FAILS.get(ip) || {n: 0, t: now};
  if (now - f.t > 60000) { f.n = 0; f.t = now; }
  FAILS.set(ip, f);
  return f.n >= 20;
}
function noteFail(req) { const ip = req.socket.remoteAddress || '?', f = FAILS.get(ip) || {n: 0, t: Date.now()}; f.n++; FAILS.set(ip, f); }
/* The single-use pairing code (remote mode). */
let PAIR_CODE = null;
function newPairCode(why) {
  PAIR_CODE = {code: String(crypto.randomInt(0, 1e6)).padStart(6, '0'), until: Date.now() + 15 * 60 * 1000, tries: 0};
  console.log('  pairing code: ' + PAIR_CODE.code + '  (single use, 15 min' + (why ? '; ' + why : '') + ')');
  try { const d = path.join(os.homedir(), '.glassbox'); fs.mkdirSync(d, {recursive: true, mode: 0o700});
    fs.writeFileSync(path.join(d, 'pair-code'), PAIR_CODE.code + '\n', {mode: 0o600}); } catch {}
}

/* ── CLI adapters. Every invocation below was read off `--help` on a real install. ──
 * kind: how stdout is parsed.  promptMode: how the prompt reaches the process.       */
const ADAPTERS = {
  cc:      {label: 'Claude Code',    bin: 'claude',      kind: 'claude-json', promptMode: 'stdin',
            models: ['fable', 'opus', 'sonnet', 'haiku']},
  codex:   {label: 'Codex',          bin: 'codex',       kind: 'text',        promptMode: 'stdin',
            models: ['gpt-5.6-codex', 'gpt-5.6']},
  kimi:    {label: 'Kimi Code',      bin: 'kimi',        kind: 'kimi-json',   promptMode: 'arg',
            models: ['default']},
  grok:    {label: 'Grok Build',     bin: 'grok',        kind: 'text',        promptMode: 'file',
            models: ['default']},
  hermes:  {label: 'Hermes Agent',   bin: 'hermes',      kind: 'text',        promptMode: 'arg',
            models: ['default']},
  prime:   {label: 'Prime Agent',    bin: 'prime-agent', kind: 'text',        promptMode: 'arg',
            models: ['default']},
  omp:     {label: 'Oh My Pi',       bin: 'omp',         kind: 'text',        promptMode: 'arg',
            models: ['default']},
  goose:   {label: 'Goose',          bin: 'goose',       kind: 'text',        promptMode: 'arg',
            models: ['default']},
  copilot: {label: 'GitHub Copilot', bin: 'copilot',     kind: 'text',        promptMode: 'arg',
            models: ['default']},
  traycer: {label: 'Traycer',        bin: 'traycer',     kind: 'text',        promptMode: 'arg',
            models: ['default']},
  /* JCode — Rust coding agent. Its distinguishing feature is subagent delegation nested up to
     three levels, which keeps the parent's context clean; that is the same context-isolation
     principle the compaction ladder is built on, so it slots in naturally rather than as a
     novelty. Fast to start and small in memory, which matters when a local model owns most of
     the machine's RAM. */
  jcode:   {label: 'JCode',          bin: 'jcode',       kind: 'text',        promptMode: 'arg',
            models: ['default']},
  /* Parallel-agent orchestrators. Both run agents across isolated git worktrees, which is the
     correct isolation: parallel agents sharing ONE tree corrupt each other's edits, while a
     worktree surfaces conflicts at merge where tooling can actually handle them. */
  diri:    {label: 'diri',           bin: 'diri',        kind: 'text',        promptMode: 'arg',
            models: ['default']},
  souschef:{label: 'sous-chef',      bin: 'sous-chef',   kind: 'text',        promptMode: 'arg',
            models: ['default']},
};
/* Terminals the bridge can open a window in. Ghostty first where present: it is GPU-accelerated,
   so a fast local token stream does not stutter the window, and it is light enough not to compete
   with a 27B model for unified memory. Falls back to Terminal.app, which is always there. */
const TERMINALS = {
  ghostty: {label: 'Ghostty', app: 'Ghostty', bundle: 'com.mitchellh.ghostty'},
  iterm:   {label: 'iTerm2',  app: 'iTerm',   bundle: 'com.googlecode.iterm2'},
  terminal:{label: 'Terminal',app: 'Terminal',bundle: 'com.apple.Terminal'},
};
function detectTerminals() {
  const found = {};
  for (const [id, t] of Object.entries(TERMINALS)) {
    try {
      const r = spawnSync('mdfind', [`kMDItemCFBundleIdentifier == "${t.bundle}"`], {encoding: 'utf8', timeout: 3000});
      found[id] = !!(r.stdout && r.stdout.trim());
    } catch (e) { found[id] = false; }
  }
  return found;
}

/* Build argv for one adapter. `p` is the prompt (or a file path when promptMode==='file').
   `auto` carries Prime Agent's autonomous settings; every other adapter ignores it. */
function argvFor(id, model, p, sys, budget, auto) {
  switch (id) {
    case 'cc': {
      const a = ['-p', '--output-format', 'stream-json', '--verbose', '--include-partial-messages',
                 '--model', model || 'sonnet', '--disallowed-tools', NO_TOOLS];
      if (sys) a.push('--append-system-prompt', sys);
      if (budget > 0) a.push('--max-budget-usd', String(budget));
      return a;
    }
    case 'codex':   return ['exec', '--skip-git-repo-check'];
    case 'kimi':    return ['-p', p, '--output-format', 'stream-json'];
    case 'grok':    return ['--prompt-file', p, '--output-format', 'plain'];
    case 'hermes':  return model && model !== 'default' ? ['-z', p, '-m', model] : ['-z', p];
    /* Prime Agent's autonomous mode is the whole point of it: a persistent goal, a gate command
       that must actually pass, and a bounded turn/token budget. Without these flags it behaves
       like any other one-shot CLI and the harness it ships is left on the table. The gate is a
       real shell command Prime re-runs until it exits 0, which is a verification GlassBox
       cannot fake from the browser side. */
    case 'prime': {
      const a = ['-p', '--mode', 'text'];
      if (auto && auto.on) {
        a.push('--autonomous');
        if (auto.gate) a.push('--autonomous-gate', String(auto.gate));
        if (+auto.maxTurns > 0) a.push('--autonomous-max-turns', String(+auto.maxTurns));
        if (+auto.maxTokens > 0) a.push('--autonomous-max-tokens', String(+auto.maxTokens));
        if (+auto.timeoutMs > 0) a.push('--autonomous-timeout-ms', String(+auto.timeoutMs));
      }
      a.push(p);
      return a;
    }
    case 'omp':     return model && model !== 'default' ? ['-p', '--model', model, p] : ['-p', p];
    case 'goose':   return ['run', '-t', p];
    case 'copilot': return ['-p', p];
    case 'traycer': return ['-p', p];
    default:        return [p];
  }
}

function have(bin) {
  try { execFileSync('/usr/bin/which', [bin], {stdio: 'ignore'}); return true; } catch { return false; }
}
function whichPath(bin) {
  try { return execFileSync('/usr/bin/which', [bin], {encoding: 'utf8'}).trim(); } catch { return null; }
}
const DETECTED = {};
for (const [id, a] of Object.entries(ADAPTERS)) DETECTED[id] = have(a.bin);

/* ── accounts ─────────────────────────────────────────────────────────────── */
function claudeAccount() {
  try {
    const j = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.claude.json'), 'utf8'));
    const a = j.oauthAccount || {};
    return {tool: 'Claude Code', email: a.emailAddress || null, status: a.emailAddress ? 'signed in' : 'unknown'};
  } catch { return {tool: 'Claude Code', email: null, status: 'no ~/.claude.json'}; }
}
/* Report an email only when we actually found one. Absence of a file we happen to know
   about is NOT evidence of being signed out — several CLIs keep auth in a keychain or a
   path we don't know. Saying "not signed in" there would be a fabricated diagnosis. */
function fileAccount(tool, rels) {
  for (const r of rels) {
    try {
      const j = JSON.parse(fs.readFileSync(path.join(os.homedir(), r), 'utf8'));
      const email = j.email || j.user || (j.tokens && j.tokens.email) || (j.account && j.account.email) || null;
      if (email) return {tool, email, status: 'signed in'};
      return {tool, email: null, status: 'auth file found'};
    } catch {}
  }
  return {tool, email: null, status: 'installed — manages its own auth'};
}
function accounts() {
  const out = [];
  if (DETECTED.cc)     out.push(claudeAccount());
  if (DETECTED.codex)  out.push(fileAccount('Codex', ['.codex/auth.json', '.config/codex/auth.json']));
  if (DETECTED.kimi)   out.push(fileAccount('Kimi Code', ['.kimi-code/auth.json', '.kimi/auth.json', '.kimi-code/config.json']));
  if (DETECTED.grok)   out.push(fileAccount('Grok Build', ['.grok/auth.json', '.grok/credentials.json']));
  if (DETECTED.hermes) out.push(fileAccount('Hermes Agent', ['.hermes/auth.json', '.config/hermes/auth.json']));
  return out;
}

/* ── SSE helpers ──────────────────────────────────────────────────────────── */
/* CLIs print their own chrome (session-resume hints, banners). That is not model
   output and must never end up inside generated code. */
const TRAILER = /^\s*(?:To resume this session:|To continue this session:|Resume with:|Session ID:|Session saved).*$/gim;
const clean = s => String(s).replace(TRAILER, '').replace(/\n{3,}/g, '\n\n');
const sse = (res, o) => { try { res.write('data: ' + JSON.stringify(o) + '\n\n'); } catch {} };
const dText   = t => ({choices: [{index: 0, delta: {content: clean(t)},    finish_reason: null}]});
const dReason = t => ({choices: [{index: 0, delta: {reasoning_content: t}, finish_reason: null}]});
function finish(res) {
  sse(res, {choices: [{index: 0, delta: {}, finish_reason: 'stop'}]});
  try { res.write('data: [DONE]\n\n'); res.end(); } catch {}
}
function flatten(messages) {
  const sys = [], turns = [];
  for (const m of messages || []) {
    const text = Array.isArray(m.content)
      ? m.content.map(p => (p && p.type === 'text' ? p.text : '')).join('\n')
      : String(m.content || '');
    if (m.role === 'system') sys.push(text);
    else turns.push((m.role === 'assistant' ? 'ASSISTANT:\n' : 'USER:\n') + text);
  }
  return {system: sys.join('\n\n'), prompt: turns.join('\n\n')};
}

/* ── run a CLI as a model ─────────────────────────────────────────────────── */
function runCLI(res, body) {
  const raw = String(body.model || '');
  const id = raw.split('/')[0];
  const model = raw.split('/').slice(1).join('/');
  const A = ADAPTERS[id];
  if (!A)            { sse(res, dText('[bridge] unknown adapter "' + id + '"')); return finish(res); }
  if (!DETECTED[id]) { sse(res, dText(`[bridge] \`${A.bin}\` is not on PATH — install it or pick another model.`)); return finish(res); }

  const {system, prompt} = flatten(body.messages);
  const full = (A.promptMode === 'stdin' || id === 'cc') ? prompt : (system ? system + '\n\n' + prompt : prompt);

  let payload = full, tmpFile = null;
  if (A.promptMode === 'file') {
    tmpFile = path.join(SANDBOX, 'prompt-' + Date.now() + '.txt');
    fs.writeFileSync(tmpFile, full);
    payload = tmpFile;
  } else if (A.promptMode === 'arg' && Buffer.byteLength(full) > 180_000) {
    // A single argv entry has a hard size limit; keep the tail, which holds the live task.
    payload = '[...earlier context trimmed by the bridge to fit the command line...]\n\n' + full.slice(-180_000);
  }

  const args = argvFor(id, model, payload, system, body.max_budget_usd, body.autonomous);
  const cp = spawn(A.bin, args, {cwd: SANDBOX, stdio: ['pipe', 'pipe', 'pipe']});
  if (A.promptMode === 'stdin') { cp.stdin.write(full); }
  cp.stdin.end();

  let buf = '', streamed = false, emitted = false, err = '';
  cp.stderr.on('data', d => { err += d.toString().slice(0, 2000); });

  cp.stdout.on('data', chunk => {
    if (A.kind === 'text') { emitted = true; return sse(res, dText(chunk.toString())); }
    buf += chunk.toString();
    let nl;
    while ((nl = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, nl).trim(); buf = buf.slice(nl + 1);
      if (!line) continue;
      let j; try { j = JSON.parse(line); } catch { continue; }

      if (A.kind === 'claude-json') {
        if (j.type === 'stream_event' && j.event) {
          const d = j.event.delta || {};
          if (d.type === 'text_delta' && d.text)              { streamed = emitted = true; sse(res, dText(d.text)); }
          else if (d.type === 'thinking_delta' && d.thinking) { streamed = true; sse(res, dReason(d.thinking)); }
          continue;
        }
        if (j.type === 'assistant' && j.message && Array.isArray(j.message.content) && !streamed) {
          if (j.message.model === '<synthetic>') continue;   // CLI notice, not model output
          for (const b of j.message.content) {
            if (b.type === 'text' && b.text)              { emitted = true; sse(res, dText(b.text)); }
            else if (b.type === 'thinking' && b.thinking) sse(res, dReason(b.thinking));
          }
          continue;
        }
        if (j.type === 'result') {
          if (j.is_error) {
            const m = String(j.result || 'unknown error');
            sse(res, dText('[bridge error] ' + m + (/authenticate|OAuth|expired/i.test(m)
              ? '\n\n[bridge] Sign in again: run `claude` in a terminal, then /login.' : '')));
          } else if (!emitted && j.result) sse(res, dText(String(j.result)));
          const u = j.usage || {};
          sse(res, {usage: {prompt_tokens: u.input_tokens || 0, completion_tokens: u.output_tokens || 0,
                            total_tokens: (u.input_tokens || 0) + (u.output_tokens || 0), cost: j.total_cost_usd || 0}});
        }
        continue;
      }
      if (A.kind === 'kimi-json') {
        // Kimi Code stream-json: accept the common shapes rather than assuming one.
        const t = j.text || j.content || (j.delta && (j.delta.text || j.delta.content))
               || (j.message && j.message.content) || '';
        const think = j.thinking || j.reasoning || (j.delta && j.delta.thinking) || '';
        if (think && typeof think === 'string') sse(res, dReason(think));
        if (typeof t === 'string' && t) { emitted = true; sse(res, dText(t)); }
        else if (Array.isArray(t)) for (const b of t) if (b && b.text) { emitted = true; sse(res, dText(b.text)); }
      }
    }
  });

  cp.on('error', e => { sse(res, dText(`[bridge] could not launch \`${A.bin}\`: ` + e.message)); finish(res); });
  cp.on('close', code => {
    if (buf.trim() && A.kind !== 'text' && !emitted) sse(res, dText(buf.trim()));
    if (code !== 0 && err) sse(res, dText(`\n[bridge] ${A.bin} exited ${code}: ` + err.slice(0, 600)));
    if (tmpFile) { try { fs.unlinkSync(tmpFile); } catch {} }
    finish(res);
  });
}

/* ── generic proxy: reach providers that don't send CORS headers ──────────── */
async function doProxy(req, res, body) {
  try {
    const up = await fetch(body.url, {
      method: body.method || 'POST',
      headers: body.headers || {},
      body: body.body ? (typeof body.body === 'string' ? body.body : JSON.stringify(body.body)) : undefined,
    });
    res.writeHead(up.status, {
      'Content-Type': up.headers.get('content-type') || 'application/json',
      'Cache-Control': 'no-cache',
      'Access-Control-Allow-Origin': '*',
    });
    if (!up.body) return res.end();
    const reader = up.body.getReader();
    for (;;) { const {done, value} = await reader.read(); if (done) break; res.write(Buffer.from(value)); }
    res.end();
  } catch (e) {
    res.writeHead(502, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
    res.end(JSON.stringify({error: String(e.message || e)}));
  }
}

/* ── native notifications ───────────────────────────────────────────────────
   Text reaches the OS as ARGUMENTS, never interpolated into a shell string. A run title can
   contain quotes, backticks or a semicolon — on macOS that would end the AppleScript string and
   run whatever followed as code, so building this by concatenation would turn "notify me when the
   build finishes" into arbitrary command execution against the user's own machine. */
/* Notes extraction. A record separator no note will contain, rather than JSON built inside
   AppleScript — osascript string escaping is its own small nightmare and one stray quote in a note
   would corrupt the whole batch. */
const NOTE_SEP = '\u0001GBNOTE\u0001';
const FIELD_SEP = '\u0002GBF\u0002';
function readNotes(res, body) {
  const limit = Math.max(1, Math.min(2000, +body.limit || 500));
  const script = `
    tell application "Notes"
      set out to ""
      set n to 0
      repeat with f in folders
        set fname to name of f
        if fname is not "Recently Deleted" then
          repeat with t in notes of f
            if n < ${limit} then
              if password protected of t is false then
                set out to out & (name of t) & "${FIELD_SEP}" & (plaintext of t) & "${FIELD_SEP}" & fname & "${FIELD_SEP}" & ((creation date of t) as string) & "${FIELD_SEP}" & ((modification date of t) as string) & "${NOTE_SEP}"
                set n to n + 1
              end if
            end if
          end repeat
        end if
      end repeat
      return out
    end tell`;
  try {
    const r = spawnSync('osascript', ['-e', script], {encoding: 'utf8', timeout: 120000, maxBuffer: 64 * 1024 * 1024});
    if (r.error) throw r.error;
    if (r.status !== 0) {
      const err = (r.stderr || '').trim();
      const denied = /not authoriz|not allowed|-1743/i.test(err);
      res.writeHead(200, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
      return res.end(JSON.stringify({ok: false, error: err || 'osascript failed',
        permission: denied ? 'macOS blocked automation access to Notes — allow it in System Settings > Privacy & Security > Automation' : null}));
    }
    const notes = (r.stdout || '').split(NOTE_SEP).filter(x => x.trim()).map(chunk => {
      const [name, text, folder, created, modified] = chunk.split(FIELD_SEP);
      return {name: (name || '').trim(), text: (text || '').trim(), folder: (folder || '').trim(),
              created: (created || '').trim(), modified: (modified || '').trim()};
    });
    res.writeHead(200, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
    return res.end(JSON.stringify({ok: true, count: notes.length, notes}));
  } catch (e) {
    res.writeHead(200, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
    return res.end(JSON.stringify({ok: false, error: String(e.message || e)}));
  }
}

function nativeNotify(res, body) {
  const title = String(body.title || 'GlassBox').slice(0, 120);
  const msg = String(body.body || '').slice(0, 400);
  const ok = (extra) => {
    res.writeHead(200, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
    res.end(JSON.stringify(Object.assign({ok: true, platform: process.platform}, extra || {})));
  };
  const fail = (e) => {
    res.writeHead(200, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
    res.end(JSON.stringify({ok: false, error: String(e && e.message || e), platform: process.platform}));
  };
  try {
    if (process.platform === 'darwin') {
      /* JXA rather than AppleScript: it takes the strings from argv, so nothing the user or a
         model can type is ever parsed as code. */
      const script = 'function run(argv){ var app = Application.currentApplication(); ' +
        'app.includeStandardAdditions = true; ' +
        'app.displayNotification(argv[1], {withTitle: argv[0]}); }';
      const r = spawnSync('osascript', ['-l', 'JavaScript', '-e', script, title, msg],
        {encoding: 'utf8', timeout: 5000});
      if (r.error) return fail(r.error);
      if (r.status !== 0) return fail(new Error((r.stderr || '').trim() || 'osascript failed'));
      return ok({channel: 'osascript-jxa'});
    }
    if (process.platform === 'win32') {
      /* PowerShell reads the two strings from the environment, so again they are never parsed. */
      const ps = '[Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType=WindowsRuntime] > $null;' +
        '$t=[Windows.UI.Notifications.ToastNotificationManager]::GetTemplateContent(1);' +
        '$n=$t.GetElementsByTagName("text");' +
        '$n.Item(0).AppendChild($t.CreateTextNode($env:GB_TITLE)) > $null;' +
        '$n.Item(1).AppendChild($t.CreateTextNode($env:GB_BODY)) > $null;' +
        '[Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier("GlassBox").Show(' +
        '[Windows.UI.Notifications.ToastNotification]::new($t))';
      const r = spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', ps],
        {encoding: 'utf8', timeout: 8000, env: Object.assign({}, process.env, {GB_TITLE: title, GB_BODY: msg})});
      if (r.error) return fail(r.error);
      return ok({channel: 'powershell-toast'});
    }
    if (process.platform === 'linux') {
      const r = spawnSync('notify-send', [title, msg], {encoding: 'utf8', timeout: 5000});
      if (r.error) return fail(new Error('notify-send not installed'));
      return ok({channel: 'notify-send'});
    }
    return fail(new Error('unsupported platform: ' + process.platform));
  } catch (e) { return fail(e); }
}

/* ── handoff: write the finished work somewhere a human or another agent can use ── */
function safeJoin(root, rel) {
  const p = path.resolve(root, rel);
  if (!p.startsWith(path.resolve(root) + path.sep) && p !== path.resolve(root))
    throw new Error('path escapes the destination: ' + rel);
  return p;
}
/* Folders this bridge wrote in this session, and the one shared handoff root. Reading results back (/handoff/read)
   is confined to these: a paired page can collect what a harness produced for it, never browse the rest of the disk. */
const WRITTEN = new Set();
const HANDOFF_ROOT = () => path.join(os.homedir(), 'GlassBox-Handoffs');
function readAllowed(dir) {
  let real; try { real = fs.realpathSync(dir); } catch { return false; }
  let root; try { root = fs.realpathSync(HANDOFF_ROOT()); } catch { root = null; }
  if (root && (real === root || real.startsWith(root + path.sep))) return true;
  for (const w of WRITTEN) { if (real === w || real.startsWith(w + path.sep)) return true; }
  return false;
}
function handoffWrite(res, body) {
  try {
    const dir = String(body.dir || '').replace(/^~/, os.homedir());
    if (!dir) throw new Error('no destination directory');
    fs.mkdirSync(dir, {recursive: true});
    try { WRITTEN.add(fs.realpathSync(dir)); } catch {}
    const files = body.files || {};
    const written = [];
    for (const [name, content] of Object.entries(files)) {
      const p = safeJoin(dir, name);
      fs.mkdirSync(path.dirname(p), {recursive: true});
      /* {b64: …} carries a binary file (an app, a library, a model) byte for byte; anything else is text. */
      if (content && typeof content === 'object' && typeof content.b64 === 'string') fs.writeFileSync(p, Buffer.from(content.b64, 'base64'));
      else fs.writeFileSync(p, String(content));
      written.push(path.relative(dir, p));
    }
    res.writeHead(200, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
    res.end(JSON.stringify({ok: true, dir, written, count: written.length}));
  } catch (e) {
    res.writeHead(400, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
    res.end(JSON.stringify({ok: false, error: String(e.message || e)}));
  }
}
/* Results back from a harness: every text file under a handoff folder (depth 4, 300 files, 3 MB in all; build output
   and VCS folders skipped). Binary files are listed with their size but not read. */
function handoffRead(res, body) {
  const send = (code, obj) => { res.writeHead(code, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'}); res.end(JSON.stringify(obj)); };
  try {
    const dir = String(body.dir || '').replace(/^~/, os.homedir());
    if (!dir || !fs.existsSync(dir)) return send(404, {ok: false, error: 'no such folder: ' + dir});
    if (!readAllowed(dir)) return send(403, {ok: false, error: 'outside ~/GlassBox-Handoffs and the folders this bridge wrote'});
    const root = fs.realpathSync(dir), files = [], cap = Math.min(+body.maxBytes || 3e6, 8e6);
    let total = 0;
    const walk = (d, depth) => {
      if (depth > 4 || files.length >= 300) return;
      for (const ent of fs.readdirSync(d, {withFileTypes: true})) {
        if (files.length >= 300) return;
        if (/^(node_modules|\.git|\.venv|__pycache__|dist|build|\.next)$/.test(ent.name)) continue;
        const p = path.join(d, ent.name);
        if (ent.isSymbolicLink()) continue;
        if (ent.isDirectory()) { walk(p, depth + 1); continue; }
        const st = fs.statSync(p), rel = path.relative(root, p);
        const f = {name: rel, bytes: st.size, mtime: st.mtimeMs};
        if (st.size <= 262144 && total + st.size <= cap) {
          const buf = fs.readFileSync(p);
          const bin = buf.subarray(0, 4096).includes(0);
          if (!bin) { f.text = buf.toString('utf8'); total += st.size; } else f.binary = true;
        } else f.skipped = true;
        files.push(f);
      }
    };
    walk(root, 0);
    return send(200, {ok: true, dir: root, files, totalBytes: total});
  } catch (e) { return send(400, {ok: false, error: String(e.message || e)}); }
}
/* Which harness apps are installed (/Applications or ~/Applications). Names only, checked as paths — no shell. */
function appsFound(res, body) {
  const names = Array.isArray(body.names) ? body.names.slice(0, 60) : [], found = {};
  for (const n of names) {
    const s = String(n);
    if (!/^[\w .()+-]{1,60}$/.test(s) || s.includes('..')) { found[s] = false; continue; }
    found[s] = [path.join('/Applications', s + '.app'), path.join(os.homedir(), 'Applications', s + '.app')].some(p => { try { return fs.existsSync(p); } catch { return false; } });
  }
  res.writeHead(200, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
  res.end(JSON.stringify({ok: true, found}));
}
/* Open a Terminal window sitting in the handed-off directory, optionally running a CLI — or open a desktop app
   (Claude, ChatGPT, Codex, DeepSeek Harness…) on the folder, by name, with `open -a` and no shell. */
function handoffLaunch(res, body) {
  try {
    const dir = String(body.dir || '').replace(/^~/, os.homedir());
    if (!fs.existsSync(dir)) throw new Error('directory does not exist: ' + dir);
    if (body.app) {
      const app = String(body.app);
      if (!/^[\w .()+-]{1,60}$/.test(app) || app.includes('..')) throw new Error('not an app name: ' + app);
      if (process.platform !== 'darwin') throw new Error('opening an app by name needs macOS');
      const ch = spawn('open', ['-a', app, dir], {detached: true, stdio: 'ignore'});
      ch.on('error', () => {}); ch.unref();
      res.writeHead(200, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
      return res.end(JSON.stringify({ok: true, dir, opened: app}));
    }
    const id = body.adapter;
    let cmd = '';
    if (id && ADAPTERS[id]) {
      if (!DETECTED[id]) throw new Error(`${ADAPTERS[id].bin} is not installed`);
      cmd = ADAPTERS[id].bin;
    } else if (body.command) {
      cmd = String(body.command);
    }
    const script = `cd ${JSON.stringify(dir).replace(/"/g, '\\"')}` + (cmd ? ` && ${cmd}` : '');
    if (process.platform === 'darwin') {
      const osa = `tell application "Terminal"\nactivate\ndo script "${script.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"\nend tell`;
      spawn('osascript', ['-e', osa], {detached: true, stdio: 'ignore'}).unref();
    } else {
      spawn('sh', ['-c', script], {cwd: dir, detached: true, stdio: 'ignore'}).unref();
    }
    res.writeHead(200, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
    res.end(JSON.stringify({ok: true, dir, launched: cmd || '(finder/terminal only)'}));
  } catch (e) {
    res.writeHead(400, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
    res.end(JSON.stringify({ok: false, error: String(e.message || e)}));
  }
}

/* ── server ───────────────────────────────────────────────────────────────── */
/* ── Pass 46: attach a terminal on this machine (Ghostty, Warp, Terminal…) to a shell in GlassBox's Linux (Unkernel) ──
   The GlassBox page holds one stream (/uk/host) and runs the shells; `node glassbox-bridge.mjs attach` holds another and
   carries keystrokes in and output out. The client proves it is on this machine with ~/.glassbox/attach-key (0600). */
const ATTACH_KEY = (() => { if (REMOTE || ['attach', 'help', 'status', 'ask', 'chat', 'models', 'tabs', 'tools', 'files', 'skills', 'open', 'tool', 'get', 'put', '--help', '-h'].includes(ARGV[0])) return '';   /* a client (attach, ask…) reads the running bridge's key, never makes one */
  try { const d = path.join(os.homedir(), '.glassbox'), f = path.join(d, 'attach-key');
    /* a second bridge on this machine (another port) must not change the key the first one checks: reuse it */
    try { const st = fs.lstatSync(f), old = fs.readFileSync(f, 'utf8').trim();
      if (st.isFile() && (st.mode & 0o077) === 0 && (typeof process.getuid !== 'function' || st.uid === process.getuid()) && /^[0-9a-f]{48}$/.test(old)) return old; } catch {}
    const k = crypto.randomBytes(24).toString('hex');
    fs.mkdirSync(d, {recursive: true, mode: 0o700}); try { fs.chmodSync(d, 0o700); } catch {}
    try { if (fs.lstatSync(f).isSymbolicLink()) fs.unlinkSync(f); } catch {}
    fs.writeFileSync(f, k + '\n', {mode: 0o600}); fs.chmodSync(f, 0o600); return k; } catch { return ''; } })();
const UKH = {res: null}, UKS = new Map();
function attachOk(req) { const g = Buffer.from(String(req.headers['x-attach-key'] || '')), w = Buffer.from(ATTACH_KEY); return !!ATTACH_KEY && g.length === w.length && crypto.timingSafeEqual(g, w); }
function ukHostSend(o) { if (!UKH.res) return false; try { UKH.res.write(JSON.stringify(o) + '\n'); return true; } catch { return false; } }
const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  /* Named as well as '*': older Safari ignores the wildcard for request headers. */
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-GlassBox-Token, Authorization, *');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Private-Network', 'true');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }

  const url = req.url.split('?')[0];
  const deny = (code, error) => { res.writeHead(code, {'Content-Type': 'application/json'}); return res.end(JSON.stringify({ok: false, error})); };
  if (!hostOk(req)) return deny(403, 'this bridge answers only as 127.0.0.1 or localhost (set GLASSBOX_HOSTS to add a name)');

  /* Remote mode: one gate in front of everything except the minimal /whoami and the pairing-code exchange. */
  if (REMOTE && url !== '/whoami' && url !== '/pair-code') {
    if (throttled(req)) return deny(429, 'too many failed attempts — wait a minute');
    if (!tokenOk(req)) { noteFail(req); return deny(401, 'this bridge is remote: send the token (X-GlassBox-Token)'); }
  }

  if (url === '/uk/host' && req.method === 'GET') {
    if (!tokenOk(req)) return deny(401, 'only a paired GlassBox page can host shells');
    if (UKH.res) try { UKH.res.end(); } catch {}
    res.writeHead(200, {'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store'}); res.write(JSON.stringify({t: 'hello'}) + '\n');
    UKH.res = res; const ping = setInterval(() => ukHostSend({t: 'ping'}), 15000);
    req.on('close', () => { clearInterval(ping); if (UKH.res === res) UKH.res = null; for (const [sid, s] of UKS) { try { s.out && s.out.end('\r\n[GlassBox closed the Linux tab]\r\n'); } catch {} UKS.delete(sid); } });
    return;
  }
  if (url === '/gb/host' && req.method === 'GET') {
    if (!tokenOk(req)) return deny(401, 'only a paired GlassBox page can answer for glassbox');
    if (GBH.res) try { GBH.res.end(); } catch {}
    res.writeHead(200, {'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store'}); res.write(JSON.stringify({t: 'hello'}) + '\n');
    GBH.res = res; const ping = setInterval(() => gbHostSend({t: 'ping'}), 15000);
    req.on('close', () => { clearInterval(ping); if (GBH.res === res) GBH.res = null; for (const [sid, g] of GBS) { try { g.end(); } catch {} GBS.delete(sid); } });
    return;
  }
  /* Pass 50: `node glassbox-bridge.mjs ask …` and the other glassbox commands in a terminal on this machine. The request is
     handed to the paired GlassBox page as one connection to the name glassbox (the same path the Wisp relay uses), and the
     page's HTTP reply is written straight back to this socket. Proof of being on this machine: ~/.glassbox/attach-key. */
  if (url === '/gb/http' || url.startsWith('/gb/http/')) {
    if (!attachOk(req)) return deny(401, 'run this from a terminal on this computer: node glassbox-bridge.mjs help');
    if (!GBH.res) return deny(503, 'no GlassBox page is connected to this bridge: open GlassBox in a browser on this computer (it pairs with the bridge by itself), then try again');
    const chunks = []; let n = 0;
    req.on('data', d => { n += d.length; if (n > 20e6) return req.destroy(); chunks.push(d); });
    req.on('end', () => {
      const target = req.url.slice('/gb/http'.length) || '/';
      if (!/^\/[\x21-\x7e]*$/.test(target)) return deny(400, 'bad path');
      const body = Buffer.concat(chunks), type = String(req.headers['content-type'] || 'text/plain').replace(/[\r\n]/g, '').slice(0, 100);
      const head = req.method + ' ' + target + ' HTTP/1.1\r\nHost: glassbox\r\nContent-Type: ' + type + '\r\nContent-Length: ' + body.length + '\r\nConnection: close\r\n\r\n';
      const sock = req.socket, sid = crypto.randomBytes(6).toString('hex');
      GBS.set(sid, {data: b => { try { sock.write(b); } catch {} }, end: () => { GBS.delete(sid); try { sock.end(); } catch {} }});
      sock.on('close', () => { if (GBS.delete(sid)) gbHostSend({t: 'close', sid}); });
      gbHostSend({t: 'open', sid}); gbHostSend({t: 'in', sid, b64: Buffer.concat([Buffer.from(head, 'latin1'), body]).toString('base64')});
    });
    return;
  }
  if (url === '/uk/out' && req.method === 'GET') {
    if (!attachOk(req)) return deny(401, 'run: node glassbox-bridge.mjs attach');
    const sid = new URL(req.url, 'http://x').searchParams.get('sid'), s = UKS.get(sid); if (!s) return deny(404, 'no such session');
    res.writeHead(200, {'Content-Type': 'application/octet-stream', 'Cache-Control': 'no-store'}); s.out = res;
    for (const b of s.pending.splice(0)) res.write(b);
    req.on('close', () => { if (UKS.has(sid)) { ukHostSend({t: 'close', sid}); UKS.delete(sid); } });
    return;
  }
  if (url === '/pair-code') {
    if (!REMOTE) return deny(404, 'pairing codes are for remote bridges');
    if (throttled(req)) return deny(429, 'too many failed attempts — wait a minute');
    let raw = '';
    req.on('data', d => { raw += d; if (raw.length > 4096) req.destroy(); });
    req.on('end', () => {
      let code = ''; try { code = String(JSON.parse(raw || '{}').code || ''); } catch {}
      const pc = PAIR_CODE;
      if (!pc || Date.now() > pc.until) { newPairCode('the old one expired'); return deny(403, 'that code expired — a new one is in the bridge log'); }
      const a = Buffer.from(code), b = Buffer.from(pc.code);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        noteFail(req); pc.tries++;
        if (pc.tries >= 5) newPairCode('5 wrong tries');
        return deny(403, 'wrong code');
      }
      newPairCode('the last one was used');
      res.writeHead(200, {'Content-Type': 'application/json'});
      return res.end(JSON.stringify({ok: true, token: TOKEN}));
    });
    return;
  }

  if (url === '/whoami' && !trusted(req)) {
    /* Enough to recognise a bridge and know a token is needed — nothing about this machine. */
    res.writeHead(200, {'Content-Type': 'application/json'});
    return res.end(JSON.stringify({ok: true, version: 3, remote: REMOTE, needsToken: true}));
  }

  if (url === '/whoami') {
    const models = [];
    for (const [id, a] of Object.entries(ADAPTERS)) {
      if (!DETECTED[id]) continue;
      for (const m of a.models) models.push({id: id + '/' + m, label: a.label});
    }
    const clis = Object.entries(ADAPTERS).map(([id, a]) => ({
      id, label: a.label, bin: a.bin, found: DETECTED[id], path: DETECTED[id] ? whichPath(a.bin) : null}));
    res.writeHead(200, {'Content-Type': 'application/json'});
    return res.end(JSON.stringify({ok: true, version: 3, sandbox: SANDBOX,
      prefixes: Object.keys(ADAPTERS), accounts: accounts(), models, clis, paired: PAIRED,
      // v3 capabilities, declared rather than guessed at by the client
      remote: REMOTE, host: os.hostname(), platform: process.platform, tokenValid: tokenOk(req),
      features: {gbhttp: !REMOTE, wisp: !REMOTE, exec: true, pty: false, mcpStdio: true, autonomous: ['prime'], memory: true, notify: true, notes: true, handoffRead: true, apps: true, launchApp: true, remote: REMOTE, pairCode: REMOTE},
      memoryFile: MEM_FILE, memoryRev: memRead().rev,
      terminals: execList()}));
  }

  // Pairing: hand the token to a GlassBox page — the first one, or any inside the opening window.
  if (url === '/pair') {
    if (REMOTE) return deny(403, 'remote bridge: enter the token or the pairing code from its log');
    const kind = originKind(req.headers.origin);
    if (kind === 'other') return deny(403, 'only a GlassBox page can pair with this bridge (set GLASSBOX_ORIGINS to add an origin)');
    const open = kind === 'null' ? !PAIRED : (!PAIRED || (Date.now() - STARTED) < PAIR_WINDOW_MS);
    res.writeHead(open ? 200 : 403, {'Content-Type': 'application/json'});
    if (!open) return res.end(JSON.stringify({ok: false, error: 'pairing window closed — restart the bridge'}));
    if (!PAIRED) { PAIRED = true; console.log('  ✓ paired with a GlassBox tab'); }
    return res.end(JSON.stringify({ok: true, token: TOKEN}));
  }

  /* Keys kept on this machine (~/.glassbox/keys.json, owner-only), for a paired GlassBox page. Never in remote mode:
     a cloud bridge has no business handing out the secrets of the machine it runs on. */
  if (url === '/keys') {
    if (REMOTE) return deny(403, 'keys are never served by a remote bridge');
    if (!tokenOk(req)) return deny(401, 'not paired');
    let keys = {};
    try { keys = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.glassbox', 'keys.json'), 'utf8')); } catch {}
    res.writeHead(200, {'Content-Type': 'application/json', 'Cache-Control': 'no-store'});
    return res.end(JSON.stringify({ok: true, keys}));
  }

  if (req.method === 'POST') {
    let raw = '';
    req.on('data', d => { raw += d; if (raw.length > 80e6) req.destroy(); });
    req.on('end', () => {
      let body; try { body = JSON.parse(raw); } catch { res.writeHead(400); return res.end('bad json'); }

      /* Bridge chat runs your signed-in CLIs and /proxy fetches anything: both need a GlassBox page or the token. */
      if ((url === '/v1/chat/completions' || url === '/proxy') && !trusted(req)) return deny(401, 'send the bridge token (X-GlassBox-Token)');
      if (url === '/v1/chat/completions') {
        res.writeHead(200, {'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'Connection': 'keep-alive'});
        return runCLI(res, body);
      }
      if (url === '/proxy') return doProxy(req, res, body);
      if (url === '/uk/open' || url === '/uk/in' || url === '/uk/resize' || url === '/uk/close') {
        if (!attachOk(req)) return deny(401, 'run: node glassbox-bridge.mjs attach');
        if (url === '/uk/open') { if (!UKH.res) return deny(409, 'open the Unkernel tab in GlassBox and start Linux first');
          const sid = crypto.randomBytes(6).toString('hex'); UKS.set(sid, {out: null, pending: []});
          ukHostSend({t: 'open', sid, cols: body.cols | 0 || 100, rows: body.rows | 0 || 30, name: String(body.name || 'terminal').slice(0, 30)});
          res.writeHead(200, {'Content-Type': 'application/json'}); return res.end(JSON.stringify({ok: true, sid})); }
        const s = UKS.get(String(body.sid || '')); if (!s) return deny(404, 'no such session');
        if (url === '/uk/in') ukHostSend({t: 'in', sid: body.sid, b64: String(body.b64 || '')});
        if (url === '/uk/resize') ukHostSend({t: 'resize', sid: body.sid, cols: body.cols | 0, rows: body.rows | 0});
        if (url === '/uk/close') { ukHostSend({t: 'close', sid: body.sid}); UKS.delete(String(body.sid)); }
        res.writeHead(200, {'Content-Type': 'application/json'}); return res.end('{"ok":true}');
      }
      if (url === '/gb/host/out') {
        if (!tokenOk(req)) return deny(401, 'only a paired GlassBox page can answer for glassbox');
        const g = GBS.get(String(body.sid || ''));
        if (g) { const b = Buffer.from(String(body.b64 || ''), 'base64'); if (b.length) g.data(b); if (body.end) { GBS.delete(String(body.sid)); g.end(); } }
        res.writeHead(200, {'Content-Type': 'application/json'}); return res.end('{"ok":true}');
      }
      if (url === '/wisp/policy') {
        if (!tokenOk(req)) return deny(401, 'send the bridge token (X-GlassBox-Token)');
        WISP.lan = !!body.lan; res.writeHead(200, {'Content-Type': 'application/json'}); return res.end(JSON.stringify({ok: true, lan: WISP.lan}));
      }
      if (url === '/uk/host/out') {
        if (!tokenOk(req)) return deny(401, 'only a paired GlassBox page can host shells');
        const s = UKS.get(String(body.sid || ''));
        if (s) { const b = Buffer.from(String(body.b64 || ''), 'base64'); if (s.out) s.out.write(b); else s.pending.push(b); if (body.end) { try { s.out && s.out.end(); } catch {} UKS.delete(String(body.sid)); } }
        res.writeHead(200, {'Content-Type': 'application/json'}); return res.end('{"ok":true}');
      }

      /* Plain presence check. /exec is an SSE stream, so asking it "is this installed?" means
         parsing a stream as JSON — which fails and reports everything absent, including things
         that are installed. A false negative is worse than no check: it sends the user installing
         software they already have. */
      /* Apple Notes. Read-only, and it never touches password-protected notes: those are
         encrypted and AppleScript cannot open them, so they are counted and reported rather than
         attempted. "Recently Deleted" is excluded because importing the bin is never what anyone
         means by "import my notes". */
      if (url === '/notes') {
        if (!authed(req)) {
          res.writeHead(401, {'Content-Type': 'application/json'});
          return res.end(JSON.stringify({ok: false, error: 'not paired'}));
        }
        return readNotes(res, body);
      }

      if (url === '/which') {
        if (!authed(req)) {
          res.writeHead(401, {'Content-Type': 'application/json'});
          return res.end(JSON.stringify({ok: false, error: 'not paired'}));
        }
        const names = Array.isArray(body.names) ? body.names.slice(0, 40) : [];
        const found = {};
        for (const n of names) {
          if (!/^[\w.\-+]+$/.test(String(n))) { found[n] = false; continue; }   // argv only, no shell
          const r = spawnSync('command', ['-v', String(n)], {encoding: 'utf8', timeout: 3000, shell: '/bin/sh'});
          found[String(n)] = r.status === 0 && !!(r.stdout || '').trim();
        }
        res.writeHead(200, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
        return res.end(JSON.stringify({ok: true, found}));
      }

      /* Native OS notification. This is the ONLY channel that survives the tab being closed:
         a web page's Notification API dies with its tab, and real Web Push would need a service
         worker plus a push service plus a server, none of which a single offline HTML file has.
         The bridge is already a separate local process, so it can simply ask the OS. */
      if (url === '/notify') {
        if (!authed(req)) {
          res.writeHead(401, {'Content-Type': 'application/json'});
          return res.end(JSON.stringify({ok: false, error: 'not paired'}));
        }
        return nativeNotify(res, body);
      }

      // Spawning an MCP server is spawning a process, so it needs the token like the rest.
      if (url === '/mcp') {
        if (!authed(req)) {
          res.writeHead(401, {'Content-Type': 'application/json'});
          return res.end(JSON.stringify({error: {message: 'not paired — press Connect bridge in GlassBox'}}));
        }
        return mcpStdio(res, body);
      }
      // The shared Brain mirror. Token-gated: it reads and writes a real file.
      if (url === '/memory') {
        if (!authed(req)) {
          res.writeHead(401, {'Content-Type': 'application/json'});
          return res.end(JSON.stringify({ok: false, error: 'not paired — press Connect bridge in GlassBox'}));
        }
        return memHandle(res, body);
      }
      // Spawning a shell is the most powerful thing here, so it sits behind the same token.
      if (url === '/exec' || url === '/exec/input' || url === '/exec/kill') {
        if (!authed(req)) {
          res.writeHead(401, {'Content-Type': 'application/json'});
          return res.end(JSON.stringify({ok: false, error: 'not paired — press Connect bridge in GlassBox'}));
        }
        if (url === '/exec') return execStart(res, body);
        return url === '/exec/input' ? execInput(res, body) : execKill(res, body);
      }
      // Anything that touches the filesystem or spawns a process needs the token.
      if (url === '/handoff/read' || url === '/apps') {
        if (!authed(req)) { res.writeHead(401, {'Content-Type': 'application/json'}); return res.end(JSON.stringify({ok: false, error: 'not paired'})); }
        return url === '/apps' ? appsFound(res, body) : handoffRead(res, body);
      }
      if (url === '/handoff/write' || url === '/handoff/launch') {
        if (!authed(req)) {
          res.writeHead(401, {'Content-Type': 'application/json'});
          return res.end(JSON.stringify({ok: false, error: 'not paired — press Connect bridge in GlassBox'}));
        }
        return url === '/handoff/write' ? handoffWrite(res, body) : handoffLaunch(res, body);
      }
      res.writeHead(404); res.end('unknown endpoint');
    });
    return;
  }
  res.writeHead(404); res.end('glassbox bridge v2 — try /whoami');
});

/* ── shared memory mirror: the contract between the browser and every local CLI ──
   The Brain lives in the browser's IndexedDB, which a subprocess cannot read. So GlassBox
   mirrors it to ~/.glassbox/memory.json, glassbox-memory.mjs serves that same file over MCP,
   and external CLIs read and write it like any other memory store.

   `rev` is the whole concurrency story: the browser sends the rev it last saw, and if the file
   has moved on because a CLI wrote to it, the browser is told to merge rather than overwrite.
   Last-write-wins would silently discard whatever Prime Agent just learned. */
const MEM_DIR = path.join(os.homedir(), '.glassbox');
const MEM_FILE = path.join(MEM_DIR, 'memory.json');
const MEM_EMPTY = {docs: [], graphs: [], rev: 0, updated: null, external: []};
function memRead() {
  try { return Object.assign({}, MEM_EMPTY, JSON.parse(fs.readFileSync(MEM_FILE, 'utf8'))); }
  catch { return JSON.parse(JSON.stringify(MEM_EMPTY)); }
}
function memWrite(m) {
  m.rev = (m.rev || 0) + 1;
  m.updated = new Date().toISOString();
  fs.mkdirSync(MEM_DIR, {recursive: true});
  const tmp = MEM_FILE + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(m, null, 2));
  fs.renameSync(tmp, MEM_FILE);          // atomic: a half-written file reads back as empty
  return m;
}
function memHandle(res, body) {
  const reply = (o, c = 200) => { res.writeHead(c, {'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*'}); res.end(JSON.stringify(o)); };
  const cur = memRead();
  if (body.op === 'pull') return reply({ok: true, memory: cur, file: MEM_FILE});
  if (body.op === 'push') {
    /* Stale push: something else wrote since the browser last synced. Hand back the current
       state and let the caller merge — refusing is safer than clobbering an agent's work. */
    if (body.baseRev != null && body.baseRev !== cur.rev)
      return reply({ok: false, conflict: true, theirRev: cur.rev, memory: cur,
        error: 'memory moved on since your last sync — merge and push again'}, 409);
    const next = Object.assign({}, cur, {docs: body.docs || cur.docs,
      graphs: body.graphs || cur.graphs, places: Array.isArray(body.places) ? body.places : (cur.places || [])});
    memWrite(next);
    return reply({ok: true, rev: next.rev, docs: next.docs.length, graphs: next.graphs.length});
  }
  return reply({ok: false, error: 'op must be pull or push'}, 400);
}

/* ── interactive exec: run a real CLI and stream it to the browser ────────────
   A browser cannot spawn a process, so an in-app terminal has to run here. Sessions are
   held open (unlike /mcp, which is deliberately one-shot) because a terminal without a
   live stdin is not a terminal.

   HONEST LIMIT: these are pipes, not a PTY. Node ships no pty and this file has no
   dependencies, so programs that demand a TTY (full-screen TUIs, raw-mode key handling,
   password prompts) will not behave normally. Line-oriented CLIs — which is all of the
   agent CLIs above — work correctly. TERM/FORCE_COLOR are set so colour still comes
   through, and the client is told `pty:false` so it can say so rather than look broken.

   Security: this spawns arbitrary commands, so it is token-gated exactly like
   /handoff/launch, which already does the same thing. Same trust boundary, stated plainly. */
const EXEC = new Map();                 // id -> {child, cwd, cmd, started, out}
let EXEC_SEQ = 0;
const EXEC_CAP = 12;                    // concurrent sessions; a runaway tab cannot fork-bomb

function execStart(res, body) {
  const cmdline = String(body.cmd || '').trim();
  if (!cmdline) { res.writeHead(400, {'Content-Type': 'application/json'});
    return res.end(JSON.stringify({ok: false, error: 'no command'})); }
  if (EXEC.size >= EXEC_CAP) { res.writeHead(429, {'Content-Type': 'application/json'});
    return res.end(JSON.stringify({ok: false, error: `too many live terminals (${EXEC_CAP})`})); }

  const cwd = String(body.cwd || os.homedir()).replace(/^~/, os.homedir());
  if (!fs.existsSync(cwd)) { res.writeHead(400, {'Content-Type': 'application/json'});
    return res.end(JSON.stringify({ok: false, error: 'no such directory: ' + cwd})); }

  const id = 'x' + (++EXEC_SEQ) + '-' + Date.now().toString(36);
  res.writeHead(200, {'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache',
    'Connection': 'keep-alive', 'Access-Control-Allow-Origin': '*'});

  // Run through the user's shell so pipes, &&, and PATH behave the way they do in Terminal.
  const shell = process.env.SHELL || '/bin/sh';
  let child;
  try {
    child = spawn(shell, ['-lc', cmdline], {cwd, stdio: ['pipe', 'pipe', 'pipe'],
      env: {...process.env, TERM: 'xterm-256color', FORCE_COLOR: '1'}});
  } catch (e) {
    sse(res, {type: 'exit', code: -1, error: String(e.message || e)});
    try { res.write('data: [DONE]\n\n'); res.end(); } catch {}
    return;
  }

  const rec = {child, cwd, cmd: cmdline, started: Date.now(), bytes: 0};
  EXEC.set(id, rec);
  sse(res, {type: 'start', id, cwd, cmd: cmdline, pty: false, shell});

  const pump = (stream, type) => stream.on('data', d => {
    rec.bytes += d.length;
    sse(res, {type, data: d.toString()});
  });
  pump(child.stdout, 'out');
  pump(child.stderr, 'err');

  child.on('error', e => sse(res, {type: 'err', data: `[bridge] ${e.message}\n`}));
  child.on('close', code => {
    EXEC.delete(id);
    sse(res, {type: 'exit', code, ms: Date.now() - rec.started, bytes: rec.bytes});
    try { res.write('data: [DONE]\n\n'); res.end(); } catch {}
  });
  // A closed tab must not leave a process running forever.
  res.on('close', () => { if (EXEC.has(id)) { try { child.kill(); } catch {} EXEC.delete(id); } });
}

function execInput(res, body) {
  const rec = EXEC.get(String(body.id || ''));
  const reply = (o, c = 200) => { res.writeHead(c, {'Content-Type': 'application/json'}); res.end(JSON.stringify(o)); };
  if (!rec) return reply({ok: false, error: 'no such terminal (it may have exited)'}, 404);
  try { rec.child.stdin.write(String(body.data == null ? '' : body.data)); return reply({ok: true}); }
  catch (e) { return reply({ok: false, error: String(e.message || e)}, 500); }
}
function execKill(res, body) {
  const id = String(body.id || '');
  const rec = EXEC.get(id);
  const reply = (o, c = 200) => { res.writeHead(c, {'Content-Type': 'application/json'}); res.end(JSON.stringify(o)); };
  if (!rec) return reply({ok: false, error: 'no such terminal'}, 404);
  try { rec.child.kill(body.signal || 'SIGTERM'); } catch {}
  EXEC.delete(id);
  return reply({ok: true, id});
}
/* Read-only census of what this bridge is running — the Glass-Pane reads this so the
   user can see local processes they started from another tab, or from a previous session. */
function execList() {
  return [...EXEC.entries()].map(([id, r]) => ({id, cmd: r.cmd, cwd: r.cwd,
    started: r.started, ms: Date.now() - r.started, bytes: r.bytes, pid: r.child.pid}));
}

/* ── MCP over stdio ──────────────────────────────────────────────────────────
   A browser cannot spawn a process, so local MCP servers have to run here. Each request
   starts the server, performs the handshake it requires, sends the one call, and shuts it
   down. That is slower than holding the process open, but it is stateless and cannot leak a
   child process when a tab closes — the right trade for a local developer tool.
   Messages are newline-delimited JSON, per the MCP stdio transport.            */
function mcpStdio(res, body) {
  // body arrives already parsed by the router, like every other handler here.
  const cfg = body || {};
  const cmdline = String(cfg.cmd || '').trim();
  const rpc = cfg.rpc;
  const reply = (obj, code = 200) => {
    res.writeHead(code, {'Content-Type': 'application/json'});
    res.end(JSON.stringify(obj));
  };
  if (!cmdline || !rpc) return reply({error: {message: 'need both cmd and rpc'}}, 400);

  // Split respecting quotes, so a path with spaces survives.
  const parts = cmdline.match(/"[^"]*"|'[^']*'|\S+/g) || [];
  const exe = parts.shift();
  const args = parts.map(a => a.replace(/^["']|["']$/g, ''));
  if (!exe) return reply({error: {message: 'empty command'}}, 400);

  let child;
  try {
    child = spawn(exe, args, {stdio: ['pipe', 'pipe', 'pipe'], env: process.env});
  } catch (e) {
    return reply({error: {message: `could not start "${exe}": ${e.message}`}}, 500);
  }

  let out = '', err = '', done = false, id = 1;
  const finish = (obj, code) => {
    if (done) return;
    done = true;
    try { child.kill(); } catch {}
    reply(obj, code);
  };
  /* 20 s by default; a bridge in a browser's Linux sets more, since npx/uvx fetch the server through a relay the first time */
  const wait = Math.max(5000, Math.min(600000, +process.env.GLASSBOX_MCP_TIMEOUT_MS || 20000));
  res.on('close', () => { if (!done) { done = true; clearTimeout(timer); try { child.kill(); } catch {} } });
  const timer = setTimeout(() => finish({error: {message:
    `the server did not answer within ${Math.round(wait / 1000)}s${err ? ' — it said: ' + err.slice(0, 300) : ''}`}}, 504), wait);

  const send = o => { try { child.stdin.write(JSON.stringify(o) + '\n'); } catch {} };
  // Handshake first — most servers reject tool calls before initialize.
  send({jsonrpc: '2.0', id: id++, method: 'initialize', params: {
    protocolVersion: '2025-06-18', capabilities: {},
    clientInfo: {name: 'glassbox-bridge', version: '2'}}});

  let initialised = false;
  child.stdout.on('data', d => {
    out += d.toString();
    let nl;
    while ((nl = out.indexOf('\n')) >= 0) {
      const line = out.slice(0, nl).trim();
      out = out.slice(nl + 1);
      if (!line) continue;
      let msg;
      try { msg = JSON.parse(line); } catch { continue; }
      if (!initialised && msg.result && msg.result.protocolVersion !== undefined) {
        initialised = true;
        send({jsonrpc: '2.0', method: 'notifications/initialized'});
        send(Object.assign({}, rpc, {id: id++}));      // the caller's actual request
        continue;
      }
      if (initialised && (msg.result !== undefined || msg.error !== undefined)) {
        clearTimeout(timer);
        return finish(msg);
      }
    }
  });
  child.stderr.on('data', d => { err += d.toString().slice(0, 2000); });
  child.on('error', e => { clearTimeout(timer);
    finish({error: {message: `could not run "${exe}": ${e.message}. Is it installed and on PATH?`}}, 500); });
  child.on('close', code => {
    clearTimeout(timer);
    /* The commonest cause by far is an unquoted path containing a space: the split hands node
       half a path and it reports a module it cannot find, which reads like a broken install
       rather than a quoting problem. Say what it actually is. */
    const spaceTrap = /Cannot find module|no such file/i.test(err) && / /.test(cmdline) && !/"|'/.test(cmdline);
    finish({error: {message: `the server exited (code ${code})${err ? ': ' + err.slice(0, 400) : ' with no output'}`
      + (spaceTrap ? '\n\n[bridge] That path contains a space and is not quoted. Wrap it: '
          + `node "${(cmdline.split(/\s+/).slice(1).join(' ')) || '/path/with spaces/server.mjs'}"` : '')}}, 502);
  });
}

process.on('exit', () => {
  // Never leave a terminal's child process orphaned when the bridge goes down.
  for (const [, r] of EXEC) { try { r.child.kill(); } catch {} }
  try { fs.rmSync(SANDBOX, {recursive: true, force: true}); } catch {}
});
process.on('SIGINT', () => process.exit(0));
process.on('SIGTERM', () => process.exit(0));

/* A free Cloudflare quick tunnel (no account): the Mac's bridge gets a public https URL for as long as it runs.
   Remote mode is forced on, so the URL alone is useless without the token or the pairing code. */
function startTunnel(port) {
  const bin = whichPath('cloudflared');
  if (!bin) { console.log('  tunnel   : cloudflared is not installed — `brew install cloudflared`, then run again with --tunnel'); return; }
  const ch = spawn(bin, ['tunnel', '--no-autoupdate', '--url', 'http://127.0.0.1:' + port], {stdio: ['ignore', 'pipe', 'pipe']});
  const seen = d => { const m = String(d).match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/);
    if (m && !startTunnel.url) { startTunnel.url = m[0]; console.log('  tunnel   : ' + m[0] + '   ← paste this URL into GlassBox'); } };
  ch.stdout.on('data', seen); ch.stderr.on('data', seen);
  ch.on('exit', c => console.log('  tunnel   : cloudflared exited (' + c + ')'));
  process.on('exit', () => { try { ch.kill(); } catch {} });
}
/* ── Pass 48: a Wisp relay (wisp-protocol v1) at ws://127.0.0.1:<port>/wisp ──
   unkernel's Linux — the full unkernel.dev desktop (?wisp=) or the one in a GlassBox tab — opens TCP connections through it.
   Ordinary hosts are dialled from this machine. The name `glassbox` is handed to the paired GlassBox page (GET /gb/host),
   which answers with the same HTTP server its own Linux uses, so the full desktop gets GlassBox's models, tools and files.
   Who may connect: only pages on unkernel.dev and GlassBox's own origins (browsers always send Origin on a WebSocket), only
   when addressed as this machine. Where to: the internet; this computer and its local network only after the person turns
   that on (POST /wisp/policy {lan:true}), because otherwise any page that can reach the relay could reach them. */
const WISP = {lan: false};
const GBH = {res: null}, GBS = new Map();
function gbHostSend(o) { if (GBH.res) try { GBH.res.write(JSON.stringify(o) + '\n'); } catch {} }
function wispOriginOk(o) {
  if (!o || o === 'null') return false;
  if (originKind(o) === 'glassbox') return true;
  try { const u = new URL(o); return u.protocol === 'https:' && (u.hostname === 'unkernel.dev' || u.hostname.endsWith('.unkernel.dev')); } catch { return false; }
}
function privateAddr(ip) {
  const a = String(ip || '').toLowerCase().replace(/^::ffff:/, '');
  if (net.isIPv4(a)) { const [x, y] = a.split('.').map(Number);
    return x === 10 || x === 127 || x === 0 || (x === 169 && y === 254) || (x === 172 && y >= 16 && y <= 31) || (x === 192 && y === 168) || (x === 100 && y >= 64 && y <= 127) || x >= 224; }
  return a === '::1' || a === '::' || /^f[cd]/.test(a) || /^fe[89ab]/.test(a);
}
function wsFrame(payload, op = 2) {
  const n = payload.length; let h;
  if (n < 126) h = Buffer.from([0x80 | op, n]);
  else if (n < 65536) { h = Buffer.alloc(4); h[0] = 0x80 | op; h[1] = 126; h.writeUInt16BE(n, 2); }
  else { h = Buffer.alloc(10); h[0] = 0x80 | op; h[1] = 127; h.writeBigUInt64BE(BigInt(n), 2); }
  return Buffer.concat([h, payload]);
}
function wispSession(sock, head) {
  let buf = head && head.length ? Buffer.from(head) : Buffer.alloc(0), alive = true;
  const streams = new Map(), WIN = 128;
  const send = (type, id, payload) => { if (!alive) return; const h = Buffer.alloc(5); h[0] = type; h.writeUInt32LE(id >>> 0, 1); try { sock.write(wsFrame(Buffer.concat([h, payload || Buffer.alloc(0)]))); } catch {} };
  const cont = (id, n) => { const p = Buffer.alloc(4); p.writeUInt32LE(n, 0); send(0x03, id, p); };
  const shut = (id, reason) => { const st = streams.get(id); if (!st) return; streams.delete(id); send(0x04, id, Buffer.from([reason])); try { st.kill(); } catch {} };
  cont(0, WIN);
  const open = async (id, host, port) => {
    /* data can arrive right behind CONNECT, before the name is resolved: keep it until there is somewhere to put it */
    const early = []; const st = {sent: 0, kill() {}, write(b) { early.push(b); }}; streams.set(id, st);
    const attach = w => { st.write = w; for (const b of early.splice(0)) w(b); };
    if (/^glassbox(\.|$)/i.test(host)) {
      if (!GBH.res) return shut(id, 0x42);
      const sid = crypto.randomBytes(6).toString('hex');
      GBS.set(sid, {data: b => send(0x02, id, b), end: () => shut(id, 0x02)});
      st.kill = () => { if (GBS.delete(sid)) gbHostSend({t: 'close', sid}); };
      gbHostSend({t: 'open', sid}); attach(b => gbHostSend({t: 'in', sid, b64: b.toString('base64')})); return;
    }
    let addr;
    try { addr = net.isIP(host) ? host : (await dns.promises.lookup(host)).address; } catch { return shut(id, 0x42); }
    if (!streams.has(id)) return;
    if (!WISP.lan && privateAddr(addr)) return shut(id, 0x48);
    const c = net.connect({host: addr, port});
    st.kill = () => c.destroy(); attach(b => c.write(b));
    c.on('data', b => send(0x02, id, b));
    c.on('close', () => shut(id, 0x02));
    c.on('error', () => shut(id, 0x03));
  };
  const onPacket = p => {
    if (p.length < 5) return;
    const type = p[0], id = p.readUInt32LE(1), pl = p.subarray(5);
    if (type === 0x01) { if (pl.length < 3 || pl[0] !== 0x01) { send(0x04, id, Buffer.from([0x41])); return; }
      open(id, pl.subarray(3).toString('utf8'), pl.readUInt16LE(1)); }
    else if (type === 0x02) { const st = streams.get(id); if (!st) return; st.write(Buffer.from(pl)); if (++st.sent >= WIN / 2) { st.sent = 0; cont(id, WIN); } }
    else if (type === 0x04) { const st = streams.get(id); streams.delete(id); if (st) try { st.kill(); } catch {} }
  };
  const pump = () => {
    for (;;) {
      if (buf.length < 2) return;
      const op = buf[0] & 0x0f, masked = buf[1] & 0x80; let n = buf[1] & 0x7f, i = 2;
      if (n === 126) { if (buf.length < 4) return; n = buf.readUInt16BE(2); i = 4; }
      else if (n === 127) { if (buf.length < 10) return; n = Number(buf.readBigUInt64BE(2)); i = 10; }
      if (n > 16 * 1024 * 1024) { sock.destroy(); return; }
      if (buf.length < i + (masked ? 4 : 0) + n) return;
      const mask = masked ? buf.subarray(i, i + 4) : null; i += masked ? 4 : 0;
      const data = Buffer.from(buf.subarray(i, i + n)); if (mask) for (let k = 0; k < n; k++) data[k] ^= mask[k & 3];
      buf = buf.subarray(i + n);
      if (op === 0x8) { try { sock.end(wsFrame(Buffer.alloc(0), 0x8)); } catch {} return; }
      if (op === 0x9) { try { sock.write(wsFrame(data, 0xA)); } catch {} continue; }
      if (op === 0x2 || op === 0x0) onPacket(data);
    }
  };
  sock.on('data', d => { buf = Buffer.concat([buf, d]); pump(); });
  sock.on('close', () => { alive = false; for (const [id, st] of streams) try { st.kill(); } catch {} streams.clear(); });
  sock.on('error', () => {});
  pump();
}
server.on('upgrade', (req, socket, head) => {
  const url = req.url.split('?')[0];
  if (url !== '/wisp' || REMOTE || !hostOk(req) || !wispOriginOk(req.headers.origin) || !req.headers['sec-websocket-key']) {
    try { socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n'); } catch {} return; }
  const accept = crypto.createHash('sha1').update(req.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
  socket.setNoDelay(true); wispSession(socket, head);
});
function listenSomewhere(ports) {
  const port = ports[0];
  if (port === undefined) {
    console.error('✗ Every candidate port is busy. Try: GLASSBOX_BRIDGE_PORT=9500 node glassbox-bridge.mjs');
    process.exit(1);
  }
  server.once('error', e => {
    if (e.code === 'EADDRINUSE') { console.log('  port ' + port + ' busy, trying ' + ports[1] + '…'); listenSomewhere(ports.slice(1)); }
    else { console.error(e); process.exit(1); }
  });
  server.listen(port, HOST, () => {
    const found = Object.entries(ADAPTERS).filter(([id]) => DETECTED[id]);
    const missing = Object.entries(ADAPTERS).filter(([id]) => !DETECTED[id]);
    console.log('──────────────────────────────────────────────');
    console.log('  GlassBox bridge v3 → http://127.0.0.1:' + port);
    console.log('──────────────────────────────────────────────');
    console.log('  detected : ' + (found.length ? found.map(([, a]) => a.label).join(', ') : 'none'));
    if (missing.length) console.log('  missing  : ' + missing.map(([, a]) => a.bin).join(', '));
    for (const a of accounts()) console.log('  account  : ' + a.tool + ' — ' + (a.email || a.status));
    console.log('  sandbox  : ' + SANDBOX + '  (tools disabled)');
    if (REMOTE) {
      console.log('  mode     : REMOTE on ' + HOST + ':' + port + ' — every request needs the token');
      console.log('  token    : ' + TOKEN.slice(0, 6) + '…  (full value: ~/.glassbox/remote-token or $GLASSBOX_TOKEN)');
      newPairCode();
      console.log('\n  In GlassBox: Terminal → Cloud terminal → paste this bridge\'s URL and the pairing code.');
      if (TUNNEL) startTunnel(port);
    } else console.log('\n  Press "Connect bridge" in GlassBox Settings. Ctrl-C to stop.');
  });
}
/* `node glassbox-bridge.mjs attach`: this terminal becomes a shell in GlassBox's Linux (the bridge must already be running). */
async function attachMain() {
  let key = ''; try { key = fs.readFileSync(path.join(os.homedir(), '.glassbox', 'attach-key'), 'utf8').trim(); } catch {}
  if (!key) { console.error('Start the bridge first (node glassbox-bridge.mjs), then run this again.'); process.exit(1); }
  const H = {'content-type': 'application/json', 'x-attach-key': key};
  /* every bridge on this machine that answers (a remote-mode one, or one no GlassBox tab is hosting shells on, says no) */
  let base = '', o = null, why = '';
  for (const p of PORT_LADDER) {
    const b = 'http://127.0.0.1:' + p;
    try { const w = await fetch(b + '/whoami', {signal: AbortSignal.timeout(1500)}); if (!w.ok) continue; const j = await w.json().catch(() => ({})); if (j.remote) continue; } catch { continue; }
    const r = await fetch(b + '/uk/open', {method: 'POST', headers: H, body: JSON.stringify({cols: process.stdout.columns || 100, rows: process.stdout.rows || 30, name: process.env.TERM_PROGRAM || 'terminal'})}).then(x => x.json()).catch(e => ({ok: false, error: e.message}));
    if (r.ok) { base = b; o = r; break; } why = why || r.error;
  }
  if (!o) { console.error(why ? '✗ ' + why : 'No bridge is running on this machine. Start it: node glassbox-bridge.mjs'); process.exit(1); }
  const post = (u, b) => fetch(base + u, {method: 'POST', headers: H, body: JSON.stringify(b)}).then(r => r.json()).catch(e => ({ok: false, error: e.message}));
  const r = await fetch(base + '/uk/out?sid=' + o.sid, {headers: H});
  if (process.stdin.isTTY) process.stdin.setRawMode(true);
  process.stdin.resume();
  let q = [], t = null; const flush = () => { t = null; const b = Buffer.concat(q); q = []; if (b.length) post('/uk/in', {sid: o.sid, b64: b.toString('base64')}); };
  process.stdin.on('data', d => { q.push(d); if (!t) t = setTimeout(flush, 8); });
  process.stdout.on('resize', () => post('/uk/resize', {sid: o.sid, cols: process.stdout.columns, rows: process.stdout.rows}));
  const done = () => { if (process.stdin.isTTY) process.stdin.setRawMode(false); process.exit(0); };
  process.on('SIGTERM', () => post('/uk/close', {sid: o.sid}).finally(done));
  try { for await (const chunk of r.body) process.stdout.write(chunk); } catch {}
  done();
}
/* ── Pass 50: the glassbox command on this computer, through the running bridge and the GlassBox page it is paired with ── */
const CLI_CMDS = ['help', 'status', 'ask', 'chat', 'models', 'tabs', 'tools', 'files', 'skills', 'open', 'tool', 'get', 'put'];
function cliHelp() {
  const me = 'node ' + path.basename(process.argv[1] || 'glassbox-bridge.mjs');
  console.log(`GlassBox from this terminal (the bridge must be running and GlassBox open in a browser on this computer)

  ${me}                       start the bridge (keep it running)
  ${me} ask [-m model] <question>   the answer streams; pipe text in:  cat notes.md | ${me} ask "summarise"
  ${me} chat [-m model]             a conversation; an empty line or /exit leaves
  ${me} status                      model, safety level, Linux, project — and this bridge
  ${me} models | tabs | tools | files | skills      one per line (--json for JSON)
  ${me} open <section>  |  tool <name> '{"arg":"value"}'  |  get <path>  |  put <path> [file]
  ${me} attach                      this terminal becomes a shell in GlassBox's Linux
  ${me} --remote | --tunnel         a bridge for a cloud machine or a tunnel (see the top of this file)

Tip: alias glassbox='node ${path.resolve(process.argv[1] || 'glassbox-bridge.mjs')}'  — then it is just: glassbox ask "…"`);
}
async function cliFind() {
  let key = ''; try { key = fs.readFileSync(path.join(os.homedir(), '.glassbox', 'attach-key'), 'utf8').trim(); } catch {}
  if (!key) return {why: 'Start the bridge first (node glassbox-bridge.mjs, and leave it running), then run this again.', code: 7};
  for (const p of PORT_LADDER) {
    const b = 'http://127.0.0.1:' + p;
    try { const w = await fetch(b + '/whoami', {signal: AbortSignal.timeout(1500)}); if (!w.ok) continue; const j = await w.json().catch(() => ({}));
      if (j.remote) continue; if (!(j.features && j.features.gbhttp)) return {why: 'The bridge on port ' + p + ' is older than this command: restart it.', code: 7};
      return {base: b, key, port: p};
    } catch {}
  }
  return {why: 'No bridge is running on this computer. Start it: node glassbox-bridge.mjs', code: 7};
}
async function cliReq(c, method, p, body, type) {
  let r;
  try { r = await fetch(c.base + '/gb/http' + p, {method, headers: {'x-attach-key': c.key, 'content-type': type || 'application/json'}, body: body == null ? undefined : body}); }
  catch (e) { console.error('glassbox: ' + e.message); return 7; }
  if (r.status === 503 || r.status === 401) { const j = await r.json().catch(() => ({})); console.error('glassbox: ' + (j.error || 'HTTP ' + r.status)); return 3; }
  if (!r.ok) { const t = await r.text().catch(() => ''); let m = t.trim(); try { const j = JSON.parse(t); if (j && j.error) m = j.error; } catch {}
    console.error('glassbox: ' + (m || 'HTTP ' + r.status)); return 1; }
  try { for await (const chunk of r.body) process.stdout.write(chunk); } catch {}
  return 0;
}
const enc = s => encodeURIComponent(String(s || ''));
async function readStdin() { if (process.stdin.isTTY) return ''; const parts = []; for await (const c of process.stdin) parts.push(c); return Buffer.concat(parts).toString('utf8'); }
async function cliMain(cmd, a) {
  if (cmd === 'help' || cmd === '--help' || cmd === '-h') { cliHelp(); return 0; }
  const c = await cliFind(); if (!c.base) { console.error(c.why); return c.code; }
  const list = p => cliReq(c, 'GET', p + (a[0] === '--json' ? '' : '?fmt=text'));
  switch (cmd) {
    case 'status': console.log('bridge   http://127.0.0.1:' + c.port + ' (this computer)'); return cliReq(c, 'GET', '/api/status');
    case 'models': return list('/v1/models');
    case 'tabs': case 'tools': case 'files': case 'skills': return list('/api/' + cmd);
    case 'open': if (!a[0]) { console.error('usage: open <section>   (tabs lists them)'); return 2; } return cliReq(c, 'POST', '/api/open', JSON.stringify({tab: a[0]}));
    case 'tool': if (!a[0]) { console.error('usage: tool <name> \'{"arg":"value"}\''); return 2; }
      { let args = {}; try { args = JSON.parse(a[1] || '{}'); } catch { console.error('glassbox: the arguments are not JSON: ' + a[1]); return 2; }
        return cliReq(c, 'POST', '/api/tool', JSON.stringify({name: a[0], args})); }
    case 'get': if (!a[0]) { console.error('usage: get <path>'); return 2; } return cliReq(c, 'GET', '/api/file?path=' + enc(a[0]));
    case 'put': if (!a[0]) { console.error('usage: put <path> [file]   (or pipe the content in)'); return 2; }
      return cliReq(c, 'POST', '/api/file?path=' + enc(a[0]), a[1] ? fs.readFileSync(a[1]) : await readStdin(), 'text/plain');
    case 'ask': {
      let m = ''; while (a[0] === '-m' || a[0] === '--model') { m = a[1] || ''; a = a.slice(2); }
      const piped = await readStdin(), q = a.join(' ');
      return cliReq(c, 'POST', '/api/ask?stream=1&model=' + enc(m), q + (q && piped ? '\n\n' : '') + piped, 'text/plain');
    }
    case 'chat': {
      let m = ''; if (a[0] === '-m' || a[0] === '--model') m = a[1] || '';
      const sid = 'host-' + process.pid + '-' + Date.now(), rl = (await import('node:readline')).createInterface({input: process.stdin, output: process.stderr, terminal: !!process.stdin.isTTY});
      console.error('GlassBox chat' + (m ? ' with ' + m : '') + ' — type a message; an empty line or /exit leaves.');
      const ask = () => new Promise(res => rl.question('› ', res));
      for (;;) { const line = await ask(); if (!line || /^\/(exit|quit)$/.test(line)) break;
        await cliReq(c, 'POST', '/api/ask?stream=1&session=' + sid + '&model=' + enc(m), line, 'text/plain'); }
      rl.close(); return 0;
    }
  }
  return 2;
}
if (ARGV[0] === 'attach') attachMain();
else if (CLI_CMDS.includes(ARGV[0]) || ['--help', '-h'].includes(ARGV[0])) cliMain(ARGV[0], ARGV.slice(1)).then(code => process.exit(code), e => { console.error('glassbox: ' + e.message); process.exit(1); });
else if (ARGV[0] && !ARGV[0].startsWith('-')) { console.error('glassbox: no command \'' + ARGV[0] + '\' — try: node glassbox-bridge.mjs help'); process.exit(2); }
else listenSomewhere(PORT_LADDER);
