import { chromium, webkit } from 'playwright';
const eng = process.argv[2] || 'chromium';
const b = await (eng === 'webkit' ? webkit : chromium).launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); });
await p.goto('http://127.0.0.1:8839/GlassBox.html'); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(1500);
const o = {};
await p.click('#primarypill'); await p.waitForTimeout(400);
o.count = await p.evaluate(() => document.querySelectorAll('#primarypill .menu .opt[data-mp-id]').length);
o.total = await p.evaluate(() => CATALOG.length);
// click the third option
o.pickId = await p.evaluate(() => document.querySelectorAll('#primarypill .menu .opt[data-mp-id]')[2].getAttribute('data-mp-id'));
await p.click('#primarypill .menu .opt[data-mp-id="' + o.pickId + '"]'); await p.waitForTimeout(300);
o.afterClick = await p.evaluate(() => ({ primary: settings.primaryModel, open: !!document.querySelector('#primarypill .menu') }));
// filter + Enter
await p.click('#primarypill'); await p.waitForTimeout(300); await p.keyboard.type('deepseek'); await p.waitForTimeout(300);
o.filtered = await p.evaluate(() => [...document.querySelectorAll('#primarypill .menu .opt[data-mp-id]')].slice(0, 3).map(d => d.getAttribute('data-mp-id')));
await p.keyboard.press('Enter'); await p.waitForTimeout(300);
o.afterEnter = await p.evaluate(() => settings.primaryModel);
// keyboard Enter on a focused option
await p.click('#primarypill'); await p.waitForTimeout(300);
await p.evaluate(() => document.querySelectorAll('#primarypill .menu .opt[data-mp-id]')[1].focus()); const want = await p.evaluate(() => document.activeElement.getAttribute('data-mp-id'));
await p.keyboard.press('Enter'); await p.waitForTimeout(300); o.focusEnter = (await p.evaluate(() => settings.primaryModel)) === want;
console.log(JSON.stringify(o), errs.length ? errs : '');
console.log(o.count === o.total || o.count > 150 ? 'PASS-ish count' : 'count?', o.afterClick.primary === o.pickId && !o.afterClick.open && /deepseek/i.test(o.afterEnter) && o.focusEnter ? 'PASS pick' : 'FAIL pick');
await b.close();
