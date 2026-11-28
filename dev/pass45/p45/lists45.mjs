const P = { hf: ['https://router.huggingface.co/v1/models', ['openai/gpt-oss-120b','deepseek-ai/DeepSeek-V4.1-Flash','Qwen/Qwen3.8-27B','zai-org/GLM-5.3-Flash','moonshotai/Kimi-K3']],
  nvidia: ['https://integrate.api.nvidia.com/v1/models', ['deepseek-ai/deepseek-v4.1-flash','moonshotai/kimi-k2.6','nvidia/nemotron-3-ultra-550b-a55b','z-ai/glm-5.3','openai/gpt-oss-20b']],
  sambanova: ['https://api.sambanova.ai/v1/models', ['gpt-oss-120b','DeepSeek-V3.2','Meta-Llama-3.3-70B-Instruct','MiniMax-M3.1-Flash','gemma-4-31B-it']],
  groq: ['https://api.groq.com/openai/v1/models', ['llama-3.3-70b-versatile','openai/gpt-oss-20b','openai/gpt-oss-120b']],
  cerebras: ['https://api.cerebras.ai/v1/models', ['gpt-oss-120b','llama-3.3-70b','qwen-3-32b']],
  mistral: ['https://api.mistral.ai/v1/models', ['mistral-small-latest','mistral-medium-latest','codestral-latest']],
  gemini: ['https://generativelanguage.googleapis.com/v1beta/openai/models', ['gemini-flash-latest','gemini-flash-lite-latest']],
  openrouter: ['https://openrouter.ai/api/v1/models', ['anthropic/claude-fable-5','deepseek/deepseek-v4-flash-0731']] };
for (const [k, [u, want]] of Object.entries(P)) { try { const r = await fetch(u, { signal: AbortSignal.timeout(20000) }); const t = await r.text(); let ids = []; try { const j = JSON.parse(t); ids = (j.data || j.models || j).map(m => m.id || m.name); } catch (_) {}
  console.log(k, r.status, ids.length, 'missing:', want.filter(w => ids.length && !ids.includes(w)).join(', ') || (ids.length ? '-' : '(list needs a key)')); if (k === 'openrouter') console.log('  OR fable/sonnet ids:', ids.filter(i => /claude-(fable|sonnet|opus|haiku)-5/.test(i)).slice(0, 12).join(' ')); } catch (e) { console.log(k, 'ERR', e.message); } }
