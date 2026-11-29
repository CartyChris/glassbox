/* ═══════════════════ PASS 48 — what the owner's screenshots showed ═══════════════════
   · The gauntlet went RED on a real profile: spend shares were cost ÷ total cost, and with Auto · free every call costs
     $0, so every share was 0 and "shares add up to 1" failed. With no cost at all, a feature's share is its share of calls.
   · "truncates silently" on ollama/minicpm5-heretic was wrong twice over. The model thinks before it answers and the
     probe allowed 24 tokens, so it was cut off mid-thought (finish_reason "length", empty answer) at 1k and 2k tokens —
     measured on the owner's Ollama 0.40.17, where the same prompts with room to answer kept the passphrase at 1k–16k. And
     current Ollama does not cut silently at all: past its window it answers HTTP 400 "request (N tokens) exceeds the
     available context size (M tokens)". The probe now gives room, reads the reasoning too, calls a refusal a refusal and
     a still-thinking model inconclusive. Results from the old probe are marked to be measured again.
   · Real silent truncation (older Ollama, or a server started with a small default) is fixed in one click: Ollama's
     /api/create makes a variant with a bigger num_ctx in about a second without copying the weights — the OpenAI-
     compatible endpoint GlassBox talks to ignores num_ctx, so the window has to live in the model or the server. */
const CTX48_V=48;
/* PURE. The row for one measured model. */
function ctx48Verdict(c){
  const x=c||{};
  if(!x.v||x.v<CTX48_V)return x.firstBad?{kind:'stale',text:'measured with the old probe — measure again'}:{kind:'clean',text:'clean'};
  if(x.inconclusive)return{kind:'inconclusive',text:'still thinking at '+x.inconclusive+' — inconclusive'};
  if(x.refused)return{kind:'refuses',text:'refuses over '+(x.refused.limit||x.refused.at)+' with an error — nothing cut'};
  if(x.firstBad)return{kind:'bad',text:'truncates silently'};
  return{kind:'clean',text:'clean'};
}
function ctx48Row(m,c){
  const v=ctx48Verdict(c),ol=/^ollama\//.test(m);
  return `<div class="ds-arow${v.kind==='bad'?' fail':''}"><div style="flex:1"><b>${esc(m)}</b></div>
    <span class="mono" style="font-size:11px">${c.measured!=null?'held '+c.measured+' tok':''}${c.firstBad&&v.kind==='bad'?' · lost at '+c.firstBad:''}${c.declared?' · card says '+c.declared:''}</span>
    <span class="chip-sm${v.kind==='bad'?' bad':''}">${esc(v.text)}</span>
    ${v.kind==='stale'||v.kind==='inconclusive'?`<button class="btn ghost small" data-ctx48m="${esc(m)}">Measure again</button>`:''}
    ${v.kind==='bad'&&ol?`<button class="btn small" data-ctx48w="${esc(m)}">Give it a bigger window</button>`:''}</div>
    ${v.kind==='bad'?`<details class="dd" style="margin:4px 0 8px"><summary>How to fix this yourself</summary>${ctx48Manual(m)}</details>`:''}`;
}
/* PURE. The manual fix, in steps. */
function ctx48Manual(m){
  const n=String(m||'').replace(/^ollama\//,'')||'your-model';
  return `<p class="help">Ollama's OpenAI-compatible endpoint — the one GlassBox and most apps use — ignores a requested window; the
    server decides, and older versions drop the start of a long prompt without saying so. Any one of these fixes it:</p>
    <ol class="help"><li><b>Update Ollama.</b> Current versions size the window to your memory and refuse an over-long prompt with an error instead of cutting it.</li>
    <li><b>Start it with a bigger default</b>: <span class="mono">OLLAMA_CONTEXT_LENGTH=32768 ollama serve</span> (or the Context length setting in the Ollama app), then restart it.</li>
    <li><b>Make a variant with the window built in</b> — what the button does, through Ollama's API:
      <pre class="mono" style="white-space:pre-wrap">printf 'FROM ${esc(n)}\\nPARAMETER num_ctx 32768\\n' > Modelfile
ollama create ${esc(n.replace(/:.*$/,''))}:ctx32k -f Modelfile</pre>
      then pick <span class="mono">ollama/${esc(n.replace(/:.*$/,''))}:ctx32k</span>.</li></ol>
    <p class="help">A bigger window uses more memory while the model is loaded. Measure again afterwards: the probe here is the only thing that proves it.</p>`;
}
/* PURE. The variant's name and window: the card's maximum, capped at 32k, never below 8k. */
function ctx48Plan(model,declared){
  const n=String(model||'').replace(/^ollama\//,''),base=n.replace(/:.*$/,'');
  const ctx=Math.max(8192,Math.min(32768,+declared||32768));
  return{from:n,name:base+':ctx'+Math.round(ctx/1024)+'k',ctx};
}
async function ctx48Widen(model){
  const declared=await ollamaDeclaredCtx(String(model).replace(/^ollama\//,''));
  const p=ctx48Plan(model,declared);
  const r=await fetch(((typeof settings!=='undefined'&&settings.ollama)||localBase('ollama'))+'/api/create',{method:'POST',signal:deadline(60000),headers:{'Content-Type':'application/json'},
    body:JSON.stringify({model:p.name,from:p.from,parameters:{num_ctx:p.ctx},stream:false})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok||j.error)throw new Error(j.error||('Ollama answered HTTP '+r.status));
  try{if(typeof catalogRefresh==='function')catalogRefresh();}catch(_){}
  return Object.assign({ok:true,id:'ollama/'+p.name},p);
}
document.addEventListener('click',async e=>{
  const w=e.target&&e.target.closest&&e.target.closest('[data-ctx48w]'),m=e.target&&e.target.closest&&e.target.closest('[data-ctx48m]');
  if(w){w.disabled=true;try{const r=await ctx48Widen(w.dataset.ctx48w);toast('Made '+r.id+' with a '+r.ctx+'-token window — pick it in any model list, then measure it',9000);}
    catch(x){toast('✗ '+(x&&x.message||x)+' — the steps under "How to fix this yourself" do the same by hand',9000);}w.disabled=false;}
  if(m){m.disabled=true;try{const out=$('#lc-out');const r=await measureContext(m.dataset.ctx48m,n=>{if(out)out.textContent='testing '+n+' tokens…';});if(out)out.textContent=r.note||r.error||'';}catch(_){}
    m.disabled=false;try{renderLocal();}catch(_){}}
});
