/* ═══════════════════ PASS 52 — your changes survive every update, and each update is checked against them ═══════════════════
   Everything a person sets — Upgrade's additions and themes, Harness² libraries, Customise, providers, skills, output settings —
   lives in this browser's storage, which a new build of GlassBox reads as it is. Two things can still go wrong: an update that
   drops or rewrites a setting, and an update that no longer agrees with something the person added. So:
   · a snapshot of the person's settings is kept fresh in IndexedDB (on leaving the tab, and every five minutes);
   · the first time a new build opens, anything the snapshot had that is now missing or unreadable is put back (then one reload);
   · then the full health check (the gauntlet) runs once, in idle time, and the result says what was carried over and whether
     anything fails — with the failing checks named, and a button that puts every setting back as it was before the update. */
const UPD52_SKIP=/^gb\.(catalog|catalogMeta|rcache|spans|netlog|actlog|logs?|lr48|recent42|hub39|tipFold|build52|upd52)/;
function upd52Collect(){
  const o={};let size=0;
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k||!/^gb\./.test(k)||UPD52_SKIP.test(k))continue;
    const v=localStorage.getItem(k);if(v==null||v.length>400000)continue;size+=v.length;if(size>4e6)break;o[k]=v;}}catch(_){}
  return o;
}
/* PURE. What an update lost: settings the previous build had that are gone now, or that no longer parse. */
function upd52Lost(before,now){
  const out=[],ok=v=>{try{JSON.parse(v);return true;}catch(_){return false;}};
  Object.entries(before||{}).forEach(([k,v])=>{const cur=(now||{})[k];if(cur==null||(ok(v)&&!ok(cur)))out.push(k);});
  return out;
}
/* PURE. What the person has made their own, counted, for the report. */
function upd52Mine(src){
  const s=src||{},n=k=>{try{return JSON.parse(s[k]||'null');}catch(_){return null;}};
  const up=n('gb.upgrade42')||{},h2=n('gb.harness2')||{},ui=n('gb.ui')||{},prov=n('gb.providers')||[],sk=n('gb.skills')||[];
  return{upgrades:(up.log||[]).filter(x=>x&&!x.undone).length,themes:(up.themes||[]).length,harness2:Object.keys(h2.library||{}).length,
    customise:Object.keys(ui).length,providers:(Array.isArray(prov)?prov:[]).filter(p=>p&&(p.key||p.on)).length,skills:(Array.isArray(sk)?sk:[]).length,settings:Object.keys(s).length};
}
let UPD52_T=0;
async function upd52Snap(build){
  if(Date.now()-UPD52_T<60000)return;UPD52_T=Date.now();
  try{await IDB.set('snap52',{build,at:Date.now(),keys:upd52Collect()});}catch(e){console.warn('settings snapshot not saved',e);}
}
async function upd52Boot(){
  const now=typeof APP_BUILD!=='undefined'?APP_BUILD:'',prev=store.get('build52','');
  if(!now)return;
  const snapLater=()=>{document.addEventListener('visibilitychange',()=>{if(document.hidden)upd52Snap(now);});setInterval(()=>upd52Snap(now),300000);setTimeout(()=>upd52Snap(now),15000);};
  if(!prev||prev===now){store.set('build52',now);snapLater();return;}
  /* a new build: put back what it lost, once */
  let snap=null;try{snap=await IDB.get('snap52',null);}catch(_){}
  const lost=snap&&snap.build!==now?upd52Lost(snap.keys,upd52Collect()):[];
  if(lost.length&&!sessionStorage.getItem('gb52restored')){
    let failed=0;lost.forEach(k=>{try{localStorage.setItem(k,snap.keys[k]);}catch(e){failed++;}});if(failed)console.warn(failed+' setting(s) could not be put back (storage full?)');
    try{sessionStorage.setItem('gb52restored',String(lost.length));}catch(_){}
    location.reload();return;
  }
  const restored=+(sessionStorage.getItem('gb52restored')||0);try{sessionStorage.removeItem('gb52restored');}catch(_){}
  store.set('build52',now);
  try{if(snap&&snap.build!==now)await IDB.set('snap52prev',snap);}catch(e){console.warn('pre-update snapshot not kept',e);}
  snapLater();
  const run=()=>{let res=null,err='';
    try{res=gauntletRun();}catch(e){err=String(e&&e.message||e);}
    const mine=upd52Mine(upd52Collect());
    const rep={from:prev,to:now,at:nowISO(),restored,mine,passed:res?res.passed:0,total:res?res.total:0,
      failed:res?res.results.filter(r=>!r.ok).map(r=>({id:r.id,sub:r.sub||''})).slice(0,40):[],err};
    store.set('upd52report',rep);upd52Tell(rep);};
  (typeof requestIdleCallback==='function'?f=>requestIdleCallback(f,{timeout:8000}):f=>setTimeout(f,4000))(run);
}
function upd52Words(rep){
  const m=rep.mine||{},bits=[m.upgrades&&m.upgrades+' upgrade'+(m.upgrades===1?'':'s'),m.themes&&m.themes+' theme'+(m.themes===1?'':'s'),m.harness2&&m.harness2+' Harness² librar'+(m.harness2===1?'y':'ies'),
    m.providers&&m.providers+' provider'+(m.providers===1?'':'s'),m.skills&&m.skills+' skill'+(m.skills===1?'':'s')].filter(Boolean);
  return 'GlassBox updated. Carried over: '+(bits.length?bits.join(', ')+' and ':'')+(m.settings||0)+' saved settings'+(rep.restored?' ('+rep.restored+' put back after the update dropped them)':'')+'. ';
}
function upd52Tell(rep){
  const ok=!rep.err&&rep.total&&!rep.failed.length;
  if(ok){toast(upd52Words(rep)+'Health check: '+rep.passed+'/'+rep.total+' passed.',6500);return;}
  openModal(`<h3 style="margin-top:0">GlassBox updated — the health check found something</h3>
    <p class="help">${esc(upd52Words(rep))}</p>
    <p class="help">${rep.err?'The health check could not run: '+esc(rep.err):'Health check: <b>'+rep.passed+'/'+rep.total+'</b> passed. These failed:'}</p>
    ${rep.failed.length?`<div class="mono mini" style="max-height:30vh;overflow:auto;white-space:pre-wrap">${esc(rep.failed.map(f=>f.id+(f.sub?'  ('+f.sub+')':'')).join('\n'))}</div>`:''}
    <p class="help">If one of these is an area you changed (Upgrade, Customise, Harness², a skill or a provider), the update and your change disagree. You can put every setting back as it was before the update, or keep going and undo a single upgrade in the Upgrade tab.</p>
    <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" id="upd52-restore" type="button">Put my settings back as before the update</button>
      <button class="btn ghost" id="upd52-again" type="button">Run the health check again</button><button class="btn ghost" id="upd52-ok" type="button">Keep going</button></div>`);
  const r=$('#upd52-restore');if(r)r.onclick=async()=>{let s=null;try{s=await IDB.get('snap52prev',null);}catch(_){}
    if(!s||!s.keys)return toast('No snapshot from before the update is available',3000);
    let bad=0;Object.entries(s.keys).forEach(([k,v])=>{try{localStorage.setItem(k,v);}catch(e){bad++;}});toast(bad?bad+' setting(s) could not be written back (storage full) — the rest are back; reloading':'Settings put back — reloading',2400);setTimeout(()=>location.reload(),600);};
  const a=$('#upd52-again');if(a)a.onclick=()=>{closeModal&&closeModal();gauntletQuickRun();};
  const k=$('#upd52-ok');if(k)k.onclick=()=>{try{closeModal();}catch(_){}};
}
