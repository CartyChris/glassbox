// Pass 57 end to end: tab drag lands where released; "Update to latest" escalates then stops; resizable panes; the fixer
// knows a case that passes on a clean copy. usage: node p57.mjs <url> [chromium|webkit]
import { chromium, webkit } from 'playwright';
const U = process.argv[2] || 'http://127.0.0.1:8839/GlassBox.html', E = process.argv[3] === 'webkit' ? webkit : chromium;
const b = await E.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
const boot = async () => { await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(500); };
await p.goto(U); await boot();
const R = {}, ok = {};
// 1 · drag "council" up between "assistant" and "lab" with a real mouse
const box = async v => p.evaluate(v => { const r = document.querySelector('#tabs .tab[data-view="' + v + '"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height }; }, v);
const from = await box('council'), lab = await box('lab');
await p.mouse.move(from.x, from.y); await p.mouse.down();
await p.mouse.move(from.x, from.y - 10, { steps: 3 });
R.ghost = await p.evaluate(() => !!document.querySelector('.tab-ghost'));
await p.mouse.move(lab.x, lab.y - lab.h * 0.3, { steps: 12 }); await p.waitForTimeout(150);
await p.mouse.up(); await p.waitForTimeout(400);
R.drag = await p.evaluate(() => { const o = [...document.querySelectorAll('#tabs .tab[data-view]')].map(t => t.dataset.view); return { order: o.slice(0, 6), saved: (UI.tabOrder || []).slice(0, 6), ghostGone: !document.querySelector('.tab-ghost'), view: currentView() }; });
const i = R.drag.order.indexOf('council');
ok.drag = R.ghost && R.drag.ghostGone && R.drag.order[i - 1] === 'assistant' && R.drag.order[i + 1] === 'lab' && R.drag.saved.indexOf('council') === i && R.drag.view === 'home';
// 2 · "Update to latest": reload → clear caches → stop and explain; a stuck build is not offered again
const step = async () => { await p.evaluate(() => { PWA.served = 'ffffffffffffffff'; const o = document.getElementById('pwa-update'); if (o) o.remove(); pwaAnnounceUpdate(); });
  const nav = p.waitForNavigation({ timeout: 6000 }).catch(() => null); await p.click('#pwa-doupdate'); const n = await nav; if (n) await boot(); return !!n; };
R.upd = { label: await p.evaluate(() => { pwaAnnounceUpdate(); const t = document.getElementById('pwa-doupdate').textContent; document.getElementById('pwa-update').remove(); return t; }) };
R.upd.r1 = await step(); R.upd.s1 = await p.evaluate(() => JSON.parse(localStorage.getItem('gb.upd57') || '{}').tries); R.upd.url1 = /gbv=/.test(p.url());
R.upd.r2 = await step(); R.upd.s2 = await p.evaluate(() => JSON.parse(localStorage.getItem('gb.upd57') || '{}').tries);
R.upd.r3 = await step(); R.upd.stuck = await p.evaluate(() => ({ text: (document.getElementById('pwa-update') || {}).textContent || '', stuck: upd57Stuck('ffffffffffffffff') }));
R.upd.landed = await p.evaluate(() => { localStorage.setItem('gb.upd57', JSON.stringify({ to: APP_BUILD, tries: 1, at: Date.now() })); upd57Boot(); return localStorage.getItem('gb.upd57'); });
ok.update = R.upd.label === 'Update to latest' && R.upd.r1 && R.upd.s1 === 1 && R.upd.url1 && R.upd.r2 && R.upd.s2 === 2 && !R.upd.r3 && /keeps loading build/.test(R.upd.stuck.text) && R.upd.stuck.stuck && R.upd.landed === '{}';
// 3 · panes: split, collapse, reset, height, persistence, full screen, new tab, Studio
await p.evaluate(() => go('genui')); await p.waitForTimeout(600);
const sp = async () => p.evaluate(() => { const s = document.querySelector('.gu-panes .p57-split'), r = s.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + Math.min(r.height / 2, 200) }; });
const codeW = () => p.evaluate(() => Math.round(document.querySelector('.gu-code').getBoundingClientRect().width));
R.pane = { w0: await codeW() };
let s0 = await sp(); await p.mouse.move(s0.x, s0.y); await p.mouse.down(); await p.mouse.move(s0.x - 200, s0.y, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(200);
R.pane.w1 = await codeW();
s0 = await sp(); await p.mouse.move(s0.x, s0.y); await p.mouse.down(); await p.mouse.move(1430, s0.y, { steps: 10 }); await p.mouse.up(); await p.waitForTimeout(200);
R.pane.collapsed = await p.evaluate(() => ({ state: document.querySelector('.gu-panes').dataset.p57, prevHidden: getComputedStyle(document.querySelector('.gu-prev')).display === 'none' }));
s0 = await sp(); await p.mouse.dblclick(s0.x, s0.y); await p.waitForTimeout(200);
R.pane.reset = await p.evaluate(() => document.querySelector('.gu-panes').dataset.p57 === '' && getComputedStyle(document.querySelector('.gu-prev')).display !== 'none');
const hh = await p.evaluate(() => { const h = document.querySelector('.gu-prev .p57-h').getBoundingClientRect(); return { x: h.left + h.width / 2, y: h.top + h.height / 2, h0: document.querySelector('.gu-preview').getBoundingClientRect().height }; });
await p.mouse.move(hh.x, hh.y); await p.mouse.down(); await p.mouse.move(hh.x, hh.y + 150, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(200);
R.pane.h = await p.evaluate(() => Math.round(document.querySelector('.gu-preview').getBoundingClientRect().height)); R.pane.h0 = Math.round(hh.h0);
await p.reload(); await boot(); await p.evaluate(() => go('genui')); await p.waitForTimeout(600);
R.pane.kept = await p.evaluate(() => Math.round(document.querySelector('.gu-preview').getBoundingClientRect().height));
R.pane.buttons = await p.evaluate(() => ({ full: !!document.querySelector('.gu-prevbar [data-p57full]'), pop: !!document.querySelector('.gu-prevbar [data-p57pop]') }));
await p.evaluate(() => document.querySelector('.gu-prevbar [data-p57full]').click()); await p.waitForTimeout(400);
R.pane.full = await p.evaluate(() => !!document.fullscreenElement || !!document.querySelector('.gu-prev.p57-max'));
await p.evaluate(() => { if (document.fullscreenElement) document.exitFullscreen(); const m = document.querySelector('.p57-max'); if (m) m.classList.remove('p57-max'); });
await p.evaluate(() => go('studio')); await p.waitForTimeout(500);
R.pane.studio = await p.evaluate(() => { const s = document.querySelector('#view-studio .studio .p57-split'); return !!s && !s.hidden; });
ok.panes = R.pane.w1 < R.pane.w0 - 120 && R.pane.collapsed.state === 'a' && R.pane.collapsed.prevHidden && R.pane.reset && R.pane.h > R.pane.h0 + 100 && Math.abs(R.pane.kept - R.pane.h) < 4 && R.pane.buttons.full && R.pane.buttons.pop && R.pane.full && R.pane.studio;
// 4 · the fixer: a case that passes on a clean copy is "nothing to fix", with no model call
R.fix = await p.evaluate(async () => { GAUNTLET_LAST = { results: [{ id: 'store-no-bulk-in-localstorage', ok: false }] }; const log = [];
  const j = await gfx54Fix({ cases: [{ id: 'store-no-bulk-in-localstorage' }] }, t => log.push(t)); return { state: j.verdict.state, calls: j.calls, why: j.verdict.why.slice(0, 120), log: log.slice(0, 3) }; });
ok.fixer = R.fix.state === 'environment' && R.fix.calls === 0;
ok.errors = errs.length === 0;
console.log(JSON.stringify({ R, errs }));
for (const k in ok) console.log((ok[k] ? 'PASS ' : 'FAIL ') + k);
console.log(Object.values(ok).every(Boolean) ? 'PASS p57' : 'FAIL p57');
await b.close();
