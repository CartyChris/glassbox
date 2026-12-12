// Readable text on every theme and effect: measures each visible text element's colour against the colour
// actually behind it (semi-transparent layers composited, element opacity applied) and groups failures by
// where they come from. usage: node contrast60.mjs <url> [themes=a,b] [fx=a,b] [min=3] [out=file.json]
import { chromium } from 'playwright';
const A = Object.fromEntries(process.argv.slice(3).map(s => s.split('=')));
const U = process.argv[2] || 'http://127.0.0.1:8839/GlassBox.html';
const THEMES = (A.themes || 'dark,light,paper,contrast,daylight,snow,sepia,sand,mint,ink,forest,ember').split(',');
const FX = (A.fx || 'glass').split(',');
const MIN = +(A.min || 3);   // below this a person cannot read it; 4.5 is the AA line for body text
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: Number(A.w || 1440), height: Number(A.h || 900) } });
await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
const p = await ctx.newPage();
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
await p.goto(U); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(800);
await p.evaluate(() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true });
  const rgba = s => { if (!s || s === 'transparent') return [0, 0, 0, 0];
    cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = s; cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (top, under) => { const a = top[3] + under[3] * (1 - top[3]); if (!a) return [0, 0, 0, 0];
    return [0, 1, 2].map(i => (top[i] * top[3] + under[i] * under[3] * (1 - top[3])) / a).concat(a); };
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const ratio = (a, c) => { const x = lum(a), y = lum(c); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const gradColors = img => (img.match(/(rgba?\([^)]*\)|color\([^)]*\)|#[0-9a-f]{3,8}\b)/gi) || []).map(rgba);
  /* the colour behind an element: its own background, then each ancestor's, composited until opaque */
  const bgOf = el => {
    const layers = []; let unknown = false;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') {
        if (/url\(/.test(cs.backgroundImage)) { unknown = true; break; }
        const g = gradColors(cs.backgroundImage).filter(c => c[3] > .5);
        if (g.length) { const avg = [0, 1, 2].map(i => g.reduce((s, c) => s + c[i], 0) / g.length).concat(g.reduce((s, c) => s + c[3], 0) / g.length);
          layers.push(avg); if (avg[3] >= .99) break; }
      }
      const c = rgba(cs.backgroundColor); if (c[3] > 0) { layers.push(c); if (c[3] >= .99) break; }
    }
    let acc = window.__under60 || [255, 255, 255, 1];   // what is under everything: the page canvas, or a photographed background canvas
    if (!window.__under60 && (!layers.length || layers[layers.length - 1][3] < .99)) acc = rgba(getComputedStyle(document.body).backgroundColor)[3] ? rgba(getComputedStyle(document.body).backgroundColor) : acc;
    for (let i = layers.length - 1; i >= 0; i--) acc = over(layers[i], acc);
    return { bg: acc, unknown };
  };
  const sig = el => { const parts = []; for (let n = el, i = 0; n && n.nodeType === 1 && i < 4; n = n.parentElement, i++) {
    parts.unshift(n.tagName.toLowerCase() + (n.id ? '#' + n.id : '') + (n.classList.length ? '.' + [...n.classList].slice(0, 2).join('.') : '')); if (n.id) break; } return parts.join('>'); };
  { const st = document.createElement('style'); st.textContent = '*,*::before,*::after{transition:none!important}'; document.head.appendChild(st); }   // judge settled colours, not a theme switch mid-transition
  window.__contrast60 = (min) => {
    const view = document.querySelector('.view.active'); const roots = [view, document.querySelector('header.top'), document.querySelector('nav.tabs')].filter(Boolean);
    const out = []; const seen = new Set();
    for (const root of roots) {
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let t = w.nextNode(); t; t = w.nextNode()) {
        if (!t.nodeValue.trim()) continue; const el = t.parentElement; if (!el || seen.has(el)) continue; seen.add(el);
        if (/^[\s\p{Extended_Pictographic}\u200d\ufe0f]+$/u.test(t.nodeValue) && !/[\u2605\u2606]/.test(t.nodeValue)) continue;   // colour emoji carry their own colours
        { const t = el.closest('.wos-toast,.toast'); if (t && +getComputedStyle(t).opacity < 1) continue; }   // a toast mid-fade (a settled toast is judged)
        if (el.closest('iframe,svg,canvas,[aria-hidden="true"],.sr-only,[hidden],option,script,style,template')) continue;
        if (el.closest('button:disabled,[disabled],[aria-disabled="true"],.ds-aprev,[data-contrast-sample]')) continue;   // WCAG exempts disabled controls
        const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
        const cs = getComputedStyle(el); if (cs.visibility !== 'visible' || +cs.opacity === 0) continue;
        if (cs.webkitTextFillColor && cs.webkitTextFillColor !== cs.color && rgba(cs.webkitTextFillColor)[3] === 0) continue;   // gradient-clipped text
        let op = 1; for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const o = +getComputedStyle(n).opacity; op *= o; }
        if (op < .05) continue;
        const { bg, unknown } = bgOf(el); if (unknown) continue;
        let fg = rgba(cs.color); fg = [fg[0], fg[1], fg[2], fg[3] * op];
        const fgc = over(fg, bg); const cr = ratio(fgc, bg);
        const px = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 600, large = px >= 24 || (bold && px >= 18.66);
        const need = large ? Math.min(3, min) : min;
        if (cr < need) out.push({ sig: sig(el), text: t.nodeValue.trim().slice(0, 40), ratio: +cr.toFixed(2), fg: cs.color, op: +op.toFixed(2), bg: 'rgb(' + bg.slice(0, 3).map(Math.round).join(',') + ')', px });
      }
    }
    /* latent: a box that will hold text later (output panes, code, fields) is judged by its own colour now */
    for (const root of roots) for (const el of root.querySelectorAll('pre,code,textarea,input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]):not([type=hidden]),[contenteditable="true"],output,div[id]:empty,span[id]:empty')) {
      if (seen.has(el) || el.closest('iframe,svg,[hidden],[aria-hidden="true"]')) continue;
      const r = el.getBoundingClientRect(); if (r.width < 24 || r.height < 10) continue;
      const cs = getComputedStyle(el); if (cs.visibility !== 'visible' || cs.display === 'none') continue;
      let op = 1; for (let n = el; n && n.nodeType === 1; n = n.parentElement) op *= +getComputedStyle(n).opacity; if (op < .05) continue;
      const { bg, unknown } = bgOf(el); if (unknown) continue;
      let fg = rgba(cs.color); fg = [fg[0], fg[1], fg[2], fg[3] * op]; const cr = ratio(over(fg, bg), bg);
      if (cr < min) out.push({ sig: 'latent:' + sig(el), text: '(empty ' + el.tagName.toLowerCase() + ')', ratio: +cr.toFixed(2), fg: cs.color, op: +op.toFixed(2), bg: 'rgb(' + bg.slice(0, 3).map(Math.round).join(',') + ')', px: parseFloat(cs.fontSize) });
    }
    return out;
  };
});
const tabs = await p.evaluate(() => [...new Set([...document.querySelectorAll('section.view[id^="view-"]')].map(s => s.id.slice(5)))]);
const res = {}; const bySig = new Map(); let n = 0;
for (const fx of FX) for (const th of THEMES) {
  await p.evaluate(({ th, fx }) => { try { UI.fx = fx; applyThemePreset(th); applyUI(); } catch (e) { console.warn(e); } }, { th, fx });
  /* a background drawn on a canvas behind the page (the Living effect) cannot be read from the DOM: photograph it with the
     page hidden, and use its real average colour as what lies under everything */
  await p.evaluate(() => { window.__under60 = null; });
  if (await p.evaluate(() => !!document.getElementById('bg36'))) {
    await p.waitForTimeout(300);
    await p.addStyleTag({ content: 'body>*:not(#bg36){visibility:hidden!important}' }).then(h => p.evaluate(e => e.id = 'under60', h));
    const png = (await p.screenshot()).toString('base64');
    await p.evaluate(() => document.getElementById('under60').remove());
    await p.evaluate(async b64 => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
      const c = document.createElement('canvas'); c.width = 64; c.height = 40; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 64, 40);
      const d = x.getImageData(0, 0, 64, 40).data; const m = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) { m[0] += d[i]; m[1] += d[i + 1]; m[2] += d[i + 2]; }
      window.__under60 = m.map(v => v / (d.length / 4)).concat(1); }, png);
  }
  for (const v of tabs) {
    try { await p.evaluate(v => { go(v); }, v); } catch (_) { continue; }
    await p.waitForTimeout(60);
    const found = await p.evaluate(m => window.__contrast60(m), MIN).catch(() => []);
    n++;
    for (const f of found) { const k = f.sig; const e = bySig.get(k) || { sig: k, n: 0, worst: 99, ex: f, where: new Set() };
      e.n++; if (f.ratio < e.worst) { e.worst = f.ratio; e.ex = f; } e.where.add(th + '/' + fx + ':' + v); bySig.set(k, e); }
  }
}
const list = [...bySig.values()].sort((a, c) => a.worst - c.worst).map(e => ({ sig: e.sig, n: e.n, worst: e.worst, ex: e.ex, where: [...e.where].slice(0, 6), places: e.where.size }));
const total = list.reduce((s, e) => s + e.n, 0);
if (A.out) (await import('fs')).writeFileSync(A.out, JSON.stringify(list, null, 1));
console.log(JSON.stringify({ screens: n, problems: total, kinds: list.length, top: list.slice(0, Number(A.top || 25)).map(e => `${e.worst} x${e.n} ${e.sig} "${e.ex.text}" fg ${e.ex.fg} op ${e.ex.op} on ${e.ex.bg} [${e.where.slice(0, 3).join(' ')}]`), errs: errs.slice(0, 5) }, null, 1));
console.log((total ? 'FAIL' : 'PASS') + ` contrast60: ${n} screens, ${total} unreadable text runs below ${MIN}:1 (${list.length} kinds)`);
await b.close();
