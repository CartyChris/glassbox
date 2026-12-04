// Boot profile, old vs new: script compile/parse, and self time of any pass-53 function. 4x throttle, 3 runs each.
import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [k, u] of [['old', 'http://127.0.0.1:8839/base53.html'], ['neu', 'http://127.0.0.1:8839/GlassBox.html']]) for (let run = 0; run < 3; run++) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); const p = await ctx.newPage();
  await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
  await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 100 }); await cdp.send('Profiler.start');
  await p.goto(u); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(2500);
  const { profile } = await cdp.send('Profiler.stop');
  const self = {}, dt = {}; profile.samples.forEach((id, i) => { dt[id] = (dt[id] || 0) + (profile.timeDeltas[i] || 0); });
  profile.nodes.forEach(n => { const f = n.callFrame.functionName || '(anon)'; self[f] = (self[f] || 0) + (dt[n.id] || 0) / 1000; });
  const p53 = Object.entries(self).filter(([f]) => /53/.test(f)).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([f, v]) => f + ':' + v.toFixed(1));
  const tot = Object.entries(self).filter(([f]) => !/^\((idle|program)\)$/.test(f)).reduce((a, [, v]) => a + v, 0);
  console.log(k, 'busy', tot.toFixed(0), '| (program)', (self['(program)'] || 0).toFixed(0), '| top', JSON.stringify(Object.entries(self).filter(([f]) => !/^\((idle|program)\)$/.test(f)).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([f, v]) => f + ':' + v.toFixed(0))), '| p53', JSON.stringify(p53));
  await ctx.close();
}
await b.close();
