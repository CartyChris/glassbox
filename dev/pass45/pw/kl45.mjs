// Keyless auto-router, end to end, with real free providers (no key). usage: node kl45.mjs <url> [engine]
// 1 boot: lists read live, no removed model offered, the pill says Auto · free
// 2 a real answer for four kinds of task through Auto · free, and for a model that cannot run (the screenshot case)
// 3 hand-off: the first three attempts fail (404 removed, 429 rate limit, silence) and the fourth answers
// 4 continuation: the first model stops half-way; the next one continues the same text instead of starting over
// 5 Agent mode: a file tree in an unlabelled fence is not run as code
import { webkit, chromium } from 'playwright';
const [url = 'http://127.0.0.1:8839/GlassBox.html', eng = 'chromium'] = process.argv.slice(2);
const b = await (eng === 'webkit' ? webkit : chromium).launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => { if (!/access control|Load failed|Failed to fetch/.test(e.message)) errs.push(e.message.slice(0, 160)); });
await ctx.route(process.env.BRIDGE ? /:(11434|8000|8888|1234|11435|8080)\// : /:(11434|8791|8792|8890|9137|8787|8000|8888|1234|11435|8080)\//, r => r.abort());
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto(url); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'));
await p.waitForFunction(() => __gb.KL45.syncedAt > 0, null, { timeout: 60000 });
const o = {};
o.boot = await p.evaluate(() => { const g = __gb, P = g.PROVIDERS || PROVIDERS; const ovh = P.find(x => x.id === 'ovh'); return { pill: document.getElementById('primarytext').textContent, ovh: ovh.models.length, removed: ovh.models.includes('Mistral-Nemo-Instruct-2407'), lists: Object.fromEntries(Object.entries(g.KL45.lists).map(([k, v]) => [k, v.rows ? v.rows.length : 'err: ' + v.err])), cands: g.kl45Cands().length, catalogHasAuto: CATALOG[0].id === 'auto/free' }; });
o.bootOk = o.boot.pill === 'Auto · free' && !o.boot.removed && o.boot.ovh >= 6 && o.boot.cands >= 8 && o.boot.catalogHasAuto;
// 2: real answers
o.real = await p.evaluate(async () => { const out = []; const ask = async (model, content, label) => { const t = Date.now(); try { const a = await streamComplete({ model, maxTokens: 600, messages: [{ role: 'user', content }] }, null, null, label); return { ok: !!String(a.content).trim(), model: a.freeModel, hops: (a.handoffs || []).map(h => h.model.split('/').pop() + ':' + h.why), ms: Date.now() - t, text: String(a.content).slice(0, 60), detail: (a.handoffs || []).map(h => h.detail) }; } catch (e) { return { ok: false, err: String(e.message).slice(0, 200), ms: Date.now() - t }; } };
  out.push(['screenshot case', await ask('anthropic/claude-fable-5', 'In one sentence: what is a Linux kernel?', 'agent')]);
  out.push(['code', await ask('auto/free', 'Write a JavaScript function that reverses a string. Code only.', 'chat')]);
  out.push(['reason', await ask('auto/free', 'Solve step by step: a train leaves at 3pm at 60 km/h; another at 4pm at 90 km/h on the same track. When does the second catch up?', 'chat')]);
  out.push(['quick', await ask('auto/free', 'Capital of Australia?', 'chat')]);
  return out; });
o.realOk = o.real.every(([, r]) => r.ok);
// 3: hand-off through three failures
let n = 0; const seen = [];
await p.route(/oai\.endpoints\.kepler|api\.llm7\.io\/v1\/chat|text\.pollinations\.ai\/openai|127\.0\.0\.1:8791\/proxy|\/api\/proxy\?url=/, async r => { n++; const pd = JSON.parse(r.request().postData() || '{}'), m = pd.model || (pd.body ? JSON.parse(pd.body).model : '?'); seen.push(m);
  if (n === 1) return r.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: { message: 'The model `' + m + '` does not exist.' } }) });
  if (n === 2) return r.fulfill({ status: 429, contentType: 'application/json', body: '{"message":"API rate limit exceeded"}' });
  if (n === 3) return; /* never answers */
  const chunk = t => 'data: ' + JSON.stringify({ choices: [{ delta: { content: t } }] }) + '\n\n';
  return r.fulfill({ status: 200, contentType: 'text/event-stream', body: chunk('Red, yellow ') + chunk('and blue.') + 'data: [DONE]\n\n' }); });
o.handoff = await p.evaluate(async () => { __gb.KL45_WAIT.first = 4000; const kilo = PROVIDERS.find(x => x.id === 'kilo'); kilo.on = false; for (const k in __gb.KL45H) delete __gb.KL45H[k].cool; const t = Date.now(); try { const a = await streamComplete({ model: 'auto/free', maxTokens: 300, messages: [{ role: 'user', content: 'Name three primary colours.' }] }); return { ok: !!a.content.trim(), hops: a.handoffs.map(h => h.why), model: a.freeModel, ms: Date.now() - t, fell: a.fellBackFrom }; } catch (e) { return { ok: false, err: e.message }; } finally { __gb.KL45_WAIT.first = 25000; PROVIDERS.find(x => x.id === 'kilo').on = true; } });
o.handoff.attempts = seen.slice(0, 4);
o.handoff.deadMarked = await p.evaluate(m => { const r = __gb.KL45H[Object.keys(__gb.KL45H).find(k => k.endsWith('/' + m))] || {}; return !!(r.dead && r.dead > Date.now()); }, seen[0]);
o.handoffOk = o.handoff.ok && o.handoff.hops.length === 3 && JSON.stringify(o.handoff.hops.slice(0, 3)) === JSON.stringify(['removed', 'rate limited', 'stalled']) && o.handoff.deadMarked;
await p.unroute(/oai\.endpoints\.kepler|api\.llm7\.io\/v1\/chat|text\.pollinations\.ai\/openai|127\.0\.0\.1:8791\/proxy|\/api\/proxy\?url=/);
// 4: continuation after a model stops half-way
let k = 0; let contBody = '';
const half = 'The three largest planets in our solar system, from largest to smallest, are: 1. Jupiter, a gas giant';
await p.route(/oai\.endpoints\.kepler|api\.llm7\.io\/v1\/chat|text\.pollinations\.ai\/openai|127\.0\.0\.1:8791\/proxy|\/api\/proxy\?url=/, async r => { k++;
  if (k === 1) { const chunk = t => 'data: ' + JSON.stringify({ choices: [{ delta: { content: t } }] }) + '\n\n'; return r.fulfill({ status: 200, contentType: 'text/event-stream', body: chunk(half.slice(0, 50)) + chunk(half.slice(50)) + 'data: {"error":{"message":"upstream connection reset"}}\n\n' }); }
  if (k === 2) contBody = r.request().postData() || ''; return r.continue(); });
await p.evaluate(() => { for (const k in __gb.KL45H) { delete __gb.KL45H[k].cool; } });
o.cont = await p.evaluate(async h => { try { const a = await streamComplete({ model: 'auto/free', maxTokens: 400, messages: [{ role: 'user', content: 'List the three largest planets in our solar system with one fact each.' }] }); return { ok: true, starts: a.content.startsWith(h), restated: (a.content.match(/three largest planets/gi) || []).length, len: a.content.length, tail: a.content.slice(h.length, h.length + 120), hops: a.handoffs.length }; } catch (e) { return { ok: false, err: e.message }; } }, half);
o.cont.askedToContinue = /cut off mid-way/.test(contBody) && contBody.includes('Jupiter, a gas giant');
o.contOk = o.cont.ok && o.cont.starts && o.cont.restated === 1 && o.cont.askedToContinue && o.cont.len > half.length + 40;
await p.unroute(/oai\.endpoints\.kepler|api\.llm7\.io\/v1\/chat|text\.pollinations\.ai\/openai|127\.0\.0\.1:8791\/proxy|\/api\/proxy\?url=/);
// 5: Agent mode action parsing
o.agent = await p.evaluate(() => { const g = __gb; const tree = 'Here is the layout:\n```\ndist/\n└─ linux_clone.html      <-- The only file you need\n```\nFINAL: done'; const code = 'Writing it:\n```\nfs.write("a.txt","x");submit(1)\n```'; return [g.swe41Action(tree, []).kind, g.swe41Action(code, []).kind, g.swe41Action('```js\nconst x=\n```', []).kind].join(','); });
o.agentOk = o.agent === 'final,js,js';
o.errs = errs;
console.log(JSON.stringify(o, null, 1));
const bad = ['bootOk', 'realOk', 'handoffOk', 'contOk', 'agentOk'].filter(x => !o[x]);
console.log(bad.length || errs.length ? 'FAIL keyless (' + eng + '): ' + bad.join(', ') + (errs.length ? ' errors ' + errs.length : '') : 'PASS keyless (' + eng + '): live lists, real answers for every kind of task, three failures handed on, half an answer continued, diagrams not run');
await b.close();
