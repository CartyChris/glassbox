# a phone has no Ollama of its own to find: keep checking only while the fix is on screen (it polled three dead addresses,
# twice each, every 2.5 s for the first three minutes of every session — 432 failed requests)
rep("    if(Date.now()>until){clearInterval(OLLAMA_WATCH);OLLAMA_WATCH=null;return;}\n    const rs=","    if(Date.now()>until){clearInterval(OLLAMA_WATCH);OLLAMA_WATCH=null;return;}\n    if(!watchNow44(coarse43(),document.hidden,$('#ollama-status')))return;\n    const rs=")
rep("const CLAMP44={open:new Set()};","""const CLAMP44={open:new Set()};
/* Keep probing for a local server? Never in the background; on a touch device only while its help is being read. */
function watchNow44(coarse,hidden,el){return !hidden&&(!coarse||!!(el&&el.getClientRects().length));}""")
# a Studio preview that is off screen on a phone stops drawing (its own code too), and picks up where it was
rep("    /* ---- perf telemetry: sample continuously, cheap, report on demand ---- */","""    /* ---- off screen on a phone: no frames are handed out until it can be seen again ---- */
    var _rq=[],_rp=false,_raf=window.requestAnimationFrame.bind(window),_caf=window.cancelAnimationFrame.bind(window);
    window.requestAnimationFrame=function(cb){if(!_rp)return _raf(cb);_rq.push(cb);return -_rq.length;};
    window.cancelAnimationFrame=function(id){if(id<0)_rq[-id-1]=null;else _caf(id);};
    window.addEventListener('message',function(e){if(e.source!==parent||!e.data||e.data.__gbRun==null)return;
      _rp=!e.data.__gbRun;if(!_rp){var q=_rq;_rq=[];q.forEach(function(f){if(f)_raf(f);});}});
    /* ---- perf telemetry: sample continuously, cheap, report on demand ---- */""")
rep("  frameVisible44(ED3_FRAME,on=>{","""  if(coarse43()){const sf=$('#st-frame');let vis=false,late=0;const tell=on=>{if(sf.contentWindow)sf.contentWindow.postMessage({__gbRun:on},'*');};
    frameVisible44(sf,on=>{vis=on;clearTimeout(late);tell(on);});
    /* a preview started while it is off screen (an agent checking its work) runs for a while first */
    if(sf)sf.addEventListener('load',()=>{clearTimeout(late);if(!vis)late=setTimeout(()=>{if(!vis)tell(false);},20000);});}
  frameVisible44(ED3_FRAME,on=>{""")
EXPORTS+=['watchNow44']
# the activity ledger: every event rebuilt it (70 changes) inside a hidden Settings page and wrote the whole log (65 KB) to storage
rep("  saveAct();\n  if(typeof renderActLedger==='function'&&$('#act-ledger'))renderActLedger();\n  return row;","  actSoon44();\n  return row;")
rep("const saveAct=()=>store.set('actlog',ACT.slice(0,ACT_CAP));","""const saveAct=()=>store.set('actlog',ACT.slice(0,ACT_CAP));
/* Saved and drawn once for a burst of events (and drawn only where it can be seen); saved at once when the app is left. */
let ACT44_T=0;
function actFlush44(){clearTimeout(ACT44_T);ACT44_T=0;saveAct();
  if(typeof renderActLedger==='function'&&$('#act-ledger')&&currentView()==='settings')renderActLedger();}
function actSoon44(){if(!ACT44_T)ACT44_T=setTimeout(actFlush44,900);}
addEventListener('pagehide',()=>{if(ACT44_T)actFlush44();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ACT44_T)actFlush44();});""")
# the section row moves to the open section without an animation of its own (it was a third of a second of motion per switch)
rep("el.scrollTo({left:Math.max(0,l-(W-w)/2),behavior:'smooth'});}","el.scrollLeft=Math.max(0,l-(W-w)/2);}")
# a description is the same description when a number in it changes, and an icon inside it does not stop it folding
rep("const clampKey44=el=>{const t=(el.textContent||'').trim();return t.length+':'+t.slice(0,160);};",
    "const clampKey44=el=>((el.closest('.view')||{}).id||'')+'|'+(el.textContent||'').replace(/[\\d\\s]+/g,' ').trim().slice(0,120);")
rep("el.querySelector('input,select,textarea,button,canvas,svg,img,table')){el.dataset.c36='1';return;}","el.querySelector('input,select,textarea,button,canvas,svg:not(.ic39),img,table')){el.dataset.c36='1';return;}")
# a section the person opened or closed stays that way when its panel is drawn again (29 of 36 closed themselves)
rep("const CLAMP44={open:new Set()};","""const CLAMP44={open:new Set()};
const DET44=new Map();
const detKey44=d=>{const s=d.querySelector(':scope>summary');return ((d.closest('.view')||{}).id||'')+'|'+((s&&s.textContent)||'').replace(/[\\d\\s]+/g,' ').trim().slice(0,80);};
function detRemember44(e){
  const s=e.target&&e.target.closest&&e.target.closest('#main summary'),d=s&&s.parentElement;
  if(!d||d.tagName!=='DETAILS'||e.defaultPrevented)return;
  DET44.set(detKey44(d),!d.open);             // the click is about to flip it
  if(DET44.size>400)DET44.delete(DET44.keys().next().value);
}
/* Only where the title is the only one of its kind on the page: "Details" on every row says nothing about which row. */
function detRestore44(root){
  if(!DET44.size)return;
  const list=root.matches&&root.matches('details')?[root,...root.querySelectorAll('details')]:[...root.querySelectorAll('details')];
  list.forEach(d=>{const k=detKey44(d);if(!DET44.has(k)||d.open===DET44.get(k))return;
    const v=d.closest('.view');if(v&&[...v.querySelectorAll('details')].filter(x=>detKey44(x)===k).length===1)d.open=DET44.get(k);});
}""")
rep("    const roots=scanRoots44(t);\n    if(!roots)return clamp36(v);\n    roots.forEach(x=>clamp36(x));","    const roots=scanRoots44(t);\n    if(!roots){clamp36(v);detRestore44(v);return;}\n    roots.forEach(x=>{clamp36(x);detRestore44(x);});")
rep("  const main=document.getElementById('main');if(!main||main._c36)return;main._c36=1;\n  new MutationObserver(recs=>{\n    const v=","  const main=document.getElementById('main');if(!main||main._c36)return;main._c36=1;\n  document.addEventListener('click',detRemember44);\n  new MutationObserver(recs=>{\n    const v=")
# pass 43's case: a menu (select) is not a keyboard
rep("g.editable43(mk('textarea')),g.editable43(mk('select')),g.editable43(ce)].join();ce.remove();return r;},\n    expect:v=>v==='true,true,true,true,true',","g.editable43(mk('textarea')),g.editable43(ce)].join();ce.remove();return r;},\n    expect:v=>v==='true,true,true,true',")
rep("what:'the bar steps aside for anything that brings up the keyboard: text fields, text areas, pickers and editable text',","what:'the bar steps aside for anything that brings up the keyboard: text fields, text areas and editable text',")
rep("antiWhat:'and never for buttons, checkboxes, sliders or a read-only field',","antiWhat:'and never for buttons, menus, checkboxes, sliders or a read-only field',")
rep("return [g.editable43(mk('button')),g.editable43(mk('input','checkbox')),","return [g.editable43(mk('button')),g.editable43(mk('select')),g.editable43(mk('input','checkbox')),")
rep("antiExpect:v=>v==='false,false,false,false,false,false'});\n","antiExpect:v=>v==='false,false,false,false,false,false,false'});\n",s.count("antiExpect:v=>v==='false,false,false,false,false,false'});\n")) if s.count("antiExpect:v=>v==='false,false,false,false,false,false'});\n")==1 else sys.exit('anti x%d'%s.count("antiExpect:v=>v==='false,false,false,false,false,false'});\n"))
EXPORTS+=['detRestore44','detRemember44','detKey44','DET44','actFlush44']
# ── boot: one picture. It used to paint white, then Reason Lab without the tab bar, then Home ──
rep("""(function(d){try{
d.setAttribute('data-standalone',""","""(function(d){try{
var u=JSON.parse(localStorage.getItem('gb.ui')||'{}')||{},bg=(u.tokens||{})['--bg'];
d.style.backgroundColor=bg||(u.theme==='light'?'#f2f2f7':'#000');d.setAttribute('data-theme',u.theme==='light'?'light':'dark');
d.setAttribute('data-boot44','1');setTimeout(function(){d.removeAttribute('data-boot44');d.style.backgroundColor='';},6000);}catch(e){}
try{
d.setAttribute('data-standalone',""")
rep("  try{home42Boot();orFinish42();}catch(e){console.warn('p42',e);}","  try{home42Boot();orFinish42();}catch(e){console.warn('p42',e);}\n  setTimeout(()=>{try{applyUI();}catch(_){}boot44Done();},0);   // after Home has been opened: the first thing seen is the finished screen")
rep("const CLAMP44={open:new Set()};","""const CLAMP44={open:new Set()};
/* The start screen is ready: show it (the early script in <head> hid it; its own six-second limit shows it if boot fails). */
function boot44Done(){const d=document.documentElement;if(d.hasAttribute('data-boot44'))d.removeAttribute('data-boot44');if(d.style.backgroundColor)d.style.backgroundColor='';}
/* PURE-ish. How many entries a stored list has, parsed only when it changed: the suggestion line asked every four seconds
   and parsed 1.6 MB for three numbers. */
const LEN44={};
function storeLen44(k){
  const raw=localStorage.getItem('gb.'+k)||'';const sig=raw.length+'|'+raw.slice(0,64)+'|'+raw.slice(-64);
  if(LEN44[k]&&LEN44[k].sig===sig)return LEN44[k].n;
  let n=0;try{const j=JSON.parse(raw||'[]');n=Array.isArray(j)?j.length:0;}catch(_){}
  LEN44[k]={sig,n};return n;
}
/* Windows of the web desktop are whole pages (a section window is this app again). They are rebuilt on every return, so
   leaving takes them out: three copies of the app stayed alive behind every other page. */
function wosPark44(){const r=document.getElementById('wos-root');if(r)r.querySelectorAll('iframe').forEach(f=>f.remove());}""")
rep("    const work=store.get('runs',[]).length+store.get('creations',[]).length+store.get('assistantchats',[]).length+","    const work=storeLen44('runs')+storeLen44('creations')+storeLen44('assistantchats')+")
rep("  if(view==='webos')panelGuard(view,()=>{wosInit();wosRender();wosFillFolders();wosClockTick();});","  if(view==='webos')panelGuard(view,()=>{wosInit();wosRender();wosFillFolders();wosClockTick();});\n  else wosPark44();")
rep("const STORE44_OWN=/^gb\\.(recent42|hub39)$/;","const STORE44_OWN=/^gb\\.(recent42|hub39|webos|ui|tipFold|catalogMeta|actlog)$/;")
rep("    if(!storageMatters44(e))return;\n","    if(!storageMatters44(e)||currentView()==='webos')return;   // the web desktop follows its own key, and its windows are copies of this app\n")
EXPORTS+=['storeLen44','wosPark44','boot44Done']
# the keyboard flag sits on the bar it moves: on <html> it restyled the whole document (3–8 ms here, a visible hitch on a phone)
rep("  document.documentElement.setAttribute('data-kb',on?'1':'0');","  {const d44=document.getElementById('dock36');if(d44)attr43(d44,'data-kb',on?'1':'0');}")
rep(""":root[data-shell="dock"][data-kb="1"] #dock36{""",""":root[data-shell="dock"] #dock36[data-kb="1"]{""")
# two cards that wait for the disk are ready before their page is opened (they pushed Settings 1,073 px and Brain 327 px)
rep("  setTimeout(()=>{try{applyUI();}catch(_){}boot44Done();},0);","  setTimeout(()=>{try{renderPersist();recallRender38();}catch(_){}},2200);\n  setTimeout(()=>{try{applyUI();}catch(_){}boot44Done();},0);")
