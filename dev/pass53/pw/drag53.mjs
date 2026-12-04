// A/B: dragging a node in a mapped flow — inspector rebuilds and main-thread time for 90 pointer moves (4x throttle).
import { chromium, webkit } from 'playwright';
const eng = process.argv[2] || 'chromium';
const b = await (eng === 'webkit' ? webkit : chromium).launch();
for (const [k, u] of [['old', 'http://127.0.0.1:8839/old53b.html'], ['neu', 'http://127.0.0.1:8839/GlassBox.html']]) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); const p = await ctx.newPage();
  await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
  await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
  await p.goto(u); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'));
  if (eng === 'chromium') { const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); }
  await p.evaluate(async () => { go('flows'); await new Promise(r => setTimeout(r, 400)); const f = flow53Map('relay'); FLOW53.flows.push(f); FLOW53.ui.flow = f.id; flow53PaintShell(); flow53Fit(); await new Promise(r => setTimeout(r, 300));
    const n = f.nodes[1]; FV53.sel = n.name; flow53Paint(); await new Promise(r => setTimeout(r, 300));
    window.__ins = 0; new MutationObserver(m => m.forEach(x => { if (x.target.id === 'f53-insp') window.__ins++; })).observe(document.getElementById('f53-insp'), { childList: true }); });
  const g = await p.$(`#f53-canvas [data-f53node] rect`); const before = await p.evaluate(() => JSON.stringify(flow53Cur().nodes.map(n => n.position))); const bx = await p.evaluate(() => { const r = document.querySelector('#f53-canvas [data-f53node] rect').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  const t0 = Date.now(); await p.mouse.move(bx.x + 40, bx.y + 20); await p.mouse.down();
  for (let i = 0; i < 90; i++) await p.mouse.move(bx.x + 40 + i * 2, bx.y + 20 + (i % 10));
  await p.mouse.up(); await p.waitForTimeout(200);
  const r = await p.evaluate(b => ({ ins: window.__ins, moved: JSON.stringify(flow53Cur().nodes.map(n => n.position)) !== b }), before);
  console.log(eng, k, 'inspector rebuilds', r.ins, '| drag wall ms', Date.now() - t0, '| node moved', r.moved);
  await ctx.close();
}
await b.close();
