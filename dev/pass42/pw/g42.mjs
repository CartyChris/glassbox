// Gauntlet summary for one build. usage: node g42.mjs <url> [engine] [width]
import { chromium, webkit } from 'playwright';
const [url, eng = 'chromium', w = '1440'] = process.argv.slice(2);
const b = await (eng === 'webkit' ? webkit : chromium).launch(); const p = await (await b.newContext({ viewport: { width: +w, height: 900 } })).newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(2500);
const r = await p.evaluate(() => { const r = __gb.gauntletRun(); return { total: r.total, passed: r.passed, rejected: r.rejected, ms: r.ms, nat: __gb.NAT42.ready, fails: r.results.filter(x => !x.ok).map(x => x.id + ' :: ' + String(x.detail).slice(0, 700)) }; });
console.log(JSON.stringify({ ...r, errs }, null, 1)); await b.close();
