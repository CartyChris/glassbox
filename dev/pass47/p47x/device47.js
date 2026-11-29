/* ═══════════════════ PASS 47 — models that run on this device ═══════════════════
   Two kinds, both rows in every model list and both free:
     · Gemini Nano, Chrome's built-in model (the Prompt API, `LanguageModel`). Google ships it in desktop Chrome 148+
       on Windows, macOS, Linux and Chromebook Plus. It is NOT in Chrome for Android or iOS yet (Google's own docs,
       Oct 2026), and Safari/Firefox do not have it; the Local page says which case you are in rather than pretend.
     · Your own .gguf file, run by llama.cpp compiled to WebAssembly (wllama, MIT) with WebGPU where the browser has it
       (Chrome, Edge, Safari 26+ through wllama's compat build) and the CPU otherwise. The file stays in this browser's
       private storage (OPFS), so it is there after a reload; nothing is uploaded. Models over 4 GB load where the
       browser has 64-bit WebAssembly memory; a phone's real limit is how much memory the system lets one tab keep.
   streamChat sends `browser/gemini-nano` to bai47Chat and `gguf/<name>` to gg47Chat; the keyless router may use
   either as a last resort (a model already loaded, never a download). */
const BAI47_ID='browser/gemini-nano';
const BAI47_OPTS={expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:['en']}]};
const BAI47={avail:'',progress:0,err:'',ctx:0,checked:0};
/* PURE. Can this browser have Chrome's built-in model, and if not, why — in words a person can act on. */
function bai47Support(G,ua){
  const g=G||(typeof globalThis!=='undefined'?globalThis:{}),u=String(ua!=null?ua:(typeof navigator!=='undefined'?navigator.userAgent:''));
  const ios=/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&typeof navigator!=='undefined'&&navigator.maxTouchPoints>1&&!g.LanguageModel);
  const android=/Android/.test(u),mobile=ios||android;
  if(g&&g.LanguageModel&&typeof g.LanguageModel.availability==='function')return{ok:true,why:'',mobile};
  if(ios)return{ok:false,mobile,why:'Not on iPhone or iPad: every browser there uses Apple\'s engine, and Chrome\'s built-in model is not part of it. Your own .gguf below runs here instead.'};
  if(android)return{ok:false,mobile,why:'Not on Android yet: Google says it is coming through Android\'s own on-device model, after the desktop launch. Your own .gguf below runs here instead.'};
  const m=u.match(/Chrome\/(\d+)/),edge=/Edg\//.test(u);
  if(m&&!edge&&+m[1]<148)return{ok:false,mobile,why:'Needs Chrome 148 or newer (this is Chrome '+m[1]+').'};
  if(m&&!edge)return{ok:false,mobile,why:'This Chrome does not offer it. It needs Windows 10/11, macOS 13+, Linux or a Chromebook Plus, 22 GB free disk, and a GPU with more than 4 GB of memory (or 16 GB of RAM).'};
  return{ok:false,mobile,why:'Only in Google Chrome 148+ on a computer (Windows, macOS, Linux, Chromebook Plus).'};
}
/* PURE. A GlassBox conversation as the Prompt API wants it: earlier turns as initialPrompts (one system message first),
   the last user message as the prompt. */
function bai47Msgs(messages){
  const txt=m=>typeof m.content==='string'?m.content:Array.isArray(m.content)?m.content.map(x=>x&&(x.text||'')).join(''):'';
  const ms=(messages||[]).filter(m=>m&&txt(m).trim());
  const sys=ms.filter(m=>m.role==='system').map(txt).join('\n\n');
  const rest=ms.filter(m=>m.role!=='system').map(m=>({role:m.role==='assistant'?'assistant':'user',content:txt(m)}));
  let li=-1;for(let i=rest.length-1;i>=0;i--)if(rest[i].role==='user'){li=i;break;}
  const last=li>=0?rest[li].content:'Continue.';
  const initial=(sys?[{role:'system',content:sys}]:[]).concat(li>=0?rest.slice(0,li):rest);
  return{initial,last};
}
/* PURE. Streams send new text; early Chrome builds sent the whole answer so far each time. Either way, the answer. */
function bai47Chunk(prev,chunk){
  const p=String(prev||''),c=String(chunk||'');
  return p.length>8&&c.startsWith(p)?c:p+c;
}
async function bai47Check(){
  const s=bai47Support();BAI47.checked=Date.now();
  if(!s.ok){BAI47.avail='unavailable';BAI47.err=s.why;dev47Models();return BAI47.avail;}
  try{BAI47.avail=await LanguageModel.availability(BAI47_OPTS);BAI47.err='';}
  catch(e){BAI47.avail='unavailable';BAI47.err=String(e&&e.message||e);}
  dev47Models();return BAI47.avail;
}
/* The download needs a tap (Chrome requires user activation), so it only ever starts from the Local page's button. */
async function bai47Get(){
  if(!bai47Support().ok)return;
  try{
    const s=await LanguageModel.create(Object.assign({},BAI47_OPTS,{monitor(m){m.addEventListener('downloadprogress',e=>{BAI47.progress=e.loaded||0;BAI47.avail='downloading';dev47Render();});}}));
    BAI47.ctx=s.contextWindow||s.inputQuota||0;try{s.destroy();}catch(_){}
  }catch(e){BAI47.err=String(e&&e.message||e);}
  await bai47Check();dev47Render();
}
async function bai47Chat(a,onUpdate,signal){
  const s=bai47Support();if(!s.ok)throw new Error(s.why);
  if(BAI47.avail!=='available')await bai47Check();
  if(BAI47.avail==='downloadable'||BAI47.avail==='downloading')throw new Error('Chrome\'s built-in model is not downloaded yet: Local → On this device → Get Chrome\'s model (a one-time download).');
  if(BAI47.avail!=='available')throw new Error('Chrome\'s built-in model is not available here'+(BAI47.err?': '+BAI47.err:''));
  const {initial,last}=bai47Msgs(chatWithSystem(a.messages||[],a.system));
  const acc=accInit();acc.model=BAI47_ID;const t0=performance.now();
  const open=ini=>LanguageModel.create(Object.assign({},BAI47_OPTS,{initialPrompts:ini},signal?{signal}:{}));
  let sess;
  try{sess=await open(initial);}
  catch(e){if(signal&&signal.aborted)throw e;
    /* a conversation longer than its context window: keep the instructions, drop the old turns */
    sess=await open(initial.filter(m=>m.role==='system'));}
  BAI47.ctx=sess.contextWindow||sess.inputQuota||BAI47.ctx;
  try{
    const st=sess.promptStreaming(last,signal?{signal}:{});
    const rd=st.getReader();
    for(;;){const {value,done}=await rd.read();if(done)break;
      if(!acc.ttft)acc.ttft=performance.now()-t0;acc.content=bai47Chunk(acc.content,value);onUpdate&&onUpdate(acc,false);}
  }finally{try{sess.destroy();}catch(_){}}
  acc.elapsed=performance.now()-t0;acc.finishReason='stop';acc.cost=0;
  if(!acc.content.trim())throw new Error('Chrome\'s built-in model returned nothing');
  onUpdate&&onUpdate(acc,true);return acc;
}

/* ── your own .gguf ── */
/* iOS Safari 27 creates a 64-bit WebAssembly.Memory but cannot compile a module that uses one ("Memory64 is not enabled").
   wllama asks the first question only, skipped its Safari build, and hung. Where the two answers differ, make them agree:
   a 64-bit memory then fails here as it does where the feature is absent, and wllama loads the build that works. On engines
   that can compile it (Chrome, Firefox) nothing changes. Checked by compiling a 13-byte module that declares one. */
function gg47Mem64Agrees(){
  try{const ok=WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,5,3,1,4,1]));if(ok)return true;
    const M=WebAssembly.Memory;try{new M({address:'i64',initial:BigInt(1)});}catch(_){return true;}
    const P=function(d){if(d&&(d.address==='i64'||d.index==='i64'))throw new TypeError('64-bit WebAssembly memory cannot be used in this browser');return new M(d);};
    P.prototype=M.prototype;WebAssembly.Memory=P;return false;}catch(_){return true;}
}
const GG47_MEM64_OK=gg47Mem64Agrees();
const GG47_VER='3.13.0',GG47_CDN='https://cdn.jsdelivr.net/npm/@wllama/wllama@'+GG47_VER+'/esm/';
let GG47=Object.assign({ctx:4096,gpu:'auto',models:[]},store.get('gg47',{}));
const saveGg47=()=>store.set('gg47',GG47);
const GG={mod:null,w:null,loaded:'',info:null,busy:'',err:'',note:'',mem:{}};
/* PURE. What a file name says: the model it belongs to (split parts share it), size class, quantisation, mixture of experts. */
function gg47Name(file){
  const f=String(file||'').replace(/^.*[\\/]/,'');
  const sp=f.match(/^(.*?)-(\d{5})-of-(\d{5})\.gguf$/i);
  const base=(sp?sp[1]:f.replace(/\.gguf$/i,'')).trim();
  const q=base.match(/(?:^|[-_. ])((?:I?Q\d(?:_[A-Z0-9]+)*)|F16|BF16|F32)(?=$|[-_. ])/i);
  const pb=base.match(/(?:^|[-_ ])(\d+(?:\.\d+)?)([BM])(?=$|[-_. ])/i);
  const act=base.match(/[-_]A(\d+(?:\.\d+)?)B(?=$|[-_. ])/i);
  const paramsB=pb?(+pb[1])/(pb[2].toUpperCase()==='M'?1000:1):null;
  return{base,part:sp?+sp[2]:1,of:sp?+sp[3]:1,quant:q?q[1].toUpperCase():'',paramsB,activeB:act?+act[1]:null,
    moe:!!act||/(?:^|[-_ ])(moe|mixtral)(?=$|[-_ ])|(?:^|[-_ ])\d+x\d+(\.\d+)?B/i.test(base)};
}
/* PURE. Picked files grouped into models: a split model is complete only when every part is there. */
function gg47Group(files){
  const by={};
  (files||[]).forEach(f=>{const n=gg47Name(f.name),g=by[n.base]||(by[n.base]={name:n.base,parts:[],size:0,of:n.of});g.parts.push({name:f.name,part:n.part});g.size+=f.size||0;g.of=Math.max(g.of,n.of);});
  return Object.values(by).map(g=>{g.parts.sort((a,b)=>a.part-b.part);const have=new Set(g.parts.map(p=>p.part));
    let ok=true;for(let i=1;i<=g.of;i++)if(!have.has(i))ok=false;
    return{name:g.name,parts:g.parts.map(p=>p.name),size:g.size,complete:ok};});
}
/* PURE. Will it fit? An honest guess from the file size: weights plus a little for the context, against what this kind
   of device usually lets one browser tab hold. It never refuses — a person may know their device better. */
function gg47Fit(bytes,dev){
  const d=dev||{},GB=1073741824,need=(bytes||0)*1.12+0.35*GB,g=need/GB;
  const n=x=>Math.round(x*10)/10;
  if(d.phone){
    if(g<=2.8)return{level:'ok',note:'should run on a recent phone ('+n(g)+' GB with its context)'};
    if(g<=4.5)return{level:'tight',note:'needs about '+n(g)+' GB: phones with 8 GB of memory or more, with few apps open'};
    if(g<=7)return{level:'tight',note:'needs about '+n(g)+' GB: only phones and tablets with 12 GB of memory, with few apps open — the system may close the tab'};
    return{level:'big',note:'needs about '+n(g)+' GB — more than a phone lets one tab keep. A tablet or computer, or a smaller or mixture-of-experts model'};
  }
  const mem=d.memGB||0;
  if(mem&&mem<8&&g>mem*0.6)return{level:'tight',note:'needs about '+n(g)+' GB; this device reports '+mem+' GB'};
  if(g<=7)return{level:'ok',note:'needs about '+n(g)+' GB'};
  if(g<=14)return{level:'tight',note:'needs about '+n(g)+' GB: a computer with 16 GB or more; slow without WebGPU'};
  return{level:'big',note:'needs about '+n(g)+' GB — beyond what browsers handle well today'};
}
/* PURE. The order to try loading in: everything on the GPU, then part of it, then the CPU; a smaller context last. */
function gg47Tries(gpu,ctx){
  const c=Math.max(512,+ctx||4096),out=[];
  if(gpu!=='cpu'){out.push({gpu:null,ctx:c});out.push({gpu:16,ctx:c});}
  out.push({gpu:0,ctx:c});if(c>2048)out.push({gpu:0,ctx:2048});
  return out;
}
/* PURE. The conversation trimmed to fit: instructions kept, oldest turns dropped, the newest always kept; ~3.5 characters a token. */
function gg47Fit2(sys,turns,ctx,maxT){
  const room=Math.max(256,(ctx||4096)-(maxT||512)-64)*3.5;let used=String(sys||'').length;const keep=[];
  for(let i=(turns||[]).length-1;i>=0;i--){const c=String(turns[i].content||'');if(keep.length&&used+c.length>room)break;used+=c.length;keep.unshift(turns[i]);}
  while(keep.length>1&&keep[0].role==='assistant')keep.shift();
  return (sys?[{role:'system',content:sys}]:[]).concat(keep);
}
function gg47Dev(){
  const ua=typeof navigator!=='undefined'?navigator.userAgent:'';
  const phone=/iPhone|iPod|Android.+Mobile/.test(ua)||(typeof matchMedia==='function'&&matchMedia('(pointer:coarse) and (max-width:760px)').matches);
  return{phone,memGB:(typeof navigator!=='undefined'&&navigator.deviceMemory)||0,webgpu:typeof navigator!=='undefined'&&!!navigator.gpu};
}
async function gg47Dir(){const r=await navigator.storage.getDirectory();return r.getDirectoryHandle('gguf47',{create:true});}
/* Safari can write OPFS files only from a worker (createSyncAccessHandle); Chrome can also from the page (createWritable). */
const GG47_WRITER='onmessage=async e=>{const {name,file}=e.data;try{const r=await navigator.storage.getDirectory();const d=await r.getDirectoryHandle("gguf47",{create:true});'+
  'const h=await d.getFileHandle(name,{create:true});const a=await h.createSyncAccessHandle();a.truncate(0);let off=0;const CH=8<<20;'+
  'while(off<file.size){const b=new Uint8Array(await file.slice(off,off+CH).arrayBuffer());a.write(b,{at:off});off+=b.length;postMessage({p:off});}'+
  'a.flush();a.close();postMessage({done:true});}catch(err){postMessage({err:String(err&&err.message||err)});}};';
function gg47WriteInWorker(file,onP){return new Promise((res,rej)=>{
  const u=URL.createObjectURL(new Blob([GG47_WRITER],{type:'text/javascript'}));const w=new Worker(u);
  const end=()=>{try{w.terminate();}catch(_){}URL.revokeObjectURL(u);};
  w.onmessage=e=>{const d=e.data||{};if(d.p!=null)onP&&onP(d.p);else if(d.done){end();res();}else if(d.err){end();rej(new Error(d.err));}};
  w.onerror=e=>{end();rej(new Error(e&&e.message||'the file writer stopped'));};
  w.postMessage({name:file.name,file});});}
async function gg47Magic(f){try{const b=new Uint8Array(await f.slice(0,4).arrayBuffer());return String.fromCharCode(...b)==='GGUF';}catch(_){return false;}}
/* Keep picked files: in OPFS when the browser can write there (then they survive a reload), else for this visit. */
async function gg47Add(fileList){
  const all=[...(fileList||[])];const files=[];
  /* split parts may come in several picks: the GGUF magic is only in part 1, so later parts are taken by their name */
  for(const f of all){const n=gg47Name(f.name);if(/\.gguf$/i.test(f.name)&&(n.part>1||await gg47Magic(f)))files.push(f);}
  if(!files.length){GG.err=all.length?'That is not a GGUF file (it does not start with "GGUF").':'';dev47Render();return 0;}
  try{navigator.storage&&navigator.storage.persist&&await navigator.storage.persist();}catch(_){}
  let room=Infinity;try{const e=await navigator.storage.estimate();if(e&&e.quota)room=e.quota-(e.usage||0);}catch(_){}
  const groups=gg47Group(files.map(f=>({name:f.name,size:f.size})));
  for(const g of groups){
    const parts=g.parts.map(n=>files.find(f=>f.name===n));let stored='session';
    const prev=(GG47.models||[]).find(m=>m.name===g.name);
    /* a file already kept under this name with this size is the same file: never rewrite it (Safari's writer truncates first) */
    const fresh=parts.filter(f=>!(prev&&prev.stored==='opfs'&&prev.parts.includes(f.name)&&(prev.sizes||{})[f.name]===f.size));
    const need=fresh.reduce((n,f)=>n+f.size,0);const written=[];
    if((prev&&prev.stored==='opfs'&&!fresh.length)){stored='opfs';}
    else if(need<room*0.95&&navigator.storage&&navigator.storage.getDirectory&&(!prev||prev.stored==='opfs')){
      try{const d=await gg47Dir();let done=0;
        const show=()=>{GG.note='Saving '+g.name+' · '+Math.round(done/g.size*100)+'%';dev47Note();};
        for(const f of fresh){const h=await d.getFileHandle(f.name,{create:true});written.push(f.name);
          if(h.createWritable){const w=await h.createWritable();
            const count=new TransformStream({transform(ch,c){done+=ch.byteLength;show();c.enqueue(ch);}});
            await f.stream().pipeThrough(count).pipeTo(w);}
          else{const base=done;await gg47WriteInWorker(f,n=>{done=base+n;show();});}}
        stored='opfs';GG.note='';room-=need;}
      catch(e){/* nothing half-written stays behind to eat the quota */
        try{const d=await gg47Dir();for(const n of written)await d.removeEntry(n).catch(()=>{});}catch(_){}
        GG.note='Kept for this visit only ('+(e&&e.message||e)+') — pick it again after a reload.';}
    }else GG.note=prev&&prev.stored!=='opfs'?'Kept for this visit only, like its other parts.':'Not enough room to keep it in this browser, so it is kept for this visit only.';
    /* merge with the parts already added for this model (a split model can arrive one part per pick) */
    const names=[...new Set((prev?prev.parts:[]).concat(g.parts))];
    const sizes=Object.assign({},prev&&prev.sizes||{});parts.forEach(f=>{sizes[f.name]=f.size;});
    const merged=gg47Group(names.map(n=>({name:n,size:sizes[n]||0})))[0]||g;
    if(prev&&prev.stored==='opfs'&&stored!=='opfs'){/* the earlier parts were kept but this one could not be: keep the whole model for this visit */
      try{const d=await gg47Dir();for(const n of prev.parts)if(!GG.mem[g.name]||!GG.mem[g.name].some(f=>f.name===n))(GG.mem[g.name]=GG.mem[g.name]||[]).push(await (await d.getFileHandle(n)).getFile());}catch(_){}}
    GG.mem[g.name]=(GG.mem[g.name]||[]).filter(f=>!parts.some(x=>x.name===f.name)).concat(parts).sort((a,b)=>gg47Name(a.name).part-gg47Name(b.name).part);
    GG47.models=(GG47.models||[]).filter(m=>m.name!==g.name).concat([{name:g.name,parts:merged.parts,sizes,size:merged.parts.reduce((n,x)=>n+(sizes[x]||0),0),complete:merged.complete,stored,added:Date.now()}]);
  }
  saveGg47();dev47Models();dev47Render();return groups.length;
}
async function gg47Remove(name){
  const m=(GG47.models||[]).find(x=>x.name===name);if(!m)return;
  if(GG.loaded===name){try{await GG.w.exit();}catch(_){}GG.w=null;GG.loaded='';}
  if(m.stored==='opfs'){try{const d=await gg47Dir();for(const p of m.parts)await d.removeEntry(p).catch(()=>{});}catch(_){}}
  delete GG.mem[name];GG47.models=GG47.models.filter(x=>x.name!==name);saveGg47();dev47Models();dev47Render();
}
async function gg47Blobs(name){
  const mm=(GG47.models||[]).find(x=>x.name===name);
  if(GG.mem[name]&&(!mm||mm.stored!=='opfs'||GG.mem[name].length===mm.parts.length))return GG.mem[name];
  const m=(GG47.models||[]).find(x=>x.name===name);if(!m)throw new Error('no model named '+name);
  if(m.stored!=='opfs')throw new Error(name+' was kept for one visit only — add the file again (Local → On this device).');
  const d=await gg47Dir();const out=[];for(const p of m.parts)out.push(await (await d.getFileHandle(p)).getFile());
  return out;
}
function gg47Has(name){const m=(GG47.models||[]).find(x=>x.name===name);return !!(m&&m.complete!==false&&(m.stored==='opfs'||GG.mem[name]));}
async function gg47Load(name){
  if(GG.loaded===name&&GG.w)return GG.w;
  if(GG.busy)throw new Error(GG.busy+' is still loading');
  GG.busy=name;GG.err='';GG.note='Loading '+name+'…';dev47Render();
  try{
    if(GG.w){try{await GG.w.exit();}catch(_){}GG.w=null;GG.loaded='';}
    const mod=GG.mod||(GG.mod=await import(GG47_CDN+'index.js'));
    const blobs=await gg47Blobs(name);let last=null;
    for(const t of gg47Tries(GG47.gpu,GG47.ctx)){
      /* wllama reports a failed start in its log and can then wait forever: a logged abort ends the attempt */
      let fail=null;const died=new Promise((_,rej)=>{fail=rej;});
      let nogpu=false;const lg=x=>{const m=String(x||'');if(/Failed to get an adapter|WebGPU not available/i.test(m))nogpu=true;if(/Aborted\(/.test(m))fail(new Error(m.slice(0,240)));};
      const w=new mod.Wllama({default:GG47_CDN+'wasm/wllama.wasm'},{suppressNativeLog:false,logger:{debug(){},log:lg,warn:lg,error:lg}});GG.pending=w;
      try{GG.note='Loading '+name+(t.gpu===0?' on the CPU':' with WebGPU')+' · context '+t.ctx+'…';dev47Note();
        await Promise.race([w.loadModel(blobs,Object.assign({n_ctx:t.ctx},t.gpu!=null?{n_gpu_layers:t.gpu}:{})),died]);
        let gpu=false;try{gpu=!!(w.isSupportWebGPU&&w.isSupportWebGPU())&&t.gpu!==0&&!nogpu;}catch(_){}
        if(GG.pending!==w)throw new Error('the page is going away');
        GG.pending=null;GG.w=w;GG.loaded=name;GG.info={gpu,ctx:t.ctx,layers:t.gpu};GG.note='';return w;}
      catch(e){last=e;try{await w.exit();}catch(_){}if(GG.pending!==w&&GG.pending!==null)break;if(GG.left)break;}
    }
    throw last||new Error('could not load '+name);
  }catch(e){GG.err=String(e&&e.message||e);GG.note='';throw e;}
  finally{GG.busy='';GG.pending=null;dev47Models();dev47Render();}
}
async function gg47Chat(a,onUpdate,signal){
  const name=String(a.model).slice(5);
  const w=await gg47Load(name);
  const acc=accInit();acc.model=a.model;const t0=performance.now();
  const txt=m=>typeof m.content==='string'?m.content:Array.isArray(m.content)?m.content.map(x=>x&&(x.text||'')).join(''):'';
  const ms=chatWithSystem(a.messages||[],a.system).filter(m=>m&&(txt(m).trim()||m.role==='assistant'));
  const sys=ms.filter(m=>m.role==='system').map(txt).join('\n\n');
  const turns=ms.filter(m=>m.role!=='system').map(m=>({role:m.role==='assistant'?'assistant':'user',content:txt(m)}));
  const ctx=GG.info&&GG.info.ctx||4096,maxT=Math.min(a.maxTokens||1024,Math.max(256,Math.floor(ctx/2)));
  const msgs=gg47Fit2(sys,turns,ctx,maxT);
  const run=async list=>{const it=await w.createChatCompletion({messages:list,stream:true,max_tokens:maxT,temperature:a.temperature!=null?a.temperature:0.7,abortSignal:signal});
    for await(const ch of it){const d=ch&&ch.choices&&ch.choices[0]&&ch.choices[0].delta||{};
      if(d.reasoning_content)acc.reasoningPlain+=d.reasoning_content;
      if(d.content){if(!acc.ttft)acc.ttft=performance.now()-t0;acc.content+=d.content;}
      onUpdate&&onUpdate(acc,false);}};
  try{await run(msgs);}
  catch(e){const m=String(e&&e.message||e);
    if(signal&&signal.aborted||/abort/i.test(e&&e.name||''))throw e;
    if(/exceed|context size|too long|kv_cache/i.test(m)&&!acc.content){/* the guess was short: instructions and the last question only */
      await run(gg47Fit2(sys,turns.slice(-1),ctx,maxT));}
    else{if(/crash|abort|RuntimeError|unreachable|memory|device.?lost/i.test(m)&&GG.w===w){try{await w.exit();}catch(_){}GG.w=null;GG.loaded='';GG.info=null;GG.err=name+' stopped ('+m.slice(0,160)+') — it will load again on the next message.';try{dev47Models();dev47Render();}catch(_){}}
      throw e;}}
  acc.elapsed=performance.now()-t0;acc.finishReason='stop';acc.cost=0;
  if(!acc.content.trim()&&!acc.reasoningPlain.trim())throw new Error(name+' returned nothing');
  onUpdate&&onUpdate(acc,true);return acc;
}

/* The models on this device the keyless router may use: ready now, nothing to download or load. Safe to call at any
   time (hooks elsewhere call it, possibly before this part of the script has run). */
function dev47Ready(){try{const o=[];if(BAI47.avail==='available'&&bai47Support().ok)o.push(BAI47_ID);if(GG.loaded&&GG.w)o.push('gguf/'+GG.loaded);return o;}catch(_){return [];}}
function dev47CanRun(model){try{if(model===BAI47_ID)return BAI47.avail==='available'&&bai47Support().ok;if(/^gguf\//.test(model))return gg47Has(String(model).slice(5));}catch(_){}return false;}
/* ── the rows in every model list, and the card on the Local page ── */
function dev47Models(){
  const rows=[];
  if(BAI47.avail&&BAI47.avail!=='unavailable')rows.push({id:BAI47_ID,name:'Gemini Nano · Chrome\'s built-in model (on this device)',_device:'chrome',
    context_length:BAI47.ctx||6144,pricing:{prompt:'0',completion:'0'},top_provider:{max_completion_tokens:null},supported_parameters:['max_tokens']});
  (GG47.models||[]).filter(m=>m.complete!==false&&gg47Has(m.name)).forEach(m=>{const n=gg47Name(m.name);rows.push({id:'gguf/'+m.name,name:m.name+' · your model, on this device',_device:'gguf',
    _paramsB:n.paramsB,context_length:+GG47.ctx||4096,pricing:{prompt:'0',completion:'0'},top_provider:{max_completion_tokens:null},supported_parameters:['max_tokens','temperature']});});
  const same=JSON.stringify(rows.map(r=>r.id+r.context_length))===JSON.stringify((DEV47_MODELS||[]).map(r=>r.id+r.context_length));
  DEV47_MODELS=rows;if(!same)try{mergeCatalog();}catch(_){}
}
const dev47Size=b=>b>=1073741824?(b/1073741824).toFixed(1)+' GB':Math.round(b/1048576)+' MB';
function dev47Note(){const el=$('#gg47-note');if(el)el.textContent=GG.note||'';}
function dev47Render(){
  const host=$('#dev47');if(!host)return;
  const s=bai47Support(),dev=gg47Dev();
  const bai=!s.ok?'<span class="muted">'+esc(s.why)+'</span>'
    :BAI47.avail==='available'?'<b style="color:var(--good)">Ready</b> — pick <i>Gemini Nano</i> in any model list. Small and fast; best for short tasks, summaries and rewrites.'
    :BAI47.avail==='downloading'?'Downloading… '+Math.round((BAI47.progress||0)*100)+'%'
    :BAI47.avail==='downloadable'?'Chrome can download it once (a few GB; Chrome needs 22 GB free and removes it if space runs low).'
    :BAI47.avail==='unavailable'?'<span class="muted">This Chrome says it is unavailable here'+(BAI47.err?': '+esc(BAI47.err):'')+'</span>':'checking…';
  const rows=(GG47.models||[]).map(m=>{const n=gg47Name(m.name),f=gg47Fit(m.size,dev),on=GG.loaded===m.name,busy=GG.busy===m.name;
    return `<div class="ds-arow${m.complete===false?' fail':''}"><div><b>${esc(m.name)}</b>
      <div class="help" style="margin:2px 0 0">${dev47Size(m.size)}${n.quant?' · '+esc(n.quant):''}${n.paramsB?' · '+n.paramsB+'B':''}${n.moe?' · mixture of experts'+(n.activeB?' ('+n.activeB+'B active)':''):''}
        · ${m.complete===false?'<b>missing parts</b> — add every -0000N-of- file':m.stored==='opfs'?'kept in this browser':'this visit only'}
        · <span style="color:var(${f.level==='ok'?'--good':f.level==='tight'?'--warn':'--bad'})">${esc(f.note)}</span>${on&&GG.info?' · <b>loaded</b>, '+(GG.info.gpu?'WebGPU':'CPU')+', context '+GG.info.ctx:''}</div></div>
      <button class="btn small${on?' ghost':''}" data-gg47l="${esc(m.name)}" ${busy||m.complete===false?'disabled':''}>${busy?'Loading…':on?'Unload':'Load now'}</button>
      <button class="btn ghost small" data-gg47x="${esc(m.name)}" aria-label="Remove ${esc(m.name)}">✕</button></div>`;}).join('');
  host.innerHTML=`<div class="card"><h3>On this device — no server, no key</h3>
    <p class="help">Models that run inside this browser. Both kinds join every model list, and nothing you type leaves the device.</p>
    <div class="ds-arow"><div><b>Gemini Nano — Chrome's built-in model</b><div class="help" style="margin:2px 0 0">${bai}</div></div>
      ${s.ok&&(BAI47.avail==='downloadable')?'<button class="btn small" id="bai47-get">Get Chrome\'s model</button>':''}</div>
    <h4 style="margin:14px 0 6px">Your own model (.gguf)</h4>
    <p class="help">Add a .gguf file — or every part of a split one — from this device. It is kept in the browser's private storage and runs with llama.cpp (wllama) on ${dev.webgpu?'<b>WebGPU</b> (this browser has it)':'the CPU (this browser has no WebGPU, so expect it to be slow)'}.
      ${dev.phone?'On a phone, 1–4B models at Q4_K_M are the comfortable size (for example Qwen3 4B, Gemma 3n E4B, Llama 3.2 3B). Mixture-of-experts models such as Granite 4.0 Tiny or LFM2 8B-A1B think with only 1B at a time, so they answer fast for their size. A 9B Q4 needs about 6 GB and only fits on phones and tablets with 8–12 GB of memory.'
        :'A computer with 16 GB handles 7–9B models at Q4_K_M; mixture-of-experts models answer fast for their size.'}</p>
    <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center">
      <label class="btn small" style="cursor:pointer">＋ Add a .gguf file<input type="file" id="gg47-pick" multiple style="display:none"></label>
      <label class="field">Context <select id="gg47-ctx">${[2048,4096,8192,16384].map(c=>`<option value="${c}"${+GG47.ctx===c?' selected':''}>${c} tokens</option>`).join('')}</select></label>
      <label class="field">Run on <select id="gg47-gpu"><option value="auto"${GG47.gpu!=='cpu'?' selected':''}>GPU when possible</option><option value="cpu"${GG47.gpu==='cpu'?' selected':''}>CPU only</option></select></label>
    </div>
    <div class="help" id="gg47-note" style="margin-top:6px">${esc(GG.note||'')}</div>
    ${GG.err?'<div class="diagbox bad" style="margin-top:6px">'+esc(GG.err)+'</div>':''}
    <div style="display:grid;gap:7px;margin-top:8px">${rows||'<p class="help">No model added yet.</p>'}</div>
    ${/AppleWebKit/.test(navigator.userAgent)&&!/Chrome\/|Chromium\//.test(navigator.userAgent)?'<p class="help" style="margin-top:8px">Safari (and every browser on iPhone and iPad) runs wllama\'s Safari build. If leaving or reloading the page after a model ran on the GPU ever shows "a problem occurred", set <b>Run on → CPU only</b>.</p>':''}
    <p class="help" style="margin-top:8px">Larger than 2 GB on an older browser? Split it on a computer with <span class="mono">llama-gguf-split --split-max-size 1G model.gguf model</span> and add all the parts.</p></div>`;
  const g=$('#bai47-get');if(g)g.onclick=()=>bai47Get();
  const pk=$('#gg47-pick');if(pk)pk.onchange=async e=>{const fl=e.target.files;if(fl&&fl.length){GG.err='';GG.note='Reading '+fl.length+' file(s)…';dev47Note();await gg47Add(fl);toast((GG47.models||[]).length?'Added — pick it in any model list':'Not added');}};
  const cx=$('#gg47-ctx');if(cx)cx.onchange=e=>{GG47.ctx=+e.target.value||4096;saveGg47();dev47Models();};
  const gp=$('#gg47-gpu');if(gp)gp.onchange=e=>{GG47.gpu=e.target.value;saveGg47();};
  host.querySelectorAll('[data-gg47l]').forEach(b=>b.onclick=async()=>{const n=b.dataset.gg47l;
    if(GG.loaded===n){try{await GG.w.exit();}catch(_){}GG.w=null;GG.loaded='';GG.info=null;dev47Render();return;}
    try{await gg47Load(n);toast(n+' is loaded');}catch(e){toast('✗ '+(e&&e.message||e),6000);}});
  host.querySelectorAll('[data-gg47x]').forEach(b=>b.onclick=()=>gg47Remove(b.dataset.gg47x));
  if(!BAI47.checked&&s.ok)bai47Check().then(()=>dev47Render());
}
/* a page that is going away stops the model first: WebKit could crash reloading a page whose WebGPU worker was still running */
addEventListener('pagehide',()=>{try{GG.left=true;for(const w of [GG.w,GG.pending])if(w)w.exit();GG.w=null;GG.pending=null;GG.loaded='';GG.info=null;}catch(_){}});
addEventListener('pageshow',e=>{if(e.persisted){GG.left=false;GG.busy='';try{dev47Models();dev47Render();}catch(_){}}});
function initDev47(){
  /* files kept "for this visit only" are gone after a reload: forget them, and sweep storage for files nothing lists */
  const before=(GG47.models||[]).length;GG47.models=(GG47.models||[]).filter(m=>m.stored==='opfs');if(GG47.models.length!==before)saveGg47();
  (async()=>{try{if(!navigator.storage||!navigator.storage.getDirectory)return;const d=await gg47Dir();const keep=new Set([].concat(...GG47.models.map(m=>m.parts)));
    for await(const [n] of d.entries())if(!keep.has(n))await d.removeEntry(n).catch(()=>{});}catch(_){}})();
  dev47Models();
  if(bai47Support().ok)bai47Check().catch(()=>{});
}
setTimeout(()=>{try{initDev47();}catch(_){}},0);
