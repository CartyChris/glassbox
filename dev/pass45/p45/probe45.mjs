// Calls every keyless candidate once ("reply with OK"), and checks the browser preflight. usage: node probe45.mjs [filter]
const O = 'https://glassbox-jet.vercel.app', filt = process.argv[2] || '';
const C = [
  ...['gpt-oss-120b','gpt-oss-20b','Qwen3.6-27B','Qwen3.8-27B','Qwen3.5-397B-A17B','DeepSeek-V4.1-Flash-1017','Meta-Llama-3_3-70B-Instruct','Mistral-Small-3.2-24B-Instruct-2506','gemma-4-26b-a4b','qwen3.6-35b-a3b','nemotron3-nano-30b','laguna-xs-2.1','Qwen3.5-9B','clef-flash','Mistral-Nemo-Instruct-2407'].map(m => ['ovh', 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions', m]),
  ...['codestral-latest','gpt-oss:120b','gpt-oss:20b','kimi-k2.7-code','minimax-m3','mistral-Nemo-Instruct-2407'].map(m => ['llm7', 'https://api.llm7.io/v1/chat/completions', m]),
  ['pollinations', 'https://gen.pollinations.ai/v1/chat/completions', 'openai'], ['pollinations', 'https://gen.pollinations.ai/v1/chat/completions', 'openai-fast'],
  ['pollinations-legacy', 'https://text.pollinations.ai/openai', 'openai-fast'],
  ...['kilo-auto/free','baidu/ernie-5.5-flash-preview:free','liquid/lfm-3-1.7b:free','particle-ai/particle-1:free','recursive/flint-v1.0:free','nvidia/nemotron-3.5-super-vl:free','nvidia/nemotron-3.5-lightning:free','nvidia/nemotron-3-ultra-550b-a55b:free','nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free'].map(m => ['kilo', 'https://api.kilo.ai/api/openrouter/chat/completions', m]),
  ['hackclub', 'https://ai.hackclub.com/proxy/v1/chat/completions', 'qwen/qwen3.8-27b'],
  ['vexa', 'https://vexa-ai.pages.dev/chat', 'gpt-oss-120b'],
].filter(c => c.join(' ').includes(filt));
const one = async ([p, url, model]) => {
  const t = Date.now(); let pre = '';
  try { const r = await fetch(url, { method: 'OPTIONS', headers: { Origin: O, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' }, signal: AbortSignal.timeout(15000) }); pre = r.status + ' ' + (r.headers.get('access-control-allow-origin') || '-'); } catch (e) { pre = 'ERR'; }
  const body = p === 'vexa' ? { model, messages: [{ role: 'user', content: 'Reply with the single word OK.' }] } : { model, messages: [{ role: 'user', content: 'Reply with the single word OK.' }], max_tokens: 400 };
  try { const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: O }, body: JSON.stringify(body), signal: AbortSignal.timeout(60000) }); const txt = await r.text(); let ans = txt; try { const j = JSON.parse(txt); ans = (j.choices && j.choices[0] && (j.choices[0].message.content || j.choices[0].message.reasoning_content || '[reasoning only]')) || j.response || j.message || j.error && (j.error.message || JSON.stringify(j.error)) || txt; } catch (_) {}
    return [p, model, r.status, (Date.now() - t) + 'ms', 'preflight ' + pre, 'acao ' + (r.headers.get('access-control-allow-origin') || '-'), String(ans).replace(/\s+/g, ' ').slice(0, 90)].join(' | ');
  } catch (e) { return [p, model, 'ERR', (Date.now() - t) + 'ms', 'preflight ' + pre, String(e.message).slice(0, 80)].join(' | '); }
};
const out = []; const q = [...C]; await Promise.all(Array.from({ length: 6 }, async () => { while (q.length) { const c = q.shift(); out.push(await one(c)); } }));
out.sort().forEach(l => console.log(l));
