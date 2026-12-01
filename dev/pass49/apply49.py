# Pass 49 — base49.html (= pass 48 as shipped) → GlassBox.html (or $OUT)
# "no answer within 240s" (a stopwatch that killed models while they wrote), a model picker for Upgrade with AI,
# and the ⋯ menu that came up empty after Run the gauntlet.
import sys,os
W=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(W+'base49.html').read()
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
rd=lambda f:open(W+'p49x/'+f).read()
MOD_ANCHOR="/* ═══════════════════ ASSISTANT — the front door"
def module(f): rep(MOD_ANCHOR,rd(f)+"\n"+MOD_ANCHOR)
EXPORTS=[]

# ── 1. the deadline measures silence ──────────────────────────────────────────────────────────────────────────────────
between("function callDeadline(signal,secs){","/* ── The one path every model call takes",
"""function callDeadline(signal,secs){
  /* pass 49: the default limit is SILENCE (nothing arriving for that long), with a 30-minute ceiling for a runaway.
     A caller that passes its own `timeout` keeps a total limit, as before. */
  const explicit=secs!=null,limit=explicit?secs:(+settings.callTimeout||240);
  if(!limit)return{signal,limit:0,cap:0,timedOut:false,why:'',got:0,tick(){},done(){}};   // 0 disables it, deliberately
  const cap=explicit?limit:Math.max(limit,+settings.callCap||1800);
  const ctrl=new AbortController();
  let timedOut=false,why='',got=0,idleT=null;
  const fire=w=>{if(timedOut)return;timedOut=true;why=w;ctrl.abort();};
  const arm=()=>{clearTimeout(idleT);if(!explicit)idleT=setTimeout(()=>fire(got?'idle':'silent'),limit*1000);};
  const capT=setTimeout(()=>fire(explicit?(got?'total':'silent'):'cap'),cap*1000);
  arm();
  const onParent=()=>ctrl.abort();
  if(signal){
    if(signal.aborted)ctrl.abort();
    else signal.addEventListener('abort',onParent,{once:true});
  }
  return{signal:ctrl.signal,limit,cap,
    get timedOut(){return timedOut;},get why(){return why;},get got(){return got;},
    tick(n){if(n)got=Math.max(got,n);arm();},
    done(){clearTimeout(idleT);clearTimeout(capT);if(signal)signal.removeEventListener('abort',onParent);}};
}
""")
rep("""  const _dl=callDeadline(signal,opts&&opts.timeout);
  try{
    return await streamCompleteInner(opts,onUpdate,_dl.signal,label);
  }catch(e){
    /* An abort reads as a bare "Failed to fetch", which sends people to check their key for a
       provider that simply never answered. Name what actually happened. */
    if(_dl.timedOut)throw new Error('no answer within '+_dl.limit+'s — the model accepted the request and never replied');
    throw e;
  }finally{_dl.done();}""","""  const _dl=callDeadline(signal,opts&&opts.timeout);
  /* every piece that arrives (answer or reasoning) resets the silence clock; Auto · free's hand-offs call _alive */
  let last=null;
  const up=(x,d)=>{if(x)last=x;_dl.tick(x?String(x.content||'').length+String(x.reasoningPlain||x.reasoning||'').length:0);if(onUpdate)return onUpdate(x,d);};
  try{
    return await streamCompleteInner(Object.assign({},opts,{_alive:()=>_dl.tick(0)}),up,_dl.signal,label);
  }catch(e){
    /* An abort reads as a bare "Failed to fetch", which sends people to check their key for a
       provider that simply never answered. Name what actually happened, and keep what did arrive. */
    if(_dl.timedOut){const err=new Error(callDeadlineMsg(_dl.why,_dl.limit,_dl.cap,_dl.got));err.stalled=_dl.why;
      const p=last&&String(last.content||'');if(p)err.partial=p;throw err;}
    throw e;
  }finally{_dl.done();}""")
# a free model that never answered is a reason to try the next free model, like a refusal
rep("      if(!fr||tries>=3||(signal&&signal.aborted)||!/HTTP (401|402|429|503)\\b/.test(msg))throw e;",
    "      if(!fr||tries>=3||(signal&&signal.aborted)||!(/HTTP (401|402|429|503)\\b/.test(msg)||(e&&e.stalled==='silent')))throw e;")
rep("      const key=/HTTP 429\\b/.test(msg)?String(o.model):String(o.model).split('/')[0];",
    "      const key=/HTTP 429\\b/.test(msg)||(e&&e.stalled)?String(o.model):String(o.model).split('/')[0];")
# Auto · free tells the deadline it is still working each time it hands off or waits
rep("""  for(let hop=0;hop<KL45_MAX_HOPS;hop++){
    const now=Date.now();
    const order=kl45Order(""","""  for(let hop=0;hop<KL45_MAX_HOPS;hop++){
    try{if(a._alive)a._alive();}catch(_){}   /* pass 49: a hand-off is progress, not silence */
    const now=Date.now();
    const order=kl45Order(""")
EXPORTS+=['callDeadlineMsg']

# ── 2. Upgrade with AI: a model picker (default: the top-right model), progress, Stop, several candidates ──────────────
between("async function stxUpgrade(){","function stxComposeFrom(files){","/* pass 49: stxUpgrade lives in fix49.js (model picker, progress, Stop, several candidates) */\n")
module('fix49.js')
rep("""      <p class="help">Generates a candidate and shows it beside your app. Nothing is overwritten
        until you press Apply.</p>""","""      <p class="help">Generates a candidate and shows it beside your app. Nothing is overwritten
        until you press Apply.</p>
      <div class="row stx49-model" style="gap:8px;align-items:center;flex-wrap:wrap;margin:2px 0 8px">
        <span class="mini muted">Model</span>
        <div class="keypill mp" id="stx-model" role="button" tabindex="0" style="cursor:pointer;position:relative;max-width:100%" title="Which model writes the upgrade">🎯 <span id="stx-modeltext"></span> ▾</div>
        <button type="button" class="chip" id="stx-model-top" title="Use the model chosen at the top right">Top-right</button>
        <button type="button" class="chip" id="stx-model-mix" title="Each of your Mixture-of-Agents members writes a candidate; you pick one">Several at once</button>
      </div>""")
rep("  const go2=$('#stx-go');if(go2)go2.onclick=stxUpgrade;","  const go2=$('#stx-go');if(go2)go2.onclick=stxUpgrade;\n  stx49Bind();")
rep("  const fr=$('#stx-frame');if(fr)fr.srcdoc=stxComposeFrom(c.files);","  const fr=$('#stx-frame');if(fr)fr.srcdoc=stxComposeFrom(c.files);\n  stx49Switcher(host);")
rep("    wsSave();STX.cand=null;renderStudio();runPreview();renderStxCandidate();","    wsSave();STX.cand=null;STX.cands=null;renderStudio();runPreview();renderStxCandidate();")
rep("  const dc=$('#stx-discard');if(dc)dc.onclick=()=>{STX.cand=null;renderStxCandidate();};","  const dc=$('#stx-discard');if(dc)dc.onclick=()=>{STX.cand=null;STX.cands=null;renderStxCandidate();};")
rep("  const rt=$('#stx-retry');if(rt)rt.onclick=()=>{STX.cand=null;renderStxCandidate();stxUpgrade();};","  const rt=$('#stx-retry');if(rt)rt.onclick=()=>{STX.cand=null;STX.cands=null;renderStxCandidate();stxUpgrade();};")
EXPORTS+=['stx49Model','stx49Models','stx49Label','get STX49(){return STX49}']

# ── 3. the ⋯ menu ─────────────────────────────────────────────────────────────────────────────────────────────────────
rep("""      sheet.innerHTML='';""","""      /* pass 49: controls left in a sheet that was closed without being put back go home first. Clearing the sheet
         here destroyed them, and every later open showed an empty box. */
      [...sheet.children].forEach(el=>{el.classList.remove('tb-extra-moved');head.insertBefore(el,b);});""")
rep("""    const b=$('#tb-more');if(b)head.appendChild(b);
  };""","""    const b=$('#tb-more');if(b)head.appendChild(b);
  };
  window.tbClose=tbRestore;   /* pass 49: the one way to close the ⋯ sheet — it puts the controls back */""")
rep("  if(t.closest('#gauntBtn')){e.preventDefault();try{const sh=document.getElementById('tb-sheet');if(sh)sh.classList.remove('on');}catch(_){}gauntletQuickRun();return;}",
    "  if(t.closest('#gauntBtn')){e.preventDefault();try{if(typeof window.tbClose==='function')window.tbClose();}catch(_){}gauntletQuickRun();return;}")
rep("    if(!on){const s=$('#tb-sheet');if(s)s.classList.remove('on');}","    if(!on&&typeof window.tbClose==='function')window.tbClose();")
rep("  header.top>:is(#autoBtn,#projpill,#fsBtn,#popBtn,#themeBtn,#modeBtn,#helpBtn,#spendpill){display:none}",
    "  header.top>:is(#autoBtn,#projpill,#fsBtn,#popBtn,#themeBtn,#modeBtn,#helpBtn,#spendpill,#gauntBtn){display:none}")

# a closing ===END=== line (the marker GlassBox's other formats use) is not part of the file
rep("      body=body.replace(/^\\s*```[a-zA-Z0-9]*\\s*\\n/,'').replace(/\\n\\s*```\\s*$/,'');",
    "      body=body.replace(/^\\s*```[a-zA-Z0-9]*\\s*\\n/,'').replace(/\\n\\s*```\\s*$/,'').replace(/\\n?[ \\t]*[=\\-]{2,}\\s*END(?:\\s+FILE)?\\s*[=\\-]{2,}\\s*$/i,'');")
rep('shellMode36,tabPosFor36,tabFace36,',','.join(EXPORTS)+',shellMode36,tabPosFor36,tabFace36,')
if os.path.exists(W+'p49x/cases.js'): rep("  add({id:'fixture-chat-sweep',",rd('cases.js')+"\n  add({id:'fixture-chat-sweep',")
if os.path.exists(W+'p49x/sab.js'): rep("  {id:'sandbox-noop',",rd('sab.js')+"\n  {id:'sandbox-noop',")
out=os.environ.get('OUT','GlassBox.html')
open(W+out,'w').write(s)
print('wrote',out,len(s))
