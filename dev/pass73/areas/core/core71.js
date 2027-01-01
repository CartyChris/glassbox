/* ═══════════════════ PASS 71, CORE — connections that come back, backups that restore, calls that keep what arrived ═══════════════════ */

/* ── IndexedDB: a phone closes the connection when the app is put away ── */
/* PURE. Does this error mean the connection is gone (so a new one will work), not that the browser refused the data? */
function idbLost71(e){
  const n=String(e&&e.name||''),m=String(e&&e.message||e||'');
  return n==='InvalidStateError'||/connection (is closing|is closed|was lost)|connection to indexed ?(db|database) server lost|database connection/i.test(m);
}
/* Runs one piece of database work; when the connection has died, opens a new one and runs it again, once. */
async function idb71(run){
  const db=await IDB.open();
  try{return await run(db);}
  catch(e){if(!idbLost71(e))throw e;if(IDB.db===db)IDB.db=null;return run(await IDB.open());}
}
/* Opens the database. A first open that fails or never answers is tried once more: without it the whole visit ran on the
   small fallback store and looked as if everything had been lost. */
async function idbOpen71(){
  const once=()=>new Promise((res,rej)=>{
    let over=false,r=null;const t=setTimeout(()=>{over=true;rej(new Error('indexedDB did not answer'));},6000);
    const end=f=>v=>{clearTimeout(t);f(v);};
    r=indexedDB.open('glassbox',1);
    r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('kv'))d.createObjectStore('kv');};
    r.onsuccess=()=>{const d=r.result;if(over)return d.close();
      const gone=()=>{if(IDB.db===d)IDB.db=null;};d.onclose=gone;d.onversionchange=()=>{gone();d.close();};end(res)(d);};
    r.onerror=()=>end(rej)(r.error||new Error('indexedDB blocked'));
    r.onblocked=()=>end(rej)(new Error('indexedDB blocked'));});
  if(typeof indexedDB==='undefined'||!indexedDB)throw new Error('no indexedDB here');
  try{return await once();}
  catch(e){if(e&&e.name==='SecurityError')throw e;await sleep(250);return once();}
}

/* ── long lists: one place per project ── */
/* PURE given the project. Where a long list lives in IndexedDB, and the name its note goes by. */
function spillId71(k,pid){const p=pid||ACTIVE_PROJECT;return p==='default'||!PROJECT_KEYS.includes(k)?k:'p.'+p+'.'+k;}
function spillAt71(k,pid){const p=pid||ACTIVE_PROJECT;return p==='default'||!PROJECT_KEYS.includes(k)?'spill54:'+k:'p.'+p+'.spill54:'+k;}
/* Waits until every long list written so far has really been stored. Call before a reload. */
async function spill71Flush(){await SPILL54.q;return !Object.keys(SPILL54.bad||{}).length;}
/* Before leaving a project: its long lists are in their own place already, so this only makes sure they have landed. */
async function spill71Swap(from,to){
  if(!await spill71Flush())throw new Error('browser storage is full');
}
/* Changes localStorage all or nothing: when one write does not fit, every key named is put back as it was. */
function ls71(keys,fn,undo){
  const was=keys.map(k=>[k,localStorage.getItem(k)]);
  try{return fn();}
  catch(e){
    keys.forEach(k=>localStorage.removeItem(k));was.forEach(([k,v])=>{if(v!=null)localStorage.setItem(k,v);});
    if(undo)undo();
    throw new Error(e&&e.name==='QuotaExceededError'?'browser storage is full':String(e&&e.message||e));
  }
}
/* Puts the open project away and brings another one in. Nothing has changed when this throws. Each value is moved, not
   copied, so a switch needs no spare room. */
async function projectMove71(pid){
  const from=ACTIVE_PROJECT;if(away73())throw new Error('another window opened a different project, so reload this page first');
  await spill71Swap(from,pid);
  ls71(PROJECT_KEYS.flatMap(k=>['gb.'+k,pKey(from,k),pKey(pid,k)]).concat('gb.projects','gb.activeProject'),()=>{
    PROJECT_KEYS.forEach(k=>{
      const live=localStorage.getItem('gb.'+k),next=localStorage.getItem(pKey(pid,k));
      ['gb.'+k,pKey(from,k),pKey(pid,k)].forEach(x=>localStorage.removeItem(x));
      if(live!=null)localStorage.setItem(pKey(from,k),live);
      if(next!=null)localStorage.setItem('gb.'+k,next);});
    ACTIVE_PROJECT=pid;const p=activeProject();if(p)p.lastUsed=nowISO();
    localStorage.setItem('gb.projects',JSON.stringify(PROJECTS));localStorage.setItem('gb.activeProject',JSON.stringify(pid));
  },()=>{ACTIVE_PROJECT=from;});
  SPILL54.moving=true;                                                    // until the reload: memory still holds the other project
  UPD52_T=0;await upd52Snap(APP_BUILD);                                   // what an update compares with is this project now, not the one before
}
/* Takes what a deleted project kept in IndexedDB. */
async function projectGone71(pid){
  const m=spill54Meta();
  for(const k of Object.keys(SPILL54.keys)){delete m[spillId71(k,pid)];await IDB.set(spillAt71(k,pid),null);}
  spill54SetMeta(m);for(const k of [brainKey(pid),sv71Key(pid),'brainbin71::'+pid])await IDB.set(k,null);
}
/* The open project's put-away copy is a second copy of what is open, and it took up to half of the room there is. It is
   written again when the project is left. Not on the first start of a new build, which compares storage with a snapshot. */
function projectTidy71(){
  if(!store.get('projectsMigrated',false)||store.get('build52','')!==APP_BUILD||store.get('activeProject','default')!==ACTIVE_PROJECT)return 0;
  let n=0;PROJECT_KEYS.forEach(k=>{const p=pKey(ACTIVE_PROJECT,k),v=localStorage.getItem(p);if(v!=null){n+=v.length;localStorage.removeItem(p);}});
  return n;
}

/* ── going to this build, back to an older one, and forward again ── */
/* Builds before pass 71 keep 60 chats, 150 runs and 500 notes, and put every project's chats in the one shared place. Somebody who
   opens an older build for a moment (a saved build, a rollback) and sends one message there would cut everything beyond that. So
   what an older build can reach is kept a second time under a name it does not know: see `keep73` and `over73`. */
const OLD73={assistantchats:60,runs:150};
/* PURE. What else is stored in the same transaction as `k`: [[name, value] …]. */
function also73(k,v){
  const l=/^spill54:(.+)$/.exec(k);if(l&&OLD73[l[1]])return[['keep73:'+l[1],v]];
  if(/^brain::/.test(k))return[['over73:'+k,v&&Array.isArray(v.docs)&&v.docs.length>400?v.docs.slice(200):null]];
  return[];
}
/* PURE. A list as it is now plus what the kept copy has and it lacks, except chats deleted here. `gone`: [[id, when] …]. */
function back73(now,kept,gone){
  const dead=new Map(gone||[]);
  return spill54Merge(now,(Array.isArray(kept)?kept:[]).filter(x=>x&&!((dead.get(x.id)||0)>=(x.u71||1))));
}
/* The first start after another build was open here: put back what that one could not keep. A list well under the older limit was not
   cut, so nothing is put back there and what was deleted in the older build stays deleted. */
async function return73(){
  const was=store.get('build52','');if(!was||was===APP_BUILD)return 0;let n=0;
  for(const k of Object.keys(OLD73)){
    const kept=await IDB.getStrict('keep73:'+k);if(typeof kept!=='string')continue;
    const at=await IDB.getStrict('spill54:'+k),here=ACTIVE_PROJECT==='default'?'gb.'+k:pKey('default',k);
    let head=null,full=null,old=null;try{head=JSON.parse(localStorage.getItem(here)||'[]');}catch(_){}try{full=JSON.parse(at||'[]');}catch(_){}try{old=JSON.parse(kept);}catch(_){}
    const now=spill54Merge(head,full);if(now.length<OLD73[k]-10)continue;const all=back73(now,old,k==='assistantchats'?store.get('asstGone71',[]):[]);if(all.length===now.length)continue;
    if(await IDB.set('spill54:'+k,JSON.stringify(all))!==false)n+=all.length-now.length;
  }
  for(const p of PROJECTS){
    const k=brainKey(p.id),over=await IDB.getStrict('over73:'+k);if(!Array.isArray(over)||!over.length)continue;
    const b=await IDB.getStrict(k);if(!b||!Array.isArray(b.docs)||b.docs.length<450)continue;
    const have=new Set(b.docs.map(d=>d&&d.id)),add=over.filter(d=>d&&!have.has(d.id)&&!(b.gone71||{})[d.id]);if(!add.length)continue;
    b.docs=b.docs.concat(add);if(await IDB.set(k,b)!==false)n+=add.length;
  }
  return n;
}
/* The database did not open: note how much is here, and say so when part of a long list is only in there. */
function off73(){
  SPILL54.off={assistantchats:ACHATS.length,creations:CREATIONS.length};
  const m=spill54Meta();if(!['assistantchats','creations','runs'].some(k=>{const x=m[spillId71(k)];return x&&x.n>x.kept;}))return;
  setTimeout(()=>toast('The browser did not open its storage, so older chats and Creations are not shown. They are still kept. Close Glassbox Jet and open it again.',10000),1500);
}
/* A chat that comes back out of a backup is not deleted any more; the note that it was would take it away again. */
function undead73(...lists){
  const ids=new Set(lists.flatMap(l=>Array.isArray(l)?l.map(c=>c&&c.id):[])),g=store.get('asstGone71',[]);if(!Array.isArray(g)||!g.some(x=>ids.has(x[0])))return;
  store.set('asstGone71',g.filter(x=>!ids.has(x[0])));
}
/* PURE. Settings an update may put back. Work is not a setting: an older copy of a list would push out what was made since, and the lists
   of one project never go into another. */
function setting73(k,snapPid,pid){
  const b=String(k).replace(/^gb\./,'');
  if(/^(spill54|assistantchats|runs|creations|relays|ws|projects|activeProject|projectsMigrated|asstGone71|upd71|p\..*)$/.test(b))return false;
  return snapPid===pid||!PROJECT_KEYS.includes(b);
}
/* PURE. What an update lost is put back, except what belongs to a project that is not the open one: switching project reloads the page, a
   new build can arrive in that very reload, and one project's lists then turned up in the other. */
function lost73(k,snapPid,pid){const b=String(k).replace(/^gb\./,'');return snapPid===pid||!(PROJECT_KEYS.includes(b)||/^p\./.test(b));}
function snapPid73(keys){try{return JSON.parse((keys||{})['gb.activeProject']||'"default"');}catch(_){return 'default';}}

/* ── two windows ── */
/* Where a setting of this window's project is in localStorage. Another window can open a different project; from then on this one's work
   goes to its own project's place and no longer over the other's. */
function lsKey73(k){
  if(!SPILL54.home||SPILL54.hold||!PROJECT_KEYS.includes(k))return 'gb.'+k;
  return away73()?pKey(ACTIVE_PROJECT,k):'gb.'+k;
}
function away73(){const now=localStorage.getItem('gb.activeProject');return !!now&&now!==JSON.stringify(ACTIVE_PROJECT);}
/* Runs, relays and Creations that another window added come in here, so that the next save of this window does not drop them. */
const SYNC73={t:0};
function had73(k,v){const h=SPILL54.had[k]||(SPILL54.had[k]=new Set());(Array.isArray(v)?v:[]).forEach(x=>{if(x&&x.id!=null)h.add(x.id);});return h;}
async function pull73(){
  let n=0;
  for(const k of ['runs','creations','relays']){
    if(SPILL54.hold||SPILL54.moving||!SPILL54.ok||away73())return n;
    const mine=k==='creations'?CREATIONS:store.get(k,[]);let theirs=[];try{theirs=JSON.parse(localStorage.getItem('gb.'+k)||'[]');}catch(_){}
    if(spill54Meta()[spillId71(k)])try{theirs=spill54Merge(theirs,JSON.parse(await IDB.get(spillAt71(k),'[]')||'[]'));}catch(_){}
    if(SPILL54.hold||SPILL54.moving||away73()||!Array.isArray(theirs))return n;
    const had=had73(k,mine),add=theirs.filter(x=>x&&x.id!=null&&!had.has(x.id));if(!add.length)continue;
    had73(k,add);n+=add.length;const all=add.concat(mine);
    if(k==='creations'){CREATIONS=all;if(currentView()==='creations')try{renderCreations();}catch(_){}}
    SPILL54.mem[k]=JSON.stringify(all);
  }
  return n;
}
addEventListener('storage',e=>{
  if(!e||!e.key)return;
  if(e.key==='gb.activeProject'&&SPILL54.home&&away73()&&PROJECTS)toast('Another window opened a different project. This one still shows “'+((activeProject()||{}).name||'')+'” and saves to it. Reload this page to follow.',9000);
  if(/^gb\.(runs|creations|relays|spill54)$/.test(e.key)){clearTimeout(SYNC73.t);SYNC73.t=setTimeout(()=>pull73().catch(x=>console.warn('[pull73]',x)),700);}
});

/* ── backups ── */
/* Never in a backup and never taken from one: keys and the settings that hold them, what may run without asking, caches, and
   notes that only mean something in this browser. */
const SKIP71=/^(key|settings|providers|connectors|conns|connSecrets|bridgeToken|cloudbridge|agentmail|hermes|openbot|unsloth|paperclip|harnessrouter|nod42|comfy|gfx54|juice\w*|trustAllow42|trifecta|computeruse|appctl42|catalog\w*|rcache|netlog|netpending|actlog|activations|breakers|ckpts|spans|logs?|lr48.*|spill54|alt54\w*|activeProject|projectsMigrated|persist|build52|upd\w*|kl45h|quirks51|gauntletLast|safe50|skinPending|cs55init|skillsSeeded\d*|p\..*)$/;
/* PURE. The same value without anything that looks like a credential. */
function scrub71(v,d){
  if(typeof v==='string')return v.length>15&&v.length<5000&&!/\s/.test(v)&&auditSecretScan(v).length?'':v;
  if(!v||typeof v!=='object'||(d||0)>12)return v;
  if(Array.isArray(v))return v.map(x=>scrub71(x,(d||0)+1));
  const o={};
  Object.keys(v).forEach(k=>{const x=v[k];
    if(typeof x==='string'&&x&&(/^(api_?key|token|gh_?token|secret|client_?secret|pass(word|wd)?|cookie|bearer|authorization|access_?token|refresh_?token)$/i.test(k)||(/^key$/i.test(k)&&/^[\w.~+\/=-]{20,}$/.test(x))))return;
    o[k]=scrub71(x,(d||0)+1);});
  return o;
}
const BODY71=/^(wosApp:|wosFiles:|a3dAsset:|lxApp:|artlib:|asset\.|genasset\.|plugin:|plug53:|att59:|print3d:)|^(specs36|tutor38|studio-versions71(:[\w-]{1,40})?|paint71|rea:evidence|eeinv\.[\w-]{1,60}|ed3-scene69(-at)?)$/;
/* Everything else this browser holds that a person made, and the other projects. */
async function backupMore71(out,o){
  out.project=ACTIVE_PROJECT;
  stateKeys().forEach(k=>{if(k in out.data||SKIP71.test(k))return;const v=store.get(k,null);if(v!=null)out.data[k]=scrub71(v);});
  ['trueforge','connx'].forEach(k=>{if(out.data[k])out.data[k]=scrub71(out.data[k]);});
  let keys=[];try{keys=await idb71(db=>new Promise((res,rej)=>{const t=db.transaction('kv').objectStore('kv').getAllKeys();t.onsuccess=()=>res(t.result);t.onerror=()=>rej(t.error);}));}catch(_){}
  let left=0,used=JSON.stringify(out.idb).length;
  for(const k of keys){
    if(typeof k!=='string'||!BODY71.test(k)||k in out.idb)continue;
    try{let v=await IDB.getStrict(k);if(v==null)continue;if(/^(rea:|eeinv\.)/.test(k))v=scrub71(v);const n=JSON.stringify(v).length;if(used+n>o.max){left++;continue;}used+=n;out.idb[k]=v;}catch(_){left++;}
  }
  if(left)out.leftOut=Math.max(out.leftOut||0,left);
  if(o.projects)await projectsOut71(out);
  return out;
}
/* The projects that are put away: what each keeps in localStorage, its long lists and its Brain. */
async function projectsOut71(out){
  out.project=ACTIVE_PROJECT;out.others={};
  for(const p of PROJECTS){
    if(p.id===ACTIVE_PROJECT)continue;const rec={data:{},brain:null};
    for(const k of PROJECT_KEYS){
      let v=null;try{v=JSON.parse(localStorage.getItem(pKey(p.id,k)));}catch(_){}
      if(SPILL54.keys[k]){const f=await IDB.get(spillAt71(k,p.id),null);if(typeof f==='string')try{v=spill54Merge(v,JSON.parse(f));}catch(_){}}
      if(v!=null)rec.data[k]=v;
    }
    rec.brain=await IDB.get(brainKey(p.id),null);out.others[p.id]=rec;
  }
}
/* PURE. What is here plus what is in the file. Nothing here is dropped or overwritten: lists gain what they lack, the same
   chat keeps its longer copy, and a setting that exists on both sides stays as it is here. */
function merge71(cur,v,d){
  if(cur==null||cur==='')return v==null?cur:v;if(v==null)return cur;
  if(Array.isArray(cur)&&Array.isArray(v)){
    const byId=new Map(v.filter(x=>x&&x.id!=null&&Array.isArray(x.msgs)).map(x=>[x.id,x]));
    return spill54Merge(cur.map(x=>{const y=x&&byId.get(x.id);return y&&y.msgs.length>(x.msgs||[]).length?y:x;}),v);
  }
  if(typeof cur==='object'&&typeof v==='object'&&!Array.isArray(cur)&&!Array.isArray(v)&&(d||0)<6){
    const o=Object.assign({},cur);Object.keys(v).forEach(k=>{if(k!=='__proto__')o[k]=merge71(cur[k],v[k],(d||0)+1);});return o;
  }
  return cur;
}
/* PURE. Something that arrives able to run on its own (a plugin, a timed flow) arrives switched off. */
function off71(v){
  const go=(x,d)=>{if(!x||typeof x!=='object'||d>4)return x;if(Array.isArray(x))return x.map(y=>go(y,d+1));
    const o={};Object.keys(x).forEach(k=>{o[k]=k==='on'&&x[k]===true?false:go(x[k],d+1);});return o;};
  return go(v,0);
}
const RUNS71=/^(plug53|plugins|flow53|monitors|triggers)$/;
/* Brings a backup or a bundle back. Returns {groups, failed}: how many kinds of things it held, and what did not fit. */
async function restore71(b,mode){
  if(!b||b.app!=='Glassbox Jet'||!b.data||typeof b.data!=='object')throw new Error('That file is not a Glassbox Jet backup. Choose the .json or .zip file that Glassbox Jet saved.');
  const merge=mode!=='replace',failed=[],known=new Set(PROJECTS.map(p=>p.id));
  (Array.isArray(b.data.projects)?b.data.projects:[]).forEach(p=>{if(p&&/^[\w-]{1,40}$/.test(String(p.id||''))&&!known.has(p.id)){known.add(p.id);PROJECTS.push(p);}});
  const home=b.project&&known.has(b.project)?b.project:ACTIVE_PROJECT;
  const put=async(pid,k,v)=>{
    if(RUNS71.test(k))v=off71(v);
    if(pid===ACTIVE_PROJECT){if(store.set(k,merge?k==='ui'?Object.assign({},v,store.get(k,null)):merge71(store.get(k,null),v):v)===false)failed.push(k);return;}
    let cur=null;try{cur=JSON.parse(localStorage.getItem(pKey(pid,k)));}catch(_){}
    if(SPILL54.keys[k]&&SPILL54.ok){const f=await IDB.get(spillAt71(k,pid),null);if(typeof f==='string')try{cur=spill54Merge(cur,JSON.parse(f));}catch(_){}}
    let next=merge?merge71(cur,v):v;
    const long=SPILL54.keys[k]&&SPILL54.ok,far=long&&Array.isArray(next)&&(JSON.stringify(next).length>SPILL54.cap||(k==='assistantchats'&&next.length>60));
    if(far){
      if(await IDB.set(spillAt71(k,pid),JSON.stringify(next))===false){failed.push(k);return;}
      const m=spill54Meta();m[spillId71(k,pid)]={n:next.length,at:Date.now()};spill54SetMeta(m);next=spill54Head(next,SPILL54.cap);}
    try{localStorage.setItem(pKey(pid,k),JSON.stringify(next));}catch(_){failed.push(k);return;}
    /* the whole list fits here now: a longer one left in the database would be added back to it when that project opens */
    if(long&&!far){if(await IDB.set(spillAt71(k,pid),null)===false){failed.push(k);return;}const m=spill54Meta();if(m[spillId71(k,pid)]){delete m[spillId71(k,pid)];spill54SetMeta(m);}}
  };
  const brain=async(pid,v)=>{if(!v||typeof v!=='object')return;
    try{const cur=merge?await IDB.getStrict(brainKey(pid)):null;if(await IDB.set(brainKey(pid),cur?merge71(cur,v):v)===false)failed.push('brain');}catch(_){failed.push('brain');}};
  for(const [k,v] of Object.entries(b.data)){if(k==='projects'||SKIP71.test(k))continue;
    await put(PROJECT_KEYS.includes(k)?home:ACTIVE_PROJECT,k,v);}
  await brain(home,b.brain);
  for(const [pid,rec] of Object.entries(b.others||{})){if(!known.has(pid)||pid===home||!rec)continue;
    for(const [k,v] of Object.entries(rec.data||{}))if(PROJECT_KEYS.includes(k))await put(pid,k,v);
    await brain(pid,rec.brain);}
  await bodies71(b.idb,merge,failed);
  undead73(b.data.assistantchats,...Object.values(b.others||{}).map(r=>r&&r.data&&r.data.assistantchats));
  if(store.set('projects',PROJECTS)===false)failed.push('projects');
  if(!await spill71Flush())failed.push('chats and Creations');
  return{groups:Object.keys(b.data).length,failed:[...new Set(failed)]};
}
/* The apps, pictures and files behind the lists. */
async function bodies71(idb,merge,failed){
  for(const [k,v] of Object.entries(idb||{})){
    if(!BODY71.test(k))continue;
    try{const cur=merge?await IDB.getStrict(k):null;
      if(cur!=null&&!(Array.isArray(cur)&&Array.isArray(v)))continue;
      if(await IDB.set(k,cur?merge71(cur,v):v)===false)failed.push(k.split(/[:.]/)[0]);}catch(_){failed.push(k.split(/[:.]/)[0]);}
  }
}
/* A backup file as an object, from the .json or from the .zip. */
async function restoreRead71(file){
  const zip=/^PK/.test(new TextDecoder('latin1').decode(new Uint8Array(await file.slice(0,2).arrayBuffer())));
  let text='';
  if(zip){const ix=await att61ZipIndex(file),name=[...ix.keys()].find(n=>/(^|\/)workspace\.json$/.test(n));
    if(!name)throw new Error('That ZIP holds no workspace.json, so there is nothing to restore from it.');
    text=new TextDecoder().decode(await ix.get(name).read());
  }else text=await file.text();
  try{return JSON.parse(text);}catch(_){throw new Error('That file could not be read. Choose the .json or .zip file that Glassbox Jet saved.');}
}
/* PURE. What a backup holds, in a few words. */
function restoreSays71(b){
  const d=b.data||{},n=(x,one,many)=>x?x+' '+(x===1?one:many):'';
  const len=x=>Array.isArray(x)?x.length:0;
  return [n(len(d.assistantchats),'chat','chats'),n(len(d.creations),'creation','creations'),n(len(b.brain&&b.brain.docs),'Brain note','Brain notes'),
    n(len(d.ofw&&d.ofw.docs),'document','documents'),n(len(d.webos&&d.webos.apps),'desktop app','desktop apps'),n(Object.keys(b.others||{}).length,'other project','other projects')].filter(Boolean).join(', ');
}
/* Choose a file, see what is in it, choose what happens. */
function restorePick71(){
  const i=document.createElement('input');i.type='file';i.accept='.json,.zip,application/json,application/zip';
  i.onchange=async()=>{const f=i.files[0];if(!f)return;try{restoreAsk71(await restoreRead71(f));}catch(e){toast(e.message,6000);}};
  i.click();return i;
}
function restoreAsk71(b){
  const state=b&&b.__glassbox==='state';
  if(!state&&(!b||b.app!=='Glassbox Jet'||!b.data))return toast('That file is not a Glassbox Jet backup. Choose the .json or .zip file that Glassbox Jet saved.',6000);
  const when=b.ts&&!isNaN(new Date(b.ts))?' from '+new Date(b.ts).toLocaleString([],{dateStyle:'medium',timeStyle:'short'}):'',what=state?'Settings and lists, keys included':restoreSays71(b);
  openModal(`<h3 style="margin-top:0">Restore this backup?</h3>
    <p class="help" style="font-size:14px">${esc('A backup'+when+'.'+(what?' It holds: '+what+'.':''))}</p>
    <button class="btn r71-go" data-r71="merge" type="button">Add to what is here</button>
    <p class="help">Keeps everything you have and adds what is missing.</p>
    <button class="btn ghost r71-go" data-r71="replace" type="button">Replace what is here</button>
    <p class="help">${state?'What is here now can be put back once.':'Saves a point to go back to first (Settings, Points you can go back to).'}</p>
    ${state?'':'<p class="help">Keys are never in a backup. New plugins and timed flows arrive switched off.</p>'}
    <p class="help" id="r71-say" role="status"></p>`);
  $$('.overlay [data-r71]').forEach(x=>x.onclick=()=>restoreGo71(b,x.dataset.r71));
}
async function restoreGo71(b,mode){
  const say=t=>{const e=$('#r71-say');if(e)e.textContent=t;};
  $$('.overlay [data-r71]').forEach(x=>{x.disabled=true;});say('Restoring. Keep this page open.');
  try{
    let r;
    if(b.__glassbox==='state'){r=await stateImport(b,{mode});if(r.error)throw new Error(r.error);r.groups=r.wrote;}
    else{
      if(mode==='replace'&&!await ckptTake('before restoring a backup','restore'))throw new Error('No point to go back to could be saved, so nothing was changed. Free some storage, or choose Add to what is here.');
      r=await restore71(b,mode);
    }
    if(r.failed&&r.failed.length){say('Restored, except: '+r.failed.slice(0,8).join(', ')+'. Browser storage is full. Free some space and restore again. Reload to see what did come back.');return;}
    SPILL54.moving=true;say('Restored. Reloading.');setTimeout(()=>location.reload(),700);
  }catch(e){say(String(e&&e.message||e));$$('.overlay [data-r71]').forEach(x=>{x.disabled=false;});}
}
/* Settings → Wipe: everything this app keeps in the browser, not only the small half of it. */
async function wipe71(){
  SPILL54.moving=SPILL54.hold=true;
  localStorage.clear();try{sessionStorage.clear();}catch(_){}
  if(await IDB.probe()!=='idb'){localStorage.clear();return true;}
  try{await idb71(db=>new Promise((res,rej)=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').clear();t.oncomplete=()=>res();t.onabort=t.onerror=()=>rej(t.error||new Error('not cleared'));}));return true;}
  catch(e){console.warn('[wipe]',e);return false;}
}

/* ── downloads ── */
/* PURE. Half the callers say (name, text) and half say (text, name, type): the second kind saved a file called after its own
   contents with its name inside. Returns [name, text] whichever way round they came. */
function dlArgs71(a,b,type){
  const name=s=>typeof s==='string'&&s.length<=200&&!/[\n<>{}]/.test(s),ext=s=>name(s)&&/\.[a-z0-9]{1,8}$/i.test(s);
  return type&&name(b)&&!(ext(a)&&!ext(b))?[b,a]:[a,b];
}

/* ── model calls ── */
/* Waits, and stops waiting at once when the person presses Stop. */
function nap71(ms,signal){
  return new Promise((res,rej)=>{
    const no=()=>{clearTimeout(t);rej(new DOMException('Aborted','AbortError'));};
    const t=setTimeout(()=>{if(signal)signal.removeEventListener('abort',no);res();},ms);
    if(signal){if(signal.aborted)return no();signal.addEventListener('abort',no,{once:true});}
  });
}
const netLost71=e=>!!e&&e.name!=='AbortError'&&/failed to fetch|load failed|network ?error|network connection was lost|connection (was )?(lost|reset|closed)|error in input stream|terminated/i.test(String(e.message||e));
/* PURE. What to say when a request never got an answer. The browser's own words stay in, for the code that reads them. */
function netSays71(url,raw,online){
  let host='';try{host=new URL(url).hostname;}catch(_){}
  return (online===false?'This device is offline, so the message was not sent. Reconnect, then send it again.':'Could not reach '+(host||'the model')+'. Check your connection, then send it again.')+' ('+String(raw||'no answer').slice(0,80)+')';
}
/* One request to a provider. A connection that fails at once (a phone that has just woken up) is tried a second time. */
async function send71(url,init,route,acc){
  for(let k=0;;k++){
    const t=performance.now();
    try{return await fetch(url,Object.assign({},init,{signal:init.signal}));}
    catch(e){
      if(!netLost71(e)||(route&&route.local)||(init.signal&&init.signal.aborted))throw e;
      const on=typeof navigator==='undefined'||navigator.onLine!==false;
      if(!k&&on&&!(acc&&acc.hop71)&&performance.now()-t<2500){await nap71(700,init.signal);continue;}
      const x=new Error(route&&route.viaBridge&&addrSpace(url)?'The local bridge is not answering. Start it again, then send the message again. ('+e.message+')':netSays71(route&&route.url||url,e.message,on));
      x.net71=true;x.off71=!on;throw x;
    }
  }
}
/* PURE. Should a refused request be sent again, and after how long? 0 = no. */
function again71(status,after,tries,hop){
  if(hop)return 0;                                                        // Auto · free goes to the next model instead
  const ra=Number.isFinite(after)&&after>0?after:0;
  if(status===429)return tries<2&&ra<=20?Math.max(1,ra||(tries+1)*3)*1000:0;
  return tries<1&&/^(502|503|504|529)$/.test(String(status))&&ra<=5?(ra||1.5)*1000:0;
}
/* PURE. A refusal, with how long the provider asked for and what to do next. The status stays first: other code reads it. */
function httpSays71(status,msg,o){
  const x=o||{},who=x.name||'this provider';
  const next=status===401||status===403?(x.keyed?'The key for '+who+' was refused. Check it in Settings.':''):status===402?'The account at '+who+' is out of credit. Add some there, or pick another model.':
    status===429?'Wait a little, then send it again, or pick another model.':status>=500?'The trouble is at '+who+'. Send it again in a minute, or pick another model.':'';
  return 'HTTP '+status+': '+(String(msg||'').trim().slice(0,260)||'no reason given')+(status===429&&x.after>0?' (retry after '+Math.ceil(x.after)+' s)':'')+(next?' '+next:'');
}
/* An answer that broke off part of the way: say so, and hand over what had arrived. null = some other error. */
function dropped71(e,last){
  const p=String(last&&last.content||'');if(!p.trim())return null;
  if(!netLost71(e)||e.net71){try{if(!e.partial)e.partial=p;}catch(_){}return null;}
  const x=new Error('The connection dropped after '+p.length.toLocaleString()+' characters. What had arrived is kept.');
  x.stalled='dropped';x.partial=p;return x;
}
/* PURE. The text a second model can carry straight on from, or '' when it has to start again. */
function carry71(opts,err){
  const o=opts||{},p=String(err&&err.partial||'');
  return p.trim().length>40&&!o.response_format&&!(o.tools&&o.tools.length)&&!(o.extra&&o.extra.tools)?p:'';
}
function holdPartial71(x,err){if(err&&err.partial){x.partial=err.partial;x.stalled=err.stalled||'dropped';}return x;}
/* PURE. Everything a request asks for besides its messages: two requests are the same only when this is too. */
function same71(body){const o=Object.assign({},body);delete o.messages;delete o.input;delete o.instructions;return JSON.stringify(o);}
/* PURE. May this answer stand in for the next identical request? Not when it was cut, stopped without saying that it was done, went round in circles or only called a tool. */
function keepable71(acc){return !!acc&&!acc.degenerated&&!acc.stalled&&!acc.partial&&!(acc.open73&&!acc.finishReason)&&!/^(length|loop|content_filter|error)$/.test(String(acc.finishReason||''))&&!(acc.toolCalls&&acc.toolCalls.some(Boolean));}

/* ── updates ── */
/* PURE. What tells one served copy of the page from another, without reading it. */
function mark71(h){
  const g=n=>{try{return (h&&h.get(n))||'';}catch(_){return '';}},tag=g('etag').replace(/^W\//,'');
  return tag||(g('last-modified')?g('last-modified')+'|'+g('content-length'):'');
}
