// Agent harness: observation masking on a real run, the repeat guard, evidence labels, Continue. usage: node agent42.mjs <url>
import { chromium } from 'playwright';
const [url] = process.argv.slice(2);
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(800);
const r = await p.evaluate(async () => {
  const out = {}, real = streamComplete, sleep = ms => new Promise(r => setTimeout(r, ms));
  let sent = 0, calls = 0, prompts = [];
  const script = seq => { let k = 0; sent = 0; calls = 0; prompts = []; streamComplete = async (o, onU) => { calls++; const chars = o.messages.reduce((n, m) => n + String(m.content || '').length, 0); sent += chars; prompts.push(o.messages.map(m => String(m.content || '')).join('\n')); const c = seq[Math.min(k++, seq.length - 1)]; const acc = { content: c, usage: { prompt_tokens: Math.round(chars / 4), completion_tokens: 20 }, cost: 0, model: o.model, finishReason: 'stop' }; if (onU) onU(acc); return acc; }; };
  try {
    trustSet42('auto');
    // 1. the same 11-step task with and without masking: same answer, fewer characters sent
    const steps = []; for (let i = 0; i < 10; i++) steps.push('THOUGHT: step ' + i + '\n```js\nprint("row ' + i + ' " + "data ".repeat(260));\n```'); steps.push('THOUGHT: done\n```js\nsubmit(42)\n```');
    script(steps); const a = await swe41Run({ prompt: 'Collect ten rows then answer 42.', domain: 'math' }, { tools: false, lessons: [], maxSteps: 14 }); const masked = sent, mc = calls;
    script(steps); const c = await swe41Run({ prompt: 'Collect ten rows then answer 42.', domain: 'math' }, { tools: false, lessons: [], maxSteps: 14, keepObs: 1e9 }); const full = sent;
    out.mask = { status: [a.status, c.status], answer: [a.answer, c.answer], calls: [mc, calls], masked, full, saved: +(1 - masked / full).toFixed(3), evidence: evidence42(a.trace).label };
    // 1b. a longer run with file-sized outputs (the harness caps an output at 3,500 characters)
    const big = []; for (let i = 0; i < 14; i++) big.push('THOUGHT: read part ' + i + '\n```js\nprint("part ' + i + ' " + "line of a file ".repeat(220));\n```'); big.push('THOUGHT: done\n```js\nsubmit(42)\n```');
    script(big); const a2 = await swe41Run({ prompt: 'Read fourteen parts then answer 42.', domain: 'math' }, { tools: false, lessons: [], maxSteps: 20 }); const m2 = sent;
    script(big); const c2 = await swe41Run({ prompt: 'Read fourteen parts then answer 42.', domain: 'math' }, { tools: false, lessons: [], maxSteps: 20, keepObs: 1e9 });
    out.maskBig = { status: [a2.status, c2.status], answer: [a2.answer, c2.answer], masked: m2, full: sent, saved: +(1 - m2 / sent).toFixed(3) };
    // 2. a model stuck on one action: run once, refused twice, ended as "stuck" (not 12 wasted steps)
    script(['THOUGHT: try\n```js\nprint(1+1)\n```']); const s = await swe41Run({ prompt: 'loop', domain: 'math' }, { tools: false, lessons: [], maxSteps: 12 });
    out.stuck = { status: s.status, calls, trace: s.trace.map(t => t.repeat ? 'R' : t.kind).join('>'), toldWhy: /already ran exactly this action/.test(prompts[2] || '') };
    // 3. nothing run: the harness says so
    script(['THOUGHT: I just know\n```js\nsubmit(7)\n```']); const u = await swe41Run({ prompt: 'guess', domain: 'math' }, { tools: false, lessons: [] }); out.unverified = [u.status, evidence42(u.trace).label];
    // 4. in the chat: a run that hits its step limit offers Continue, and Continue carries the trajectory
    ASST.mode = 'agent'; const ch = achatNew('agent-e2e'); ACHAT = ch.id; go('assistant'); await sleep(300);
    const lim = h41(); const keep = lim.maxSteps; lim.maxSteps = 2;
    script(['THOUGHT: a\n```js\nprint("first look")\n```', 'THOUGHT: b\n```js\nprint("second look")\n```', 'THOUGHT: c\n```js\nsubmit("finished")\n```']);
    const m1 = await asstSend('Do the long job'); await sleep(300);
    const btn = document.querySelector('#asst-thread [data-t40cont]'); out.cont = { status: m1.agentTask && m1.agentTask.status, button: !!btn, carried: !!ch.carry42 };
    lim.maxSteps = keep; prompts = []; calls = 0;
    if (btn) { btn.click(); for (let i = 0; i < 60 && (calls < 1 || ch.msgs[ch.msgs.length - 1].streaming); i++) await sleep(100); }
    out.cont.prompt = /You were stopped before finishing/.test(prompts[0] || '') && /first look/.test(prompts[0] || ''); out.cont.cleared = !ch.carry42;
    const last = ch.msgs[ch.msgs.length - 1]; out.cont.answer = String(last.content || '').slice(0, 60); out.cont.evidence = last.meta && last.meta.evidence;
  } finally { streamComplete = real; }
  return out;
});
await b.close(); r.errs = errs;
const ok = r.mask.status[0] === 'submitted' && r.mask.status[1] === 'submitted' && r.mask.answer[0] === 42 && r.mask.answer[1] === 42 && r.mask.calls[0] === r.mask.calls[1] && r.mask.saved >= 0.15 && r.maskBig.status.join() === 'submitted,submitted' && r.maskBig.answer.join() === '42,42' && r.maskBig.saved >= 0.3 &&
  r.stuck.status === 'stuck' && r.stuck.calls === 3 && r.stuck.toldWhy && /unverified/.test(r.unverified[1]) && r.cont.status === 'step_limit' && r.cont.button && r.cont.carried && r.cont.prompt && r.cont.cleared && !errs.length;
console.log(JSON.stringify(r));
console.log(ok ? 'PASS agent: masking saved ' + Math.round(r.maskBig.saved * 100) + '% of characters sent on a 15-step run with file-sized outputs (' + Math.round(r.mask.saved * 100) + '% on 11 short steps), same answer; repeat guard ends a loop in 3 calls; Continue carries the trajectory' : 'FAIL agent');
