// Pass 56 WebOS screenshots: themes with windows open, Chromium 1440 and WebKit 390.
import { chromium, webkit } from 'playwright';
const U = process.argv[2] || 'http://127.0.0.1:8839/GlassBox.html';
const THEMES = (process.argv[3] || 'liquiddark,liquid,liquidclear,luna,gnome,win95,aurora,aqua').split(',');
for (const [E, w, h, list] of [[chromium, 1440, 900, THEMES], [webkit, 390, 844, ['liquiddark', 'luna']]]) {
  const b = await E.launch(); const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
  await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
  await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
  const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
  await p.goto(U); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'));
  await p.evaluate(() => go('webos')); await p.waitForTimeout(800);
  for (const t of list) {
    await p.evaluate(t => { WOS.theme = t; WOS.wins = []; saveWos(); wosRender(); wosOpen('appstore', { w: 760, h: 520 }); wosOpen('notes', { w: 420, h: 300 });
      const n = WOS.wins.find(x => x.app === 'notes'); n.x = 640; n.y = 300; saveWos(); wosRender(); }, t);
    await p.waitForTimeout(700);
    await p.screenshot({ path: `./shot56-${t}-${E.name()}-${w}.png` });
    const o = await p.evaluate(() => { const d = document.querySelector('#wos-root .wos-dockb svg'); const r = d && d.getBoundingClientRect();
      return { dockIcon: r ? Math.round(r.width) : 0, docks: document.querySelectorAll('#wos-root .wos-dockb').length, sw: document.documentElement.scrollWidth }; });
    console.log(E.name(), w, t, JSON.stringify(o));
  }
  console.log('errors', JSON.stringify(errs)); await b.close();
}
