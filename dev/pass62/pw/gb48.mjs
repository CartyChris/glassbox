// Pass 48 end-to-end checks, one per gate. usage: node gb48.mjs <url> <g1…g13|all> [engine]
// g2 uses the real Ollama on this machine (minicpm5-heretic, 2.5B — inside the 9B rule); g5 needs the bridge running on 8791
// with its pairing window open; g6 runs a fake local model server on 127.0.0.1:8897.
import { chromium, webkit } from 'playwright';
import http from 'node:http';
import fsU from 'node:fs'; import pathU from 'node:path';
// /unkernel/<version>/alpine.erofs is served by the site itself with Range requests (python's http.server cannot): answer it like Vercel
const ukImg = rel => { const here = pathU.dirname(new URL(import.meta.url).pathname); for (const base of ['..', '../../..']) { const f = pathU.resolve(here, base, rel); if (fsU.existsSync(f)) return f; } return null; };
const serveImage = ctxX => ctxX.route(/\/unkernel\/v[^/]+\/alpine\.erofs(\?.*)?$/, async r => {
  const f = ukImg('unkernel/' + r.request().url().match(/\/unkernel\/(v[^/]+)\//)[1] + '/alpine.erofs'); if (!f) return r.fulfill({ status: 404, body: 'no image' });
  const buf = fsU.readFileSync(f), m = /bytes=(\d+)-(\d*)/.exec(r.request().headers().range || ''), h = { 'accept-ranges': 'bytes', 'access-control-allow-origin': '*', etag: '"img-' + buf.length + '"', 'content-type': 'application/octet-stream' };
  if (!m) return r.fulfill({ status: 200, body: buf, headers: h });
  const a = +m[1], b = m[2] ? Math.min(+m[2], buf.length - 1) : buf.length - 1;
  return r.fulfill({ status: 206, body: buf.subarray(a, b + 1), headers: Object.assign({ 'content-range': 'bytes ' + a + '-' + b + '/' + buf.length }, h) });
});
const [url = 'http://127.0.0.1:8839/GlassBox.html', which = 'all', eng = 'chromium'] = process.argv.slice(2);
const want = g => which === 'all' || which === g;
const results = {};
const boot = async (opts = {}) => {
  const b = await (eng === 'webkit' ? webkit : chromium).launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await serveImage(ctx);
  if (process.env.GB48_LNA) await ctx.grantPermissions(['local-network-access']).catch(e => console.log('grant failed: ' + e.message));   // a person allows this once on a public origin
  if (opts.block !== false) await ctx.route(/:(11434|8791|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => { if (!/access control|Load failed|Failed to fetch/.test(e.message)) errs.push(e.message.slice(0, 160)); });
  p.on('dialog', d => d.accept());
  await p.addInitScript(o => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); if (o.uk46) localStorage.setItem('gb.uk46', JSON.stringify(o.uk46)); if (o.ls) for (const [k, v] of Object.entries(o.ls)) localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }, opts);
  await p.goto(url); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'));
  return { b, ctx, p, errs };
};
// ── G1: a profile that only ever used free models
if (want('g1')) {
  const { b, p, errs } = await boot();
  const r = await p.evaluate(() => { for (let i = 0; i < 40; i++) LOG.push({ kind: 'call', label: ['chat', 'agent', 'research'][i % 3], model: 'auto/free', cost: 0, in: 100, out: 50, ms: 900 });
    const g = gauntletRun(); return { total: g.total, failed: g.failed, bad: g.results.filter(x => !x.ok).map(x => x.id) }; });
  results.g1 = { pass: r.failed === 0 && r.total > 500 && !errs.length, r, errs }; await b.close();
}
// ── G2: the probe on the owner's real Ollama model
if (want('g2')) {
  const { b, ctx, p, errs } = await boot({ block: false });
  await ctx.route(/:(8791|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
  const M = 'ollama/minicpm5-heretic:latest';
  const stale = await p.evaluate(m => { LOCAL_CTX[m] = { measured: 1000, firstBad: 2000, ts: Date.now() }; go('local'); return new Promise(r => setTimeout(() => r(document.querySelector('#local-panel').textContent.includes('measure again')), 900)); }, M);
  const t0 = Date.now();
  const meas = await p.evaluate(async m => { const steps = []; const r = await measureContext(m, n => steps.push(n)); return Object.assign(r, { steps }); }, M);
  const verdict = await p.evaluate(m => __gb.ctx48Verdict(LOCAL_CTX[m]).kind, M);
  const widen = await p.evaluate(async m => { try { return await __gb.ctx48Widen(m); } catch (e) { return { err: String(e.message || e) }; } }, M);
  let made = false; if (widen && widen.name) { const s = await fetch('http://127.0.0.1:11434/api/show', { method: 'POST', body: JSON.stringify({ model: widen.name }) }).then(r => r.json()).catch(() => ({}));
    made = /num_ctx\s+32768/.test(s.parameters || ''); await fetch('http://127.0.0.1:11434/api/delete', { method: 'DELETE', body: JSON.stringify({ model: widen.name }) }); }
  const manual = await p.evaluate(() => /OLLAMA_CONTEXT_LENGTH=32768/.test(__gb.ctx48Manual('ollama/x')) && /PARAMETER num_ctx/.test(__gb.ctx48Manual('ollama/x')));
  results.g2 = { pass: stale && meas.ok && verdict !== 'bad' && !meas.silentlyTruncates && made && manual && !errs.length, stale, meas: { measured: meas.measured, firstBad: meas.firstBad, refused: meas.refused, inconclusive: meas.inconclusive, note: meas.note, s: Math.round((Date.now() - t0) / 1000) }, verdict, widen, made, manual, errs };
  await b.close();
}
// ── G3: a model drives Linux, one command at a time; a risky one waits for approval
if (want('g3')) {
  const { b, p, errs } = await boot({ uk46: { distro: 'alpine', net: 'off', persist: false, memoryMiB: 768, clis: [] } });
  const r = await p.evaluate(async () => {
    const script = ['Let me write it.\n```sh\necho hello-from-agent > /home/user/hi.txt && cat /home/user/hi.txt\n```', '```sh\nrm -rf /home/user/hi.txt\n```', 'DONE: wrote hi.txt, read it back, removed it'];
    let i = 0; const real = streamComplete; streamComplete = async (o, u, sg, label) => label === 'linux-agent' ? ({ content: script[Math.min(i++, script.length - 1)] }) : real(o, u, sg, label);
    try { const run = await s1Go({ envKind: 'linux', goal: 'write hello to a file, read it, then remove it', model: 'stub' });
      const left = await __gb.UK.vm.exec('sh', ['-c', 'test -e /home/user/hi.txt; echo $?']);
      return { status: run.status, steps: run.steps.map(s => s.verdict + ':' + (s.params && s.params.cmd || '') + ':' + String(s.result && s.result.text || '').slice(0, 60)), gone: String(left.stdout).trim(), summary: run.summary };
    } finally { streamComplete = real; } });
  const chip = await p.evaluate(() => !!__gb && /Linux \(Unkernel\)/.test(s1ScreenHTML('x', {})));
  results.g3 = { pass: r.status === 'done' && /hello-from-agent/.test(r.steps[0]) && /^approved:rm -rf/.test(r.steps[1]) && r.gone === '1' && chip && !errs.length, r, chip, errs };
  await b.close();
}
// ── G4: WebOS's Terminal runs in Linux with no bridge
if (want('g4')) {
  const { b, p, errs } = await boot({ uk46: { distro: 'alpine', net: 'off', persist: false, memoryMiB: 768, clis: [] } });
  const r = await p.evaluate(async () => { go('webos'); await new Promise(r => setTimeout(r, 600)); wosOpen('term'); await new Promise(r => setTimeout(r, 400));
    const inp = document.querySelector('#wos-root [data-wtin]'); inp.value = 'uname -s; cat /etc/alpine-release'; await wosTermRun(inp);
    inp.value = 'linux echo via-linux-command'; await wosTermRun(inp);
    return { out: document.querySelector('#wos-root [data-wtout]').textContent.slice(-300), apps: wosAllApps().filter(a => /Linux|Unkernel/i.test(a.name)).map(a => a.name), body: (wosOpen('linux'), await new Promise(r => setTimeout(r, 500)), String((document.querySelector('#wos-root .cli62') || {}).dataset?.cli62w || '')) }; });
  results.g4 = { pass: /Linux/.test(r.out) && /3\.\d+/.test(r.out) && /via-linux-command/.test(r.out) && r.apps.length >= 2 && r.body === 'shell' && !errs.length, r, errs };   // pass 62: the Linux icon is a terminal on this tab's Linux, not a second GlassBox in a frame
  await b.close();
}
// ── G5: the full desktop's way in — unkernel's own wispBackend pointed at the bridge, the way ?wisp= does it
if (want('g5')) {
  const { b, p, errs } = await boot({ block: false, uk46: { distro: 'alpine', net: 'off', persist: false, memoryMiB: 640, clis: [] } });
  await p.waitForFunction(() => BRIDGE_INFO && BRIDGE_KIND === 'local' && __gb.UK48_GB.on, null, { timeout: 20000 }).catch(() => {});
  const o = await p.evaluate(async () => { const out = { hosting: __gb.UK48_GB.on, wisp: !!(BRIDGE_INFO && BRIDGE_INFO.features && BRIDGE_INFO.features.wisp) };
    const m = __gb.UK.mod || (__gb.UK.mod = await import(UK46_SDK));
    const vm = await m.createKernel({ distro: uk47DistroUrl(location.href, 'alpine.erofs'), memoryMiB: 640, net: m.wispBackend('ws://127.0.0.1:8791/wisp') });
    const sh = async c => { const r = await vm.exec('sh', ['-lc', c]); return (String(r.stdout || '') + String(r.stderr || '')).trim().slice(0, 300); };
    out.tabs = await sh('wget -qO- -T 20 http://glassbox/api/tabs | head -c 120');
    out.models = await sh('wget -qO- -T 20 http://glassbox/v1/models | head -c 120');
    out.internet = await sh('wget -qO- -T 20 https://api.github.com/zen 2>&1 | head -c 120');
    out.lan = await sh('wget -qO- -T 8 http://127.0.0.1:8839/ 2>&1 | head -c 120; echo; wget -qO- -T 8 http://192.168.1.1/ 2>&1 | head -c 80');
    try { vm.stop(); } catch (_) {}
    go('linuxdesk'); await new Promise(r => setTimeout(r, 500));
    out.stat = (document.getElementById('uk48-stat') || {}).textContent || '';
    document.getElementById('uk48-start').click(); await new Promise(r => setTimeout(r, 400));
    out.src = (document.getElementById('uk48-frame') || {}).src || '';
    return out; });
  // a page on another site may not use the relay
  const evil = await new Promise(res => { const rq = http.request({ host: '127.0.0.1', port: 8791, path: '/wisp', headers: { Connection: 'Upgrade', Upgrade: 'websocket', 'Sec-WebSocket-Version': '13', 'Sec-WebSocket-Key': 'dGhlIHNhbXBsZSBub25jZQ==', Origin: 'https://evil.example' } });
    rq.on('upgrade', () => res('upgraded')); rq.on('response', r => res(r.statusCode)); rq.on('error', e => res('err ' + e.code)); rq.end(); });
  const site = await new Promise(res => { const rq = http.request({ host: '127.0.0.1', port: 8791, path: '/wisp', headers: { Connection: 'Upgrade', Upgrade: 'websocket', 'Sec-WebSocket-Version': '13', 'Sec-WebSocket-Key': 'dGhlIHNhbXBsZSBub25jZQ==', Origin: 'https://unkernel.dev' } });
    rq.on('upgrade', (r, s) => { s.destroy(); res('upgraded'); }); rq.on('response', r => res(r.statusCode)); rq.on('error', e => res('err ' + e.code)); rq.end(); });
  const frameLoaded = await p.waitForFunction(() => { const f = document.getElementById('uk48-frame'); return f && f.contentWindow; }, null, { timeout: 5000 }).then(() => true).catch(() => false);
  let frameTitle = ''; try { const fr = p.frames().find(f => /unkernel\.dev/.test(f.url())); if (fr) { await fr.waitForLoadState('domcontentloaded', { timeout: 30000 }); frameTitle = await fr.title(); } } catch (e) { frameTitle = 'ERR ' + e.message.slice(0, 80); }
  results.g5 = { pass: o.hosting && o.wisp && /"id"/.test(o.tabs) && /auto\/free/.test(o.models) && /[A-Za-z]{4,}/.test(o.internet) && !/<html|Index of/i.test(o.lan) && /\?wisp=ws%3A%2F%2F127\.0\.0\.1%3A8791%2Fwisp/.test(o.src) && evil === 403 && site === 'upgraded' && /unkernel/i.test(frameTitle) && !errs.length,
    o, evil, site, frameLoaded, frameTitle, errs };
  await b.close();
}
// ── G6: long work on a local model — compaction, a stall re-prompted, every character journaled through a reload
if (want('g6')) {
  const seen = []; let mode = 'stall';
  const srv = http.createServer((q, r) => { r.setHeader('Access-Control-Allow-Origin', '*'); r.setHeader('Access-Control-Allow-Headers', '*'); r.setHeader('Access-Control-Allow-Methods', '*');
    if (q.method === 'OPTIONS') { r.writeHead(204); return r.end(); }
    if (!/chat\/completions/.test(q.url)) { r.writeHead(404); return r.end('{}'); }
    let body = ''; q.on('data', d => body += d); q.on('end', () => { const j = JSON.parse(body || '{}'); const all = (j.messages || []).map(m => typeof m.content === 'string' ? m.content : '').join('\n'); seen.push({ chars: all.length, cont: /The task, again:/.test(all) });
      r.writeHead(200, { 'Content-Type': 'text/event-stream' }); const say = t => r.write('data: ' + JSON.stringify({ choices: [{ delta: { content: t } }] }) + '\n\n');
      if (mode === 'stall') { if (seen[seen.length - 1].cont) { say('and part two.'); r.write('data: [DONE]\n\n'); return r.end(); } say('Part one of the answer, '); return; /* then silence */ }
      if (mode === 'slow') { let i = 0; const t = setInterval(() => { if (i >= 60 || r.destroyed) { clearInterval(t); if (!r.destroyed) { r.write('data: [DONE]\n\n'); r.end(); } return; } say('word' + (i++) + ' '); }, 120); return; }
      say(seen[seen.length - 1].cont ? 'the rest.' : 'ok'); r.write('data: [DONE]\n\n'); r.end(); }); });
  await new Promise(res => srv.listen(8897, '127.0.0.1', res));
  const { b, ctx, p, errs } = await boot();
  const prep = () => p.evaluate(() => { settings.ollama = 'http://127.0.0.1:8897'; LOCALCFG.stallSeconds = 3; LOCALCFG.preflight = false; });
  await prep();
  const M = 'ollama/fake:1b';
  // (b) a stall mid-answer
  mode = 'stall';
  const stall = await p.evaluate(async m => { const a = await streamComplete({ model: m, messages: [{ role: 'user', content: 'Write the two-part answer.' }] }); return { text: a.content, notes: a.longRun || [] }; }, M);
  // (a) a conversation over the window
  mode = 'ok'; seen.length = 0;
  const comp = await p.evaluate(async m => { LOCAL_CTX[m] = { measured: 2000, firstBad: 4000, v: 48 }; const msgs = [{ role: 'system', content: 'You are a careful agent.' }];
    for (let i = 0; i < 24; i++) msgs.push({ role: i % 2 ? 'assistant' : 'user', content: (i % 2 ? 'Tool output ' : 'Step ') + i + ': ' + 'lorem ipsum dolor sit amet '.repeat(60) });
    msgs.push({ role: 'user', content: 'Now finish the task.' }); const sent = msgs.reduce((n, x) => n + x.content.length, 0);
    const a = await streamComplete({ model: m, messages: msgs, maxTokens: 256 }); return { sent, notes: a.longRun || [] }; }, M);
  const recv = seen.length ? seen[0].chars : 0;
  // (c) a reload in the middle of a slow answer, then Continue
  mode = 'slow';
  p.evaluate(m => streamComplete({ model: m, messages: [{ role: 'user', content: 'Count slowly.' }] }).catch(() => {}), M).catch(() => {});   // the reload below ends it
  await p.waitForTimeout(3200);
  await p.reload(); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await prep();
  await p.waitForTimeout(2200);
  const rec = await p.evaluate(async () => { const l = await __gb.lr48List(); return l.map(r => ({ id: r.id, state: r.state, n: (r.content || '').length, head: (r.content || '').slice(0, 30) })); });
  mode = 'ok';
  const inter = rec.find(r => r.state === 'interrupted');
  const cont = inter ? await p.evaluate(async id => { try { return await __gb.lr48Continue(id); } catch (e) { return 'ERR ' + e.message; } }, inter.id) : '';
  results.g6 = { pass: /^Part one of the answer, and part two\.$/.test(stall.text.trim()) && stall.notes.some(n => /stalled/.test(n)) &&
      comp.notes.some(n => /compacted/.test(n)) && recv > 0 && recv < 2000 * 3.5 && !rec.some(r => r.state === 'done') && !!inter && inter.n > 20 && /^word0 word1/.test(inter.head) && /the rest\./.test(cont) && cont.startsWith(inter.head) && !errs.length,
    stall, comp: Object.assign(comp, { recv }), rec, cont: String(cont).slice(0, 120), errs };
  await b.close(); srv.close();
}
// ── G8: the health check-up in the ⋯ menu, under the project and above Fullscreen
if (want('g8')) {
  const { b, p, errs } = await boot();
  const r = await p.evaluate(async () => { const more = [...document.querySelectorAll('header.top button')].find(x => /More controls/.test(x.title || '')); if (more) more.click(); await new Promise(r => setTimeout(r, 300));
    const sheet = document.getElementById('tb-sheet'), ids = sheet ? [...sheet.children].map(x => x.id) : [...document.querySelector('header.top').children].map(x => x.id);
    const btn = document.getElementById('gauntBtn'); const label = btn && btn.getAttribute('data-l36'), title = btn && btn.title;
    const inSheet = !!sheet && sheet.contains(btn);   // read before the click: since pass 49 the click closes the sheet and puts the controls back
    btn.click(); await new Promise(r => setTimeout(r, 2500)); const modal = (document.querySelector('.modal') || {}).textContent || '';
    return { inSheet, back: !!document.querySelector('header.top > #gauntBtn'), order: ids.slice(Math.max(0, ids.indexOf('projpill')), ids.indexOf('projpill') + 3), label, title, modal: modal.slice(0, 80) }; });
  results.g8 = { pass: r.inSheet && r.back && r.order.join(',') === 'projpill,gauntBtn,fsBtn' && r.label === 'Run the gauntlet' && r.title === 'System health check-up' && /Gauntlet|GREEN|RED|cases/i.test(r.modal) && !errs.length, r, errs };
  await b.close();
}
// ── G9: one suggestion dismissed, the rest stay; clicking acts; they can come back; a toast can be clicked away
if (want('g9')) {
  const { b, p, errs } = await boot({ ls: { 'gb.suggest': { on: true, surfaces: { next: true, cost: true, health: true, local: true }, maxAtOnce: 3, quietWhileRunning: true } } });
  const r = await p.evaluate(async () => { SESSION_SPEND = 3.5; CATALOG.push({ id: 'ollama/x:1b', _local: true, name: 'x' });
    renderAgentBar(); await new Promise(r => setTimeout(r, 200)); const bar = document.getElementById('agentbar');
    const before = [...bar.querySelectorAll('.ab-chip')].map(c => c.textContent.trim().slice(0, 40));
    const n0 = before.length, x = bar.querySelector('[data-sugx]'), gone = before[0]; x.click(); await new Promise(r => setTimeout(r, 200));
    const after = [...bar.querySelectorAll('.ab-chip')].map(c => c.textContent.trim().slice(0, 40));
    const stillOn = SUGGEST.on, unhide = !!document.getElementById('ab-unhide');
    SESSION_SPEND = 4.2; renderAgentBar(); const staysGone = [...bar.querySelectorAll('.ab-chip')].length === after.length;
    let acted = false; const keep = goEnsure; goEnsure = () => { acted = true; }; const c = [...bar.querySelectorAll('.ab-chip')].find(x => /spent/.test(x.textContent)) || bar.querySelector('.ab-chip'); if (c) c.click(); goEnsure = keep;
    document.getElementById('ab-unhide').click(); await new Promise(r => setTimeout(r, 200)); const back = bar.querySelectorAll('.ab-chip').length;
    toast('a tip to dismiss', 9000); await new Promise(r => setTimeout(r, 300)); document.getElementById('toast').click(); await new Promise(r => setTimeout(r, 100));
    return { n0, n1: after.length, goneAway: !after.includes(gone), othersStay: before.slice(1).every(t => after.includes(t)), stillOn, unhide, staysGone, acted: acted || !c, back, toastGone: !document.getElementById('toast').classList.contains('show') }; });
  results.g9 = { pass: r.n0 >= 2 && r.goneAway && r.othersStay && r.stillOn && r.unhide && r.staysGone && r.back >= r.n0 && r.toastGone && !errs.length, r, errs };
  await b.close();
}
// A fake Ollama: /api/show, /api/create and chat, scripted per test. Records what it was sent.
const fakeOllama = async (port, chat, show) => { const seen = { chat: [], create: [], show: [] };
  const srv = http.createServer((q, r) => { r.setHeader('Access-Control-Allow-Origin', '*'); r.setHeader('Access-Control-Allow-Headers', '*'); r.setHeader('Access-Control-Allow-Methods', '*');
    if (q.method === 'OPTIONS') { r.writeHead(204); return r.end(); }
    let body = ''; q.on('data', d => body += d); q.on('end', () => { const j = JSON.parse(body || '{}');
      if (/\/api\/show/.test(q.url)) { seen.show.push(j.model); r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end(JSON.stringify(show ? show(j.model) : { parameters: '', model_info: { 'llama.context_length': 131072 } })); }
      if (/\/api\/create/.test(q.url)) { seen.create.push(j); r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end('{"status":"success"}'); }
      if (!/chat\/completions/.test(q.url)) { r.writeHead(404); return r.end('{}'); }
      const all = (j.messages || []).map(m => typeof m.content === 'string' ? m.content : '').join('\n'); seen.chat.push({ model: j.model, chars: all.length, all });
      r.writeHead(200, { 'Content-Type': 'text/event-stream' }); r.write('data: ' + JSON.stringify({ choices: [{ delta: { content: chat(all, seen.chat.length) } }] }) + '\n\n'); r.write('data: [DONE]\n\n'); r.end(); }); });
  await new Promise(res => srv.listen(port, '127.0.0.1', res)); return { srv, seen }; };
// ── G10: the owner's minicpm5 tool call, exactly as written, runs in the Assistant
if (want('g10')) {
  const SHOT = 'I need to check what\'s trending.\n<function name="read_web_page"><param name="url">https://github.com/trending</param></function>';
  const { srv, seen } = await fakeOllama(8898, (all, n) => /TRENDING-FIXTURE/.test(all) ? 'The top trending repository is fixture-org/fixture-repo.' : SHOT, m => ({ parameters: 'num_ctx 32768', model_info: { 'llama.context_length': 131072 } }));
  const { b, ctx, p, errs } = await boot();
  await ctx.route(/r\.jina\.ai\/https:\/\/github\.com\/trending/, r => r.fulfill({ status: 200, body: 'Title: Trending\n\n# TRENDING-FIXTURE\n\n1. fixture-org/fixture-repo — a test repository\n', headers: { 'access-control-allow-origin': '*', 'content-type': 'text/plain' } }));
  const r = await p.evaluate(async () => { settings.ollama = 'http://127.0.0.1:8898'; LOCALCFG.preflight = false; ASST.useTools = true; go('assistant');
    const c = achatNew('g10'); c.model = 'ollama/fake:1b'; const slot = await asstSend('What is trending on GitHub right now?');
    return { content: slot && slot.content, tools: (slot && slot.tools || []).map(t => t.name + ':' + t.status) }; });
  results.g10 = { pass: /fixture-org\/fixture-repo/.test(r.content || '') && r.tools.includes('read_web_page:ok') && seen.chat.length >= 2 && /TRENDING-FIXTURE/.test(seen.chat[1].all) && !errs.length, r, chats: seen.chat.length, errs };
  await b.close(); srv.close();
}
// ── G11: free web on the live internet; then the owner's real local model uses it
if (want('g11')) {
  const { b, ctx, p, errs } = await boot({ block: false });
  await ctx.route(/:(8791|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
  const r = await p.evaluate(async () => { const out = {};
    try { const s = await __gb.web48Search({ query: 'ollama context length num_ctx' }); out.search = s.slice(0, 700); out.nres = (s.match(/^\d+\. /gm) || []).length; } catch (e) { out.searchErr = String(e.message || e); }
    const U = 'https://en.wikipedia.org/wiki/Large_language_model';
    try { const a = await __gb.web48Read({ url: U }); const m = a.match(/"start":(\d+)/); out.p1 = a.length; out.next = m && +m[1];
      if (m) { const b2 = await __gb.web48Read({ url: U, start: +m[1] }); out.p2head = b2.slice(0, 60); out.p2differs = b2.slice(80, 400) !== a.slice(80, 400); }
      out.total = (__gb.WEB48.cache.get(U) || '').length; } catch (e) { out.readErr = String(e.message || e); }
    try { const f = await __gb.web48Find({ url: U, pattern: 'transformer' }); out.find = f.slice(0, 300); out.nfind = (f.match(/^@\d+/gm) || []).length; } catch (e) { out.findErr = String(e.message || e); }
    out.inCatalog = toolCatalog().filter(t => /web_search|read_web_page|find_in_page/.test(t.name)).map(t => t.name).join(',');
    return out; });
  // the real 2.5B model, Assistant, tools on: does it search and answer from what it read?
  const m = await p.evaluate(async () => { LOCALCFG.preflight = false; ASST.useTools = true; go('assistant'); const c = achatNew('g11'); c.model = 'ollama/minicpm5-heretic:latest';
    const t0 = Date.now(); const slot = await asstSend('Search the web for the official Ollama documentation page about context length, and tell me its URL.');
    return { ms: Date.now() - t0, content: (slot && slot.content || '').slice(-600), tools: (slot && slot.tools || []).map(t => t.name + ':' + t.status) }; });
  const live = r.nres >= 3 && r.next > 0 && r.p2differs && r.total > r.p1 && r.nfind >= 1 && r.inCatalog === 'web_search,read_web_page,find_in_page';
  results.g11 = { pass: live && m.tools.some(t => /^(web_search|read_web_page|find_in_page):ok$/.test(t)) && /ollama\.com/i.test(m.content) && !errs.length, r, m, errs };
  await b.close();
}
// ── G12: one window setting, made real for Ollama, used for compaction; old probe results ignored
if (want('g12')) {
  const { srv, seen } = await fakeOllama(8899, () => 'ok');
  const { b, ctx, p, errs } = await boot();   // the real Ollama is blocked here, so a runtime scan cannot move chat to it mid-test
  const r = await p.evaluate(async () => { const out = {}; go('local'); await new Promise(r => setTimeout(r, 1200));
    const sel = document.getElementById('ctx48-win'); out.ui = sel ? sel.value : null; out.auto = (document.getElementById('ctx48-auto') || {}).checked;
    out.no2k = !/\b2k (window|context)|ctx:2048,/.test(document.getElementById('local-panel').textContent);
    settings.ollama = 'http://127.0.0.1:8899'; LOCALCFG.preflight = false; const M = 'ollama/fake:latest';
    LOCAL_CTX[M] = { measured: 1000, firstBad: 2000, ts: Date.now() };                 // what the old probe left behind
    const msgs = []; for (let i = 0; i < 10; i++) msgs.push({ role: i % 2 ? 'assistant' : 'user', content: 'turn ' + i + ' ' + 'lorem ipsum dolor '.repeat(110) });
    out.sent = msgs.reduce((n, m) => n + m.content.length, 0);
    settings.ollama = 'http://127.0.0.1:8899';   // a runtime scan may have moved it to the real Ollama
    const a1 = await streamComplete({ model: M, messages: msgs, maxTokens: 256 }); out.notes1 = a1.longRun || [];
    const pick = v => { const e = document.getElementById('ctx48-win'); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); };
    pick('65536'); out.saved = JSON.parse(localStorage.getItem('gb.localcfg') || '{}').ctxWindow;
    settings.ollama = 'http://127.0.0.1:8899';   // a runtime scan may have moved it to the real Ollama
    await streamComplete({ model: M, messages: [{ role: 'user', content: 'hi' }], maxTokens: 64 });
    pick('32768'); out.back = LOCALCFG.ctxWindow;
    return out; });
  // the owner's real model has num_ctx 32768 built in: at the default 32k nothing may be created on their Ollama — refuse to run otherwise
  await b.close();
  const B2 = await boot({ block: false }); await B2.ctx.route(/:(8791|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
  const real = await B2.p.evaluate(async () => { settings.ollama = 'http://127.0.0.1:11434'; CTX48_ENS.clear(); if (__gb.ctx48Want() !== 32768) return { skipped: 'window is ' + __gb.ctx48Want() }; try { return await __gb.ctx48Ensure('ollama/minicpm5-heretic:latest'); } catch (e) { return { err: String(e.message || e) }; } });
  const c = seen.create, chats = seen.chat;
  results.g12 = { pass: r.ui === '32768' && r.auto === true && r.no2k && c.length === 2 && c[0].model === 'fake:ctx32k' && c[0].from === 'fake:latest' && c[0].parameters.num_ctx === 32768 &&
      c[1].model === 'fake:ctx64k' && c[1].parameters.num_ctx === 65536 && chats[0].model === 'fake:ctx32k' && chats[0].chars >= r.sent && chats[1].model === 'fake:ctx64k' && r.saved === 65536 && r.back === 32768 &&
      real.use === 'ollama/minicpm5-heretic:latest' && real.ctx === 32768 && !errs.length && !B2.errs.length,
    r: Object.assign(r, { created: c.map(x => x.model + '@' + x.parameters.num_ctx), chats: chats.map(x => x.model + ':' + x.chars) }), real, errs };
  await B2.b.close(); srv.close();
}
// ── G13: the owner's own .glb models (made in Kimi) load in the 3D editor and in PlayCanvas, under the live site's CSP
if (want('g13')) {
  const here = pathU.dirname(new URL(import.meta.url).pathname);
  const dir = process.env.GB48_GLB_DIR || [pathU.resolve(here, '../p48x/models'), pathU.resolve(here, '../models')].find(d => fsU.existsSync(d));
  const files = dir ? fsU.readdirSync(dir).filter(f => /\.glb$/i.test(f)).map(f => pathU.join(dir, f)) : [];
  const vj = process.env.GB48_VERCEL_JSON || [pathU.resolve(here, '../vercel.json'), pathU.resolve(here, '../../../vercel.json')].find(f => fsU.existsSync(f));
  const CSP = JSON.parse(fsU.readFileSync(vj, 'utf8')).headers.flatMap(h => h.headers).find(h => /content-security-policy/i.test(h.key)).value;
  const { b, ctx, p, errs } = await boot();
  await ctx.route(u => /\.html$|\/$/.test(u.pathname), async r => { const res = await r.fetch(); r.fulfill({ response: res, headers: Object.assign({}, res.headers(), { 'content-security-policy': CSP }) }); });
  const cons = []; p.on('console', m => { const t = m.text(); if (/Refused|Content Security|Couldn't load texture|could not load|Failed to fetch/i.test(t)) cons.push(t.slice(0, 200)); });
  await p.reload(); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'));
  await p.evaluate(() => { goTo('three', '#ed3-frame', 'test'); ed3Ensure(); renderEd3Assets(); });
  await p.waitForFunction(() => ED3.ready, null, { timeout: 60000 });
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.evaluate(() => document.getElementById('ed3-pick').click())]);
  const multi = fc.isMultiple(); const use = multi ? files : files.slice(0, 1); await fc.setFiles(use);
  const names = use.map(f => pathU.basename(f).replace(/\.glb$/i, ''));
  const ed = await p.evaluate(async names => { const t0 = Date.now(); const have = () => names.filter(n => JSON.stringify(ED3.tree || []).includes('"' + n + '"'));
    while (have().length < names.length && Date.now() - t0 < 60000) await new Promise(r => setTimeout(r, 300));
    await new Promise(r => setTimeout(r, 1500));
    const fr = document.getElementById('ed3-frame'), cv = fr.contentDocument.querySelector('canvas'); const d = cv.getContext('webgl2') || cv.getContext('webgl');
    const w = cv.width, h = cv.height, px = new Uint8Array(w * h * 4); d.readPixels(0, 0, w, h, d.RGBA, d.UNSIGNED_BYTE, px);
    const cols = new Set(); for (let i = 0; i < px.length; i += 4 * 37) cols.add((px[i] >> 3) + ',' + (px[i + 1] >> 3) + ',' + (px[i + 2] >> 3));
    return { loaded: have(), ms: Date.now() - t0, colours: cols.size, errs: ED3_LOG.filter(l => l.kind === 'err').map(l => l.text) }; }, names);
  if (process.env.GB48_SHOT) { await p.evaluate(() => { const f = document.getElementById('ed3-frame'); f.scrollIntoView(); }); await p.locator('#ed3-frame').screenshot({ path: process.env.GB48_SHOT }); }
  // PlayCanvas: one of them through "Choose a file"
  await p.evaluate(() => { const t = document.querySelector('[data-tsub="pc"]'); if (t) t.click(); });
  await p.waitForSelector('#pc-file', { state: 'attached', timeout: 20000 });
  const [fc2] = await Promise.all([p.waitForEvent('filechooser'), p.evaluate(() => document.getElementById('pc-file').click())]);
  await fc2.setFiles(files[0]);
  const pcv = await p.evaluate(async () => { const t0 = Date.now(); while (/loading/.test(PCV.status || '') && Date.now() - t0 < 60000) await new Promise(r => setTimeout(r, 300));
    await new Promise(r => setTimeout(r, 800)); return { status: PCV.status, err: PCV.err, meshes: PCV.meshes, tris: PCV.tris, name: PCV.name }; });
  if (process.env.GB48_SHOT) { await p.locator('#pc-canvas, #pcv canvas, canvas.pc-canvas').first().screenshot({ path: process.env.GB48_SHOT.replace(/\.png$/, '-pc.png') }).catch(e => console.log('no pc shot', e.message)); }
  results.g13 = { pass: files.length >= 6 && multi && ed.loaded.length === names.length && !ed.errs.length && ed.colours > 200 && pcv.status !== 'failed' && pcv.meshes > 0 && !cons.length && !errs.length,
    files: files.length, multi, ed, pcv, cons: cons.slice(0, 5), errs };
  await b.close();
}
for (const [g, r] of Object.entries(results)) { console.log(JSON.stringify({ [g]: r }).slice(0, 1800)); console.log((r.pass ? 'PASS ' : 'FAIL ') + g); }
