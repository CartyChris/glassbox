// pass 63: what each model is really sent when a picture is attached, MagicPath renewal, Juice-1 references, Gemini Nano's reasons.
// usage: node p63.mjs <url> <chromium|webkit>   (every provider is mocked; nothing leaves this computer)
import { chromium, webkit } from 'playwright';
const U = process.argv[2] || 'http://127.0.0.1:8839/GlassBox.html', E = process.argv[3] || 'chromium', SP = (process.env.TMPDIR || '/tmp') + '/';
let fail = 0; const ok = (n, v, x) => { if (!v) fail++; console.log((v ? 'ok  ' : 'BAD ') + n + (!v && x !== undefined ? '  ' + JSON.stringify(x).slice(0, 700) : '')); };
const b = await (E === 'webkit' ? webkit : chromium).launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
const juice = []; let polls = 0; const GEN = 'gen_' + 'A1b2C3d4E5f6G7h8I9j0K1l2';
await ctx.route(/\/api\/proxy\?url=/, async r => {
  const u = decodeURIComponent(r.request().url().split('url=')[1]), json = (o, s) => r.fulfill({ status: s || 200, contentType: 'application/json', body: JSON.stringify(o) });
  if (r.request().method() === 'POST' && /\/generations$/.test(u)) { const t = r.request().postData() || ''; juice.push({ len: t.length, body: JSON.parse(t) }); return json({ id: GEN, status: 'pending' }, 201); }
  if (/include=artifacts/.test(u)) return json({ id: GEN, status: 'completed', artifacts: { html: '<!doctype html><html><body><header>H</header><main><section>Page ' + juice.length + '</section></main></body></html>' } });
  polls++; return json({ id: GEN, status: 'completed', stages: {} });
});
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => { if (!/insecure|sandboxed/.test(e.message)) errs.push(e.message); });
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto(U); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(1200);

await p.evaluate(() => {
  API_KEY = 'test'; window.__sent = []; window.__real = window.fetch; window.__answer = 0;
  window.__SEE = 'google/gemini-3.7-flash'; window.__SEE2 = 'anthropic/claude-sonnet-5'; window.__BLIND = 'deepseek/deepseek-v4';
  ocrImage = async () => ({ ok: false });
  window.fetch = async (u, o) => {
    if (!(o && o.body && String(o.body).includes('"messages"'))) return window.__real(u, o);
    const j = JSON.parse(o.body), all = JSON.stringify(j.messages), img = /"image_url"/.test(all); window.__sent.push({ host: new URL(u, location.href).host, model: j.model, img, all, raw: String(o.body) });
    const say = /Describe what is attached/.test(all) ? 'a red block with the word STOP' : /You plan work for a small team/.test(all) ? '{"parts":[{"title":"one","task":"a"},{"title":"two","task":"b"}]}'
      : /skeptical reviewer|Check this answer/.test(all) ? '{"ok":true,"problems":[]}' : (n => ['apples', 'granite', 'violins', 'harbours', 'turbines', 'lanterns', 'meadows'][n % 7] + ' ').call(0, ++window.__answer).repeat(30);
    return new Response('data: ' + JSON.stringify({ choices: [{ delta: { content: say } }] }) + '\n\ndata: ' + JSON.stringify({ choices: [{ delta: {}, finish_reason: 'stop' }] }) + '\n\ndata: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } });
  };
  window.__pic = async (w, h, noise) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#c22'; x.fillRect(0, 0, w, h);
    if (noise) { const d = x.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = Math.random() * 255; d.data[i + 1] = Math.random() * 255; d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); }
    return new File([await new Promise(r => c.toBlob(r, 'image/png'))], 'pic.png', { type: 'image/png' }); };
  window.__turn = async (mode, text) => { window.__sent = []; achatNew('t'); ASST.mode = mode; T40.ctx = []; await att59Add([await window.__pic(300, 300)]); att59Pend(text, T40.ctx.slice()); T40.ctx = []; await asstSend(text);
    const c = achat(); return { sent: window.__sent.map(s => ({ model: s.model, img: s.img, red: /red block/.test(s.all), ids: /ids59|told59/.test(s.raw), desc: /Describe what is attached/.test(s.all) })), tools: c.msgs.flatMap(m => m.tools || []).map(t => t.name + ': ' + t.note), err: c.msgs.map(m => m.error).filter(Boolean) }; };
});
const clean = r => r.sent.length > 0 && !r.sent.some(s => s.ids) && !r.err.length;
let r;
// 0 · the chosen model answers, with only an OpenRouter key
r = await p.evaluate(async () => { window.__sent = []; for (const m of ['anthropic/claude-sonnet-5.5', 'openai/gpt-6', 'deepseek/deepseek-v4', 'perplexity/sonar', 'google/gemini-3.7-flash']) await streamComplete({ model: m, noCache: true, messages: [{ role: 'user', content: 'hi ' + m }] }); return window.__sent.map(s => s.host + ' ' + s.model); });
ok('With an OpenRouter key, the model you chose is the one asked', r.length === 5 && r.every(x => x.startsWith('openrouter.ai ')) && /claude-sonnet-5\.5/.test(r[0]), r);
// 1 · team modes
r = await p.evaluate(() => { Object.assign(MOA, { proposers: [__SEE, __SEE2].map(m => ({ model: m })), aggregator: __SEE2, layers: 1, decider: 'synth' }); return __turn('moa', 'what is this?'); });
ok('MoA: every member and the aggregator are shown the picture, with no describing call', clean(r) && r.sent.length === 3 && r.sent.every(s => s.img && !s.desc), r);
r = await p.evaluate(() => { Object.assign(MOA, { proposers: [__SEE, __BLIND].map(m => ({ model: m })), aggregator: __SEE }); return __turn('moa', 'what is this?'); });
ok('MoA with a member that cannot see: it gets the description, the others still get the picture', clean(r) && r.sent.filter(s => !s.desc && s.model === 'deepseek/deepseek-v4').every(s => !s.img && s.red) && r.sent.some(s => s.model === 'deepseek/deepseek-v4') && r.sent.filter(s => !s.desc && s.model !== 'deepseek/deepseek-v4').every(s => s.img) && r.tools.some(t => /not every model here/.test(t)), r);
r = await p.evaluate(() => { BOTS = [{ id: 'a', name: 'Ann', role: 'x', model: __SEE, on: true }, { id: 'b', name: 'Bob', role: 'y', model: __BLIND, on: true }]; return __turn('group', 'what is this?'); });
ok('Group chat: the bot that sees gets the picture, the other the description', clean(r) && r.sent.some(s => s.model === 'google/gemini-3.7-flash' && s.img && !s.desc) && r.sent.filter(s => s.model === 'deepseek/deepseek-v4').length === 1 && r.sent.filter(s => s.model === 'deepseek/deepseek-v4').every(s => !s.img && s.red), r);
r = await p.evaluate(() => { ASST.cascade = { cheap: __SEE, strong: __SEE2, n: 3, threshold: 1 }; return __turn('cascade', 'what is this?'); });
ok('Cascade: the samples and the strong model are shown the picture', clean(r) && r.sent.every(s => s.img && !s.desc) && r.sent.some(s => s.model === 'anthropic/claude-sonnet-5') && r.sent.filter(s => s.model === 'google/gemini-3.7-flash').length === 3, r);
r = await p.evaluate(() => { ASST.model = __SEE2; ASST.perMode = { chat: { model: __SEE2 } }; ASST.native = 'text'; out51Set('assistant', 'ultra', true); return __turn('chat', 'what is this?'); });
ok('Ultracode: planner, workers, skeptics and critic are all shown the picture', clean(r) && r.sent.length >= 6 && r.sent.every(s => s.img && !s.desc), r);
await p.evaluate(() => out51Set('assistant', 'ultra', null));
r = await p.evaluate(() => __turn('chat', 'what is this?'));
ok('Plain chat still sends one picture, once', clean(r) && r.sent.length === 1 && r.sent[0].img, r);
r = await p.evaluate(() => { ASST.scouts = { model: __SEE, writer: __SEE }; return __turn('scouts', 'what is this?'); });
ok('Scouts work from the description', clean(r) && r.sent.some(s => s.desc) && r.sent.filter(s => !s.desc).some(s => s.red), r);
r = await p.evaluate(async () => { const k = API_KEY; API_KEY = ''; Object.assign(MOA, { proposers: [{ model: KL45_ID }], aggregator: KL45_ID, layers: 1 }); const x = await __turn('moa', 'what is this?'); API_KEY = k; return x; });
ok('With no key at all, a free model that sees is found for the picture', clean(r) && r.sent.every(s => s.img && !s.desc && /mistral-small-3\.2|vl|gemma-4|nemotron/i.test(s.model)), r);
// 2 · a chat kept on this device
r = await p.evaluate(async () => { const run = async () => { window.__sent = []; const a = T40.ctx = []; await att59Add([await __pic(200, 200)]); const id = T40.ctx[0].id; T40.ctx = []; ASST.mode = 'chat'; const slot = { tools: [] }; const c = { msgs: [{ role: 'user', content: 'look', ids59: [id] }] };
    const t = await att59Ready(c, 'look', { model: 'gguf/qwen3-vl-4b' }, slot); return { n: window.__sent.length, t, tools: slot.tools.map(x => x.note) }; };
  CX59.cloudForLocal = false; const off = await run(); CX59.cloudForLocal = true; const on = await run(); CX59.cloudForLocal = false; return { off, on }; });
ok('On this device: the picture goes to no cloud model, and the chat says so', r.off.n === 0 && r.off.tools.some(t => /not sent to a cloud model/.test(t)), r);
ok('…unless the owner allowed it', r.on.n === 1 && /red block/.test(r.on.t), r);
// 3 · Ultracode and a prompt sent as cache blocks
r = await p.evaluate(async () => { window.__sent = []; await uc55Run([{ role: 'system', content: [{ type: 'text', text: 'RULES-XYZ', cache_control: { type: 'ephemeral' } }] }, { role: 'user', content: [{ type: 'text', text: 'build it' }, { type: 'image_url', image_url: { url: 'data:image/png;base64,AA' } }] }], { model: __SEE2 });
  return window.__sent.map(s => ({ o: /object Object/.test(s.all), rules: /RULES-XYZ/.test(s.all), req: /REQUEST:\\nbuild it/.test(s.all), w: /You are one member of a team/.test(s.all), k: /skeptical reviewer/.test(s.all), img: s.img })); });
ok('Ultracode keeps a cached system prompt and the request\'s words', r.length >= 6 && !r.some(s => s.o) && r.filter(s => s.w).length === 2 && r.filter(s => s.w).every(s => s.rules) && r.filter(s => s.k).every(s => s.req && s.img), r);
// 4 · MagicPath
r = await p.evaluate(async () => {
  const out = {}, of = window.fetch; const S = { good: new Set(['t0']), refresh: 'r0', n: 0, calls: [], mode: '' };
  window.fetch = async (u, o) => { u = String(u); if (!u.startsWith('https://api.magicpath.ai') && !u.startsWith('https://mcp.example.test')) return of(u, o); const J = (x, s) => new Response(JSON.stringify(x), { status: s || 200, headers: { 'content-type': 'application/json' } });
    await new Promise(r => setTimeout(r, 30));
    if (u.endsWith('/token')) { S.calls.push(Object.fromEntries(o.body)); if (S.mode === 'down') throw new TypeError('Failed to fetch'); if (S.mode === '503') return J({}, 503); if (o.body.get('refresh_token') !== S.refresh) return J({ error: 'invalid_grant' }, 400); S.n++; S.refresh = 'r' + S.n; S.good = new Set(['t' + S.n]); return J({ access_token: 't' + S.n, refresh_token: S.refresh, expires_in: 3600 }); }
    if (S.mode === '403') return J({}, 403); const tok = (o.headers.Authorization || '').slice(7); if (!S.good.has(tok)) return J({}, 401); return J({ jsonrpc: '2.0', id: JSON.parse(o.body).id, result: { by: tok } }); };
  const mk = exp => { S.calls = []; S.n = 0; S.refresh = 'r0'; S.good = new Set(['t0']); S.mode = ''; CONNECTORS = CONNECTORS.filter(c => c.url !== MP59.mcp); const c = { id: 'mp', kind: 'mcp-http', label: 'MagicPath', url: MP59.mcp, token: 't0', on: true, tools: [] }; CONNECTORS.push(c); saveConnectors(); store.set('mp63', { token: 't0', refresh: 'r0', client: 'cid', exp }); return c; };
  let c = mk(Date.now() + 3600e3); out.fresh = [(await mcpRpc(c, 'x')).by, S.calls.length];
  c = mk(Date.now() + 20e3); out.soon = [(await mcpRpc(c, 'x')).by, S.calls.length, S.calls[0] && S.calls[0].grant_type, S.calls[0] && S.calls[0].client_id];
  c = mk(0); S.good = new Set(['none']); out.two = [(await Promise.all([mcpRpc(c, 'a'), mcpRpc(c, 'b'), mcpRpc(c, 'c')])).map(x => x.by).join(), S.calls.length, store.get('mp63', null).refresh, store.get('connectors', []).find(x => x.id === 'mp').token];
  c = mk(0); S.good = new Set(['none']); S.refresh = 'other'; out.refused = [await mcpRpc(c, 'x').catch(e => e.message), c.token, store.get('mp63', null)];
  c = mk(0); S.good = new Set(['none']); S.mode = 'down'; out.down = [await mcpRpc(c, 'x').catch(e => e.message), c.token, !!store.get('mp63', null)];
  c = mk(Date.now() + 20e3); S.mode = '503'; out.early = [(await mcpRpc(c, 'x')).by, !!store.get('mp63', null)];
  c = mk(0); S.mode = '403'; out.said = await mcpRpc(c, 'x').catch(e => e.message);
  S.mode = ''; out.other = await mcpRpc({ kind: 'mcp-http', url: 'https://mcp.example.test/mcp', token: 'nope' }, 'x').catch(e => e.message);
  /* another tab renewed first: its token is used, nothing is renewed twice */
  c = mk(0); S.good = new Set(['t9']); store.set('mp63', { token: 't9', refresh: 'r9', client: 'cid', exp: Date.now() + 3600e3 }); out.tab = [(await mcpRpc(c, 'x')).by, S.calls.length];
  CONNECTORS = CONNECTORS.filter(x => x.id !== 'mp'); saveConnectors(); store.set('mp63', null); window.fetch = of; return out; });
ok('MagicPath: a good sign-in is left alone', r.fresh.join() === 't0,0', r.fresh);
ok('MagicPath: renewed just before it runs out', r.soon.join() === 't1,1,refresh_token,cid', r.soon);
ok('MagicPath: three calls refused at once renew once and all succeed', r.two[0] === 't1,t1,t1' && r.two[1] === 1 && r.two[2] === 'r1' && r.two[3] === 't1', r.two);
ok('MagicPath: a refused renewal signs out and says where to sign in', /signed you out/.test(r.refused[0]) && r.refused[1] === '' && r.refused[2] === null, r.refused);
ok('MagicPath: no network keeps the sign-in for later', /just now/.test(r.down[0]) && r.down[1] === 't0' && r.down[2], r.down);
ok('MagicPath: an early renewal that fails does not stop the call', r.early.join() === 't0,true', r.early);
ok('MagicPath: a token another tab renewed is used', r.tab.join() === 't9,0', r.tab);
ok('An MCP server that refuses is quoted, not called a CORS problem', r.said === 'HTTP 403' && r.other === 'HTTP 401', [r.said, r.other]);
// 5 · Juice-1 and Live design
await p.evaluate(async () => { store.set('juice59key', 'k'); GATEWAY37.ok = true; GATEWAY37.hosts = ['api.tryjuice.ai']; go('sharness'); LD59.engine = 'juice'; ld59Render(true); await ld63Add(await Promise.all([1, 2, 3, 4, 5].map(() => __pic(1600, 1200, true)))); });
ok('Four pictures at most, each can be removed', await p.evaluate(() => LD63.length === 4 && document.querySelectorAll('#ld59 [data-ld63x]').length === 4 && !document.querySelector('#ld63-add')));
await p.screenshot({ path: SP + 'p63-live.png' });
ok('Live design is not wider than the phone', await p.evaluate(() => document.querySelector('#ld59').scrollWidth <= document.querySelector('#ld59').clientWidth + 1));
const done = n => p.waitForFunction(n => /^(Done|Did not)/.test(document.querySelector('#ld59-st').textContent) && LD59V.length === n, n, { timeout: 40000 });
await p.fill('#ld59-q', 'A settings page'); await p.click('#ld59-go'); await done(1);
ok('Juice-1 gets the pictures, inside the gateway\'s 2 MB', juice.length === 1 && juice[0].body.images.length === 4 && juice[0].body.images.every(u => u.startsWith('data:image/jpeg;base64,')) && juice[0].len < 2 * 1024 * 1024 && !juice[0].body.reference_ids, juice.map(j => [j.len, Object.keys(j.body)]));
await p.fill('#ld59-q', 'bigger title'); await p.click('#ld59-change'); await done(2);
ok('Changing a Juice page builds on it', juice.length === 2 && juice[1].body.reference_ids[0] === GEN && /^Keep everything.*bigger title$/.test(juice[1].body.prompt), juice[1] && juice[1].body.prompt);
await p.click('#ld59 [data-ld63x="0"]'); ok('A picture can be taken away', await p.evaluate(() => LD63.length === 3 && !!document.querySelector('#ld63-add')));
r = await p.evaluate(async () => { LD59.engine = 'stream'; const run = async m => { window.__sent = []; LD59.model = m; await ld59Stream('a page', '', new AbortController().signal); return window.__sent.map(s => s.img).join(); }; const a = await run(__SEE2), b = await run(__BLIND), log = document.querySelector('#ld59-log').textContent; LD63 = []; return { a, b, log }; });
ok('Any model · live: pictures go to a model that sees; one that cannot says they were left out', r.a === 'true' && r.b === 'false' && /cannot look at pictures/.test(r.log), r);
// 6 · Gemini Nano
r = await p.evaluate(async () => { window.LanguageModel = { availability: async () => 'unavailable', create: async () => { throw new Error('x'); } }; await bai47Check(); const v = 'local'; go(v); for (let i = 0; i < 20 && !document.querySelector('#dev47 .card'); i++) { try { dev47Render(); } catch (_) {} await new Promise(r => setTimeout(r, 100)); }
  const e = document.querySelector('#dev47'); document.querySelector('#bai63-again') && document.querySelector('#bai63-again').scrollIntoView({ block: 'center' }); return { v, t: e.innerText, again: !!document.querySelector('#bai63-again'), wide: e.scrollWidth - e.clientWidth, err: await streamComplete({ model: 'browser/gemini-nano', messages: [{ role: 'user', content: 'hi' }] }).catch(x => x.message) }; });
ok('Gemini Nano unavailable: what to check, and where', /22 GB free/.test(r.t) && /less than 10 GB/.test(r.t) && /on-device-internals/.test(r.t) && r.again && r.wide <= 1, r);
ok('…and a chat with it says why too', /22 GB/.test(r.err), r.err);
await p.waitForTimeout(300); await p.screenshot({ path: SP + 'p63-nano.png' });
r = await p.evaluate(async () => { LanguageModel.availability = async () => 'downloadable'; document.querySelector('#bai63-again').click(); await new Promise(r => setTimeout(r, 400)); const x = !!document.querySelector('#bai47-get'); delete window.LanguageModel; return x; });
ok('Check again picks up a Chrome that now can', r);
// 7 · Claude on your plan (Artifact build)
r = await p.evaluate(async () => { const was = window.claude, seen = []; let can = true, refuse = null; const sample = async (t, o) => { seen.push({ n: (o.images || []).length, type: o.images && o.images[0] && o.images[0].type, size: o.images && o.images[0] && o.images[0].size }); if (refuse && o.images) throw { code: refuse, message: 'no' }; return { text: 'seen', truncated: false }; };
  sample.limits = async () => ({ images: can }); window.claude = { use: async n => n === 'sample' ? sample : null }; const out = {}; const M = 'claudeai/claude-sonnet-5-5', f = await __pic(50, 50), url = await new Promise(r => { const x = new FileReader(); x.onload = () => r(x.result); x.readAsDataURL(f); });
  const msg = [{ role: 'user', content: [{ type: 'text', text: 'what is it' }, { type: 'image_url', image_url: { url } }] }]; await cs63Limits(); out.can = canSee59(M); const a = await cs55Chat({ model: M, messages: msg }); out.sent = seen.slice(); out.same = seen[0].size === f.size; out.text = a.content;
  seen.length = 0; refuse = 'bad_input'; out.retry = [(await cs55Chat({ model: M, messages: msg })).content, seen.map(s => s.n).join()]; refuse = 'rate_limited'; seen.length = 0; out.limit = [await cs55Chat({ model: M, messages: msg }).catch(e => 'ERR ' + e.message), seen.length]; refuse = null;
  can = false; await cs63Limits(); out.cannot = canSee59(M); window.claude = was; CS63.see = false; return out; });
ok('Artifact: the picture reaches Claude as it was attached', r.can && r.sent.length === 1 && r.sent[0].n === 1 && r.sent[0].type === 'image/png' && r.same && r.text === 'seen', r);
ok('Artifact: if pictures are refused, it answers from the words and says so', /^seen[\s\S]*could not be handed/.test(r.retry[0]) && r.retry[1] === '1,0', r.retry);
ok('Artifact: a usage limit is not retried', /^ERR/.test(r.limit[0]), r.limit);
ok('Artifact without the pictures permission counts as unable to see', r.cannot === false);
ok('no page errors', !errs.length, errs);
await b.close(); console.log(fail ? 'FAIL p63 ' + E + ': ' + fail : 'PASS p63 ' + E); process.exit(fail ? 1 : 0);
