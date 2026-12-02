// Pass 51 end to end. usage: node p51.mjs <url> [engine]
// A stand-in for OpenAI's API on 127.0.0.1:8895 answers with OpenAI's own error texts (max_tokens renamed, temperature only at
// its default, an effort value it does not take, reasoning summaries only for verified organisations, a 429 with Retry-After,
// a missing Responses API) and streams Responses events (reasoning summary, encrypted reasoning item, text, usage). A second,
// generic provider ("acme") refuses max_tokens the same way, to show a fix being learned.
import { chromium, webkit } from 'playwright';
import http from 'node:http';
const [url = 'http://127.0.0.1:8839/GlassBox.html', eng = 'chromium'] = process.argv.slice(2);
const seen = { chat: [], resp: [], acme: [], or: [] }; const busy = {};
const err = (r, code, message, param) => { r.writeHead(code, { 'Content-Type': 'application/json', 'retry-after': code === 429 ? '1' : '' }); r.end(JSON.stringify({ error: { message, type: 'invalid_request_error', param: param || null, code: 'x' } })); };
const sse = (r, events) => { r.writeHead(200, { 'Content-Type': 'text/event-stream' }); let i = 0; const t = setInterval(() => { if (r.destroyed) return clearInterval(t); if (i >= events.length) { clearInterval(t); return r.end(); } const e = events[i++]; r.write(typeof e === 'string' ? e : 'event: ' + e.type + '\ndata: ' + JSON.stringify(e) + '\n\n'); }, 15); };
const chatSse = (r, text) => sse(r, text.split(' ').map(w => 'data: ' + JSON.stringify({ choices: [{ delta: { content: w + ' ' } }] }) + '\n\n').concat(['data: ' + JSON.stringify({ choices: [{ delta: {}, finish_reason: 'stop' }], usage: { prompt_tokens: 10, completion_tokens: 5 } }) + '\n\n', 'data: [DONE]\n\n']));
const srv = http.createServer((q, r) => { r.setHeader('Access-Control-Allow-Origin', '*'); r.setHeader('Access-Control-Allow-Headers', '*'); r.setHeader('Access-Control-Allow-Methods', '*');
  if (q.method === 'OPTIONS') { r.writeHead(204); return r.end(); }
  if (/\/models/.test(q.url)) { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end(JSON.stringify({ data: ['gpt-6-luna', 'gpt-6.2-astra', 'gpt-5.6-sol', 'gpt-6-unverified', 'gpt-6-busy', 'gpt-6-noresp', 'gpt-4o'].map(id => ({ id })) })); }
  let raw = ''; q.on('data', d => raw += d); q.on('end', () => { const b = JSON.parse(raw || '{}'), m = String(b.model || '');
    if (q.url.startsWith('/acme/')) { seen.acme.push(b); if ('max_tokens' in b) return err(r, 400, "Unsupported parameter: 'max_tokens' is not supported with this model. Use 'max_completion_tokens' instead.", 'max_tokens'); return chatSse(r, 'ACME-OK'); }
    if (q.url.endsWith('/responses')) { seen.resp.push(b);
      if (m === 'gpt-6-noresp') { r.writeHead(404, { 'Content-Type': 'application/json' }); return r.end('{"error":{"message":"Not found"}}'); }
      if (m === 'gpt-6-unverified' && b.reasoning && b.reasoning.summary) return err(r, 400, 'Your organization must be verified to generate reasoning summaries. Please go to: https://platform.openai.com/settings/organization/general and click on Verify Organization.', 'reasoning.summary');
      if (m === 'gpt-5.6-sol' && b.reasoning && b.reasoning.effort === 'xhigh') return err(r, 400, "Unsupported value: 'reasoning.effort' does not support 'xhigh' with this model. Supported values are: 'low', 'medium', and 'high'.", 'reasoning.effort');
      if ('max_tokens' in b || 'max_completion_tokens' in b) return err(r, 400, "Unsupported parameter: 'max_tokens'.", 'max_tokens');
      const sum = !(b.reasoning && b.reasoning.summary) ? [] : [{ type: 'response.reasoning_summary_part.added', summary_index: 0 }].concat('**Planning the architecture** I compare a canvas renderer with DOM tiles and pick canvas.'.split(' ').map(w => ({ type: 'response.reasoning_summary_text.delta', item_id: 'rs_1', summary_index: 0, delta: w + ' ' })));
      return sse(r, [{ type: 'response.created', response: { id: 'resp_1' } }, { type: 'response.output_item.added', item: { type: 'reasoning', id: 'rs_1' } }, ...sum,
        { type: 'response.output_item.done', item: { type: 'reasoning', id: 'rs_1', summary: [], encrypted_content: 'gAAAAABencrypted-' + 'x'.repeat(300) } },
        { type: 'response.output_item.added', item: { type: 'message', id: 'msg_1' } }, ...'Answer: use one canvas and a seeded generator.'.split(' ').map(w => ({ type: 'response.output_text.delta', delta: w + ' ' })),
        { type: 'response.completed', response: { model: m, status: 'completed', usage: { input_tokens: 40, output_tokens: 300, total_tokens: 340, output_tokens_details: { reasoning_tokens: 256 } } } }]); }
    seen.chat.push(b);
    if (m === 'gpt-6-busy' && !busy[m]) { busy[m] = 1; return err(r, 429, 'Rate limit reached for requests. Please try again in 1s.'); }
    if (/^gpt-(5|6)/.test(m) && 'max_tokens' in b) return err(r, 400, "Unsupported parameter: 'max_tokens' is not supported with this model. Use 'max_completion_tokens' instead.", 'max_tokens');
    if (/^gpt-(5|6)/.test(m) && b.temperature != null && b.temperature !== 1) return err(r, 400, "Unsupported value: 'temperature' does not support " + b.temperature + " with this model. Only the default (1) value is supported.", 'temperature');
    if (b.tools) { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end(JSON.stringify({ choices: [{ message: { role: 'assistant', content: 'TOOLS-OK' }, finish_reason: 'stop' }], usage: { prompt_tokens: 5, completion_tokens: 2 } })); }
    chatSse(r, 'CHAT-OK from ' + m); }); });
await new Promise(res => srv.listen(8895, '127.0.0.1', res));
const b = await (eng === 'webkit' ? webkit : chromium).launch(); const ctx = await b.newContext({ viewport: { width: 2000, height: 1090 } });
await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
await ctx.route(/openrouter\.ai\/api\/v1\/chat\/completions/, async r => { if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } }); seen.or.push(JSON.parse(r.request().postData() || '{}'));
  r.fulfill({ status: 200, headers: { 'content-type': 'text/event-stream', 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: 'data: ' + JSON.stringify({ choices: [{ delta: { content: 'OR-OK — the fastest provider answered this request.' } }] }) + '\n\ndata: ' + JSON.stringify({ choices: [{ delta: {}, finish_reason: 'stop' }], usage: { prompt_tokens: 3, completion_tokens: 2 } }) + '\n\ndata: [DONE]\n\n' }); });
if (process.env.GB48_LNA) await ctx.grantPermissions(['local-network-access']).catch(() => {});
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => { if (!/access control|Load failed|Failed to fetch|NetworkError/.test(e.message)) errs.push(e.message.slice(0, 200)); });
const dialogs = []; p.on('dialog', d => { dialogs.push(d.message()); d.accept(); });
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto(url); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'));
await p.evaluate(() => { const o = PROVIDERS.find(x => x.id === 'openai'); Object.assign(o, { base: 'http://127.0.0.1:8895/v1', key: 'sk-test', on: true, viaBridge: false, models: ['gpt-6-luna', 'gpt-6.2-astra', 'gpt-5.6-sol', 'gpt-6-unverified', 'gpt-6-busy', 'gpt-6-noresp', 'gpt-4o'] });
  PROVIDERS.push({ id: 'acme', label: 'Acme', base: 'http://127.0.0.1:8895/acme/v1', key: 't', on: true, viaBridge: false, models: ['m1'], custom: [], synced: [], meta: {} });
  try { rebuildProviderModels(); } catch (_) {} });
const call = (o, view) => p.evaluate(async ([o, view]) => { try { const a = await streamComplete(Object.assign({ messages: [{ role: 'user', content: 'hi' }] }, o, view ? { _view: view } : {}), null, null, 'p51');
  return { ok: true, content: a.content, summary: a.summary, enc: (a.encrypted || []).length, think: a.usage && a.usage.completion_tokens_details && a.usage.completion_tokens_details.reasoning_tokens, repairs: a.repairs || [], api: a.api || '' }; } catch (e) { return { ok: false, err: String(e.message || e) }; } }, [o, view]);
const R = {};
// C/H: a GPT model through Chat Completions — max_completion_tokens first time, no temperature; a section's own token limit
R.chat = await call({ model: 'openai/gpt-6.2-astra', maxTokens: 500, temperature: 0.7 }, 'studio');
R.chatBody = seen.chat[seen.chat.length - 1];
R.chat400s = seen.chat.filter(x => x.model === 'gpt-6.2-astra').length;
await p.evaluate(() => __gb.out51Set('assistant', 'maxTokens', 1234));
R.sect = await call({ model: 'openai/gpt-6.2-astra', maxTokens: 500 }, 'assistant'); R.sectBody = seen.chat[seen.chat.length - 1];
R.other = await call({ model: 'openai/gpt-6.2-astra', maxTokens: 500 }, 'studio'); R.otherBody = seen.chat[seen.chat.length - 1];
await p.evaluate(() => __gb.out51Set('assistant', 'maxTokens', null));
// D: native tool calls
R.tools = await p.evaluate(async () => { try { const x = await ntComplete({ model: 'openai/gpt-6.2-astra', messages: [{ role: 'user', content: 'hi' }], tools: [{ type: 'function', function: { name: 'f', parameters: { type: 'object', properties: {} } } }] }); return x.message.content; } catch (e) { return 'ERR ' + e.message; } });
R.toolsBody = seen.chat[seen.chat.length - 1];
// E: a generic provider teaches the fix once
const a0 = seen.acme.length; R.acme1 = await call({ model: 'acme/m1', maxTokens: 300 }); const a1 = seen.acme.length;
R.acme2 = await call({ model: 'acme/m1', maxTokens: 300 }); const a2 = seen.acme.length;
R.acmeShapes = seen.acme.slice(a0).map(x => 'max_tokens' in x ? 'max_tokens' : 'max_completion_tokens' in x ? 'mct' : '?');
R.acmeCalls = [a1 - a0, a2 - a1];
// reasoning from OpenAI directly → Responses API
const r0 = seen.resp.length; R.reason = await call({ model: 'openai/gpt-6-luna', reasoning: { effort: 'max' }, maxTokens: 4000, temperature: 0.7 }); R.reasonBody = seen.resp[r0];
// F: an effort value the model does not take
const r1 = seen.resp.length; R.effort = await call({ model: 'openai/gpt-5.6-sol', reasoning: { effort: 'xhigh' } }); R.effortSent = seen.resp.slice(r1).map(x => x.reasoning && x.reasoning.effort);
// B: an unverified organisation — no summary, still the encrypted trace
const r2 = seen.resp.length; R.unver = await call({ model: 'openai/gpt-6-unverified', reasoning: { effort: 'high' } }); R.unverSent = seen.resp.slice(r2).map(x => !!(x.reasoning && x.reasoning.summary));
// I: a 429 with Retry-After
R.busy = await call({ model: 'openai/gpt-6-busy', maxTokens: 50 });
// J: no Responses API → Chat Completions
R.noresp = await call({ model: 'openai/gpt-6-noresp', reasoning: { effort: 'low' } });
// G: fast mode — OpenAI priority processing, OpenRouter's fastest provider
await p.evaluate(() => { __gb.out51Set('lab', 'fast', true); });
R.fastOa = await call({ model: 'openai/gpt-6.2-astra' }, 'lab'); R.fastOaBody = seen.chat[seen.chat.length - 1];
R.fastOr = await p.evaluate(async () => { const k = API_KEY; API_KEY = 'sk-or-test'; try { const a = await streamComplete({ model: 'meta-llama/llama-3.3-70b-instruct', messages: [{ role: 'user', content: 'hi' }], _view: 'lab', noCache: true }, null, null, 'p51'); return a.content; } catch (e) { return 'ERR ' + e.message; } finally { API_KEY = k; } });
R.fastOrBody = seen.or[seen.or.length - 1] || {};
await p.evaluate(() => __gb.out51Set('lab', 'fast', null));
// A: the Reason Lab, through its own button
R.lab = await p.evaluate(async () => { go('lab'); await new Promise(r => setTimeout(r, 300)); pickers.lab.set('openai/gpt-6-luna'); document.getElementById('lab-effort').value = '4'; document.getElementById('lab-effort').dispatchEvent(new Event('input'));
  document.getElementById('lab-cutoff').value = 'off'; document.getElementById('lab-run').click();
  const t = Date.now(); await new Promise(r => setTimeout(r, 300)); while (document.getElementById('lab-run').disabled && Date.now() - t < 20000) await new Promise(r => setTimeout(r, 100));
  const tx = id => (document.getElementById(id) || {}).textContent || '';
  return { raw: tx('lab-raw'), sum: tx('lab-sum'), enc: tx('lab-enc'), encmeta: tx('lab-encmeta'), ans: tx('lab-ans'), hud: tx('lab-hud').replace(/\s+/g, ' ').slice(0, 200) }; });
R.labBody = seen.resp[seen.resp.length - 1];
R.labUnver = await p.evaluate(async () => { pickers.lab.set('openai/gpt-6-unverified'); document.getElementById('lab-run').click();
  const t = Date.now(); await new Promise(r => setTimeout(r, 300)); while (document.getElementById('lab-run').disabled && Date.now() - t < 20000) await new Promise(r => setTimeout(r, 100));
  return { sum: (document.getElementById('lab-sum') || {}).textContent || '', enc: (document.getElementById('lab-encmeta') || {}).textContent || '' }; });
// K: the model menu row and the ⚙ popover
R.menu = await p.evaluate(async () => { const out = {}; document.querySelector('#lab-model .cur').click(); await new Promise(r => setTimeout(r, 300));
  const row = document.querySelector('#lab-model .menu .mp-out51'); out.row = !!row;
  if (row) { const sel = row.querySelector('.mp-eff'); sel.value = 'low'; sel.dispatchEvent(new Event('change', { bubbles: true })); const f = row.querySelector('.mp-fast'); f.checked = true; f.dispatchEvent(new Event('change', { bubbles: true })); }
  out.after = JSON.stringify(__gb.OUT51.views.lab || {}); out.menuStillOpen = !!document.querySelector('#lab-model .menu');
  document.body.click(); await new Promise(r => setTimeout(r, 200));
  const gear = document.querySelector('#lab-model .out51-btn'); out.gear = !!gear; gear.click(); await new Promise(r => setTimeout(r, 200));
  const pop = document.querySelector('.out51-pop'); out.pop = !!pop;
  if (pop) { const mt = pop.querySelector('[data-k="maxTokens"]'); mt.value = '777'; mt.dispatchEvent(new Event('change', { bubbles: true })); out.afterPop = JSON.stringify(__gb.OUT51.views.lab || {});
    out.dot = gear.classList.contains('on'); pop.querySelector('[data-out51reset]').click(); }
  out.reset = JSON.stringify(__gb.OUT51.views.lab || {}); out.popGone = !document.querySelector('.out51-pop'); return out; });
// L: the Assistant's composer bar
R.asst = await p.evaluate(async () => { go('assistant'); await new Promise(r => setTimeout(r, 400)); const out = {};
  const f = document.querySelector('[data-t40s="fast"]'); out.fastChip = !!f; if (f) f.click(); await new Promise(r => setTimeout(r, 200));
  out.fast = __gb.out51For('assistant').fast === true; out.fastLabel = (document.querySelector('[data-t40s="fast"]') || {}).textContent || '';
  const o = document.querySelector('[data-t40s="out51"]'); if (o) o.click(); await new Promise(r => setTimeout(r, 200)); out.pop = !!document.querySelector('.out51-pop');
  document.querySelector('[data-out51x]') && document.querySelector('[data-out51x]').click(); __gb.out51Set('assistant', 'fast', null);
  const c = document.querySelector('#view-assistant .cmp40').getBoundingClientRect(); out.gapBelow = Math.round(innerHeight - c.bottom); return out; });
// M: the per-request cost warning, per section
R.guard = await p.evaluate(async () => { CATMAP.set('fake/pricey', { id: 'fake/pricey', pricing: { prompt: '0.0001', completion: '0.0002' } }); go('lab'); await new Promise(r => setTimeout(r, 200));
  __gb.out51Set('lab', 'guard', 0.05); const a = await guardCheck('fake/pricey', 3000); __gb.out51Set('lab', 'guard', 0); const b2 = await guardCheck('fake/pricey', 3000); __gb.out51Set('lab', 'guard', null); return [a, b2]; });
R.q51 = await p.evaluate(() => JSON.stringify(__gb.Q51));
await b.close(); srv.close();
const ok = {
  chat: R.chat.ok && /CHAT-OK/.test(R.chat.content) && R.chat400s === 1 && R.chatBody.max_completion_tokens === 500 && !('max_tokens' in R.chatBody) && !('temperature' in R.chatBody),
  section: R.sectBody.max_completion_tokens === 1234 && R.otherBody.max_completion_tokens === 500,
  tools: R.tools === 'TOOLS-OK' && R.toolsBody.max_completion_tokens === 900 && !('max_tokens' in R.toolsBody),
  learned: R.acme1.ok && R.acme2.ok && R.acmeCalls[0] === 2 && R.acmeCalls[1] === 1 && R.acmeShapes.join() === 'max_tokens,mct,mct',
  reasoning: R.reason.ok && /canvas/.test(R.reason.summary) && R.reason.enc === 1 && /Answer/.test(R.reason.content) && R.reason.think === 256 && R.reason.api === 'responses' &&
    R.reasonBody.reasoning.effort === 'xhigh' && R.reasonBody.reasoning.summary === 'auto' && R.reasonBody.store === false && R.reasonBody.include[0] === 'reasoning.encrypted_content' && R.reasonBody.max_output_tokens === 4000 && !('temperature' in R.reasonBody),
  effort: R.effort.ok && R.effortSent.join() === 'xhigh,high',
  unverified: R.unver.ok && !R.unver.summary && R.unver.enc === 1 && R.unverSent.join() === 'true,false' && R.unver.repairs.includes('summary-unverified'),
  retry429: R.busy.ok && /CHAT-OK/.test(R.busy.content),
  noResponses: R.noresp.ok && /CHAT-OK/.test(R.noresp.content),
  fast: R.fastOaBody.service_tier === 'priority' && !/^ERR/.test(R.fastOr) && seen.or.some(x => x.provider && x.provider.sort === 'throughput'),
  lab: /canvas/.test(R.lab.sum) && /block 0/.test(R.lab.enc) && /OpenAI does not release raw/.test(R.lab.raw) && /Answer/.test(R.lab.ans) && R.labBody.reasoning.effort === 'xhigh' && R.labBody.model === 'gpt-6-luna',
  labUnverified: /verified organisations/.test(R.labUnver.sum) && /1 block/.test(R.labUnver.enc),
  menu: R.menu.row && /"effort":"low"/.test(R.menu.after) && /"fast":true/.test(R.menu.after) && R.menu.menuStillOpen && R.menu.gear && R.menu.pop && /"maxTokens":777/.test(R.menu.afterPop) && R.menu.dot && R.menu.reset === '{}' && R.menu.popGone,
  assistant: R.asst.fastChip && R.asst.fast && /Fast on/.test(R.asst.fastLabel) && R.asst.pop && R.asst.gapBelow <= 50,
  guard: R.guard[0] === true && R.guard[1] === true && dialogs.some(d => /\$0\.05 per-request warning/.test(d)),
  errors: !errs.length,
};
console.log(JSON.stringify({ R, dialogs, errs }).slice(0, 6000));
for (const [k, v] of Object.entries(ok)) console.log((v ? 'PASS ' : 'FAIL ') + k);
console.log(Object.values(ok).every(Boolean) ? 'PASS p51' : 'FAIL p51');
