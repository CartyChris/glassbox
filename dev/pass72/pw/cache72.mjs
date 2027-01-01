// Local model behaviour, end to end in the Assistant, against the stand-in Ollama (never a real model).
// usage: node pl60.mjs <url> <scenario> [chromium|webkit]   scenarios: refused slow cap sampling prefix warm agent all
import { chromium, webkit } from 'playwright';
import { startOllama60 } from './ollama60.mjs';
const U = process.argv[2] || 'http://127.0.0.1:8839/GlassBox.html', SC = process.argv[3] || 'all', E = process.argv[4] === 'webkit' ? webkit : chromium;
const MAIN = 'ollama/qwen4-35b-uncensored:loop3', BACKUP = 'ollama/qwen4-35b-uncensored:plain';
const R = {}, ok = {};
async function page(mock, extra) {
  const b = await E.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 860 } });
  await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await p.addInitScript(([base]) => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true }));
    const s = JSON.parse(localStorage.getItem('gb.settings') || '{}'); s.ollama = base; localStorage.setItem('gb.settings', JSON.stringify(s)); } catch (_) {} }, [mock.base]);
  await p.goto(U); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(600);
  await p.evaluate(async ([base, main, backup, extra]) => {
    settings.ollama = base; LOCALCFG.bases.ollama = base; saveLocalCfg(); store.set('settings', settings);
    try { await syncOllama(true); } catch (_) {}
    setPrimaryModel(main); settings.buildModel = backup; store.set('settings', settings);
    ASST.useTools = extra && extra.tools ? true : false; ASST.useSkills = false; ASST.useBrain = false;
    if (extra && extra.eval) (0, eval)(extra.eval);
    go('assistant'); achatNew('t');
  }, [mock.base, MAIN, BACKUP, extra || null]);
  return { b, p, errs };
}
const send = (p, text, ms) => p.evaluate(async ([t, ms]) => { const t0 = performance.now(); const race = new Promise(r => setTimeout(() => r('timeout'), ms));
  const s = await Promise.race([asstSend(t), race]); const c = achat(); const m = c.msgs[c.msgs.length - 1];
  return { ms: Math.round(performance.now() - t0), timedOut: s === 'timeout', content: String(m.content || ''), error: m.error || '', status: (m.tools || []).map(x => x.name + ':' + (x.note || '')).join(' | ').slice(0, 300) }; }, [text, ms]);
const want = s => SC === 'all' || SC.split(',').includes(s);


// Three turns are sent to the stand-in, then the same bodies go to the real Ollama: does it read only what is new? Nothing is created or changed there.
{ const m = await startOllama60({ port: 11496, answer: 'A considered answer of moderate length that the next turn will carry along with it. '.repeat(4) });
  const { b, p } = await page(m, { tools: true, eval: 'ASST.useSkills=true;ASST.useBrain=true;' });
  for (const t of ['Explain how a React todo app is tested and deployed.', 'What would you test first, and why?', 'Name one thing that is easy to forget.']) await send(p, t, 60e3);
  await b.close(); const reqs = m.st.reqs.slice(); await m.close(); const MODEL = process.env.REAL || 'minicpm5-heretic:latest', out = [];
  for (const r of reqs) { const body = { ...r.body, model: MODEL, stream: false, keep_alive: '1m', options: { ...(r.body.options || {}), num_ctx: 16384, num_predict: 8, temperature: 0 } }; delete body.tools; delete body.think; delete body.max_tokens;
    const t = Date.now(), j = await (await fetch('http://127.0.0.1:11434/api/chat', { method: 'POST', body: JSON.stringify(body) })).json();
    out.push({ chars: r.chars, read: j.prompt_eval_count, readMs: Math.round((j.prompt_eval_duration || 0) / 1e6), totalMs: Date.now() - t, err: j.error }); }
  console.log(JSON.stringify(out)); const ok = out.length >= 3 && out.slice(1).every(x => x.readMs < out[0].readMs * 0.5); console.log((ok ? 'PASS' : 'FAIL') + ' cache72'); process.exit(ok ? 0 : 1); }
