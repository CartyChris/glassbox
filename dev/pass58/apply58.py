# Pass 58 — GlassBox57.html (pass 57 as shipped) → GlassBox.html (or $OUT)
# Favorites (drag a tab onto it, or right-click / press and hold → Add to Favorites); pixel pets with real animations, a
# creator and "describe a pet"; an on-screen pet that reacts to agent activity; Replay looks (nine themes plus any look you
# describe), scene override, story mode with chapters and narration in the canvas, and pets as the agents.
import sys,os
W=os.path.dirname(os.path.abspath(__file__))+'/'
OUT=os.environ.get('OUT',W+'GlassBox.html')
s=open(W+os.environ.get('IN','GlassBox57.html')).read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit('ANCHOR x%d (want %d): %r'%(n,count,old[:200]))
    s=s.replace(old,new)
rd=lambda f:open(W+'p58x/'+f).read()
MOD_ANCHOR="/* ═══════════════════ ASSISTANT — the front door"
def module(f): rep(MOD_ANCHOR,rd(f)+"\n"+MOD_ANCHOR)
EXPORTS=[]
i=s.index('</style>');s=s[:i]+rd('p58.css')+s[i:]
module('fav58.js');module('pets58.js');module('replay58.js')

# ── Favorites in the bar ──
rep("  {const s42=nav.querySelector('#side42');if(s42&&nav.firstChild!==s42)nav.insertBefore(s42,nav.firstChild);}\n  nav._sig42=tabSigNow42(nav,mode);",
    "  {const s42=nav.querySelector('#side42');if(s42&&nav.firstChild!==s42)nav.insertBefore(s42,nav.firstChild);}\n  try{fav58Render(nav);}catch(e){console.warn('[fav58]',e);}   /* pass 58 */\n  nav._sig42=tabSigNow42(nav,mode);")
rep("icons:UI.iconStyle||'',shell:nav.children.length});","icons:UI.iconStyle||'',favs:(UI.favs||[]).join(','),shell:nav.children.length});")
rep("    const t=e.target.closest('.tab');if(t)go(t.dataset.view);};","    const t=e.target.closest('.tab[data-view]');if(t)go(t.dataset.view);};   /* pass 58: favourites have their own handler */")
rep("  const tabs=$$('#tabs .tab').map(t=>{","  const tabs=$$('#tabs .tab[data-view]').map(t=>{")
rep("function go(view){\n  GO57++;\n","function go(view){\n  GO57++;\n  setTimeout(()=>{try{fav58Sync();}catch(_){}},0);\n")
rep("    `<button class=\"tm-item\" data-tmpop=\"1\">↗ Open in a new tab</button>`+",
    "    `<button class=\"tm-item\" data-tmpop=\"1\">↗ Open in a new tab</button>`+\n    `<button class=\"tm-item\" data-tmfav=\"1\">${fav58Has(view)?'★ Remove from Favorites':'☆ Add to Favorites'}</button>`+")
rep("    else if(b.dataset.tmpop)popOutView(view);","    else if(b.dataset.tmpop)popOutView(view);\n    else if(b.dataset.tmfav)fav58Toggle(view);")
L=s.index("function initTabMenu(){");R=s.index("/* pass 57: initTabDrag lives with tabDropTarget (drag57) */",L)
blk=s[L:R]
assert blk.count("const t=e.target.closest('.tab[data-view]');if(!t)return;")==2
blk=blk.replace("const t=e.target.closest('.tab[data-view]');if(!t)return;","const t=e.target.closest('.tab[data-view],.fav58');if(!t)return;const view58=t.dataset.view||t.dataset.fav58;")
assert blk.count("openTabMenu(t.dataset.view,e.clientX,e.clientY);")==2
blk=blk.replace("openTabMenu(t.dataset.view,e.clientX,e.clientY);","openTabMenu(view58,e.clientX,e.clientY);")
assert "if(!document.querySelector('.tab.dragging'))" in blk
blk=blk.replace("if(!document.querySelector('.tab.dragging'))","if(!document.querySelector('.tab.dragging,.tab.tab-lift'))   /* pass 58: the pass-57 drag marks tab-lift */")
old="nav.addEventListener('pointermove',e=>{if(lp&&Math.abs(e.clientX-lpX)>6)kill();});"
assert old in blk
blk=blk.replace(old,"let lpY=0;nav.addEventListener('pointerdown',e=>{lpY=e.clientY;},true);\n  nav.addEventListener('pointermove',e=>{if(lp&&Math.hypot(e.clientX-lpX,e.clientY-lpY)>6)kill();});   /* pass 58: vertical moves count too (the sidebar) */")
s=s[:L]+blk+s[R:]
# dragging a tab onto Favorites adds it there
rep("    S.ghost.style.transform=`translate3d(${x-S.dx}px,${y-S.dy}px,0) scale(1.04)`;\n",
    "    S.ghost.style.transform=`translate3d(${x-S.dx}px,${y-S.dy}px,0) scale(1.04)`;\n"
    "    /* pass 58: over the Favorites section the tab is offered there, and the list it came from stays as it was */\n"
    "    {const fz=typeof fav58Zone==='function'?fav58Zone(x,y):-1;S.fav=fz;nav.classList.toggle('fav58-over',fz>=0);if(fz>=0)return;}\n")
rep("    if(S.armed){S.lx=e.clientX;S.ly=e.clientY;cancelAnimationFrame(S.raf);S.raf=0;frame();}   // the release point decides the slot, even mid-frame\n    end(true);});",
    "    if(S.armed){S.lx=e.clientX;S.ly=e.clientY;cancelAnimationFrame(S.raf);S.raf=0;frame();}   // the release point decides the slot, even mid-frame\n"
    "    if(S.armed&&S.fav>=0){const v=S.t.dataset.view,at=S.fav;nav.classList.remove('fav58-over');end(false);fav58Add(v,at);return;}\n"
    "    nav.classList.remove('fav58-over');end(true);});")
EXPORTS+=['fav58List','fav58Without']

# ── pets react to model calls ──
rep("async function streamChat(a,onUpdate,signal,label){\n  const t0=performance.now();let acc=null,err=null;",
    "async function streamChat(a,onUpdate,signal,label){\n  const t0=performance.now();let acc=null,err=null;\n  try{pet58Busy(1,a);}catch(_){}   /* pass 58: the on-screen pet thinks while a model answers */")
rep("  finally{if(!(a&&a._lr48))hub53Call(a,label,acc,err,performance.now()-t0);}",
    "  finally{if(!(a&&a._lr48))hub53Call(a,label,acc,err,performance.now()-t0);try{pet58Busy(-1,a,err);}catch(_){}}")

# ── Replay: looks, scene, story, avatars ──
rep("  const ags=Object.keys(r.agents),kind=replay53Kind(r),steps=r.steps.slice(),times=replay53Times(steps);",
    "  const ags=Object.keys(r.agents),kind=REPLAY58.scene&&REPLAY58.scene!=='auto'?REPLAY58.scene:replay53Kind(r),steps=r.steps.slice(),times=replay53Times(steps);")
a="  const sky=g.createLinearGradient(0,0,0,H);"
assert s.count(a)==1
i=s.index(a);j=s.index("\n",s.index("if(S.kind==='research'){for(let i=0;i<90;i++)",i))
s=s[:i]+"  if(!replay58Sky(g,W,H,T,S)){   /* pass 58: a chosen look draws its own background */\n"+s[i:j]+"}"+s[j:]
rep("    rp53Bot(g,S.kind==='build'?Math.min(W-30,40+((done.length%14)*((W-80)/14))):ax,y0+laneH-26+bob,col,active,mine.some(x=>x.s.kind==='error'&&T>=x.t&&T<x.t+900));",
    "    replay58Avatar(g,S.kind==='build'?Math.min(W-30,40+((done.length%14)*((W-80)/14))):ax,y0+laneH-26+bob,col,active,mine.some(x=>x.s.kind==='error'&&T>=x.t&&T<x.t+900),li,mine,T,S);   /* pass 58: robot, a pet, or a pet per lane */")
rep("  /* timeline */\n  const ty=H-26;","  try{replay58Story(g,W,H,T,S);}catch(e){console.warn('[replay58] story',e);}\n  /* timeline */\n  const ty=H-26;")
rep("  replay53Load();\n}\nlet RP53_SCENE=null;","  try{replay58Decorate();}catch(e){console.warn('[replay58]',e);}\n  replay53Load();\n}\nlet RP53_SCENE=null;")
rep("  bootSafe(pane57Boot);","  bootSafe(pane57Boot);\n  bootSafe(fav58Init);\n  bootSafe(pet58Boot);")
EXPORTS+=['pet58Clean','pet58Grid','pet58Frame','pet58Mood','replay58Chapters','replay58ThemeClean','replay58State','PET58_DEFAULTS']


# ── the call-path self-check is not your agent's run ──
rep("  try{await streamComplete({model:OLLAMA_PREFIX+'__callpath_canary__',maxTokens:1,shortOk:true,noCache:true,\n",
    "  try{await streamComplete({model:OLLAMA_PREFIX+'__callpath_canary__',maxTokens:1,shortOk:true,noCache:true,_hub53skip:1,   /* pass 58: a self-check, not a run to replay */\n")
rep("if(Array.isArray(old)&&old.length){const have=new Set(RUNS53.map(r=>r.id));RUNS53=old.filter(r=>!have.has(r.id)).concat(RUNS53);}",
    "if(Array.isArray(old)&&old.length){const have=new Set(RUNS53.map(r=>r.id));\n"
    "      /* pass 58: runs recorded from the call-path self-check before it was marked are dropped */\n"
    "      const probe=r=>{const a=Object.keys(r&&r.agents||{});return a.length>0&&a.every(n=>/__callpath_canary__/.test(n));};\n"
    "      RUNS53=old.filter(r=>!have.has(r.id)&&!probe(r)).concat(RUNS53);}")

# ── performance: the measured boot hotspots (pw/prof58.mjs) ──
# 1 · the accessibility pass rebuilt a Set of every label[for] in the document on each call (≈77 ms of querySelectorAll at
#     boot); it is needed only for elements with an id, and labels do not change within a quarter of a second
rep("  let labelFor42=null;\n  list.forEach(el=>{\n    if(A11Y_SEEN.has(el))return;\n    if(!labelFor42)labelFor42=new Set([...document.querySelectorAll('label[for]')].map(l=>l.getAttribute('for')));\n    if(a11yHasName(el,labelFor42)){",
    "  list.forEach(el=>{\n    if(A11Y_SEEN.has(el))return;\n    if(a11yHasName(el,a11yLabels58)){   /* pass 58: built only when an element with an id needs it, reused for 250 ms */")
rep("  if(el.id&&(labelFor42?labelFor42.has(el.id):document.querySelector('label[for=\"'+CSS.escape(el.id)+'\"]')))return true;",
    "  if(el.id&&(labelFor42?(typeof labelFor42==='function'?labelFor42():labelFor42).has(el.id):document.querySelector('label[for=\"'+CSS.escape(el.id)+'\"]')))return true;")
rep("function a11yNamePass(root){","let A11Y_LBL58=null,A11Y_LBL58T=0;\nfunction a11yLabels58(){const now=performance.now();if(!A11Y_LBL58||now-A11Y_LBL58T>250){A11Y_LBL58=new Set([...document.querySelectorAll('label[for]')].map(l=>l.getAttribute('for')));A11Y_LBL58T=now;}return A11Y_LBL58;}\nfunction a11yNamePass(root){")
# 2 · every model <select> rebuilt the same option list from scratch, then replaced its own identical HTML
rep("""    document.querySelectorAll('select[data-models],datalist[data-models]').forEach(el=>{
      if(el===document.activeElement)return;
      if(el.tagName==='DATALIST'){el.innerHTML=modelDatalistHTML(el.dataset.models);return;}
      const v=el.value;
      el.innerHTML=modelOptionsHTML(v,{kind:el.dataset.models,blank:el.dataset.mblank!=null?el.dataset.mblank:null,custom:!!el.dataset.mcustom});
      el.value=v;
    });""","""    /* pass 58: each distinct list is built once per repaint, and a list whose HTML would not change is left alone */
    const memo=new Map(),put=(el,h)=>{if(el._mh58===h&&el.childElementCount===el._mn58)return false;el.innerHTML=h;el._mh58=h;el._mn58=el.childElementCount;return true;};
    document.querySelectorAll('select[data-models],datalist[data-models]').forEach(el=>{
      if(el===document.activeElement)return;
      if(el.tagName==='DATALIST'){const k='dl\\u0001'+el.dataset.models;let h=memo.get(k);if(h==null){h=modelDatalistHTML(el.dataset.models);memo.set(k,h);}put(el,h);return;}
      const v=el.value,o={kind:el.dataset.models,blank:el.dataset.mblank!=null?el.dataset.mblank:null,custom:!!el.dataset.mcustom};
      const k=JSON.stringify([v,o.kind,o.blank,o.custom]);let h=memo.get(k);if(h==null){h=modelOptionsHTML(v,o);memo.set(k,h);}
      if(put(el,h))el.value=v;
    });""")
# 3 · prices were parsed from strings on every comparison of every sort
rep("function priceIn(id){const m=CATMAP.get(id);return m&&m.pricing?parseFloat(m.pricing.prompt)||0:0;}",
    "function priceIn(id){const m=CATMAP.get(id);if(!m||!m.pricing)return 0;const p=m.pricing.prompt;if(m._pi58k!==p){m._pi58k=p;m._pi58=parseFloat(p)||0;}return m._pi58;}   /* pass 58: parsed once per price */")
rep("function priceOut(id){const m=CATMAP.get(id);return m&&m.pricing?parseFloat(m.pricing.completion)||0:0;}",
    "function priceOut(id){const m=CATMAP.get(id);if(!m||!m.pricing)return 0;const p=m.pricing.completion;if(m._po58k!==p){m._po58k=p;m._po58=parseFloat(p)||0;}return m._po58;}")
rep('shellMode36,tabPosFor36,tabFace36,',','.join(EXPORTS)+',shellMode36,tabPosFor36,tabFace36,')
if os.path.exists(W+'p58x/cases.js'): rep("  add({id:'fixture-chat-sweep',",rd('cases.js')+"\n  add({id:'fixture-chat-sweep',")
if os.path.exists(W+'p58x/sab.js'): rep("  {id:'sandbox-noop',",rd('sab.js')+"\n  {id:'sandbox-noop',")
open(OUT,'w').write(s)
print('wrote',OUT,len(s))
