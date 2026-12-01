// While a long answer streams in the Assistant, how busy is the page? (lateness of a 50 ms heartbeat, long tasks, time per piece)
import { chromium } from 'playwright';
import http from 'node:http';
const [url = 'http://127.0.0.1:8839/GlassBox.html', n = '1500'] = process.argv.slice(2);
const srv = http.createServer((q, r) => { r.setHeader('Access-Control-Allow-Origin', '*'); r.setHeader('Access-Control-Allow-Headers', '*'); r.setHeader('Access-Control-Allow-Methods', '*');
  if (q.method === 'OPTIONS') { r.writeHead(204); return r.end(); }
  if (/\/models/.test(q.url)) { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end('{"data":[{"id":"long"}]}'); }
  let b = ''; q.on('data', d => b += d); q.on('end', () => { r.writeHead(200, { 'Content-Type': 'text/event-stream' }); let i = 0;
    const words = process.env.RICH ? ['## Heading ', 'one\n\n', 'Some ', '*text* ', 'here.\n\n', '```js\n', 'const a', ' = 1;\n', 'if (a) {\n', '  go();\n', '}\n', '```\n\n', '| A | B |\n', '|---|---|\n', '| 1 | 2 |\n', '| 3 | 4 |\n\n', '1. first\n', '   - nested ', 'item\n', '2. second\n\n', '> a quote ', 'line\n\n'] : ['The ', 'quick ', '**brown** ', 'fox ', 'jumps ', 'over ', '`the` ', 'lazy ', 'dog. ', '\n\n- item ', 'one ', 'and ', 'two\n\n'];
    const t = setInterval(() => { if (r.destroyed) return clearInterval(t); for (let k = 0; k < 5; k++) { if (i >= +n) { clearInterval(t); r.write('data: [DONE]\n\n'); return r.end(); }
      r.write('data: ' + JSON.stringify({ choices: [{ delta: { content: words[i % words.length] } }] }) + '\n\n'); i++; } }, 10); }); });
await new Promise(res => srv.listen(8899, '127.0.0.1', res));
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
if (process.env.GB48_LNA) await ctx.grantPermissions(['local-network-access']).catch(() => {});
await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: +process.env.THROTTLE || 4 });
await p.addInitScript(() => { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); });
await p.goto(url); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(1500);
if (process.env.PROFILE) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start'); }
const r = await p.evaluate(async () => {
  PROVIDERS.push({ id: 'st50', label: 'S', base: 'http://127.0.0.1:8899/v1', key: 'x', on: true, viaBridge: false, models: ['long'], custom: [], synced: [], meta: {} });
  try { rebuildProviderModels(); } catch (_) {} settings.primaryModel = 'st50/long'; try { ASST.model = 'st50/long'; } catch (_) {}
  go('assistant'); await new Promise(r => setTimeout(r, 400));
  const T = { html: 0, patch: 0, sync: 0, now: 0, n: 0 }; window.__T = T;
  const wrap = (n, k) => { const o = window[n]; window[n] = function () { const t = performance.now(); try { return o.apply(this, arguments); } finally { T[k] += performance.now() - t; } }; };
  wrap('asstMsgHTML', 'html'); wrap('streamPatch42', 'patch'); wrap('send40Sync', 'sync'); T.hyd = 0; T.tick = 0; wrap('genuiHydrate', 'hyd'); wrap('turn40Tick', 'tick'); if (window.__NOSTICK) T40.stick = false;
  T.checks = 0; T.mismatch = 0; T.firstBad = '';
  window.__same = (a, b) => { const sig = el => [...el.querySelectorAll('*')].filter(n => !n.closest('.more36,.emo39,.emo36,svg.ic39,button')).map(n => n.tagName).join(','); return a.textContent.replace(/\s+/g, ' ') === b.textContent.replace(/\s+/g, ' ') && sig(a) === sig(b); };
  { const o = window.renderAsstStreamNow; window.renderAsstStreamNow = function () { const t = performance.now(); try { return o.apply(this, arguments); } finally { T.now += performance.now() - t; T.n++;
      if (T.n % 7 === 0) { const c = achat(), m = c && c.msgs[c.msgs.length - 1], live = document.getElementById('asst-thread').lastElementChild;
        if (m && live) { const tp = document.createElement('template'); tp.innerHTML = asstMsgHTML(m, c.msgs.length - 1); const want = tp.content.firstElementChild; T.checks++;
          const a = live.querySelector('.am-body'), b = want && want.querySelector('.am-body');
          if (a && b && !window.__same(a, b)) { T.mismatch++; if (!T.firstBad) { let i = 0; while (i < a.childNodes.length && i < b.childNodes.length && a.childNodes[i].isEqualNode(b.childNodes[i])) i++;
              const x = a.childNodes[i], y = b.childNodes[i]; const oh = n => n ? (n.outerHTML || n.nodeValue || '').slice(0, 420) : '(none)';
              T.firstBad = 'at ' + i + '/' + a.childNodes.length + ' textEq=' + (a.textContent === b.textContent) + ' LIVE ' + oh(x) + ' ||| FRESH ' + oh(y); } } } } } }; }
  const late = []; let on = true, last = performance.now(); (function beat() { if (!on) return; const now = performance.now(); late.push(now - last - 50); last = now; setTimeout(beat, 50); })();
  const lt = []; const po = new PerformanceObserver(l => l.getEntries().forEach(e => lt.push(e.duration))); po.observe({ type: 'longtask' });
  const inp = document.getElementById('asst-input'); inp.value = 'stream please'; inp.dispatchEvent(new Event('input', { bubbles: true }));
  const t = performance.now(); document.getElementById('asst-send').click();
  const len = () => ((document.getElementById('asst-thread') || {}).textContent || '').length; let prev = -1, still = 0; const end = Date.now() + 120000;
  while (Date.now() < end) { await new Promise(r => setTimeout(r, 100)); const l = len(); if (l === prev && l > 500) { if (++still >= 10) break; } else still = 0; prev = l; }
  const total = performance.now() - t - 1000;
  { const c = achat(), m = c.msgs[c.msgs.length - 1], live = document.getElementById('asst-thread').lastElementChild, tp = document.createElement('template'); tp.innerHTML = asstMsgHTML(m, c.msgs.length - 1);
    T.finalEqual = !!(live && tp.content.firstElementChild && live.querySelector('.am-body') && window.__same(live.querySelector('.am-body'), tp.content.firstElementChild.querySelector('.am-body'))); T.finalStreaming = !!m.streaming; } on = false; po.disconnect(); late.sort((a, b) => a - b);
  return { totalMs: Math.round(total), beats: late.length, lateP50: Math.round(late[late.length >> 1]), lateP95: Math.round(late[Math.floor(late.length * .95)]), lateMax: Math.round(late[late.length - 1]), longTasks: lt.length, longSum: Math.round(lt.reduce((a, x) => a + x, 0)), P42: { heads: P42.heads, tails: P42.tails, patched: P42.patched, frames: P42.streamFrames, calls: P42.streamCalls }, T: Object.fromEntries(Object.entries(T).map(([k, v]) => [k, typeof v === "number" ? Math.round(v) : v])), stick: T40.stick, chars: ((document.getElementById('asst-thread') || {}).textContent || '').length };
});
console.log(JSON.stringify(r));
if (process.env.PROFILE) { const { profile } = await cdp.send('Profiler.stop');
  const byId = new Map(profile.nodes.map(x => [x.id, x])), parent = new Map(); profile.nodes.forEach(x => (x.children || []).forEach(c => parent.set(c, x.id)));
  const self = new Map(); profile.samples.forEach((id, i) => self.set(id, (self.get(id) || 0) + (profile.timeDeltas[i] || 0)));
  const incl = new Map(); for (const [id, us] of self) { const seen = new Set(); let cur = id; while (cur) { const f = byId.get(cur).callFrame, k = (f.functionName || '(anon)') + ':' + f.lineNumber; if (!seen.has(k)) { seen.add(k); incl.set(k, (incl.get(k) || 0) + us); } cur = parent.get(cur); } }
  [...incl.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40).forEach(([k, us]) => console.log('  ' + k + ' ' + Math.round(us / 1000))); } await b.close(); srv.close();
