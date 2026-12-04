// Mouse-event cadence inside a popped-out game while the opener is busy: old about:blank popup vs new noopener blob window.
import { chromium } from 'playwright';
const U = 'http://127.0.0.1:8839/GlassBox.html';
const GAME = '<!doctype html><html><head></head><body style="margin:0;height:100vh;background:#123"><script>window.T=[];addEventListener("mousemove",e=>T.push(performance.now()));' +
  'function f(){requestAnimationFrame(f)}f();parent.postMessage("ready","*");</' + 'script></body></html>';
const b = await chromium.launch({ headless: true }); const ctx = await b.newContext({ viewport: { width: 1200, height: 800 } });
const p = await ctx.newPage(); await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto(U); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'));
async function trial(mode) {
  const popP = ctx.waitForEvent('page');
  await p.evaluate(([mode, G]) => {
    if (mode === 'old') { const w = window.open('', 'old' + Date.now(), 'width=900,height=700'); w.document.open(); w.document.write(sandboxDoc(G, 'Game', 'old')); w.document.close(); }
    else { const u = URL.createObjectURL(new Blob([sandboxDoc(G, 'Game', 'new')], { type: 'text/html' })); window.open(u, '_blank', 'noopener,width=900,height=700'); }
  }, [mode, GAME]);
  const pop = await popP; await pop.waitForLoadState('load'); await pop.waitForTimeout(800);
  const fr = pop.frames().find(f => f !== pop.mainFrame());
  // busy opener: 35 ms of work every 50 ms (a page doing a lot)
  await p.evaluate(() => { window.__busy = setInterval(() => { const t = performance.now(); while (performance.now() - t < 35); }, 50); });
  const cdp = await ctx.newCDPSession(pop);
  for (let i = 0; i < 360; i++) { await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 200 + (i % 300), y: 300 + (i % 7) }); await new Promise(r => setTimeout(r, 8)); }
  await p.evaluate(() => clearInterval(window.__busy));
  const T = await fr.evaluate(() => window.T);
  const g = T.slice(1).map((t, i) => t - T[i]).sort((a, b) => a - b), q = k => g[Math.min(g.length - 1, Math.floor(g.length * k))];
  await pop.close();
  return { events: T.length, p50: +q(.5).toFixed(1), p95: +q(.95).toFixed(1), max: +g[g.length - 1].toFixed(1) };
}
const old = await trial('old'), neu = await trial('new');
console.log(JSON.stringify({ old, new: neu }));
await b.close();
