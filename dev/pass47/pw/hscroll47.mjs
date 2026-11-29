// Can anything be scrolled or pushed off the screen sideways? Every page at phone width, with every disclosure opened and
// every sub-tab shown, as a person would: neither the page nor the document may scroll sideways, and no element may stick out
// past the visible part of its page (the screen, or the page's own edge if that is narrower), except inside its own
// horizontal scroller (a table, code, a chip row). usage: node hscroll47.mjs <url> [engine] [width]
import { webkit, chromium } from 'playwright';
const [url, eng = 'webkit', w = '390'] = process.argv.slice(2);
const b = await (eng === 'webkit' ? webkit : chromium).launch(); const ctx = await b.newContext({ viewport: { width: +w, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
await ctx.route(/:(11434|8791|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
const p = await ctx.newPage(); await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} Object.defineProperty(navigator, 'standalone', { get: () => true }); });
await p.goto(url); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(1500);
const ids = await p.evaluate(() => REGISTRY.tabs.map(t => t.id).filter(id => id && !tabHidden(id)));
const bad = [];
for (const id of ids) {
  const r = await p.evaluate(async id => {
    go(id); await new Promise(r => setTimeout(r, 350));
    if (id === 'local' && document.getElementById('lc-scan')) { document.getElementById('lc-scan').click(); await new Promise(r => setTimeout(r, 4000)); }
    const v = document.getElementById('view-' + id); if (!v) return null;
    v.querySelectorAll('details').forEach(d => d.open = true);
    const subs = [...v.querySelectorAll('.subtab,[data-sub],[role=tab]')].slice(0, 16);
    const out = { id, sw: 0, cw: v.clientWidth, doc: 0, sticks: [] };
    const check = () => {
      out.sw = Math.max(out.sw, v.scrollWidth);
      const de = document.documentElement; out.doc = Math.max(out.doc, de.scrollWidth - de.clientWidth);
      const vr = v.getBoundingClientRect(), R = Math.min(de.clientWidth, vr.left + v.clientWidth), L = Math.max(0, vr.left);
      const scrollerOf = e => { for (let a = e.nodeType === 3 ? e.parentElement : e.parentElement; a && a !== v; a = a.parentElement) { const s = getComputedStyle(a); if (/(auto|scroll)/.test(s.overflowX) && a.scrollWidth > a.clientWidth + 1) return a; if (/(hidden|clip)/.test(s.overflowX) && (s.textOverflow === 'ellipsis' || a.clientWidth < 4)) return a; } return null; };
      v.querySelectorAll('*').forEach(e => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return; if (r.right <= R + 1 && r.left >= L - 1) return;
        const cs = getComputedStyle(e); if (cs.position === 'fixed' || cs.visibility === 'hidden' || cs.opacity === '0') return;
        if (e.closest('svg') && e.tagName.toLowerCase() !== 'svg') return; if (scrollerOf(e)) return;
        // something already clipped by an ancestor that is meant to clip (an ellipsis line, an avatar) is not text off the screen
        out.sticks.push((e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + String(e.className && e.className.baseVal != null ? e.className.baseVal : e.className).split(' ')[0]) + ' ' + Math.round(r.left) + '..' + Math.round(r.right) + ' "' + (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 34) + '"'); });
      // text that runs out of its own box (a long word, a URL, a nowrap line) is not inside the box's rect, so measure the text itself
      const tw = document.createTreeWalker(v, NodeFilter.SHOW_TEXT); const rg = document.createRange(); let t;
      while ((t = tw.nextNode())) { if (!t.data.trim()) continue; const pe = t.parentElement; if (!pe || pe.closest('svg,script,style,textarea')) continue; rg.selectNodeContents(t); const r = rg.getBoundingClientRect();
        if (r.width < 1 || r.height < 1 || (r.right <= R + 1 && r.left >= L - 1)) continue; const cs = getComputedStyle(pe); if (cs.visibility === 'hidden' || cs.position === 'fixed') continue; if (scrollerOf(t)) continue;
        out.sticks.push('text in ' + (pe.id ? '#' + pe.id : pe.tagName.toLowerCase() + '.' + String(pe.className).split(' ')[0]) + ' ' + Math.round(r.left) + '..' + Math.round(r.right) + ' "' + t.data.trim().replace(/\s+/g, ' ').slice(0, 34) + '"'); }
    };
    check(); for (const s of subs) { try { s.click(); } catch (_) {} await new Promise(r => setTimeout(r, 140)); v.querySelectorAll('details').forEach(d => d.open = true); check(); }
    v.scrollLeft = 400; out.scrolledTo = v.scrollLeft; v.scrollLeft = 0;
    window.scrollTo(400, 0); out.docScrolled = window.scrollX; window.scrollTo(0, 0);
    out.sticks = [...new Set(out.sticks)]; out.n = out.sticks.length; out.sticks = out.sticks.slice(0, 8); return out; }, id);
  if (r && (r.scrolledTo > 0 || r.docScrolled > 0 || r.n)) bad.push(r);
}
bad.forEach(r => console.log(r.id, 'scrollWidth', r.sw, '/', r.cw, 'scrolledTo', r.scrolledTo, 'doc', r.docScrolled, 'spilling', r.n, '\n   ' + r.sticks.join('\n   ')));
console.log((bad.length ? 'FAIL' : 'PASS') + ' sideways (' + eng + ' ' + w + '): ' + bad.length + ' of ' + ids.length + ' pages can scroll or spill sideways');
await b.close();
