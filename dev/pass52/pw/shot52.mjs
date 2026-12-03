import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
  const p = await ctx.newPage(); await p.addInitScript(() => { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); });
  await p.goto('http://127.0.0.1:8839/GlassBox.html'); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'));
  for (const v of ['sharness', 'declab']) { await p.evaluate(v => go(v), v); await p.waitForTimeout(v === 'sharness' ? 4000 : 600); await p.screenshot({ path: `./shot52-${v}-${w}.png` }); }
  await p.evaluate(() => go('studio')); await p.waitForTimeout(800); const c = await p.$('#stc52'); await c.scrollIntoViewIfNeeded(); await c.screenshot({ path: `./shot52-studio-${w}.png` });
  console.log(w, 'scrollW', await p.evaluate(() => document.documentElement.scrollWidth));
  await ctx.close();
}
await b.close();
