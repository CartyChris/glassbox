# Agent mode names the model that actually answered (the screenshot said "claude-fable-5" for a free model's work)
rep("  return{answer,status,trace,vfs,cost,calls,model,steps:trace.length,lessons:lessons.map(l=>l.id)};",
    "  return{answer,status,trace,vfs,cost,calls,model,answeredBy:by45,steps:trace.length,lessons:lessons.map(l=>l.id)};")
rep("    slot.meta={model:r.model,requested:r.model,","    slot.meta={model:r.answeredBy||r.model,requested:r.model,freeFrom:r.answeredBy&&r.answeredBy!==r.model?r.model:'',")
rep("    c.vfs41=r.vfs;if(r.status==='step_limit'||r.status==='stuck')c.carry42=carry42(r);slot.cost=r.cost;c.cost=(c.cost||0)+r.cost;slot.model=r.model;",
    "    c.vfs41=r.vfs;if(r.status==='step_limit'||r.status==='stuck')c.carry42=carry42(r);slot.cost=r.cost;c.cost=(c.cost||0)+r.cost;slot.model=r.answeredBy||r.model;")
rep("  const opt=o||{},h=opt.harness||h41(),model=opt.model||asstCfg().model||settings.archModel;","  const opt=o||{},h=opt.harness||h41(),model=opt.model||asstCfg().model||settings.archModel;let by45='';")
rep("    calls++;cost+=acc.cost||0;if(opt.budget)opt.budget.spend(acc.cost||0);","    calls++;cost+=acc.cost||0;if(opt.budget)opt.budget.spend(acc.cost||0);by45=acc.freeModel||by45;")
# keyed free tiers whose /models answers without a key were checked on 28 Nov 2026; their starter lists now match
rep("   models:['deepseek-ai/deepseek-v4.1-flash','moonshotai/kimi-k2.6','nvidia/nemotron-3-ultra-550b-a55b','z-ai/glm-5.3','openai/gpt-oss-20b'],",
    "   models:['nvidia/nemotron-3-ultra-550b-a55b','moonshotai/kimi-k3.1-pro','mistralai/mistral-large-4-1t-a52b','minimaxai/minimax-m3.1-flash','z-ai/glm-5.3-flash','nvidia/nemotron-3.5-super-vl-120b-a12b','stepfun-ai/step-5-preview'],")
rep("   models:['gpt-oss-120b','DeepSeek-V3.2','Meta-Llama-3.3-70B-Instruct','MiniMax-M3.1-Flash','gemma-4-31B-it'],",
    "   models:['GLM-5.3','gpt-oss-120b','MiniMax-M3.1-Flash','gemma-4-31B-it'],")
# a free-tier provider with no key yet shows the current starter list, not the one saved months ago
rep("    if(!m.key){m.models=d.models.slice();m.synced=[];}});","    if(!m.key){m.models=d.models.slice();m.synced=[];}});\n  merged.forEach(m=>{const d=DEFAULT_PROVIDERS.find(x=>x.id===m.id);if(d&&d.freeTier&&!m.key&&Array.isArray(d.models))m.models=d.models.slice();});")
# the native function-calling path talks to the model's own route directly; a model that cannot run goes the router's way
rep("  return ASST.native!=='text'&&ASST.useTools!==false&&!cfg.web&&typeof ntCapable==='function'&&ntCapable(cfg.model)&&toolCatalog().length>0;",
    "  return ASST.native!=='text'&&ASST.useTools!==false&&!cfg.web&&cfg.model!==KL45_ID&&modelRunnable(cfg.model)&&typeof ntCapable==='function'&&ntCapable(cfg.model)&&toolCatalog().length>0;")
# the composer chip names what will answer
rep("""${ic40('cpu')}${esc(short40(cfg.model)||'model')}</button>""","""${ic40('cpu')}${esc(cfg.model===KL45_ID||(cfg.model&&!modelRunnable(cfg.model)&&FREE.on!==false&&kl45Has())?'Auto · free':short40(cfg.model)||'model')}</button>""")
# a provider's refusal that came back through the bridge was read as an empty, successful list
rep("""  // Accept both {data:[...]} (OpenAI shape) and a bare array
  const rows=Array.isArray(data)?data:(data.data||data.models||[]);""","""  // Accept both {data:[...]} (OpenAI shape) and a bare array
  if(data&&!Array.isArray(data)&&!data.data&&!data.models){
    p.syncError=String((data.error&&(data.error.message||data.error))||data.message||'the provider sent no model list').slice(0,200);p.syncedAt=null;saveProviders();
    if(!quiet)toast(`${p.label}: could not list models (${p.syncError}).`,6000);
    return{ok:false,why:p.syncError};
  }
  const rows=Array.isArray(data)?data:(data.data||data.models||[]);""")
