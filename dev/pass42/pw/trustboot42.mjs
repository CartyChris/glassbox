import { chromium } from 'playwright';
const b = await chromium.launch(); const ctx = await b.newContext(); const p = await ctx.newPage();
await p.addInitScript(() => { try { if (!localStorage.getItem('gb.onboarding')) localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
const boot = async () => { await p.goto(process.argv[2], { waitUntil: 'load' }); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(700); };
await boot(); const a = await p.evaluate(() => { const m = trustMode42(); ASST.mode = 'agent'; saveASST(); return m; });
await boot(); const c = await p.evaluate(() => trustMode42());
// an existing install that had tools on automatic keeps that
const p2 = await (await b.newContext()).newPage(); await p2.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); localStorage.setItem('gb.assistant', JSON.stringify({ auto: true, mode: 'chat' })); } catch (_) {} });
await p2.goto(process.argv[2], { waitUntil: 'load' }); await p2.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p2.waitForTimeout(700); const d = await p2.evaluate(() => trustMode42());
console.log(JSON.stringify({ fresh: a, afterSaveAndReload: c, legacyAuto: d })); console.log(a === 'changes' && c === 'changes' && d === 'auto' ? 'PASS trust default survives a save and reload' : 'FAIL trust default'); await b.close();
