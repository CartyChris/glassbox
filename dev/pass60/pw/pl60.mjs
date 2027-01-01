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

if (want('refused')) {   // Ollama does not list this site: say so fast, with the fix, and do not try a second model on the same server
  const m = await startOllama60({ port: 11491, allow: ['http://some-other-site.example'] });
  const { b, p, errs } = await page(m);
  R.refused = await send(p, 'hi', 120e3);
  R.refusedReqs = m.st.reqs.length; R.refusedHits = m.st.refused;
  ok.refused = !R.refused.timedOut && R.refused.ms < 15e3 && /OLLAMA_ORIGINS|allowed sites|refus/i.test(R.refused.error) && !/fallback to .*plain/.test(R.refused.error);
  await b.close(); await m.close();
}
if (want('slow')) {   // a big model takes a minute to load before its first token: wait for it, and say what is happening
  const m = await startOllama60({ port: 11492 + (+process.env.PO || 0), loadMs: +process.env.LOADMS || 62e3, answer: 'Loaded and answered in full.' });
  const { b, p, errs } = await page(m);
  let seen = ''; const watch = setInterval(async () => { try { const t = await p.evaluate(() => { const c = achat(); const s = c && c.msgs[c.msgs.length - 1]; return s && !String(s.content || '').trim() ? String(s.wait60 || '') + ' | ' + ((document.querySelector('.am.asst.streaming') || {}).innerText || '') : ''; }); if (/Loading the model into memory/.test(t)) seen = t.slice(0, 200); } catch (_) {} }, 4000);
  R.slow = await send(p, 'hi', (+process.env.LOADMS || 62e3) + 90e3); clearInterval(watch); R.slowSeen = seen.slice(0, 160);
  ok.slow = /answered in full/.test(R.slow.content) && !R.slow.error;
  ok.slowSaid = /Loading the model into memory/.test(seen);
  await b.close(); await m.close();
}
if (want('cap')) {   // no output cap unless asked for: a 6,000-word answer arrives whole
  const long = Array.from({ length: 6000 }, (_, i) => 'w' + i).join(' ') + ' THE-END';
  const m = await startOllama60({ port: 11493, answer: long, tokMs: 0 });
  const { b, p, errs } = await page(m);
  R.cap = await send(p, 'write a lot', 120e3); const bd = (m.st.reqs[0] || {}).body || {};
  R.capBody = { max_tokens: bd.max_tokens, num_predict: bd.options && bd.options.num_predict, reqs: m.st.reqs.length };
  ok.cap = /THE-END/.test(R.cap.content) && bd.max_tokens == null && m.st.reqs.length === 1;
  await b.close(); await m.close();
}
if (want('sampling')) {   // the model's own Modelfile settings (top_k 20, top_p 0.95, temperature 1) are not overridden
  const m = await startOllama60({ port: 11494 });
  const { b, p, errs } = await page(m);
  await send(p, 'hi', 60e3); const bd = (m.st.reqs[0] || {}).body || {};
  R.sampling = { temperature: bd.temperature, top_p: bd.top_p, repeat_penalty: bd.repeat_penalty, top_k: bd.top_k };
  ok.sampling = bd.temperature == null && bd.top_p == null && bd.repeat_penalty == null;
  await b.close(); await m.close();
}
if (want('prefix')) {   // turn after turn (none asks for a build: pass 64 would ask again), the request starts the same way, so Ollama only reads what is new
  const m = await startOllama60({ port: 11495, answer: 'A considered answer of moderate length that the next turn will carry along with it. '.repeat(4) });
  const { b, p, errs } = await page(m, { tools: true, eval: 'ASST.useSkills=true;ASST.useBrain=true;' });
  for (const t of ['Explain how a React todo app is tested and deployed.', 'Search the web for the latest news about Mars and summarise it.', 'Write a spreadsheet formula that totals column B by month.'])
    await send(p, t, 60e3);
  R.prefix = m.st.reqs.map(r => ({ chars: r.chars, cached: Math.round(r.cachedShare * 100) + '%' }));
  const later = m.st.reqs.slice(1); ok.prefix = later.length >= 2 && later.every(r => r.cachedShare >= 0.6);
  await b.close(); await m.close();
}
for (const k of Object.keys(R)) if (R[k] && typeof R[k].content === 'string') R[k].content = R[k].content.length + ' chars: ' + R[k].content.slice(0, 60) + ' … ' + R[k].content.slice(-40);
if (want('agent')) {   // a task that needs 18 steps: a local model finishes it, and each step re-reads only what is new
  const N = 18;
  const m = await startOllama60({ port: 11496 + (+process.env.PO || 0), tokMs: 0, script: (j, n) => {
    const last = (j.messages || []).filter(x => x.role === 'user').slice(-1)[0], k = (String(last && last.content || '').match(/<output>/g) ? 1 : 0);
    const step = (j.messages || []).filter(x => x.role === 'assistant').length + 1;
    return { answer: step >= N ? "THOUGHT: all parts done.\n```js\nsubmit('finished after " + N + " steps')\n```" : 'THOUGHT: part ' + step + ' of the job.\n```js\nprint("part ' + step + ' " + "x".repeat(1400))\n```' }; } });
  const { b, p, errs } = await page(m, { eval: "ASST.mode='agent';" });
  R.agent = await send(p, 'Do the whole job in parts, one part per step, then submit.', 300e3);
  const share = m.st.reqs.slice(1).map(r => r.cachedShare);
  R.agentSteps = m.st.reqs.length; R.agentCache = Math.round(100 * share.reduce((a, x) => a + x, 0) / Math.max(1, share.length)) + '%';
  R.agentMin = Math.round(100 * Math.min(...share)) + '%';
  ok.agent = /finished after 18 steps/.test(R.agent.content) && !R.agent.error;
  ok.agentCache = share.length >= 10 && share.reduce((a, x) => a + x, 0) / share.length >= 0.8;
  await b.close(); await m.close();
}
console.log(JSON.stringify({ R, ok }, null, 1).slice(0, 5000));
const bad = Object.entries(ok).filter(([, v]) => !v).map(([k]) => k);
console.log((bad.length ? 'FAIL ' + bad.join(',') : 'PASS') + ' pl60 ' + Object.keys(ok).join(','));
