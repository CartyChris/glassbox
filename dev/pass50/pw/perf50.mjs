// Pass 50 performance probe. usage: node perf50.mjs <url> [engine] [rounds]
// Measures: boot (DOMContentLoaded, app ready, long tasks), every tab switch (synchronous go() time and time to the next
// painted frame; first and second visit), real clicks on the tab bar (Event Timing durations = what INP measures), and
// a prompt: Send click → the request leaving the page (a fake model on 8898) and → the first words on screen.
import { chromium, webkit } from 'playwright';
import http from 'node:http';
const [url = 'http://127.0.0.1:8839/GlassBox.html', eng = 'chromium', rounds = '2', outFile = ''] = process.argv.slice(2);
let reqAt = 0;
const srv = http.createServer((q, r) => { r.setHeader('Access-Control-Allow-Origin', '*'); r.setHeader('Access-Control-Allow-Headers', '*'); r.setHeader('Access-Control-Allow-Methods', '*');
  if (q.method === 'OPTIONS') { r.writeHead(204); return r.end(); }
  if (/\/models/.test(q.url)) { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end('{"data":[{"id":"fast"}]}'); }
  reqAt = Date.now(); let b = ''; q.on('data', d => b += d); q.on('end', () => { r.writeHead(200, { 'Content-Type': 'text/event-stream' });
    r.write('data: ' + JSON.stringify({ choices: [{ delta: { content: 'PERF-ANSWER ' } }] }) + '\n\n'); setTimeout(() => { r.write('data: [DONE]\n\n'); r.end(); }, 50); }); });
await new Promise(res => srv.listen(8898, '127.0.0.1', res));
const b = await (eng === 'webkit' ? webkit : chromium).launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
if (process.env.GB48_LNA) await ctx.grantPermissions(['local-network-access']).catch(() => {});
await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
const p = await ctx.newPage();
const TH = +process.env.THROTTLE || 1; let cdp = null;
if (eng === 'chromium') { cdp = await ctx.newCDPSession(p); if (TH > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: TH }); if (process.env.PROFILE) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); } }
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {}
  window.__lt = []; try { new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push({ t: Math.round(e.startTime), d: Math.round(e.duration) }))).observe({ type: 'longtask', buffered: true }); } catch (_) {}
  window.__ev = []; try { new PerformanceObserver(l => l.getEntries().forEach(e => { if (e.name === 'click' || e.name === 'pointerup' || e.name === 'keydown') window.__ev.push({ n: e.name, d: Math.round(e.duration), p: Math.round(e.processingEnd - e.processingStart), t: Math.round(e.startTime) }); })).observe({ type: 'event', durationThreshold: 16, buffered: true }); } catch (_) {} });
const t0 = Date.now();
await p.goto(url); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'), null, { timeout: 120000 });
const out = { readyMs: Date.now() - t0 };
if (process.env.CV) await p.addStyleTag({ content: process.env.CV });
if (process.env.ABL) await p.evaluate(list => list.split(',').forEach(n => { try { window[n] = function () {}; } catch (_) {} }), process.env.ABL);
await p.waitForTimeout(3000);
out.boot = await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0] || {}; const lt = window.__lt.filter(x => x.t < 15000);
  return { dcl: Math.round(n.domContentLoadedEventEnd || 0), load: Math.round(n.loadEventEnd || 0), longTasks: lt.length, longSum: lt.reduce((a, x) => a + x.d, 0), longest: Math.max(0, ...lt.map(x => x.d)), heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : null, nodes: document.getElementsByTagName('*').length }; });
// every tab, programmatically: synchronous go() time and time until the next frame is painted
if (cdp && process.env.PROFILE) await cdp.send('Profiler.start');
const tabs = await p.evaluate(() => REGISTRY.tabs.filter(t => t.id && !tabHidden(t.id)).map(t => t.id));
out.tabs = {};
for (let r = 0; r < +rounds; r++) for (const id of tabs) {
  const m = await p.evaluate(async id => { const t = performance.now(); let err = '';
    try { go(id); } catch (e) { err = String(e.message || e); } const sync = performance.now() - t;
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const frame = performance.now() - t;
    await new Promise(r => setTimeout(r, 60)); return { sync: Math.round(sync), frame: Math.round(frame), err }; }, id);
  (out.tabs[id] = out.tabs[id] || []).push(m);
}
if (cdp && process.env.PROFILE) { const { profile } = await cdp.send('Profiler.stop'); const self = new Map(), byId = new Map(profile.nodes.map(n => [n.id, n]));
  const dt = profile.timeDeltas; const cnt = new Map(); profile.samples.forEach((id, i) => cnt.set(id, (cnt.get(id) || 0) + (dt[i] || 0)));
  for (const [id, us] of cnt) { const n = byId.get(id), f = n.callFrame, k = (f.functionName || '(anon)') + ':' + f.lineNumber; self.set(k, (self.get(k) || 0) + us); }
  const parent = new Map(); profile.nodes.forEach(n => (n.children || []).forEach(c => parent.set(c, n.id)));
  const nat = new Map(); for (const [id, us] of cnt) { const n = byId.get(id); if (!/^(querySelectorAll|querySelector|closest|scrollIntoView|matches)$/.test(n.callFrame.functionName)) continue;
    let pid = parent.get(id), chain = []; for (let k = 0; k < 3 && pid; k++) { const pn = byId.get(pid); chain.push((pn.callFrame.functionName || '(anon)') + ':' + pn.callFrame.lineNumber); pid = parent.get(pid); }
    const key = n.callFrame.functionName + ' <- ' + chain.join(' <- '); nat.set(key, (nat.get(key) || 0) + us); }
  out.nativeTop = [...nat.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, us]) => k + ' ' + Math.round(us / 1000) + 'ms');
  out.profileTop = [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, us]) => k + ' ' + Math.round(us / 1000) + 'ms'); }
const rows = Object.entries(out.tabs).map(([id, ms]) => ({ id, first: ms[0].frame, firstSync: ms[0].sync, again: ms[ms.length - 1].frame, err: ms[0].err }));
out.slowFirst = rows.slice().sort((a, b) => b.first - a.first).slice(0, 15);
out.slowAgain = rows.slice().sort((a, b) => b.again - a.again).slice(0, 10);
out.sum = { first: rows.reduce((a, x) => a + x.first, 0), again: rows.reduce((a, x) => a + x.again, 0), n: rows.length,
  over100first: rows.filter(x => x.first > 100).length, over50again: rows.filter(x => x.again > 50).length, medianAgain: rows.map(x => x.again).sort((a, b) => a - b)[rows.length >> 1] };
// real clicks on whatever tab buttons are visible in the bar (Event Timing)
await p.evaluate(() => { window.__ev.length = 0; go('home'); });
const visible = await p.$$eval('.tab[data-view]', ts => ts.filter(t => { const r = t.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight; }).map(t => t.dataset.view).slice(0, 14));
for (const v of visible) { await p.click('.tab[data-view="' + v + '"]').catch(() => {}); await p.waitForTimeout(250); }
out.clicks = await p.evaluate(() => window.__ev.filter(e => e.n === 'click' || e.n === 'pointerup'));
out.inpLike = out.clicks.length ? Math.max(...out.clicks.map(e => e.d)) : 0;
out.clickedTabs = visible;
// a prompt from the Assistant: click Send → request leaves the page → first words painted
out.prompt = await p.evaluate(async () => {
  PROVIDERS.push({ id: 'perf50', label: 'Perf', base: 'http://127.0.0.1:8898/v1', key: 'test', on: true, viaBridge: false, models: ['fast'], custom: [], synced: [], meta: {} });
  try { rebuildProviderModels(); } catch (_) {} settings.primaryModel = 'perf50/fast'; try { ASST.model = 'perf50/fast'; } catch (_) {}
  go('assistant'); await new Promise(r => setTimeout(r, 500));
  let leftAt = 0; const of = window.fetch; window.fetch = function (u, o) { if (!leftAt && /8898\/v1\/chat/.test(String(u && u.url || u))) leftAt = performance.now(); return of.apply(this, arguments); };
  const inp = document.getElementById('asst-input'); inp.value = 'perf probe ' + Math.random(); inp.dispatchEvent(new Event('input', { bubbles: true }));
  const t = performance.now(); document.getElementById('asst-send').click(); const syncClick = performance.now() - t;
  const tEnd = Date.now() + 20000; while (Date.now() < tEnd && !/PERF-ANSWER/.test((document.getElementById('asst-thread') || {}).textContent || '')) await new Promise(r => setTimeout(r, 5));
  const shown = performance.now() - t; window.fetch = of;
  return { syncClick: Math.round(syncClick), leaves: leftAt ? Math.round(leftAt - t) : null, shown: Math.round(shown) };
});
await b.close(); srv.close();
const txt = JSON.stringify(out);
if (outFile) (await import('node:fs')).writeFileSync(outFile, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ readyMs: out.readyMs, boot: out.boot, sum: out.sum, slowFirst: out.slowFirst, slowAgain: out.slowAgain, inpLike: out.inpLike, clicks: out.clicks.slice(0, 20), prompt: out.prompt, profileTop: out.profileTop, nativeTop: out.nativeTop }, null, 0));
