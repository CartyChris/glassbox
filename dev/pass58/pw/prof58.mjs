// Where boot time goes: a CPU profile from navigation until the app is ready, top functions by self time, plus long tasks.
import { chromium } from 'playwright';
const U = process.argv[2] || 'http://127.0.0.1:8839/GlassBox.html';
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {}
  window.__lt = []; try { new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push(Math.round(e.duration)))).observe({ type: 'longtask', buffered: true }); } catch (_) {} });
const cdp = await ctx.newCDPSession(p); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start');
const t0 = Date.now(); await p.goto(U); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); const ready = Date.now() - t0;
await p.waitForTimeout(2500);
const { profile } = await cdp.send('Profiler.stop');
const self = new Map(), byId = new Map(profile.nodes.map(n => [n.id, n]));
const dt = profile.timeDeltas; profile.samples.forEach((id, i) => { const n = byId.get(id); const k = (n.callFrame.functionName || '(anon)') + ' :' + n.callFrame.lineNumber; self.set(k, (self.get(k) || 0) + (dt[i] || 0) / 1000); });
const par = new Map(); profile.nodes.forEach(n => (n.children || []).forEach(c => par.set(c, n))); const qs = new Map(); profile.samples.forEach((id, i) => { const n = byId.get(id); if (n.callFrame.functionName !== 'querySelectorAll') return; const pp = par.get(id); const k = pp ? (pp.callFrame.functionName || '(anon)') + ' :' + pp.callFrame.lineNumber : '?'; qs.set(k, (qs.get(k) || 0) + (dt[i] || 0) / 1000); }); console.log('querySelectorAll callers:', [...qs.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => k + ' ' + v.toFixed(1)).join(' · '));
const top = [...self.entries()].filter(([k]) => !/^\((idle|program|garbage collector)\)/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 22).map(([k, v]) => v.toFixed(1).padStart(7) + ' ms  ' + k);
const gc = [...self.entries()].filter(([k]) => /garbage/.test(k)).reduce((a, [, v]) => a + v, 0);
const m = await p.evaluate(() => ({ lt: window.__lt, heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : 0, nodes: document.getElementsByTagName('*').length }));
console.log('ready', ready, 'ms · long tasks', JSON.stringify(m.lt), '· heap', m.heap, 'MB · DOM nodes', m.nodes, '· GC', gc.toFixed(0), 'ms');
console.log(top.join('\n'));
await b.close();
