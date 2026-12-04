// A/B of the 200-message thread re-render only: renderAsst() synchronous time, and to the second frame. 7 alternating runs, 4x CPU throttle.
import { chromium } from 'playwright';
const urls = { old: 'http://127.0.0.1:8839/base53.html', neu: 'http://127.0.0.1:8839/GlassBox.html' };
const res = { old: [], neu: [] };
const b = await chromium.launch();
for (let i = 0; i < 7; i++) for (const k of ['old', 'neu']) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); const p = await ctx.newPage();
  await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
  await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
  await p.goto(urls[k]); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(1500);
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const r = await p.evaluate(async () => { go('assistant'); await new Promise(r => setTimeout(r, 300));
    const md = 'Here is a paragraph with **bold** text and `code`.\n\n- one\n- two\n\n```js\nconst a = 1;\n```\n';
    const c = achatNew('perf-long'); for (let i = 0; i < 100; i++) { c.msgs.push({ role: 'user', content: 'Question number ' + i + '?' }); c.msgs.push({ role: 'assistant', content: md.repeat(3), t0: 1, t1: 2, tools: [{ name: 't', status: 'ok', note: 'x' }], meta: { model: 'm/x', tin: 10, tout: 20, rounds: 1, cites: [] } }); }
    ACHAT = c.id; const raf = () => new Promise(r => requestAnimationFrame(() => r())); renderAsst(); await raf(); await raf();
    const out = { sync: [], frames: [] }; for (let j = 0; j < 5; j++) { let t = performance.now(); renderAsst(); out.sync.push(performance.now() - t); await raf(); await raf(); out.frames.push(performance.now() - t); }
    return out; });
  const med = a => [...a].sort((x, y) => x - y)[a.length >> 1]; res[k].push({ sync: med(r.sync), frames: med(r.frames) });
  await ctx.close();
}
await b.close();
const med = a => [...a].sort((x, y) => x - y)[a.length >> 1];
for (const k of ['old', 'neu']) console.log(k, 'renderAsst sync ms', med(res[k].map(x => x.sync)).toFixed(1), '| to 2nd frame', med(res[k].map(x => x.frames)).toFixed(1), '| all sync', res[k].map(x => x.sync.toFixed(1)).join(','));
