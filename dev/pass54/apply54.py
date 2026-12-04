# Pass 54 — base54.html (= pass 53 as shipped) → GlassBox.html (or $OUT)
# Fix the health check with ANY model (no bridge needed): Guided and Agent fixers on a sandboxed copy, judged by the app's
# own self-test plus sabotage; saved to this browser (a saved build used instead of the official one), the file on disk,
# GitHub, the bridge or a download; the bridge connect panel with its commands inside the dialog. Plus the real bug the
# health check found: chat and run history spill from localStorage into IndexedDB.
import sys,os
W=os.path.dirname(os.path.abspath(__file__))+'/'
OUT=os.environ.get('OUT',W+'GlassBox.html')
s=open(W+'base54.html').read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit('ANCHOR x%d (want %d): %r'%(n,count,old[:200]))
    s=s.replace(old,new)
def between(a,b,new):
    global s
    i=s.find(a);j=s.find(b,i)
    if i<0 or j<0 or s.count(a)!=1: sys.exit('BETWEEN anchor: %r'%a[:80])
    s=s[:i]+new+s[j:]
rd=lambda f:open(W+'p54x/'+f).read()
MOD_ANCHOR="/* ═══════════════════ ASSISTANT — the front door"
def module(f): rep(MOD_ANCHOR,rd(f)+"\n"+MOD_ANCHOR)
EXPORTS=[]

# ── the saved-build loader, first in <head> after the launcher tokens ──
rep('<script id="early44">',rd('alt54-head.html').rstrip('\n')+'\n<script id="early44">')

# ── storage: lists that outgrow localStorage spill into IndexedDB ──
rep("const store={","/* pass 54: lists that spill into IndexedDB when they outgrow localStorage (spill54Set). Declared before store, which reads it. */\nconst SPILL54={keys:{assistantchats:1,runs:1},cap:49152,mem:{},spilled:{},dirty:{},gen:{},ok:false,hold:false};\nconst store={")
rep("  get(k,d,shape){try{const v=localStorage.getItem('gb.'+k);","  get(k,d,shape){try{const v=SPILL54.keys[k]&&SPILL54.mem[k]!=null?SPILL54.mem[k]:localStorage.getItem('gb.'+k);")
rep("  set(k,v){try{localStorage.setItem('gb.'+k,JSON.stringify(v));return true;}","  set(k,v){if(SPILL54.keys[k])return spill54Set(k,v);try{localStorage.setItem('gb.'+k,JSON.stringify(v));return true;}")
rep("async function boot(){","async function boot(){\n  try{await spill54Hydrate();}catch(e){console.warn('[spill54] boot',e);}")
rep("  const g=window.__gb,ls={},mem={};","  const g=window.__gb,ls={},mem={},sp54=typeof spill54Freeze==='function'?spill54Freeze():null;")
rep("  return function restore(){\n","  return function restore(){\n    if(sp54)sp54();\n",1)
module('spill54.js')
EXPORTS+=['spill54Head','spill54Merge','get SPILL54(){return SPILL54}']

# ── the gate and the sandbox learn what a gauntlet fix needs ──
rep("  add('some',list.length>0&&list.length<=6,list.length?list.length+' edit'+(list.length===1?'':'s')+' (at most 6)'",
    "  const maxE=opt.maxEdits||6;add('some',list.length>0&&list.length<=maxE,list.length?list.length+' edit'+(list.length===1?'':'s')+' (at most '+maxE+')'")
rep("  const prot=coreProtected42(s);","  const prot=coreProtected42(s).concat(opt.protect||[]);")
rep("  const touched=[];list.forEach(p=>{const i=p.find?s.indexOf(p.find):-1;if(i<0)return;prot.forEach(",
    "  const touched=[];list.forEach(p=>{const i=p.find?s.indexOf(p.find):-1;if(i<0)return;if((opt.allow||[]).some(a=>i>=a[0]&&i+p.find.length<=a[1])&&!(opt.protect||[]).some(r=>i<r[1]&&i+p.find.length>r[0]))return;prot.forEach(")
rep("function coreEval42(html,ms){","function coreEval42(html,ms,o){")
rep("      'parent.postMessage({gb42eval:\"'+nonce+'\",","      'var SB='+JSON.stringify((o&&o.sab)||[])+',sab=[],BF=r?r.results.filter(function(x){return !x.ok;}).map(function(x){return x.id;}):[];try{if(SB.length&&window.__gb.sabotageOne)(window.__gb.GAUNTLET_SABOTAGE||[]).forEach(function(s){if(SB.indexOf(s.id)>=0){var x=window.__gb.sabotageOne(s);sab.push({id:s.id,caught:!!(x&&(x.failedCases||[]).some(function(id){return BF.indexOf(id)<0;}))});}});}catch(e){}'+\n      'parent.postMessage({gb42eval:\"'+nonce+'\",sab:sab,")
rep("      finish({passed:+d.passed||0,","      finish({sab:Array.isArray(d.sab)?d.sab.map(x=>({id:String(x.id),caught:!!x.caught})):[],passed:+d.passed||0,")
EXPORTS+=['sabotageOne']

# ── the diagnosis learns the case that fooled it ──
rep("    '- environment: leftover state or a transient condition — say how to reproduce it cleanly.\\n'+",
    "    '- environment: leftover state or a transient condition — say how to reproduce it cleanly.\\n'+\n    '- A check that measures real data on this device (storage sizes, files) and finds real excess is usually an app-bug: say what in the app lets it grow, and fix that — not the check.\\n'+")

# ── live previews never strobe ──
module('strobe54.js')
rep('  host.innerHTML=`<div class="oui-root" data-w="${W.id}">','  const html54=`<div class="oui-root" data-w="${W.id}">')
rep("  ouiWire(W);\n  if(focusKey){","  /* pass 54: an identical repaint is skipped — rebuilding would restart every app frame inside it */\n  if(W._html54===html54&&host.firstChild)return;W._html54=html54;host.innerHTML=html54;\n  ouiWire(W);\n  if(focusKey){")
rep(".oui-app iframe{width:100%;border:0;display:block;background:#fff}",".oui-app iframe{width:100%;border:0;display:block;background:#fff}\n.oui-app-wait{display:flex;align-items:center;justify-content:center;text-align:center;padding:12px;color:var(--ink2);font-size:13px;background:var(--panel2)}\niframe.fade54{opacity:0;transition:opacity .25s ease}iframe.fade54.on54{opacity:1}\n@media (prefers-reduced-motion:reduce){iframe.fade54{transition:none}}")
rep("""  HtmlApp:(W,p)=>`<div class="oui-app"><div class="oui-app-h"><b>${esc(p.title||'App')}</b><button class="oui-mini" data-oui-pop="1" aria-label="Open the app full screen">⤢</button></div><iframe sandbox="allow-scripts" referrerpolicy="no-referrer" title="${esc(p.title||'App')}" style="height:${Math.max(160,Math.min(900,+p.height||360))}px" srcdoc="${esc(String(p.html||''))}"></iframe></div>`,""",
"""  /* pass 54: while the answer streams, an app is a calm placeholder — rebuilding its frame on every chunk strobed */
  HtmlApp:(W,p)=>W.final?`<div class="oui-app"><div class="oui-app-h"><b>${esc(p.title||'App')}</b><button class="oui-mini" data-oui-pop="1" aria-label="Open the app full screen">⤢</button></div><iframe class="fade54" sandbox="allow-scripts" referrerpolicy="no-referrer" title="${esc(p.title||'App')}" style="height:${Math.max(160,Math.min(900,+p.height||360))}px" srcdoc="${esc(String(p.html||''))}"></iframe></div>`
    :`<div class="oui-app"><div class="oui-app-h"><b>${esc(p.title||'App')}</b></div><div class="oui-app-wait" style="height:${Math.max(160,Math.min(900,+p.height||360))}px" role="status">Building the app… ${strobe54Kb(p.html)} KB so far. It starts when the answer is complete.</div></div>`,""")
rep("  const root=W.host.querySelector('.oui-root');if(!root)return;\n  try{ouiMermaidHydrate(root);}catch(_){}\n","  const root=W.host.querySelector('.oui-root');if(!root)return;\n  try{ouiMermaidHydrate(root);}catch(_){}\n  root.querySelectorAll('.oui-app iframe.fade54').forEach(f=>{if(f.__w54)return;f.__w54=1;const on=()=>f.classList.add('on54');f.addEventListener('load',on,{once:true});setTimeout(on,1500);});\n")
rep("  const f=$('#ed-frame');if(f)f.srcdoc=sceneCode(true);","  safeSrcdoc54($('#ed-frame'),sceneCode(true));")
rep("    saveScene();const f=$('#ed-frame');if(f)f.srcdoc=sceneCode(true);});","    saveScene();safeSrcdoc54($('#ed-frame'),sceneCode(true));});")
rep("    $('#i3-frame').srcdoc=i3Preview(r.code);","    safeSrcdoc54($('#i3-frame'),i3Preview(r.code));")
rep("  const f=$('#st-frame');if(!f)return;\n  f.srcdoc=composePreview(true);","  const f=$('#st-frame');if(!f)return;\n  safeSrcdoc54(f,composePreview(true));")
rep("  fr.srcdoc=wosCompose(WOS_STUDIO.files);","  safeSrcdoc54(fr,wosCompose(WOS_STUDIO.files));")
rep("  const fr=$('#stx-frame');if(fr)fr.srcdoc=stxComposeFrom(c.files);","  const fr=$('#stx-frame');if(fr)safeSrcdoc54(fr,stxComposeFrom(c.files));")
EXPORTS+=['safeSrcdoc54','strobe54Kb']

# ── the fixer, the saved build, the bridge panel ──
module('gfx54.js')
between("function gtfixOpen(){","function gtfixHtml(d){","/* pass 54: the dialog lives in gfx54Open — step 2 can now fix with any model, here, with no bridge. */\nfunction gtfixOpen(){return gfx54Open();}\n")
rep("async function pwaCheckUpdate(opts){\n","async function pwaCheckUpdate(opts){\n  if(window.__GB_ALT)return{ok:false,why:'your saved build is running — it offers official updates itself (gfx54AltOfficialCheck)'};\n")
rep("  bootSafe(upd52Boot);","  bootSafe(upd52Boot);\n  bootSafe(gfx54AltBoot);")
EXPORTS+=['gfx54Weakens','gfx54Weak','gfx54CaseBlock','gfx54Allowed','gfx54Verdict','gfx54Est','gfx54AgentParse','gfx54BridgeCmds','get GFX54(){return GFX54}']

rep('shellMode36,tabPosFor36,tabFace36,',','.join(EXPORTS)+',shellMode36,tabPosFor36,tabFace36,')
if os.path.exists(W+'p54x/cases.js'): rep("  add({id:'fixture-chat-sweep',",rd('cases.js')+"\n  add({id:'fixture-chat-sweep',")
if os.path.exists(W+'p54x/sab.js'): rep("  {id:'sandbox-noop',",rd('sab.js')+"\n  {id:'sandbox-noop',")
open(OUT,'w').write(s)
print('wrote',OUT,len(s))
