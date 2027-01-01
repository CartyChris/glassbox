/* ═══════════════════ PASS 71 — CHATS THAT DO NOT LOSE WHAT YOU TYPED, SENT OR PAID FOR ═══════════════════
   · a turn is saved when it is sent and journaled while it is written, so a closed page or a locked phone costs nothing
   · every chat keeps its own unsent text and attachments; Stop and Send belong to the chat on screen
   · Try again keeps the answer it replaces; Edit and resend brings the attachments back
   · two windows put their chats together instead of overwriting each other
   · long chats draw their newest messages first; old chats are found by what was said in them */
const CH_RUN71=new Map();                                   // chat id → the AbortController of the turn it is running
const CH_WIN71=Math.random().toString(36).slice(2,10);      // this page load
const CH_LAST71=c=>{const m=c&&c.msgs&&c.msgs[c.msgs.length-1];return String((m&&m.ts)||(c&&c.ts)||'');};

/* ── one run per chat ── */
const chBusy71=c=>!!c&&CH_RUN71.has(c.id)&&!CH_RUN71.get(c.id).signal.aborted;
function chRun71Start(c,run){
  const a=new AbortController();ASST_ABORT=a;CH_RUN71.set(c.id,a);if(run){run.c=c;run.abort=a;}
  if(c===achat())CH_CFG71.set(c,{cfg:asstCfg(),mode:ASST.mode});
  saveAChats();chLive71(true);send40Sync();return a;                     /* Stop is there at once, not only when the first word has come */
}
/* A turn keeps the model and the mode it was sent with, whatever chat or mode is opened while it runs. */
const CH_CFG71=new WeakMap();
const chCfg71=c=>(CH_CFG71.get(c)||{}).cfg||asstCfg();
function chSys71(c){
  const r=CH_CFG71.get(c);if(!r)return asstSystem();const was=[ACHAT,ASST.mode];
  ACHAT=c.id;ASST.mode=r.mode;try{return asstSystem();}finally{ACHAT=was[0];ASST.mode=was[1];}
}
/* Approvals and subagents started next belong to this chat, so its Stop reaches them too. */
function chMine71(c){const a=c&&CH_RUN71.get(c.id);if(a)ASST_ABORT=a;}
/* What a call that broke had already cost belongs to the chat as well as to the session. */
function chPaid71(m,c,e){const x=+(e&&e.cost71)||0;if(x){m.cost=(+m.cost||0)+x;c.cost=(+c.cost||0)+x;}}
function chStop71(c){const a=c&&CH_RUN71.get(c.id);if(a)a.abort();else if(!CH_RUN71.size&&ASST_ABORT)ASST_ABORT.abort();setTimeout(send40Sync,50);}
/* The end of a turn, however it ended. Anything still marked as running is closed off here. */
function chRun71End(run,err){
  const c=run&&run.c;if(!c)return;
  const mine=CH_RUN71.get(c.id)===run.abort;if(mine){CH_RUN71.delete(c.id);CH_CFG71.delete(c);}
  const left=mine?(c.msgs||[]).filter(m=>m.streaming):[];
  if(left.length){left.forEach(m=>{if(err)m.error=String(err.message||err);chCut71(m,'lost');});saveAChats();renderAsst();}
  if(mine&&!SPILL54.hold)IDB.set('asst-live71:'+c.id,null);
  send40Sync();if(mine){chQueue71Go(c,run);setTimeout(()=>chOwn71().catch(e=>console.warn('[chat71] journal',e)),900);}
}
/* A message that was being written when everything stopped: finished as far as it got, with a way to go on. */
function chCut71(m,why){
  delete m.wait60;m.streaming=false;if(!m.t1)m.t1=Date.now();
  (m.tools||[]).forEach(t=>{if(t&&t.status==='run'){t.status='err';t.ok=false;t.note='did not finish';}});
  if(m.whole71&&String(m.content||'').trim()){if(!m.error)m.error='The page closed before the last layer was done. This is the answer from layer '+m.whole71+'.';}
  else if(String(m.content||'').trim()){m.cut=m.cut||why||'closed';if(why!=='lost')delete m.error;}
  else if(!m.error)m.error='The page closed before an answer came. Press Retry to ask again.';
  return m;
}
/* PURE. Is this the network going away, in any browser's words? */
const chNet71=e=>/load failed|failed to fetch|network ?error|network connection was lost|network request failed|connection (was )?(lost|closed|reset|interrupted|dropped)|err_network|err_internet|internet connection appears/i.test(String(e||''));
/* The connection dropped half way: what was written stands, with Continue, instead of only Retry, which throws it away. */
function chLost71(m){
  const e=m&&m.err64,net=!!m&&(chNet71(m.error)||!!(e&&e.stalled==='dropped')),broke=!net&&!!(e&&e.partial&&!e.stalled);
  if(!m||!m.error||m.whole71||!(net||broke)||String(m.content||'').trim().length<2||fin64Why(m.content))return false;
  m.cut=net?'lost':'broke';if(broke)m.why71=String(m.error).slice(0,200);delete m.error;delete m.err64;return true;
}

/* A tool-calling request that answered in one piece: counted like every other call. Returns what it cost. */
function ntPaid71(req,m,usage,finish,ms){
  const acc={usage,content:String(m.content||''),reasoningPlain:String(m.reasoning||m.reasoning_content||''),finishReason:finish,elapsed:ms,ctxChars:msgChars(req.messages),
    toolCalls:(m.tool_calls||[]).map(t=>({args:typeof (t&&t.function||{}).arguments==='string'?t.function.arguments:JSON.stringify((t&&t.function||{}).arguments||{})}))};
  const local=routeFor(req.model).local,c=usage&&usage.cost!=null?+usage.cost:local?0:cost71(acc,req.model,req.messages);
  acc.cost=c;addSpend(c);tallyUsage(acc,req.model,'');return c;
}

/* ── the turn being written, on disk once a second ── */
const CH_LIVE71={at:0};
function chLive71(now){
  if(!CH_RUN71.size||SPILL54.hold||(!now&&Date.now()-CH_LIVE71.at<1000))return;CH_LIVE71.at=Date.now();
  for(const id of CH_RUN71.keys()){const c=ACHATS.find(x=>x.id===id);if(!c)continue;
    let u=c.msgs.length-1;while(u>=0&&c.msgs[u].role!=='user')u--;if(u<0)continue;
    try{IDB.set('asst-live71:'+id,JSON.stringify({win:CH_WIN71,at:Date.now(),from:u,msgs:c.msgs.slice(u)}));}catch(e){console.warn('[chat71] journal',e);}}
}
/* Windows that are still open hold a lock with their name, so a turn running in one is never closed off by another. */
function chLock71(){try{if(navigator.locks)navigator.locks.request('gb71:'+CH_WIN71,()=>new Promise(()=>{})).catch(()=>{});}catch(_){}}
async function chAlive71(){try{return navigator.locks?(await navigator.locks.query()).held.map(l=>l.name):[];}catch(_){return[];}}
/* PURE. Put the journaled turn back into the chat it belongs to. */
function chPut71(c,L){
  if(!L||!Array.isArray(L.msgs)||!(L.from>=0)||L.from>c.msgs.length||c.msgs.length-L.from>L.msgs.length)return false;
  c.msgs.splice(L.from,c.msgs.length-L.from,...L.msgs);return true;
}
async function chHeal71(){
  const bad=ACHATS.filter(c=>!CH_RUN71.has(c.id)&&(c.msgs||[]).some(m=>m.streaming));if(!bad.length||(POP71&&!navigator.locks))return 0;
  const open=await chAlive71();let n=0;
  for(const c of bad){
    let L=null;try{L=JSON.parse(await IDB.get('asst-live71:'+c.id,null)||'null');}catch(_){}
    if(CH_RUN71.has(c.id)||(L&&L.win!==CH_WIN71&&open.includes('gb71:'+L.win)))continue;
    if(!(c.sv71>((L&&L.at)||0)))chPut71(c,L);delete c.sv71;              /* the saved chat can be newer than the journal: it is saved after every agent step */
    agent71Mend([c]);c.msgs.forEach(m=>{if(m.streaming)chCut71(m,'closed');});IDB.set('asst-live71:'+c.id,null);n++;
  }
  if(n){saveAChats();if(currentView()==='assistant')renderAsst();}
  return n;
}

/* An answer that was cut off used to be kept in two places: in its chat, and in Local → Interrupted work, each with a Continue,
   and every start told of the second. The chat is where it goes on, so once the chat has every word the other copy goes. */
const CH_HEAL71={};CH_HEAL71.p=new Promise(r=>{CH_HEAL71.done=r;});
async function chOwn71(){
  if(LR48.index&&!LR48.index.length)return 0;let n=0,more=0;
  for(const r of await lr48List()){
    if(r.state==='done'||(r.state==='running'&&CH_RUN71.size)||!/^(assistant|continue|finish)$/.test(r.label||''))continue;
    const t=String(r.content||'').trim(),th=String(r.reasoning||'').trim().slice(0,400);if(!t&&!th)continue;
    const own=ACHATS.some(c=>{
      if((c.msgs||[]).some(m=>m&&m.role==='assistant'&&!m.streaming&&(t?String(m.content||'').includes(t):String(m.reasoning||'').includes(th))))return true;
      const m=(c.msgs||[]).slice(-1)[0]||{},had=String(m.content||'').trim();          /* its last second may be only in the other copy */
      if(!t||m.cut!=='closed'||m.streaming||had.length<20||!t.startsWith(had))return false;
      m.content=r.content;more++;return true;});
    if(own){await lr48Drop(r.id);n++;}
  }
  if(more){saveAChats();if(currentView()==='assistant')renderAsst();}
  if(n)lr48Render();return n;
}

/* ── unsent text and attachments, per chat ── */
const CH_DRAFT71={cur:null,map:store.get('asstDrafts71',{})||{},t:0,busy:null,seen:Date.now()};
if(!HOME42.draft&&(CH_DRAFT71.map.home||{}).t)HOME42.draft=CH_DRAFT71.map.home.t;
const chKey71=()=>ACHAT||'';
/* PURE. What goes to localStorage: newest first, at most 30, and never more than 30,000 characters in all. */
function chDrafts71Keep(map,now){
  const out={};let n=0,used=0;
  Object.entries(map).filter(([,d])=>d&&(d.t||(d.ctx||[]).length||d.n)&&now-(d.at||0)<60*864e5).sort((a,b)=>(b[1].at||0)-(a[1].at||0)).forEach(([k,d])=>{
    const t=String(d.t||'');if(n>=30)return;n++;
    const fits=used+t.length<=30000;if(fits)used+=t.length;
    out[k]={t:fits?t:'',at:d.at,n:(d.ctx||[]).filter(a=>a.kind!=='busy').length||(d.ctx?0:d.n||0),big:fits?undefined:1};});
  return out;
}
/* Read the box as it is now. */
function chDraft71Take(){
  const i=$('#asst-input');if(!i||CH_DRAFT71.cur==null)return;
  const k=CH_DRAFT71.cur,t=i.value,was=CH_DRAFT71.map[k];
  if(!t.trim()&&!T40.ctx.length)delete CH_DRAFT71.map[k];
  else if(!was||was.t!==t||was.ctx!==T40.ctx||was.n!==T40.ctx.length)CH_DRAFT71.map[k]={t,ctx:T40.ctx,n:T40.ctx.length,at:Date.now()};
  const h=HOME42.draft||'';if(h.trim()){if((CH_DRAFT71.map.home||{}).t!==h)CH_DRAFT71.map.home={t:h,at:Date.now()};}else delete CH_DRAFT71.map.home;
}
function chDraft71Save(){
  clearTimeout(CH_DRAFT71.t);CH_DRAFT71.t=0;if(SPILL54.hold)return;
  /* what another window has saved since is taken along, not written over */
  Object.entries(store.get('asstDrafts71',{})||{}).forEach(([k,d])=>{const m=CH_DRAFT71.map[k];if(k!==CH_DRAFT71.cur&&d&&d.at>CH_DRAFT71.seen&&!(m&&m.at>=d.at))CH_DRAFT71.map[k]=d;});
  CH_DRAFT71.seen=Date.now();chDraft71Take();
  const keep=chDrafts71Keep(CH_DRAFT71.map,Date.now());
  if(Object.keys(keep).length||store.get('asstDrafts71',null))store.set('asstDrafts71',keep);
  /* files, and text too long for localStorage, go to IndexedDB */
  const big={};Object.entries(CH_DRAFT71.map).forEach(([k,d])=>{const ctx=(d.ctx||[]).filter(a=>a.kind!=='busy');if(keep[k]&&(ctx.length||keep[k].big))big[k]={ctx,t:keep[k].big?d.t:''};});
  const sig=JSON.stringify(Object.entries(big).map(([k,b])=>[k,b.t.length,b.t.slice(-40),b.ctx.map(a=>a.id||a.name)]));
  if(CH_DRAFT71.ready&&CH_DRAFT71.sig!==sig){CH_DRAFT71.sig=sig;const put=()=>IDB.set('asst-att71',Object.keys(big).length?big:null);
    const away=Object.keys(keep).filter(k=>!big[k]&&keep[k].n&&!(CH_DRAFT71.map[k].ctx||[]).length);   /* files this window only knows the number of */
    if(!away.length)put();else IDB.get('asst-att71',null).then(was=>{away.forEach(k=>{if(was&&was[k])big[k]=was[k];});return put();}).catch(e=>console.warn('[chat71] drafts',e));}
}
function chDraft71Soon(){if(CH_DRAFT71.cur!=null&&!CH_DRAFT71.t)CH_DRAFT71.t=setTimeout(chDraft71Save,400);}
/* The chat on screen changed: what was in the box stays with the chat it was typed in. */
function chDraft71Sync(){
  const k=chKey71(),i=$('#asst-input');if(CH_DRAFT71.cur===k||!i||SPILL54.hold)return;
  const from=CH_DRAFT71.cur;chDraft71Take();CH_DRAFT71.cur=k;
  const d=CH_DRAFT71.map[k]||{},loose=from===''?i.value:'';   /* typed with no chat open: it comes along */
  if(from===''){if(T40.ctx.length)d.ctx=(d.ctx||[]).concat(T40.ctx);delete CH_DRAFT71.map[''];}
  const t=[d.t||'',loose].filter(x=>x.trim()).join('\n\n');
  T40.ctx=d.ctx||[];if(i.value!==t)i.value=t;
  ctx40Render();grow40();
}
/* After a reload: the files that were attached, and the pictures behind them. */
async function chDraft71Load(){
  const big=await IDB.get('asst-att71',null);CH_DRAFT71.ready=true;if(!big)return;
  for(const [k,b] of Object.entries(big)){
    if(!b)continue;for(const a of b.ctx||[])if(a.id&&!ATT59.has(a.id))try{const r=await IDB.get('att59:'+a.id,null);if(r)ATT59.set(a.id,r);}catch(_){}
    const d=CH_DRAFT71.map[k]=CH_DRAFT71.map[k]||{t:'',at:Date.now()};
    if(b.t&&!d.t)d.t=b.t;
    if(k!==CH_DRAFT71.cur){if(!(d.ctx||[]).length)d.ctx=b.ctx||[];continue;}
    const i=$('#asst-input');if((b.ctx||[]).length)T40.ctx.unshift(...b.ctx.filter(a=>!T40.ctx.some(x=>x.id&&x.id===a.id)));
    if(b.t&&i&&!i.value.trim())i.value=b.t;ctx40Render();grow40();
  }
  if(currentView()==='assistant')$('#asst-list').innerHTML=chatList40HTML();
}
const chHas71Draft=id=>{const d=CH_DRAFT71.map[id];return !!d&&id!==ACHAT&&!!(String(d.t||'').trim()||(d.ctx||[]).length||d.n);};
/* A file can still be read in after its chat has left the screen. */
const chAtt71List=hold=>T40.ctx.includes(hold)?T40.ctx:((Object.values(CH_DRAFT71.map).find(d=>d&&(d.ctx||[]).includes(hold))||{}).ctx||T40.ctx);

/* ── sending ── */
function chSent71(text,att){
  if(T40.rec){try{T40.rec.onresult=null;T40.rec.stop();}catch(_){}T40.rec=null;}   /* a late word must not refill the box */
  T40.chBack71=()=>{const i=$('#asst-input');if(!i)return;i.value=[text,i.value].filter(x=>x.trim()).join('\n\n');T40.ctx.unshift(...att);ctx40Render();grow40();chDraft71Soon();};
}
/* A plugin refused the message: it goes back where it was. */
function chBack71(){const f=T40.chBack71;T40.chBack71=null;if(f)f();}
/* Sends these words and leaves what is being typed alone. */
function chSay71(t){
  const i=$('#asst-input');if(!i)return;if(chBusy71(achat()))return toast('Still answering. Try again when it is done.',2400);
  const had=i.value,ctx=T40.ctx;T40.ctx=[];i.value=t;
  const p=send40();i.value=had;T40.ctx=ctx.concat(T40.ctx);ctx40Render();grow40();return p;
}
/* While an answer is being written the next message can wait its turn. */
const CH_QUEUE71=new Set();
function chQueue71(add){
  const c=achat();if(!c)return;
  if(add!==true&&CH_QUEUE71.has(c.id)){CH_QUEUE71.delete(c.id);toast('It will not be sent by itself',1800);}
  else{CH_QUEUE71.add(c.id);toast('Your message is sent when this answer is done',2600);}
  send40Sync();
}
function chQueue71Go(c,run){
  if(!CH_QUEUE71.delete(c.id))return;send40Sync();
  const m=c.msgs[c.msgs.length-1]||{};
  if(run.abort.signal.aborted||m.error||m.cut)return toast('The last answer did not finish, so your next message was not sent. It is still in the box.',5000);
  if(ACHAT!==c.id)return toast('Your next message in “'+String(c.title||'Chat').slice(0,40)+'” was not sent. It is waiting there.',5000);
  setTimeout(()=>{if(ACHAT===c.id&&!chBusy71(c))send40();},0);
}
function chNext71Sync(run){
  const b=$('#asst-next71');if(!b)return;const i=$('#asst-input'),on=run&&!!((i&&i.value.trim())||T40.ctx.length),q=on&&CH_QUEUE71.has(ACHAT);
  b.hidden=!on;b.textContent=q?'Waiting. Cancel':'Send next';b.setAttribute('aria-pressed',String(!!q));
  if(!on&&run)CH_QUEUE71.delete(ACHAT);
}

/* ── edit and resend ── */
/* PURE. The attachments of a sent message, read back out of it. */
function chAtt71Back(m){
  const names=(m&&m.att)||[],src=String(m&&m.content||''),ids=((m&&m.ids59)||[]).slice(),th=((m&&m.th59)||[]).slice(),out=[];let at=0;
  const heads=names.map(n=>{const h='### Attached: '+n+'\n```\n',i=src.indexOf(h,at);if(i>=0)at=i+h.length;return i<0?null:{n,i,s:i+h.length};});
  heads.forEach((h,k)=>{if(!h)return;
    const next=heads.slice(k+1).find(Boolean);let body=src.slice(h.s,next?next.i:undefined);const e=body.lastIndexOf('\n```');if(e>=0)body=body.slice(0,e);
    const kind=/^\(a picture, /.test(body)?'image':/^\(a video, /.test(body)?'video':/^\(a sound recording, /.test(body)?'audio':'text',a={id:uid(),name:h.n,kind,text:body};
    if(kind!=='text'&&ids.length){a.id=ids.shift();if(kind!=='audio')a.imgs=true;}
    if(/^(image|video)$/.test(kind)&&th.length)a.thumb=th.shift();
    out.push(a);});
  return out;
}
function chEdit71(m,text){
  const i=$('#asst-input');if(!i)return;
  i.value=[m&&m.shown!=null?m.shown:text,i.value].filter(x=>String(x||'').trim()).join('\n\n');
  const back=chAtt71Back(m),fill=a=>{const r=ATT59.get(a.id);if(r&&a.imgs)a.imgs=r.imgs;};
  back.forEach(a=>{if(a.kind==='text')return;if(ATT59.has(a.id))return fill(a);
    IDB.get('att59:'+a.id,null).then(r=>{if(r){ATT59.set(a.id,r);fill(a);}}).catch(e=>console.warn('[chat71] picture',e));});
  T40.ctx.push(...back);ctx40Render();grow40();chDraft71Soon();
}

/* ── try again keeps what it replaces ── */
/* PURE. The answers to keep with the question: the ones it had, with the current one back in its place. */
function chAlts71(u,now){
  const list=(u.alts71||[]).slice(),said=(now||[]).filter(m=>m&&m.role==='assistant').some(m=>String(m.content||'').trim());
  if(said)list.splice(u.alti71==null?list.length:Math.min(u.alti71,list.length),0,now.map(m=>{const c=Object.assign({},m);delete c.streaming;delete c._offers;return c;}));
  return list.slice(-6);
}
function chRetry71(c,u,old){
  const list=chAlts71(u,old);
  if(list.length)T40.pend59=Object.assign(T40.pend59||{},{alts71:list,alti71:list.length});
  T40.chBack71=()=>{c.msgs.push(u,...old);saveAChats();renderAsst();};
}
/* PURE. Show answer k of the last question. Returns false when there is nothing to show. */
function chPick71(c,k){
  const ms=(c&&c.msgs)||[];let i=ms.length-1;while(i>=0&&ms[i].role!=='user')i--;const u=ms[i];
  if(!u||!(u.alts71||[]).length||ms.some(m=>m.streaming))return false;
  const at=u.alti71==null?u.alts71.length:Math.min(u.alti71,u.alts71.length),list=u.alts71.slice();
  const cur=ms.slice(i+1);if(k===at||k<0||k>list.length)return false;
  list.splice(at,0,cur);const show=list.splice(k,1)[0];
  c.msgs.splice(i+1,cur.length,...show);u.alts71=list;u.alti71=k;return true;
}
function chAlt71HTML(m,i){
  const c=achat(),u=c&&i>0&&c.msgs[i-1];if(!u||u.role!=='user'||!(u.alts71||[]).length||m.streaming||c.msgs[i]!==m)return '';
  if(c.msgs.slice(i+1).some(x=>x.role==='user'))return '';
  const n=u.alts71.length+1,at=u.alti71==null?n-1:Math.min(u.alti71,n-1);
  return `<div class="alt71" role="group" aria-label="Answers to this question"><button type="button" class="btn ghost small" data-alt71="${at-1}"${at?'':' disabled'} aria-label="The answer before this one">Previous</button><span>Answer ${at+1} of ${n}</span><button type="button" class="btn ghost small" data-alt71="${at+1}"${at<n-1?'':' disabled'} aria-label="The answer after this one">Next</button></div>`;
}

/* ── two windows, one list ── */
const CH_SIG71=new Map(),CH_SYNC71={n:0,t:0,seen:''};
const chSig71=c=>{const ms=c.msgs||[],m=ms[ms.length-1]||{},u=ms[ms.length-2]||{};return [c.title,c.pinned?1:0,c.model||'',ms.length,String(m.content||'').length,m.error||'',m.cut||'',m.streaming?1:0,u.alti71==null?'':u.alti71,+c.cost||0].join('|');};
/* Each chat carries the time it last changed, so the newer copy of it can be told from the older one. */
function chStamp71(){
  if(SPILL54.hold)return;const now=Date.now();
  CH_RUN71.forEach((a,id)=>{const c=ACHATS.find(x=>x.id===id);if(c)c.sv71=now;});
  ACHATS.forEach(c=>{const s=chSig71(c),o=CH_SIG71.get(c.id);if(o===s)return;CH_SIG71.set(c.id,s);if(o!==undefined||!c.u71)c.u71=now;});
}
function chTold71(){if(!SPILL54.hold){CH_SYNC71.seen=CH_WIN71+':'+(++CH_SYNC71.n);store.set('asstV71',CH_SYNC71.seen);}}
/* PURE. Their list into mine: what I lack is added, the newer copy of a chat wins, what either side deleted stays deleted. */
function chMerge71(mine,theirs,gone,running){
  const dead=new Map(gone||[]),busy=new Set(running||[]),by=new Map(mine.map(c=>[c.id,c])),out=mine.filter(c=>busy.has(c.id)||!((dead.get(c.id)||0)>=(c.u71||1)));let n=mine.length-out.length;
  (theirs||[]).forEach(t=>{
    if(!t||!t.id||busy.has(t.id)||(dead.get(t.id)||0)>=(t.u71||1)||(t.msgs||[]).some(m=>m.streaming))return;
    const m=by.get(t.id);
    if(m){if((t.u71||0)>(m.u71||0)){Object.keys(m).forEach(k=>delete m[k]);Object.assign(m,t);n++;}return;}
    const at=out.findIndex(c=>String(c.ts||'')<String(t.ts||''));out.splice(at<0?out.length:at,0,t);n++;});
  return{list:out,n};
}
async function chPull71(){
  const raw=k=>{try{return JSON.parse(localStorage.getItem('gb.'+k));}catch(_){return null;}};
  const v=raw('asstV71');if(SPILL54.hold||!v||v===CH_SYNC71.seen||String(v).startsWith(CH_WIN71+':')||(raw('activeProject')||'default')!==ACTIVE_PROJECT)return 0;
  let theirs=raw('assistantchats')||[];
  /* where the long list is: a project may have a place of its own */
  const id=window.spillId71?window.spillId71('assistantchats'):'assistantchats',at=window.spillAt71?window.spillAt71('assistantchats'):'spill54:assistantchats';
  if(spill54Meta()[id]){const f=await IDB.get(at,null);try{if(typeof f==='string')theirs=spill54Merge(theirs,JSON.parse(f));}catch(_){return 0;}}
  if(SPILL54.hold||!Array.isArray(theirs)||(raw('activeProject')||'default')!==ACTIVE_PROJECT)return 0;
  CH_SYNC71.seen=v;
  const r=chMerge71(ACHATS,theirs,raw('asstGone71'),[...CH_RUN71.keys()]);if(!r.n)return 0;
  ACHATS=r.list;ACHATS.forEach(c=>CH_SIG71.set(c.id,chSig71(c)));
  if(SPILL54.mem.assistantchats!=null)SPILL54.mem.assistantchats=JSON.stringify(ACHATS);
  if(ACHAT&&!achat()){chDraft71Take();ACHAT=null;}
  if(currentView()==='assistant')renderAsst();
  return r.n;
}
function chDrop71(c){
  chStop71(c);CH_QUEUE71.delete(c.id);delete CH_DRAFT71.map[c.id];if(CH_DRAFT71.cur===c.id){const i=$('#asst-input');if(i)i.value='';T40.ctx=[];}
  store.set('asstGone71',(store.get('asstGone71',[])||[]).concat([[c.id,Date.now()]]).slice(-300));chDraft71Soon();
}
/* PURE. Room for `max`: the chats used longest ago go first, pinned ones last, the open one never. */
function chTrim71(list,max,open){
  if(!(list.length>max))return list;
  const go=new Set(list.filter(c=>c.id!==open).sort((a,b)=>(a.pinned?1:0)-(b.pinned?1:0)||(CH_LAST71(a)<CH_LAST71(b)?-1:CH_LAST71(a)>CH_LAST71(b)?1:0)).slice(0,list.length-max));
  const keep=list.filter(c=>!go.has(c));list.length=0;keep.forEach(c=>list.push(c));return list;
}

/* ── finding a chat ── */
const CH_HAY71=new WeakMap();
const chWords71=q=>String(q||'').toLowerCase().trim().split(/\s+/).filter(Boolean);
const chSaid71=m=>m?String(m.shown!=null?m.shown:typeof m.content==='string'?m.content:''):'';
function chHay71(c){
  const ms=c.msgs||[],k=(c.title||'')+'|'+ms.length+'|'+String((ms[ms.length-1]||{}).content||'').length,o=CH_HAY71.get(c);if(o&&o.k===k)return o.h;
  const h=((c.title||'')+' '+ms.map(m=>typeof m.content==='string'?m.content:'').join(' ')).toLowerCase();CH_HAY71.set(c,{k,h});return h;
}
/* PURE. The message that holds the words: all of them in one if there is one, else the newest with any. -1 when only the title does. */
function chHit71(c,q){
  const w=chWords71(q);if(!w.length)return -1;const ms=(c&&c.msgs)||[];let any=-1;
  for(let i=ms.length-1;i>=0;i--){const t=chSaid71(ms[i]).toLowerCase();if(w.every(x=>t.includes(x)))return i;if(any<0&&w.some(x=>t.includes(x)))any=i;}
  return any;
}
const chRx71=q=>new RegExp('('+chWords71(q).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','ig');
const chMark71=(t,q)=>chWords71(q).length?String(t).split(chRx71(q)).map((x,i)=>i%2?'<mark>'+esc(x)+'</mark>':esc(x)).join(''):esc(t);
/* PURE. The words around a hit, as safe HTML. */
function chSnip71(c,q){
  const i=chHit71(c,q);if(i<0)return '';
  const t=chSaid71(c.msgs[i]).replace(/\s+/g,' '),at=Math.max(0,t.search(chRx71(q)));const s=Math.max(0,at-34);
  return (c.msgs[i].role==='user'?'You: ':'')+(s?'…':'')+chMark71(t.slice(s,s+120),q)+(t.length>s+120?'…':'');
}
/* PURE. Which heading a chat goes under. */
function chDay71(c,now){
  if(c.pinned)return 'Pinned';const d=new Date(CH_LAST71(c)),n=new Date(now==null?Date.now():now);if(isNaN(d))return 'Older';
  const a=new Date(n.getFullYear(),n.getMonth(),n.getDate()),days=Math.round((a-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);
  return days<=0?'Today':days===1?'Yesterday':days<7?'Last 7 days':days<30?'Last 30 days':d.toLocaleDateString(undefined,{month:'long',year:'numeric'});
}
function chHead71(c,prev){const d=chDay71(c);return d===prev?'':'<div class="chDay71">'+esc(d)+'</div>';}
const chTag71=c=>(chBusy71(c)?'<span class="chTag71">Answering</span>':'')+(chHas71Draft(c.id)?'<span class="chTag71">Draft</span>':'');
const CH_SHOW71={id:null,from:0,want:-1};
/* Open a chat; with a search, at the message that matched. */
function chOpen71(id,q){
  const c=ACHATS.find(x=>x.id===id);if(!c)return false;
  const i=q?chHit71(c,q):-1;ACHAT=id;T40.stick=i<0;CH_SHOW71.want=i;
  if(currentView()!=='assistant')goEnsure('assistant');renderAsst();
  if(i>=0)chJump71(i);return i;
}
function chJump71(i){
  const th=$('#asst-thread'),n=th&&th.querySelector(`[data-t40i="${i}"],[data-t40u="${i}"]`);if(!n)return false;
  th.scrollTop+=n.getBoundingClientRect().top-th.getBoundingClientRect().top-12;T40.stick=false;
  n.classList.add('chHit71');setTimeout(()=>n.classList.remove('chHit71'),2600);return true;
}
/* Every chat in one sheet, for a phone: the row of cards shows only the newest. */
const CH_SHEET71={n:60,t:0};
function chSheet71HTML(q){
  const all=chatFind40(achatOrder38(ACHATS),q).filter(c=>(c.msgs||[]).length||c.id===ACHAT||chHas71Draft(c.id));let prev='';
  return all.slice(0,CH_SHEET71.n).map(c=>{const h=q?'':chHead71(c,prev);prev=chDay71(c);
    const sub=q?chSnip71(c,q):esc(chSaid71((c.msgs||[])[c.msgs.length-1]).replace(/\s+/g,' ').slice(0,90));
    return h+`<button type="button" class="chRow71${c.id===ACHAT?' on':''}" data-chopen71="${esc(c.id)}"><span class="t71"><b>${c.pinned?ic40('pin','t40-pin'):''}${q?chMark71(c.title||'Chat',q):esc(c.title||'Chat')}</b><i>${esc(ago40(CH_LAST71(c)))}</i></span><small>${sub||'Nothing said yet'}</small>${chTag71(c)}</button>`;}).join('')
    +(all.length>CH_SHEET71.n?`<button type="button" class="btn ghost" data-all71>Show ${Math.min(60,all.length-CH_SHEET71.n)} more of ${all.length}</button>`:'')
    ||`<p class="help">${q?'No chat holds “'+esc(q)+'”. Try fewer words.':'No chats yet.'}</p>`;
}
function chSheet71(){
  CH_SHEET71.n=60;
  openModal(`<div class="chats71"><div class="row"><h3>Chats</h3><button type="button" class="btn small" id="chats71-new">New chat</button></div>
    <input type="search" id="chats71-q" placeholder="Search everything said" aria-label="Search everything said in your chats" autocomplete="off" enterkeyhint="search"><div id="chats71-list">${chSheet71HTML('')}</div></div>`);
  const q=$('#chats71-q'),list=$('#chats71-list'),draw=()=>{list.innerHTML=chSheet71HTML(q.value);};
  q.oninput=()=>{clearTimeout(CH_SHEET71.t);CH_SHEET71.t=setTimeout(()=>{CH_SHEET71.n=60;draw();list.scrollTop=0;},120);};
  q.onkeydown=e=>{if(e.key==='Enter')q.blur();};
  $('#chats71-new').onclick=()=>{closeModal();chNew71();};
  list.onclick=e=>{if(e.target.closest('[data-all71]')){CH_SHEET71.n+=60;return draw();}
    const b=e.target.closest('[data-chopen71]');if(!b)return;const w=q.value;closeModal();chOpen71(b.dataset.chopen71,w);};
}
/* New chat: an empty one that is already there is used again, and unsent text stays with the chat it was typed in. */
function chNew71(){
  const i=$('#asst-input'),was=achat(),left=was&&(was.msgs||[]).length&&i&&i.value.trim();
  const e=ACHATS.find(c=>!(c.msgs||[]).length&&!c.pinned&&!c.model&&c.title==='New chat'&&!chHas71Draft(c.id));
  if(e){e.ts=nowISO();e.mode=ASST.mode;ACHATS.splice(ACHATS.indexOf(e),1);ACHATS.unshift(e);ACHAT=e.id;saveAChats();}else achatNew();
  T40.stick=true;if(T40.q){T40.q='';const s=$('#asst-search40');if(s)s.value='';}renderAsst();if(i)i.focus();
  if(left)toast('Your unsent text stays in “'+String(was.title||'Chat').slice(0,40)+'”',3000);
}

/* ── long chats: the newest 50 messages first ── */
/* PURE. Where to start drawing. */
function chFrom71(st,c){
  const n=(c.msgs||[]).length;
  if(st.id!==c.id||st.from>=n){st.id=c.id;st.from=n>70?n-50:0;}
  if(st.want>=0){st.from=Math.min(st.from,Math.max(0,st.want-6));st.want=-1;}
  return st.from;
}
/* A message that is not drawn keeps an empty place, so every message stays at its own index. */
const chSkip71=(i,from)=>i?'<i hidden></i>':`<button type="button" class="btn ghost small chMore71" data-chmore71>Show ${Math.min(100,from)} earlier message${Math.min(100,from)===1?'':'s'}${from>100?' of '+from:''}</button>`;
function chMore71(){
  const th=$('#asst-thread');if(!th)return;const h=th.scrollHeight,t=th.scrollTop;
  CH_SHOW71.from=Math.max(0,CH_SHOW71.from-100);T40.stick=false;renderAsst();th.scrollTop=t+th.scrollHeight-h;
}

/* ── History, Compare and Council ── */
/* PURE. What a person would search for in a run: its words, not the field names around them. */
function chText71(x){
  return [x.model,x.type,x.prompt,x.text,x.summary,x.answer,x.task,x.arch,x.build,x.brief].concat((x.rounds||[]).map(r=>typeof r.output==='string'?r.output:JSON.stringify(r.output||''))).filter(Boolean).join('\n').toLowerCase();
}
/* PURE. Two lists of saved things as one: mine win, none twice, newest first. */
function chJoin71(mine,theirs,max){
  const seen=new Set(),all=[...(mine||[]),...(Array.isArray(theirs)?theirs:[])].filter(x=>{if(!x||typeof x!=='object')return false;const k=x.id!=null?'i'+x.id:'j'+JSON.stringify(x);if(seen.has(k))return false;seen.add(k);return true;});
  if(max)all.sort((a,b)=>String(a.ts||'')<String(b.ts||'')?1:String(a.ts||'')>String(b.ts||'')?-1:0);
  return max?all.slice(0,max):all;
}
let CH_HIST71_T=0;
function chHist71Soon(){clearTimeout(CH_HIST71_T);CH_HIST71_T=setTimeout(renderHistory,180);}
function chHist71Undo(kind,item,at){
  const list=$('#hist-list');if(!list||!item)return;
  const d=document.createElement('div');d.className='card chUndo71';d.innerHTML='<span>Deleted.</span><button type="button" class="btn small">Undo</button>';
  d.querySelector('button').onclick=()=>{const k=kind==='relay'?'relays':'runs',l=store.get(k,[]);l.splice(Math.min(at,l.length),0,item);store.set(k,l);renderHistory();fillTransplantSources();toast('It is back in History',1800);};
  list.prepend(d);
}
function chHist71Acts(x){
  return `<div class="row" style="margin-top:12px">${x.answer||x.brief?'<button type="button" class="btn small" data-chh71="copy">Copy the answer</button>':''}<button type="button" class="btn ghost small" data-chh71="ask">Ask it again in the Assistant</button></div>`;
}
function chHist71Wire(x){
  $$('[data-chh71]').forEach(b=>b.onclick=()=>{if(b.dataset.chh71==='copy')return copy40(x.answer||x.brief);
    closeModal();goEnsure('assistant');chNew71();const i=$('#asst-input');i.value=[i.value,x.prompt||x.task||''].filter(t=>t.trim()).join('\n\n');grow40();chDraft71Soon();i.focus();});
}
/* One model's answer becomes a chat with that model. */
function chChat71From(id,prompt,answer){
  const c=achatNew(String(prompt).slice(0,48));c.model=id;c.mode='chat';if(ASST.mode!=='chat'){ASST.mode='chat';saveASST();}
  c.msgs.push({role:'user',content:prompt,ts:nowISO()},{role:'assistant',content:answer,tools:[],model:id,ts:nowISO()});saveAChats();T40.stick=true;goEnsure('assistant');renderAsst();
  toast('Go on here with '+short40(id),2600);return c;
}
function chCell71Acts(cell,id,prompt,answer){
  if(!cell||!String(answer||'').trim())return;const r=document.createElement('div');r.className='row chActs71';
  r.innerHTML='<button type="button" class="btn ghost small">Copy</button><button type="button" class="btn ghost small">Continue in the Assistant</button>';
  const [a,b]=r.querySelectorAll('button');a.onclick=()=>copy40(answer);b.onclick=()=>chChat71From(id,prompt,answer);cell.appendChild(r);
}
function chCell71Stop(cell,e){const a=cell&&cell.querySelector('[data-ans]');if(a)a.textContent=(a.textContent?a.textContent+'\n\n':'')+(!e||e.name==='AbortError'?'Stopped.':'⚠ '+relayWhy71(e));}
/* The brief of a council is the expensive part, so it is kept like every other run. */
function chBrief71(task,model,acc){
  try{saveRun({id:uid(),ts:nowISO(),type:'council',model,prompt:'Master brief: '+task,acc,details:detailsArray(acc),usage:acc.usage,cost:estCost(acc,model)});}
  catch(e){console.warn('[council] brief',e);toast('The brief could not be kept in History: '+String(e&&e.message||e),4000);}
}
function chAgain71(run){
  const h=$('#cn-synthout .card');if(!h)return;const b=document.createElement('button');b.type='button';b.className='btn small';b.style.marginTop='10px';b.textContent='Write the brief again';
  b.onclick=async()=>{if(cnAbort)return;cnAbort=new AbortController();$('#cn-run').disabled=true;$('#cn-stop').disabled=false;try{await run();}finally{$('#cn-run').disabled=false;$('#cn-stop').disabled=true;cnAbort=null;}};
  h.append(document.createElement('br'),b);
}
/* What is typed in Compare and Council is still there after a reload. */
const CH_BOX71=['cmp-prompt','cn-task'];let CH_BOX71_T=0;
function chBox71Save(){clearTimeout(CH_BOX71_T);CH_BOX71_T=0;const o={};CH_BOX71.forEach(id=>{const e=document.getElementById(id);if(e&&e.value!==e.defaultValue)o[id]=e.value;});IDB.set('boxes71',o);}

/* ── start ── */
function chChat71Boot(){
  ACHATS.forEach(c=>CH_SIG71.set(c.id,chSig71(c)));chLock71();
  /* the chat that was open comes back, unless that was long ago */
  const o=store.get('asstOpen71',{});if(!ACHAT&&o.id&&Date.now()-(o.at||0)<12*36e5&&ACHATS.some(c=>c.id===o.id))ACHAT=o.id;
  IDB.get('boxes71',null).then(o=>CH_BOX71.forEach(id=>{const e=document.getElementById(id);if(o&&e&&typeof o[id]==='string'&&e.value===e.defaultValue)e.value=o[id];})).catch(e=>console.warn('[chat71] boxes',e));
  document.addEventListener('input',e=>{const id=e.target&&e.target.id;
    if(id==='asst-input'||id==='home-input')chDraft71Soon();else if(CH_BOX71.includes(id)&&!CH_BOX71_T)CH_BOX71_T=setTimeout(chBox71Save,500);});
  const flush=()=>{try{chLive71(true);chDraft71Save();if(CH_BOX71_T)chBox71Save();}catch(e){console.warn('[chat71] flush',e);}};
  addEventListener('pagehide',flush);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)return flush();chPull71().catch(e=>console.warn('[chat71] sync',e));});
  addEventListener('storage',e=>{if(!e||e.key!=='gb.asstV71')return;clearTimeout(CH_SYNC71.t);CH_SYNC71.t=setTimeout(()=>chPull71().catch(x=>console.warn('[chat71] sync',x)),600);});
  const th=$('#asst-thread');
  if(th)th.addEventListener('click',e=>{if(e.target.closest('[data-chmore71]'))return chMore71();
    const b=e.target.closest('[data-alt71]');if(b&&chPick71(achat(),+b.dataset.alt71)){saveAChats();renderAsst();}});
  const all=$('#asst-all71');if(all)all.onclick=chSheet71;
  const nx=$('#asst-next71');if(nx)nx.onclick=chQueue71;
  chDraft71Load().catch(e=>console.warn('[chat71] drafts',e));chHeal71().catch(e=>console.warn('[chat71] heal',e)).finally(CH_HEAL71.done);
}
function chOpen71Note(){if(SPILL54.hold||!ACHAT)return;const n=Date.now(),o=CH_SHOW71.note||{};if(o.id===ACHAT&&n-o.at<60000)return;CH_SHOW71.note={id:ACHAT,at:n};store.set('asstOpen71',CH_SHOW71.note);}

