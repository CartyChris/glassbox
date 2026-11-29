// iOS tab-bar probe (WebKit, phone, Home Screen app emulated). usage: node iosprobe.mjs <url> [gap=34]
// Every line is a measurement; the build passes when every "ok" is true.
import { webkit } from 'playwright';
const [url, gap = '34'] = process.argv.slice(2);
const b = await webkit.launch(); const ctx = await b.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 });
  // tests never touch services running on this machine (a real Unsloth Studio on 8888 answers without CORS, which WebKit reports as a page error)
await ctx.route(/:(11434|8791|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
await p.addInitScript(g => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {}
  Object.defineProperty(navigator, 'standalone', { get: () => true });
  /* the iOS 26 short-viewport case: the screen is taller than the app's area */
  Object.defineProperty(screen, 'height', { get: () => innerHeight + (+g) }); }, gap);
await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(900);
const r = await p.evaluate(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms)), raf = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const o = {}, de = document.documentElement, dock = document.getElementById('dock36'), cs = e => getComputedStyle(e);
  o.standalone = de.getAttribute('data-standalone'); o.shell = de.getAttribute('data-shell'); o.vgap = cs(de).getPropertyValue('--vgap39').trim();
  // 1. no rubber-banding: the page itself never scrolls or bounces; lists contain their own overscroll
  const v = document.querySelector('.view.active');
  o.overscroll = { html: cs(de).overscrollBehaviorY, body: cs(document.body).overscrollBehaviorY, view: cs(v).overscrollBehaviorY };
  o.overscrollOk = o.overscroll.html === 'none' && o.overscroll.body === 'none' && /contain|none/.test(o.overscroll.view);
  // 2. touch: no grey flash, no text selection / callout on long press, no double-tap zoom, press state can show
  const btn = dock.querySelector('button'), bs = cs(btn), ds = cs(dock);
  o.touch = { highlight: bs.webkitTapHighlightColor, select: ds.webkitUserSelect || ds.userSelect, callout: ds.webkitTouchCallout, action: ds.touchAction, touchstart: !!(window.__gb && __gb.NAV43 && __gb.NAV43.touch) };
  /* -webkit-touch-callout exists only in iOS WebKit; where the engine does not know it, it cannot be checked here */
  o.touch.calloutKnown = CSS.supports('-webkit-touch-callout', 'none');
  o.touchOk = /rgba\(0, 0, 0, 0\)|transparent/.test(o.touch.highlight) && o.touch.select === 'none' && (!o.touch.calloutKnown || o.touch.callout === 'none') && /manipulation/.test(o.touch.action) && o.touch.touchstart;
  // 3. the bar is never rebuilt by moving around: same nodes before and after 24 switches, no child-list mutations
  const muts = { dock: 0, sub: 0, html: 0 }; const before = [...dock.children];
  const mo1 = new MutationObserver(l => muts.dock += l.length); mo1.observe(dock, { childList: true, subtree: true });
  let sub = document.getElementById('subnav39'); let mo2;
  const hubs = hub39Slots(), multi = hubs.find(h => h.views.length > 3) || hubs[0];
  go(multi.views[0]); await raf(); sub = document.getElementById('subnav39');
  if (sub) { mo2 = new MutationObserver(l => muts.sub += l.filter(x => x.type === 'childList').length); mo2.observe(sub, { childList: true, subtree: true }); }
  const sc = document.scrollingElement; sc.scrollTop = 0; let docMoved = 0;
  for (let k = 0; k < 2; k++) for (const id of multi.views.slice(0, 6)) { go(id); await raf(); docMoved = Math.max(docMoved, sc.scrollTop, scrollY); }
  mo2 && mo2.disconnect();   /* within one tab: the sections row must not be rebuilt; between tabs it is, by design */
  for (const h of hubs) { dock39Tap(h.id); await raf(); docMoved = Math.max(docMoved, sc.scrollTop, scrollY); }
  mo1.disconnect();
  o.rebuild = { dockMutations: muts.dock, sameNodes: before.every((n, i) => dock.children[i] === n), subnavChildMutations: muts.sub, documentScrolled: docMoved };
  o.rebuildOk = muts.dock === 0 && o.rebuild.sameNodes && muts.sub === 0 && docMoved === 0;
  // 4. resize storms (keyboard animation, rotation) write nothing when nothing changed
  const mo3 = new MutationObserver(l => muts.html += l.length); mo3.observe(de, { attributes: true });
  for (let i = 0; i < 30; i++) { dispatchEvent(new Event('resize')); window.visualViewport && visualViewport.dispatchEvent(new Event('resize')); }
  await sleep(50); mo3.disconnect(); o.resizeWrites = muts.html; o.resizeOk = muts.html === 0;
  // 5. keyboard: typing in a field hides the bar (as native tab bars do) and nothing jumps; it comes back after
  go('assistant'); await raf(); const ta = document.getElementById('asst-input');
  const y0 = dock.getBoundingClientRect().top, g0 = cs(de).getPropertyValue('--vgap39').trim();
  ta.focus(); await sleep(120);
  const hid = dock.getAttribute('data-kb') === '1' && (cs(dock).visibility === 'hidden' || +cs(dock).opacity === 0 || /matrix/.test(cs(dock).transform));
  const gKb = cs(de).getPropertyValue('--vgap39').trim();
  ta.blur(); await sleep(450);
  o.keyboard = { hiddenWhileTyping: hid, gapFrozen: gKb === g0, back: dock.getAttribute('data-kb') !== '1' && Math.abs(dock.getBoundingClientRect().top - y0) < 1 && cs(dock).visibility !== 'hidden' };
  o.keyboardOk = o.keyboard.hiddenWhileTyping && o.keyboard.gapFrozen && o.keyboard.back;
  // 6. the last thing on a long page scrolls clear of the bar
  o.clearance = {};
  for (const id of ['settings', 'home', 'upgrade']) { go(id); await raf(); const vs = document.querySelector('.view.active');
    /* deferred cards grow as they are reached: scroll until the end stops moving */
    for (let i = 0, h = -1; i < 40 && h !== vs.scrollHeight; i++) { h = vs.scrollHeight; vs.scrollTop = h; await raf(); }
    const wrap = vs.querySelector('.wrap') || vs; const kids = [...wrap.children].filter(e => e.offsetParent && e.getBoundingClientRect().height > 0);
    const last = kids[kids.length - 1]; o.clearance[id] = last ? Math.round(dock.getBoundingClientRect().top - last.getBoundingClientRect().bottom) : null; }
  o.clearanceOk = Object.values(o.clearance).every(x => x == null || x >= 0);
  // 7. the bar sits on the home indicator: inside the screen, above the safe area
  const r = dock.getBoundingClientRect(); o.bar = { top: Math.round(r.top), bottom: Math.round(r.bottom), inner: innerHeight, h: Math.round(r.height) };
  o.barOk = r.height >= 48 && r.bottom <= innerHeight + parseFloat(o.vgap || '0') + 0.5 && r.bottom > innerHeight - 60;
  return o;
});
r.errs = errs; console.log(JSON.stringify(r));
const ok = ['overscrollOk', 'touchOk', 'rebuildOk', 'resizeOk', 'keyboardOk', 'clearanceOk', 'barOk'].filter(k => !r[k]);
console.log(ok.length || errs.length ? 'FAIL ios bar: ' + ok.join(', ') + (errs.length ? ' errors:' + errs.length : '') : 'PASS ios bar: no page bounce, touch-clean, never rebuilt while moving, no writes on resize, hides for the keyboard, content clears it');
await b.close();
