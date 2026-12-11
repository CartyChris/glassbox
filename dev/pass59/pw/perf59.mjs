// measures: long-chat render, streaming update on a long answer, saving chats, switching to each tab, boot
import { chromium } from 'playwright';
const U = process.argv[2] || 'http://127.0.0.1:8839/GlassBox.html';
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
const t0 = Date.now(); await p.goto(U); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); const boot = Date.now() - t0; await p.waitForTimeout(2500);
const R = await p.evaluate(async () => {
  const out = {}; const T = async (k, f, n = 5) => { const ts = []; for (let i = 0; i < n; i++) { const t = performance.now(); await f(i); ts.push(performance.now() - t); } ts.sort((a, b) => a - b); out[k] = +ts[Math.floor(ts.length / 2)].toFixed(1); };
  const para = 'The quick brown fox considers `alpha_beta` and 3,412 items at https://example.com/a/b. It then writes **bold** things.\n\n'; const code = '```js\nfunction f(x){\n  return x*2;\n}\n' + 'const a=1;\n'.repeat(40) + '```\n\n';
  for (let k = 0; k < 40; k++) { const c = achatNew('chat ' + k); for (let i = 0; i < 30; i++) c.msgs.push({ role: i % 2 ? 'assistant' : 'user', content: (i % 2 ? para.repeat(8) + code : para), ts: Date.now() }); }
  const c = achat(); for (let i = 0; i < 90; i++) c.msgs.push({ role: i % 2 ? 'assistant' : 'user', content: (i % 2 ? para.repeat(10) + code : para), ts: Date.now() });
  go('assistant'); await new Promise(r => setTimeout(r, 600));
  await T('renderAsst first', () => { document.getElementById('asst-thread')._chat42 = null; document.getElementById('asst-thread').innerHTML = ''; renderAsst(); }, 3);
  await T('renderAsst again', () => renderAsst());
  await T('saveAChats', () => saveAChats());
  await T('status40HTML', () => status40HTML()); await T('asstSystem', () => asstSystem()); await T('toolCatalog', () => toolCatalog());
  const s = { role: 'assistant', content: '', streaming: true, tools: [], ts: Date.now() }; c.msgs.push({ role: 'user', content: 'go', ts: Date.now() }, s); renderAsst();
  for (const len of [5, 40, 160]) { s.content = (para.repeat(2) + code).repeat(len); out['answer chars ' + len] = s.content.length; await T('stream tick @' + s.content.length, i => { s.content += ' word' + i; renderAsstStreamNow(); }, 9); }
  s.streaming = false; renderAsst();
  const views = [...document.querySelectorAll('.view')].map(v => v.id.replace('view-', ''));
  const sw = []; for (const v of views) { const t = performance.now(); try { go(v); } catch (e) { } const d = performance.now() - t; const t2 = performance.now(); document.body.offsetHeight; sw.push([v, +d.toFixed(1), +(performance.now() - t2).toFixed(1)]); await new Promise(r => setTimeout(r, 60)); }
  out.slowTabs1 = sw.sort((a, b) => (b[1] + b[2]) - (a[1] + a[2])).slice(0, 8);
  const sw2 = []; for (const v of views) { const t = performance.now(); try { go(v); } catch (e) { } document.body.offsetHeight; sw2.push([v, +(performance.now() - t).toFixed(1)]); await new Promise(r => setTimeout(r, 40)); }
  out.slowTabs2 = sw2.sort((a, b) => b[1] - a[1]).slice(0, 8);
  // idle work: long tasks over 5 s
  go('assistant'); let lt = 0, n = 0; const po = new PerformanceObserver(l => l.getEntries().forEach(e => { lt += e.duration; n++; })); po.observe({ entryTypes: ['longtask'] }); await new Promise(r => setTimeout(r, 5000)); out.idleLong = [n, Math.round(lt)];
  out.heapMB = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : null; out.dom = document.querySelectorAll('*').length;
  return out;
});
console.log(JSON.stringify({ boot, ...R }, null, 1)); await b.close();
