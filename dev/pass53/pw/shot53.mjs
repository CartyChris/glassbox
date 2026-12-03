// screenshots of the pass-53 tabs at desktop and phone width (Chromium, and WebKit at phone width)
import { chromium, webkit } from 'playwright';
const URL0 = process.argv[2] || 'http://127.0.0.1:8839/GlassBox.html';
for (const [eng, w, h] of [['chromium', 1440, 900], ['webkit', 390, 844]]) {
  const b = await (eng === 'webkit' ? webkit : chromium).launch();
  const ctx = await b.newContext({ viewport: { width: w, height: h }, ...(w < 500 ? { isMobile: eng !== 'webkit' ? true : undefined, hasTouch: true } : {}) });
  await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
  await p.goto(URL0); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'));
  for (const v of ['plugins', 'flows', 'replay', 'games']) {
    await p.evaluate(v => go(v), v); await p.waitForTimeout(700);
    if (v === 'flows') { await p.evaluate(() => { document.getElementById('f53-map').click(); }); await p.waitForTimeout(300); await p.evaluate(() => { const b = document.querySelector('[data-f53map="relay"]'); if (b) b.click(); }); await p.waitForTimeout(500); }
    if (v === 'replay') { await p.evaluate(() => document.getElementById('rp53-demo').click()); await p.waitForTimeout(3500); }
    await p.screenshot({ path: `./shot53-${v}-${eng}-${w}.png`, fullPage: false });
    const sw = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth, [...document.querySelectorAll('.view.active *')].filter(e => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 2 && getComputedStyle(e).position !== 'fixed' && !e.closest('[style*="overflow"]') && r.width > 0; }).slice(0, 4).map(e => e.tagName + '#' + e.id + '.' + e.className)]);
    console.log(eng, w, v, 'scrollW', JSON.stringify(sw));
  }
  console.log(eng, 'errors', JSON.stringify(errs));
  await b.close();
}
