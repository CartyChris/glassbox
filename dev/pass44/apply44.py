# Pass 44 — base44.html (= gb-repo eb0f1ca, build f6bb4dac67e16ed6) → GlassBox.html
# Steady on a phone: no viewport feedback in the Home Screen app, text folded before it is painted, writes only on change,
# nothing drawing off screen.
import sys,os,re
W=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(W+'base44.html').read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit('ANCHOR x%d (want %d): %r'%(n,count,old[:200]))
    s=s.replace(old,new)
rd=lambda f:open(W+'p44x/'+f).read()
MOD_ANCHOR="/* ═══════════════════ ASSISTANT — the front door"
def module(f): rep(MOD_ANCHOR,rd(f)+"\n"+MOD_ANCHOR)
def css(f):
    global s
    if '<style id="ds44">' not in s:
        i=s.index('<style id="ds43">');j=s.index('</style>',i)+len('</style>')
        s=s[:j]+'\n<style id="ds44">\n</style>'+s[j:]
    k=s.index('</style>',s.index('<style id="ds44">'))
    s=s[:k]+rd(f)+s[k:]
EXPORTS=[]
css('steady.css')
module('steady.js')
EXPORTS+=['fitVerdict44','kbTakes44','css44','cssDel44','text44','fit44','foldGuess44','scanRoots44','clampKey44','CLAMP44','frameVisible44']

# ── 1. Home Screen app: CSS only, known before the first paint ──────────────────────────────────────────
rep("""<title>Glassbox Jet — Reasoning &amp; Creation Studio</title>
<style>""","""<title>Glassbox Jet — Reasoning &amp; Creation Studio</title>
<script id="early44">/* before the first paint: is this the Home Screen app, and which fit did the person choose (pass 44) */
(function(d){try{
d.setAttribute('data-standalone',navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches?'1':'0');
var g=(JSON.parse(localStorage.getItem('gb.hub39')||'{}')||{}).gap;
if(g==='off')d.setAttribute('data-gap39','off');else if(g&&g!=='auto'&&isFinite(+g)){d.setAttribute('data-gap39','man');d.style.setProperty('--vgap39',Math.max(0,Math.min(160,Math.round(+g)))+'px');}
}catch(e){}})(document.documentElement)</script>
<style>""")
rep(""":root[data-standalone="1"][data-shell="dock"] #dock36{bottom:calc(max(6px,env(safe-area-inset-bottom) - 16px) - var(--vgap39))}
/* the page is made as tall as the screen (body only — #app is 100% of it), so content padding needs no correction */
""","/* the shell's height and the bar's anchor: ds44 */\n")
rep(""":root[data-standalone="1"] body{height:calc(100% + var(--vgap39))}
""","")
rep("- 16px) - var(--vgap39))}","- 16px))}")
rep(""":root[data-standalone="1"][data-shell="dock"][data-navsheet="1"] nav.tabs{bottom:calc(0px - var(--vgap39))}
""","")
i=s.index("/* PURE. The bottom gap to close: how far the app's area falls short of the screen");j=s.index("function screenH39(){",i)
s=s[:i]+s[j:]
i=s.index("function home39Apply(){");j=s.index("function home39Report(){",i)
s=s[:i]+"""/* Nothing is measured here (pass 44): the height is CSS, and this only says which rule applies. */
function home39Apply(){
  const de=document.documentElement,f=fit44(HUB39.gap),man=typeof f==='number';
  attr43(de,'data-standalone',standalone39()?'1':'0');
  attr43(de,'data-gap39',man?'man':f);
  css44(de,'--vgap39',(man?f:0)+'px');
  return f;
}
"""+s[j:]
rep("safeTop:sa.top,safeBottom:sa.bottom,gap:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--vgap39'))||0};",
    "safeTop:sa.top,safeBottom:sa.bottom,shell:document.documentElement.offsetHeight};")
rep("""  addEventListener('resize',()=>{home39Apply();});
  if(window.visualViewport)visualViewport.addEventListener('resize',()=>home39Apply());
""","")
rep("if(standalone39())document.addEventListener('focusout',()=>setTimeout(()=>{try{scrollTo(0,0);}catch(_){}home39Apply();},300));",
    "if(standalone39())document.addEventListener('focusout',()=>setTimeout(()=>{if(!NAV43.kb&&(scrollY||scrollX))try{scrollTo(0,0);}catch(_){}},420));")
rep("  /* iOS leaves a Home Screen app's viewport short after the keyboard closes; re-seat and re-measure */","  /* iOS scrolls the page to show the field; put it back once the keyboard has gone */")
rep("On a phone app added to the Home Screen, some iOS versions leave a strip under the tab bar. This closes it by measuring the screen.",
    "The app fills the whole screen when it is opened from the Home Screen. Only change this if you see a strip under the tab bar, or the bar is cut off.")
rep(">Measure automatically</option>",">Fill the screen (recommended)</option>")
rep("· correction ${r.gap}pt</p>","· page ${r.shell}pt</p>")
# a resize that only changes the height (keyboard, toolbar) re-makes no layout decision: none depends on it
rep("""  let _reflow;
  addEventListener('resize',()=>{clearTimeout(_reflow);_reflow=setTimeout(()=>{tbRestore();applyUI();},180);});""",
"""  let _reflow,_w44=innerWidth;
  addEventListener('resize',()=>{if(innerWidth===_w44)return;_w44=innerWidth;clearTimeout(_reflow);_reflow=setTimeout(()=>{tbRestore();applyUI();},180);});""")
# the keyboard: iOS 27 shrinks innerHeight with it, so compare with the tallest area seen at this width. A <select> opens a menu, not a keyboard.
rep("if(t==='TEXTAREA'||t==='SELECT')return true;","if(t==='TEXTAREA')return true;")
rep("const NAV43={touch:false,kb:false,kbT:0};","const NAV43={touch:false,kb:false,kbT:0,w:0,full:0};")
rep("""    const small=visualViewport.height<innerHeight*0.72;
    if(small&&coarse43())kb43Set(true);else if(!small&&!editable43(document.activeElement))kb43Set(false);},{passive:true});""",
"""    const small=kbUp44(),typing=editable43(document.activeElement);
    if(small&&typing&&coarse43())kb43Set(true);else if(!small&&!typing)kb43Set(false);},{passive:true});""")
rep("""    NAV43.kbT=setTimeout(()=>{if(!editable43(document.activeElement))kb43Set(false);},180);});""",
"""    /* iOS blurs the field before the keyboard has left; a bar shown then floats in the middle of the screen */
    const till=Date.now()+1400,back=()=>{if(editable43(document.activeElement))return;
      if(kbUp44()&&Date.now()<till){NAV43.kbT=setTimeout(back,90);return;}
      kb43Set(false);};
    NAV43.kbT=setTimeout(back,180);});""")
rep("""  if(NAV43.kb===on)return;NAV43.kb=on;""","""  if(NAV43.kb===on)return;NAV43.kb=on;
  /* a field removed while it had the focus sends no focusout: the bar would stay away for good */
  clearInterval(NAV43.poll);if(on)NAV43.poll=setInterval(()=>{if(!editable43(document.activeElement)&&!kbUp44())kb43Set(false);},800);
  else try{vpSettle44();}catch(_){}""")
rep("const NAV43={touch:false,kb:false,kbT:0,w:0,full:0};","const NAV43={touch:false,kb:false,kbT:0,w:0,full:0,poll:0};")
rep("|file|image|hidden)$/i.test(el.type||'text');","|file|image|hidden|date|time|month|week|datetime-local)$/i.test(el.type||'text');")
rep("  home39Apply();\n  try{matchMedia('(display-mode: standalone)')","  home39Apply();kbUp44();vpSettle44();\n  document.addEventListener('visibilitychange',()=>{if(!document.hidden)vpSettle44();});\n  addEventListener('resize',()=>{if(VP44.ori!==(innerWidth>innerHeight?'l':'p'))vpSettle44();});\n  try{matchMedia('(display-mode: standalone)')")
# ── 2. Long descriptions: folded before they are painted, and an opened one stays open ──────────────────
i=s.index("function clamp36(root){");j=s.index("/* ── Contrast check (WCAG 2.x relative luminance)",i)
s=s[:i]+r"""function clamp36(root){
  const r=root||document.querySelector('.view.active');if(!r)return;
  emoji36(r);
  const todo42=[],inMain=!!(r.closest&&r.closest('#main'));
  const cand=[...r.querySelectorAll(CLAMP36_SEL)];
  if(r.matches&&r.matches(CLAMP36_SEL))cand.push(r);
  cand.forEach(el=>{
    if(el.dataset.c36)return;
    const n=(el.textContent||'').trim().length;
    if(n<260)return;                          // left unmarked: a short placeholder may be replaced by the real text
    if(el.closest(CLAMP36_SKIP)||el.querySelector('input,select,textarea,button,canvas,svg,img,table')){el.dataset.c36='1';return;}
    el.dataset.c36='1';
    const g=foldGuess44(n,inMain?innerWidth:1e4,el.clientHeight>0||!inMain);
    if(g===false)return;
    el.classList.add('clamp36');todo42.push([el,g]);
  });
  /* Only keep the clamp if it actually hides something at this width. */
  const fits42=todo42.map(([el,g])=>g===null&&el.scrollHeight<=el.clientHeight+2);
  todo42.forEach(([el],i42)=>{
    if(fits42[i42]){el.classList.remove('clamp36');return;}
    const key=clampKey44(el);
    const b=document.createElement('button');b.type='button';b.className='more36';
    const set=open=>{el.classList.toggle('open',open);b.textContent=open?'Less':'More';b.setAttribute('aria-expanded',open?'true':'false');};
    set(CLAMP44.open.has(key));               // a description the person opened stays open when its panel is drawn again
    b.onclick=()=>{const open=!el.classList.contains('open');set(open);CLAMP44.open[open?'add':'delete'](key);};
    el.onclick=e=>{if(!el.classList.contains('open')&&!e.target.closest('a'))b.click();};
    el.after(b);
  });
}
/* In the observer itself, not on a timer: it runs before the browser paints what was just drawn, so text is never seen at
   one height and then another. Only the containers that changed are looked at. */
function clampObserve36(){
  const main=document.getElementById('main');if(!main||main._c36)return;main._c36=1;
  new MutationObserver(recs=>{
    const v=document.querySelector('.view.active');if(!v)return;
    const t=[];
    for(const m of recs){
      if(!m.addedNodes.length||!v.contains(m.target)||m.target.closest(CLAMP36_SKIP))continue;
      const p=/^P$/.test(m.target.tagName)||m.target.classList.contains('help');
      if(![...m.addedNodes].some(n=>n.nodeType===1?!n.classList.contains('more36'):p&&n.nodeType===3))continue;
      t.push(m.target);
    }
    if(!t.length)return;
    const roots=scanRoots44(t);
    if(!roots)return clamp36(v);
    roots.forEach(x=>clamp36(x));
  }).observe(main,{childList:true,subtree:true});
}

"""+s[j:]

# ── 3. Write only what changed ─────────────────────────────────────────────────────────────────────────
rep("""  de.setAttribute('data-theme',UI.theme==='light'?'light':'dark');
  settings.theme=UI.theme;
  // colour tokens
  Object.entries(UI.tokens).forEach(([k,v])=>{if(v)de.style.setProperty(k,v);});
  Object.keys(UI_TOKEN_LIST).forEach(k=>{if(!UI.tokens[k])de.style.removeProperty(k);});""",
"""  attr43(de,'data-theme',UI.theme==='light'?'light':'dark');
  settings.theme=UI.theme;
  // colour tokens
  Object.entries(UI.tokens).forEach(([k,v])=>{if(v)css44(de,k,v);});
  Object.keys(UI_TOKEN_LIST).forEach(k=>{if(!UI.tokens[k])cssDel44(de,k);});""")
rep("  de.style.setProperty('--radius',(Number.isFinite(+UI.radius)?+UI.radius:14)+'px');","  css44(de,'--radius',(Number.isFinite(+UI.radius)?+UI.radius:14)+'px');")
rep("      de.style.setProperty(v.css,(+explicit)+v.unit);return;","      css44(de,v.css,(+explicit)+v.unit);return;")
rep("      de.style.setProperty(v.css,(+_presetVals[v.k])+v.unit);return;","      css44(de,v.css,(+_presetVals[v.k])+v.unit);return;")
rep("      de.style.setProperty(v.css,tight+v.unit);return;\n    }\n    de.style.removeProperty(v.css);","      css44(de,v.css,tight+v.unit);return;\n    }\n    cssDel44(de,v.css);")
for k in ['immersive','stickysub','onerow','touchfloor','density','motion','fxreduce']:
    n=s.count("  de.setAttribute('data-%s',"%k)
    if n!=1: sys.exit('attr %s x%d'%(k,n))
    s=s.replace("  de.setAttribute('data-%s',"%k,"  attr43(de,'data-%s',"%k)
rep("  de.setAttribute('data-fx',UI.fx||'none');","  attr43(de,'data-fx',UI.fx==='living'&&LIVING36.failed?'aurora':UI.fx||'none');")
rep("  de.style.setProperty('--sans',UI_FONTS[UI.font]||UI_FONTS.system);\n  de.style.setProperty('--mono',UI_MONOS[UI.mono]||UI_MONOS.system);",
    "  css44(de,'--sans',UI_FONTS[UI.font]||UI_FONTS.system);\n  css44(de,'--mono',UI_MONOS[UI.mono]||UI_MONOS.system);")
rep("  uc.textContent=UI.userCss||'';\n  const app=$('#app');\n  if(app)app.style.zoom=(+UI.scale||1)===1?'':(+UI.scale||1);",
    "  text44(uc,UI.userCss||'');\n  const app=$('#app');\n  {const z=(+UI.scale||1)===1?'':String(+UI.scale||1);if(app&&app.style.zoom!==z)app.style.zoom=z;}")
rep("      t.el.style.display=tabHidden(t.id)?'none':'';","      {const d44=tabHidden(t.id)?'none':'';if(t.el.style.display!==d44)t.el.style.display=d44;}")
rep("  REGISTRY.cards.forEach(c=>{if(c.el)c.el.style.display=cardHidden(c.id)?'none':'';});",
    "  REGISTRY.cards.forEach(c=>{if(!c.el)return;const d44=cardHidden(c.id)?'none':'';if(c.el.style.display!==d44)c.el.style.display=d44;});")
rep("  de.setAttribute('data-shell',mode);\n  de.setAttribute('data-phone39',innerWidth<SHELL36_WIDE?'1':'0');\n  de.setAttribute('data-icons','line');\n  if(mode!=='dock'&&de.getAttribute('data-navsheet')==='1')de.setAttribute('data-navsheet','0');",
    "  attr43(de,'data-shell',mode);\n  attr43(de,'data-phone39',innerWidth<SHELL36_WIDE?'1':'0');\n  attr43(de,'data-icons','line');\n  if(mode!=='dock'&&de.getAttribute('data-navsheet')==='1')de.setAttribute('data-navsheet','0');")
rep("  if(title)title.textContent=t?((UI.tabLabels&&UI.tabLabels[v])||t.text):'';","  text44(title,t?((UI.tabLabels&&UI.tabLabels[v])||t.text):'');")
rep("  document.body.setAttribute('data-tabpos',p);\n  const n=$('#tabs');\n  if(n)n.setAttribute('aria-orientation',","  attr43(document.body,'data-tabpos',p);\n  const n=$('#tabs');\n  if(n)attr43(n,'aria-orientation',")
rep("    if(b.dataset.hub39)b.setAttribute('aria-current',on?'page':'false');\n    if(b.dataset.d36==='__all')b.setAttribute('aria-expanded',sheet?'true':'false');",
    "    if(b.dataset.hub39)attr43(b,'aria-current',on?'page':'false');\n    if(b.dataset.d36==='__all')attr43(b,'aria-expanded',sheet?'true':'false');")
rep("  document.documentElement.setAttribute('data-sub39',show?'1':'0');","  attr43(document.documentElement,'data-sub39',show?'1':'0');")
rep("""    if(t.dataset.view){t.setAttribute('role','tab');t.setAttribute('aria-selected',on?'true':'false');
      t.setAttribute('aria-controls','view-'+t.dataset.view);t.tabIndex=on?0:-1;}""",
"""    if(t.dataset.view){attr43(t,'role','tab');attr43(t,'aria-selected',on?'true':'false');
      attr43(t,'aria-controls','view-'+t.dataset.view);if(t.tabIndex!==(on?0:-1))t.tabIndex=on?0:-1;}""")
# on a phone that list is closed; scrolling an element into view there can move the page itself
rep("  if(_at&&_at.scrollIntoView)_at.scrollIntoView({block:'nearest',inline:'nearest'});","  if(_at&&_at.scrollIntoView&&document.documentElement.getAttribute('data-shell')!=='dock')_at.scrollIntoView({block:'nearest',inline:'nearest'});")
# the page being opened is folded now, before it is painted
rep("  P42.view=view;\n  try{emo42Visit(view);home42Visit(view);}catch(_){}","  P42.view=view;\n  try{emo42Visit(view);home42Visit(view);}catch(_){}\n  try{clamp36();agentSlot44();}catch(_){}")
# the Living effect that cannot start says so once, instead of flipping the effect on every page switch
rep("uA:null,uB:null};\nconst LIVING36_FS","uA:null,uB:null,failed:false};\nconst LIVING36_FS")
rep("  if(UI.fx==='living'){if(!living36Start())document.documentElement.setAttribute('data-fx','aurora');}",
    "  if(UI.fx==='living'){if(!LIVING36.failed&&!living36Start()){LIVING36.failed=true;attr43(document.documentElement,'data-fx','aurora');}}")

# ── 4. The activity line never moves the page ──────────────────────────────────────────────────────────
rep("let AGENTBAR_LAST='',AGENTBAR_ALL=false;","let AGENTBAR_LAST='',AGENTBAR_ALL=false;\n/* the line under the title bar exists or not for the whole visit of a page; `want` is what the next page gets */\nconst AGENTBAR44={slot:null,want:false};\nfunction agentSlot44(){\n  AGENTBAR44.slot=AGENTBAR44.want;\n  const bar=$('#agentbar');if(bar&&bar.classList.contains('slot')!==AGENTBAR44.slot)bar.classList.toggle('slot',AGENTBAR44.slot);\n}")
rep("""  const fingerprint=JSON.stringify([st.busy,st.label,SUGGEST.on,AGENTBAR_ALL,""","""  /* quiet while running hides the text, not the line it was on */
  AGENTBAR44.want=!!(showSug||(SUGGEST.on&&st.busy&&SUGGEST.quietWhileRunning&&AGENTBAR44.slot));
  if(AGENTBAR44.slot===null)agentSlot44();
  const fingerprint=JSON.stringify([st.busy,st.label,SUGGEST.on,AGENTBAR_ALL,""")

# ── 5. Nothing draws or ticks off screen ───────────────────────────────────────────────────────────────
rep("""setInterval(resize,400);
resize();
let t0=performance.now(),frames=0,fps=0;
(function loop(){
  requestAnimationFrame(loop);
  if(innerWidth<2||innerHeight<2||document.hidden)return;   /* pass 42: a hidden editor has nothing to draw */""",
"""setInterval(()=>{if(RUN44)resize();},400);
resize();
let t0=performance.now(),frames=0,fps=0,looping=false;
function loop(){
  /* pass 44: the app says when the editor can be seen. A frame that was shown once keeps its last innerWidth after it is
     hidden (both engines), so measuring itself could never tell it to stop. */
  if(!RUN44){looping=false;return;}
  looping=true;requestAnimationFrame(loop);
  if(innerWidth<2||innerHeight<2||document.hidden)return;""")
rep("""  if(now-t0>1000){fps=frames;frames=0;t0=now;post('fps',fps);}
})();
post('ready',1);sync();""","""  if(now-t0>1000){fps=frames;frames=0;t0=now;post('fps',fps);}
}
loop();
post('ready',1);sync();""")
rep("const post=(k,v)=>parent.postMessage({__ed3:1,k,v},'*');\n","const post=(k,v)=>parent.postMessage({__ed3:1,k,v},'*');\nlet RUN44=true;   /* drawing at all — the app turns it off while this frame is off screen */\n")
rep("    if(cmd==='add')add(a.kind,a.sub);\n    else if(cmd==='select')","    if(cmd==='run'){RUN44=!!a.on;if(RUN44&&!looping)loop();}\n    else if(cmd==='add')add(a.kind,a.sub);\n    else if(cmd==='select')")
rep("""function ed3Send(cmd,a){
  if(!ED3_FRAME||!ED3_FRAME.contentWindow)return;
  ED3_FRAME.contentWindow.postMessage({__ed3cmd:1,cmd,a:a||{}},'*');
}""","""function ed3Send(cmd,a){
  if(!ED3_FRAME||!ED3_FRAME.contentWindow)return;
  if(!ED3.ready){ed3Ensure();if(ED3Q44.length<400)ED3Q44.push([cmd,a]);return;}   // not loaded yet: kept in order, sent when it answers
  ED3_FRAME.contentWindow.postMessage({__ed3cmd:1,cmd,a:a||{}},'*');
}
/* The editor (three.js, a WebGL context) loads the first time it is seen or used, not on every start of the app. */
const ED3Q44=[];
function ed3Ensure(){if(ED3_FRAME&&!ED3_FRAME.srcdoc)ED3_FRAME.srcdoc=ed3Doc();}
function ed3Ready44(){
  ED3.ready=true;
  const q=ED3Q44.splice(0);q.forEach(([c,a])=>ed3Send(c,a));
  ed3Send('run',{on:ED3.seen!==false});
}""")
rep("  ED3_FRAME.srcdoc=ed3Doc();\n  addEventListener('message',ev=>{","  frameVisible44(ED3_FRAME,on=>{ED3.seen=on;if(on)ed3Ensure();if(ED3.ready)ed3Send('run',{on});});\n  addEventListener('message',ev=>{")
rep("    if(d.k==='err'&&typeof ed3Log==='function')ed3Log('err',d.v);","    if(d.k==='ready')return ed3Ready44();\n    if(d.k==='err'&&typeof ed3Log==='function')ed3Log('err',d.v);")
rep("    stat();setInterval(stat,3000);\n    const wk=$('#bviz-weak');","    stat();setInterval(()=>{if(currentView()==='forge'||(bvz.offsetParent&&!document.hidden))stat();},3000);\n    const wk=$('#bviz-weak');")
rep("      el.textContent=`${brainLive().length} notes · ${hot.size} firing now · ${act}% activity (last 5 min)`;","      text44(el,`${brainLive().length} notes · ${hot.size} firing now · ${act}% activity (last 5 min)`);")
rep("  const list=activeList();\n  el.innerHTML=list.length?","  const list=activeList();\n  const k44=JSON.stringify(list.slice(0,6).map(a=>[a.kind,a.label,a.count]));\n  if(el._k44===k44&&el._wired)return;el._k44=k44;\n  el.innerHTML=list.length?")
# the live list keeps showing what it has while it checks again, and is rewritten only when it changed
rep("  el.innerHTML='<p class=\"help\">Checking…</p>';\n  const L=await paneLive();","  if(!el.firstChild)el.innerHTML='<p class=\"help\">Checking…</p>';\n  const L=await paneLive();")
rep("""  el.innerHTML=(rows.length
      ? `<table class="tbl"><tbody>${rows.map(r=>`<tr><td>${r[0]}</td><td class="cell-sm">${r[1]}</td>""","""  const h44=(rows.length
      ? `<table class="tbl"><tbody>${rows.map(r=>`<tr><td>${r[0]}</td><td class="cell-sm">${r[1]}</td>""")
rep("""so this list cannot speak for ${L.unreachable.length>1?'those':'that'}. Not the same as "nothing is running".</p>`:'');""","""so this list cannot speak for ${L.unreachable.length>1?'those':'that'}. Not the same as "nothing is running".</p>`:'');
  if(el._h44!==h44||!el.firstChild){el._h44=h44;el.innerHTML=h44;}""")

# ── 6. Two open copies of the app do not make each other redraw for ever ───────────────────────────────
rep("""  HOME42.recent=recent42(HOME42.recent,view);store.set('recent42',HOME42.recent);""","""  const was=JSON.stringify(HOME42.recent);
  HOME42.recent=recent42(HOME42.recent,view);if(JSON.stringify(HOME42.recent)!==was)store.set('recent42',HOME42.recent);""")
rep("""    if(!e.key)return;                        // storage.clear() — nothing specific to react to
    go(currentView()||'lab');                 // cheap: render functions already read from `store`""",
"""    if(!storageMatters44(e))return;
    if(_st44)return;                          // at most one redraw every 1.5 s, however many writes arrive
    _st44=setTimeout(()=>{_st44=0;_stAt44=Date.now();
      if(editable43(document.activeElement))return;   // never redraw a page under someone typing in it
      go(currentView()||'lab');},Math.max(300,1500-(Date.now()-_stAt44)));""")
rep("  window.addEventListener('storage',e=>{\n    if(!storageMatters44(e))return;","  let _st44=0,_stAt44=0;\n  window.addEventListener('storage',e=>{\n    if(!storageMatters44(e))return;")
rep("const CLAMP44={open:new Set()};","""const CLAMP44={open:new Set()};
/* PURE. Which writes from another window of this app are worth redrawing for: ours, changed, and not bookkeeping that a
   redraw itself writes (two windows would answer each other without end — 457 redraws in 15 s before this). */
const STORE44_OWN=/^gb\\.(recent42|hub39)$/;
function storageMatters44(e){return !!(e&&e.key&&/^gb\\./.test(e.key)&&!STORE44_OWN.test(e.key)&&e.oldValue!==e.newValue);}""")
rep("  if(t)t.onclick=()=>{SUGGEST.on=!SUGGEST.on;saveSuggest();renderAgentBar();","  if(t)t.onclick=()=>{SUGGEST.on=!SUGGEST.on;saveSuggest();renderAgentBar();agentSlot44();   /* the person asked: now */")
EXPORTS+=['storageMatters44','agentSlot44','ed3Ensure','home39Apply']

for part in ['apply44b.py']:
    if os.path.exists(W+part): exec(open(W+part).read())
rep("shellMode36,tabPosFor36,tabFace36,",",".join(EXPORTS)+",shellMode36,tabPosFor36,tabFace36,")
# the case that tested the measurement goes with the measurement; its replacement tests the rule that replaced it
i=s.index("  add({id:'home-screen-gap-measured'");j=s.index("  add({id:'emoji-become-line-icons'",i);s=s[:i]+s[j:]
i=s.index("  {id:'home-gap-in-browser'");j=s.index("\n",i)+1;s=s[:i]+s[j:]
s=s.replace("safeArea39,vgap39,","safeArea39,").replace(",vgap39,",",",1) if re.search(r"[,{]vgap39,",s) else s
if os.path.exists(W+'p44x/cases.js') and rd('cases.js').strip(): rep("  add({id:'fixture-chat-sweep',",rd('cases.js')+"\n  add({id:'fixture-chat-sweep',")
if os.path.exists(W+'p44x/sab.js') and rd('sab.js').strip(): rep("  {id:'sandbox-noop',",rd('sab.js')+"\n  {id:'sandbox-noop',")
open(W+'GlassBox.html','w').write(s)
print('ok',len(s),'vgap39(' in s)
