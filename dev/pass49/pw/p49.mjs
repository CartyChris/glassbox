// Pass 49 end to end. usage: node p49.mjs <url> <d1|u1|all> [engine]
// d1: the call deadline measures silence — a model that streams for longer than the limit finishes; one that never
//     replies fails at the limit saying so; one that stops mid-answer says how far it got and keeps the text.
// u1: Upgrade with AI — the picker shows the top-right model by default, a chosen model is used, progress is shown
//     while it writes (longer than the limit), "several at once" makes one candidate per model with a switcher, Stop works.
// A fake OpenAI-compatible server on 127.0.0.1:8896 plays the models; settings.callTimeout is 5 s so the test is quick.
import { chromium, webkit } from 'playwright';
import http from 'node:http';
const [url = 'http://127.0.0.1:8839/GlassBox.html', which = 'all', eng = 'chromium'] = process.argv.slice(2);
const want = g => which === 'all' || which === g;
const results = {};
const FILE = n => '===FILE: index.html===\n<!doctype html><html><body><h1>Upgraded by ' + n + '</h1><p>' + 'word '.repeat(60) + '</p></body></html>\n===END===\n';
const seen = [];
const srv = http.createServer((q, r) => { r.setHeader('Access-Control-Allow-Origin', '*'); r.setHeader('Access-Control-Allow-Headers', '*'); r.setHeader('Access-Control-Allow-Methods', '*');
  if (q.method === 'OPTIONS') { r.writeHead(204); return r.end(); }
  if (/\/models/.test(q.url)) { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end('{"data":[{"id":"slow"},{"id":"silent"},{"id":"quiet"},{"id":"upgA"},{"id":"upgB"}]}'); }
  let body = ''; q.on('data', d => body += d); q.on('end', () => { const j = JSON.parse(body || '{}'); const m = String(j.model || ''); seen.push(m);
    r.writeHead(200, { 'Content-Type': 'text/event-stream' }); const say = t => { if (!r.destroyed) r.write('data: ' + JSON.stringify({ choices: [{ delta: { content: t } }] }) + '\n\n'); };
    const end = () => { if (!r.destroyed) { r.write('data: [DONE]\n\n'); r.end(); } };
    const drip = (parts, ms) => { let i = 0; const t = setInterval(() => { if (r.destroyed) return clearInterval(t); if (i >= parts.length) { clearInterval(t); return end(); } say(parts[i++]); }, ms); };
    if (/silent/.test(m)) return;                                                   // accepts, never answers
    if (/quiet/.test(m)) { say('The first part of the answer, '); say('then nothing more'); return; }
    if (/slow/.test(m)) return drip(Array.from({ length: 14 }, (_, i) => 'tok' + i + ' '), 1000);   // 14 s, a word a second
    if (/upg/.test(m)) { const f = FILE(m); const parts = f.match(/[\s\S]{1,24}/g); return drip(parts, Math.ceil(8000 / parts.length)); }   // a whole file over 8 s
    say('ok'); end(); }); });
await new Promise(res => srv.listen(8896, '127.0.0.1', res));
const boot = async () => {
  const b = await (eng === 'webkit' ? webkit : chromium).launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  if (process.env.GB48_LNA) await ctx.grantPermissions(['local-network-access']).catch(e => console.log('grant failed: ' + e.message));   // a public page reaching 127.0.0.1 needs the permission a person grants once
  await ctx.route(/:(11434|8791|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => { if (!/access control|Load failed|Failed to fetch/.test(e.message)) errs.push(e.message.slice(0, 160)); });
  await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
  await p.goto(url); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'));
  await p.evaluate(() => { PROVIDERS.push({ id: 'fake49', label: 'Fake 49', base: 'http://127.0.0.1:8896/v1', key: 'test', on: true, viaBridge: false, models: ['slow', 'silent', 'quiet', 'upgA', 'upgB'], custom: [], synced: [], meta: {} });
    try { rebuildProviderModels(); } catch (_) {} settings.callTimeout = 5; });
  return { b, p, errs };
};
if (want('d1')) {
  const { b, p, errs } = await boot();
  const r = await p.evaluate(async () => { const run = async m => { const t0 = Date.now(); try { const a = await streamComplete({ model: 'fake49/' + m, messages: [{ role: 'user', content: 'go' }], maxTokens: 200 }, null, null, 'p49');
      return { ok: true, ms: Date.now() - t0, text: a.content }; } catch (e) { return { ok: false, ms: Date.now() - t0, err: String(e.message || e), partial: e.partial || '' }; } };
    return { slow: await run('slow'), silent: await run('silent'), quiet: await run('quiet') }; });
  results.d1 = { pass: r.slow.ok && /tok13/.test(r.slow.text) && r.slow.ms > 10000 &&
      !r.silent.ok && /never replied/.test(r.silent.err) && r.silent.ms < 12000 &&
      !r.quiet.ok && /stopped mid-answer/.test(r.quiet.err) && /first part/.test(r.quiet.partial) && !errs.length, r, errs };
  await b.close();
}
if (want('u1')) {
  const { b, p, errs } = await boot();
  const r = await p.evaluate(async () => { const out = {}; go('studio'); await new Promise(r => setTimeout(r, 1500));
    WS.files = { 'index.html': '<!doctype html><html><body><h1>Old</h1></body></html>' }; WS.entry = 'index.html'; renderStudio(); await new Promise(r => setTimeout(r, 800));
    const txt = () => (document.getElementById('stx-modeltext') || {}).textContent || '';
    out.defaultLabel = txt(); out.followsTop = /^Top-right model · /.test(out.defaultLabel);
    document.getElementById('stx-model').click(); await new Promise(r => setTimeout(r, 300)); out.menu = !!document.querySelector('#stx-model > .menu'); document.getElementById('stx-model').click();
    // one chosen model, writing for 8 s against a 5 s limit, with progress
    __gb.STX49.model = 'fake49/upgA'; stx49Paint(); out.chosenLabel = txt();
    document.getElementById('stx-prompt').value = 'make it say upgraded';
    const prog = []; const mo = new MutationObserver(() => prog.push((document.getElementById('stx-status') || {}).textContent || '')); mo.observe(document.getElementById('stx-status'), { childList: true, characterData: true, subtree: true });
    document.getElementById('stx-go').click(); await new Promise(r => setTimeout(r, 300)); out.stopLabel = document.getElementById('stx-go').textContent;
    const t0 = Date.now(); while (!__gb.STX.cand && Date.now() - t0 < 30000) await new Promise(r => setTimeout(r, 200));
    mo.disconnect(); out.ms = Date.now() - t0; out.cand = __gb.STX.cand && __gb.STX.cand.model; out.candHtml = __gb.STX.cand && __gb.STX.cand.files['index.html'];
    out.progress = prog.filter(x => /characters/.test(x)).length; out.err = (document.getElementById('stx-status') || {}).textContent;
    document.getElementById('stx-discard').click();
    // several at once
    MOA.proposers = ['fake49/upgA', 'fake49/upgB']; __gb.STX49.model = 'mix'; stx49Paint(); out.mixLabel = txt(); out.mixModels = __gb.stx49Models();
    document.getElementById('stx-go').click(); const t1 = Date.now(); while (!(__gb.STX.cands && __gb.STX.cands.length) && Date.now() - t1 < 30000) await new Promise(r => setTimeout(r, 200));
    await new Promise(r => setTimeout(r, 300));
    out.cands = (__gb.STX.cands || []).map(c => c.model); out.switcher = document.querySelectorAll('[data-stx49]').length;
    const sw = document.querySelector('[data-stx49="1"]'); if (sw) { sw.click(); await new Promise(r => setTimeout(r, 200)); } out.switched = __gb.STX.cand && __gb.STX.cand.model;
    document.getElementById('stx-discard').click();
    // Stop
    __gb.STX49.model = 'fake49/silent'; document.getElementById('stx-go').click(); await new Promise(r => setTimeout(r, 1200)); document.getElementById('stx-go').click();
    const t2 = Date.now(); while (__gb.STX.busy && Date.now() - t2 < 8000) await new Promise(r => setTimeout(r, 100));
    out.stopMs = Date.now() - t2; out.stopMsg = (document.getElementById('stx-status') || {}).textContent; out.afterStop = document.getElementById('stx-go').textContent;
    __gb.STX49.model = ''; return out; });
  results.u1 = { pass: r.followsTop && r.menu && r.chosenLabel === 'upgA' && /Stop/.test(r.stopLabel) && r.cand === 'fake49/upgA' && /Upgraded by upgA/.test(r.candHtml || '') && r.ms > 6000 && r.progress >= 3 &&
      /Several at once: 2 models/.test(r.mixLabel) && r.cands.length === 2 && r.switcher === 2 && r.switched === r.cands[1] && r.stopMs < 3000 && /Stopped/.test(r.stopMsg) && /Upgrade/.test(r.afterStop) && !errs.length, r, errs };
  await b.close();
}
srv.close();
for (const [g, r] of Object.entries(results)) { console.log(JSON.stringify({ [g]: r }).slice(0, 1800)); console.log((r.pass ? 'PASS ' : 'FAIL ') + g); }
