// Steady-phone gate (WebKit, iPhone Air, Home Screen app, iOS viewport rule emulated). usage: node steady44.mjs <url>
// iOS gives a Home Screen page shorter than the screen a viewport short by the top inset, and the full screen to one as tall
// as it (measured on the iPhone Air simulator, iOS 27: 844/912, clientHeight stays 844). Each line is a measurement.
import { webkit } from 'playwright';
const [url] = process.argv.slice(2); const H = 912, SAT = 68, SAB = 34;
const b = await webkit.launch(); const ctx = await b.newContext({ viewport: { width: 420, height: H - SAT }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 });
const errs = []; let ollama = 0;
await ctx.route(/:(11434|8791|8792|8890|9137|8787|8000|8888|1234|11435|8080)\//, r => { if (/:11434/.test(r.request().url())) ollama++; r.abort(); });
await ctx.route(u => u.pathname.endsWith('.html') && u.port === new URL(url).port, async r => { const res = await r.fetch(); let h = await res.text();
  h = h.replaceAll('env(safe-area-inset-top)', SAT + 'px').replaceAll('env(safe-area-inset-bottom)', SAB + 'px').replaceAll('100lvh', H + 'px'); await r.fulfill({ response: res, body: h, headers: { ...res.headers(), 'content-length': undefined } }); });
await ctx.addInitScript(({ H, SAT }) => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {}
  Object.defineProperty(navigator, 'standalone', { get: () => true }); Object.defineProperty(screen, 'height', { get: () => H }); Object.defineProperty(screen, 'width', { get: () => 420 });
  const RAF = window.requestAnimationFrame.bind(window); window.__raf = 0; window.requestAnimationFrame = function (cb) { window.__raf++; return RAF(cb); };
  window.__v = { full: false, flips: 0 }; Object.defineProperty(window, 'innerHeight', { get: () => window.__v.full ? H : H - SAT, configurable: true });
  const tick = () => { const de = document.documentElement; if (document.body) { const full = Math.max(de.offsetHeight, document.body.offsetHeight) >= H; if (full !== window.__v.full) { window.__v.full = full; window.__v.flips++; dispatchEvent(new Event('resize')); window.visualViewport && visualViewport.dispatchEvent(new Event('resize')); } } if (!window.__stopTick) RAF(tick); }; RAF(tick);
  const sa = Element.prototype.setAttribute; window.__w = { same: 0, all: 0 }; Element.prototype.setAttribute = function (k, v) { if (window.__w.on) { window.__w.all++; if (this.getAttribute(k) === String(v)) window.__w.same++; } return sa.call(this, k, v); };
}, { H, SAT });
const open = async () => { const p = await ctx.newPage(); p.on('pageerror', e => { if (!/access control|Load failed|due to/.test(e.message)) errs.push(e.message.slice(0, 160)); }); await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(1500); return p; };
const p = await open(); const o0 = ollama; const t0 = Date.now();
const r = await p.evaluate(async () => {
  const S = ms => new Promise(r => setTimeout(r, ms)), o = {}, de = document.documentElement, dock = document.getElementById('dock36');
  // 1. no viewport feedback at rest: the page and the bar hold still
  { const f0 = __v.flips, tops = new Set(), hs = new Set(); const t = performance.now(); while (performance.now() - t < 5000) { tops.add(Math.round(dock.getBoundingClientRect().top)); hs.add(document.body.offsetHeight); await new Promise(r => requestAnimationFrame(r)); }
    o.loop = { flips: __v.flips - f0, barPositions: [...tops], pageHeights: [...hs] }; o.loopOk = __v.flips - f0 <= 1 && tops.size === 1 && hs.size === 1; }
  o.bar = { bottom: Math.round(dock.getBoundingClientRect().bottom), screen: 912 }; o.barOk = o.bar.bottom <= 912 && o.bar.bottom >= 880;
  // 2. typing: the bar leaves and comes back, the document does not grow or stay scrolled
  go('assistant'); await S(300); { const ta = document.getElementById('asst-input'), y = dock.getBoundingClientRect().top; let grew = 0; ta.focus(); for (let i = 0; i < 30; i++) { grew = Math.max(grew, document.scrollingElement.scrollHeight); await S(16); }
    const hid = dock.getAttribute('data-kb') === '1'; ta.blur(); await S(1000); o.typing = { hid, docHeight: grew, back: Math.abs(dock.getBoundingClientRect().top - y) < 1, scrolled: scrollY };
    o.typingOk = hid && grew <= 912 && o.typing.back && scrollY === 0; }
  // 3. text never changes height after it is drawn: every page, opened and drawn again
  { const bad = []; let seen = 0; const ids = REGISTRY.tabs.map(t => t.id).filter(id => id && !tabHidden(id));
    for (const id of ids) { for (let k = 0; k < 2; k++) { go(id); const v = document.getElementById('view-' + id); if (!v) continue; const m = new Map(); const t = performance.now(); await new Promise(r => requestAnimationFrame(r));
      while (performance.now() - t < 620) { v.querySelectorAll('p,.help').forEach(e => { if ((e.textContent || '').trim().length < 260) return; const h = e.offsetHeight; if (!h) return; seen++; const was = m.get(e); if (was !== undefined && Math.abs(was - h) > 1) bad.push(id + ': ' + was + '>' + h + ' ' + (e.textContent || '').trim().slice(0, 30)); m.set(e, h); }); await S(24); } } }
    o.text = { changed: bad.length, sample: bad.slice(0, 6), samples: seen }; o.textOk = bad.length === 0 && seen > 100; }
  // 4. a page switch does not write what is already there
  { const ids = ['home', 'settings', 'brain', 'models', 'assistant', 'local']; __w.on = true; for (const id of ids) { go(id); await S(120); } __w.on = false; o.writes = { samePerSwitch: Math.round(__w.same / ids.length), allPerSwitch: Math.round(__w.all / ids.length) }; o.writesOk = o.writes.samePerSwitch < 60; }
  // 5. activity coming and going does not move the page
  { SUGGEST.on = false; AGENTBAR_LAST = ''; renderAgentBar(); go('home'); await S(300); renderAgentBar(); const main = document.getElementById('main'), y0 = main.getBoundingClientRect().top; logEvent('call', { model: 'x/y' }); renderAgentBar(); await S(80); const y1 = main.getBoundingClientRect().top; o.activity = { before: y0, during: y1, shown: !!document.querySelector('.agentbar .ab-state.busy') }; o.activityOk = y0 === y1 && o.activity.shown; }
  // 6. no field makes iOS zoom the page
  { let small = 0, n = 0; for (const id of REGISTRY.tabs.map(t => t.id).filter(id => id && !tabHidden(id))) { const v = document.getElementById('view-' + id); if (!v) continue; v.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]),textarea').forEach(e => { n++; if (parseFloat(getComputedStyle(e).fontSize) < 16) small++; }); } o.fields = { under16: small, of: n }; o.fieldsOk = small === 0 && n > 100; }
  go('settings'); o.editorLoaded = !!document.getElementById('ed3-frame').srcdoc;
  return o;
});
// 7. nothing draws off screen: after every page was open, resting on Settings, no frame of any kind asks for the next one
{ const count = async () => { let n = 0; for (const f of p.frames()) { try { n += await f.evaluate(() => { const n = window.__raf || 0; window.__raf = 0; return n; }); } catch (_) {} } return n; };
  await p.evaluate(() => { window.__stopTick = true; }); await p.waitForTimeout(600); await count(); await p.waitForTimeout(2000); const n = await count(); r.offscreen = { framesPerSecond: Math.round(n / 2), editorLoaded: r.editorLoaded }; r.offscreenOk = n <= 2 && !r.editorLoaded; }
// 8. a phone does not keep probing itself
r.polling = { localProbes: ollama - o0, seconds: Math.round((Date.now() - t0) / 1000) }; r.pollingOk = r.polling.localProbes <= 30;
// 9. two windows of the app do not redraw each other
{ const q = await open(); for (const x of [p, q]) await x.evaluate(() => { window.__g = 0; const g0 = go; window.go = function (v) { window.__g++; return g0(v); }; });
  await p.evaluate(() => go('models')); await p.waitForTimeout(200); await q.evaluate(() => go('brain')); await p.waitForTimeout(6000); r.windows = [await p.evaluate(() => __g), await q.evaluate(() => __g)]; r.windowsOk = r.windows.every(n => n <= 6); }
r.errs = errs; console.log(JSON.stringify(r));
const bad = ['loopOk', 'barOk', 'typingOk', 'textOk', 'writesOk', 'activityOk', 'fieldsOk', 'offscreenOk', 'pollingOk', 'windowsOk'].filter(k => !r[k]);
console.log(bad.length || errs.length ? 'FAIL steady: ' + bad.join(', ') + (errs.length ? ' errors:' + errs.length : '') : 'PASS steady: no viewport feedback, text holds its height on every page, no redundant writes, nothing moves, zooms, draws or polls by itself');
await b.close();
