# Pass 43 — base43.html (= gb-repo e42a5b9, build fe2bf07e28d56ff9) → GlassBox.html
# The phone tab bar: steady on iOS as a Home Screen app, and fully arrangeable (tabs, groups, pages, icons, labels).
import sys,os
W=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(W+'base43.html').read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit('ANCHOR x%d (want %d): %r'%(n,count,old[:160]))
    s=s.replace(old,new)
rd=lambda f:open(W+'p43/'+f).read()
MOD_ANCHOR="/* ═══════════════════ ASSISTANT — the front door"
def module(f): rep(MOD_ANCHOR,rd(f)+"\n"+MOD_ANCHOR)
def css(f):
    global s
    if '<style id="ds43">' not in s:
        i=s.index('<style id="ds42">');j=s.index('</style>',i)+len('</style>')
        s=s[:j]+'\n<style id="ds43">\n</style>'+s[j:]
    k=s.index('</style>',s.index('<style id="ds43">'))
    s=s[:k]+rd(f)+s[k:]
EXPORTS=[]

css('ios.css')
# pass 42 gave off-screen cards on long pages content-visibility:auto with a 420px stand-in height. On a phone the stand-ins
# make the page's height change as cards are reached (scroll jumps), and every layout audit measured stand-in positions
# (20 false overlaps). The measured gain was small; the jumps are the kind of glitch this pass removes.
i=s.index('/* long pages of cards: a card that is off screen is not laid out or painted until it is scrolled to */')
j=s.index('}',s.index('content-visibility:auto;contain-intrinsic-size:auto 420px',i))+1
s=s[:i]+s[j:]
module('ios.js')
# state the boot path reads early lives with the pass-39 state (no reads before declaration)
rep("const HUB39_SLOTS=4;","const HUB39_SLOTS=4;\nconst HUB43_MAX=5,HUB43_MIN=2;\nconst NAV43={touch:false,kb:false,kbT:0};")
rep("let HUB39=Object.assign({mode:'',auto:true,slots:[],last:{},gap:'auto'},store.get('hub39',{}));",
    "let HUB39=Object.assign({mode:'',auto:true,slots:[],last:{},gap:'auto',labels:'all',open:'last'},store.get('hub39',{}));")
# a custom bar holds up to five tabs, and a tab whose sections were all switched off goes away
rep("  const slots=(saved||[]).slice(0,HUB39_SLOTS).map(s=>","  const slots=(saved||[]).slice(0,HUB43_MAX).map(s=>")
rep("""    (slots.find(s=>s.id===home)||slots[slots.length-1]).views.push(v);
  });
  return slots;
}""","""    (slots.find(s=>s.id===home)||slots[slots.length-1]).views.push(v);
  });
  return hub43Prune(slots);
}""")
# any of the 120 icons: section and group icons, or a line icon (l:name)
rep("const hub39Ic=k=>ic36(k)||ic36('ui:grid');",
    "const hub39Ic=k=>(/^l:/.test(k||'')&&IC40[k.slice(2)]?ic40(k.slice(2),'ic36'):ic36(k))||ic36('ui:grid');")
# labels mode, written only when it changes
rep("""  subnav39(hub,v);
}""","""  attr43(document.documentElement,'data-hublabels',HUB39.labels||'all');
  subnav39(hub,v);
}""")
# a tab can reopen where you left it, or at its first page
rep("  const last=HUB39.last[id];","  const last=HUB39.open==='first'?'':HUB39.last[id];")
# the sections row: built when the hub changes, not on every switch; scrolled by itself, never the page
rep("""  el.hidden=false;
  const key=hub.id+'|'+hub.views.join(',')+'|'+v;
  if(el.dataset.k!==key){
    el.dataset.k=key;""","""  if(el.hidden)el.hidden=false;
  const key=hub.id+'|'+hub.views.join(',')+'|'+JSON.stringify(UI.tabLabels||{});
  if(el.dataset.k!==key){
    el.dataset.k=key;el._v43=null;""")
rep("""      return `<button type="button" data-sub39="${esc(id)}"${id===v?' class="on" aria-current="page"':''}>${esc(lab)}</button>`;}).join('');
    const a=el.querySelector('.on');
    if(a)try{a.scrollIntoView({block:'nearest',inline:'center'});}catch(_){}
  }""","""      return `<button type="button" data-sub39="${esc(id)}">${esc(lab)}</button>`;}).join('');
  }
  if(el._v43!==v){
    el._v43=v;
    el.querySelectorAll('[data-sub39]').forEach(b=>{const on=b.dataset.sub39===v;b.classList.toggle('on',on);
      if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
    const a=el.querySelector('.on');
    if(a){const l=a.offsetLeft,w=a.offsetWidth,W=el.clientWidth;
      if(l<el.scrollLeft+8||l+w>el.scrollLeft+W-8)el.scrollTo({left:Math.max(0,l-(W-w)/2),behavior:'smooth'});}
  }""")
# the Home Screen fit: write only on change, and hold still while the keyboard is up
rep("""  de.setAttribute('data-standalone',sa?'1':'0');
  /* A keyboard on screen shrinks the viewport too; never "correct" for it. */
  const kb=window.visualViewport&&visualViewport.height<innerHeight-80;
  const g=kb?0:vgap39(screenH39(),innerHeight,sa,HUB39.gap);
  de.style.setProperty('--vgap39',g+'px');
  return g;""","""  attr43(de,'data-standalone',sa?'1':'0');
  /* A keyboard on screen shrinks the viewport too; never "correct" for it — keep what was measured before it came up. */
  const kb=NAV43.kb||(window.visualViewport&&visualViewport.height<innerHeight-80);
  const was=de.style.getPropertyValue('--vgap39'),g=kb&&was?parseFloat(was)||0:vgap39(screenH39(),innerHeight,sa,HUB39.gap);
  if(was!==g+'px')de.style.setProperty('--vgap39',g+'px');
  return g;""")
rep("  sheet39Build();\n  const d=document.getElementById('dock36');","  sheet39Build();nav43Boot();\n  const d=document.getElementById('dock36');")
# the old editor gives way to the new one (every caller keeps working)
i=s.index('function hub39Edit(){');j=s.index('/* a few UI icons not in the tab set */',i)
assert j-i<12000,'hub39Edit span looks wrong'
s=s[:i]+"function hub39Edit(){return hub43Edit();}\n"+s[j:]
# pass-39 bug: the "＋ add sections" button is registered like a section with no id, so every bar carried a phantom
# null section (and announced one section too many). Only real sections go in a tab.
rep("  return (typeof tabOrderedIds==='function'?tabOrderedIds():REGISTRY.tabs.map(t=>t.id)).filter(id=>!tabHidden(id));",
    "  return (typeof tabOrderedIds==='function'?tabOrderedIds():REGISTRY.tabs.map(t=>t.id)).filter(id=>id&&!tabHidden(id));")
# with labels switched off the All button must still have a name
rep('data-d36="__all" aria-expanded="false" aria-controls="tabs">','data-d36="__all" aria-label="All sections" aria-expanded="false" aria-controls="tabs">')
# the bar is no longer always four
rep("'Tab bar: four hubs at the bottom'","'Tab bar at the bottom'")
rep("'Tip: All shows every section; Edit tab bar there changes the four hubs'","'Tip: All shows every section; Edit tab bar there arranges the tabs'")
EXPORTS+=['hub39Visible','editable43','hub43Reorder','hub43MoveView','hub43Add','hub43Remove','hub43FromGroups','hub43IconKeys','hub43Short','hub43Prune','hub43Edit','sortable43',
  'HUB43_MAX','HUB43_MIN','get NAV43(){return NAV43}']

for part in ['apply43b.py']:
    if os.path.exists(W+part): exec(open(W+part).read())
rep("shellMode36,tabPosFor36,tabFace36,",",".join(EXPORTS)+",shellMode36,tabPosFor36,tabFace36,")
if os.path.exists(W+'p43/cases.js') and rd('cases.js').strip(): rep("  add({id:'fixture-chat-sweep',",rd('cases.js')+"\n  add({id:'fixture-chat-sweep',")
if os.path.exists(W+'p43/sab.js') and rd('sab.js').strip(): rep("  {id:'sandbox-noop',",rd('sab.js')+"\n  {id:'sandbox-noop',")
open(W+'GlassBox.html','w').write(s)
print('ok',len(s))
