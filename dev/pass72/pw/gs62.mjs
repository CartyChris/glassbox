// whole gauntlet once, then only the sabotages named. usage: node gs62.mjs <url> <engine> id,id
import { chromium, webkit } from 'playwright';
const [u, e = 'chromium', ids = ''] = process.argv.slice(2); const b = await (e === 'webkit' ? webkit : chromium).launch(); const c = await b.newContext({ viewport: { width: 420, height: 912 } });
await c.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort()); const p = await c.newPage(); const errs = []; p.on('pageerror', x => errs.push(x.message));
await p.addInitScript(() => localStorage.setItem('gb.onboarding', JSON.stringify({ done: true }))); await p.goto(u); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(2500);
console.log(JSON.stringify(await p.evaluate(ids => { const r = __gb.gauntletRun(), l = r.results; return { eng: navigator.vendor, n: l.length, rejected: (r.rejected || []).map(x => x.id + ': ' + (x.why || x.reason || '')), fails: l.filter(x => !x.ok).map(x => x.id + ': ' + String(x.got).slice(0, 160)),
  sab: ids.filter(Boolean).map(id => { const s = GAUNTLET_SABOTAGE.find(x => x.id === id); if (!s) return id + ' missing'; const o = sabotageOne(s); return id + ' caught=' + o.caught + ' by ' + (o.failedCases || []).join(','); }) }; }, ids.split(',')), null, 1), errs); await b.close();
