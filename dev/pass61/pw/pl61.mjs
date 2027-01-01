// Local thinking models: never cut off by a feature's small cap, stopped only when they circle. Stand-in Ollama only.
// usage: node pl61.mjs <url> [formatcap,thinkloop,thinkok] [chromium|webkit]
import { chromium, webkit } from 'playwright';
import { startOllama60 } from './ollama60.mjs';
const U = process.argv[2] || 'http://127.0.0.1:8839/GlassBox.html', SC = process.argv[3] || 'formatcap,thinkloop,thinkok', E = process.argv[4] === 'webkit' ? webkit : chromium;
const MODEL = 'ollama/qwen4-35b-uncensored:loop3', PO = +process.env.PO || 0;
const want = s => SC.split(',').includes(s), R = {}, ok = {};
async function run(mock, req) {
  const b = await E.launch(); const ctx = await b.newContext();
  await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await p.addInitScript(([base]) => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true }));
    const s = JSON.parse(localStorage.getItem('gb.settings') || '{}'); s.ollama = base; localStorage.setItem('gb.settings', JSON.stringify(s)); } catch (_) {} }, [mock.base]);
  await p.goto(U); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(500);
  const out = await p.evaluate(async ([base, model, req]) => {
    settings.ollama = base; LOCALCFG.bases.ollama = base; saveLocalCfg(); try { await syncOllama(true); } catch (_) {}
    const t0 = performance.now();
    const acc = await streamComplete({ model, messages: [{ role: 'user', content: 'Is 91 prime? Answer VERDICT: yes or no.' }], ...req }, null, null, 'pl61');
    return { ms: Math.round(performance.now() - t0), content: String(acc.content || '').slice(0, 200), think: String(acc.reasoningPlain || '').length,
      finish: acc.finishReason || '', loop: !!acc.degenerated, recovered: !!acc.recoveredFromLoop };
  }, [mock.base, MODEL, req]);
  await b.close(); return { ...out, errs, reqs: mock.st.reqs.length, sentMax: mock.st.reqs.map(r => r.body.max_tokens ?? r.body.num_predict ?? null) };
}
if (want('formatcap')) {   // a verdict call capped at 300 tokens, to a model that thinks for ~1,500 words first
  const think = Array.from({ length: 1500 }, (_, i) => 'step' + i + ' ').join('');
  const m = await startOllama60({ port: 11481 + PO, tokMs: 0, think, answer: 'VERDICT: no (91 = 7 × 13).' });
  R.formatcap = await run(m, { maxTokens: 300, shortOk: true }); await m.close();
  ok.formatcap = /VERDICT: no/.test(R.formatcap.content) && R.formatcap.sentMax.every(x => x == null);
}
if (want('thinkloop')) {   // the model circles inside its thinking: stopped early by detection, not by a cap
  const think = 'Wait, let me reconsider whether 91 is divisible by seven before I answer anything at all. '.repeat(3000);
  const m = await startOllama60({ port: 11482 + PO, tokMs: 0, think, answer: 'VERDICT: no' });
  R.thinkloop = await run(m, {}); await m.close();
  ok.thinkloop = R.thinkloop.loop && R.thinkloop.think < think.length * 0.1 && R.thinkloop.reqs <= 3;   // the third is pass 64 asking once more for an answer
}
if (want('thinkok')) {   // long, genuinely varied thinking that revisits steps is NOT stopped
  const think = Array.from({ length: 900 }, (_, i) => `Check ${i}: 91 mod ${i + 2} is ${91 % (i + 2)}, ` + (i % 7 ? 'not zero. ' : 'so let me look again. ')).join('');
  const m = await startOllama60({ port: 11483 + PO, tokMs: 0, think, answer: 'VERDICT: no' });
  R.thinkok = await run(m, {}); await m.close();
  ok.thinkok = !R.thinkok.loop && /VERDICT: no/.test(R.thinkok.content) && R.thinkok.think >= think.length * 0.95;
}
console.log(JSON.stringify({ R, ok }, null, 1));
const bad = Object.entries(ok).filter(([, v]) => !v).map(([k]) => k);
console.log((bad.length ? 'FAIL pl61 ' + bad.join(',') : 'PASS pl61 ' + Object.keys(ok).join(',')) + ' ' + (process.argv[4] || 'chromium'));
