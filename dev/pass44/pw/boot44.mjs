// what is drawn while the app starts: every distinct picture (page, bar, position of the page) that was visible. usage: node boot44.mjs <url>
import { webkit, chromium } from 'playwright';
const [url, eng = 'webkit'] = process.argv.slice(2);
const b = await (eng === 'webkit' ? webkit : chromium).launch(); const ctx = await b.newContext({ viewport: { width: 420, height: 912 }, hasTouch: true, isMobile: true }); const p = await ctx.newPage();
await ctx.route(/:(11434|8791|8792|8890|9137|8787|8000|8888|1234|11435|8080)\//, r => r.abort());
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} window.__seen = []; let last = '';
  const f = () => { const a = document.getElementById('app'); if (a) { const vis = getComputedStyle(a).visibility === 'visible', v = document.querySelector('.view.active'), d = document.getElementById('dock36'), m = document.getElementById('main');
    const s = vis ? [v && v.id, d ? 'bar' : 'no bar', m ? Math.round(m.getBoundingClientRect().top) : ''].join(' ') : 'hidden'; if (s !== last) { last = s; window.__seen.push([Math.round(performance.now()), s]); } } else { const bg = getComputedStyle(document.documentElement).backgroundColor; if (bg !== last) { last = bg; window.__seen.push([Math.round(performance.now()), 'html ' + bg]); } } requestAnimationFrame(f); }; requestAnimationFrame(f); });
await p.goto(url); await p.waitForTimeout(6500); const s = await p.evaluate(() => __seen); const shown = s.filter(x => !/hidden|html/.test(x[1]));
console.log(JSON.stringify(s)); const ok = shown.length === 1 && /view-home bar/.test(shown[0][1]) && !s.some(x => /html rgba\(0, 0, 0, 0\)/.test(x[1]));
console.log(ok ? 'PASS boot: one picture' : 'FAIL boot: ' + shown.length + ' pictures'); await b.close();
