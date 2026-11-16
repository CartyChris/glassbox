// Per-tab switch cost (4x throttle), sorted. usage: node tabs42.mjs <url>
import { chromium } from 'playwright';
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto(process.argv[2], { waitUntil: 'load' }); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(3000);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
const r = await p.evaluate(async () => { const raf = () => new Promise(r => requestAnimationFrame(() => r())); const out = {};
  for (let k = 0; k < 2; k++) for (const t of REGISTRY.tabs) { const t0 = performance.now(); go(t.id); const s = performance.now() - t0; await raf(); await raf(); const tot = performance.now() - t0; (out[t.id] = out[t.id] || []).push(Math.round(s) + '/' + Math.round(tot)); }
  return out; });
const rows = Object.entries(r).map(([k, v]) => [k, v, Math.max(...v.map(x => +x.split('/')[1]))]).sort((a, b) => b[2] - a[2]);
console.log(rows.slice(0, 16).map(x => x[0] + ' ' + x[1].join(' ')).join('\n')); await b.close();
