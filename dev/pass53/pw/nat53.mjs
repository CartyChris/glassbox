// Pass 53 kernel, measured on the build in a real browser (the native/LEDGER.md rule): old Set-of-strings vs JS-hashed vs Rust/WASM.
import { chromium, webkit } from 'playwright';
const url = process.argv[2] || 'http://127.0.0.1:8839/GlassBox.html';
for (const eng of ['chromium', 'webkit']) {
  const b = await (eng === 'webkit' ? webkit : chromium).launch(); const p = await b.newPage();
  await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
  await p.goto(url); await p.waitForFunction(() => window.__gb && __gb.SIM53_STATS.ready, null, { timeout: 60000 });
  const r = await p.evaluate(() => {
    const W = 'the a model answer prompt cache token reasoning tool agent build game render shader light shadow file code test pass fail quick brown fox'.split(' ');
    const gen = (n, s) => { let x = s, o = []; for (let i = 0; i < n; i++) { x = (x * 1103515245 + 12345) >>> 0; o.push(W[x % W.length]); } return o.join(' '); };
    const t = (f, reps) => { f(); const t0 = performance.now(); for (let i = 0; i < reps; i++) f(); return (performance.now() - t0) / reps; };
    const out = [];
    for (const n of [300, 4000, 40000]) {
      const A = gen(n, 1), reps = n > 10000 ? 15 : 150; const store = Array.from({ length: 60 }, (_, i) => gen(n, i + 2));
      const oldS = store.map(s => shingles(s, 3)), newS = store.map(s => sim53HashJs(s));
      const old = t(() => { const q = shingles(A, 3); oldS.forEach(e => jaccard(q, e)); }, Math.max(3, reps / 10));
      const js = t(() => { const q = sim53HashJs(A); newS.forEach(e => sim53Jaccard(q, e)); }, Math.max(3, reps / 10));
      const wa = t(() => { const q = sim53Shingle(A); newS.forEach(e => sim53Jaccard(q, e)); }, Math.max(3, reps / 10));
      const same = oldS.every((e, i) => Math.abs(jaccard(shingles(A, 3), e) - sim53Jaccard(sim53Shingle(A), newS[i])) < 1e-12);
      out.push({ words: n, oldMs: +old.toFixed(3), jsHashMs: +js.toFixed(3), wasmMs: +wa.toFixed(3), speedup: +(old / wa).toFixed(1), identical: same });
    }
    return out;
  });
  console.log(eng, JSON.stringify(r)); await b.close();
}
