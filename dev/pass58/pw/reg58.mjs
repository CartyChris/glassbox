import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
for (const f of ['GlassBox57.html', 'GlassBox.html']) {
  await p.goto('http://127.0.0.1:8839/' + f); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(400);
  console.log(f, JSON.stringify(await p.evaluate(() => ({ n: REGISTRY.tabs.length, odd: REGISTRY.tabs.filter(t => !t.id || !document.getElementById('view-' + t.id)).map(t => JSON.stringify(t).slice(0, 160)),
    noview: [...document.querySelectorAll('#tabs .tab:not([data-view])')].map(t => t.className + ' ' + (t.dataset.tabaction || '') + ' ' + t.textContent.trim().slice(0, 20)) }))));
}
await b.close();
