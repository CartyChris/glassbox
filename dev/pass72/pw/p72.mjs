// Pass 72 end to end: every fault the review of passes 63 + 71 found, with no network. usage: node p72.mjs <url> [chromium|webkit]
import { chromium, webkit } from 'playwright';
const [U = 'http://127.0.0.1:8839/GlassBox.html', eng = 'chromium'] = process.argv.slice(2), host = new URL(U).host;
const b = await (eng === 'webkit' ? webkit : chromium).launch(), c = await b.newContext({ viewport: { width: 1280, height: 820 }, serviceWorkers: 'block', colorScheme: 'light' });
await c.route(u => u.host !== host, r => r.abort()); const p = await c.newPage(), errs = []; p.on('pageerror', x => { if (!/service ?worker/i.test(x.message)) errs.push(x.message); });   // Playwright's own service-worker block throws inside sandboxed frames
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
const open = async () => { await p.goto(U); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'), null, { timeout: 60000 }); await p.waitForTimeout(600); };
let bad = 0; const ok = (n, v, d) => { if (!v) bad++; console.log((v ? 'ok  ' : 'BAD ') + n + (v ? '' : '  → ' + JSON.stringify(d).slice(0, 400))); };
await open();
const R = await p.evaluate(async () => {
  const out = {}, REAL = window.fetch, W = ms => new Promise(r => setTimeout(r, ms)); let calls = [], plan = null;
  const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } });
  const PIC = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const LONG = 'A reply that is long enough to be a proper answer, said by the stub standing in for a model, with plenty of words in it so nobody thinks it is thin or empty.';
  const sse = t => new Response('data: ' + JSON.stringify({ choices: [{ delta: { content: t } }] }) + '\n\ndata: ' + JSON.stringify({ choices: [{ delta: {}, finish_reason: 'stop' }], usage: { prompt_tokens: 1, completion_tokens: 1 } }) + '\n\ndata: [DONE]\n\n', { status: 200, headers: { 'content-type': 'text/event-stream' } });
  const stub = async (u, o) => { const url = String(u && u.url || u), body = o && typeof o.body === 'string' ? o.body : ''; if (!/chat\/completions|api\/chat/.test(url)) return J({}, /11434/.test(url) ? 200 : 404);
    let j = {}; try { j = JSON.parse(body); } catch (_) {} const c = { host: url.replace(/^https?:\/\//, '').split('/')[0], model: j.model, pic: body.includes('data:image'), leak: /ids59|told59/.test(body) }; calls.push(c); return plan ? plan(c, j) : sse(LONG); };
  const send = async (text, pic) => { calls = []; achatNew('t'); if (pic) { const id = 'p' + Math.random().toString(36).slice(2); ATT59.set(id, { imgs: [PIC] }); T40.pend59 = { shown: text, att: ['a.png'], ids59: [id], th59: [] }; }
    try { await Promise.race([asstSend(text), W(15000).then(() => { throw new Error('timed out'); })]); } catch (e) { calls.push({ host: 'ERR ' + e.message }); }
    const m = achat().msgs, l = m[m.length - 1] || {}; return { calls: calls.slice(), notes: (l.tools || []).map(t => t.note).join(' | '), error: l.error || '' }; };
  ASST.useTools = false; ASST.native = 'text'; ASST.perMode = {}; ASST.useSkills = false; ASST.useBrain = false; API_KEY = 'sk-or-test';
  settings.buildModel = settings.archModel = settings.primaryModel = 'anthropic/claude-sonnet-5.5'; FREE.on = true; window.fetch = stub;
  // — what stays on this device —
  ASST.mode = 'group'; BOTS.length = 0; BOTS.push({ id: 'b1', name: 'Priv', role: 'keeper', model: 'gguf/not-here.gguf', on: true }); out.bot = await send('what is in this picture?', true);
  const mk = (id, see) => ({ id, name: id, _local: true, _paramsB: 4, architecture: { input_modalities: see ? ['text', 'image'] : ['text'] }, pricing: { prompt: '0', completion: '0' } }), v = mk('ollama/llava:7b', true), q = mk('ollama/qwen3:4b');
  CATALOG = CATALOG.filter(m => !m._local).concat([v, q]); CATMAP.set(v.id, v); CATMAP.set(q.id, q); ASST.mode = 'chat'; ASST.model = q.id;
  plan = c => /llava/.test(c.model) ? J({ error: { message: 'model runner has unexpectedly stopped' } }, 500) : sse(LONG); out.kept = await send('what is in this picture?', true);
  ASST.mode = Object.keys(ASST_MODES).find(k => ASST_MODES[k].scouts); ASST.scouts = {}; plan = (c, j) => /INDEPENDENTLY/.test(JSON.stringify(j.messages)) ? sse('{"independent":false,"why":"one line","areas":[]}') : sse(LONG); out.scouts = await send('what is in this picture?', true); ASST.mode = 'chat';
  // — finishing an answer about a picture —
  calls = []; plan = () => sse(''); ATT59.set('fin', { imgs: [PIC] }); const see = 'google/gemini-3.7-flash';
  await fin64Finish({ att: { ids59: ['fin'] }, request: 'what colour is it?', history: [], model: see, why: 'empty', tries: 2 }); out.fin = calls.filter(c => c.model === see);
  calls = []; await fin64Finish({ request: 'and the size?', history: [{ role: 'user', content: 'what is this?', ids59: ['fin'] }], model: see, why: 'empty', tries: 1 }); out.fin2 = calls.filter(c => c.model === see); plan = null;
  // — MagicPath —
  const rpc = () => J({ jsonrpc: '2.0', id: 1, result: { ok: 1 } }), old = exp => ({ token: 'T0', refresh: 'R0', client: 'cl', exp: Date.now() - 1000, ...exp });
  CONNECTORS.length = 0; const mp = connectorAdd('mcp-http', { label: 'MagicPath', url: MP59.mcp, token: 'T0' }); store.set('mp63', old());
  store.set('connectors', CONNECTORS.concat([{ id: 'gh', kind: 'rest', label: 'GitHub', token: 'x', on: true, tools: [] }]));   // added in another tab
  window.fetch = async u => /\/token$/.test(String(u)) ? J({ access_token: 'T1', refresh_token: 'R1', expires_in: 3600 }) : rpc(); await mcpRpc(mp, 'tools/list', {});
  out.tabs = store.get('connectors', []).map(x => x.label + ':' + (x.label === 'MagicPath' ? x.token : '')).join();
  store.set('mp63', old()); mp.token = 'T0'; let rel; const gate = new Promise(r => rel = r); window.fetch = async u => { if (/\/token$/.test(String(u))) { await gate; return J({ access_token: 'T2', refresh_token: 'R2', expires_in: 3600 }); } return rpc(); };
  const run = mcpRpc(mp, 'tools/list', {}).catch(() => 0); await W(100); CONNECTORS = CONNECTORS.filter(x => x !== mp); store.set('mp63', null); saveConnectors(); rel(); await run; out.removed = store.get('mp63', null);
  const say = {}; for (const [n, r] of [['500', () => new Response('boom', { status: 500 })], ['401', () => new Response('', { status: 401 })]]) { window.fetch = async () => r(); try { await mcpRpc({ url: 'https://x.example/mcp', kind: 'mcp-http', token: 't' }, 'tools/call', {}); } catch (e) { say[n] = e.message; } }
  window.fetch = async () => { throw new TypeError('Failed to fetch'); }; try { await mcpRpc({ url: 'https://x.example/mcp', kind: 'mcp-http', token: 't' }, 'tools/call', {}); } catch (e) { say.cors = e.message; } out.say = say;
  // — Live design —
  go('sharness'); await W(400); store.set('juice59key', 'k'); LD59.engine = 'juice'; GATEWAY37.ok = true; GATEWAY37.hosts = ['api.tryjuice.ai']; const A = 'gen_' + 'A'.repeat(24), B = 'gen_' + 'B'.repeat(24); LD59V.length = 0;
  LD59V.unshift({ id: 'a', prompt: 'one', html: '<body>PAGE ONE</body>', model: 'Juice-1', gen: A, ts: nowISO() }); LD59V.unshift({ id: 'b', prompt: 'two', html: '<body>PAGE TWO</body>', model: 'Juice-1', gen: B, ts: nowISO() });
  ld59Render(false); await W(150); document.querySelectorAll('[data-ld59v]')[1].click(); let ref = null;
  window.fetch = async (u, o) => { if (/api\/proxy/.test(String(u))) { if (o.method === 'POST' && !ref) ref = JSON.parse(o.body).reference_ids; return J({ error: { message: 'out of credits' } }, 402); } return J({}, 404); };
  $('#ld59-q').value = 'make it blue'; $('#ld59-change').click(); await W(700); out.ld = { ref: ref && ref[0] === A, page: /PAGE ONE/.test($('#ld59-frame').srcdoc), vers: document.querySelectorAll('[data-ld59v]').length };
  const cs0 = creationSave; let saved = ''; creationSave = (...a) => { saved = JSON.stringify(a); return {}; }; try { $('#ld59-save').click(); } catch (e) { saved = 'ERR ' + e.message; } creationSave = cs0; out.ld.saved = saved.slice(0, 300); window.fetch = REAL; GATEWAY37.ok = false;
  // — themes —
  const css = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim(), reset = () => { UI.tokens = {}; UI.theme = 'dark'; UI.themeAuto = false; delete UI.seed; UI.themeName = ''; saveUI(); applyUI(); };
  reset(); tk71Edit('--ink', '#ff3b30'); out.ink = [UI.tokens['--ink'], css('--ink')]; reset(); tk71Auto(true); out.auto0 = UI.theme + UI.themeAuto; tk71Edit('--bg', '#101418'); out.auto = UI.theme + UI.themeAuto;
  reset(); tk71Mode('light'); go('customise'); await W(300); const h = $('#cz-hue'); h.value = 40; h.dispatchEvent(new Event('input', { bubbles: true })); await W(200); out.hue = UI.theme;
  reset(); const was = [JSON.stringify(HOME42.recent), JSON.stringify(HUB39.last)], _ = await read71Show(true); out.tour = was[0] === JSON.stringify(HOME42.recent) && was[1] === JSON.stringify(HUB39.last); out.hard = ($('#read71-out') || {}).textContent || 'no result shown';
  const skin = tk71Css('.btn{background:#1b2a4a!important;color:#fff!important}.card{background:rgba(20,32,58,.72)}', true), m = /background:(#\w+)!important;color:(#\w+)/.exec(skin) || []; out.skin = { skin, ratio: m[1] ? ct60Ratio(ct60Rgb(m[1]), ct60Rgb(m[2])) : 0, card: (ct60Rgb((/card\{background:([^}]*)/.exec(skin) || [])[1]) || [0])[0] };
  ASST.scouts = { model: q.id, writer: '' }; out.blank = att63Kept({ scouts: true }, null, { model: q.id });
  return out;
});
const cloud = r => r.calls.filter(x => !/^127\.0\.0\.1/.test(x.host));
ok('a group bot on this device sends nothing to the cloud', !cloud(R.bot).length, R.bot);
ok('a local helper that fails does not pass the picture on', !cloud(R.kept).length && R.kept.calls.length >= 2, R.kept);
ok('Scouts in the cloud never say the chat stays on this device', !/stays on this device/.test(R.scouts.notes) && R.scouts.calls.length > 0, R.scouts);
ok('finishing an answer sends the picture again, every try', R.fin.length === 2 && R.fin.every(x => x.pic && !x.leak), R.fin);
ok('a follow-up keeps the earlier picture', R.fin2.length === 1 && R.fin2[0].pic && !R.fin2[0].leak, R.fin2);
ok('renewing MagicPath keeps a connector added in another tab', R.tabs === 'MagicPath:T1,GitHub:', R.tabs);
ok('removing MagicPath mid-renewal leaves no token', R.removed === null, R.removed);
ok('a server that answered is quoted; a blocked one still says CORS', /HTTP 500/.test(R.say['500']) && /HTTP 401/.test(R.say['401']) && /CORS/.test(R.say.cors), R.say);
ok('Change works on the version on screen', R.ld.ref, R.ld); ok('a failed change puts the page and its versions back', R.ld.page && R.ld.vers === 2, R.ld); ok('Save saves the version on screen', /PAGE ONE/.test(R.ld.saved), R.ld);
ok('a text colour picked on its own is kept', R.ink[0] === '#ff3b30' && !/^#f2eded$/.test(R.ink[1]), R.ink);
ok('choosing a page colour turns Auto off', R.auto0 === 'lighttrue' && R.auto === 'darkfalse', [R.auto0, R.auto]); ok('the Hue slider keeps the side you are on', R.hue === 'light', R.hue);
ok('the readability tour leaves your history alone', R.tour, R.tour); ok('and finds nothing hard to read on a stock app', /every|all/i.test(R.hard) && !/hard to read:/i.test(R.hard), R.hard); console.log('     it says: ' + R.hard.slice(0, 200));
ok('a skin made for dark keeps its words readable in light, see-through cards too', R.skin.ratio >= 4.5 && R.skin.card > 150, R.skin); ok('Scouts that all run here count as here, writer left blank or not', R.blank === true, R.blank);
ok('no page errors', !errs.length, errs.slice(0, 4)); console.log(bad ? 'FAIL p72 ' + eng + ' (' + bad + ' bad)' : 'PASS p72 ' + eng); await b.close(); process.exit(bad ? 1 : 0);
