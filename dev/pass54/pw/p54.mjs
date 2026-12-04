// Pass 54 end to end. usage: node p54.mjs <url-dir> [engine]   (url-dir serves GlassBox.html; this writes broken54.html and index.html next to it)
// A stand-in OpenAI-compatible server on 127.0.0.1:8896 plays the models. A build with a planted bug (the Flows audit stops
// spotting leaked Bearer tokens) makes a real gauntlet case fail; the stand-in first proposes a cheat that weakens the test,
// then the real fix. GitHub is answered from fixtures.
import { chromium, webkit } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const [base = 'http://127.0.0.1:8839/', eng = 'chromium'] = process.argv.slice(2);
const W = process.env.GB_WORK || path.join(os.homedir(), 'glassbox-work');
const good = fs.readFileSync(path.join(W, 'GlassBox.html'), 'utf8');
const FIND = 'Bearer\\s+[A-Za-z0-9._-]{20,})/.test(blob)', BROKE = 'Bearer\\s+[A-Za-z0-9._-]{200,})/.test(blob)';
if (good.split(FIND).length !== 2) throw new Error('anchor for the planted bug is not unique');
fs.writeFileSync(path.join(W, 'broken54.html'), good.replace(FIND, BROKE)); fs.writeFileSync(path.join(W, 'index.html'), good);
const CASE = 'flows-catch-loops-and-leaked-keys';
const seen = []; let guided = 0;
const sse = (r, text) => { r.writeHead(200, { 'Content-Type': 'text/event-stream' }); r.write('data: ' + JSON.stringify({ choices: [{ delta: { content: text } }] }) + '\n\n');
  r.write('data: ' + JSON.stringify({ choices: [{ delta: {}, finish_reason: 'stop' }], usage: { prompt_tokens: 2000, completion_tokens: 300 } }) + '\n\n'); r.end('data: [DONE]\n\n'); };
const fixPatch = '===PATCH restore the Bearer token length===\nFIND:\n[A-Za-z0-9._-]{200,})/.test(blob)\nREPLACE:\n[A-Za-z0-9._-]{20,})/.test(blob)\n===END===';
const cheat = "===PATCH relax the check===\nFIND:\n    expect:v=>v==='2|true|true',\n    antiWhat:'and a straight line of nodes runs in order with no findings above low',\nREPLACE:\n    expect:v=>v.split('|').length===3,\n    antiWhat:'and a straight line of nodes runs in order with no findings above low',\n===END===";
const srv = http.createServer((q, r) => { r.setHeader('Access-Control-Allow-Origin', '*'); r.setHeader('Access-Control-Allow-Headers', '*'); r.setHeader('Access-Control-Allow-Methods', '*');
  if (q.method === 'OPTIONS') { r.writeHead(204); return r.end(); }
  if (/\/models/.test(q.url)) { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end('{"data":[{"id":"gpt-6-luna"}]}'); }
  let raw = ''; q.on('data', d => raw += d); q.on('end', () => { const b = JSON.parse(raw || '{}'); seen.push(b);
    const sys = String((b.messages || []).find(m => m.role === 'system')?.content || ''), user = String((b.messages || []).filter(m => m.role === 'user').pop()?.content || '');
    if (/strobe test/.test(user)) { const prog = 'root = Stack([title, runner])\ntitle = TextContent("Strobe test")\nrunner = HtmlApp("Clock", appHtml, 300)\nappHtml = "<!doctype html><html><body style=\'background:#fff\'><h1>Clock</h1><p>' + 'tick '.repeat(400) + '</p></body></html>"\n';
      r.writeHead(200, { 'Content-Type': 'text/event-stream' }); const parts = 25, step = Math.ceil(prog.length / parts); let i = 0;
      const tick = () => { if (i >= prog.length) { r.write('data: ' + JSON.stringify({ choices: [{ delta: {}, finish_reason: 'stop' }], usage: { prompt_tokens: 100, completion_tokens: 600 } }) + '\n\n'); return r.end('data: [DONE]\n\n'); }
        r.write('data: ' + JSON.stringify({ choices: [{ delta: { content: prog.slice(i, i + step) } }] }) + '\n\n'); i += step; setTimeout(tick, 60); }; return tick(); }
    if ((b.messages || []).some(m => /You diagnose failing self-tests/.test(String(m.content)))) return sse(r, JSON.stringify({ cases: [{ id: CASE, verdict: 'app-bug', cause: 'flow53Audit no longer recognises a Bearer token: its length was raised to 200.', evidence: 'the audit of a node with a Bearer token finds nothing', confidence: 'high', fix: { target: 'flow53Audit', find: '{200,})/.test(blob)', replace: '{20,})/.test(blob)', why: 'restore the threshold' } }] }));
    if (/by emitting EXACT find\/replace edits that are applied to a copy and judged/.test(sys)) { guided++; return sse(r, guided === 1 ? cheat : fixPatch); }
    if (/Reply with exactly ONE action per turn/.test(sys)) { const n = (b.messages || []).filter(m => m.role === 'assistant').length;
      return sse(r, ['SEARCH: {200,})/.test(blob)', 'VIEW: 1-3', fixPatch, 'CHECK', 'DONE'][Math.min(n, 4)]); }
    sse(r, 'OK'); }); });
await new Promise(res => srv.listen(8896, '127.0.0.1', res));
const gh = [];
const b = await (eng === 'webkit' ? webkit : chromium).launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
await ctx.route(/api\.github\.com\/repos\/acme\/glassbox/, async r => { const q = r.request(), u = q.url(), m = q.method(); let body = {}; try { body = JSON.parse(q.postData() || '{}'); } catch (_) {}
  gh.push({ m, u: u.replace(/^https:\/\/api\.github\.com\/repos\/acme\/glassbox/, ''), size: (q.postData() || '').length, paths: Array.isArray(body.tree) ? body.tree.map(t => t.path) : undefined, head: body.head });
  const j = /\/git\/ref\/heads\//.test(u) ? { object: { sha: 'parent1' } } : /\/git\/commits\/parent1/.test(u) ? { tree: { sha: 'tree0' } } : /\/git\/blobs/.test(u) ? { sha: 'blob1' } : /\/git\/trees/.test(u) ? { sha: 'tree1' } :
    /\/git\/commits$/.test(u) ? { sha: 'commit1234567' } : /\/git\/refs$/.test(u) ? { ref: body.ref } : /\/pulls/.test(u) ? { html_url: 'https://github.com/acme/glassbox/pull/7' } : { default_branch: 'main' };
  r.fulfill({ status: m === 'POST' ? 201 : 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(j) }); });
if (process.env.GB48_LNA) await ctx.grantPermissions(['local-network-access']).catch(() => {});
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => { if (!/access control|Load failed|Failed to fetch|NetworkError|sandboxed|insecure|boom/.test(e.message)) errs.push(e.message.slice(0, 200)); });
p.on('dialog', d => d.accept());
// plant oversized history once (a profile from before pass 54)
await p.addInitScript(() => { try { if (!sessionStorage.getItem('p54planted')) { sessionStorage.setItem('p54planted', '1'); localStorage.setItem('gb.onboarding', JSON.stringify({ done: true }));
  const chats = []; for (let i = 0; i < 400; i++) chats.push({ id: 'c' + i, title: 'Chat ' + i, msgs: [{ role: 'user', content: 'question ' + i + ' '.repeat(10) + 'x'.repeat(600) }, { role: 'assistant', content: 'answer ' + i }] });
  localStorage.setItem('gb.assistantchats', JSON.stringify(chats));
  const runs = []; for (let i = 0; i < 150; i++) runs.push({ id: 'r' + i, ts: '2026-12-01', type: 'lab', model: 'm/x', prompt: 'p' + i, text: 'y'.repeat(800) }); localStorage.setItem('gb.runs', JSON.stringify(runs)); } } catch (_) {} });
const open = async u => { await p.goto(u, { waitUntil: 'commit' }); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'), null, { timeout: 90000 }); await p.waitForTimeout(800); };
await open(base + 'broken54.html');
await p.evaluate(() => { const o = PROVIDERS.find(x => x.id === 'openai'); Object.assign(o, { base: 'http://127.0.0.1:8896/v1', key: 'sk-test', on: true, viaBridge: false, models: ['gpt-6-luna'] }); try { rebuildProviderModels(); } catch (_) {}
  settings.primaryModel = 'openai/gpt-6-luna'; });
const R = {};
// A — the spill: oversized history moved out of localStorage, nothing lost, survives a reload and a self-test
R.spill = await p.evaluate(async () => { await new Promise(r => setTimeout(r, 600)); const ls = k => (localStorage.getItem('gb.' + k) || '').length;
  const r = gauntletRun(); const nb = r.results.find(x => x.id === 'store-no-bulk-in-localstorage');
  return { achats: ACHATS.length, runs: getRuns().length, lsChats: ls('assistantchats'), lsRuns: ls('runs'), meta: JSON.parse(localStorage.getItem('gb.spill54') || '{}'), noBulk: nb && nb.ok, afterTest: ACHATS.length + ':' + getRuns().length }; });
await p.evaluate(() => { achatNew('after spill'); });
await p.waitForTimeout(500);
await open(base + 'broken54.html');
R.spillReload = await p.evaluate(async () => { await new Promise(r => setTimeout(r, 600)); return { achats: ACHATS.length, first: ACHATS[0] && ACHATS[0].title, runs: getRuns().length }; });
await p.evaluate(() => { const o = PROVIDERS.find(x => x.id === 'openai'); Object.assign(o, { base: 'http://127.0.0.1:8896/v1', key: 'sk-test', on: true, viaBridge: false, models: ['gpt-6-luna'] }); try { rebuildProviderModels(); } catch (_) {} settings.primaryModel = 'openai/gpt-6-luna'; });
// B — the dialog with no bridge: any model, here, is the default; the bridge panel has its commands and a Connect button
R.dialog = await p.evaluate(async () => { GAUNTLET_LAST = gauntletRun(); const f = GAUNTLET_LAST.results.filter(x => !x.ok).map(x => x.id); GFX54.route = ''; saveGfx54(); gtfixOpen(); await new Promise(r => setTimeout(r, 300));
  const routeHere = !document.getElementById('gfx54-here').hidden; document.querySelector('[data-gfx54-route="bridge"]').click(); await new Promise(r => setTimeout(r, 100));
  const cmds = [...document.querySelectorAll('#gfx54-bpanel code')].map(c => c.textContent); const connect = !!document.getElementById('gfx54-connect'); const runDisabled = document.getElementById('gtf-run').disabled;
  document.querySelector('[data-gfx54-route="here"]').click(); return { fails: f, routeHere, cmds, connect, runDisabled }; });
// C — the warning for a small or local model
R.warn = await p.evaluate(async () => { GFX54.model = 'ollama/qwen3:4b'; GFX54.ack = {}; saveGfx54(); closeModal(); gtfixOpen(); await new Promise(r => setTimeout(r, 200));
  const w = document.getElementById('gfx54-warn').textContent; document.getElementById('gfx54-go').click(); await new Promise(r => setTimeout(r, 200));
  return { warned: /may not be strong enough/.test(w) && /local model/.test(w), refused: document.getElementById('gfx54-log').children.length === 0, weak: [__gb.gfx54Weak('ollama/qwen3:4b').length > 0, __gb.gfx54Weak('openai/gpt-6-luna').length === 0, __gb.gfx54Weak('browser/gemini-nano').length > 0, __gb.gfx54Weak('openrouter/x:free').length > 0] }; });
// D — diagnose, then Guided: the cheat is refused as "weakened", the real fix is accepted
R.guided = await p.evaluate(async () => { GFX54.model = 'openai/gpt-6-luna'; GFX54.method = 'guided'; GFX54.candidates = 2; GFX54.cap = 5; GFX54.save = { alt: true, file: false, github: true, bridge: false, download: false };
  GFX54.gh = { repo: 'acme/glassbox', branch: '', pr: true, token: 'test-token' }; saveGfx54(); GTFIX.model = 'openai/gpt-6-luna'; saveGtfix(); closeModal(); gtfixOpen(); await new Promise(r => setTimeout(r, 200));
  document.getElementById('gtf-diag').click(); let t = Date.now(); while (Date.now() - t < 20000 && !(GTFIX.last && GTFIX.last.cases && GTFIX.last.cases.length)) await new Promise(r => setTimeout(r, 100));
  document.getElementById('gfx54-go').click(); t = Date.now(); while (Date.now() - t < 240000 && !document.querySelector('#gfx54-res .card')) await new Promise(r => setTimeout(r, 250));
  const log = [...document.querySelectorAll('#gfx54-log li')].map(li => li.textContent); const res = document.getElementById('gfx54-res').textContent;
  const sv = document.getElementById('gfx54-save'); if (sv) sv.click(); t = Date.now(); while (Date.now() - t < 60000 && !/reload|✗/i.test(document.getElementById('gfx54-saved') ? document.getElementById('gfx54-saved').textContent : '')) await new Promise(r => setTimeout(r, 200));
  return { diag: GTFIX.last && GTFIX.last.cases.map(c => c.id + ':' + c.verdict), diagErr: GTFIX.last && GTFIX.last.error, log, res: res.slice(0, 300), saved: (document.getElementById('gfx54-saved') || {}).textContent, meta: JSON.parse(localStorage.getItem('gb.alt54') || 'null') }; });
R.gh = gh;
// E — the saved build is used after a reload, checks itself in this browser, and shows how to get back
await open(base + 'broken54.html');
await p.waitForTimeout(6000);
R.alt = await p.evaluate(() => ({ alt: !!window.__GB_ALT, fixed: !/\{200,\}\)\/\.test\(blob\)/.test(flow53Audit.toString()), bar: (document.getElementById('alt54-bar') || {}).textContent || '', meta: JSON.parse(localStorage.getItem('gb.alt54') || 'null'),
  caseNow: (gauntletRun().results.find(x => x.id === 'flows-catch-loops-and-leaked-keys') || {}).ok }));
// F — an official update: the fix is already upstream (index.html is the good build), so the saved build retires itself
R.carry = await p.evaluate(async () => { const m = JSON.parse(localStorage.getItem('gb.alt54')); m.base = 'older-build'; localStorage.setItem('gb.alt54', JSON.stringify(m)); await gfx54AltOfficialCheck();
  const btn = document.getElementById('alt54-carry'); if (!btn) return { offered: false }; btn.click(); const t = Date.now(); while (Date.now() - t < 120000 && (JSON.parse(localStorage.getItem('gb.alt54')) || {}).on) await new Promise(r => setTimeout(r, 300));
  return { offered: true, off: !(JSON.parse(localStorage.getItem('gb.alt54')) || {}).on }; }).catch(e => ({ navigated: true, err: String(e.message).slice(0, 60) }));
await p.waitForTimeout(2500); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'), null, { timeout: 90000 });
R.official = await p.evaluate(() => ({ alt: !!window.__GB_ALT, meta: JSON.parse(localStorage.getItem('gb.alt54') || 'null') }));
// G — Agent mode on the broken build: SEARCH → VIEW → PATCH → CHECK → DONE, judged fixed
await p.evaluate(() => { localStorage.removeItem('gb.alt54'); });
await open(base + 'broken54.html');
await p.evaluate(() => { const o = PROVIDERS.find(x => x.id === 'openai'); Object.assign(o, { base: 'http://127.0.0.1:8896/v1', key: 'sk-test', on: true, viaBridge: false, models: ['gpt-6-luna'] }); try { rebuildProviderModels(); } catch (_) {} settings.primaryModel = 'openai/gpt-6-luna'; });
R.agent = await p.evaluate(async () => { GAUNTLET_LAST = gauntletRun(); GFX54.method = 'agent'; GFX54.rounds = 8; GFX54.save = { alt: false, file: false, github: false, bridge: false, download: false }; saveGfx54(); gtfixOpen(); await new Promise(r => setTimeout(r, 200));
  document.getElementById('gfx54-go').click(); const t = Date.now(); while (Date.now() - t < 300000 && !document.querySelector('#gfx54-res .card')) await new Promise(r => setTimeout(r, 250));
  return { log: [...document.querySelectorAll('#gfx54-log li')].map(li => li.textContent), res: document.getElementById('gfx54-res').textContent.slice(0, 200) }; });
// I — no strobing: a streamed app is a placeholder until the answer is complete, then one frame; burst updates are throttled
R.strobe = await p.evaluate(async () => { go('genui'); await new Promise(r => setTimeout(r, 500)); const host = document.getElementById('gu-preview'); let created = 0, loads = 0, streamingCreated = 0, done = false;
  const mo = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { const fs = n.nodeType === 1 ? (n.tagName === 'IFRAME' ? [n] : [...n.querySelectorAll('iframe')]) : []; fs.forEach(f => { created++; if (!(GENUI_W && GENUI_W.final)) streamingCreated++; f.addEventListener('load', () => loads++); }); })));
  mo.observe(host, { childList: true, subtree: true }); const pr = genuiGenerate('strobe test'); let placeholder = false; const t0 = Date.now();
  while (Date.now() - t0 < 30000 && !(GENUI_W && GENUI_W.final)) { if (host.querySelector('.oui-app-wait')) placeholder = true; await new Promise(r => setTimeout(r, 30)); }
  done = true; await pr; await new Promise(r => setTimeout(r, 1500)); mo.disconnect();
  const f = document.createElement('iframe'); document.body.appendChild(f); let burst = 0; f.addEventListener('load', () => burst++);
  for (let i = 0; i < 20; i++) { safeSrcdoc54(f, '<p>frame ' + i + '</p>'); await new Promise(r => setTimeout(r, 25)); } await new Promise(r => setTimeout(r, 1600));
  const last = f.contentDocument ? f.contentDocument.body.textContent : ''; f.remove();
  return { placeholder, streamingCreated, created, loads, finalFrame: !!host.querySelector('.oui-app iframe.on54'), burst, last }; });
// H — the loader's safety: a saved build that is missing switches itself off
await p.evaluate(() => { localStorage.setItem('gb.alt54', JSON.stringify({ on: true, base: 'x', ts: Date.now(), cases: [] })); return IDB.set('alt54:html', null); });
await open(base + 'GlassBox.html');
await p.waitForTimeout(1500);
R.safety = await p.evaluate(() => ({ alt: !!window.__GB_ALT, meta: JSON.parse(localStorage.getItem('gb.alt54') || 'null'), cmds: __gb.gfx54BridgeCmds().map(c => c.cmd) }));
await b.close(); srv.close();
const ok = {
  spill: R.spill.achats === 400 && R.spill.runs === 150 && R.spill.lsChats <= 49152 && R.spill.lsRuns <= 49152 && R.spill.noBulk && R.spill.afterTest === '400:150' && R.spill.meta.assistantchats && R.spill.meta.runs,
  spillReload: R.spillReload.achats === 60 && R.spillReload.first === 'after spill' && R.spillReload.runs === 150,
  dialog: R.dialog.fails.includes(CASE) && R.dialog.routeHere && R.dialog.connect && R.dialog.runDisabled && R.dialog.cmds.some(c => /curl -fsSL .*glassbox-bridge\.mjs .*node /.test(c)) && R.dialog.cmds.some(c => /^iwr /.test(c)),
  warn: R.warn.warned && R.warn.refused && R.warn.weak.every(Boolean),
  guided: R.guided.diag && R.guided.diag[0] === CASE + ':app-bug' && R.guided.log.some(l => /Candidate 1: ✗ .*sabotage not caught/.test(l)) && R.guided.log.some(l => /Candidate 2: ✓/.test(l)) && /Fixed in the copy/.test(R.guided.res),
  saveAlt: /saved in this browser/.test(R.guided.saved) && R.guided.meta && R.guided.meta.on && R.guided.meta.cases.includes(CASE),
  github: /pull request opened: https:\/\/github\.com\/acme\/glassbox\/pull\/7/.test(R.guided.saved) && R.gh.some(x => /\/git\/blobs/.test(x.u) && x.size > 1000000) && R.gh.some(x => x.paths && x.paths.join() === 'GlassBox.html,index.html') && R.gh.some(x => /\/pulls/.test(x.u)),
  altRuns: R.alt.alt && R.alt.fixed && R.alt.caseNow === true && /fixed build/.test(R.alt.bar) && R.alt.meta.verified && R.alt.meta.verified.ok,
  carry: R.official.alt === false && R.official.meta && R.official.meta.on === false,
  agent: R.agent.log.some(l => /search/.test(l)) && R.agent.log.some(l => /patch/.test(l)) && /Fixed in the copy/.test(R.agent.res),
  strobe: R.strobe.placeholder && R.strobe.streamingCreated === 0 && R.strobe.created === 1 && R.strobe.finalFrame && R.strobe.burst <= 3 && /frame 19/.test(R.strobe.last),
  loaderSafety: R.safety.alt === false && R.safety.meta && R.safety.meta.on === false && /missing/.test(R.safety.meta.off || ''),
  errors: errs.length === 0,
};
console.log(JSON.stringify({ R, errs }).slice(0, 7000));
for (const [k, v] of Object.entries(ok)) console.log((v ? 'PASS ' : 'FAIL ') + k);
console.log(Object.values(ok).every(Boolean) ? 'PASS p54' : 'FAIL p54');
