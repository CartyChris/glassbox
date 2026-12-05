// The call-path self-check must not become a recorded run (it showed up in Replay as "__callpath_canary__").
import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto(process.argv[2] || 'http://127.0.0.1:8839/GlassBox.html'); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(6000);
const r = await p.evaluate(() => ({ callpath: CALLPATH.state, runs: RUNS53.map(r => r.area + ':' + Object.keys(r.agents).join('+')) }));
console.log(JSON.stringify(r));
console.log(r.callpath === 'ok' && !r.runs.some(x => /canary/.test(x)) ? 'PASS canary' : 'FAIL canary');
await b.close();
