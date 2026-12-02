/* ═══════════════════ PASS 51 — every provider's request shape, output settings beside every model, reasoning you can see ═══
   1. Request shape. OpenAI's own API refuses `max_tokens` from its reasoning-era models ("Use 'max_completion_tokens'
      instead") and accepts `max_completion_tokens` from all of them, so that is the name used there; its reasoning models
      refuse a non-default temperature. Effort now reaches direct providers (`reasoning_effort`) instead of OpenRouter
      only. And for everything else: when a provider answers 400 naming a parameter — renamed, unsupported, or a value it
      does not take — the request is fixed and sent again, and the fix is remembered for that model, so the next call is
      right the first time. A 429 with a short Retry-After waits and tries again.
   2. Reasoning you can see. OpenAI's Chat Completions never return reasoning, so a call that asks for reasoning from
      OpenAI directly goes to its Responses API, which streams reasoning summaries and returns the encrypted reasoning
      item. OpenAI does not release raw chain-of-thought for its models at all; the Reason Lab now says so instead of "—".
   3. Output settings beside every model: most output tokens, reasoning effort, fast mode, temperature and the per-request
      cost warning, for one section or for all of them. They sit in every model menu (effort and fast mode), behind the ⚙
      beside each section's model picker, and in the Assistant's composer bar. */
const EFFORT51=['none','minimal','low','medium','high','xhigh'];
/* PURE. GlassBox's effort words → the ones providers take ("max" is the top of the scale; "off" is none). */
function effort51(e){const x=String(e||'').toLowerCase();if(!x||x==='auto')return null;if(x==='max')return 'xhigh';if(x==='off')return 'none';return EFFORT51.includes(x)?x:null;}
function isOpenAIDirect51(route){return !!route&&(route.provider==='openai'||/\/\/api\.openai\.com\//.test(String(route.url||'')));}
/* PURE. OpenAI model ids that reason (and so refuse temperature/top_p other than the default). */
function oaReasoning51(m){return /^(o\d|gpt-5|gpt-6|gpt-7|gpt-8|codex)/i.test(String(m||'').replace(/^openai\//,''));}
let Q51=store.get('quirks51',{});
const saveQ51=()=>{const k=Object.keys(Q51);if(k.length>200)k.slice(0,k.length-200).forEach(x=>delete Q51[x]);store.set('quirks51',Q51);};
const q51Key=route=>(route.provider||(route.local?'local':'openrouter'))+'|'+route.model;
const path51={get:(o,p)=>p.split('.').reduce((a,k)=>a==null?a:a[k],o),
  del(o,p){const ks=p.split('.'),last=ks.pop(),t=ks.reduce((a,k)=>a==null?a:a[k],o);if(t&&typeof t==='object'&&last in t){delete t[last];return true;}return false;},
  set(o,p,v){const ks=p.split('.'),last=ks.pop();let t=o;ks.forEach(k=>{if(!t[k]||typeof t[k]!=='object')t[k]={};t=t[k];});t[last]=v;}};
/* PURE (on its arguments). The request body for a route: the token-limit name, defaults reasoning models refuse, effort,
   fast mode, then whatever this model taught us before. Returns the same body, changed. */
function shape51(body,route,o,quirk){
  const od=isOpenAIDirect51(route);o=o||{};
  if(od&&body.max_tokens!=null){body.max_completion_tokens=body.max_tokens;delete body.max_tokens;}
  if(od&&oaReasoning51(route.model)){delete body.temperature;delete body.top_p;}
  const e=effort51(o.effort);
  if(e&&(route.provider||route.local))body.reasoning_effort=e;
  if(o.fast){if(od)body.service_tier='priority';else if(!route.provider&&!route.local)body.provider=Object.assign({},body.provider,{sort:'throughput'});}
  const q=quirk||{};
  Object.entries(q.rename||{}).forEach(([a,b])=>{const v=path51.get(body,a);if(v!==undefined){path51.del(body,a);path51.set(body,b,v);}});
  (q.drop||[]).forEach(p=>path51.del(body,p));
  Object.entries(q.values||{}).forEach(([p,allowed])=>{const v=path51.get(body,p);if(v!==undefined&&allowed.length&&!allowed.includes(v))path51.set(body,p,nearest51(v,allowed));});
  return body;
}
/* PURE. The allowed value nearest to the one asked for, on the effort scale when it is an effort. */
function nearest51(v,allowed){
  const i=EFFORT51.indexOf(v);if(i<0)return allowed[allowed.length-1];
  let best=allowed[0],d=1e9;allowed.forEach(a=>{const j=EFFORT51.indexOf(a);const dd=j<0?99:Math.abs(j-i)+(j>i?0.1:0);if(dd<d){d=dd;best=a;}});return best;
}
/* PURE. A body fixed from a provider's error text, or null when the text names nothing we can act on (or nothing we sent).
   Returns {body, learn, note}. Only the parameter the error names is touched. */
function repair51(body,text){
  const t=String(text||'');let msg=t;try{const j=JSON.parse(t);msg=(j.error&&(j.error.message||j.error.msg))||j.message||j.detail||t;if(typeof msg!=='string')msg=JSON.stringify(msg);}catch(_){}
  /* the request's own substance is never "fixed" away */
  const b=JSON.parse(JSON.stringify(body||{})),has=p=>!/^(model|messages|input|stream|instructions)$/.test(p)&&path51.get(b,p)!==undefined;let m;
  if((m=msg.match(/Unsupported parameter:\s*'([\w.]+)'[^]*?Use\s*'([\w.]+)'\s*instead/i))&&has(m[1])){
    const v=path51.get(b,m[1]);path51.del(b,m[1]);path51.set(b,m[2],v);return{body:b,learn:{rename:{[m[1]]:m[2]}},note:m[1]+' → '+m[2]};}
  if(/reasoning summar/i.test(msg)&&/verif/i.test(msg)&&has('reasoning.summary')){path51.del(b,'reasoning.summary');return{body:b,learn:{drop:['reasoning.summary']},note:'summary-unverified'};}
  if(/encrypted content/i.test(msg)&&has('include')){delete b.include;return{body:b,learn:{drop:['include']},note:'include'};}
  if((m=msg.match(/Unsupported value:\s*'([\w.]+)'[^]*?Supported values are:?\s*([^]+)$/i))&&has(m[1])){
    const allowed=[...m[2].matchAll(/'([^']+)'/g)].map(x=>x[1]);
    if(allowed.length){const v=nearest51(path51.get(b,m[1]),allowed);path51.set(b,m[1],v);return{body:b,learn:{values:{[m[1]]:allowed}},note:m[1]+' → '+v};}}
  if((m=msg.match(/Unsupported value:\s*'([\w.]+)'[^]*?Only the default/i))&&has(m[1])){path51.del(b,m[1]);return{body:b,learn:{drop:[m[1]]},note:'no '+m[1]};}
  const named=[/Unsupported parameter:\s*'([\w.]+)'/i,/Unrecognized request arguments? supplied:\s*'?([\w.]+)/i,/Unknown (?:parameter|field|name)[:\s]*'?"?([\w.]+)/i,
    /'([\w.]+)' is not (?:supported|permitted|allowed|recognized)/i,/property '([\w.]+)' is (?:unsupported|not allowed)/i,/"([\w.]+)"[^"]{0,40}(?:extra (?:inputs|fields?) (?:are )?not permitted|not supported)/i,
    /(?:extra|additional) (?:inputs|fields|properties|arguments)[^']{0,60}'([\w.]+)'/i];
  for(const rx of named){if((m=msg.match(rx))&&has(m[1])){path51.del(b,m[1]);return{body:b,learn:{drop:[m[1]]},note:'no '+m[1]};}}
  /* A refusal that does not name its parameter, but where only one of ours can be the cause. */
  for(const p of ['service_tier','reasoning_effort','reasoning','provider','extra_body']){
    if(has(p)&&new RegExp(p.replace('_','[_ ]'),'i').test(msg)){path51.del(b,p);return{body:b,learn:{drop:[p]},note:'no '+p};}}
  return null;
}
function learn51(route,learn){
  if(!learn)return;const k=q51Key(route),q=Q51[k]||(Q51[k]={});
  if(learn.rename)q.rename=Object.assign({},q.rename,learn.rename);
  if(learn.drop)q.drop=[...new Set((q.drop||[]).concat(learn.drop))];
  if(learn.values)q.values=Object.assign({},q.values,learn.values);
  if(learn.noResponses)q.noResponses=true;
  saveQ51();
}
/* One request with the fixes above: repaired and re-sent on a 400 that names a parameter, waited and re-sent on a short
   429. mk(body) → [url, init]. Returns {res, body, text}. */
async function post51(route,body,mk,signal,acc,onStatus){
  let res=null,text='';
  for(let tries=0;tries<6;tries++){
    const [u,init]=mk(body);res=await fetch(u,Object.assign({},init,{signal:init.signal||signal}));
    if(res.ok)return{res,body,text:''};
    text='';try{text=await res.text();}catch(_){}
    if(onStatus){const alt=onStatus(res.status,text);if(alt){body=alt;continue;}}
    if(res.status===400||res.status===422){const fx=repair51(body,text);
      if(fx){body=fx.body;learn51(route,fx.learn);if(acc)(acc.repairs=acc.repairs||[]).push(fx.note);continue;}}
    if(res.status===429&&tries<2&&!(signal&&signal.aborted)){
      const ra=+res.headers.get('retry-after');const wait=Math.min(20,Math.max(1,Number.isFinite(ra)&&ra>0?ra:(tries+1)*3));
      if(ra>20)break;
      await new Promise(r=>setTimeout(r,wait*1000));continue;}
    break;
  }
  return{res,body,text};
}

/* ── 2. OpenAI's Responses API ── */
/* PURE. A Chat Completions body as a Responses body (text and images; tool turns are never sent this way). */
function toResp51(b){
  const ins=[],input=[];
  (b.messages||[]).forEach(m=>{const role=m.role,c=m.content;
    if(role==='system'||role==='developer'){ins.push(typeof c==='string'?c:(c||[]).map(p=>p&&p.text||'').join('\n'));return;}
    if(role!=='user'&&role!=='assistant')return;
    if(typeof c==='string'||c==null){input.push({role,content:String(c||'')});return;}
    input.push({role,content:c.map(p=>!p?null:p.type==='text'?{type:role==='assistant'?'output_text':'input_text',text:p.text||''}
      :p.type==='image_url'?{type:'input_image',image_url:(p.image_url&&p.image_url.url)||p.image_url}:null).filter(Boolean)});});
  const r={model:b.model,input,stream:true,store:false,include:['reasoning.encrypted_content'],reasoning:{summary:'auto'}};
  if(ins.length)r.instructions=ins.join('\n\n');
  if(b.reasoning_effort)r.reasoning.effort=b.reasoning_effort;
  const mt=b.max_completion_tokens!=null?b.max_completion_tokens:b.max_tokens;if(mt!=null)r.max_output_tokens=mt;
  ['service_tier','temperature','top_p'].forEach(k=>{if(b[k]!=null)r[k]=b[k];});
  return r;
}
/* One Responses stream event into the accumulator the rest of the app reads. true = text or reasoning arrived. */
function resp51Event(acc,j){
  const t=j.type,F='openai-responses-v1';
  if(t==='response.output_text.delta'){applyDelta(acc,{content:j.delta||''});return true;}
  if(t==='response.reasoning_summary_text.delta'){applyDelta(acc,{reasoning_details:[{type:'reasoning.summary',index:j.summary_index||0,summary:j.delta||'',format:F}]});return true;}
  if(t==='response.reasoning_text.delta'){applyDelta(acc,{reasoning_details:[{type:'reasoning.text',index:j.content_index||0,text:j.delta||'',format:F}]});return true;}
  if(t==='response.output_item.done'&&j.item&&j.item.type==='reasoning'){const it=j.item;
    if(!acc.summary&&Array.isArray(it.summary)&&it.summary.length)
      applyDelta(acc,{reasoning_details:it.summary.map((x,i)=>({type:'reasoning.summary',index:i,summary:x&&x.text||'',format:F}))});
    if(it.encrypted_content)applyDelta(acc,{reasoning_details:[{type:'reasoning.encrypted',index:acc.encrypted.length,data:it.encrypted_content,id:it.id,format:F}]});
    return true;}
  if(t==='response.completed'||t==='response.incomplete'){const r=j.response||{},u=r.usage;
    if(u)acc.usage={prompt_tokens:u.input_tokens||0,completion_tokens:u.output_tokens||0,total_tokens:u.total_tokens||((u.input_tokens||0)+(u.output_tokens||0)),
      prompt_tokens_details:{cached_tokens:(u.input_tokens_details||{}).cached_tokens||0},
      completion_tokens_details:{reasoning_tokens:(u.output_tokens_details||{}).reasoning_tokens||0}};
    acc.finishReason=t==='response.incomplete'&&r.incomplete_details&&r.incomplete_details.reason==='max_output_tokens'?'length':'stop';
    if(r.model)acc.model=r.model;acc.api='responses';return false;}
  if(t==='response.failed')throw new Error(((j.response||{}).error||{}).message||'the response failed');
  if(t==='error')throw new Error(j.message||(j.error&&j.error.message)||'stream error');
  return false;
}

/* ── 3. Output settings ── */
let OUT51=Object.assign({all:{},views:{}},store.get('out51',{}));
const saveOut51=()=>store.set('out51',OUT51);
const OUT51_KEYS=['maxTokens','effort','fast','temperature','guard'];
const set51=v=>v!=null&&v!==''&&v!=='auto';
function curView51(){try{return typeof currentView==='function'?currentView()||'':'';}catch(_){return '';}}
/* PURE. What applies in a section: its own setting, else the one for every section. */
function out51Merge(all,own){const o={};OUT51_KEYS.forEach(k=>{const v=own&&set51(own[k])?own[k]:(all&&set51(all[k])?all[k]:null);if(v!=null)o[k]=v;});return o;}
function out51For(view){return out51Merge(OUT51.all,(OUT51.views||{})[view||curView51()]);}
function out51Set(scope,k,v){
  const t=scope==='all'?OUT51.all:((OUT51.views||(OUT51.views={}))[scope]||(OUT51.views[scope]={}));
  if(!set51(v))delete t[k];else t[k]=v;
  if(scope!=='all'&&!Object.keys(t).length)delete OUT51.views[scope];
  saveOut51();out51Paint();
}
/* What a model's provider does with these settings, for the words beside them. */
function out51Caps(model){
  let r={};try{r=routeFor(model)||{};}catch(_){}
  const m=String(model||'');
  if(m==='browser/gemini-nano'||/^gguf\//.test(m))return{effort:'',fast:'',raw:'on-device models have no reasoning channel'};
  if(r.local)return{effort:'sent to the local server (models that think take it)',fast:''};
  if(isOpenAIDirect51(r))return{effort:oaReasoning51(r.model)?'OpenAI reasoning effort':'this OpenAI model does not reason — left out',fast:'OpenAI priority processing (faster, costs more per token)'};
  if(r.provider==='groq'||r.provider==='cerebras')return{effort:'reasoning models (gpt-oss, Qwen) take it',fast:'already one of the fastest providers'};
  if(r.provider==='gemini')return{effort:'Gemini thinking level',fast:''};
  if(r.provider)return{effort:'sent as reasoning_effort; left out automatically if this provider refuses it',fast:''};
  return{effort:canReason(model)?'OpenRouter reasoning effort':'this model does not reason — left out',fast:'OpenRouter sends it to the fastest provider for this model'};
}
const out51Name=scope=>scope==='all'?'every section':(((typeof REGISTRY!=='undefined'&&REGISTRY.tabs||[]).find(t=>t.id===scope)||{}).text||scope);
function out51ScopeOf(el){const v=el&&el.closest&&el.closest('section.view');return v?v.id.replace(/^view-/,''):'all';}
function out51Close(){const p=document.querySelector('.out51-pop');if(p)p.remove();document.removeEventListener('click',out51Outside,true);}
function out51Outside(e){const p=document.querySelector('.out51-pop');if(p&&!p.contains(e.target)&&!e.target.closest('[data-out51]'))out51Close();}
function out51Open(anchor,scope,model){
  out51Close();
  const own=scope==='all'?OUT51.all:((OUT51.views||{})[scope]||{}),caps=out51Caps(model);
  const p=document.createElement('div');p.className='out51-pop';p.setAttribute('role','dialog');p.setAttribute('aria-label','Output settings');
  const v=k=>own[k]!=null?esc(String(own[k])):'';
  p.innerHTML=`<div class="out51-head"><b>Output settings</b><span class="muted nano">${esc(out51Name(scope))}</span><span style="flex:1"></span><button type="button" class="btn ghost small" data-out51x aria-label="Close">✕</button></div>
    <label class="field">Most output tokens<input type="number" min="1" step="256" data-k="maxTokens" placeholder="auto" value="${v('maxTokens')}"></label>
    <label class="field">Reasoning effort<select data-k="effort"><option value="">auto</option>${EFFORT51.map(e=>`<option value="${e}"${own.effort===e?' selected':''}>${e}</option>`).join('')}</select></label>
    <p class="help">${esc(caps.effort||'This model takes no effort setting — it is left out.')}</p>
    <label class="chk"><input type="checkbox" data-k="fast"${own.fast===true?' checked':''}> Fast mode</label>
    <p class="help">${esc(caps.fast||'No fast mode for this model\'s provider; the setting is left out.')}</p>
    <label class="field">Temperature<input type="number" min="0" max="2" step="0.05" data-k="temperature" placeholder="auto" value="${v('temperature')}"></label>
    <label class="field">Warn when one request may cost more than $<input type="number" min="0" step="0.05" data-k="guard" placeholder="${esc(String(+settings.guard||0))}" value="${v('guard')}"></label>
    <p class="help">${scope==='all'?'For every section, unless a section sets its own.':'Blank = what every section uses. 0 = never warn.'} Model: <span class="mono">${esc(model||'—')}</span></p>
    <div class="row" style="gap:6px"><button type="button" class="btn ghost small" data-out51reset>Reset ${scope==='all'?'every section':'this section'}</button></div>`;
  document.body.appendChild(p);
  const r=anchor.getBoundingClientRect(),w=Math.min(320,innerWidth-16);
  p.style.cssText=`position:fixed;z-index:9000;width:${w}px;left:${Math.max(8,Math.min(r.left,innerWidth-w-8))}px;top:8px`;   /* width first, so the height read below is the real one */
  p.style.top=Math.max(8,Math.min(r.bottom+6,innerHeight-Math.min(p.offsetHeight,innerHeight-16)-8))+'px';
  p.addEventListener('change',e=>{const el=e.target.closest('[data-k]');if(!el)return;const k=el.dataset.k;
    const val=el.type==='checkbox'?(el.checked?true:(scope!=='all'&&OUT51.all.fast?false:null)):el.type==='number'?(el.value===''?null:+el.value):el.value;
    out51Set(scope,k,val);});
  p.addEventListener('click',e=>{if(e.target.closest('[data-out51x]'))return out51Close();
    if(e.target.closest('[data-out51reset]')){if(scope==='all')OUT51.all={};else if(OUT51.views)delete OUT51.views[scope];saveOut51();out51Paint();out51Close();toast('Output settings reset',1600);}});
  setTimeout(()=>document.addEventListener('click',out51Outside,true),0);
  const first=p.querySelector('input,select');if(first)try{first.focus({preventScroll:true});}catch(_){}
  return p;
}
/* The ⚙ beside each picker shows a dot when its section has settings of its own. */
function out51Paint(){
  document.querySelectorAll('.out51-btn').forEach(b=>{const s=out51ScopeOf(b);b.classList.toggle('on',s==='all'?Object.keys(OUT51.all).length>0:!!(OUT51.views&&OUT51.views[s]));});
  try{if(typeof status40Render==='function')status40Render();}catch(_){}
}
/* The row inside every model menu: effort and fast mode for the section the menu belongs to. */
function out51MenuRow(anchor,model){
  const scope=out51ScopeOf(anchor),own=scope==='all'?OUT51.all:((OUT51.views||{})[scope]||{}),eff=out51For(scope==='all'?'-':scope),caps=out51Caps(model);
  const row=document.createElement('div');row.className='mp-out51';
  row.innerHTML=`<span class="mini muted">Effort</span><select class="mp-eff" aria-label="Reasoning effort${scope==='all'?'':' in this section'}" title="${esc(caps.effort||'not used by this model')}"><option value="">auto${eff.effort&&!own.effort?' ('+esc(eff.effort)+')':''}</option>${EFFORT51.map(e=>`<option value="${e}"${own.effort===e?' selected':''}>${e}</option>`).join('')}</select>
    <label class="chip" title="${esc(caps.fast||'no fast mode for this provider')}"><input type="checkbox" class="mp-fast"${eff.fast===true?' checked':''} style="margin:0"> Fast</label>
    <button type="button" class="chip mp-more51" data-out51>⚙ More</button>`;
  row.addEventListener('click',e=>{e.stopPropagation();if(e.target.closest('.mp-more51'))out51Open(e.target.closest('.mp-more51'),scope,model);});
  row.querySelector('.mp-eff').onchange=e=>out51Set(scope,'effort',e.target.value||null);
  row.querySelector('.mp-fast').onchange=e=>out51Set(scope,'fast',e.target.checked?true:(scope!=='all'&&OUT51.all.fast?false:null));
  return row;
}
document.addEventListener('click',e=>{const b=e.target.closest('.out51-btn');if(!b)return;e.preventDefault();e.stopPropagation();
  const mp=b.closest('.mp');let model='';try{model=(mp&&mp._pick51&&mp._pick51())||primaryModel();}catch(_){}
  if(document.querySelector('.out51-pop'))return out51Close();out51Open(b,out51ScopeOf(b),model);},true);
/* The per-request cost warning: the section's own limit, else every section's, else the old setting. */
async function guardCheck(model,budget){
  const o=out51For(curView51()),cap=o.guard!=null?+o.guard:+settings.guard;if(!cap)return true;
  const est=(budget||3000)*priceOut(model)+1200*priceIn(model);
  if(est>cap)return confirm(`Estimated ~${money(est)} exceeds your $${cap} per-request warning.\nModel: ${model}\nProceed?\n\n(Change the limit: ⚙ beside the model → "Warn when one request may cost more than".)`);
  return true;
}

/* ── 4. Reason Lab: say why a pane is empty ── */
/* PURE. The words for empty reasoning panes, from the model's provider and what came back. */
function lab51Why(model,acc){
  let r={};try{r=routeFor(model)||{};}catch(_){}
  const m=String(model||''),oa=isOpenAIDirect51(r)||/^openai\//.test(m),reps=(acc&&acc.repairs)||[];
  const out={raw:'',sum:'',enc:''};
  if(m==='browser/gemini-nano'||/^gguf\//.test(m)){out.raw=out.sum=out.enc='This on-device model has no reasoning channel — only its answer.';return out;}
  if(oa){out.raw='OpenAI does not release raw chain-of-thought for its models. What it does send is the summary and the encrypted trace.';
    const q=(typeof Q51!=='undefined'&&r.model&&Q51[q51Key(r)])||{};
    out.sum=reps.includes('summary-unverified')||(q.drop||[]).includes('reasoning.summary')?'OpenAI sends reasoning summaries only to verified organisations (platform.openai.com → Settings → Organization → Verify). The encrypted trace still came back.'
      :'No summary came back — this model did not reason for this prompt, or its effort was set to none.';
    out.enc='No encrypted trace came back (this model may not reason).';return out;}
  out.raw='This model returned no reasoning text. Models that show their thinking: DeepSeek R1/V4 reasoner, Qwen, gpt-oss, Kimi, GLM, Claude (summarised) — and local models that write <think>.';
  out.sum='This provider sent no reasoning summary.';out.enc='Not returned by this model.';
  return out;
}
function lab51Explain(acc,model){
  const w=lab51Why(model,acc),fill=(sel,txt)=>{const e=$(sel);if(e&&!e.textContent.trim()){e.textContent='';const s=document.createElement('span');s.className='muted lab51-why';s.textContent=txt;e.appendChild(s);}};
  if(!thoughtOf(acc))fill('#lab-raw',w.raw);if(!acc.summary)fill('#lab-sum',w.sum);if(!(acc.encrypted&&acc.encrypted.length))fill('#lab-enc',w.enc);
}
