/* ═══════════════════ PASS 55 — Claude on your own plan (the Claude Artifact build) ═══════════════════
   Opened as a Claude Artifact, the page can ask Claude through window.claude.use('sample'). That runs on the VIEWER's own
   Claude plan (no API key; the first call asks them to allow it). Models are named by their API ids (Opus, Sonnet, Haiku,
   Fable). Effort is low, medium or high. Fast is "auto" (the platform may answer faster when that costs no more) or off.
   What the runtime does not offer is said in the app, not hidden:
     • no xhigh/max effort (they ask for high), and no forced fast mode,
     • no system prompt (instructions go first, as a standing user turn),
     • 256 KB of text a call, a few calls at once, no network for the page itself,
     • a model the plan cannot use is answered by its tier (the reply says which).
   Anywhere else these models are listed nowhere and a call says where they work. */
function cs55Models(){return[
  ['claude-opus-5-5','Claude Opus 5.5','complex'],['claude-sonnet-5-5','Claude Sonnet 5.5','default'],
  ['claude-haiku-5-5','Claude Haiku 5.5','quick'],['claude-fable-5-2','Claude Fable 5.2','complex']];}
const cs55Here=()=>typeof window!=='undefined'&&!!window.claude&&typeof window.claude.use==='function';
const cs55Id=m=>/^claudeai\//.test(String(m||''));
/* PURE. GlassBox's effort words → what the runtime takes (null: the platform's own setting). */
function cs55Effort(e){
  e=String(e||'').toLowerCase();if(!e||e==='auto')return null;
  if(e==='none'||e==='minimal'||e==='low')return'low';if(e==='medium')return'medium';return'high';
}
/* PURE. A GlassBox conversation as the runtime wants it: user/assistant turns, starting and ending on the user, the
   instructions first as a standing user turn, within the byte budget (the oldest turns go first, never the instructions). */
function cs55Turns(messages,system,maxBytes){
  const txt=m=>typeof m.content==='string'?m.content:Array.isArray(m.content)?m.content.map(x=>x&&(x.text||'')).join(''):String(m.content==null?'':m.content);
  const ms=(messages||[]).filter(m=>m&&txt(m).trim());
  const sys=[system].concat(ms.filter(m=>m.role==='system').map(txt)).filter(x=>x&&String(x).trim()).join('\n\n');
  let rest=ms.filter(m=>m.role!=='system').map(m=>({role:m.role==='assistant'?'assistant':'user',
    content:m.role==='tool'?'TOOL RESULT:\n'+txt(m):txt(m)}));
  const head=sys?[{role:'user',content:'STANDING INSTRUCTIONS — follow them for the whole conversation:\n\n'+sys}]:[];
  const enc=s=>typeof TextEncoder!=='undefined'?new TextEncoder().encode(s).length:s.length*3;
  const cap=(maxBytes||250000),size=l=>l.reduce((n,t)=>n+enc(t.content),0);
  while(rest.length>1&&size(head.concat(rest))>cap)rest.shift();
  if(size(head.concat(rest))>cap&&rest.length){const r=rest[rest.length-1];r.content=r.content.slice(-Math.floor(cap/4));}
  let out=head.concat(rest);
  if(!out.length||out[0].role!=='user')out.unshift({role:'user',content:'(The conversation so far.)'});
  if(out[out.length-1].role!=='user')out.push({role:'user',content:'Continue.'});
  return out;
}
/* PURE. The call options for a model id, effort and fast setting. */
function cs55Opts(model,effort,fast){
  const id=String(model||'').replace(/^claudeai\//,''),row=cs55Models().find(r=>r[0]===id);
  const o={cache:false};
  if(row){o.model=row[0];o.modelTier=row[2];}else o.modelTier=id==='quick'||id==='complex'?id:'default';
  const e=cs55Effort(effort);if(e)o.effort=e;
  if(fast===false)o.fast=false;
  return o;
}
/* PURE. A runtime failure in words a person can act on. */
function cs55Err(e){
  const c=e&&e.code||'';
  return({not_granted:'You (or your organization) have not allowed this artifact to use Claude. Reload and choose Allow to use it.',
    sampling_disabled:'Claude is not available to this account here.',session_expired:'Your Claude session expired. Sign in again on claude.ai.',
    rate_limited:e&&e.reason==='usage_limit'?'You have reached your Claude usage limit for now.':'Too many Claude calls at once. Wait a moment and try again.',
    prompt_too_large:'That is more than one Claude call can read here (256 KB). Shorten the conversation or attach less.',
    refused:'Claude declined this request. Rephrase it.',empty_completion:'Claude returned nothing. Simplify the request.',
    cancelled:'stopped',not_declared:'This build of the artifact does not declare Claude access.',
    upstream_error:'Claude could not be reached just now. Try again.'})[c]||('Claude call failed'+(c?' ('+c+')':'')+(e&&e.message?': '+e.message:''));
}
async function cs55Chat(a,onUpdate,signal){
  if(!cs55Here())throw new Error('Claude-on-your-plan models run only in the Claude Artifact build of GlassBox, opened on claude.ai. Pick another model here.');
  const sample=await window.claude.use('sample');
  if(!sample)throw new Error('This view cannot reach Claude (opened outside a Claude viewer, or signed out).');
  let ov={};try{ov=out51For(a._view||curView51());}catch(_){}
  const o=cs55Opts(a.model,ov.effort||(a.reasoning&&a.reasoning.effort),ov.fast);
  const acc=accInit();acc.model=a.model;const t0=performance.now();
  o.onText=({text})=>{if(!acc.ttft)acc.ttft=performance.now()-t0;acc.content=text;onUpdate&&onUpdate(acc,false);};
  if(signal)o.signal=signal;
  let r;
  try{r=await sample(cs55Turns(a.messages,a.system),o);}
  catch(e){const err=new Error(cs55Err(e));if(e&&e.text)err.partial=e.text;if(e&&e.code==='cancelled')err.name='AbortError';err.code=e&&e.code;throw err;}
  acc.content=r.text;acc.elapsed=performance.now()-t0;acc.finishReason=r.truncated?'length':'stop';acc.cost=0;
  acc.tierApplied=r.modelTierApplied||'';acc.modelApplied=r.modelApplied||'';
  if(o.model&&!r.modelApplied)acc.note=o.model+' was not available on this plan, so the '+(r.modelTierApplied||o.modelTier)+' tier answered';
  onUpdate&&onUpdate(acc,true);return acc;
}
/* Rows for the model lists, only where the runtime exists. */
function cs55Rows(){
  if(!cs55Here())return[];
  return cs55Models().map(r=>({id:'claudeai/'+r[0],name:r[1]+' · your Claude plan',_device:'claudeai',context_length:200000,
    pricing:{prompt:'0',completion:'0'},top_provider:{max_completion_tokens:null},supported_parameters:['max_tokens','reasoning']}));
}
/* First open of the Artifact build: Claude on the plan becomes the model everything starts with (once; the person can change it). */
function cs55Boot(){
  if(!cs55Here())return;
  try{dev47Models();}catch(_){}
  if(!store.get('cs55init',false)){
    const cur=primaryModel();let runnable=false;try{runnable=!!cur&&modelRunnable(cur);}catch(_){}
    if(!runnable||window.__GB_ARTIFACT)setPrimaryModel('claudeai/claude-sonnet-5-5');
    store.set('cs55init',true);
  }
}
