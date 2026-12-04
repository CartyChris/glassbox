// CPU profile of renderAsst() on a 200-message thread: self time per function, old vs new build.
import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [k, u] of [['old', 'http://127.0.0.1:8839/base53.html'], ['neu', 'http://127.0.0.1:8839/GlassBox.html']]) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); const p = await ctx.newPage();
  await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
  await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
  await p.goto(u); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(1500);
  await p.evaluate(async () => { go('assistant'); await new Promise(r => setTimeout(r, 300)); const md = 'Here is a paragraph with **bold** text and `code`.\n\n- one\n- two\n\n```js\nconst a = 1;\n```\n';
    const c = achatNew('perf-long'); for (let i = 0; i < 100; i++) { c.msgs.push({ role: 'user', content: 'Question number ' + i + '?' }); c.msgs.push({ role: 'assistant', content: md.repeat(3), t0: 1, t1: 2, tools: [{ name: 't', status: 'ok', note: 'x' }], meta: { model: 'm/x', tin: 10, tout: 20, rounds: 1, cites: [] } }); }
    ACHAT = c.id; renderAsst(); });
  const cdp = await ctx.newCDPSession(p); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 50 }); await cdp.send('Profiler.start');
  await p.evaluate(() => { for (let i = 0; i < 40; i++) renderAsst(); });
  const { profile } = await cdp.send('Profiler.stop');
  const self = {}; const dt = {}; profile.samples.forEach((id, i) => { dt[id] = (dt[id] || 0) + (profile.timeDeltas[i] || 0); });
  profile.nodes.forEach(n => { const f = n.callFrame.functionName || '(anon)'; self[f] = (self[f] || 0) + (dt[n.id] || 0) / 1000; });
  const tot = Object.values(self).reduce((a, x) => a + x, 0);
  console.log(k, 'total ms', tot.toFixed(0), JSON.stringify(Object.entries(self).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([f, v]) => f + ':' + v.toFixed(0))));
  await ctx.close();
}
await b.close();
