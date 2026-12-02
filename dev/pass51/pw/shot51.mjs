import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [w, h, sc] of [[1440, 900, 1], [390, 844, 2]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: sc });
  await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
  const p = await ctx.newPage(); await p.addInitScript(() => { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); });
  await p.goto('http://127.0.0.1:8839/GlassBox.html'); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'));
  await p.evaluate(() => { go('lab'); }); await p.waitForTimeout(500);
  await p.click('#lab-model .cur'); await p.waitForTimeout(500);
  const m = await p.$('#lab-model'); const bb = await m.boundingBox();
  await p.screenshot({ path: `./lab51-menu-${w}.png`, clip: { x: Math.max(0, bb.x - 10), y: Math.max(0, bb.y - 10), width: Math.min(w - Math.max(0, bb.x - 10), 560), height: 420 } });
  await p.mouse.click(5, h - 5); await p.waitForTimeout(200);
  await p.click('#lab-model .out51-btn'); await p.waitForTimeout(300);
  const pop = await p.$('.out51-pop'); const pb = await pop.boundingBox();
  await p.screenshot({ path: `./lab51-pop-${w}.png`, clip: { x: Math.max(0, pb.x - 10), y: Math.max(0, bb.y - 10), width: Math.min(w - Math.max(0, pb.x - 10), 360), height: Math.min(h - Math.max(0, bb.y - 10), pb.height + (pb.y - bb.y) + 20) } });
  console.log(w, 'scrollW', await p.evaluate(() => document.documentElement.scrollWidth), 'pop', JSON.stringify(pb));
  await ctx.close();
}
await b.close();
