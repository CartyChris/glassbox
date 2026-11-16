// Where one tab switch spends its time (4x throttle): script / style / layout deltas. usage: node cost42.mjs <url> tab...
import { chromium } from 'playwright';
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto(process.argv[2], { waitUntil: 'load' }); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(3000);
await cdp.send('Performance.enable'); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
const M = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
for (const v of process.argv.slice(3)) for (let k = 0; k < 2; k++) { await p.evaluate(() => { go('home'); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); });
  const a = await M(); const tot = await p.evaluate(v => { const t = performance.now(); go(v); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(performance.now() - t)))); }, v); const c = await M();
  console.log(v, k ? 'second' : 'first', 'total', Math.round(tot), 'script', Math.round((c.ScriptDuration - a.ScriptDuration) * 1000), 'style', Math.round((c.RecalcStyleDuration - a.RecalcStyleDuration) * 1000), 'layout', Math.round((c.LayoutDuration - a.LayoutDuration) * 1000), 'styleCount', c.RecalcStyleCount - a.RecalcStyleCount, 'layoutCount', c.LayoutCount - a.LayoutCount); }
await b.close();
