// Pass 52 end to end. usage: node p52.mjs <url> [engine]
// A stand-in OpenAI-compatible server on 127.0.0.1:8894 plays the models: it answers S1 decision prompts with JSON, conversion
// prompts with ===FILE=== blocks, and records every request. GitHub is answered from fixtures; Chrome's built-in model is a stub
// that records its responseConstraint.
import { chromium, webkit } from 'playwright';
import http from 'node:http';
const [url = 'http://127.0.0.1:8839/GlassBox.html', eng = 'chromium'] = process.argv.slice(2);
const seen = [];
const sse = (r, text) => { r.writeHead(200, { 'Content-Type': 'text/event-stream' }); r.write('data: ' + JSON.stringify({ choices: [{ delta: { content: text } }] }) + '\n\n');
  r.write('data: ' + JSON.stringify({ choices: [{ delta: {}, finish_reason: 'stop' }], usage: { prompt_tokens: 4000, completion_tokens: 3000 } }) + '\n\n'); r.end('data: [DONE]\n\n'); };
const srv = http.createServer((q, r) => { r.setHeader('Access-Control-Allow-Origin', '*'); r.setHeader('Access-Control-Allow-Headers', '*'); r.setHeader('Access-Control-Allow-Methods', '*');
  if (q.method === 'OPTIONS') { r.writeHead(204); return r.end(); }
  if (/\/models/.test(q.url)) { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end('{"data":[{"id":"gpt-6-luna"}]}'); }
  let raw = ''; q.on('data', d => raw += d); q.on('end', () => { const b = JSON.parse(raw || '{}'); seen.push(b);
    const sys = String((b.messages || []).find(m => m.role === 'system')?.content || ''), user = String((b.messages || []).filter(m => m.role === 'user').pop()?.content || '');
    if (/System-1 decision model/.test(sys)) { const ids = [...user.matchAll(/^(\w+) \[(choice|score|yes_no)\]/gm)];
      const ans = {}; ids.forEach(([, id, t]) => { ans[id] = t === 'choice' ? { choice: /approve/.test(user) ? 'approve' : (user.match(/options: ([^|\n]+)/) || [])[1].trim(), confidence: 0.8 } : t === 'score' ? { score: 1, confidence: 0.6 } : { yes: 0.9, confidence: 0.9 }; });
      return sse(r, JSON.stringify({ answers: ans })); }
    if (/You convert and build software/.test(sys)) { const m = user.match(/===FILE: ([^=\n]+)===/);
      return sse(r, m ? '===FILE: ' + m[1].replace(/\.[^.]+$/, '') + '.py===\nprint("converted ' + m[1] + '")\n' : '===FILE: main.py===\nprint("built")\n===FILE: README.md===\nRun: python main.py\n'); }
    if (/You upgrade an existing project/.test(sys)) return sse(r, '===FILE: index.html===\n<!doctype html><title>Up</title><p>upgraded</p>\n');
    sse(r, 'OK'); }); });
await new Promise(res => srv.listen(8894, '127.0.0.1', res));
const b = await (eng === 'webkit' ? webkit : chromium).launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
await ctx.route(/api\.github\.com\/repos\/acme\/demo(\/|$)/, r => { const u = r.request().url();
  const body = /git\/trees/.test(u) ? { tree: [{ path: 'README.md', type: 'blob', size: 40 }, { path: 'src/game.js', type: 'blob', size: 60 }, { path: 'node_modules/x.js', type: 'blob', size: 10 }] } : { default_branch: 'main', description: 'A demo repo' };
  r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) }); });
await ctx.route(/raw\.githubusercontent\.com\/acme\/demo\//, r => r.fulfill({ status: 200, contentType: 'text/plain', headers: { 'access-control-allow-origin': '*' }, body: /README/.test(r.request().url()) ? '# Demo\nREADME-FIXTURE' : 'function tick(){ /* GAME-FIXTURE */ }' }));
if (process.env.GB48_LNA) await ctx.grantPermissions(['local-network-access']).catch(() => {});
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => { if (!/access control|Load failed|Failed to fetch|NetworkError/.test(e.message)) errs.push(e.message.slice(0, 200)); });
p.on('dialog', d => d.accept());
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {}
  // Chrome's built-in model, stubbed: it records what it was asked and answers within the schema
  window.__lm = [];
  window.LanguageModel = { availability: async () => 'available', params: async () => ({ defaultTopK: 3, maxTopK: 8, defaultTemperature: 1 }),
    create: async o => ({ contextWindow: 6144, inputQuota: 6144, destroy() {},
      prompt: async (t, opts) => { window.__lm.push({ t: String(t).slice(0, 200), sys: String(((o && o.initialPrompts) || [])[0]?.content || '').length, schema: opts && opts.responseConstraint }); const names = opts && opts.responseConstraint && opts.responseConstraint.properties.tool.enum; return JSON.stringify(names ? { tool: names[0], args: { query: 'x' } } : { answer: 'hi' }); },
      promptStreaming: () => new ReadableStream({ start(c) { c.enqueue('plain answer'); c.close(); } }) }) }; });
await p.goto(url); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'));
await p.evaluate(() => { const o = PROVIDERS.find(x => x.id === 'openai'); Object.assign(o, { base: 'http://127.0.0.1:8894/v1', key: 'sk-test', on: true, viaBridge: false, models: ['gpt-6-luna'] }); try { rebuildProviderModels(); } catch (_) {}
  settings.primaryModel = 'openai/gpt-6-luna'; });
const R = {};
// A — Install as app from a pasted page whose file has no extension
R.install = await p.evaluate(async () => { go('studio'); await new Promise(r => setTimeout(r, 600));
  WS.files = { RelayAstraGlassboxHarness: '<!doctype html><html><head><title>Relay console</title></head><body><h1>Relay</h1></body></html>' }; WS.active = 'RelayAstraGlassboxHarness'; WS.entry = 'RelayAstraGlassboxHarness'; renderStudio();
  await new Promise(r => setTimeout(r, 400)); const n0 = (WOS.apps || []).length; document.getElementById('stx-towebos').click(); await new Promise(r => setTimeout(r, 300));
  const a = (WOS.apps || []).slice(n0); return { added: a.length, name: a[0] && a[0].name, kind: a[0] && a[0].kind, py: __gb.isHtml52('main.py', 'print(1)'), frag: __gb.isHtml52('x', '<body><p>hi</p></body>') }; });
// C — references: a GitHub repo and pasted text
R.refs = await p.evaluate(async () => { go('studio'); await new Promise(r => setTimeout(r, 500)); const inp = document.getElementById('stc52-ref'); inp.value = 'acme/demo'; document.getElementById('stc52-refadd').click();
  const t = Date.now(); while (Date.now() - t < 8000 && !STC52.refs.some(r => r.kind === 'github')) await new Promise(r => setTimeout(r, 100));
  const i2 = document.getElementById('stc52-ref'); i2.value = 'Use a fixed timestep of 16 ms.'; document.getElementById('stc52-refadd').click(); await new Promise(r => setTimeout(r, 300));
  const g = STC52.refs.find(r => r.kind === 'github'); return { n: STC52.refs.length, gh: g ? g.label : '', readme: g ? /README-FIXTURE/.test(g.text) : false, src: g ? /GAME-FIXTURE/.test(g.text) : false, nm: g ? /node_modules/.test(g.text.split('Files')[1].split('\n')[0]) : null }; });
// B — convert two files to Python, then build something new
R.convert = await p.evaluate(async () => { WS.files = { 'index.html': '<!doctype html><title>T</title><script src="app.js"></script>', 'app.js': 'let score=0;' }; WS.entry = 'index.html'; WS.active = 'index.html'; renderStudio(); await new Promise(r => setTimeout(r, 400));
  STC52.lang = 'python'; STC52.mode = 'convert'; STC52.cap = 0; saveStc52(); stc52Paint(); pickers.stc52.set('openai/gpt-6-luna');
  document.getElementById('stc52-go').click(); const t = Date.now(); await new Promise(r => setTimeout(r, 300)); while (STC52_RUN && Date.now() - t < 20000) await new Promise(r => setTimeout(r, 100));
  const out = STC52_OUT ? Object.keys(STC52_OUT.files) : []; document.getElementById('stc52-add').click(); await new Promise(r => setTimeout(r, 200));
  return { out, added: Object.keys(WS.files).filter(k => /^converted-python\//.test(k)), status: document.getElementById('stc52-status') && document.getElementById('stc52-status').textContent }; });
R.convertBodies = seen.filter(x => /You convert and build/.test(String((x.messages || [])[0]?.content || ''))).map(x => ({ refs: /REFERENCES THE PERSON ADDED/.test(x.messages[1].content), gh: /GAME-FIXTURE/.test(x.messages[1].content), target: /Python 3/.test(x.messages[0].content) }));
// the spending limit: a priced model stops after the first file
R.cap = await p.evaluate(async () => { CATMAP.set('openai/gpt-6-luna', Object.assign({}, CATMAP.get('openai/gpt-6-luna') || { id: 'openai/gpt-6-luna' }, { pricing: { prompt: '0.00001', completion: '0.00002' } }));
  STC52_OUT = null; STC52.cap = 0.05; saveStc52(); stc52Paint(); pickers.stc52.set('openai/gpt-6-luna'); document.getElementById('stc52-go').click();
  const t = Date.now(); await new Promise(r => setTimeout(r, 300)); while (STC52_RUN && Date.now() - t < 20000) await new Promise(r => setTimeout(r, 100));
  return { files: STC52_OUT ? Object.keys(STC52_OUT.files).length : 0, log: STC52_OUT ? STC52_OUT.log : [], spent: STC52_OUT ? STC52_OUT.spent : 0 }; });
R.build = await p.evaluate(async () => { CATMAP.delete('openai/gpt-6-luna'); STC52_OUT = null; STC52.cap = 0; STC52.mode = 'build'; STC52.lang = 'pygame'; saveStc52(); stc52Paint(); pickers.stc52.set('openai/gpt-6-luna');
  document.getElementById('stc52-desc').value = 'a tiny snake game'; document.getElementById('stc52-go').click();
  const t = Date.now(); await new Promise(r => setTimeout(r, 300)); while (STC52_RUN && Date.now() - t < 20000) await new Promise(r => setTimeout(r, 100)); return STC52_OUT ? Object.keys(STC52_OUT.files) : []; });
// Upgrade with AI carries the references too
R.upgrade = await p.evaluate(async () => { WS.files = { 'index.html': '<!doctype html><title>T</title><p>old</p>' }; renderStudio(); await new Promise(r => setTimeout(r, 300)); __gb.STX49.model = 'openai/gpt-6-luna'; stx49Paint();
  document.getElementById('stx-prompt').value = 'make it say upgraded'; document.getElementById('stx-go').click(); const t = Date.now(); while (!__gb.STX.cand && Date.now() - t < 15000) await new Promise(r => setTimeout(r, 100));
  __gb.STX49.model = ''; return !!__gb.STX.cand; });
R.upgradeRefs = seen.some(x => /You upgrade an existing project/.test(String((x.messages || [])[0]?.content || '')) && /REFERENCES THE PERSON ADDED/.test(x.messages[1].content));
// D — small models: the Agent prompt is small, and Chrome's model answers within a schema
R.small = await p.evaluate(async () => { const keep = ASST.perMode && ASST.perMode[ASST.mode] && ASST.perMode[ASST.mode].model;
  const full = asstSystem().length; ASST.perMode = ASST.perMode || {}; ASST.perMode[ASST.mode] = Object.assign({}, ASST.perMode[ASST.mode], { model: 'browser/gemini-nano' });
  const small = asstSystem(); const cfgModel = asstCfg().model;
  const acc = await streamComplete({ model: 'browser/gemini-nano', messages: [{ role: 'system', content: small }, { role: 'user', content: 'find the weather' }], _sm52: true, _sm52tools: TC52_LAST.slice() }, null, null, 'p52');
  ASST.perMode[ASST.mode].model = keep; return { cfgModel, full, small: small.length, hasSmallTools: /TOOLS \(use one only when you need it\)/.test(small), content: acc.content, lm: window.__lm.slice(-1)[0], isSmall: [__gb.sm52Small('browser/gemini-nano'), __gb.sm52Small('ollama/qwen3:4b'), __gb.sm52Small('openai/gpt-6-luna'), __gb.sm52Small('ollama/gemma3n:e2b')] }; });
// E — the S1 Harness tab: the app loads with GlassBox's providers; a decision through the bridge is answered and recorded
R.s1h = await p.evaluate(async () => { localStorage.removeItem('s1m.settings'); go('sharness'); await new Promise(r => setTimeout(r, 2500));
  const f = document.getElementById('s1h52-frame'); let set = {}; try { set = JSON.parse(localStorage.getItem('s1m.settings') || '{}'); } catch (_) {}
  return { frame: !!f, s1: set.s1 && set.s1.provider, s2: set.s2 && set.s2.provider }; });
const fr = p.frames().find(f => f !== p.mainFrame() && /S1 Harness Mobile/.test(f.name() + '') || (f.parentFrame() === p.mainFrame() && f !== p.mainFrame()));
await p.waitForTimeout(1500);
const frames = p.frames().filter(f => f.parentFrame() === p.mainFrame());
let s1f = null; for (const f of frames) { try { if (await f.evaluate(() => document.title === 'S1 Harness Mobile')) { s1f = f; break; } } catch (_) {} }
R.s1hFrame = !!s1f;
if (s1f) {
  R.s1hProviders = await s1f.evaluate(() => { const h = document.documentElement.innerHTML; return [h.includes('GlassBox (any model in GlassBox)'), h.includes('GlassBox as an S1')]; }).catch(e => 'ERR ' + e.message);
  R.s1hDecide = await s1f.evaluate(async () => { const r = await fetch('https://glassbox.invalid/v1/decisions', { method: 'POST', body: JSON.stringify({ input: 'Refund of $40, within 30 days', questions: [{ id: 'q1', type: 'choice', question: 'Decide this refund', options: [{ name: 'approve' }, { name: 'reject' }] }, { id: 'q2', type: 'yes_no', question: 'Is it risky?' }] }) }); return { status: r.status, j: await r.json() }; }).catch(e => 'ERR ' + e.message);
  R.s1hWall = await s1f.evaluate(async () => { let parentRead = 'blocked'; try { parentRead = typeof parent.document.title; } catch (_) {}
    const seen = JSON.parse(localStorage.getItem('s1m.settings') || '{}'); localStorage.setItem('s1m.p52probe', 'kept'); localStorage.setItem('gb.p52evil', 'x');
    parent.postMessage({ __gb52ls: 1, k: 'gb.p52evil', v: 'x' }, '*'); await new Promise(r => setTimeout(r, 300));
    return { parentRead, origin: location.origin, seenS1: seen.s1 && seen.s1.provider }; }).catch(e => 'ERR ' + e.message);
  R.s1hWallParent = await p.evaluate(() => { const r = { kept: localStorage.getItem('s1m.p52probe'), evil: localStorage.getItem('gb.p52evil'), sandbox: document.getElementById('s1h52-frame').getAttribute('sandbox') }; localStorage.removeItem('s1m.p52probe'); return r; });
  R.s1hChat = await s1f.evaluate(async () => { const r = await fetch('https://glassbox.invalid/v1/chat/completions', { method: 'POST', body: JSON.stringify({ model: '', messages: [{ role: 'user', content: 'hello' }] }) }); return (await r.json()).choices[0].message.content; }).catch(e => 'ERR ' + e.message);
}
// F — the Decision Lab: star, run, change the expected answer, run again
R.lab = await p.evaluate(async () => { go('declab'); await new Promise(r => setTimeout(r, 300)); const out = { logged: __gb.DL52.log.length };
  const star = document.querySelector('[data-dl52star]'); if (star) star.click(); await new Promise(r => setTimeout(r, 200)); out.golden = __gb.DL52.golden.length;
  pickers.dl52.set('openai/gpt-6-luna'); document.getElementById('dl52-run').click(); let t = Date.now(); await new Promise(r => setTimeout(r, 200)); while (document.getElementById('dl52-run').textContent.includes('Stop') && Date.now() - t < 15000) await new Promise(r => setTimeout(r, 100));
  const r1 = __gb.DL52.runs[__gb.DL52.runs.length - 1]; out.run1 = r1 && { agree: r1.score.agree, verdict: r1.verdict.state };
  const sel = document.querySelector('[data-dl52exp]'); if (sel) { const other = [...sel.options].find(o => o.value !== sel.value); sel.value = other.value; sel.dispatchEvent(new Event('change')); }
  pickers.dl52.set('openai/gpt-6-luna'); document.getElementById('dl52-run').click(); t = Date.now(); await new Promise(r => setTimeout(r, 200)); while (document.getElementById('dl52-run').textContent.includes('Stop') && Date.now() - t < 15000) await new Promise(r => setTimeout(r, 100));
  const r2 = __gb.DL52.runs[__gb.DL52.runs.length - 1]; out.run2 = r2 && { agree: r2.score.agree, verdict: r2.verdict.state, why: r2.verdict.why }; return out; });
// G — an update that dropped a setting: it is put back, and the health check reports
await p.evaluate(async () => { UPD52_T = Date.now() + 1e12; store.set('build52', 'old-build-0000'); await IDB.set('snap52', { build: 'old-build-0000', at: Date.now(), keys: { 'gb.lost52test': JSON.stringify({ kept: true }) } }); });
await p.reload(); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'), null, { timeout: 60000 });
// the restore reloads the page once on purpose; read the report from the page that stays
const readUpdate = () => p.evaluate(async () => { const t = Date.now(); while (!store.get('upd52report', null) && Date.now() - t < 60000) await new Promise(r => setTimeout(r, 500));
  const rep = store.get('upd52report', null); return { restored: localStorage.getItem('gb.lost52test'), rep: rep && { from: rep.from, restored: rep.restored, passed: rep.passed, total: rep.total, failed: rep.failed.length, settings: rep.mine.settings }, build: store.get('build52', '') === APP_BUILD }; });
for (let i = 0; i < 4 && !R.update; i++) { try { R.update = await readUpdate(); } catch (e) { if (!/context was destroyed|navigation/i.test(e.message)) throw e; await p.waitForLoadState('load'); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'), null, { timeout: 60000 }); } }
await b.close(); srv.close();
const ok = {
  install: R.install.added === 1 && R.install.name === 'Relay console' && R.install.kind === 'single' && R.install.py === false && R.install.frag === true,
  references: R.refs.n === 2 && R.refs.readme && R.refs.src && R.refs.nm === true,
  convert: R.convert.out.join() === 'index.py,app.py' && R.convert.added.length === 2 && R.convertBodies.length >= 2 && R.convertBodies.every(x => x.refs && x.gh && x.target),
  spendingLimit: R.cap.files === 1 && R.cap.log.some(l => /stopped before/.test(l)),
  build: R.build.includes('main.py') && R.build.includes('README.md'),
  upgradeRefs: R.upgrade && R.upgradeRefs,
  smallModel: R.small.cfgModel === 'browser/gemini-nano' && R.small.hasSmallTools && R.small.small < R.small.full * 0.7 && /===USE TOOL===/.test(R.small.content) && R.small.lm && R.small.lm.schema && Array.isArray(R.small.lm.schema.properties.tool.enum) && R.small.isSmall.join() === 'true,true,false,true',
  s1Wall: R.s1hWall && R.s1hWall.parentRead === 'blocked' && R.s1hWall.origin === 'null' && R.s1hWall.seenS1 === 'gbs1' && R.s1hWallParent.kept === 'kept' && R.s1hWallParent.evil === null && !/allow-same-origin/.test(R.s1hWallParent.sandbox),
  s1Harness: R.s1h.frame && R.s1h.s1 === 'gbs1' && R.s1h.s2 === 'glassbox' && R.s1hFrame && Array.isArray(R.s1hProviders) && R.s1hProviders.every(Boolean) &&
    R.s1hDecide && R.s1hDecide.status === 200 && R.s1hDecide.j.answers.q1.choice === 'approve' && R.s1hDecide.j.answers.q2.probabilities.yes === 0.9 && R.s1hChat === 'OK',
  decisionLab: R.lab.logged >= 2 && R.lab.golden === 1 && R.lab.run1 && R.lab.run1.agree === 1 && R.lab.run1.verdict === 'first' && R.lab.run2 && R.lab.run2.agree === 0 && R.lab.run2.verdict === 'worse',
  update: R.update.restored === '{"kept":true}' && R.update.rep && R.update.rep.from === 'old-build-0000' && R.update.rep.restored === 1 && R.update.rep.total > 500 && R.update.build,
  errors: !errs.length,
};
console.log(JSON.stringify({ R, errs }).slice(0, 5000));
for (const [k, v] of Object.entries(ok)) console.log((v ? 'PASS ' : 'FAIL ') + k);
console.log(Object.values(ok).every(Boolean) ? 'PASS p52' : 'FAIL p52');
