/* ═══════════════════ PASS 48 — any model, even a 2B, at its best on long work ═══════════════════
   Three things a small local model needs from the harness, done automatically on every call:
     · nothing is lost: every character it writes or reasons is journaled as it streams (IndexedDB, throttled), so a
       crash, a reload or a closed tab leaves the work on disk; Local → Interrupted work continues it from that point;
     · it never overflows: a conversation over the model's real window (measured, declared, or the server's setting) is
       compacted before it is sent — free stages first (compactLadder), never by cutting the instructions;
     · it is not left hanging: an answer that stalls (no tokens for the stall limit), ends empty, or errors after it had
       started is re-prompted with its own words and the task restated, and the continuation is joined at the seam
       (the same continue-don't-restart contract the free router uses). Twice at most; then the partial answer stands,
       marked, and stays in the journal.
   Applies to local and on-device models (Ollama, the other local runtimes, .gguf, Chrome's model). Cloud models are
   journaled too, so an interrupted long answer from any model can be continued. */
const LR48={on:true,tries:2,index:null,saving:new Map()};
/* PURE. The real window of a model, in tokens: what was measured beats what the server says, which beats the card. */
function lr48Window(model,known,fallback){
  const k=known||{};
  return k.measured&&k.measured>0?(k.firstBad?k.measured:Math.max(k.measured,k.limit||0)):(k.limit||k.numCtx||k.declared||fallback||0);
}
/* PURE. Would these messages, plus room for the answer, overflow a window of `win` tokens? (~3.5 characters a token) */
function lr48Overflows(messages,win,answerTokens){
  if(!win)return false;
  const chars=(messages||[]).reduce((n,m)=>n+String(typeof m.content==='string'?m.content:JSON.stringify(m.content||'')).length,0);
  return chars/3.5+(answerTokens||1024)>win*0.9;
}
/* PURE. The prompt that hands a model its own interrupted words: the task restated (small models lose it), then the cut. */
function lr48Resume(task,partial){
  const t=String(task||'').trim().slice(-1200);
  return (t?'The task, again: '+t+'\n\n':'')+kl45Continue(partial);
}
/* PURE. The last resort when free compaction is not enough for a small window: every instruction (system) kept, the newest
   request kept whole, then as many of the most recent turns as fit, oldest dropped first — never the instructions. */
function lr48Trim(messages,win,answerTokens){
  const ms=messages||[],len=m=>String(typeof m.content==='string'?m.content:JSON.stringify(m.content||'')).length;
  const budget=Math.max(1200,(win*0.9-(answerTokens||1024))*3.5);
  const sys=ms.filter(m=>m.role==='system'),rest=ms.filter(m=>m.role!=='system');
  let used=sys.reduce((n,m)=>n+len(m),0);const keep=[];
  for(let i=rest.length-1;i>=0;i--){const l=len(rest[i]);if(keep.length&&used+l>budget)break;used+=l;keep.unshift(rest[i]);}
  while(keep.length>1&&keep[0].role==='assistant')keep.shift();
  return{messages:sys.concat(keep),dropped:rest.length-keep.length};
}
const lr48Local=m=>/^(ollama|gguf|browser)\//.test(String(m||''))||(typeof runtimeOf==='function'&&!!runtimeOf(m));
function lr48Applies(m){return LR48.on&&!!m&&!/^unkernel\//.test(m)&&m!=='auto/free';}
/* the journal */
async function lr48Index(){if(LR48.index)return LR48.index;LR48.index=(await IDB.get('lr48:index',[]))||[];return LR48.index;}
async function lr48SaveIndex(){try{await IDB.set('lr48:index',LR48.index||[]);}catch(e){try{logEvent('storage',{msg:'the answer journal could not be saved: '+(e&&e.message||e)});}catch(_){}}}
async function lr48Put(rec){try{await IDB.set('lr48:'+rec.id,rec);const ix=await lr48Index();if(!ix.includes(rec.id)){ix.push(rec.id);if(ix.length>40){const old=ix.shift();IDB.set('lr48:'+old,null);}await lr48SaveIndex();}}catch(e){try{logEvent('storage',{msg:'the answer journal could not be saved: '+(e&&e.message||e)});}catch(_){}}}
async function lr48Drop(id){try{await IDB.set('lr48:'+id,null);const ix=await lr48Index();const i=ix.indexOf(id);if(i>=0){ix.splice(i,1);await lr48SaveIndex();}}catch(e){try{logEvent('storage',{msg:'the answer journal could not be saved: '+(e&&e.message||e)});}catch(_){}}}
async function lr48List(){const ix=await lr48Index();const out=[];for(const id of ix){const r=await IDB.get('lr48:'+id,null);if(r)out.push(r);}return out.sort((a,b)=>b.ts-a.ts);}
function lr48Journal(rec,acc,final){
  if(rec.closed)return;
  /* throttled: at most every 400 ms while streaming, always at the end */
  rec.content=String(acc&&acc.content||'');rec.reasoning=String(acc&&(acc.reasoningPlain||acc.reasoning)||'');rec.updated=Date.now();
  if(final){LR48.saving.delete(rec.id);return lr48Put(rec);}
  if(LR48.saving.has(rec.id))return;LR48.saving.set(rec.id,setTimeout(()=>{LR48.saving.delete(rec.id);lr48Put(rec);},400));
}
async function lr48Run(a,onUpdate,signal,label){
  let model=a.model;const local=lr48Local(model);
  /* pass 48: an Ollama model whose own window is smaller than the setting runs as a :ctxNk variant */
  let ens=null;
  if(local&&typeof ctx48Ensure==='function'){try{ens=await ctx48Ensure(model);if(ens&&ens.use&&ens.use!==model){a=Object.assign({},a,{model:ens.use});model=ens.use;}}
    catch(e){if(typeof logEvent==='function')logEvent('local',{what:'ctx48 ensure failed',model,error:String(e&&e.message||e).slice(0,200)});}}
  let messages=a.messages||[];
  const task=(()=>{for(let i=messages.length-1;i>=0;i--)if(messages[i]&&messages[i].role==='user')return typeof messages[i].content==='string'?messages[i].content:'';return '';})();
  const rec={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),model,label:label||'',ts:Date.now(),state:'running',
    task:task.slice(0,4000),messages:messages.slice(-24).map(m=>({role:m.role,content:typeof m.content==='string'?m.content.slice(0,40000):m.content})),system:a.system||'',content:'',reasoning:'',notes:[]};
  /* 1. fit the window */
  if(local){
    const win=lr48Window(model,Object.assign(ctx48Known(typeof LOCAL_CTX!=='undefined'&&LOCAL_CTX[model]),ens&&ens.ctx?{numCtx:ens.ctx}:{}),/^gguf\//.test(model)?(typeof GG47!=='undefined'?+GG47.ctx:0):(/^browser\//.test(model)?6144:ctx48Want()));
    if(lr48Overflows(chatWithSystem(messages,a.system),win,a.maxTokens)&&typeof compactLadder==='function'){
      try{const cr=await compactLadder(messages,model,{allowModel:false,targetChars:Math.round(win*0.6*3.5)});
        if(cr&&cr.messages&&cr.ended<cr.started){messages=cr.messages;rec.notes.push('compacted '+cr.started+' → '+cr.ended+' characters to fit a '+win+'-token window');}}catch(_){}
      if(lr48Overflows(chatWithSystem(messages,a.system),win,a.maxTokens)){const t=lr48Trim(messages,win,a.maxTokens);
        if(t.dropped){messages=t.messages;rec.notes.push('kept the instructions and the latest '+t.messages.filter(m=>m.role!=='system').length+' turn(s); '+t.dropped+' older turn(s) left out to fit '+win+' tokens');}}
    }
  }
  const base=Object.assign({},a,{messages,_lr48:true});
  let partial='',last=null,err=null;
  let raw='';   /* this attempt's own text, for runtimes that hand back nothing when they fail (.gguf, Chrome's model) */
  const wrap=(off)=>(x,done)=>{const c=String(x&&x.content||'');raw=c;const merged=off?kl45Join(off,c):c;
    const view=off?Object.assign({},x,{content:merged}):x;lr48Journal(rec,view,false);if(onUpdate)onUpdate(view,done);};
  for(let attempt=0;attempt<=(local?LR48.tries:0);attempt++){
    const msgs=attempt&&partial?messages.concat([{role:'assistant',content:partial},{role:'user',content:lr48Resume(task,partial)}]):messages;
    err=null;raw='';let acc=null;const hold={acc:null};   /* streamChat45 parks its accumulator here, so text written before an error survives */
    try{acc=await streamChat(Object.assign({},base,{messages:msgs,_hold:hold}),wrap(attempt?partial:''),signal,label);}
    catch(e){err=e;if(signal&&signal.aborted)break;acc=hold.acc||(e&&e.acc)||(raw?{content:raw}:null);}
    const got=String(acc&&acc.content||'');
    const text=attempt&&partial?kl45Join(partial,got):got;
    const stalled=!!(acc&&acc.stalled),empty=!String(text).trim();
    last=acc?Object.assign(acc,{content:text}):last;
    if(!err&&!stalled&&!empty){partial=text;break;}
    if(!local||!String(text).trim()){if(!err&&empty&&attempt<1&&local){continue;}break;}   /* nothing to carry on from */
    partial=text;rec.notes.push((stalled?'stalled':err?'failed ('+String(err.message||err).slice(0,80)+')':'ended empty')+' after '+text.length+' characters — re-prompted to continue');
    if(attempt>=LR48.tries)break;
    try{toast((stalled?'The model went quiet':'The answer broke off')+' — asking it to continue from where it stopped',3500);}catch(_){}
  }
  const ok=!err&&last&&String(last.content||'').trim();
  if(ok&&(!last.stalled||String(partial).length)){
    if(rec.notes.length)last.longRun=rec.notes.slice();
    if(last.stalled)last.partial=true;
    rec.content=String(last.content||'');rec.state=last.stalled?'interrupted':'done';
    if(rec.state==='done'){rec.closed=true;clearTimeout(LR48.saving.get(rec.id));LR48.saving.delete(rec.id);lr48Drop(rec.id);}else lr48Journal(rec,last,true);
    return last;
  }
  rec.state='interrupted';rec.content=partial||rec.content;
  if(String(rec.content||'').trim()||String(rec.reasoning||'').trim())lr48Journal(rec,{content:rec.content,reasoningPlain:rec.reasoning},true);else lr48Drop(rec.id);
  if(err)throw err;
  if(last){last.partial=true;return last;}
  throw new Error('the model returned nothing');
}
/* Continue an interrupted answer from its journal: the same conversation, its own words, the task restated. */
async function lr48Continue(id,onUpdate,signal){
  const r=await IDB.get('lr48:'+id,null);if(!r)throw new Error('nothing saved under that id');
  const done=String(r.content||'');
  const msgs=(r.messages||[]).concat(done.trim()?[{role:'assistant',content:done},{role:'user',content:lr48Resume(r.task,done)}]:[]);
  const acc=await streamComplete({model:r.model,system:r.system||undefined,messages:msgs.length?msgs:[{role:'user',content:r.task||'Continue.'}]},
    (x,f)=>onUpdate&&onUpdate(Object.assign({},x,{content:kl45Join(done,String(x&&x.content||''))}),f),signal,'lr48:continue');
  const text=kl45Join(done,String(acc.content||''));
  r.content=text;r.state=acc.partial?'interrupted':'done';r.updated=Date.now();
  if(r.state==='done')await lr48Drop(id);else await lr48Put(r);
  return text;
}
/* At start: anything still marked running was cut off by a crash, a reload or a closed tab. */
async function lr48Recover(){
  const all=await lr48List();let n=0;
  for(const r of all)if(r.state==='running'){r.state='interrupted';r.notes=(r.notes||[]).concat('the page closed or reloaded while it was writing');await lr48Put(r);n++;}
  const open=all.filter(r=>r.state==='interrupted').length;
  if(open)try{toast(open+' interrupted answer'+(open>1?'s':'')+' saved — Local → Interrupted work to continue',6000);}catch(_){}
  lr48Render();return n;
}
async function lr48Render(){
  const host=$('#lr48');if(!host)return;
  const all=(await lr48List()).filter(r=>r.state!=='done');
  host.innerHTML=`<div class="card"><h3>Interrupted work</h3>
    <p class="help">Every character a model writes or reasons is saved as it arrives. An answer cut off by a stall, an error, a reload
      or a closed tab is kept here; <b>Continue</b> hands the model its own words and the task again, and the rest is joined on.
      Local models are also given a shorter conversation automatically when it would overflow their window, and re-prompted
      (twice at most) when they go quiet mid-answer.</p>
    ${all.length?all.map(r=>`<div class="ds-arow"><div><b>${esc(r.model)}</b>${r.label?' · '+esc(r.label):''}
        <div class="help" style="margin:2px 0 0">${new Date(r.updated||r.ts).toLocaleString()} · ${(r.content||'').length} characters${r.reasoning?' + '+r.reasoning.length+' reasoning':''}${(r.notes||[]).length?' · '+esc(r.notes.slice(-1)[0]):''}</div>
        <div class="mono help" style="margin:4px 0 0;white-space:pre-wrap;max-height:4.5em;overflow:hidden">${esc(String(r.task||'').slice(0,200))}</div></div>
      <button class="btn small" data-lr48c="${esc(r.id)}">Continue</button><button class="btn ghost small" data-lr48y="${esc(r.id)}">Copy</button>
      <button class="btn ghost small" data-lr48x="${esc(r.id)}" aria-label="Discard">✕</button></div>`).join('')
      :'<p class="help">Nothing interrupted.</p>'}
    <div id="lr48-out" class="mono help" style="white-space:pre-wrap;margin-top:8px;max-height:40vh;overflow:auto"></div></div>`;
  host.querySelectorAll('[data-lr48c]').forEach(b=>b.onclick=async()=>{const out=$('#lr48-out');b.disabled=true;
    try{const t=await lr48Continue(b.dataset.lr48c,x=>{if(out)out.textContent=String(x&&x.content||'');});if(out)out.textContent=t;toast('Continued — copy it from below');}
    catch(e){toast('✗ '+(e&&e.message||e),6000);}b.disabled=false;lr48Render();});
  host.querySelectorAll('[data-lr48y]').forEach(b=>b.onclick=async()=>{const r=await IDB.get('lr48:'+b.dataset.lr48y,null);
    try{await navigator.clipboard.writeText(String(r&&r.content||''));toast('Copied');}catch(_){const out=$('#lr48-out');if(out)out.textContent=String(r&&r.content||'');}});
  host.querySelectorAll('[data-lr48x]').forEach(b=>b.onclick=async()=>{await lr48Drop(b.dataset.lr48x);lr48Render();});
}
setTimeout(()=>{try{lr48Recover();}catch(_){}},1500);
