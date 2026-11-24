// who asks for frames off screen? usage: node raf44.mjs <url>
import { webkit } from 'playwright';
const [url] = process.argv.slice(2);
const b = await webkit.launch(); const ctx = await b.newContext({ viewport: { width: 420, height: 912 }, hasTouch: true, isMobile: true });
const p = await ctx.newPage();
await ctx.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} const R = window.requestAnimationFrame; window.__n = 0; window.requestAnimationFrame = function (cb) { window.__n++; window.__last = cb && String(cb).slice(0, 120); return R.call(window, cb); }; });
await p.goto(url); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(1500);
const ids = await p.evaluate(() => REGISTRY.tabs.map(t => t.id).filter(id => id && !tabHidden(id)));
const count = async () => { const o = []; for (const f of p.frames()) { try { const el = f === p.mainFrame() ? null : await f.frameElement(); const id = el ? await el.evaluate(e => e.id || e.className || e.title || e.outerHTML.slice(0, 90)) : 'MAIN'; o.push([id, await f.evaluate(() => { const n = window.__n; window.__n = 0; return [n, window.__last]; })]); } catch (e) { } } return o; };
for (const id of ids) { await p.evaluate(id => go(id), id); await p.waitForTimeout(700); }
await p.evaluate(() => go('settings')); await p.waitForTimeout(500); await count(); await p.waitForTimeout(2000);
for (const [id, [n, l]] of await count()) console.log(n / 2, '/s', id, n ? l : '');
await b.close();
