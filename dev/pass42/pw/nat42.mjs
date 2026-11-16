// Native-kernel parity + speed. usage: node nat42.mjs <url> [engine=chromium] [unused] [rows=2000]
// Prints one JSON object. "same" must be true everywhere or the kernel is not allowed to ship.
import { chromium, webkit } from 'playwright';
const [url, eng = 'chromium', mb = '64', rows = '2000'] = process.argv.slice(2);
const b = await (eng === 'webkit' ? webkit : chromium).launch();
const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto(url, { waitUntil: 'load' });
await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'), null, { timeout: 60000 });
const r = await p.evaluate(async ({ mb, rows }) => {
  const out = { init: await __gb.nat42Init(), err: __gb.NAT42.err };
  if (!out.init) return out;
  const med = f => { const t = []; let v; for (let i = 0; i < 3; i++) { const t0 = performance.now(); v = f(); t.push(performance.now() - t0); } t.sort((a, b) => a - b); return [t[1], v]; };
  // ── a binary-like buffer: random bytes, with ASCII and UTF-16LE strings planted, including across 4 MB chunk edges ──
  let seed = 12345; const rnd = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296;
  // ── dataset rows: chat rows with planted exact and near duplicates ──
  const W = 'alpha bravo charlie delta echo foxtrot golf hotel india juliet kilo lima mike november oscar papa quebec romeo sierra tango uniform victor whiskey xray yankee zulu model train eval loss token batch layer weight bias prompt answer review merge ship test build cache route agent tool plan'.split(' ');
  const sent = n => { let s = []; for (let i = 0; i < n; i++) s.push(W[(rnd() * W.length) | 0]); return s.join(' '); };
  const mk = n => { const a = []; for (let i = 0; i < n; i++) {
    const q = rnd(); let u, v;
    if (i > 10 && q < 0.04) { const o = a[(rnd() * i) | 0]; u = o.messages[0].content; v = o.messages[1].content; }                       // exact copy
    else if (i > 10 && q < 0.12) { const o = a[(rnd() * i) | 0]; u = o.messages[0].content.replace(/ (\w+)$/, ' changed'); v = o.messages[1].content + (q < 0.08 ? '' : ' extra'); } // near copy
    else if (q < 0.15) { u = sent(2); v = sent(1); }                                                                                    // shorter than one shingle
    else if (q < 0.17) { u = 'Tab\tseparated nbsp line É MiXeD ' + sent(8); v = sent(6); }
    else { u = sent(12 + ((rnd() * 60) | 0)); v = sent(20 + ((rnd() * 120) | 0)); }
    a.push({ messages: [{ role: 'user', content: u }, { role: 'assistant', content: v }] }); } return a; };
  const ds = {};
  for (const n of [300, 1000, rows]) {
    const R = mk(n);
    for (const t of [0.85, 0.5, 0.95]) {
      const t0 = performance.now(), j = __gb.dsNearDupesJS(R, t), t1 = performance.now(), w = dsNearDupes(R, t), t2 = performance.now();
      ds[n + '@' + t] = { js: +(t1 - t0).toFixed(1), wasm: +(t2 - t1).toFixed(1), x: +((t1 - t0) / (t2 - t1)).toFixed(1), pairs: j.count, same: JSON.stringify(j) === JSON.stringify(w) };
    }
    const tr = R.slice(0, Math.floor(n * 0.8)), ev = R.slice(Math.floor(n * 0.8));
    const t0 = performance.now(), j = __gb.dsLeakCheckJS(tr, ev), t1 = performance.now(), w = dsLeakCheck(tr, ev), t2 = performance.now();
    ds['leak' + n] = { js: +(t1 - t0).toFixed(1), wasm: +(t2 - t1).toFixed(1), x: +((t1 - t0) / (t2 - t1)).toFixed(1), exact: j.exact.length, near: j.near.length, same: JSON.stringify(j) === JSON.stringify(w) };
  }
  const cleanA = mk(250).map((r, i) => ({ messages: [{ role: 'user', content: 'unique train ' + i + ' ' + r.messages[0].content }] })), cleanB = cleanA.map((r, i) => ({ messages: [{ role: 'user', content: 'zzz eval only ' + i * 7919 }] }));
  ds.leakClean = { same: JSON.stringify(__gb.dsLeakCheckJS(cleanA, cleanB)) === JSON.stringify(dsLeakCheck(cleanA, cleanB)), clean: dsLeakCheck(cleanA, cleanB).clean };
  const few = mk(50); ds.smallSame = JSON.stringify(__gb.dsNearDupesJS(few)) === JSON.stringify(dsNearDupes(few));
  out.ds = ds; out.usedJoin = __gb.NAT42.used.join;
  return out;
}, { mb: +mb, rows: +rows });
r.errs = errs; r.engine = eng;
console.log(JSON.stringify(r, null, 1)); await b.close();
