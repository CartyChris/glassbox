import { chromium } from 'playwright';
const [url = 'http://127.0.0.1:8839/GlassBox.html', views = 'settings', n = '8'] = process.argv.slice(2);
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
await p.addInitScript(() => { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); });
await p.goto(url); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(2500);
await p.evaluate(async vs => { for (const v of vs) { go(v); await new Promise(r => setTimeout(r, 300)); } go('home'); await new Promise(r => setTimeout(r, 300)); }, views.split(','));
await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 100 }); await cdp.send('Profiler.start');
await p.evaluate(async ([vs, n]) => { for (let i = 0; i < n; i++) for (const v of vs) { go(v); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); go('home'); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); } }, [views.split(','), +n]);
const { profile } = await cdp.send('Profiler.stop');
const byId = new Map(profile.nodes.map(x => [x.id, x])), parent = new Map(); profile.nodes.forEach(x => (x.children || []).forEach(c => parent.set(c, x.id)));
const self = new Map(); profile.samples.forEach((id, i) => self.set(id, (self.get(id) || 0) + (profile.timeDeltas[i] || 0)));
// inclusive time per function (dedupe recursion per sample path)
const incl = new Map();
for (const [id, us] of self) { const seen = new Set(); let cur = id; while (cur) { const f = byId.get(cur).callFrame, k = (f.functionName || '(anon)') + ':' + f.lineNumber; if (!seen.has(k)) { seen.add(k); incl.set(k, (incl.get(k) || 0) + us); } cur = parent.get(cur); } }
const sf = new Map(); for (const [id, us] of self) { const f = byId.get(id).callFrame, k = (f.functionName || '(anon)') + ':' + f.lineNumber; sf.set(k, (sf.get(k) || 0) + us); }
console.log('INCLUSIVE'); [...incl.entries()].sort((a, b) => b[1] - a[1]).slice(0, 45).forEach(([k, us]) => console.log('  ' + k + ' ' + Math.round(us / 1000)));
console.log('SELF'); [...sf.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20).forEach(([k, us]) => console.log('  ' + k + ' ' + Math.round(us / 1000)));
await b.close();
