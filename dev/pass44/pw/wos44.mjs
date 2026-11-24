// the web desktop with section windows (copies of the app): no redraw loop, nothing left behind. usage: node wos44.mjs <url>
import { webkit } from 'playwright';
const [url] = process.argv.slice(2); const b = await webkit.launch(); const ctx = await b.newContext({ viewport: { width: 420, height: 912 }, hasTouch: true, isMobile: true });
let docs = 0; await ctx.route(u => u.href.split(/[?#]/)[0] === url, r => { docs++; r.continue(); }); await ctx.route(/:(11434|8791|8792|8890)\//, r => r.abort());
const p = await ctx.newPage(); await p.addInitScript(() => { try { localStorage.getItem('gb.onboarding') || localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto(url); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(1500);
await p.evaluate(() => { window.__g = 0; const g = go; window.go = function (v) { __g++; return g(v); }; go('webos'); });
await p.waitForTimeout(800); docs = 0; await p.evaluate(() => { wosOpen('feat-assistant'); wosOpen('feat-library'); }); await p.waitForTimeout(9000); const loaded = docs, gW = await p.evaluate(() => { const g = __g; __g = 0; return g; });
await p.evaluate(() => { go('home'); window.__m = 0; new MutationObserver(l => { __m += l.length; }).observe(document.documentElement, { childList: true, attributes: true, subtree: true }); }); await p.waitForTimeout(500); await p.evaluate(() => { __g = 0; __m = 0; }); await p.waitForTimeout(8000);
const r = await p.evaluate(() => ({ go: __g, mutations: __m, frames: document.querySelectorAll('#wos-root iframe').length })); r.docsLoaded = loaded; r.goWhileOnDesktop = gW;
console.log(JSON.stringify(r)); console.log(r.go === 0 && r.mutations < 40 && r.frames === 0 && loaded <= 4 ? 'PASS web desktop' : 'FAIL web desktop'); await b.close();
