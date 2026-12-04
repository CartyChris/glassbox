// The pass-54 fix dialog at desktop (Chromium) and phone (WebKit) width, with a real failing case, each route open.
import { chromium, webkit } from 'playwright';
const U = process.argv[2] || 'http://127.0.0.1:8839/broken54.html';
for (const [E, w, h] of [[chromium, 1440, 900], [webkit, 390, 844]]) {
  const b = await E.launch(); const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
  await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
  await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
  await p.goto(U); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'));
  for (const route of ['here', 'bridge', 'copy']) {
    await p.evaluate(r => { GAUNTLET_LAST = gauntletRun(); GFX54.route = r; GFX54.model = r === 'here' ? 'ollama/qwen3:4b' : GFX54.model; saveGfx54(); closeModal(); gtfixOpen(); }, route); await p.waitForTimeout(500);
    await p.screenshot({ path: `./shot54-${route}-${E.name()}-${w}.png` });
    const o = await p.evaluate(() => { const m = document.querySelector('.modal'); return { sw: document.documentElement.scrollWidth, mw: m && Math.round(m.getBoundingClientRect().width), over: [...document.querySelectorAll('.modal *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1).slice(0, 3).map(e => e.tagName + '#' + e.id) }; });
    console.log(E.name(), w, route, JSON.stringify(o));
  }
  await b.close();
}
