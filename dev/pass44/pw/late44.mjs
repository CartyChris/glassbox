// content that arrives after a page opened and pushes the rest: per page, total height at the first frame vs 1.2 s later (first visit), phone
import { webkit } from 'playwright';
const [url] = process.argv.slice(2);
const b = await webkit.launch(); const ctx = await b.newContext({ viewport: { width: 420, height: 912 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
await ctx.route(/:(11434|8791|8792|8890|9137|8787|8000|8888|1234|11435|8080)\//, r => r.abort());
const p = await ctx.newPage(); await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto(url); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(3500);
const r = await p.evaluate(async () => { const S = ms => new Promise(r => setTimeout(r, ms)), fr = () => new Promise(r => requestAnimationFrame(r)), out = [];
  for (const id of REGISTRY.tabs.map(t => t.id).filter(id => id && !tabHidden(id))) { for (let k = 0; k < 2; k++) { go('help'); await S(60); go(id); const v = document.getElementById('view-' + id); if (!v) continue; await fr(); await fr(); const h0 = v.scrollHeight; let mid = h0, t = performance.now(), at = 0; while (performance.now() - t < 1100) { if (v.scrollHeight !== mid) { mid = v.scrollHeight; at = Math.round(performance.now() - t); } await fr(); } if (Math.abs(mid - h0) > 12) out.push([id, 'visit ' + (k + 1), h0 + '>' + mid, (mid - h0) + 'px', at + 'ms']); } } return out; });
r.forEach(x => console.log(x.join('  '))); console.log('TOTAL', r.length); await b.close();
