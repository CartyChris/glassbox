/* ═══════════════════ PASS 48 — one context window for local models ═══════════════════
   Ollama runs a model with the num_ctx its Modelfile sets, or with its own default (4k on a machine with less
   than 24 GB of VRAM, per Ollama's docs), and its OpenAI endpoint ignores num_ctx in every form (measured). So a
   setting in GlassBox only means something if GlassBox makes it real: when a model's own window is smaller than
   the one asked for, a variant `name:ctxNk` is made through /api/create (parameters only; no copy of the
   weights, about a second) and used in its place. Compaction and the check before sending use the same number.
   Results of the probe before pass 48 (24 tokens of room, so a model that was still thinking was "lost") never
   shrink a window. */
const CTX48_SIZES=[8192,16384,32768,65536,131072];
const CTX48_ENS=new Map();                    // "model@want" -> {use,ctx}; per session (a deleted variant is noticed next time)
/* the address chat uses (routeFor: settings.ollama), so the window is made where the messages go */
const ctx48Base=()=>(typeof settings!=='undefined'&&settings.ollama)||localBase('ollama');
const ctx48Want=()=>Math.max(4096,+(typeof LOCALCFG!=='undefined'&&LOCALCFG.ctxWindow)||32768);
/* PURE. A LOCAL_CTX record without what the old probe measured. */
function ctx48Known(rec){
  const k=Object.assign({},rec||{});
  if(!(k.v>=48)){delete k.measured;delete k.firstBad;delete k.refused;delete k.inconclusive;delete k.limit;}
  return k;
}
/* PURE. The num_ctx an Ollama model runs with, from /api/show's parameters text (0 = not set: Ollama's default). */
function ctx48NumCtx(show){const m=String((show||{}).parameters||'').match(/(^|\n)\s*num_ctx\s+(\d+)/);return m?+m[2]:0;}
/* PURE. Keep the model, or make a variant with the wanted window (never past what the model declares). */
function ctx48Decide(model,numCtx,declared,want){
  const n=String(model||'').replace(/^ollama\//,''),have=numCtx||4096;
  const target=Math.max(4096,Math.min(+want||32768,+declared||+want||32768));
  if(have>=target)return{use:model,ctx:have,make:false};
  const name=n.replace(/:.*$/,'')+':ctx'+Math.round(target/1024)+'k';
  return{use:'ollama/'+name,from:n,name,ctx:target,make:true};
}
async function ctx48Ensure(model){
  if(typeof runtimeOf!=='function'||runtimeOf(model)!=='ollama'||LOCALCFG.ctxAuto===false)return{use:model,ctx:0};
  const want=ctx48Want(),key=model+'@'+want;
  if(CTX48_ENS.has(key))return CTX48_ENS.get(key);
  const name=String(model).replace(/^ollama\//,'');
  const r=await fetch(ctx48Base()+'/api/show',{method:'POST',signal:deadline(DL_LOCAL),headers:{'Content-Type':'application/json'},body:JSON.stringify({model:name})});
  if(!r.ok)throw new Error('Ollama /api/show answered HTTP '+r.status);
  const j=await r.json(),mi=j.model_info||{},dk=Object.keys(mi).find(k=>/\.context_length$/.test(k));
  const d=ctx48Decide(model,ctx48NumCtx(j),dk?+mi[dk]:0,want);
  if(d.make){
    const c=await fetch(ctx48Base()+'/api/create',{method:'POST',signal:deadline(60000),headers:{'Content-Type':'application/json'},
      body:JSON.stringify({model:d.name,from:d.from,parameters:{num_ctx:d.ctx},stream:false})});
    const cj=await c.json().catch(()=>({}));
    if(!c.ok||cj.error)throw new Error('could not make '+d.name+': '+(cj.error||'HTTP '+c.status));
    try{toast(model+' runs with a '+Math.round((ctx48NumCtx(j)||4096)/1024)+'k window, so GlassBox made '+d.use+' ('+Math.round(d.ctx/1024)+'k, no copy of the weights) and is using it. Change the size in Local.',9000);}catch(_){}
    try{if(typeof catalogRefresh==='function')catalogRefresh();}catch(_){}
    if(typeof logEvent==='function')logEvent('local',{what:'ctx48 variant',from:model,to:d.use,ctx:d.ctx});
  }
  const out={use:d.use,ctx:d.ctx};
  CTX48_ENS.set(key,out);
  return out;
}
function ctx48SetRender(){
  const host=$('#ctx48set');if(!host)return;
  const w=ctx48Want(),k=n=>Math.round(n/1024)+'k';
  host.innerHTML=`<div class="card"><h3>Context window for local models</h3>
    <div class="row" style="gap:10px;align-items:center;flex-wrap:wrap">
      <label class="field" style="margin:0">Window <select id="ctx48-win">${CTX48_SIZES.map(n=>`<option value="${n}"${n===w?' selected':''}>${k(n)} tokens</option>`).join('')}</select></label>
      <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="ctx48-auto"${LOCALCFG.ctxAuto===false?'':' checked'}> Make it real for Ollama models</label>
    </div>
    <p class="help">Ollama runs a model with the window its Modelfile sets, or with Ollama's default (4k on most computers), and ignores
      any size sent with a chat. With the box ticked, a model whose window is smaller gets a variant (<span class="mono">name:ctx${k(w)}</span>,
      made through Ollama, no copy of the weights) that GlassBox uses instead. Never larger than the model supports. A bigger window
      uses more memory: roughly 1–2 GB more per 32k on a small model. Long conversations are still compacted to fit.</p></div>`;
}
document.addEventListener('change',e=>{
  const t=e.target;if(!t||!t.id)return;
  if(t.id==='ctx48-win'){LOCALCFG.ctxWindow=+t.value;saveLocalCfg();CTX48_ENS.clear();ctx48SetRender();try{toast('Local models: '+Math.round(+t.value/1024)+'k window from the next message',5000);}catch(_){}}
  if(t.id==='ctx48-auto'){LOCALCFG.ctxAuto=!!t.checked;saveLocalCfg();CTX48_ENS.clear();}
});

/* ═══════════════════ PASS 48 — tool calls written as XML ═══════════════════
   The owner's minicpm5 wrote <function name="read_web_page"><param name="url">…</param></function> and nothing
   ran: tc41Parse read JSON inside tags only. Models trained on other harnesses write these too:
   <invoke name="x"><parameter name="k">v</parameter></invoke>, Qwen-coder's <function=x><parameter=k>v</parameter>,
   and <function=x>{json}</function>, often inside <tool_call>. Values are strings; the tool's schema says
   which ones are numbers, booleans or JSON. */
function tc48Params(inner,schema,hint){
  const s=String(inner||''),props=(schema&&schema.properties)||{},out={};
  const val=(k,v)=>{v=String(v).trim().replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/,'$1');
    const ty=(props[k]||{}).type;
    if((ty==='integer'||ty==='number')&&/^-?\d+(\.\d+)?$/.test(v))return +v;
    if(ty==='boolean'&&/^(true|false)$/i.test(v))return /^true$/i.test(v);
    if((ty==='object'||ty==='array')||/^[\[{]/.test(v)){const j=tc41Json(v);if(j!=null&&typeof j==='object')return j;}
    return v;};
  let m,any=false;
  const named=/<(param|parameter|arg|argument)\s+name\s*=\s*["']?([\w.-]+)["']?\s*>([\s\S]*?)<\/\1>/gi;
  while((m=named.exec(s))){out[m[2]]=val(m[2],m[3]);any=true;}
  const eq=/<parameter=([\w.-]+)>([\s\S]*?)(?:<\/parameter>|(?=<parameter=)|$)/gi;
  while((m=eq.exec(s))){out[m[1]]=val(m[1],m[2]);any=true;}
  if(!any){
    const i=s.indexOf('{');
    if(i>=0){const j=tc41Json(tc41Obj(s,i)||s.slice(i));if(j&&typeof j==='object'){const a=j.arguments||j.args||j.parameters||j;return typeof a==='string'?(tc41Json(a)||{}):a;}}
    Object.keys(props).forEach(k=>{const r=new RegExp('<'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'>([\\s\\S]*?)</'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'>','i').exec(s);if(r)out[k]=val(k,r[1]);});
  }
  /* a small model's mangled call (<function name="web_search(query">ollama docs</query>")</param>): the text left over
     goes to the argument the name hinted at, or to the tool's only required one */
  if(!Object.keys(out).length){
    const req=(schema&&schema.required)||[],keys=Object.keys(props);
    const k=hint&&props[hint]?hint:(req.length===1?req[0]:(keys.length===1?keys[0]:null));
    let t=s.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
    const cnt=c=>t.split(c).length-1;
    for(let i=0;i<9;i++){const t0=t;t=t.replace(/^["'\s]+|["'\s]+$/g,'');
      if(t.endsWith(')')&&cnt(')')>cnt('('))t=t.slice(0,-1);if(t.startsWith('(')&&cnt('(')>cnt(')'))t=t.slice(1);if(t===t0)break;}
    if(k&&t)out[k]=val(k,t);
  }
  return out;
}
/* PURE. Every XML-shaped call in a text, as {tool,args}. */
function tc48Xml(s,spec){
  const out=[];let m;
  const attr=/<(function|invoke|tool_use)\s+name\s*=\s*["']?([^"'>\s]+)["']?\s*>([\s\S]*?)(?:<\/\1>|$)/gi;
  while((m=attr.exec(s))){const nm=(m[2].match(/^[\w.\-:\/]+/)||[''])[0];if(!nm)continue;
    const hint=(m[2].slice(nm.length).match(/^\(\s*([A-Za-z_]\w*)/)||[])[1];
    out.push({tool:nm,args:tc48Params(m[3],(spec(nm)||{}).schema,hint)});}
  const eq=/<function=([\w.\-:\/]+)>([\s\S]*?)(?:<\/function>|$)/gi;
  while((m=eq.exec(s)))out.push({tool:m[1],args:tc48Params(m[2],(spec(m[1])||{}).schema)});
  return out;
}
