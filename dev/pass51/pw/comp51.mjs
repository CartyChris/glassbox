import { chromium } from 'playwright';
const [url = 'http://127.0.0.1:8839/GlassBox.html'] = process.argv.slice(2);
const b = await chromium.launch();
for (const [w, h, n] of [[2000, 1090, 0], [2000, 1090, 12], [1440, 900, 3], [390, 844, 3]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
  const p = await ctx.newPage(); await p.addInitScript(() => { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); });
  await p.goto(url); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'));
  const r = await p.evaluate(async n => { go('assistant'); await new Promise(r => setTimeout(r, 400)); if (!achat()) document.getElementById('asst-new').click();
    const c = achat(); for (let i = 0; i < n; i++) c.msgs.push({ role: 'user', content: 'question ' + i }, { role: 'assistant', content: 'answer '.repeat(80) });
    renderAsst(); await new Promise(r => setTimeout(r, 400));
    const inp = document.getElementById('asst-input'), box = inp.closest('.asst-compose,.composer,.t40-compose,form,div'); const ib = inp.getBoundingClientRect();
    let comp = inp; for (let e = inp; e && e !== document.body; e = e.parentElement) { if (e.getBoundingClientRect().height > ib.height + 30 && e.getBoundingClientRect().height < 260) { comp = e; break; } }
    const cb = comp.getBoundingClientRect(), v = document.querySelector('.view.active'), th = document.getElementById('asst-thread').getBoundingClientRect();
    return { composerTop: Math.round(cb.top), composerBottom: Math.round(cb.bottom), gapBelow: Math.round(innerHeight - cb.bottom), viewScroll: v.scrollHeight - v.clientHeight, threadH: Math.round(th.height), compCls: comp.className.slice(0, 60) }; }, n);
  console.log(w + 'x' + h, 'msgs', n, JSON.stringify(r));
  await ctx.close();
}
await b.close();
