// A stand-in for Ollama that behaves the way the real one does where it matters to GlassBox: it refuses page origins
// that are not on its list (403, like OLLAMA_ORIGINS), loads a model before the first token arrives, keeps the
// longest shared prompt prefix in its cache (like llama-server's slot), honours max_tokens, and records every request.
// Never talks to a real model. usage: const o = await startOllama60({port, allow, loadMs, ...})
import http from 'http';
export async function startOllama60(o = {}) {
  const S = Object.assign({ port: 11499, allow: ['*'], loadMs: 0, prefillMsPerKChar: 0, tokMs: 4, answer: 'Here is the answer.', think: '',
    params: 'top_k 20\ntop_p 0.95\ntemperature 1', ctx: 32768, models: ['qwen4-35b-uncensored:loop3', 'qwen4-35b-uncensored:plain', 'tiny:1b'],
    script: null }, o);
  const st = { reqs: [], gens: [], loaded: {}, lastPrompt: '', hits: [], preflights: 0, refused: 0 };
  const allowed = origin => !origin || S.allow.includes('*') || S.allow.includes(origin);
  const cors = (q, r) => { const og = q.headers.origin; if (og && allowed(og)) { r.setHeader('Access-Control-Allow-Origin', og); r.setHeader('Access-Control-Allow-Headers', '*'); r.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS'); } };
  const flat = ms => (ms || []).map(m => '<|' + m.role + '|>' + (typeof m.content === 'string' ? m.content : JSON.stringify(m.content)) + (m.tool_calls ? JSON.stringify(m.tool_calls) : '')).join('\n');
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const load = async (name, keep) => { const L = st.loaded[name]; if (!L) { await sleep(S.loadMs); st.loaded[name] = { at: Date.now() }; } st.loaded[name].keep = keep; st.loaded[name].until = Date.now() + 5 * 60e3; };
  const srv = http.createServer((q, r) => {
    const og = q.headers.origin;
    if (og && !allowed(og)) { st.refused++; r.writeHead(403); return r.end(); }   // Ollama: 403 with no CORS headers, preflight included
    cors(q, r);
    if (q.method === 'OPTIONS') { st.preflights++; r.writeHead(204); return r.end(); }
    const u = q.url.split('?')[0];
    if (u === '/api/version') { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end('{"version":"0.40.21"}'); }
    if (u === '/api/tags') { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end(JSON.stringify({ models: S.models.map(n => ({ name: n, model: n, size: /35b/.test(n) ? 37.3e9 : 0.8e9, details: { parameter_size: /35b/.test(n) ? '35B' : '1B', quantization_level: 'IQ3_XXS', family: 'qwen4exp' } })) })); }
    if (u === '/api/ps') { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end(JSON.stringify({ models: Object.keys(st.loaded).map(n => ({ name: n, model: n, size: 16e9, size_vram: 16e9, expires_at: new Date(st.loaded[n].until).toISOString() })) })); }
    let body = ''; q.on('data', d => body += d); q.on('end', async () => {
      let j = {}; try { j = JSON.parse(body || '{}'); } catch (_) {}
      if (u === '/api/show') { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end(JSON.stringify({ parameters: S.params, capabilities: ['completion', 'tools', 'thinking'],
        model_info: { 'general.architecture': 'qwen4exp', 'qwen4exp.context_length': 1048576, 'qwen4exp.expert_count': 256, 'qwen4exp.expert_used_count': 8 }, serving_context_length: S.ctx,
        details: { parameter_size: '35B', quantization_level: 'IQ3_XXS', family: 'qwen4exp' } })); }
      if (u === '/api/generate') { st.gens.push({ model: j.model, keep_alive: j.keep_alive, prompt: j.prompt || '', t: Date.now() }); await load(j.model, j.keep_alive);
        r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end(JSON.stringify({ model: j.model, done: true, done_reason: 'load', response: '' })); }
      if (u === '/v1/chat/completions' || u === '/api/chat') {
        const prompt = flat(j.messages); let k = 0; const a = st.lastPrompt; while (k < a.length && k < prompt.length && a[k] === prompt[k]) k++;
        st.reqs.push({ t: Date.now(), path: u, model: j.model, body: j, chars: prompt.length, cachedChars: k, cachedShare: prompt.length ? k / prompt.length : 0 });
        st.lastPrompt = prompt;
        await load(j.model, j.keep_alive);
        await sleep(((prompt.length - k) / 1000) * S.prefillMsPerKChar);
        r.writeHead(200, { 'Content-Type': 'text/event-stream' });
        const say = (d, fin) => r.write('data: ' + JSON.stringify({ id: 'x', object: 'chat.completion.chunk', model: j.model, choices: [{ index: 0, delta: d, finish_reason: fin || null }] }) + '\n\n');
        const sc = S.script ? S.script(j, st.reqs.length) : null;
        const text = sc && sc.answer != null ? sc.answer : S.answer, think = sc && sc.think != null ? sc.think : S.think;
        const words = text.split(/(?<=\s)/); const cap = j.max_tokens || j.max_completion_tokens || (j.options && j.options.num_predict) || 0;
        let n = 0, fin = 'stop';
        for (const w of (think ? think.split(/(?<=\s)/) : [])) { if (r.destroyed) return; say({ reasoning: w }); n++; if (cap && n >= cap) { fin = 'length'; break; } if (S.tokMs) await sleep(S.tokMs); }
        if (fin !== 'length') for (const w of words) { if (r.destroyed) return; say({ content: w }); n++; if (cap && n >= cap) { fin = 'length'; break; } if (S.tokMs) await sleep(S.tokMs); }
        if (sc && sc.tool_calls && fin !== 'length') say({ tool_calls: sc.tool_calls });
        say({}, sc && sc.tool_calls ? 'tool_calls' : fin);
        r.write('data: ' + JSON.stringify({ choices: [], usage: { prompt_tokens: Math.round(prompt.length / 4), completion_tokens: n, prompt_tokens_details: { cached_tokens: Math.round(k / 4) } } }) + '\n\n');
        r.write('data: [DONE]\n\n'); return r.end();
      }
      r.writeHead(404); r.end('{}');
    });
  });
  await new Promise(res => srv.listen(S.port, '127.0.0.1', res));
  return { S, st, base: 'http://127.0.0.1:' + S.port, close: () => new Promise(res => { srv.closeAllConnections && srv.closeAllConnections(); srv.close(res); }) };
}
