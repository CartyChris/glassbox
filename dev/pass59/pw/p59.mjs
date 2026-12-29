// Pass 59 end to end: long chats go as notes (rules and figures kept, newest word for word, the chat on screen untouched),
// notes written in the background by a helper, a dead helper harmless, nothing from a device chat reaching the cloud unless
// allowed, an over-long message read in parts; Auto · smart picking and moving on; Flows side by side, retrying, using a
// backup model and resuming. A stand-in server on 127.0.0.1:8899 plays the cloud; Ollama's port is answered by the test.
// usage: node p59.mjs <url> [chromium|webkit]
import http from 'node:http'; import { chromium, webkit } from 'playwright';
const U = process.argv[2] || 'http://127.0.0.1:8839/GlassBox.html', E = process.argv[3] === 'webkit' ? webkit : chromium;
const cloud = [], S = { helper: 'ok', fail: {}, slow: 0, live: 0, maxLive: 0 };
const sysOf = b => (b.messages || []).filter(m => m.role === 'system').map(m => m.content).join('\n');
const sse = (r, text) => { r.writeHead(200, { 'Content-Type': 'text/event-stream' }); r.write('data: ' + JSON.stringify({ choices: [{ delta: { content: text } }] }) + '\n\n');
  r.write('data: ' + JSON.stringify({ choices: [{ delta: {}, finish_reason: 'stop' }], usage: { prompt_tokens: 100, completion_tokens: 60 } }) + '\n\n'); r.end('data: [DONE]\n\n'); };
const NOTES = 'GOAL\nPlan the Kyoto trip (helper notes).\nDECIDED\nStay four nights near the river.\nOPEN\nWhich day to visit Nara.';
const srv = http.createServer((q, r) => { r.setHeader('Access-Control-Allow-Origin', '*'); r.setHeader('Access-Control-Allow-Headers', '*'); r.setHeader('Access-Control-Allow-Methods', '*');
  if (q.method === 'OPTIONS') { r.writeHead(204); return r.end(); }
  if (/\/models/.test(q.url)) { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end('{"data":[{"id":"big-1"},{"id":"big-1-mini"}]}'); }
  let raw = ''; q.on('data', d => raw += d); q.on('end', async () => { const b = JSON.parse(raw || '{}'); cloud.push(b); const sys = sysOf(b);
    S.live++; S.maxLive = Math.max(S.maxLive, S.live); if (S.slow) await new Promise(z => setTimeout(z, S.slow)); S.live--;
    const f = S.fail[b.model]; if (f > 0) { S.fail[b.model]--; r.writeHead(500); return r.end('{"error":{"message":"down"}}'); }
    if (/running notes of a conversation/.test(sys)) { if (S.helper === 'dead') { r.writeHead(500); return r.end('{"error":{"message":"helper down"}}'); } return sse(r, NOTES); }
    if (/You read one part/.test(sys)) return sse(r, /NEEDLE/.test(JSON.stringify(b.messages[1])) ? 'The vault code is NEEDLE-7741.' : 'NONE');
    if (b.stream) return sse(r, 'Reply from ' + b.model + '. ' + 'It is a full sentence that says something. '.repeat(5));
    r.writeHead(200, { 'Content-Type': 'application/json' }); r.end(JSON.stringify({ choices: [{ message: { role: 'assistant', content: 'Reply (whole) from ' + b.model }, finish_reason: 'stop' }], usage: {} })); }); });
await new Promise(z => srv.listen(8899, '127.0.0.1', z));
const b = await E.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); if (process.env.GB48_LNA) await ctx.grantPermissions(['local-network-access']).catch(() => {});
await ctx.route(/:(8791|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
const local = [];
await ctx.route(/:11434\//, async rt => { const q = rt.request(), u = q.url(); const H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' };
  if (q.method() === 'OPTIONS') return rt.fulfill({ status: 204, headers: H });
  if (/api\/tags/.test(u)) return rt.fulfill({ status: 200, headers: H, contentType: 'application/json', body: '{"models":[{"name":"tiny:3b"}]}' });
  if (/api\/show/.test(u)) return rt.fulfill({ status: 200, headers: H, contentType: 'application/json', body: JSON.stringify({ model_info: { 'q.context_length': 8192 }, parameters: 'num_ctx 8192' }) });
  if (/chat\/completions/.test(u)) { const bd = JSON.parse(q.postData() || '{}'); local.push(bd); const sys = sysOf(bd); const t = /running notes/.test(sys) ? NOTES.replace('helper', 'device') : /You read one part/.test(sys) ? (/NEEDLE/.test(JSON.stringify(bd.messages[1])) ? 'The vault code is NEEDLE-7741.' : 'NONE') : 'Local reply. ' + 'It says something useful here. '.repeat(6);
    return rt.fulfill({ status: 200, headers: H, contentType: 'text/event-stream', body: 'data: ' + JSON.stringify({ choices: [{ delta: { content: t } }] }) + '\n\ndata: ' + JSON.stringify({ choices: [{ delta: {}, finish_reason: 'stop' }] }) + '\n\ndata: [DONE]\n\n' }); }
  return rt.fulfill({ status: 200, headers: H, contentType: 'application/json', body: '{}' }); });
// nothing leaves this machine: a live model list landing mid-run rebuilds the catalog and makes results depend on the network
await ctx.route(u => u.hostname !== new URL(U).hostname && !/^(127\.0\.0\.1|localhost|\[::1\])$/.test(u.hostname), r => r.abort());
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
const boot = async () => { await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(700); };
const setup = () => p.evaluate(() => { const o = PROVIDERS.find(x => x.id === 'openai'); Object.assign(o, { base: 'http://127.0.0.1:8899/v1', key: 'sk-test', on: true, viaBridge: false, models: ['big-1', 'big-1-mini'] });
  // price and window go on the provider, not on the built catalog rows, so a later catalog rebuild keeps them
  o.meta = Object.fromEntries([['big-1', '0.000005', '0.00002'], ['big-1-mini', '0.0000003', '0.0000012']].map(([m, prompt, completion]) => [m, { context_length: 128000, pricing: { prompt, completion } }])); rebuildProviderModels();
  OLLAMA_MODELS = [{ id: 'ollama/tiny:3b', name: 'tiny', _local: true, _paramsB: 3, pricing: { prompt: '0', completion: '0' }, context_length: null }]; mergeCatalog();
  CX59_WAIT.ms = 150; ASST.mode = 'chat'; ASST.native = 'text'; setPrimaryModel('openai/big-1'); ASST.perMode = Object.assign({}, ASST.perMode, { chat: { model: '' } }); OPS.fallback = { on: false }; OPS.rcache = false; go('assistant'); });
await p.goto(U); await boot(); await setup();
const R = {}, ok = {};
const longChat = (model, n = 44) => p.evaluate(([model, n]) => { const salt = Math.random().toString(36).slice(2, 8); const c = achatNew('trip'); c.model = model; for (let i = 0; i < n; i++) c.msgs.push({ role: i % 2 ? 'assistant' : 'user', ts: nowISO(), content: i === 0 ? 'Plan a trip to Kyoto. Never suggest flights after 9pm. The budget is $4,250 and the booking page is https://trips.test/kyoto/77.' : (i === 9 ? 'The ryokan called Hoshinoya quoted 38,500 yen for the garden suite with breakfast.' : 'Turn ' + i + ' ' + salt + ' ') + ' talk about temples and gardens and trains.'.repeat(24) }); renderAsst(); return c.msgs.length; }, [model, n]);
const send = t => p.evaluate(async t => { await asstSend(t); const c = achat(), m = c.msgs[c.msgs.length - 1]; return { err: m.error || '', content: String(m.content).slice(0, 80), tools: (m.tools || []).map(x => x.name + ': ' + x.note), n: c.msgs.length, first: String(c.msgs[0].content).slice(0, 40) }; }, t);
const chats = a => a.filter(x => x.stream && !/running notes|You read one part/.test(sysOf(x)));
const text = x => x.messages.map(m => typeof m.content === 'string' ? m.content : JSON.stringify(m.content)).join('\n');
const settle = () => p.waitForFunction(() => !CX59_JOB.ctl, null, { timeout: 15000 }).catch(() => {});

// 1 · a long cloud chat: first turn by plain extraction, then the helper's notes
await longChat('openai/big-1');
R.a = await send('What did the ryokan Hoshinoya quote for the garden suite?'); const w1 = chats(cloud).pop(); await settle();
R.helper = cloud.filter(x => /running notes/.test(sysOf(x))).map(x => x.model);
R.b = await send('And which day was left open?'); const w2 = chats(cloud).pop(); await settle();
const nb = w => w.messages.filter(m => m.role !== 'system');
R.w1 = { n: nb(w1).length, roles: nb(w1).slice(0, 3).map(m => m.role).join(), rule: /Never suggest flights after 9pm/.test(text(w1)), cost: /\$4,250/.test(text(w1)), link: /trips\.test\/kyoto\/77/.test(text(w1)), last: nb(w1).pop().content.slice(-60), recall: /EXACT PASSAGES[\s\S]*38,500 yen/.test(nb(w1).pop().content) };
R.w2 = { helper: /helper notes/.test(text(w2)), rule: /Never suggest flights after 9pm/.test(text(w2)), link: /trips\.test\/kyoto\/77/.test(text(w2)), alt: nb(w2).every((m, i, a) => !i || m.role !== a[i - 1].role) };
ok.memory = !R.a.err && R.a.n === 46 && R.a.first.startsWith('Plan a trip') && R.w1.n <= 21 && R.w1.roles.startsWith('user') && R.w1.rule && R.w1.cost && R.w1.link && R.w1.recall && /earlier messages sent as notes/.test(R.a.tools.join()) &&
  R.helper.length >= 1 && R.helper.every(m => m === 'big-1-mini') && R.w2.helper && R.w2.rule && R.w2.link && R.w2.alt;
// the start of the prompt stays the same from turn to turn (provider caches)
R.c = await send('Thanks — and the temples?'); const w3 = chats(cloud).pop(); await settle();
ok.stable = JSON.stringify(nb(w2).slice(0, -1)) === JSON.stringify(nb(w3).slice(0, nb(w2).length - 1));
// 2 · a dead helper never breaks a turn
S.helper = 'dead'; await longChat('openai/big-1', 46); R.d = await send('Go on.'); await settle(); R.d2 = await send('Go on again.'); await settle();
ok.dead = !R.d.err && !R.d2.err && /plain extraction/.test(R.d2.tools.join()); S.helper = 'ok';
// 3 · a chat with a model on this device: nothing reaches the cloud, even with a cloud helper chosen; then allowed
await p.evaluate(() => { CX59.helper = 'model'; CX59.model = 'openai/big-1-mini'; CX59.cloudForLocal = false; });
let c0 = cloud.length; await longChat('ollama/tiny:3b'); R.l1 = await send('Summarise the plan.'); await settle(); await send('More.'); await settle();
R.leak = cloud.length - c0; const lw = chats(local).pop();
R.lw = lw ? { chars: text(lw).length, rule: /Never suggest flights/.test(text(lw)) } : null;
await p.evaluate(() => { CX59.cloudForLocal = true; }); await longChat('ollama/tiny:3b', 48); await send('Summarise again.'); await settle();
R.allowed = cloud.slice(c0).filter(x => /running notes/.test(sysOf(x))).length;
ok.privacy = !R.l1.err && R.leak === 0 && R.lw && R.lw.rule && R.lw.chars < 8192 * 3.6 && R.allowed === 1;
// 4 · one message far bigger than the window is read in parts by the device itself
await p.evaluate(() => { CX59.helper = 'auto'; CX59.cloudForLocal = false; const c = achatNew('big'); c.model = 'ollama/tiny:3b'; });
c0 = cloud.length; const l0 = local.length; R.big = await send('What is the vault code in this log?\n' + 'line of ordinary log text with nothing in it. '.repeat(900) + ' secret NEEDLE-7741 marker ' + 'more ordinary log text goes on here. '.repeat(900));
const bw = chats(local).pop(); R.bigw = { parts: local.slice(l0).filter(x => /You read one part/.test(sysOf(x))).length, needle: /vault code is NEEDLE-7741/.test(text(bw)), chars: text(bw).length, shown: R.big.n };
ok.big = !R.big.err && R.bigw.parts >= 3 && R.bigw.needle && R.bigw.chars < 8192 * 3.6 && cloud.length === c0;
// 5 · Auto · smart
await p.evaluate(() => { TIER_OVERRIDE['openai/big-1'] = 'frontier'; TIER_OVERRIDE['openai/big-1-mini'] = 'mid'; settings.archModel = 'openai/big-1'; settings.buildModel = 'openai/big-1-mini'; ASST.model = ''; OLLAMA_MODELS = []; mergeCatalog();
  PROVIDERS.forEach(p => { if (p.anonymous) p.on = false; }); achatNew('smart').model = 'auto/smart'; });
R.s1 = await send('hi there'); const m1 = chats(cloud).pop().model;
R.s2 = await send('Debug this race condition and refactor the whole architecture step by step; prove it is correct. ' + 'Here is the code. '.repeat(120)); const m2 = chats(cloud).pop().model;
S.fail['big-1-mini'] = 9; R.s3 = await send('ok thanks'); S.fail = {}; const m3 = chats(cloud).pop().model;
R.smart = { m1, m2, m3, listed: await p.evaluate(() => CATALOG[1].id), badge: await p.evaluate(() => modelBadge('auto/smart').label) };
ok.smart = m1 === 'big-1-mini' && m2 === 'big-1' && m3 === 'big-1' && !R.s3.err && /Auto · smart/.test(R.s2.tools.join()) && /after big-1-mini/.test(R.s3.tools.join()) && R.smart.listed === 'auto/smart';
if (!ok.smart) console.log('smart scenario failed', JSON.stringify({ smart: R.smart, s1: R.s1, s2: R.s2, s3: R.s3 }));
// 6 · Flows
S.slow = 250; S.maxLive = 0;
R.flow = await p.evaluate(async () => { const f = flow53New('t'); const t = flow53AddNode(f, 'n8n-nodes-base.manualTrigger', 0, 0), A = flow53AddNode(f, 'glassbox.model', 200, 0, { model: 'openai/big-1', prompt: 'a' }, 'A'), B = flow53AddNode(f, 'glassbox.model', 200, 100, { model: 'openai/big-1', prompt: 'b' }, 'B'), C = flow53AddNode(f, 'glassbox.model', 200, 200, { model: 'openai/big-1', prompt: 'c' }, 'C'), M = flow53AddNode(f, 'n8n-nodes-base.merge', 400, 100, {}, 'M');
  [A, B, C].forEach(n => { flow53Connect(f, t.name, n.name); flow53Connect(f, n.name, 'M'); }); FLOW53.flows.push(f); FLOW53.ui.flow = f.id; go('flows'); await new Promise(r => setTimeout(r, 300)); const r = await flow53Run(f); return { st: r.status, n: r.nodes.M && r.nodes.M.n, id: f.id }; });
R.flow.maxLive = S.maxLive; S.slow = 0;
S.fail['big-1'] = 2; // B fails twice, then works; then its backup; then fail and resume
R.flow2 = await p.evaluate(async () => { const f = flow53New('r'); const t = flow53AddNode(f, 'n8n-nodes-base.manualTrigger', 0, 0), A = flow53AddNode(f, 'glassbox.model', 200, 0, { model: 'openai/big-1', prompt: 'a' }, 'A'); A.retryOnFail = true; A.maxTries = 3; A.waitBetweenTries = 10; flow53Connect(f, t.name, 'A'); const r = await flow53Run(f);
  const n8 = flow53FromN8n(JSON.stringify(flow53ToN8n(f))); return { st: r.status, tries: r.nodes.A.tries, keeps: n8.nodes.find(n => n.name === 'A').maxTries }; });
S.fail['big-1'] = 9;
R.flow3 = await p.evaluate(async () => { const f = flow53New('b'); const t = flow53AddNode(f, 'n8n-nodes-base.manualTrigger', 0, 0), A = flow53AddNode(f, 'glassbox.model', 200, 0, { model: 'openai/big-1', prompt: 'a' }, 'A'); A.backupModel = 'openai/big-1-mini'; flow53Connect(f, t.name, 'A'); const r = await flow53Run(f); return { st: r.status, by: r.nodes.A.backup }; });
S.fail = { 'big-1-mini': 9 };
R.flow4 = await p.evaluate(async () => { const f = flow53New('s'); const t = flow53AddNode(f, 'n8n-nodes-base.manualTrigger', 0, 0), A = flow53AddNode(f, 'glassbox.model', 200, 0, { model: 'openai/big-1', prompt: 'a' }, 'A'), B = flow53AddNode(f, 'glassbox.model', 400, 0, { model: 'openai/big-1-mini', prompt: '{{ $json.text }}' }, 'B'); flow53Connect(f, t.name, 'A'); flow53Connect(f, 'A', 'B'); FLOW53.flows.push(f); FLOW53.ui.flow = f.id; flow53PaintShell(); window.__f = f; const r = await flow53Run(f); await new Promise(z => setTimeout(z, 150)); return { st: r.status, btn: !document.getElementById('f53-resume').hidden }; });
S.fail = {}; const cr = cloud.length; await p.click('#f53-resume'); await p.waitForFunction(() => window.__f.lastRun && window.__f.lastRun.status === 'done', null, { timeout: 10000 }).catch(() => {});
R.flow4.after = await p.evaluate(() => window.__f.lastRun.status); R.flow4.calls = cloud.slice(cr).map(x => x.model);
R.flow5 = await p.evaluate(async () => { const f = flow53New('c'); const t = flow53AddNode(f, 'n8n-nodes-base.manualTrigger', 0, 0), C = flow53AddNode(f, 'glassbox.condense', 200, 0, { words: 40, keep: '', model: 'openai/big-1-mini' }, 'C'); flow53Connect(f, t.name, 'C'); const r = await flow53Run(f, { input: { text: 'Some long text. '.repeat(200) } }); return { st: r.status, p: r.nodes.C.preview.slice(0, 60) }; });
// the editor's failure settings
R.ed = await p.evaluate(async () => { FV53.sel = 'B'; flow53PaintNow(); await new Promise(r => setTimeout(r, 100)); const s = document.getElementById('f59-tries'); s.value = '3'; s.onchange(); const so = document.getElementById('f59-soft'); so.checked = true; so.onchange(); const n = window.__f.nodes.find(x => x.name === 'B'); return { r: n.retryOnFail, m: n.maxTries, e: n.onError }; });
ok.flows = R.flow.st === 'done' && R.flow.n === 3 && R.flow.maxLive >= 3 && R.flow2.st === 'done' && R.flow2.tries === 3 && R.flow2.keeps === 3 && R.flow3.st === 'done' && R.flow3.by === 'openai/big-1-mini' && R.flow4.st === 'failed' && R.flow4.btn && R.flow4.after === 'done' && R.flow4.calls.join() === 'big-1-mini' && R.flow5.st === 'done' && R.ed.r && R.ed.m === 3 && R.ed.e === 'continueRegularOutput';
// 7 · the chip and the settings, on a wide screen and a phone
await p.evaluate(() => { go('assistant'); ACHAT = ACHATS.find(c => c.title === 'trip').id; renderAsst(); }); await p.waitForTimeout(300); await p.click('[data-t40s="cx59"]'); await p.waitForTimeout(300);
R.ui = await p.evaluate(() => ({ open: !!(document.getElementById('cx59-details') || {}).open, helper: !!document.getElementById('cx59-helper'), notes: /Notes for this chat/.test((document.getElementById('cx59-box') || {}).textContent || '') }));
await p.selectOption('#cx59-helper', 'device'); await p.check('#cx59-cloud'); await p.waitForTimeout(700);
await p.screenshot({ path: './shot59-memory-' + (process.argv[3] || 'chromium') + '.png' });
await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400); R.ui.over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
await p.reload(); await boot(); R.ui.kept = await p.evaluate(() => [CX59.helper, CX59.cloudForLocal, [...CX59_MEM.values()].some(x => x.by !== 'extract')]);
ok.ui = R.ui.open && R.ui.helper && R.ui.notes && R.ui.over <= 0 && R.ui.kept.join() === 'device,true,true';
ok.clean = errs.length === 0;
const pass = Object.values(ok).every(Boolean); if (!pass || process.env.V) console.log(JSON.stringify({ R, errs }, null, 1));
console.log((pass ? 'PASS' : 'FAIL') + ' p59 ' + (process.argv[3] || 'chromium') + ' ' + Object.entries(ok).map(([k, v]) => k + ':' + (v ? 'ok' : 'BAD')).join(' ')); await b.close(); srv.close(); process.exit(pass ? 0 : 1);
