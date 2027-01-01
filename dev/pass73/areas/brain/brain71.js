/* ═══════════════════ PASS 71 · BRAIN, SEARCH, LIBRARY AND OFFICE ═══════════════════
   Notes are stored without loss, search finds what people type, deletes can be undone, and Office files open right. */

/* ── one Undo for every delete here ── */
function undo71(msg,back){
  let el=$('#undo71');if(!el){el=document.createElement('div');el.id='undo71';el.setAttribute('role','status');document.body.appendChild(el);}
  clearTimeout(undo71._t);
  el.innerHTML='<span>'+esc(msg)+'</span><button type="button" class="btn small">Undo</button>';el.hidden=false;
  el.querySelector('button').onclick=async()=>{el.hidden=true;clearTimeout(undo71._t);await back();};
  undo71._t=setTimeout(()=>{el.hidden=true;},9000);
}
/* A name for a toast, short enough to read on a phone. */
const cut71=(s,n)=>{s=String(s||'');return s.length>(n||34)?s.slice(0,n||34).trim()+'…':s;};

/* ═══ Finding things ═══ */
/* PURE. Lower case and without accents, so cafe finds Café. */
function fold71(s){s=String(s==null?'':s).toLowerCase();return /[^\u0000-\u007f]/.test(s)?s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').normalize('NFC'):s;}
/* PURE. The words of a search. Two-letter words count (AI, VR, Go); little words only when there is nothing else. */
function words71(q){
  const all=fold71(q).match(/[\p{L}\p{N}]+/gu)||[],small=/^(?:is|to|in|of|on|my|we|it|at|by|or|an|as|be|do|if|me|so|no|up|he|a|i)$/;
  const keep=all.filter(w=>!BM_STOP.has(w)&&!small.test(w));
  return [...new Set(keep.length?keep:all)].slice(0,12);
}
/* PURE. deploying, deployed and deploys are one word. Words in other scripts are left as they are. */
function stem71(w){
  if(w.length<4||/[^a-z]/.test(w))return w;
  const r=w.replace(/(?:ies|ied)$/,'y').replace(/(?:ments?|ings?|edly|ers?|ed|es|s|ly|e)$/,'').replace(/([^aeiouls])\1$/,'$1');
  return r.length>3?r:w.replace(/s$/,'');
}
/* PURE. How often a word is in a text: as a word, as the start of one, or only inside one. */
function count71(w,text){
  const st=stem71(w),key=st.length>3?st.replace(/y$/,''):st,wide=/[^\u0000-\u007f]/.test(w),r={word:0,start:0,inside:0};
  if(!key)return r;
  for(let i=text.indexOf(key),n=0;i>=0&&n<8;i=text.indexOf(key,i+key.length),n++){
    if(i>0&&/[\p{L}\p{N}]/u.test(text[i-1])){if(wide)r.word++;else if(w.length>4&&text.startsWith(w,i))r.inside++;continue;}
    const full=(/^[\p{L}\p{N}]+/u.exec(text.slice(i,i+40))||[''])[0];
    if(full===w||stem71(full)===st)r.word++;else if(wide||full.startsWith(w))r.start++;
  }
  return r;
}
/* PURE. How well something answers a search. Every word in the title beats a word said many times in the text. */
function score71(words,title,body,extra,phrase,weight){
  const T=fold71(title).slice(0,400),X=fold71(extra).slice(0,2000),B=fold71(body).slice(0,200000);let s=0,got=0;
  for(const w of words){
    const t=count71(w,T),x=X?count71(w,X):{word:0,start:0,inside:0},b=count71(w,B);
    const v=(t.word?6:t.start?4:t.inside?1.5:0)+(x.word?3:x.start?2:0)+(b.word?1+Math.min(2,Math.log2(b.word)):b.start?0.7:b.inside?0.3:0);
    if(v){got++;s+=v*(weight&&weight.get(w)||1);}
  }
  if(got&&words.length>1&&phrase){if(T.includes(phrase))s+=5;else if(B.includes(phrase))s+=2;}
  return{s:got?s*Math.pow(got/words.length,2):0,all:got===words.length};
}
/* PURE. Notes for a question, best first. A rare word counts for more than one that is in every note. */
function find71Notes(q,docs,limit){
  const words=words71(q);if(!words.length)return[];
  const list=(docs||[]).filter(d=>d&&d.body),weight=new Map();
  for(const w of words){const n=list.filter(d=>{const c=count71(w,fold71(d.name+' '+d.body).slice(0,200000));return c.word||c.start;}).length;weight.set(w,1+Math.log(1+(list.length-n+0.5)/(n+0.5)));}
  return list.map(d=>({doc:d,score:+score71(words,d.name,d.body,(d.tags||[]).join(' ')+' '+(d.kind||''),fold71(q).trim(),weight).s.toFixed(3)}))
    .filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,limit||8);
}
/* PURE. The part of a text that holds the first word searched for. */
function snip71(text,words){
  let t=String(text||'');{const k=words.map(w=>fold71(t).indexOf(stem71(w))).find(i=>i>=0);if(k>2000)t=t.slice(k-200,k+600);else t=t.slice(0,4000);}
  t=t.replace(/\s+/g,' ').trim();const f=fold71(t);let at=-1;
  for(const w of words){at=f.indexOf(stem71(w));if(at>=0)break;}
  if(at<0)return '';
  const a=Math.max(0,at-40);return (a?'…':'')+t.slice(a,a+120)+(t.length>a+120?'…':'');
}
/* PURE. Best first, but one kind of thing cannot fill the whole list. */
function mix71(list,limit){
  const s=list.slice().sort((a,b)=>b.score-a.score),per=Math.max(4,Math.ceil(limit/3)),n={},first=[],rest=[];
  s.forEach(r=>{n[r.kind]=(n[r.kind]||0)+1;(n[r.kind]<=per?first:rest).push(r);});
  return first.concat(rest).slice(0,limit).sort((a,b)=>b.score-a.score);
}
function omni71(q,limit){
  const s=String(q||'').trim();if(s.length<2&&!/[^\u0000-\u007f]/.test(s))return[];
  const words=words71(s),phrase=fold71(s),res=[];if(!words.length)return[];
  const add=(kind,icon,title,sub,view,ref,body,extra)=>{const r=score71(words,title,body,extra,phrase);if(!r.s)return;
    res.push({kind,icon,title:String(title||'Untitled'),sub,body,go:view,ref,score:r.s,all:r.all});};
  (BRAIN.docs||[]).forEach(d=>add('Brain','🧠',d.name,'',"brain",d,d.body,(d.tags||[]).join(' ')));
  GRAPHS.forEach(g=>g.nodes.forEach(n=>add('Graph','🕸',n.label,`${g.name} · ${n.type}`,'graphs',g,n.body)));
  TRACES.forEach(t=>add('Trace','📼',t.task||t.label,`${t.model} · ${String(t.ts).slice(0,10)}`,'brain',t,(t.content||'')+' '+(t.reasoning||'')));
  ACHATS.forEach(c=>add('Chat','💬',c.title,`${c.mode||'chat'} · ${(c.msgs||[]).length} messages`,'assistant',c,(c.msgs||[]).map(m=>typeof m.content==='string'?m.content:'').join('\n')));
  (PROMPTS||[]).forEach(p=>add('Prompt','📝',p.name,'','library',p,p.body,p.tags));
  (SKILLS||[]).forEach(k=>add('Skill','🎓',k.name,k.desc||'','library',k,k.body,k.desc));
  (CREATIONS||[]).forEach(c=>add('Creation','📦',c.title||c.name,'','creations',c,c.notes||c.note||'',(c.fileNames||[]).join(' ')));
  RSESSIONS.forEach(r=>add('Research','🔭',r.query,`${(r.findings||[]).length} results · ${String(r.ts).slice(0,10)}`,'brain',r,(r.findings||[]).map(f=>(f.title||'')+' '+(f.summary||'')).join('\n')));
  (OFW.docs||[]).forEach(d=>add('Document','📝',d.name,'In the Writer','office',d,String(d.html||'').slice(0,400000).replace(/<img[^>]*>/gi,' ').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&')));
  (OFC.books||[]).forEach(b=>add('Spreadsheet','📝',b.name,'In Calc','office',b,(b.sheets||[]).map(x=>Object.values(x.cells||{}).join(' ')).join('\n'),(b.sheets||[]).map(x=>x.name).join(' ')));
  const full=res.filter(r=>r.all);
  return mix71(full.length?full:res,limit||40).map(r=>{const b=snip71(r.body,words);delete r.body;r.sub=[r.sub,b].filter(Boolean).join(' · ');return r;});
}
/* Opens the thing that was found, not only the tab it lives in. */
function open71(r){
  const x=r&&r.ref;goEnsure(r.go);if(!x)return;
  const show=sel=>setTimeout(()=>{const b=document.querySelector(sel),d=b&&b.closest('details');if(d){d.open=true;d.scrollIntoView({block:'start'});}},160);
  if(r.kind==='Brain')return note71(x.id);
  if(r.kind==='Chat'){ACHAT=x.id;T40.stick=true;return renderAsst();}
  if(r.kind==='Prompt'){const i=PROMPTS.indexOf(x);if(i>=0)promptEditor(i);return;}
  if(r.kind==='Skill'){const i=SKILLS.indexOf(x);if(i>=0)skillEditor(i);return;}
  if(r.kind==='Creation'){CR_FILTER='all';const q=$('#cr-search');if(q)q.value=x.title||'';return renderCreations();}
  if(r.kind==='Graph'){GRAPH_ACTIVE=x.id;return renderGraphs();}
  if(r.kind==='Trace')return show('#tv-list [data-id="'+CSS.escape(x.id)+'"]');
  if(r.kind==='Research')return show('#bc-research [data-id="'+CSS.escape(x.id)+'"]');
  if(r.kind==='Document'||r.kind==='Spreadsheet'){
    const k=$('#of-live-kind');if(k)k.value=r.kind==='Document'?'native':'sheet-native';
    if(r.kind==='Document')ofwOpenDoc(x.id);else{OFC.active=x.id;ofcSaveState();}
    officeModeSwitch('live');
  }
}
/* PURE given palScore and omniSearch. What the search window lists, in order: pages and settings whose words match, then what
   you wrote, then loose letter matches, and those only while little else fits. */
function palList71(items,term,found){
  if(!term)return items.slice(0,40);
  const sc=items.map(it=>{const t=palScore(term,it.title),b=palScore(term,it.title+' '+(it.sub||''));return{it,s:t>1?t+60:b};}).filter(x=>x.s>0).sort((a,b)=>b.s-a.s);
  const strong=sc.filter(x=>x.s>1).map(x=>x.it),loose=sc.filter(x=>x.s<=1).map(x=>x.it),mine=found||[];
  const out=strong.slice(0,12).concat(mine,strong.slice(12,24));
  return out.length<6?out.concat(loose.slice(0,10)):out;
}

/* ═══ The Brain: nothing lost on the way in, out or to storage ═══ */
const BR71={seen:new Set(),at:new Map(),more71:'',bad:false,q:Promise.resolve(),bq:Promise.resolve(),said:0,more:60,find:'',used:'',t:0,key:''};
const brain71Max=()=>IDB.mode==='idb'?2000:500;
/* PURE. A file name of its own for every note. Names in any alphabet are kept; the second note with a name gets part of its id. */
function file71(name,id,taken){
  const base=fold71(name).replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'').slice(0,60)||'note';let f=base+'.md';
  for(let n=0;taken&&taken.has(f);n++)f=base.slice(0,48)+'-'+(String(id||'').slice(0,6)||'copy')+(n?n+1:'')+'.md';
  return f;
}
/* PURE. Notes from other tools can lack an id, a date, a kind or a file name. Each gets its own; the oldest note keeps its file. */
function brain71Fix(docs){
  const taken=new Set(['index.md']),ids=new Set();
  for(let i=docs.length-1;i>=0;i--){
    const d=docs[i];if(!d||typeof d!=='object'){docs.splice(i,1);continue;}
    if(!d.id||ids.has(d.id))d.id=uid()+uid();ids.add(d.id);
    if(typeof d.name!=='string'||!d.name.trim())d.name='Untitled note';
    if(typeof d.body!=='string')d.body=d.body==null?'':typeof d.body==='object'?JSON.stringify(d.body):String(d.body);
    const at=Date.parse(d.ts);if(typeof d.ts!=='string'||isNaN(at))d.ts=typeof d.ts==='number'?new Date(d.ts).toISOString():nowISO();
    if(!d.kind)d.kind='insight';if(!Array.isArray(d.tags))d.tags=[];if(d.on===undefined)d.on=true;
    const f=fold71(d.file);if(!f||taken.has(f)||/[\\/]/.test(f))d.file=file71(d.name,d.id,taken);
    taken.add(fold71(d.file));
  }
  return docs;
}
/* PURE. Two windows of this app share one store. Notes the other window added come in, notes it deleted go, and the newer
   edit of a note wins. `seen` holds the ids that both had at the last save. A note put back or edited after it was deleted
   stays: its time is later than the time of the deletion. */
function brain71Merge(mine,held,seen){
  if(!held||!Array.isArray(held.docs))return mine;
  const gone=Object.assign({},held.gone71||{},mine.gone71||{}),have=new Map((mine.docs||[]).map(d=>[d.id,d])),now=Date.now();
  seen.forEach(id=>{if(!have.has(id)&&!gone[id])gone[id]=now;});
  const dead=(d,g)=>!!(g&&g[d.id])&&!((d.upd71||0)>g[d.id]);
  const theirs=new Map(held.docs.filter(d=>d&&d.id).map(d=>[d.id,d]));
  let docs=(mine.docs||[]).filter(d=>!(dead(d,held.gone71)&&seen.has(d.id)&&!theirs.has(d.id)));
  docs=docs.map(d=>{const t=theirs.get(d.id);if(!t)return d;const o=(t.on71||0)>(d.on71||0)?t:d,on=o.on,at=o.on71;   /* the on and off switch has a time of its own */
    if((t.upd71||0)>(d.upd71||0))Object.assign(d,t);if(at){d.on=on;d.on71=at;}return d;});
  const add=held.docs.filter(d=>d&&d.id&&!have.has(d.id)&&!seen.has(d.id)&&!dead(d,gone));
  if(add.length){docs=docs.concat(add).sort((a,b)=>String(b.ts||'').localeCompare(String(a.ts||'')));}
  docs.forEach(d=>{delete gone[d.id];});
  mine.docs=docs;mine.gone71=Object.fromEntries(Object.entries(gone).sort((a,b)=>b[1]-a[1]).slice(0,2500));
  return mine;
}
/* PURE. Text another window wrote that this save would replace or delete without this window ever having seen it. */
function brain71Unseen(mine,held,at){
  const have=new Map((mine.docs||[]).map(d=>[d.id,d]));
  return((held&&held.docs)||[]).filter(t=>{if(!t||!at.has(t.id)||!((t.upd71||0)>at.get(t.id))||!String(t.body||'').trim())return false;
    const m=have.get(t.id);return m?(m.upd71||0)>=(t.upd71||0)&&m.body!==t.body:!(mine.gone71&&mine.gone71[t.id]);});
}
const brain71Known=()=>{BR71.seen=new Set(BRAIN.docs.map(d=>d.id));BR71.at=new Map(BRAIN.docs.map(d=>[d.id,d.upd71||0]));};
/* Pass 72 and older keep 500 notes and cut the rest off at the next new note. The rest is kept beside the Brain, so that
   someone who goes back to an older version and forward again finds it in Recently deleted. */
const more71Key=()=>'brainmore71::'+ACTIVE_PROJECT;
async function brain71More(){
  const more=BRAIN.docs.slice(500),sig=more.map(d=>d.id+':'+(d.upd71||0)).join();if(sig===BR71.more71)return;
  if(await IDB.set(more71Key(),more.length?more:null)!==false)BR71.more71=sig;
}
async function brain71Cut(saved){
  BR71.more71='';if(saved.docs.length>500){BR71.more71=null;return 0;}
  let m=null;try{m=await IDB.getStrict(more71Key());}catch(_){BR71.more71=null;return 0;}
  if(!Array.isArray(m)||!m.length)return 0;
  const have=new Set(saved.docs.map(d=>d.id)),gone=saved.gone71||{},lost=m.filter(d=>d&&d.id&&!have.has(d.id)&&!gone[d.id]);
  if(lost.length&&!await bin71Put(lost,'Left out by an older version of the app'))return 0;
  await IDB.set(more71Key(),null);
  if(lost.length)toast('An older version of the app keeps 500 notes. The '+(lost.length===1?'one':lost.length.toLocaleString())+' it left out '+(lost.length===1?'is':'are')+' in Recently deleted, where you can put '+(lost.length===1?'it':'them')+' back.',9000);
  return lost.length;
}
/* A note that could not be stored is said so, at most once a minute. */
function brain71Warn(t){if(Date.now()-BR71.said<60000)return;BR71.said=Date.now();try{persistFailBanner(t);}catch(_){toast(t,7000);}}
function brain71Save(){
  const key=brainKey();if(BR71.key&&BR71.key!==key)return Promise.resolve(false);   // the project is being switched: these notes belong to the one before
  const run=BR71.q.then(async()=>{
    let held=null;
    try{held=await IDB.getStrict(key);}
    catch(e){if(BR71.bad){brain71Warn('Your notes could not be read, so nothing was saved over them. Reload this page to try again.');return false;}}
    if((BR71.bad||!BR71.key)&&held){BRAIN=Object.assign({},BRAIN,held,{docs:BRAIN.docs});}
    BR71.bad=false;
    const lost=brain71Unseen(BRAIN,held,BR71.at);if(lost.length)await bin71Put(lost,'Changed in another window');
    brain71Merge(BRAIN,held,BR71.seen);brain71Fix(BRAIN.docs);
    const ok=await IDB.set(key,BRAIN)!==false;
    if(ok){brain71Known();await brain71More();}
    else brain71Warn(IDB.mode==='memory'?'This browser is not storing anything, so your notes last until you close the page. Export them as a zip from the Brain.':'Your notes could not be stored: browser storage is full. Export them as a zip, then free some space.');
    return ok;
  });
  BR71.q=run.catch(()=>{});return run;
}
async function brain71Load(){
  try{const saved=await IDB.getStrict(brainKey());BR71.bad=false;BR71.key=brainKey();
    if(saved&&saved.docs){brain71Fix(saved.docs);BR71.seen=new Set(saved.docs.map(d=>d.id));BR71.at=new Map(saved.docs.map(d=>[d.id,d.upd71||0]));await brain71Cut(saved);}
    return saved||null;}
  catch(e){BR71.bad=true;BR71.key=brainKey();BR71.seen=new Set();BR71.at=new Map();brain71Warn('Your notes could not be read just now. They are still stored. Reload this page to try again.');return null;}
}
/* Recently deleted: what was deleted, replaced, pushed out or expired, kept until you empty it. */
const bin71Key=()=>'brainbin71::'+ACTIVE_PROJECT;
async function bin71List(){try{return await IDB.getStrict(bin71Key())||[];}catch(_){return null;}}
function bin71Put(docs,why){
  const run=BR71.bq.then(async()=>{const l=await bin71List();if(l===null)return false;const at=Date.now();
    return await IDB.set(bin71Key(),docs.map(d=>({at,why,doc:Object.assign({},d)})).concat(l).slice(0,2500))!==false;});
  BR71.bq=run.catch(()=>{});return run;
}
async function bin71Take(keep){const run=BR71.bq.then(async()=>{const l=await bin71List();return l!==null&&await IDB.set(bin71Key(),l.filter(keep))!==false;});BR71.bq=run.catch(()=>{});return run;}
function brain71Draw(){
  for(const f of [renderBrainList,renderBrainStatus,renderBrainConsole,renderBrainDomains])try{f();}catch(e){console.warn('[brain]',e);}
}
async function brain71Drop(ids,why){
  const set=new Set(ids),gone=BRAIN.docs.filter(d=>set.has(d.id));if(!gone.length)return 0;
  if(!await bin71Put(gone,why||'Deleted')&&!confirm('There is no room to keep a copy in Recently deleted. Delete for good?'))return 0;
  BRAIN.docs=BRAIN.docs.filter(d=>!set.has(d.id));await brainSave();brain71Draw();
  undo71(gone.length===1?'Deleted “'+cut71(gone[0].name)+'”.':'Deleted '+gone.length+' notes.',()=>brain71Back(gone));
  return gone.length;
}
/* Puts notes back where they were, by date. A note that is here already is replaced only when `over` says so. */
async function brain71Back(docs,over){
  let n=0;const back=new Map();
  for(const d of docs){
    const i=BRAIN.docs.findIndex(x=>x.id===d.id),copy=Object.assign({},d,{upd71:Date.now(),expires:d.expires&&d.expires<Date.now()?null:d.expires});
    if(i>=0){if(!over)continue;BRAIN.docs[i]=copy;}
    else{const at=BRAIN.docs.findIndex(x=>String(x.ts)<=String(d.ts));if(at<0)BRAIN.docs.push(copy);else BRAIN.docs.splice(at,0,copy);}
    BR71.seen.delete(d.id);back.set(d.id,String(d.body));n++;
  }
  const ok=await brainSave();if(ok!==false)await bin71Take(x=>back.get(x.doc.id)!==String(x.doc.body));
  brain71Draw();toast(ok===false?'Put back, but it could not be stored':n===1?'Put back':n+' notes put back',2400);return n;
}
async function bin71Show(){
  const l=await bin71List();
  openModal(`<h3 style="margin-top:0">Recently deleted</h3>`+(l===null?'<p class="help">This list could not be read just now. Nothing was lost; try again.</p>':
    !l.length?'<p class="help">Nothing here. Notes you delete or replace are kept here until you empty the list.</p>':
    `<div class="row" style="gap:8px;margin-bottom:10px"><button class="btn small" id="bin71-all">Put all ${l.length} back</button><button class="btn ghost small" id="bin71-empty">Empty the list</button></div>
    <div class="bin71">${l.slice(0,200).map((x,i)=>`<div class="nr71"><div class="nr71-t"><b>${esc(x.doc.name)}</b><small>${esc(x.why||'Deleted')}, ${esc(ago40(new Date(x.at).toISOString())||'just now')} · ${esc(cut71(String(x.doc.body).replace(/\s+/g,' '),80))}</small></div>
      <button class="btn small" data-bin71="${i}">Put back</button></div>`).join('')}</div>${l.length>200?'<p class="help">Showing the newest 200.</p>':''}`));
  document.querySelectorAll('[data-bin71]').forEach(b=>b.onclick=async()=>{b.disabled=true;await brain71Back([l[+b.dataset.bin71].doc],true);bin71Show();});
  const all=$('#bin71-all');if(all)all.onclick=async()=>{all.disabled=true;const by=new Map();l.slice().reverse().forEach(x=>by.set(x.doc.id,x.doc));await brain71Back([...by.values()]);closeModal();};
  const em=$('#bin71-empty');if(em)em.onclick=async()=>{if(!confirm('Delete these '+l.length+' for good?'))return;await bin71Take(()=>false);bin71Show();};
}
/* At the limit the oldest notes move to Recently deleted, and that is said. With no room there, they stay. */
async function brain71Room(){
  const max=brain71Max();if(BRAIN.docs.length<=max)return 0;
  const out=BRAIN.docs.slice().sort((a,b)=>String(a.ts).localeCompare(String(b.ts))).slice(0,BRAIN.docs.length-max),set=new Set(out);
  if(!await bin71Put(out,'The Brain was full'))return 0;
  BRAIN.docs=BRAIN.docs.filter(d=>!set.has(d));
  toast('The Brain holds '+max.toLocaleString()+' notes. '+(out.length===1?'The oldest one was':'The '+out.length+' oldest were')+' moved to Recently deleted.',6000);
  return out.length;
}
/* Many notes in one go: one save and one sync, and never at the cost of a note that is already here. */
async function brain71Many(list){
  const room=Math.max(0,brain71Max()-BRAIN.docs.length),take=(list||[]).slice(0,room);
  const docs=take.map(m=>({id:uid()+uid(),name:m.name||'Untitled note',file:'',kind:m.kind||'insight',tags:m.tags||[],body:m.body||'',source:m.source||'',ts:m.ts||nowISO(),on:m.on!==false}));
  BRAIN.docs=docs.concat(BRAIN.docs);brain71Fix(BRAIN.docs);
  const ok=docs.length?await brainSave()!==false:true;
  const disk=docs.length?await brainFlush(docs):{ok:true};
  return{added:ok?docs.length:0,failed:ok?0:docs.length,full:(list||[]).length-take.length,disk:disk.ok?'':disk.err||'the folder could not be written'};
}

/* ── import ── */
/* PURE. What an import would do, note by note, before anything changes. */
function brain71Plan(list,have,o){
  const r={add:[],over:[],same:[],kept:[],empty:[]},id=(n,b)=>fold71(n)+'\n'+String(b||'').trim(),here=new Set((have||[]).map(d=>id(d.name,d.body))),by=new Map((have||[]).map(d=>[fold71(d.name),d])),used=new Map();
  for(const d of list||[]){
    const body=String(d.body||'').trim();let name=d.name,k=fold71(name);
    if(!body&&!(o&&o.keepEmpty)){r.empty.push(name);continue;}
    if(body&&here.has(id(name,body))){r.same.push(name);continue;}   /* two notes can share a name */
    if(used.has(k)){
      if(used.get(k)===body){r.same.push(name);continue;}
      const dir=String(d.folder||'').split('/').pop();let n=2,next=dir?d.name+' ('+dir+')':d.name+' 2';
      while(used.has(fold71(next)))next=d.name+' '+(++n);
      name=next;k=fold71(name);
    }
    used.set(k,body);
    const old=by.get(k),as=name===d.name?d:Object.assign({},d,{name});
    if(!old){r.add.push(as);continue;}
    if(String(old.body||'').trim()===body)r.same.push(name);
    else if(o&&o.overwrite)r.over.push({old,d:as});
    else r.kept.push(name);
  }
  return r;
}
/* PURE. The result of an import in words: what came in, and what did not and why. */
function import71Says(r){
  const n=(x,one,many)=>x===1?'1 '+one:x.toLocaleString()+' '+many,some=l=>l.slice(0,5).join(', ')+(l.length>5?' and '+(l.length-5)+' more':''),out=[];
  out.push(n(r.added,'note added','notes added')+(r.merged?', '+n(r.merged,'updated','updated'):'')+'.');
  if(r.same)out.push(n(r.same,'was','were')+' here already.');
  if(r.kept&&r.kept.length)out.push(n(r.kept.length,'note has','notes have')+' the name of a different note of yours, so yours was kept: '+some(r.kept)+'. To replace yours, tick “overwrite same-named notes” and import again. The old text goes to Recently deleted.');
  if(r.empty&&r.empty.length)out.push(n(r.empty.length,'file is','files are')+' empty: '+some(r.empty)+'.');
  if(r.bad&&r.bad.length)out.push(n(r.bad.length,'file could','files could')+' not be read: '+some(r.bad)+'.');
  if(r.left)out.push(n(r.left,'file was','files were')+' left out: one import reads 2,000 files. Import the rest in parts.');
  if(r.full)out.push(n(r.full,'note','notes')+' did not fit: the Brain is full. Delete some and import again.');
  if(r.failed)out.push(n(r.failed,'note','notes')+' could not be stored: browser storage is full.');
  if(r.disk)out.push('Saved in the app, but not to your folder: '+r.disk+'.');
  return out;
}
/* Files, folders and zips as {path,text}. Files that are not notes keep their path, because the folder around the notes says
   which app they came from. */
async function import71Read(list){
  const out={files:[],bad:[],left:0},note=/\.(md|markdown|txt)$/i;let n=0;
  const put=async(path,read)=>{
    if(!note.test(path))return void(out.files.length<6000&&out.files.push({path,text:''}));
    if(++n>2000){out.left++;return;}
    try{out.files.push({path,text:String(await read()).replace(/^\ufeff/,'')});}catch(_){out.bad.push(path.split('/').pop());}
  };
  const text=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result||'');r.onerror=()=>rej(r.error);r.readAsText(f);});
  const bytes=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsArrayBuffer(f);});
  for(const f of list){
    const path=f.webkitRelativePath||f.name;
    if(/\.zip$/i.test(f.name)){
      try{const z=await lxUnzip(await bytes(f));if(!z.entries.length)throw new Error('empty');
        for(const e of z.entries)if(!/(^|\/)(__MACOSX|\._)/.test(e.path))await put(e.path,()=>new TextDecoder().decode(e.bytes));}
      catch(_){out.bad.push(f.name);}
    }else await put(path,()=>text(f));
  }
  return out;
}

/* ── one note, open ── */
/* Words typed into a note and not saved yet survive a closed window and a reload. */
function draft71(key,v){if(v!==undefined)return store.set('notedraft71',v?Object.assign({key},v):{});const d=store.get('notedraft71',{});return d.key===key?d:null;}
function note71(id){
  const d=BRAIN.docs.find(x=>x.id===id);if(!d)return toast('That note is not here any more. Look in Recently deleted.',3200);
  const dr=draft71(id),v=dr?Object.assign({},d,dr):d;
  const kinds=[...new Set(['insight','decision','research','reference','idea','success','pitfall','mistake',d.kind])];
  openModal(`<h3 style="margin-top:0">Note</h3>${dr?'<p class="help" id="ne71-back">Your unsaved changes are back. <button type="button" class="btn ghost small" id="ne71-fresh">Use the saved note</button></p>':''}
    <label class="field">Title<input type="text" id="ne71-name" value="${esc(v.name)}"></label>
    <label class="field" style="margin-top:8px">Note<textarea id="ne71-body" rows="12">${esc(v.body)}</textarea></label>
    <div class="ne71-two"><label class="field">Kind<select id="ne71-kind">${kinds.map(k=>`<option${k===v.kind?' selected':''}>${esc(k)}</option>`).join('')}</select></label>
      <label class="field">Tags<input type="text" id="ne71-tags" value="${esc((v.tags||[]).join(', '))}" autocapitalize="off"></label></div>
    <label class="chk" style="margin-top:10px"><input type="checkbox" id="ne71-on"${v.on!==false?' checked':''}> Use this note in answers</label>
    <p class="help">Added ${esc(new Date(d.ts).toLocaleDateString([],{dateStyle:'medium'}))}${d.source?' from '+esc(cut71(d.source,80)):''}. ${d.hits?'Used '+d.hits+(d.hits===1?' time':' times')+(d.last71?', last '+esc(ago40(new Date(d.last71).toISOString())||'just now'):'')+'.':'Not used in an answer yet.'}${d.expires?' Expires '+esc(new Date(d.expires).toLocaleDateString())+'.':''}</p>
    <div class="row" style="gap:8px"><button class="btn" id="ne71-save">Save</button><button class="btn ghost" id="ne71-copy">Copy</button><button class="btn ghost" id="ne71-del">Delete</button></div>`);
  const read=()=>({name:$('#ne71-name').value,body:$('#ne71-body').value,kind:$('#ne71-kind').value,tags:$('#ne71-tags').value.split(',').map(t=>t.trim().replace(/^#/,'')).filter(Boolean),on:$('#ne71-on').checked});
  ['name','body','kind','tags','on'].forEach(k=>{$('#ne71-'+k).addEventListener('input',()=>draft71(id,read()));});
  const fr=$('#ne71-fresh');if(fr)fr.onclick=()=>{draft71(id,null);note71(id);};
  $('#ne71-copy').onclick=()=>navigator.clipboard.writeText($('#ne71-body').value).then(()=>toast('Copied',1600),()=>toast('The browser blocked copying. Select the text and copy it.',3600));
  $('#ne71-del').onclick=async()=>{draft71(id,null);closeModal();await brain71Drop([id]);};
  $('#ne71-save').onclick=async()=>{
    const n=read();if(!n.name.trim())return toast('Give it a title',2200);
    const t=BRAIN.docs.find(x=>x.id===id);if(!t)return toast('This note was deleted somewhere else. Copy your text first.',4000);
    const b=$('#ne71-save');b.disabled=true;
    if(n.body!==t.body&&t.body.trim())await bin71Put([t],'Before an edit');
    Object.assign(t,n,{name:n.name.trim(),upd71:Date.now(),on71:n.on!==(t.on!==false)?Date.now():t.on71});
    const ok=await brainSave();if(ok===false){b.disabled=false;return toast('Not stored: browser storage is full. Your text is still here.',5000);}
    draft71(id,null);const disk=await brainFlush([t]);closeModal();brain71Draw();
    toast(disk.ok?'Saved':'Saved in the app, but not to your folder: '+disk.err,disk.ok?1800:5000);
  };
}
/* The notes of this brain, as rows you can tap. Used by the Brain tab; Forge keeps its own list. */
function notes71Rows(docs,more){
  return docs.slice(0,more).map(d=>`<button type="button" class="nr71" data-note71="${esc(d.id)}"><span class="nr71-t"><b>${esc(d.name)}</b>
    <small>${esc(cut71(String(d.body).replace(/\s+/g,' '),110))}</small></span>
    <span class="nr71-k">${esc(d.kind)}${d.on===false?' · off':''}${d.hits?' · used '+d.hits:''}</span></button>`).join('')+
    (docs.length>more?`<button type="button" class="btn ghost" id="bc-more71" style="width:100%">Show more (${(docs.length-more).toLocaleString()} left)</button>`:'');
}
function brain71Console(docs){
  const el=$('#bc-notes71');if(!el)return;
  const list=BR71.find.trim()?find71Notes(BR71.find,docs,500).map(h=>h.doc):docs;
  el.innerHTML=!docs.length?'<p class="help">No notes yet. Write one, import some, or save an answer with its Brain button.</p>':
    !list.length?'<p class="help">No note matches “'+esc(BR71.find)+'”.</p>':notes71Rows(list,BR71.more);
  const c=$('#bc-count71');if(c)c.textContent=BR71.find.trim()?list.length+' of '+docs.length.toLocaleString():docs.length?docs.length.toLocaleString()+(docs.length===1?' note':' notes'):'';
  const m=$('#bc-more71');if(m)m.onclick=()=>{BR71.more+=200;brain71Console(brainLive());};
  const off=$('#bc-off71');if(off)off.hidden=BRAIN.on||!docs.length;
}
function brain71Init(){
  const q=$('#bc-q71');if(!q)return;
  q.addEventListener('input',()=>{BR71.find=q.value;BR71.more=60;clearTimeout(BR71.t);BR71.t=setTimeout(()=>brain71Console(brainLive()),120);});
  $('#bc-new71').onclick=()=>{const b=$('#brain-new');if(b)b.onclick();};
  $('#bc-bin71').onclick=()=>bin71Show();
  $('#bc-zip71').onclick=()=>{const b=$('#brain-export');if(b)b.onclick();};
  $('#bc-on71').onclick=async()=>{BRAIN.on=true;await brainSave();const c=$('#brain-on');if(c)c.checked=true;brain71Draw();toast('Your notes are used in answers now',2400);};
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-note71]');if(b)note71(b.dataset.note71);});
  /* the "Write a note" window keeps what was typed until it is saved */
  document.addEventListener('input',e=>{if(/^nb-(name|body|kind)$/.test(e.target.id||''))draft71('new',{name:($('#nb-name')||{}).value||'',body:($('#nb-body')||{}).value||'',kind:($('#nb-kind')||{}).value||''});});
  brain71Console(brainLive());
}
function draft71Fill(){const d=draft71('new');if(!d||!(d.name||d.body))return;$('#nb-name').value=d.name||'';$('#nb-body').value=d.body||'';if(d.kind)$('#nb-kind').value=d.kind;toast('The note you had not saved is back',2600);}

/* ── which notes went into an answer ── */
/* PURE. The newest thing the person asked in this chat. The empty answer being written comes after it, and reading that one
   instead is why the Brain used to pick its notes without knowing the question. */
function asked71(c){
  for(let i=((c&&c.msgs)||[]).length-1;i>=0;i--){const m=c.msgs[i];if(m&&m.role==='user')return String(typeof m.content==='string'?m.content:Array.isArray(m.content)?m.content.map(p=>p&&p.text||'').join(' '):'').slice(0,4000);}
  return '';
}
function notes71Mark(c,used){
  const m=((c&&c.msgs)||[]).slice(-1)[0];if(!m||m.role!=='assistant'||!m.streaming)return;
  const names=used?((BRAIN.lastInjection||{}).docs||[]).slice(0,12):[];
  if(names.length)m.notes71=names.map(n=>({n,id:(BRAIN.docs.find(d=>d.name===n)||{}).id||''}));else delete m.notes71;
}
function notes71HTML(m){
  const l=m&&m.notes71;if(!Array.isArray(l)||!l.length||m.streaming)return '';
  return `<details class="n71"><summary>${l.length===1?'1 note':l.length+' notes'} from your Brain</summary><div class="n71-l">${l.map(x=>x.id?`<button type="button" class="n71-c" data-note71="${esc(x.id)}">${esc(cut71(x.n,48))}</button>`:`<span class="n71-c">${esc(cut71(x.n,48))}</span>`).join('')}</div></details>`;
}
/* How often a note helped. Domains and the archive list rank by this, and nothing ever counted it. One question counts once. */
function brain71Used(names,task){
  const t=String(task||'').trim();if(!t||SPILL54.hold||BR71.used===t)return 0;
  BR71.used=t;const set=new Set(names),now=Date.now();let n=0;
  BRAIN.docs.forEach(d=>{if(set.has(d.name)){d.hits=(+d.hits||0)+1;d.last71=now;n++;}});
  if(n){clearTimeout(brain71Used._t);brain71Used._t=setTimeout(()=>{brainSave();},6000);}
  return n;
}
/* PURE. A long paragraph as pieces of a few sentences. One paragraph longer than the room in a prompt used to stop every note. */
function piece71(t,max){
  max=max||600;if(t.length<=max)return[t];
  const out=[];let cur='';
  (t.match(/[^.!?。！？]+(?:[.!?。！？]+["'”’)\]]*\s*|$)/g)||[t]).forEach(s=>{
    while(s.length>max){if(cur){out.push(cur.trim());cur='';}const cutAt=s.lastIndexOf(' ',max)>max/2?s.lastIndexOf(' ',max):max;out.push(s.slice(0,cutAt).trim());s=s.slice(cutAt);}
    if(cur&&cur.length+s.length>max){out.push(cur.trim());cur='';}
    cur+=s;});
  if(cur.trim())out.push(cur.trim());
  return out.filter(Boolean);
}
/* PURE. Search words in scripts the older tokeniser could not read. Plain English text gives none, so its ranking is unchanged. */
function bm71More(s){
  const t=String(s||'').toLowerCase();if(!/[^\u0000-\u007f]/.test(t))return[];
  const out=(fold71(t).match(/[a-z0-9]{3,}/g)||[]).filter(w=>!BM_STOP.has(w));
  (fold71(t).match(/[\p{L}\p{N}]*[^\u0000-\u007f\s\p{P}\p{S}][\p{L}\p{N}]*/gu)||[]).forEach(w=>{
    if(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u.test(w)){const c=[...w];if(c.length===1)out.push(w);for(let i=0;i<c.length-1;i++)out.push(c[i]+c[i+1]);}
    else if(w.length>2)out.push(w);});
  return out;
}

/* ═══ Library ═══ */
/* PURE. An edited skill keeps what the editor does not show: when to use it, its other files and where it came from. */
function skill71Keep(old,name,raw){
  const p=parseSkillMd(raw,name||'skill'),head=/^---\s*\r?\n([\s\S]*?)\r?\n---/.exec(raw||''),own=!!head&&/^description:/im.test(head[1]);
  return Object.assign({},old||{},{name:String(name||'').trim()||p.name,desc:own||!(old&&old.desc)?p.desc:old.desc,body:p.body||raw,on:!old||old.on!==false});
}
/* A skill uploaded again replaces the one with its name. Two with one name meant the old one kept being used. */
function skill71Put(rec){
  const i=SKILLS.findIndex(s=>fold71(s.name)===fold71(rec.name));
  if(i<0){SKILLS.push(rec);return 'new';}
  if(SKILLS[i].body===rec.body)return 'same';
  SKILLS[i]=Object.assign({},SKILLS[i],rec,{on:SKILLS[i].on});return 'updated';
}
function gone71(list,i,save,draw,what){
  const x=list()[i];if(!x)return;
  list().splice(i,1);save();draw();
  undo71('Deleted '+what+' “'+cut71(x.name)+'”.',()=>{const l=list();l.splice(Math.min(i,l.length),0,x);save();draw();toast('Put back',1800);});
}
