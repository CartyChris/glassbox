// Pass 70: Auto · smart must not count a model with no listed price as free on a provider that bills; on a free-key
// provider the same models are still called free. A stand-in cloud answers inside the browser at api.stub.test (a public-looking
// name: 127.0.0.1 would itself count as a free local server). Nothing leaves this machine.
// usage: node p70.mjs <url> [chromium|webkit]
import { chromium, webkit } from 'playwright';
const U = process.argv[2], E = process.argv[3] === 'webkit' ? webkit : chromium, cloud = [];
const b = await E.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.route(/:(8791|8792|8890|9137|8787|8000|8888|1234|11434|11435|8080|8321)\//, r => r.abort());
await ctx.route(u => u.hostname !== new URL(U).hostname, r => r.abort());
const H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
await ctx.route(u => u.hostname === 'api.stub.test', rt => { const q = rt.request();
  if (q.method() === 'OPTIONS') return rt.fulfill({ status: 204, headers: H });
  if (/\/models/.test(q.url())) return rt.fulfill({ status: 200, headers: H, contentType: 'application/json', body: '{"data":[{"id":"big-1"},{"id":"big-1-mini"}]}' });
  const bd = JSON.parse(q.postData() || '{}'); cloud.push(bd);
  const t = 'Reply from ' + bd.model + '. ' + 'It is a full sentence that says something. '.repeat(5);
  return rt.fulfill({ status: 200, headers: H, contentType: 'text/event-stream', body: 'data: ' + JSON.stringify({ choices: [{ delta: { content: t } }] }) + '\n\ndata: ' + JSON.stringify({ choices: [{ delta: {}, finish_reason: 'stop' }] }) + '\n\ndata: [DONE]\n\n' }); });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto(U); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(700);
const setup = freeTier => p.evaluate(freeTier => { PROVIDERS.forEach(x => { if (x.anonymous) x.on = false; });
  const o = PROVIDERS.find(x => x.id === 'openai'); Object.assign(o, { base: 'https://api.stub.test/v1', key: 'sk-test', on: true, viaBridge: false, freeTier, models: ['big-1', 'big-1-mini'], synced: [], custom: [], meta: {} }); rebuildProviderModels();
  TIER_OVERRIDE['openai/big-1'] = 'strong'; TIER_OVERRIDE['openai/big-1-mini'] = 'mid';
  OLLAMA_MODELS = []; mergeCatalog(); ASST.mode = 'chat'; ASST.native = 'text'; setPrimaryModel('openai/big-1'); settings.archModel = 'openai/big-1'; settings.buildModel = 'openai/big-1-mini'; ASST.model = ''; ASST.perMode = Object.assign({}, ASST.perMode, { chat: { model: '' } });
  OPS.fallback = { on: false }; OPS.rcache = false; SR59.rec = {}; SR59.extra = []; go('assistant'); achatNew('smart').model = 'auto/smart'; }, freeTier);
const send = async t => { const n = cloud.length; const r = await p.evaluate(async t => { await asstSend(t); const c = achat(), m = c.msgs[c.msgs.length - 1]; return { err: m.error || '', note: (m.tools || []).filter(x => x.name === 'Auto · smart').map(x => x.note).join() }; }, t);
  return Object.assign(r, { model: cloud.slice(n).filter(x => x.stream).map(x => x.model).join() }); };
const HARD = 'Debug this race condition and refactor the whole architecture step by step; prove it is correct. ' + 'Here is the code. '.repeat(120);
const R = {}, ok = {};
await setup(false); R.easy = await send('ok thanks'); R.hard = await send(HARD);
await setup(true); R.freeEasy = await send('ok thanks'); R.freeHard = await send(HARD);
ok.easy = !R.easy.err && R.easy.model === 'big-1-mini' && !!R.easy.note && !/free/.test(R.easy.note);
ok.hard = !R.hard.err && /^big-1(,big-1)*$/.test(R.hard.model) && !!R.hard.note && !/free/.test(R.hard.note);
ok.freeTier = [R.freeEasy, R.freeHard].every(x => !x.err && /→ free/.test(x.note));
ok.clean = errs.length === 0;
const pass = Object.values(ok).every(Boolean); if (!pass || process.env.V) console.log(JSON.stringify({ R, errs }, null, 1));
console.log((pass ? 'PASS' : 'FAIL') + ' p70 ' + (process.argv[3] || 'chromium') + ' ' + Object.entries(ok).map(([k, v]) => k + ':' + (v ? 'ok' : 'BAD')).join(' ')); await b.close(); process.exit(pass ? 0 : 1);
