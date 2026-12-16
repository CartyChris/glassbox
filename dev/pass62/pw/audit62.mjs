// Every section, one by one, on a phone in the installed app's shape. usage: node audit62.mjs <url> [webkit|chromium] [w] [h] [outDir]
// Records what makes a page awkward to use by thumb: wider than the screen, stuck behind the tab bar, scroll traps, tiny targets, focus zoom.
import { chromium, webkit } from 'playwright';
import fs from 'fs'; import path from 'path';
const U = process.argv[2] || 'http://127.0.0.1:8839/GlassBox.html', E = process.argv[3] || 'webkit', W = +(process.argv[4] || 420), H = +(process.argv[5] || 912), D = process.argv[6] || '';
const only = process.env.TABS ? process.env.TABS.split(',') : null;
const b = await ({ chromium, webkit })[E].launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: D ? 1.5 : 2 });
await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
await p.addInitScript(() => { try { Object.defineProperty(navigator, 'standalone', { get: () => true }); } catch (_) {} try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto(U); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(900);
const tabs = only || await p.evaluate(() => [...document.querySelectorAll('section.view')].map(v => v.id.slice(5)));
if (D) fs.mkdirSync(D, { recursive: true });
const out = {};
for (const t of tabs) {
  await p.evaluate(t => go(t), t); await p.waitForTimeout(D ? 650 : 350);
  if (D) await p.screenshot({ path: path.join(D, t + '-1.jpg'), type: 'jpeg', quality: 62 });
  out[t] = await p.evaluate(async t => {
    const v = document.querySelector('.view.active'), de = document.documentElement, W = innerWidth, H = innerHeight, r = {};
    const vis = e => { const c = getComputedStyle(e), q = e.getBoundingClientRect(); return c.visibility !== 'hidden' && c.display !== 'none' && q.width > 0 && q.height > 0 && +c.opacity > .05; };
    const nm = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
    r.id = v && v.id; r.docW = Math.max(de.scrollWidth, document.body.scrollWidth); r.docH = de.scrollHeight - de.clientHeight;
    const dock = document.querySelector('#dock36'), dockTop = dock && vis(dock) ? dock.getBoundingClientRect().top : H;
    // scrollers
    const sc = [v, ...v.querySelectorAll('*')].filter(e => { const c = getComputedStyle(e); return /auto|scroll/.test(c.overflowY) && e.scrollHeight > e.clientHeight + 6 && e.clientHeight > 40 && vis(e); });
    const main = sc.slice().sort((a, b) => b.clientHeight - a.clientHeight)[0];
    r.scroller = main ? nm(main) : 'none'; r.screens = main ? +(main.scrollHeight / main.clientHeight).toFixed(1) : 1;
    r.traps = sc.filter(e => { if (e === main) return false; let q = e.parentElement, inScroll = false; while (q) { if (sc.includes(q)) inScroll = true; q = q.parentElement; } return inScroll && e.clientHeight > H * .42; }).map(e => nm(e) + ' ' + e.clientHeight + '/' + e.scrollHeight);
    // wide: pushes past the right edge and no ancestor scrolls it
    const wide = []; for (const e of v.querySelectorAll('*')) { const q = e.getBoundingClientRect(); if (q.width && q.right > W + 1.5 && vis(e)) { let a = e.parentElement, ok = false; while (a && a !== document.body) { if (/auto|scroll|hidden|clip/.test(getComputedStyle(a).overflowX) && a !== v) { ok = true; break; } a = a.parentElement; } if (!ok) wide.push(nm(e) + ' →' + Math.round(q.right)); } }
    r.wide = wide.slice(0, 5); r.wideN = wide.length;
    // targets
    const it = [...v.querySelectorAll('button,a[href],select,input:not([type=hidden]),textarea,summary,[role=button]')].filter(vis);
    const small = it.filter(e => { if (/^(checkbox|radio)$/.test(e.type || '')) { const l = e.closest('label'); if (l) e = l; } if (e.tagName === 'A' && getComputedStyle(e).display === 'inline') return false; const q = e.getBoundingClientRect(); return Math.min(q.width, q.height) < 32; });
    r.controls = it.length; r.small = small.length; r.smallEx = small.slice(0, 5).map(e => { const q = e.getBoundingClientRect(); return nm(e) + ' ' + Math.round(q.width) + '×' + Math.round(q.height) + ' “' + (e.textContent || e.placeholder || '').trim().slice(0, 16) + '”'; });
    const fz = [...v.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]):not([type=file]):not([type=color]),textarea,select')].filter(e => vis(e) && parseFloat(getComputedStyle(e).fontSize) < 16);
    r.focusZoom = fz.length;
    // tiny text
    const tw = document.createTreeWalker(v, NodeFilter.SHOW_TEXT); let tiny = 0, tn; const tinyEx = []; while ((tn = tw.nextNode())) { if (!tn.data.trim()) continue; const e = tn.parentElement; if (!e || !vis(e)) continue; const f = parseFloat(getComputedStyle(e).fontSize); if (f > 0 && f < 11) { tiny++; if (tinyEx.length < 3) tinyEx.push(nm(e) + ' ' + f + 'px “' + tn.data.trim().slice(0, 18) + '”'); } } r.tiny = tiny; r.tinyEx = tinyEx;
    // end of the page vs the bar
    if (main) { main.scrollTop = main.scrollHeight; await new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q))); r.reachedEnd = Math.abs(main.scrollTop + main.clientHeight - main.scrollHeight) < 3; }
    let low = 0, lowE = null; for (const e of v.querySelectorAll('button,a,input,select,textarea,p,td,li,h3,pre,label,summary')) { if (!vis(e)) continue; const q = e.getBoundingClientRect(); if (q.bottom > low && q.top < H + 400 && q.left < W) { let a = e.parentElement, clip = false; while (a && a !== v) { const c = getComputedStyle(a); if (/auto|scroll|hidden|clip/.test(c.overflowY) && a !== main) { const k = a.getBoundingClientRect(); if (q.bottom > k.bottom + 1) { clip = true; break; } } a = a.parentElement; } if (!clip) { low = q.bottom; lowE = e; } } }
    r.underBar = Math.round(low - dockTop); r.lowest = lowE ? nm(lowE) : '';
    return r;
  }, t);
  if (D && out[t].screens > 1.3) await p.screenshot({ path: path.join(D, t + '-2.jpg'), type: 'jpeg', quality: 62 });
  await p.evaluate(() => { const v = document.querySelector('.view.active'); [v, ...v.querySelectorAll('*')].forEach(e => { if (e.scrollTop) e.scrollTop = 0; }); });
}
await b.close();
const flag = (t, r) => [r.docW > W ? 'page ' + r.docW + ' wide' : '', r.docH > 0 ? 'page scrolls ' + r.docH : '', r.wideN ? 'wide×' + r.wideN + ' ' + r.wide[0] : '', r.traps.length ? 'trap ' + r.traps.join('; ') : '', r.underBar > 0 ? 'under bar ' + r.underBar + ' ' + r.lowest : '', r.small ? 'small×' + r.small + '/' + r.controls : '', r.focusZoom ? 'focus-zoom×' + r.focusZoom : '', r.tiny ? 'tiny×' + r.tiny : '', r.screens > 10 ? 'long ' + r.screens : ''].filter(Boolean).join(' | ');
for (const t of tabs) console.log(t.padEnd(13), (out[t].scroller + '').slice(0, 34).padEnd(35), String(out[t].screens).padEnd(5), flag(t, out[t]));
console.log('errors', errs.length, [...new Set(errs)].slice(0, 5).join(' | '));
if (process.env.JSON_OUT) fs.writeFileSync(process.env.JSON_OUT, JSON.stringify(out, null, 1));
