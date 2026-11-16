# Pass 42 — base42.html (= gb-repo d0aa656, build f93b49cb173f2f33) → GlassBox.html
import sys,os
W=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(W+'base42.html').read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit('ANCHOR x%d (want %d): %r'%(n,count,old[:160]))
    s=s.replace(old,new)
rd=lambda f:open(W+'p42/'+f).read()
MOD_ANCHOR="/* ═══════════════════ ASSISTANT — the front door"
def module(f): rep(MOD_ANCHOR,rd(f)+"\n"+MOD_ANCHOR)
EXPORTS=[]
def css(f):
    global s
    if '<style id="ds42">' not in s:
        i=s.index('<style id="ds41">');j=s.index('</style>',i)+len('</style>')
        s=s[:j]+'\n<style id="ds42">\n</style>'+s[j:]
    k=s.index('</style>',s.index('<style id="ds42">'))
    s=s[:k]+rd(f)+s[k:]

# ═══ A. Performance ═══
module('perf.js');module('perf2.js')
EXPORTS+=['md42Cut','md42','thread42','tabSig42','get P42(){return P42}']
# tab faces: write only when what they show changed
rep("""  const custom=UI.tabIcons&&UI.tabIcons[t.id];
  if(!ICONS36[t.id]){""","""  const custom=UI.tabIcons&&UI.tabIcons[t.id];
  {const sig42=lab+'|'+UI.showTabIcons+'|'+UI.showTabLabels+'|'+(ICONS36[t.id]?1:0)+'|'+(custom||'')+'|'+(t.icon||'');
    if(t.el._f42===sig42&&t.el.firstChild)return;t.el._f42=sig42;}
  if(!ICONS36[t.id]){""")
# the pre-36 label rewrite put the emoji label back on every applyUI, only for tabFace36 to replace it again
rep("""      const lab=UI.tabLabels[id],ico=UI.tabIcons[id];
      if(lab||ico){
        const base=lab||tb.dataset.origLabel.replace(/^\\S*\\s+/,'');
        tb.textContent=(ico?ico+' ':'')+base;
      }else if(tb.textContent.trim()!==tb.dataset.origLabel){
        tb.textContent=tb.dataset.origLabel;
      }
""","""      /* pass 42: labels and icons are tabFace36's job (it reads UI.tabLabels); rewriting them here churned 60 buttons per tab switch */
""")
rep("      tabFace36(t);\n      t.el.title=t.text;","      tabFace36(t);\n      if(t.el.title!==t.text)t.el.title=t.text;")
rep("""  if(!TAB_ORDER0)TAB_ORDER0=[...nav.children];
  document.body.setAttribute('data-tabmode',mode);""","""  if(!TAB_ORDER0)TAB_ORDER0=[...nav.children];
  /* pass 42: same inputs → the bar is already right; re-inserting 70 nodes per tab switch forced a reflow of the page */
  if(nav._sig42===tabSigNow42(nav,mode)&&document.body.getAttribute('data-tabmode')===mode)return;
  document.body.setAttribute('data-tabmode',mode);""")
rep("""    extras.forEach(e=>nav.appendChild(e));      // the section-manager button stays last
  }
  tabEdges();
}""","""    extras.forEach(e=>nav.appendChild(e));      // the section-manager button stays last
  }
  nav._sig42=tabSigNow42(nav,mode);
  tabEdges();
}""")
rep("""function tabEdges(){
  stripEdges($('#tabs'));
  $$('.subnav').forEach(stripEdges);
}""","""function tabEdges(){
  /* pass 42: reading scrollWidth right after a DOM change forces layout; once per frame is enough */
  if(P42.edgeRaf)return;
  P42.edgeRaf=requestAnimationFrame(()=>{P42.edgeRaf=0;stripEdges($('#tabs'));$$('.view.active .subnav').forEach(stripEdges);});
}""")
# emoji: scan what is on screen at boot, each view on its first visit; no per-node closest() inside a trusted walk
rep("function emo39TextNode(node){","function emo39TextNode(node,trusted){")
rep("  const p=node.parentElement;if(!p||emo39Skip(p))return;","  const p=node.parentElement;if(!p||(!trusted&&emo39Skip(p)))return;")
rep("function emo39Attrs(el){\n  if(emo39Skip(el)&&!el.matches('textarea,[contenteditable]'))return;","function emo39Attrs(el,trusted){\n  if(!trusted&&emo39Skip(el)&&!el.matches('textarea,[contenteditable]'))return;")
rep("""    if(n.nodeType===1)return n.matches(EMO39_SKIP)&&!n.matches('textarea')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;""",
    """    if(n.nodeType===1)return (n.matches(EMO39_SKIP)&&!n.matches('textarea'))||(P42.boot&&n.classList.contains('view')&&!n.classList.contains('active'))?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;""")
rep("""  while((n=w.nextNode())){if(n.nodeType===3)texts.push(n);else emo39Attrs(n);}
  texts.forEach(emo39TextNode);""","""  const trusted=!emo39Skip(root.nodeType===1?root:root.parentElement);
  while((n=w.nextNode())){if(n.nodeType===3)texts.push(n);else emo39Attrs(n,trusted);}
  texts.forEach(t=>emo39TextNode(t,trusted));""")
rep("""  if(EMO39.obs)return;
  emo39Scan(document.body);""","""  if(EMO39.obs)return;
  P42.boot=true;try{emo39Scan(document.body);}finally{P42.boot=false;}
  {const av=document.querySelector('.view.active');if(av)P42.seen.add(av);}""")
rep("""    if(!v.getAttribute('role'))v.setAttribute('role','tabpanel');
  });""","""    if(!v.getAttribute('role'))v.setAttribute('role','tabpanel');
  });
  try{emo42Visit(view);}catch(_){}""")
# streaming: one render per frame, Markdown cached, unchanged messages keep their nodes
rep("function renderAsstStream(){\n  const c=achat();if(!c||!$('#asst-thread'))return;","function renderAsstStream(){stream42();}\nfunction renderAsstStreamNow(){\n  const c=achat();if(!c||!$('#asst-thread'))return;")
rep("""  if(last&&m){last.outerHTML=asstMsgHTML(m,c.msgs.length-1);try{genuiHydrate($('#asst-thread').lastElementChild);}catch(_){}}""",
    """  if(last&&m){const h42=asstMsgHTML(m,c.msgs.length-1);
    if(last._h42!==h42){last.outerHTML=h42;const nl=$('#asst-thread').lastElementChild;if(nl){nl._h42=h42;try{genuiHydrate(nl);}catch(_){}}}}""")
rep("""  th.innerHTML=c&&c.msgs.length?c.msgs.map(asstMsgHTML).join(''):empty40HTML();
  try{genuiHydrate(th);}catch(_){}""","""  stream42Flush();
  if(c&&c.msgs.length)thread42(th,c).forEach(n=>{try{genuiHydrate(n);}catch(_){}});
  else{th.innerHTML=empty40HTML();th._chat42=null;}""")
rep("(m.role!=='user'&&m.content?md40(m.content):esc(m.content))","(m.role!=='user'&&m.content?md42(m):esc(m.content))")
rep("""  n.outerHTML=turn40HTML(m,+i);try{genuiHydrate(th.querySelector(`[data-t40i="${+i}"]`));}catch(_){}""",
    """  {const h42=turn40HTML(m,+i);n.outerHTML=h42;const q42=th.querySelector(`[data-t40i="${+i}"]`);if(q42)q42._h42=h42;}
  try{genuiHydrate(th.querySelector(`[data-t40i="${+i}"]`));}catch(_){}""")
# idle: nothing draws while it cannot be seen
rep("""(function loop(){
  requestAnimationFrame(loop);
  /* Checked every frame rather than only on a resize event.""","""(function loop(){
  requestAnimationFrame(loop);
  if(innerWidth<2||innerHeight<2||document.hidden)return;   /* pass 42: a hidden editor has nothing to draw */
  /* Checked every frame rather than only on a resize event.""")
rep("""  const frame=()=>{
    const dpr=Math.min(2,window.devicePixelRatio||1);
    const w=cv.clientWidth||640,h=cv.clientHeight||420;""","""  const frame=()=>{
    /* pass 42: not on screen → do not draw; look again in a moment */
    {const v42=cv.closest('.view');if(!cv.isConnected||document.hidden||(v42&&!v42.classList.contains('active'))){
      BVIZ.raf=0;clearTimeout(BVIZ._t42);BVIZ._t42=setTimeout(()=>{if(BVIZ._frame===frame&&!BVIZ.raf)frame();},700);return;}}
    const dpr=Math.min(2,window.devicePixelRatio||1);
    const w=cv.clientWidth||640,h=cv.clientHeight||420;""")
rep("function bvizStop(){if(BVIZ.raf)cancelAnimationFrame(BVIZ.raf);BVIZ.raf=0;}","function bvizStop(){if(BVIZ.raf)cancelAnimationFrame(BVIZ.raf);BVIZ.raf=0;clearTimeout(BVIZ._t42);}")

for part in ['apply42b.py','apply42c.py','apply42d.py','apply42e.py','apply42f.py','apply42g.py']:
    if os.path.exists(W+part): exec(open(W+part).read())
rep("shellMode36,tabPosFor36,tabFace36,",",".join(EXPORTS)+",shellMode36,tabPosFor36,tabFace36,")
if os.path.exists(W+'p42/cases.js') and rd('cases.js').strip(): rep("  add({id:'fixture-chat-sweep',",rd('cases.js')+"\n  add({id:'fixture-chat-sweep',")
if os.path.exists(W+'p42/sab.js') and rd('sab.js').strip(): rep("  {id:'sandbox-noop',",rd('sab.js')+"\n  {id:'sandbox-noop',")
open(W+'GlassBox.html','w').write(s)
print('ok',len(s))
