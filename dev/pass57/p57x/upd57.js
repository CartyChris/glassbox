/* ═══ PASS 57 — updates that land, and a banner that cannot loop ═══
   Two bugs made "A newer version is ready" come back after every click:
     • the check compared this page's build with ./index.html — wherever the page was opened from another file (the
       desktop launcher serves GlassBox.html from a folder; any folder where the two files differ), no reload could ever
       make them agree;
     • "Update now" reloaded and hoped: nothing noticed when the reload brought back the same old build.
   Now the check asks for THIS page's own address, every attempt is remembered (gb.upd57), and a second attempt that did not
   land clears this app's service worker and caches and loads a cache-busted address. If that still does not land, the
   banner stops asking and says why instead. There is only ever one update: a reload loads the newest build directly. */
/* PURE. The address to fetch to learn which build this page would load now (the page's own path, never another file). */
function upd57SelfUrl(loc){const p=String((loc&&loc.pathname)||'/');return p||'/';}
/* PURE. What clicking "Update to latest" should do, given the last attempt. */
function upd57Plan(state,served,now){
  const s=state||{},recent=s.to===served&&now-(+s.at||0)<15*60000;
  const tries=recent?(+s.tries||0)+1:1;
  return{tries,mode:tries===1?'reload':tries===2?'hard':'stuck'};
}
function upd57State(){try{return JSON.parse(localStorage.getItem('gb.upd57')||'null')||{};}catch(_){return{};}}
function upd57Save(s){try{localStorage.setItem('gb.upd57',JSON.stringify(s));}catch(e){console.warn('[upd57] could not remember the update attempt',e);}}
/* On boot: did the last update land? */
function upd57Boot(){
  const s=upd57State();if(!s.to)return;
  if(s.to===APP_BUILD){upd57Save({});setTimeout(()=>{try{toast('Updated to the latest Glassbox Jet (build '+APP_BUILD.slice(0,8)+')',3200);}catch(_){}},1200);}
}
async function upd57Served(){
  try{const r=await fetch(upd57SelfUrl(location),{cache:'no-store',signal:deadline(DL_API)});const t=await r.text();
    const m=/const APP_BUILD='([0-9a-f]{8,})'/.exec(t);return m?m[1]:'';}catch(_){return'';}
}
function upd57Stuck(served){
  const s=upd57State();return !!(s.stuck&&s.stuck===served);
}
async function upd57Apply(){
  const bar=$('#pwa-update'),served=PWA.served||await upd57Served()||'';
  const plan=upd57Plan(upd57State(),served,Date.now());
  upd57Save({to:served,tries:plan.tries,at:Date.now()});
  const go=()=>{const u=new URL(location.href);u.searchParams.set('gbv',(served||Date.now().toString(36)).slice(0,12));location.replace(u.toString());};
  if(plan.mode==='stuck'){
    upd57Save({to:served,tries:plan.tries,at:Date.now(),stuck:served});
    if(bar)bar.innerHTML=`<span>This window keeps loading build ${esc(APP_BUILD.slice(0,8))} although the server has ${esc((served||'?').slice(0,8))}. `+
      `That happens when the page comes from somewhere else than the update (a saved copy, a folder with an older file, or a proxy). `+
      `Open the newest copy directly: <a href="${esc(location.pathname)}?gbv=${esc(Date.now().toString(36))}" target="_blank" rel="noopener">open the latest</a>.</span>`+
      `<button class="btn ghost small" id="pwa-dismiss57">Dismiss</button>`;
    const l=$("#pwa-dismiss57");if(l)l.onclick=()=>bar.remove();
    return;
  }
  if(bar){const b=$('#pwa-doupdate');if(b){b.disabled=true;b.textContent='Updating…';}}
  try{
    if(plan.mode==='hard'){
      /* the first reload did not land: forget this app's worker and caches, then load a cache-busted address */
      try{const regs=await navigator.serviceWorker.getRegistrations();await Promise.all(regs.map(r=>r.unregister()));}catch(_){}
      try{const ks=await caches.keys();await Promise.all(ks.filter(k=>/^glassbox/i.test(k)).map(k=>caches.delete(k)));}catch(_){}
      return go();
    }
    const w=PWA.reg&&PWA.reg.waiting;
    if(w){let done=false;w.postMessage('skipWaiting');
      navigator.serviceWorker.addEventListener('controllerchange',()=>{if(done)return;done=true;go();});
      setTimeout(()=>{if(!done){done=true;go();}},2500);return;}
    go();
  }catch(_){go();}
}
