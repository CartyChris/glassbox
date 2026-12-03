# Pass 52 — base52.html (= pass 51 as shipped) → GlassBox.html (or $OUT)
# Studio: install what you pasted, build/convert in any language with a spending limit, references (GitHub, web, text);
# small models that work in Agent mode; the S1 Harness inside GlassBox + LLMs as S1 + the Decision Lab; settings that survive
# every update with a health check after each one.
import sys,os,json
W=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(W+'base52.html').read()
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
rd=lambda f:open(W+'p52x/'+f).read()
MOD_ANCHOR="/* ═══════════════════ ASSISTANT — the front door"
def module(f): rep(MOD_ANCHOR,rd(f)+"\n"+MOD_ANCHOR)
EXPORTS=[]

# ── 1. Studio ────────────────────────────────────────────────────────────────────────────────────────────────────────────
between("function wosInstallFromStudio(){","function wosNewApp(how){","/* pass 52: wosInstallFromStudio lives in studio52.js (a page is known by its content, not only its name) */\n")
rep("<div id=\"stx-cand\"></div>`;","<div id=\"stx-cand\"></div><div id=\"stc52\"></div>`;")
rep("  stxApplyDevice();renderStxCandidate();","  stxApplyDevice();renderStxCandidate();try{stc52Paint();}catch(e){console.warn('stc52',e);}")
rep("You upgrade an existing web app. Return","You upgrade an existing project — a web app, a game, a script, a document or any other kind of file. Return")
rep("'\\n\\nCURRENT FILES:\\n'+filesToText(WS.files)}];","refsBlock52()+'\\n\\nCURRENT FILES:\\n'+filesToText(WS.files)}];")
module('studio52.js')
EXPORTS+=['isHtml52','appName52','lang52Label','est52','refs52Block','LANG52']

# ── 2. small models ──────────────────────────────────────────────────────────────────────────────────────────────────────
rep("const s=skillsBlock(6000,","const s=skillsBlock(sm52Small(cfg.model)?1200:6000,")
rep("const b=brainBlock(8000,","const b=brainBlock(sm52Small(cfg.model)?1500:8000,")
rep("const t=ASST.useTools===false?'':tc41Block(toolCatalog(),TC41.lastQuery);","const t=ASST.useTools===false?'':(sm52Small(cfg.model)?tc52Block(toolCatalog(),TC41.lastQuery):tc41Block(toolCatalog(),TC41.lastQuery));")
rep("    const acc=await streamComplete(opts,a=>{\n      slot.content=a.content||'';",
    "    if(sm52Small(cfg.model)&&ASST.useTools!==false){opts._sm52=true;opts._sm52tools=TC52_LAST.slice();}   /* pass 52: Chrome's model answers within a schema */\n    const acc=await streamComplete(opts,a=>{\n      slot.content=a.content||'';")
rep("    const st=sess.promptStreaming(last,signal?{signal}:{});",
    "    const sm=a._sm52&&typeof sess.prompt==='function'?await sm52Prompt(sess,last,a,signal):null;   /* pass 52 */\n"
    "    if(sm!=null){acc.content=sm;acc.ttft=performance.now()-t0;acc.constrained=true;}\n    else{const st=sess.promptStreaming(last,signal?{signal}:{});")
rep("onUpdate&&onUpdate(acc,false);}\n  }finally{try{sess.destroy();}catch(_){}}","onUpdate&&onUpdate(acc,false);}}\n  }finally{try{sess.destroy();}catch(_){}}")
module('sm52.js')
rep("  const st=styleBlock();if(st)parts.push(st);\n  const bc=harnessNotes(","  if(sm52Small(cfg.model))return sm52Compact(parts);   /* pass 52: a small model gets the essentials only */\n  const st=styleBlock();if(st)parts.push(st);\n  const bc=harnessNotes(")
EXPORTS+=['sm52Small','sm52FromJson','tc52Block','sm52Compact']

# ── 3. the S1 Harness, LLMs as S1, the Decision Lab ─────────────────────────────────────────────────────────────────────
src=open(W+'p52x/s1-harness-mobile.html').read()
ANCH='systemone:{label:"Custom decisions server (SGLang)"'
assert src.count(ANCH)==1, src.count(ANCH)
src=src.replace(ANCH,'glassbox:{label:"GlassBox (any model in GlassBox)",roles:["s1","s2"],kind:"chat-openai",key:"custom",url:"https://glassbox.invalid/v1",model:"",'
  'blurb:"Any model GlassBox can reach \\u2014 your providers, local and free models \\u2014 answered by the GlassBox page this harness runs in. No key here."},'
  'gbs1:{label:"GlassBox as an S1 (any model, decisions)",roles:["s1"],kind:"decisions-systemone",key:"custom",url:"https://glassbox.invalid/v1/decisions",model:"",'
  'blurb:"GlassBox turns any of its models into a decision model: one label per question, a calibrated confidence, held to your options. Choose the model in GlassBox\\u2019s S1 Harness tab."},'+ANCH)
lit=json.dumps(src,ensure_ascii=False).replace('</','<\\/').replace('<!--','<\\!--')
rep(MOD_ANCHOR,"/* pass 52: the S1 Harness Mobile app (p52x/s1-harness-mobile.html), with GlassBox's two providers added */\nconst S1H52_SRC="+lit+";\n"+MOD_ANCHOR)
module('s1h52.js')
rep('    <button class="tab" data-view="systemone">🎯 System One</button>','    <button class="tab" data-view="systemone">🎯 System One</button>\n    <button class="tab" data-view="sharness">🧪 S1 Harness</button>\n    <button class="tab" data-view="declab">⚖️ Decision Lab</button>')
rep('    <section class="view" id="view-router">','    <section class="view" id="view-sharness"><div class="wrap"></div></section>\n    <section class="view" id="view-declab"><div class="wrap"></div></section>\n    <section class="view" id="view-router">')
rep("'jev','systemone','router'","'jev','systemone','sharness','declab','router'")
rep("  if(view==='settings')panelGuard(view,safe50Render);","  if(view==='settings')panelGuard(view,safe50Render);\n  if(view==='sharness')panelGuard(view,s1hRender52);\n  if(view==='declab')panelGuard(view,dl52Render);")
EXPORTS+=['s1Parse52','s1Lines52','s1Value52','dl52Score','dl52Verdict','s1hPreset52','s1hKeyOk52','S1H52_SANDBOX','get DL52(){return DL52}','get S1H52(){return S1H52}']

# ── 4. settings that survive updates ────────────────────────────────────────────────────────────────────────────────────
module('upd52.js')
rep("bootSafe(storageJunkSweep,shellBuild36,","bootSafe(upd52Boot);\n  bootSafe(storageJunkSweep,shellBuild36,")
EXPORTS+=['upd52Lost','upd52Mine','upd52Collect']

rep('shellMode36,tabPosFor36,tabFace36,',','.join(EXPORTS)+',shellMode36,tabPosFor36,tabFace36,')
if os.path.exists(W+'p52x/cases.js'): rep("  add({id:'fixture-chat-sweep',",rd('cases.js')+"\n  add({id:'fixture-chat-sweep',")
if os.path.exists(W+'p52x/sab.js'): rep("  {id:'sandbox-noop',",rd('sab.js')+"\n  {id:'sandbox-noop',")
out=os.environ.get('OUT','GlassBox.html')
open(W+out,'w').write(s)
print('wrote',out,len(s))
