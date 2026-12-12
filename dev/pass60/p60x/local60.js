/* ═══════════════════ PASS 60 — LOCAL MODELS RUN UNCAPPED, STAY WARM, AND REUSE WHAT THEY HAVE READ ═══════════════════
   What a 35B mixture-of-experts model on a laptop actually ran into, measured against a stand-in Ollama:
   - every limit written for paid cloud calls applied to it as well: a 4,096-token output cap from the sampling profile,
     the Assistant's own 4,000-token cap, a 45-second "no token yet" watchdog that killed it while it was still loading
     16 GB of weights, a 240-second silence limit, and — on the native tool path — a fixed 3-minute total limit on a
     request that streams nothing until it is done;
   - every turn re-read the whole prompt: the skills, notes and tools picked for the newest message sat at the very
     START of the system prompt (and the native tool list changed with every question), so Ollama's prompt cache
     matched four tokens and the model re-read ~6,000 tokens before writing a word;
   - when Ollama refused the page (OLLAMA_ORIGINS), the error was "Failed to fetch", and the fallback went to the other
     tag of the same model on the same refusing server, doubling the wait for the same failure.
   Local models are free to run, so none of those limits buys anything. They are off for local models unless set in
   Local → Limits for local models, and everything below exists so a long task on a local model simply keeps going. */
const LC60_RUNTIMES=new Set(['ollama','mlx','llamacpp','lmstudio','vllm']);
/* a model served by a local runtime (not an in-browser one, whose windows really are small) */
const lc60Local=m=>{try{return LC60_RUNTIMES.has(runtimeOf(m));}catch(_){return false;}};
/* PURE. The output cap a local request gets: the one set in Local, else none. A small cap a feature asked for on
   purpose (a one-line title, a yes/no verdict, a short JSON plan) is a format, not a budget, and is kept. */
function lc60Cap(body,cfg){
  const cap=+((cfg||{}).outCap)||0;
  if(cap>0){body.max_tokens=body.max_tokens?Math.min(+body.max_tokens,cap):cap;return body;}
  if(body.max_tokens!=null&&+body.max_tokens>=1500)delete body.max_tokens;   // ponytail: 1500 splits "format" from "budget" caps; a per-call flag if a feature ever needs a big hard cap
  if(body.max_completion_tokens!=null&&+body.max_completion_tokens>=1500)delete body.max_completion_tokens;
  return body;
}
/* PURE. The total time a local call may take: what Local sets (0 = as long as it takes). A caller's own explicit
   timeout still wins — it asked for one. */
const lc60Time=(cfg,explicit)=>explicit!=null?explicit:(+((cfg||{}).timeCap)||0);
/* PURE. How many agent steps a run gets. Steps on a local model cost nothing, so the step limit stops being a budget
   and becomes a runaway guard; repeat and stuck detection still end a run that is going nowhere. */
function lc60Steps(local,asked,cfg){
  const n=+asked||12;
  return local?Math.max(1,Math.min(100,Math.max(n,+((cfg||{}).agentSteps)||40))):Math.max(1,Math.min(30,n));
}
/* PURE. Is this error the request never reaching the server (as opposed to the server answering with an error)? */
const lc60NetErr=e=>/failed to fetch|load failed|networkerror|network error|fetch failed|err_connection|could not connect|ECONNREFUSED/i.test(String(e&&e.message||e));
/* The address a local model is served from */
function lc60Base(model){
  const rt=runtimeOf(model);if(!rt)return'';
  if(rt==='ollama')return(typeof settings!=='undefined'&&settings.ollama)||localBase('ollama');
  return localBase(rt);
}
/* PURE. Two models on the same local server fail together when that server cannot be reached. */
function lc60SameServer(a,b,baseOf){
  const f=baseOf||lc60Base;if(!a||!b)return false;
  try{return lc60Local(a)&&lc60Local(b)&&f(a)===f(b);}catch(_){return false;}
}
/* Why a local server could not be reached: 'cors' (it is running and refused this page), 'down' (nothing answered),
   'up' (it answers now — the failure was something else). Two probes: a normal one, then an opaque one that CORS
   cannot block, so a refused page is told apart from a server that is not there. */
async function lc60Probe(base){
  const dl=ms=>typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(ms):undefined;
  try{await fetch(base+'/api/version',{signal:dl(3000)});return'up';}catch(_){}   // any readable answer: reachable, CORS allowed
  try{await fetch(base+'/api/version',{mode:'no-cors',signal:dl(3000)});return'cors';}catch(_){return'down';}
}
/* PURE. What to tell the person, for each reason. */
function lc60Msg(kind,o){
  const x=o||{},rt=x.runtime==='ollama'?'Ollama':(x.runtime||'The local server'),where=x.base||'this computer';
  if(kind==='cors')return rt+' is running but refuses requests from this site ('+(x.origin||'this page')+'), so nothing reached the model. '+
    (x.runtime==='ollama'?'Allow this site once: open the Local tab → Ollama and run the one command shown there (it adds this site to OLLAMA_ORIGINS and restarts Ollama), then send again.':'Allow this site in its CORS settings, then send again.');
  if(kind==='down')return rt+' is not answering at '+where+'. Start it ('+(x.runtime==='ollama'?'open the Ollama app, or run: ollama serve':'start the server')+') and send again.';
  return'';
}
/* Called by withFallback when a local call failed to connect. Returns {err, stop}: the explained error, and whether a
   fallback is pointless (it would go to the same unreachable server). */
async function lc60Reach(model,err,target){
  if(!err||!lc60Local(model)||!lc60NetErr(err))return null;
  const base=lc60Base(model);let kind='down';
  try{kind=await lc60Probe(base);}catch(_){}
  if(kind==='up')return null;
  const e=new Error(lc60Msg(kind,{runtime:runtimeOf(model),base,origin:location.origin}));e.lc60=kind;
  try{if(runtimeOf(model)==='ollama'&&typeof syncOllama==='function')syncOllama(true).catch(()=>{});}catch(_){}
  return{err:e,stop:!target||lc60SameServer(model,target)};
}

/* ── While a big model loads or reads the prompt, say so ──
   Ollama sends nothing at all until the first token: for a 16 GB model that is a minute of loading, then the prompt.
   A silent minute reads as "it hung". So, until the first token, the message shows what is happening and for how long,
   from Ollama's own list of loaded models (/api/ps). */
const LC60={busy:0,warmAt:{},keepAt:{},ps:null};
function lc60WaitText(phase,secs,tokens){
  const s=secs>=1?' · '+Math.round(secs)+'s':'';
  if(phase==='load')return'Loading the model into memory'+s+' — a large model can take a few minutes the first time';
  if(phase==='read')return'Reading your message'+(tokens?' (≈'+tokens.toLocaleString()+' tokens)':'')+s;
  return'Waiting for the model'+s;
}
async function lc60Loaded(base,name){
  try{const r=await fetch(base+'/api/ps',{signal:AbortSignal.timeout?AbortSignal.timeout(2500):undefined});if(!r.ok)return null;
    const j=await r.json();return(j.models||[]).some(m=>m.name===name||m.model===name);}catch(_){return null;}
}
/* The name Ollama knows the model by right now (the larger-window variant when GlassBox made one). */
function lc60Name(model){
  let n=String(model||'').replace(/^ollama\//,'');
  try{const e=CTX48_ENS.get(model+'@'+ctx48Want());if(e&&e.use)n=String(e.use).replace(/^ollama\//,'');}catch(_){}
  return n;
}
/* Starts the status ticker for one request; returns stop(). onTick(text) every second, onTick('') when stopped. */
function lc60Watch(model,promptChars,onTick,arrived){
  const rt=runtimeOf(model),base=lc60Base(model),t0=performance.now();let phase=rt==='ollama'?'':'wait',dead=false,poll=0;
  const tokens=Math.round((promptChars||0)/4);
  const check=async()=>{if(rt!=='ollama'||dead)return;const l=await lc60Loaded(base,lc60Name(model));if(dead)return;phase=l===false?'load':l===true?'read':'wait';};
  check();
  const iv=setInterval(()=>{if(dead)return;if(arrived&&arrived()){stop();return;}if(++poll%3===0)check();
    try{onTick(lc60WaitText(phase||'wait',(performance.now()-t0)/1000,phase==='read'?tokens:0));}catch(_){}},1000);
  const stop=()=>{if(dead)return;dead=true;clearInterval(iv);try{onTick('');}catch(_){}};
  return stop;
}

/* ── Keep it warm ──
   Ollama unloads a model five minutes after its last request, and the next message pays the whole load again. An empty
   /api/generate loads (or keeps) the model without running it, and does not touch what it has cached. Sent when the
   person starts typing to a local model that is not loaded, and after each answer so a pause to read does not unload it. */
async function lc60Keep(model,why){
  if(!lc60Local(model)||runtimeOf(model)!=='ollama'||LOCALCFG.warm===false)return false;
  const ka=String(LOCALCFG.keepAlive||'30m');if(ka==='0'||ka==='default')return false;
  const name=lc60Name(model);
  const k=name,now=Date.now(),gap=why==='type'?60e3:120e3;
  if((LC60.keepAt[k]||0)>now-gap)return false;
  LC60.keepAt[k]=now;
  const base=lc60Base(model);
  if(why==='type'){const l=await lc60Loaded(base,name);if(l!==false)return false;}   // loaded already, or Ollama unreachable
  try{await fetch(base+'/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:name,keep_alive:ka}),signal:AbortSignal.timeout?AbortSignal.timeout(300e3):undefined});   // a 16 GB load can take minutes
    if(typeof logEvent==='function')logEvent('local',{what:why==='type'?'warm-up':'keep loaded',model:name,keep:ka});return true;}catch(_){return false;}
}

/* ── The same opening, turn after turn ──
   A local model keeps what it has read only while the prompt starts the same way. The parts of the Assistant's
   instructions picked for the newest message (skills, notes, the tools that fit it) go with that message instead
   of at the top, so turn N+1 re-reads only what is new. */
function lc60Stable(opts){
  let p;try{p=asstSystem(true);}catch(_){return false;}
  if(!p||typeof p!=='object'||!p.volatile)return false;
  const ms=opts.messages||[];if(!ms.length||ms[0].role!=='system')return false;
  let u=-1;for(let i=ms.length-1;i>=0;i--)if(ms[i]&&ms[i].role==='user'){u=i;break;}
  if(u<0)return false;
  ms[0]=Object.assign({},ms[0],{content:p.stable});
  const blk='⟦FOR THIS MESSAGE — skills, notes and tools picked for it; follow them as your own operating rules⟧\n'+p.volatile+'\n⟦END⟧\n\n';
  const m=ms[u];
  ms[u]=Object.assign({},m,{content:Array.isArray(m.content)?[{type:'text',text:blk}].concat(m.content):blk+String(m.content==null?'':m.content)});
  return true;
}
/* PURE given the catalogue. The native tool list for a local chat is chosen once and kept, in the same order, for the
   rest of the chat: the list is rendered into the very start of the prompt, so a list that follows each question
   makes the model re-read everything. A tool the new question clearly needs and the list lacks is added at the end. */
function lc60Tools(chat,picked,cat){
  const byName=new Map((cat||[]).map(t=>[t.name,t]));
  const now=(picked&&picked.list||[]).map(t=>t.name);
  if(!chat)return picked;
  let keep=(chat.nt60||[]).filter(n=>byName.has(n));
  if(!keep.length)keep=now.slice();
  else now.slice(0,3).forEach(n=>{if(!keep.includes(n)&&keep.length<32)keep.push(n);});
  chat.nt60=keep;
  return Object.assign({},picked,{list:keep.map(n=>byName.get(n)).filter(Boolean)});
}
/* The native tool call for a local model, streamed: the person sees it think and write, the silence limits do not
   apply, and the answer is the same shape ntComplete returns. */
async function nt60Complete(req,onUpdate){
  const extra={};
  if(req.tools&&req.tools.length){extra.tools=req.tools;extra.tool_choice=req.choice||NT.choice||'auto';if(NT.parallel===false)extra.parallel_tool_calls=false;}
  const acc=await streamComplete({model:req.model,messages:req.messages,maxTokens:req.maxTokens,extra,noCache:true,shortOk:true,onWait:req.onWait},onUpdate,req.signal,'assistant');
  const native=acc.nativeCalls||[];
  const calls=native.map((c,i)=>({id:c.id||('call_'+i),type:'function',function:{name:c.name,arguments:typeof c.args==='string'?(c.args||'{}'):JSON.stringify(c.args||{})}}));
  let content=String(acc.content||'');
  if(native.length){const t=tc41FromNative(native),k=t?content.lastIndexOf(t):-1;if(k>=0)content=content.slice(0,k).trim();}
  return{message:{role:'assistant',content,tool_calls:calls.length?calls:undefined,reasoning:(typeof thoughtOf==='function'?thoughtOf(acc):'')||''},
    finish:acc.finishReason||'',usage:acc.usage||null,acc};
}
/* stored settings from before pass 60 carry the old 45 s stall default; it is cleared once (a value someone typed is kept) */
function lc60Migrate(){
  if(LOCALCFG.m60)return;
  if(+LOCALCFG.stallSeconds===45)LOCALCFG.stallSeconds=0;
  LOCALCFG.m60=1;saveLocalCfg();
}
function lc60Boot(){
  lc60Migrate();
  document.addEventListener('input',e=>{const t=e.target;if(!t||t.id!=='asst-input')return;
    try{const m=asstCfg().model;if(lc60Local(m))lc60Keep(m,'type');}catch(_){}},{passive:true});
}
