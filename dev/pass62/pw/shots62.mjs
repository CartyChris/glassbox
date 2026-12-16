// phone contact sheet. usage: node shots62.mjs <url> <outDir> tab,tab,...
import { webkit, chromium } from 'playwright';
const [u, out, tabs] = process.argv.slice(2); const b = await webkit.launch();
const c = await b.newContext({ viewport: { width: 420, height: 912 }, isMobile: true, hasTouch: true });
await c.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
await c.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} try { Object.defineProperty(navigator, 'standalone', { get: () => true }); } catch (_) {} });
const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(u); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(1500);
const shots = []; for (const t of tabs.split(',')) { await p.evaluate(t => go(t), t); await p.waitForTimeout(700); shots.push([t, (await p.screenshot()).toString('base64')]); }
await b.close(); const d = await chromium.launch(); const q = await d.newPage({ viewport: { width: 1500, height: 1100 } });
for (let i = 0; i < shots.length; i += 12) { await q.setContent('<body style="margin:0;display:flex;flex-wrap:wrap;gap:4px;background:#888;font:12px sans-serif">' + shots.slice(i, i + 12).map(([t, s]) => `<div>${t}<br><img width=244 src="data:image/png;base64,${s}"></div>`).join('')); await q.waitForTimeout(200); await q.screenshot({ path: `${out}/sheet${i / 12}.png` }); }
await d.close(); console.log(shots.length, 'tabs', errs);
