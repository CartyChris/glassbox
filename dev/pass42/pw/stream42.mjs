// Streaming in place: at every frame the patched message must equal a fresh render of the same HTML. usage: node stream42.mjs <url> [engine]
import { chromium, webkit } from 'playwright';
const [url, eng = 'chromium'] = process.argv.slice(2);
const b = await (eng === 'webkit' ? webkit : chromium).launch(); const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(800);
const r = await p.evaluate(async () => {
  go('assistant'); ASST.mode = 'chat'; ASST.useTools = false;
  const para = 'The **quick** brown fox jumps over the lazy dog, and `code` appears inline with a [link](https://example.com/x). ';
  const full = '## Answer\n\n' + para.repeat(6) + '\n\n```js\n' + 'const x = compute(a, b); // comment\n'.repeat(30) + '```\n\n| a | b | c |\n|---|---|---|\n' + '| 1 | two | three |\n'.repeat(20) + '\n' + ('- item with some text that wraps a little\n').repeat(25) + '\n1. one\n2. two\n\n   continued under two\n\n> quoted **text**\n\n' + para.repeat(14);
  const real = streamComplete, rs = renderAsstStreamNow; const N = 240; let frames = 0, bad = 0, firstBad = '', kept = 0, node0 = null, opened = false, stayedOpen = 0;
  renderAsstStreamNow = function () { const r = rs.apply(this, arguments); frames++;
    const th = document.getElementById('asst-thread'), last = th.lastElementChild, c = achat(), m = c.msgs[c.msgs.length - 1];
    if (last && m) { const t = document.createElement('template'); t.innerHTML = asstMsgHTML(m, c.msgs.length - 1); const want = t.content.firstElementChild;
      const d = last.querySelector('details'); if (d && !opened) { d.open = true; opened = true; } else if (d && opened && d.open) stayedOpen++;
      want.querySelectorAll('details').forEach((x, i) => { const live = last.querySelectorAll('details')[i]; if (live && live.open) x.setAttribute('open', ''); });
      if (!last.isEqualNode(want)) { bad++; if (!firstBad) { const a = last.outerHTML, w = want.outerHTML; let k = 0; while (k < a.length && a[k] === w[k]) k++; firstBad = 'at ' + k + ': …' + a.slice(Math.max(0, k - 60), k + 80) + ' ≠ …' + w.slice(Math.max(0, k - 60), k + 80); } }
      if (!node0) node0 = last; else if (node0 === last) kept++; }
    return r; };
  streamComplete = async (o, u) => { const acc = { content: '', model: o.model, usage: null, cost: 0 }; for (let i = 1; i <= N; i++) { acc.content = full.slice(0, Math.round(full.length * i / N)); u && u(acc); await new Promise(r => setTimeout(r, 0)); } acc.elapsed = 1; return acc; };
  const c = achatNew('stream-eq'); ACHAT = c.id; const p0 = Object.assign({}, { patched: P42.patched || 0, tails: P42.tails || 0, heads: P42.heads || 0 });
  try { await asstSend('go'); await new Promise(r => setTimeout(r, 300)); } finally { streamComplete = real; renderAsstStreamNow = rs; }
  const th = document.getElementById('asst-thread'), fin = th.lastElementChild, t = document.createElement('template'); t.innerHTML = asstMsgHTML(c.msgs[c.msgs.length - 1], c.msgs.length - 1);
  return { frames, bad, firstBad, sameNode: kept, patched: (P42.patched || 0) - p0.patched, tails: (P42.tails || 0) - p0.tails, heads: (P42.heads || 0) - p0.heads, finalEqual: fin.isEqualNode(t.content.firstElementChild), finalText: fin.innerText.length > 3000, stayedOpen, opened };
});
await b.close(); r.errs = errs; r.engine = eng;
const ok = r.frames > 20 && r.bad === 0 && r.patched >= r.frames - 3 && r.tails > r.heads && r.sameNode >= r.frames - 3 && r.finalText && !errs.length;
console.log(JSON.stringify(r)); console.log(ok ? 'PASS stream: ' + r.frames + ' frames, each identical to a fresh render; ' + r.tails + ' tail-only updates, the message kept its node' : 'FAIL stream');
