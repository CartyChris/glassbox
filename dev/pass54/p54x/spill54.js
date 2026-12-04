/* ═══════════════════ PASS 54 — chat and run history no longer overflow localStorage ═══════════════════
   localStorage is small (~5 MB per site, shared by every setting), synchronous, and the health check rightly refuses any
   gb.* value over 64 KB in it ("store-no-bulk-in-localstorage"). Two lists grow without bound for anyone who uses
   GlassBox a lot: the Assistant's chats and the run history (290 KB and 118 KB in one real profile). Now, when either
   passes 48 KB, the whole list goes to IndexedDB and localStorage keeps only the newest items that fit. Boot loads the
   whole lists into memory before anything else runs, so every reader (all of them synchronous) still sees everything.
   Without IndexedDB (some private modes) nothing changes from before. While the self-test runs, nothing is spilled and
   memory is put back afterwards, so a test's fake data can never reach your real copy. */
/* PURE. The newest items (the list is newest first) whose JSON fits in `cap` characters. */
function spill54Head(list,cap){
  const a=Array.isArray(list)?list:[];let lo=0,hi=a.length;
  while(lo<hi){const mid=(lo+hi+1)>>1;if(JSON.stringify(a.slice(0,mid)).length<=cap)lo=mid;else hi=mid-1;}
  return a.slice(0,lo);
}
/* PURE. Put the two copies back together: what localStorage holds (newest, possibly written after IndexedDB) first, then
   every older item IndexedDB has that is not already there — matched by id when items have one. */
function spill54Merge(head,full){
  const key=x=>x&&typeof x==='object'&&x.id!=null?'id:'+x.id:'j:'+JSON.stringify(x);
  const out=(Array.isArray(head)?head:[]).slice(),seen=new Set(out.map(key));
  (Array.isArray(full)?full:[]).forEach(x=>{const k=key(x);if(!seen.has(k)){seen.add(k);out.push(x);}});
  return out;
}
function spill54Meta(){try{return JSON.parse(localStorage.getItem('gb.spill54')||'{}')||{};}catch(_){return{};}}
function spill54SetMeta(m){try{localStorage.setItem('gb.spill54',JSON.stringify(m));}catch(e){console.warn('[spill54] meta',e);}}
/* store.set for the spilled keys. Returns true when the value is safely kept. */
function spill54Set(k,v){
  const s=JSON.stringify(v);
  const plain=()=>{try{localStorage.setItem('gb.'+k,s);return true;}
    catch(e){try{if(typeof persistFailBanner==='function')persistFailBanner('Could not save “'+k+'”. '+(e&&e.name==='QuotaExceededError'?'Browser storage is full.':String(e.message||e)));}catch(_){}return false;}};
  if(SPILL54.hold){SPILL54.mem[k]=s;return plain();}                       // during the self-test: plain, and put back afterwards
  if(!SPILL54.ok){SPILL54.dirty[k]=1;return plain();}                      // before boot has loaded the full copies
  SPILL54.mem[k]=s;
  if(!Array.isArray(v)||s.length<=SPILL54.cap){
    const ok=plain();
    if(ok&&SPILL54.spilled[k]){delete SPILL54.spilled[k];const m=spill54Meta();delete m[k];spill54SetMeta(m);IDB.set('spill54:'+k,null).catch(e=>console.warn('[spill54] clear',e));}
    return ok;
  }
  const head=spill54Head(v,SPILL54.cap);
  try{localStorage.setItem('gb.'+k,JSON.stringify(head));}catch(e){console.warn('[spill54] head',e);}
  SPILL54.spilled[k]=1;const m=spill54Meta();m[k]={n:v.length,kept:head.length,at:Date.now()};spill54SetMeta(m);
  const gen=SPILL54.gen[k]=(SPILL54.gen[k]||0)+1;
  IDB.set('spill54:'+k,s).then(ok=>{
    if(ok===false&&gen===SPILL54.gen[k]){console.warn('[spill54] IndexedDB refused',k);
      if(!plain()&&typeof persistFailBanner==='function')persistFailBanner('Could not save all of “'+k+'”: IndexedDB and localStorage both refused it.');}
  }).catch(e=>{console.warn('[spill54] write',k,e);plain();});
  return true;
}
/* Boot, first thing: load the full lists, merge anything written before this ran, and move any list already over the
   limit (every profile from before pass 54) out of localStorage. */
async function spill54Hydrate(){
  try{
    if(await IDB.probe()!=='idb')return false;
    const meta=spill54Meta();
    for(const k of Object.keys(SPILL54.keys)){
      const ls=localStorage.getItem('gb.'+k);let lsVal=null;try{lsVal=ls==null?null:JSON.parse(ls);}catch(_){}
      let full=null;if(meta[k]){const f=await IDB.get('spill54:'+k,null);try{full=typeof f==='string'?JSON.parse(f):null;}catch(_){}}
      if(Array.isArray(full)){SPILL54.mem[k]=JSON.stringify(spill54Merge(Array.isArray(lsVal)?lsVal:[],full));SPILL54.spilled[k]=1;}
    }
    SPILL54.ok=true;
    for(const k of Object.keys(SPILL54.keys)){
      const cur=SPILL54.mem[k]!=null?SPILL54.mem[k]:localStorage.getItem('gb.'+k);
      if(cur&&(cur.length>SPILL54.cap||SPILL54.dirty[k])){let v=null;try{v=JSON.parse(cur);}catch(_){}if(Array.isArray(v))spill54Set(k,v);}
      delete SPILL54.dirty[k];
    }
    if(SPILL54.mem.assistantchats!=null){const before=ACHATS.length;ACHATS=store.get('assistantchats',[]);
      if(ACHATS.length!==before&&typeof currentView==='function'&&currentView()==='assistant'&&typeof renderAsst==='function')try{renderAsst();}catch(_){}}
    return true;
  }catch(e){console.warn('[spill54] could not load the full lists',e);return false;}
}
/* The self-test may write fake values; while it runs nothing spills, and memory is restored afterwards. */
function spill54Freeze(){
  const saved=Object.assign({},SPILL54.mem),was=SPILL54.hold;SPILL54.hold=true;
  return()=>{SPILL54.mem=saved;SPILL54.hold=was;};
}
