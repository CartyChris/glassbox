/* ═══════════════════ PASS 71 — agents: runs that survive, stops that stop, spending that counts ═══════════════════ */

/* ── what a call cost, when nobody says ──
   A provider that reports no tokens, a paid model with no listed price, and a call that was stopped half way all counted
   as free, so spending limits never saw them. */
/* PURE-ish. Price per token in and out, and whether it is a typical price because the provider lists none. */
function price71(model){
  const m=CATMAP.get(model);
  if(m&&sr70Billed(m,PROVIDERS.find(p=>p&&p.id===m._provider))){const t=SR70_GUESS[modelTier(model)]||SR70_GUESS.mid;return{pin:t[0],pout:t[1],guess:true};}
  return{pin:priceIn(model),pout:priceOut(model),guess:false};
}
/* Tokens in and out: the provider's count, or about four characters to a token. null when nothing came back. */
function use71(acc,messages){
  if(acc.usage)return acc.usage;
  const out=String(acc.content||'').length+String(acc.text||acc.reasoningPlain||acc.summary||'').length+(acc.toolCalls||[]).filter(Boolean).reduce((n,c)=>n+String(c.args||'').length,0);
  return out?{prompt_tokens:Math.ceil(msgChars(messages)/4),completion_tokens:Math.ceil(out/4)}:null;
}
function cost71(acc,model,messages){
  const u=use71(acc,messages);if(!u)return null;
  const p=price71(model),c=(u.prompt_tokens||0)*p.pin+(u.completion_tokens||0)*p.pout;
  if(!acc.usage){acc.use71=u;if(!c)return null;}
  if(c&&(p.guess||!acc.usage)){acc.costEst71=true;const s=typeof document!=='undefined'&&!SPILL54.hold&&$('#spendpill');if(s)s.title='Session spend. Part of it is an estimate: some calls were stopped, or their provider gave no figure.';}
  return c;
}
/* A call that broke or was stopped: what had already been written is paid for, so it is counted, once. */
function cost71Lost(acc,model,messages,e){
  const c=acc.cost!=null&&!acc._done71?acc.cost:cost71(acc,model,messages);if(!c||acc._done71)return;acc._done71=true;
  addSpend(c);try{if(e&&typeof e==='object')e.cost71=c;}catch(_){}
  const u=use71(acc,messages)||{};
  logEvent('call',{model,label:'stopped early',in:u.prompt_tokens||0,out:u.completion_tokens||0,cost:c,ms:0,ttft:0,ctx:acc.ctxChars||0,finish:'stopped'});
}

/* ── the session's spend, and the hard stop on it ── */
/* iOS reloads a page it has put aside, and the count went back to zero with it. It now lasts as long as the tab. */
function spend71Read(){try{return Math.max(0,+sessionStorage.getItem('gb.spend71')||0);}catch(_){return 0;}}
function spend71Keep(){if(SPILL54.hold)return;try{sessionStorage.setItem('gb.spend71',String(SESSION_SPEND));}catch(_){}}
/* PURE. Why a paid call may not start now, or ''. */
function limit71(spent,guard,paid){
  const g=Object.assign({},GUARD_DEFAULTS,guard||{}),max=+g.hardStop||0;
  return g.on&&max>0&&paid&&spent>=max?'Your spending limit is reached: $'+spent.toFixed(2)+' of $'+max.toFixed(2)+' this session. Raise it in Mission Control, Monitor, or reset the spend in Settings.':'';
}
function limit71Check(model){
  const p=price71(model),why=limit71(SESSION_SPEND,OPS.guard,p.pin>0||p.pout>0);
  if(why){const e=new Error(why);e.stopped71=true;throw e;}
}

/* ── every model call in flight can be stopped ── */
const FLIGHT71=new Map(),JOBS71=new Map(),STOP71={until:0};
function flight71(signal,opts,label){
  const ctl=new AbortController(),id={},up=()=>ctl.abort(),f={label:String(label||''),model:String(opts&&opts.model||''),at:Date.now(),ctl,stopped:false};
  if(signal){if(signal.aborted)ctl.abort();else signal.addEventListener('abort',up,{once:true});}
  if(Date.now()<STOP71.until){f.stopped=true;ctl.abort();}
  FLIGHT71.set(id,f);awake71();
  return{signal:ctl.signal,f,done(){FLIGHT71.delete(id);if(signal)signal.removeEventListener('abort',up);awake71();}};
}
function job71(label,stop){const id={};JOBS71.set(id,{label,stop,at:Date.now()});return()=>JOBS71.delete(id);}
/* Turns a Run button into its own Stop button while the run lasts. */
function stopBtn71(btn,label){
  const ctl=new AbortController(),html=btn.innerHTML,was=btn.onclick,off=job71(label,()=>ctl.abort());
  btn.disabled=false;btn.textContent='■ Stop';btn.onclick=()=>{ctl.abort();btn.disabled=true;btn.textContent='Stopping…';};
  return{signal:ctl.signal,end(){off();btn.onclick=was;btn.disabled=false;btn.innerHTML=html;}};
}
/* Stops everything that is running, and any call a loop tries to start in the next moment. Returns how many calls were cut. */
function stopAll71(){
  const n=FLIGHT71.size,safe=f=>{try{f();}catch(e){console.warn('[stop]',e);}};
  STOP71.until=Date.now()+1500;
  safe(()=>{if(FACTORY.on||FACTORY_BUSY)factoryStop();});
  [()=>relayAbort,()=>BOT_ABORT,()=>CALL71.ctl,()=>ASST_ABORT,()=>cnAbort,()=>cmpAbort,()=>trAbort,()=>labAbort,()=>S1_BENCH_ABORT,()=>HR_ABORT,()=>GENUI_ABORT,()=>CU_ABORT,()=>S1_ABORT,()=>EVO41_BUSY,()=>GAME53_RUN&&GAME53_RUN.ctl]
    .forEach(f=>safe(()=>{const c=f();if(c&&c.abort)c.abort();}));
  safe(()=>FLOW53_RUNNING.forEach(c=>c.abort()));safe(()=>CH_RUN71.forEach(a=>a.abort()));
  JOBS71.forEach(j=>safe(j.stop));
  FLIGHT71.forEach(f=>{f.stopped=true;f.ctl.abort();});
  return n;
}
/* The guardian found something wrong: loops that spend on their own stop, not just the relay. */
function guard71Stop(trip){
  if(relayAbort){if(RS)RS.guard71=trip.msg;relayAbort.abort();}
  if(FACTORY.on)factoryStop();if(BOT_ABORT)BOT_ABORT.abort();JOBS71.forEach(j=>{try{j.stop();}catch(e){console.warn('[stop]',e);}});
}
/* What is running now, beyond what jevRunning already knew. */
function running71(){
  const out=[],mins=t=>{const s=Math.round((Date.now()-t)/1000);return s<90?s+' s':Math.round(s/60)+' min';};
  if(FACTORY.on||FACTORY_BUSY){const it=FACTORY_Q.find(x=>x.state==='working');out.push({icon:'\u{1F3ED}',label:'Software factory',detail:it?it.title.slice(0,60)+', '+(FACTORY_STATIONS[it.redo71||it.station]||{}).label:'waiting for work'});}
  if(BOT_ABORT)out.push({icon:'\u{1F916}',label:'Bots',detail:'working on a goal'});
  FLOW53_RUNNING.forEach((c,id)=>{const fl=FLOW53.flows.find(x=>x.id===id);out.push({icon:'\u{1F500}',label:'Flow',detail:fl?fl.name:''});});
  JOBS71.forEach(j=>out.push({icon:'▶',label:j.label,detail:mins(j.at)}));
  FLIGHT71.forEach(f=>out.push({icon:'\u{1F4AC}',label:f.model.split('/').pop()||'Model call',detail:(f.label?f.label+', ':'')+mins(f.at)}));
  return out;
}
function run71HTML(list){
  const own=list.some(r=>r.label!=='Triggers');
  return (list.length?list.map(r=>`<div class="lx-line info"><span>${r.icon}</span><code><b>${esc(r.label)}</b> ${esc(r.detail||'')}</code></div>`).join('')
    :'<p class="help" style="margin:0">Nothing is running. Anything that starts, such as a relay, the factory or a single model call, appears here.</p>')+
    (own?'<div class="row" style="margin-top:10px"><button type="button" class="btn ghost" id="run71-stop">■ Stop everything</button></div>':'');
}
function run71Paint(){
  const el=$('#jev-running');if(!el||currentView()!=='jev'||document.hidden)return;
  const h=run71HTML(jevRunning());if(el._h71===h)return;el._h71=h;el.innerHTML=h;
}
function run71Click(e){
  if(!e.target.closest||!e.target.closest('#run71-stop'))return;
  const n=stopAll71();toast(n?'Stopped, with '+n+' model call'+(n===1?'':'s')+' cut off. Finished work is kept.':'Stopped. Finished work is kept.',3600);setTimeout(run71Paint,300);
}

/* ── a phone that locks cuts the connection, so the screen stays on while a model works ── */
const AWAKE71={lock:null,asking:false,timer:0,on:store.get('awake71',true)!==false};
async function awake71(){
  clearTimeout(AWAKE71.timer);
  const wl=typeof navigator!=='undefined'&&navigator.wakeLock;if(!wl)return;
  if(FLIGHT71.size&&AWAKE71.on){
    if(AWAKE71.lock||AWAKE71.asking||document.hidden)return;AWAKE71.asking=true;
    try{const l=await wl.request('screen');AWAKE71.lock=l;if(l.addEventListener)l.addEventListener('release',()=>{if(AWAKE71.lock===l)AWAKE71.lock=null;});}
    catch(_){/* low power mode and some browsers refuse; the run goes on */}finally{AWAKE71.asking=false;}
    if(!FLIGHT71.size)awake71();return;
  }
  /* a loop has short gaps between calls, so the lock outlasts them */
  AWAKE71.timer=setTimeout(()=>{if(FLIGHT71.size&&AWAKE71.on)return;const l=AWAKE71.lock;AWAKE71.lock=null;if(l)Promise.resolve(l.release()).catch(()=>{});},AWAKE71.on?20000:0);
}

/* ═══ Relay ═══ */
const RELAY71={saved:null,after:null,live:new Map(),q:Promise.resolve()};
/* PURE. What one call may cost: its own cap, or its share of what is left of the session cap. */
function relayShare71(cap,left,n){return +cap>0?Math.min(+cap,Math.max(0.0001,left/Math.max(1,n||1))):cap;}
const relayCap71=cap=>RS?relayShare71(cap,relayBudgetLeft(),RS.par71):cap;
const relayCapSays71=()=>'This relay has spent '+cash(RS?RS.spent:0)+' of its $'+(+$('#relay-cap').value).toFixed(2)+' cap. Raise the cap to go on.';
/* Watches a call while it writes. The cap is a stop, not a report after the fact. */
function relayTick71(key,a,model){
  if(!RS||!relayAbort||relayAbort.signal.aborted||!a)return;
  const p=price71(model);if(!p.pout)return;
  RELAY71.live.set(key,(String(a.content||'').length+thoughtOf(a).length)/4*p.pout+(a.ctxChars||0)/4*p.pin);
  let sum=RS.spent;RELAY71.live.forEach(v=>{sum+=v;});
  if(sum>+$('#relay-cap').value){RS.capHit71=true;relayAbort.abort();}
}
function relayLost71(e){if(!e||!e.cost71||e.seen71)return;try{e.seen71=true;}catch(_){}relaySpend(e.cost71);}
const relayCut71=(key,e)=>{RELAY71.live.delete(key);relayLost71(e);throw e;};
const relayWhy71=e=>(/Could not reach [^(]*|This device is offline[^(]*/.exec(String(e&&e.message||e))||[''])[0].trim()||relayDrop71(e);   // never got there: say that, not that it dropped
const relayDrop71=e=>/load failed|failed to fetch|network|connection/i.test(String(e&&e.message||e))?'The connection dropped. On a phone this happens when the screen locks or you switch apps.':String(e&&e.message||e);
function relayFail71(e){
  relayLost71(e);if(!RS)return;
  RS.cut71=!!RS.capHit71;
  if(RS.capHit71||(e&&e.name==='AbortError')||(relayAbort&&relayAbort.signal.aborted)){
    RS.why71=RS.capHit71?relayCapSays71():RS.guard71||'You stopped it.';setPhase(RS.capHit71?'Budget cap reached':'Stopped',RS.capHit71||RS.guard71?RS.why71:'');}
  else{RS.why71=relayWhy71(e);RS.cut71=true;setPhase('Stopped by a problem',RS.why71);toast('Relay stopped. '+RS.why71,6000);}
  RS.capHit71=false;RS.guard71='';
}
/* Kept in IndexedDB after the plan and after every round, so a reload loses at most the round in progress. */
function relayKeep71(state){
  if(!RS||SPILL54.hold)return;
  RS.cap71=+$('#relay-cap').value;if(ACTIVE_TASK)RS.taskId71=ACTIVE_TASK.id;
  let s=null;if(state!=='done')try{s=JSON.stringify({state,at:Date.now(),win:CH_WIN71,run:RS});}catch(e){console.warn('[relay] could not be kept',e);return;}
  RELAY71.q=RELAY71.q.then(()=>IDB.set('relay71',s)).then(ok=>{if(ok===false&&RELAY71.warned!==(RS&&RS.id)){RELAY71.warned=RS&&RS.id;toast('This relay cannot be kept if the page closes: browser storage is full or off.',5000);}}).catch(e=>console.warn('[relay]',e));
}
/* PURE. Any saved shape of a relay (a running one, an exported file, a History entry) as a session that can go on. */
function relayFrom71(j){
  const rounds=((j&&j.rounds)||[]).map((r,i)=>Object.assign({},r,{n:r.n||i+1,output:String(r.output||''),builderModel:r.builderModel||j.build||'',
    verdict:Object.assign({score:+r.score||0,pass:false},r.verdict||{}),runtimeErrors:r.runtimeErrors||r.errs||[]}));
  const last=rounds[rounds.length-1];
  return Object.assign({id:uid(),ts:nowISO(),perf:PERF.solid,studio:true,autofix:true,patch:false,shareRaw:true,shareSum:true,showJudge:false,tour:1,
      evolve:false,maxCycles:6,cycle:+(j&&j.cycles)||1,cycleStart:0,changelog:[],sprint:'',fragments:'',brief:null,lastErrors:last?last.runtimeErrors:[],arch:settings.archModel,build:settings.buildModel},
    j,{task:j.task||j.baseTask||'',baseTask:j.baseTask||j.task||'',spent:+j.spent||0,archAcc:j.archAcc||{text:'',summary:'',details:[]},rounds,done:false,directorPause:false,capHit71:false,par71:1});
}
/* PURE. Older sessions keep their best and last round in full; the rest keep their scores. Newest first. */
function relayTrim71(list,max){
  let used=0;return (list||[]).map(r=>{
    const size=JSON.stringify(r).length;if(used+size<=max){used+=size;return r;}
    const rs=r.rounds||[],best=rs.reduce((b,x,i)=>x.score>(rs[b]||{score:-1}).score?i:b,0);
    const t=Object.assign({},r,{rounds:rs.map((x,i)=>i===best||i===rs.length-1||!x.output?x:Object.assign({},x,{output:'',cut71:true}))});
    used+=JSON.stringify(t).length;return t;});
}
/* Puts a session on the page. */
function relayShow71(run){
  resetRelay();RS=run;
  const set=(id,v)=>{const el=$(id);if(el&&v!=null)el.value=v;};
  set('#relay-task',RS.baseTask);const pk=Object.keys(PERF).find(k=>RS.perf&&PERF[k].score===RS.perf.score);if(pk)set('#relay-perf',pk);
  if(RS.cap71){set('#relay-cap',RS.cap71);$('#relay-capval').textContent=(+$('#relay-cap').value).toFixed(2);}
  ACTIVE_TASK=RS.taskId71?TASKS.find(t=>t.id===RS.taskId71&&t.satisfied==null)||null:null;
  $('#relay-statuscard').style.display='block';
  if(RS.brief){const el=document.createElement('div');$('#relay-brief').appendChild(el);el.className='card';
    el.innerHTML=`<h3>Brief</h3><details class="dd"><summary>Read the brief</summary><div class="ddb"><pre class="out">${esc(RS.brief)}</pre></div></details>`;}
  RS.rounds.forEach(r=>{const d=document.createElement('div');d.className='round';$('#relay-rounds').appendChild(d);renderRound(d,r);});
  renderChangelog();updateHUD();
  $('#relay-step').disabled=false;$('#relay-export').disabled=false;$('#relay-delta').disabled=!((RS.traceLog||[]).length>1);
  setPhase('Ready to go on',RS.rounds.length+' round'+(RS.rounds.length===1?'':'s')+' restored');relayBack71();
}
/* The card that says where a relay stopped and carries on from there. */
function relayBack71(){
  relayLive71();
  const el=$('#relay-back71');if(!el)return;
  const sv=RELAY71.saved,r=RS||(sv&&sv.run);
  if(!r||relayAbort||r.done){el.innerHTML='';return;}
  const n=(r.rounds||[]).length,best=n?Math.max(...r.rounds.map(x=>(x.verdict&&x.verdict.score)||0)):0;
  const why=!RS&&sv.state==='running'?'The page closed while it was working.':r.why71||'';
  el.innerHTML=`<div class="card back71"><h3>This relay is not finished</h3><p class="b71-t">${esc((r.baseTask||r.task||'').slice(0,160))}</p>
    <p class="help">${esc((why?why+' ':'')+(n?n+' round'+(n===1?' is':'s are')+' done, best score '+best+'.':r.brief?'The plan is done.':'It had not finished planning.')+' '+cash(r.spent||0)+' spent.'+(r.brief&&r.perf?' Continue runs up to '+relayLeft71(r)+' more, within the cap.':''))}</p>
    <div class="row"><button type="button" class="btn" id="b71-go">Continue</button>${RS?'':'<button type="button" class="btn ghost" id="b71-open">Look at it first</button>'}
      <button type="button" class="btn ghost" id="b71-drop">Discard</button></div></div>`;
  $('#b71-go').onclick=()=>relayContinue71();
  const o=$('#b71-open');if(o)o.onclick=()=>relayShow71(relayFrom71(sv.run));
  $('#b71-drop').onclick=()=>{if(!n||confirm('Discard this unfinished relay? Its finished rounds stay in History.'))relayClear71();};
}
/* PURE-ish. Rounds Continue may still run: what is left of this set, or a new set. */
function relayLeft71(r){const loop=Object.assign({},LOOP_DEFAULTS,OPS.loop||{}),max=loop.on?loop.maxRounds:r.perf.rounds,n=(r.rounds||[]).length-(r.cycleStart||0);return n>0&&n<max?max-n:max;}
function relayLive71(){const on=!!relayAbort,b=$('#relay-stop71');if(b)b.hidden=!on;}
function relayFocus71(){relayBack71();const c=$('#relay-statuscard');if(c&&c.scrollIntoView)try{c.scrollIntoView({block:'start',behavior:'smooth'});}catch(_){}}
function relayClear71(){RELAY71.saved=null;resetRelay();RELAY71.q=RELAY71.q.then(()=>IDB.set('relay71',null)).catch(e=>console.warn('[relay]',e));relayBack71();}
/* Reset used to leave the run going, and paying, with nothing on the page to stop it. */
function relayReset71(){
  if(!relayAbort)return relayClear71();
  if(!confirm('Stop this relay and clear the page? Its finished rounds stay in History.'))return;
  RELAY71.after=relayClear71;relayAbort.abort();
}
function relayEnd71(){relayAbort=null;RELAY71.live.clear();const f=RELAY71.after;RELAY71.after=null;if(f)f();else relayBack71();}
async function relayContinue71(){
  if(relayAbort)return toast('This relay is already running.');
  if(!RS&&RELAY71.saved)relayShow71(relayFrom71(RELAY71.saved.run));
  if(!RS)return;
  if(relayBudgetLeft()<=0)return toast(relayCapSays71(),6000);
  const loop=Object.assign({},LOOP_DEFAULTS,OPS.loop||{}),max=loop.on?loop.maxRounds:RS.perf.rounds,n=RS.rounds.length-(RS.cycleStart||0);
  RS.keep71=n>0&&n<max?RS.cycleStart||0:null;RS.done=false;RS.directorPause=false;RS.why71='';RS.cut71=false;
  $('#relay-start').disabled=true;$('#relay-stop').disabled=false;$('#relay-step').disabled=true;
  relayAbort=new AbortController();relayFocus71();
  try{
    if(!RS.brief)await architectPlan();else if(RS.step71==='evolve')await architectEvolve();
    relayKeep71('running');if(RS.directorPause)await waitForDirector();
    await runCycles();
  }catch(e){relayFail71(e);}
  finishRelay();
}
/* What this run built goes to Creations: once, updated by later rounds, and only when it built something. */
function relayFile71(){
  const last=RS.rounds[RS.rounds.length-1];if(!last||(!RS.studio&&!/={2,}\s*FILE:|<html|<!doctype/i.test(last.output)))return;
  const files=parseFiles(last.output);if(!Object.keys(files).length)return;
  const sig=JSON.stringify(files),score=last.verdict?last.verdict.score:null,old=RS.made71&&CREATIONS.find(c=>c.id===RS.made71.id);
  if(old&&JSON.stringify(old.files)===RS.made71.sig){
    Object.assign(old,{files,fileNames:Object.keys(files),entry:pickEntry(files),bytes:Object.values(files).reduce((a,s)=>a+s.length,0),score});saveCreations();RS.made71.sig=sig;}
  else if(!old||JSON.stringify(old.files)!==sig){
    const c=creationSave({title:(RS.baseTask||RS.task||'Untitled').slice(0,70),type:creationTypeOf(files,RS.projType),files,entry:pickEntry(files),taskId:ACTIVE_TASK&&ACTIVE_TASK.id,score});RS.made71={id:c.id,sig};}
  renderCreations&&renderCreations();
}

/* ═══ History: go on, run again, take one with you ═══ */
const HIST71={lab:'lab',compare:'compare',council:'council'};
function hist71Acts(x){
  const b=(k,t)=>` <button type="button" class="btn ghost small" data-h71="${k}" data-id="${esc(x.id)}">${t}</button>`;
  return (x.type==='relay'?(x.done?'':b('go','Continue'))+b('again','Run again'):HIST71[x.type]?b('use','Use this prompt again'):'')+b('dl','Download');
}
/* PURE. One run as text a person can read anywhere. */
function hist71Text(x){
  const s=(t,v)=>v?'\n\n## '+t+'\n\n'+v:'';
  return '# '+(x.model||'Run')+'\n\n'+String(x.ts||'').slice(0,16).replace('T',' ')+(x.cost!=null?', '+money(x.cost):'')+s('Prompt',x.prompt)+s('Answer',x.answer)+s('Reasoning',x.text)+s('Reasoning summary',x.summary)+'\n';
}
function hist71Do(k,id){
  const rel=getRelays().find(x=>x.id===id),x=rel||getRuns().find(y=>y.id===id);if(!x)return;
  if(k==='dl')return rel?downloadJSON('glassbox-relay-'+x.id+'.json',x):downloadText('glassbox-run-'+x.id+'.md',hist71Text(x));
  if(k==='use'){if(pickers.lab)pickers.lab.set(x.model);$('#lab-prompt').value=x.prompt||'';go('lab');planLine();return toast('Ready in Reason Lab. Press Run when you want it.',3000);}
  if(relayAbort)return toast('A relay is running. Stop it first.',3000);
  if(k==='again'){relayClear71();$('#relay-task').value=x.task||'';if(x.arch)pickers.relayArch.set(x.arch);if(x.build)pickers.relayBuild.set(x.build);go('relay');return toast('The task and both models are filled in. Press Run relay when you want it.',3600);}
  const sv=RELAY71.saved;go('relay');relayShow71(relayFrom71(sv&&sv.run.id===id?sv.run:x));
}

/* ═══ Software factory ═══ */
const FC71={ctl:null};
const FC71_DOCS={
  product:'Write the product design for this work item: who it is for, what they can do once it exists, what is out of scope, and 3 to 6 checks a person can do to see that it works. Plain words, under 300 words. No code.',
  arch:'Write the architecture for this work item: the parts, what each is responsible for, what data they hold and how they talk to each other, and the decisions that are expensive to change later. Name what it must fit in with. Under 350 words. No code.'};
const fcSig71=()=>FC71.ctl?FC71.ctl.signal:null;
const fcPlan71=st=>/^(product|arch|program|slices)$/.test(st);
/* PURE. The station to run next: the one that was cut off or failed, else the one after the last finished. */
function fcNext71(it){return it.redo71||nextStation(it);}
/* PURE. The files an item has so far. Items from before this pass hold replies joined together; the newest code wins. */
function fcFiles71(code){
  const t=String(code||'');if(!t.trim())return{};
  if(/^[=\-]{2,}\s*FILE:/m.test(t))return parseFiles(t);
  const f=[...t.matchAll(/```[a-z0-9]*[ \t]*\n([\s\S]*?)\n\s*```/gi)].pop();
  return{'index.html':(f?f[1]:t).trim()+'\n'};
}
/* PURE. A reply laid over what was there: a file it returns replaces the old one, the others stay. */
function fcMerge71(code,reply){const add=fcFiles71(reply);return Object.keys(add).length?filesToText(Object.assign(fcFiles71(code),add)):String(code||'');}
/* PURE. Oldest first, and the one being worked on before any other. */
function fcPick71(q){const l=(q||[]).slice().reverse();return l.find(x=>x.state==='working')||l.find(x=>x.state==='queued')||null;}
/* Runs the built page out of sight, in a sealed frame, and returns what broke. null when there is no page to run. */
async function fcRun71(files){
  const entry=pickEntry(files);if(!entry||!/\.html?$/i.test(entry))return null;
  const errs=[],f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts');f.setAttribute('aria-hidden','true');f.tabIndex=-1;
  f.style.cssText='position:fixed;left:-9999px;top:0;width:390px;height:700px;border:0';
  const on=e=>{if(e.source===f.contentWindow&&e.data&&e.data.__fc71&&errs.length<12)errs.push(String(e.data.__fc71).slice(0,300));};
  const shim='<'+'script>(function(){var s=function(m){parent.postMessage({__fc71:String(m)},"*")};addEventListener("error",function(e){if(e.message)s(e.message+" (line "+e.lineno+")")});addEventListener("unhandledrejection",function(e){s("Unhandled promise rejection: "+(e.reason&&e.reason.message||e.reason))})})()<\/script>';
  addEventListener('message',on);
  try{f.srcdoc=shim+inline71(files[entry],files,entry);document.body.appendChild(f);await sleep(2200);}
  finally{removeEventListener('message',on);f.remove();}
  return errs;
}
async function fcDoc71(it,st,m){
  const acc=await streamComplete({model:m,maxTokens:1500,_view:'factory',messages:[{role:'system',content:FC71_DOCS[st]},
    {role:'user',content:it.title+(it.notes?'\n\n'+it.notes:'')+(st==='arch'&&it.artifacts.product?'\n\nPRODUCT DESIGN\n'+it.artifacts.product:'')}]},null,fcSig71(),'factory-'+st);
  it.cost+=acc.cost||0;FACTORY.spent+=acc.cost||0;
  const t=String(acc.content||'').trim();if(!t)throw new Error('the model returned nothing');return t;
}
async function fcBuild71(it,m){
  const a=it.artifacts,slice=it.slices[it.sliceIdx],files=fcFiles71(a.code),has=Object.keys(files).length,pd=a.program&&a.program.callstack?a.program:null;
  const ctx=await skillRoutedContext(it.title,m);
  const sys=ctx.text+(a.product?'\n\nPRODUCT DESIGN\n'+a.product:'')+(a.arch?'\n\nARCHITECTURE\n'+a.arch:'')+
    (pd?'\n\nPROGRAM DESIGN, build to this shape:\n'+pd.callstack+'\nSignatures:\n'+(pd.signatures||[]).join('\n'):'')+(it.notes?'\n\n'+it.notes:'')+
    '\n\nWrite complete code. No placeholders, no "rest unchanged". Output only files, each in this exact format:\n===FILE: index.html===\n<file contents>\n'+
    'Prefer one self-contained index.html unless the work needs more files. Return every file you change in full; a file you do not return stays as it is.';
  const usr=(slice?'SLICE '+(it.sliceIdx+1)+' of '+it.slices.length+': '+slice.title+'\nVerified by: '+slice.verify+'\n\nTHE WHOLE ITEM: '+it.title:it.title)+
    (has?'\n\nTHE FILES SO FAR\n'+filesToText(files).slice(0,90000):'')+(it.fix71?'\n\nFIX THESE FIRST\n'+it.fix71:'');
  const acc=await streamComplete({model:m,maxTokens:8000,_view:'factory',messages:[{role:'system',content:sys},{role:'user',content:usr}]},null,fcSig71(),'factory-build');
  it.cost+=acc.cost||0;FACTORY.spent+=acc.cost||0;
  if(!String(acc.content||'').trim())throw new Error('the model returned nothing');
  a.code=fcMerge71(a.code,acc.content);
  flog(it.id,'build',`built ${Object.keys(fcFiles71(a.code)).join(', ')}${slice?` for slice ${it.sliceIdx+1}`:''}`,'good');
}
/* Back to Build with what was wrong. Stops for the person after two in a row, and after five whatever the setting. */
function fcBack71(it,st,why){
  it.fix71=why;it.redo71='build';it.fails71=(it.fails71||0)+1;
  if((FACTORY.pauseOnFail&&it.fails71>=2)||it.fails71>=5){
    it.state='awaiting';it.wait71='check';it.err71=why.split('\n')[0].replace(/^- /,'');
    flog(it.id,st,it.fails71+' failed checks in a row, so it stops for you','warn');
    notify2('attention','Factory needs you',it.fails71+' failed checks on: '+it.title,{view:'factory'});}
}
/* One station per tick, so it can be watched and steered between steps. `once` runs one station with the line stopped. */
async function factoryTick(once){
  if(FACTORY_BUSY||(!FACTORY.on&&once!==true))return;
  if(FACTORY.spent>=FACTORY.budget){
    flog('','','budget cap '+money(FACTORY.budget)+' reached, so the factory is paused. Raise the cap or start a new count.','bad');
    if(FACTORY.on){factoryStop();notify2('budget','Factory paused','budget cap reached',{view:'factory'});}
    fcSync71();return;
  }
  const it=fcPick71(FACTORY_Q);if(!it)return;
  FACTORY_BUSY=true;FC71.ctl=new AbortController();
  if(it.artifacts.program&&!it.artifacts.program.callstack)delete it.artifacts.program;   // an older build stored "approved by you" here
  let st=null;
  try{
    it.state='working';
    if(it.interject){
      flog(it.id,it.station,'steering taken: '+it.interject,'warn');
      it.notes=(it.notes?it.notes+'\n':'')+'USER STEERING: '+it.interject;it.interject='';
      if(it.wait71==='approve'&&fcPlan71(it.station))it.redo71=it.station;   // the plan you were asked about is redone with what you said
    }
    it.wait71='';it.err71='';
    st=fcNext71(it);
    if(!st){it.state='done';flog(it.id,'ship','shipped','good');return;}
    /* written down before the work starts, so a reload or a stop runs this station again instead of skipping it */
    it.station=st;it.redo71=st;
    const m=FACTORY.buildModel||settings.buildModel,t0=Date.now();
    flog(it.id,st,`${FACTORY_STATIONS[st].label} started`,'info');
    if(st==='product'||st==='arch'){it.artifacts[st]=await fcDoc71(it,st,m);flog(it.id,st,`${FACTORY_STATIONS[st].label} written`,'good');}
    else if(st==='program'){
      const pd=await programDesign(it,m);if(!pd||!pd.callstack)throw new Error('program design returned nothing usable');
      it.artifacts.program=pd;flog(it.id,st,`call stack drafted, ${(pd.types||[]).length} type(s), ${(pd.signatures||[]).length} signature(s)`,'good');
    }else if(st==='slices'){
      const sl=await verticalSlices(it,m);if(!sl||!sl.length)throw new Error('slicing returned nothing usable');
      it.slices=sl;it.artifacts.slices=sl;it.sliceIdx=0;flog(it.id,st,`${sl.length} vertical slice(s)`,'good');
    }else if(st==='build')await fcBuild71(it,m);
    else if(st==='review'){
      const rv=await factoryReview(it,it.artifacts.code||'',FACTORY.reviewModel);
      if(rv.blocking.length===1&&rv.blocking[0].what==='review failed')throw new Error(rv.blocking[0].why);   // no review happened: that is not a verdict
      it.reviews.push(rv);if(it.reviews.length>12)it.reviews.shift();it.artifacts.review=rv;
      flog(it.id,st,`${rv.verdict.toUpperCase()}${rv.blocking.length?`, ${rv.blocking.length} blocking`:''}`,rv.verdict==='pass'?'good':'bad');
      if(rv.verdict==='fail'){fcBack71(it,st,rv.blocking.map(b=>`- ${b.what} (${b.where}): ${b.why}`).join('\n')||'- '+(rv.notes||'the reviewer did not say why'));it.tries71=0;return;}
    }else if(st==='test'){
      const errs=await fcRun71(fcFiles71(it.artifacts.code));
      flog(it.id,st,!errs?'no page in this change, so nothing was run':errs.length?`${errs.length} runtime error(s): ${errs[0]}`:'the page ran with no errors',errs&&errs.length?'bad':'good');
      if(errs&&errs.length){fcBack71(it,st,errs.map(e=>'- This error appeared when the page ran: '+e).join('\n'));it.tries71=0;return;}
    }else if(st==='ship'){
      it.fails71=0;
      if(it.slices.length&&it.sliceIdx<it.slices.length-1){
        it.sliceIdx++;it.station='slices';it.redo71='';it.fix71='';
        flog(it.id,st,`slice ${it.sliceIdx} shipped, starting slice ${it.sliceIdx+1}`,'good');return;
      }
      it.state='done';fcShip71(it,m);
    }
    it.redo71='';it.tries71=0;if(st==='review')it.fix71='';
    if(FACTORY_STATIONS[st].human&&(FACTORY.humanGates||[]).includes(st)){
      it.state='awaiting';it.wait71='approve';
      flog(it.id,st,`waiting for you: read the ${FACTORY_STATIONS[st].label.toLowerCase()}, then approve it or steer it`,'warn');
      notify2('attention','Factory needs you',`${FACTORY_STATIONS[st].label}: ${it.title}`,{view:'factory'});
    }
  }catch(e){
    const msg=String(e&&e.message||e);if(e&&e.cost71){it.cost+=e.cost71;FACTORY.spent+=e.cost71;}
    if(fcSig71()&&fcSig71().aborted){it.state='queued';flog(it.id,st,'stopped. It starts again from this station.','warn');}
    else{
      it.tries71=(it.tries71||0)+1;it.err71=relayWhy71(e);
      if(it.tries71<3&&/load failed|failed to fetch|network|HTTP (429|5\d\d)|no answer within/i.test(msg)){it.state='queued';flog(it.id,st,'did not get through, trying again: '+it.err71,'warn');}
      else{it.state='awaiting';it.wait71='retry';flog(it.id,st,'station failed: '+it.err71,'bad');notify2('attention','Factory needs you',`${(FACTORY_STATIONS[st]||{}).label||'A station'} failed: ${it.title}`,{view:'factory'});}
    }
  }finally{FACTORY_BUSY=false;FC71.ctl=null;saveFactory();if(currentView()==='factory')renderFactory();}
}
function fcShip71(it,m){
  const files=fcFiles71(it.artifacts.code);
  if(Object.keys(files).length){
    creationSave({title:it.title.slice(0,70),type:creationTypeOf(files),files,entry:pickEntry(files),notes:'From the software factory'});
    try{applyToStudio(filesToText(files));}catch(e){console.warn('[factory] Studio',e);}
  }
  flog(it.id,'ship','shipped. It is in Studio and in Creations.','good');
  notify2('done','Factory shipped',it.title,{view:'factory'});
  /* Self-improvement runs on shipped items, not on a clock: judge the last change first, then propose the next. */
  FACTORY.shippedSince=(FACTORY.shippedSince||0)+1;
  if(FACTORY.selfImprove&&FACTORY.shippedSince>=(FACTORY.improveEvery||6)){
    FACTORY.shippedSince=0;factoryJudgeTune();
    factoryImprove().then(r=>{if(r&&r.ok&&currentView()==='factory')renderFactory();});
  }
  const g=GRAPH_ACTIVE||(GRAPHS[0]&&GRAPHS[0].id);
  if(g)graphLearnFromRun(g,{task:it.title,outcome:'passed',steps:FACTORY_ORDER.filter(s=>!FACTORY_SIZES[it.size].skip.includes(s)),model:m});
}
/* The line runs in one window. A second one used to start it too, and every station was paid for twice. */
async function fcBoot71(){
  const there=async()=>!!FACTORY.win71&&FACTORY.win71!==CH_WIN71&&(await chAlive71()).includes('gb71:'+FACTORY.win71);
  if(await there()){await sleep(2000);if(await there()){FACTORY.on=false;fcSync71();return false;}}   // asked twice: a page that is just closing still holds its name
  if(FACTORY.on)factoryStart();return true;
}
function fcSync71(){const b=$('#fc-start');if(b)b.textContent=FACTORY.on?'■ Stop the line':'▶ Start the line';}
/* Unfinished first, then the newest finished, and it says when some are not shown. */
function fcShown71(){return FACTORY_Q.filter(x=>x.state!=='done').concat(FACTORY_Q.filter(x=>x.state==='done').slice(0,12)).slice(0,60);}
function fcSays71(it){
  const L=(FACTORY_STATIONS[it.redo71||it.station]||{}).label||'';
  const t=it.state==='awaiting'?(it.wait71==='approve'?'Waiting for you to approve the '+L.toLowerCase()+' below.':it.wait71==='check'?'It failed its checks '+it.fails71+' times. '+(it.err71||''):it.wait71==='retry'?L+' did not work. '+(it.err71||''):'Waiting for you.')
    :it.state==='working'?(FACTORY_BUSY?L+' is running.':FACTORY.on?L+' is next.':'Paused at '+L+'.'):it.state==='queued'&&it.redo71?'Starts again at '+L+'.':'';
  const doc=(k,n)=>it.artifacts[k]&&it.artifacts[k]!=='approved by you'?`<details${it.wait71==='approve'&&it.station===k?' open':''}><summary>${n}</summary><div class="help fc71-doc">${esc(it.artifacts[k])}</div></details>`:'';
  return (t?`<p class="help fc71-says">${esc(t)}</p>`:'')+doc('product','Product design')+doc('arch','Architecture');
}
function fcActs71(it){
  const b=(k,t,c)=>`<button type="button" class="btn small${c||' ghost'}" data-fc71="${k}" data-id="${esc(it.id)}">${t}</button>`;
  return (it.state==='awaiting'?(it.wait71==='retry'?b('retry','Try again',''):it.wait71==='check'?b('retry','Try again','')+b('accept','Accept it as it is'):`<button class="btn small fc-approve" data-id="${esc(it.id)}">Approve &amp; continue</button>`):'')+
    (it.artifacts.code?b('studio','Open in Studio')+b('dl','Download'):'')+b('drop','Remove');
}
function fcDo71(k,id){
  const it=factoryItem(id);if(!it)return;
  if(k==='retry'){it.state='queued';it.wait71='';it.fails71=0;it.tries71=0;flog(id,it.redo71||it.station,'trying again','info');}
  else if(k==='accept'){it.state='queued';it.wait71='';it.redo71='';it.fix71='';it.fails71=0;flog(id,it.station,'accepted by you as it is','good');}
  else if(k==='studio'){const f=fcFiles71(it.artifacts.code);if(applyToStudio(filesToText(f))){go('studio');runPreview();}return;}
  else if(k==='dl'){const f=fcFiles71(it.artifacts.code),n=Object.keys(f);return downloadText(n.length===1?n[0]:'factory-'+it.id+'.txt',n.length===1?f[n[0]]:filesToText(f));}
  else if(k==='drop'){
    if(it.state==='working'&&FACTORY_BUSY)return toast('It is being worked on. Stop the line first.',3000);
    if(!confirm('Remove “'+it.title.slice(0,80)+'” from the line?'+(it.artifacts.code&&it.state!=='done'?' Its unfinished code goes with it.':'')))return;
    FACTORY_Q=FACTORY_Q.filter(x=>x.id!==id);}
  saveFactory();renderFactory();
  if((k==='retry'||k==='accept')&&!FACTORY.on)toast('Ready. Press Start the line to go on.',2600);
}
/* Approving a plan moves on. Approving a station that never ran (items from before this pass) runs it. */
function fcApprove71(it){
  if(fcPlan71(it.station)&&!FACTORY_SIZES[it.size].skip.includes(it.station)&&(!it.artifacts[it.station]||it.artifacts[it.station]==='approved by you')){delete it.artifacts[it.station];it.redo71=it.station;}
  it.wait71='';it.fails71=0;
}

/* ═══ Bots, Ultracode, Mixture of Agents, agent mode ═══ */
const CALL71={ctl:null};
/* PURE. Calls a step may still use: the last one is kept for putting the parts together, or everything before it is wasted. */
function uc71Left(calls,max,label){return max-calls-(/^(plan|worker|skeptic|repair)/.test(label)?1:0);}
/* Checkpoint of an agent run after each step: its files, what it did and what it cost. */
const carry71More=(was,now)=>was&&now?(was.slice(0,2600)+'\n'+now).slice(0,5200):now||was||'';
function agent71Save(c,slot,text,s,was){
  c.vfs41=s.vfs;c.live71=carry71More(was,carry42(s));slot.cost=s.cost;slot.agentTask={prompt:text,status:'interrupted',steps:s.trace.length,more71:true};saveAChats();
}
/* How it ended. A run that broke or was stopped can go on; a plain new message still starts fresh. */
function agent71End(c,slot,r,was){
  delete c.live71;c.hold71='';
  const did=(r.trace||[]).some(s=>s.kind&&s.obs);
  if((r.status==='error'||r.status==='aborted')&&(did||was)){c.hold71=carry71More(was,did?carry42(r):'');slot.agentTask.more71=true;}
}
function agent71Cont(){const c=achat();if(c&&c.hold71){c.carry42=c.hold71;c.hold71='';}}
/* After a reload nothing is running, so an agent message still marked as working was cut off. */
function agent71Mend(list){
  let n=0;(list||[]).forEach(c=>(c.msgs||[]).forEach(m=>{
    if(!m||!m.streaming||!m.agentTask||m.agentTask.status!=='interrupted')return;
    m.streaming=false;const k=m.agentTask.steps;m.error='The page closed while this was running. '+(!k?'What was done before is':k===1?'The finished step and its files are':k+' finished steps and their files are')+' kept.';
    c.cost=(c.cost||0)+(m.cost||0);   // it is added to the chat only when a run ends
    if(c.live71){c.hold71=c.live71;delete c.live71;}n++;}));
  return n;
}

/* ═══ the activity record ═══ */
/* PURE. What is kept of the run list: one still open is kept too, as it stands. It used to be dropped, so a reload within
   two minutes of an agent's last step erased that run from Replay. */
function hub71Keep(runs,n){
  return (runs||[]).slice(-n).map(r=>Object.assign({},r,{steps:(r.steps||[]).slice(-300),status:r.status!=='running'?r.status:r.errors&&r.errors>=r.calls?'failed':'done'}));
}
let HUB71_T=0;
function hub71Soon(){if(!HUB71_T)HUB71_T=setTimeout(()=>{HUB71_T=0;hub71Now();},5000);}
function hub71Now(){if(SPILL54.hold||!RUNS53.length)return;IDB.set('runs53',hub71Keep(RUNS53,HUB53.keep)).then(ok=>{if(ok===false)console.warn('[hub53] could not keep the run history (storage full)');});}

/* ═══ YOLO and autoresearch ═══ */
function yolo71Keep(o){if(!SPILL54.hold&&(o.artifact||'').length<400000)store.set('yolo71',Object.assign({ts:nowISO()},o));}
function yolo71Show(r,title){
  const el=$('#sk-yolo-out');if(!el||!r||!r.artifact)return;
  el.innerHTML=`<p class="help">${esc(title)}</p><textarea rows="12" aria-label="What the run made">${esc(r.artifact)}</textarea><div class="row"><button type="button" class="btn small ghost" id="yolo71-dl">Download</button></div>`;
  $('#yolo71-dl').onclick=()=>downloadText('yolo-result.txt',r.artifact);
}
/* A setting being tried out is written down first; if the page closes in the middle, the old value comes back. */
function rsi71Undo(){
  const t=store.get('rsi71',{});if(!t||!t.key)return'';
  setOPS(Object.assign({},OPS,{[t.key]:t.prev===undefined||t.prev===null?DEFAULT_OPS[t.key]:t.prev}));store.set('rsi71',{});return t.key;
}

/* ═══ start-up ═══ */
const POP71=typeof location!=='undefined'&&/(?:^|[#&])pop=/.test(location.hash||'');
async function agents71Boot(){
  const pop=POP71;   // a tab opened in its own window: the work it finds is still running in the other one
  const safe=(n,f)=>{try{return f();}catch(e){console.warn('[agents71] '+n,e);}};
  safe('spend',()=>{$('#spendtext').textContent=money(SESSION_SPEND);});
  safe('tuning',()=>{const k=pop?'':rsi71Undo();if(k)toast('Autoresearch was cut off, so the setting it was trying ('+k+') is back to what it was.',6000);});
  safe('yolo',()=>{const y=store.get('yolo71',{});if(y.artifact)yolo71Show(y,'From your last YOLO run: '+String(y.objective||'').slice(0,120));});
  safe('wiring',()=>{
    const a=$('#set-awake71');if(a){a.checked=AWAKE71.on;a.onchange=()=>{AWAKE71.on=a.checked;store.set('awake71',a.checked);awake71();};}
    const s=$('#relay-stop71');if(s)s.onclick=()=>relayAbort&&relayAbort.abort();
    document.addEventListener('click',run71Click);
    document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-h71]');if(b)hist71Do(b.dataset.h71,b.dataset.id);});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)hub71Now();else awake71();});
    addEventListener('pagehide',hub71Now);
    everyMs('run71',run71Paint,2000);
  });
  if(!pop)try{
    const raw=await IDB.get('relay71',null),sv=typeof raw==='string'?JSON.parse(raw):null;
    const away=!!sv&&sv.state==='running'&&!!sv.win&&sv.win!==CH_WIN71&&(await chAlive71()).includes('gb71:'+sv.win);   // another window is working on it now
    if(sv&&sv.run&&!away&&!RS&&!relayAbort){
      RELAY71.saved=sv;relayBack71();
      /* filed and said once: it used to come back to History at every start, also after it was deleted there */
      if(sv.state==='running'&&!sv.told71){
        if((sv.run.rounds||[]).length)saveRelay(relayFrom71(sv.run));
        toast('Your last relay was cut off. Open Relay to continue it.',5000);
        sv.told71=1;IDB.set('relay71',JSON.stringify(sv)).catch(e=>console.warn('[relay]',e));}
    }
  }catch(e){console.warn('[relay] the unfinished relay could not be read',e);}
}
