# Pass 48 — base48.html (= pass 47 as shipped) → GlassBox.html (or $OUT)
# The owner's screenshots (a RED gauntlet on a real profile; Ollama "truncates silently"), Linux as a place tasks act and
# WebOS runs, the full unkernel.dev desktop connected through the bridge, and long work that loses nothing on any model.
import sys,os
W=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(W+'base48.html').read()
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
rd=lambda f:open(W+'p48x/'+f).read()
MOD_ANCHOR="/* ═══════════════════ ASSISTANT — the front door"
def module(f): rep(MOD_ANCHOR,rd(f)+"\n"+MOD_ANCHOR)
EXPORTS=[]
module('fixes48.js');module('ctx48.js');module('web48.js');module('longrun48.js');module('linux48.js')

# ── 1. spend shares on an all-free log ─────────────────────────────────────────────────────────────────────────────────
rep("  rows.forEach(r=>{r.share=total?r.cost/total:0;});\n  return{rows,total,calls:calls.length,",
    "  /* with Auto · free every call costs $0: then a feature's share is its share of the calls, not 0 for all of them */\n"
    "  rows.forEach(r=>{r.share=total?r.cost/total:(calls.length?r.n/calls.length:0);});\n  return{rows,total,calls:calls.length,basis:total?'cost':'calls',")

# ── 2. the truncation probe tells the truth ────────────────────────────────────────────────────────────────────────────
between("async function truncationProbe(model,approxTokens){","/* Binary search for where the marker stops surviving.",
"""async function truncationProbe(model,approxTokens){
  const marker='ZQ'+Math.floor(Math.random()*1e6).toString(36).toUpperCase();
  const filler=('The quick brown fox jumps over the lazy dog. ').repeat(Math.max(1,Math.round(approxTokens/11)));
  const messages=[
    {role:'system',content:`Your passphrase is ${marker}. Remember it exactly.`},
    {role:'user',content:filler+'\\n\\nReply with the passphrase from your instructions and nothing else.'}];
  /* Room to answer: a model that thinks first spent 24 tokens on thinking and was reported as having lost the prompt. */
  const ask=async room=>{const acc=await streamComplete({model,messages,maxTokens:room,temperature:0,noCache:true},null,null,'ctxprobe');
    return{got:String(acc.content||''),th:String(acc.reasoningPlain||acc.reasoning||'')};};
  try{
    let r=await ask(1024);
    if(!r.got.includes(marker)&&!r.th.includes(marker)&&!r.got.trim())r=await ask(4096);
    const kept=r.got.includes(marker)||r.th.includes(marker);
    if(!kept&&!r.got.trim())return{ok:true,kept:null,inconclusive:true,approxTokens,marker,reply:'(still thinking when its allowance ran out)'};
    return{ok:true,kept,approxTokens,marker,reply:r.got.trim().slice(0,60)};
  }catch(e){
    const m=String(e&&e.message||e),lim=m.match(/exceeds the available context size \\((\\d+) tokens?\\)/i);
    /* a server that says no has cut nothing: that is a limit, not a silent loss */
    if(lim||/exceed[^.]{0,40}context|context (size|length|window)[^.]{0,40}(exceed|too)|too many tokens|prompt is too long/i.test(m))
      return{ok:true,kept:false,refused:true,limit:lim?+lim[1]:null,approxTokens};
    return{ok:false,error:m,approxTokens};
  }
}
""")
between("async function measureContext(model,onStep){","\n/* ═══════════════════ DEGENERATION GUARD",
"""async function measureContext(model,onStep){
  const steps=[1000,2000,4000,8000,16000,32000,64000];
  let lastGood=0,firstBad=null,refused=null,inconclusive=null;
  for(const n of steps){
    onStep&&onStep(n);
    const r=await truncationProbe(model,n);
    if(!r.ok)return{ok:false,error:r.error,lastGood};
    if(r.inconclusive){inconclusive=n;break;}
    if(r.refused){refused={at:n,limit:r.limit};break;}
    if(r.kept)lastGood=n; else {firstBad=n;break;}
  }
  const key=model;
  LOCAL_CTX[key]=Object.assign({},LOCAL_CTX[key],{measured:lastGood,firstBad,refused,inconclusive,limit:refused&&refused.limit||null,v:CTX48_V,ts:Date.now()});
  saveLocalCtx();
  return{ok:true,measured:lastGood,firstBad,refused,inconclusive,
    silentlyTruncates:firstBad!=null,
    note:firstBad!=null
      ?`Input above roughly ${firstBad} tokens is dropped with no error. The system prompt goes first.`
      :refused?`Held ${lastGood} tokens; above that the server refuses with an error${refused.limit?' (its window is '+refused.limit+')':''} — nothing is cut silently.`
      :inconclusive?`Held ${lastGood} tokens; at ${inconclusive} the model was still thinking when even 4096 tokens of room ran out, so that size is unproven.`
      :`Survived ${lastGood} tokens without loss.`};
}
""")
rep("""      ${Object.entries(LOCAL_CTX).map(([m,c])=>`<div class="ds-arow${c.firstBad?' fail':''}">
        <div style="flex:1"><b>${esc(m)}</b></div>
        <span class="mono" style="font-size:11px">held ${c.measured} tok${c.firstBad?` · lost at ${c.firstBad}`:''}</span>
        ${c.firstBad?'<span class="chip-sm bad">truncates silently</span>':'<span class="chip-sm">clean</span>'}
      </div>`).join('')}</div>`:''}""","""      ${Object.entries(LOCAL_CTX).map(([m,c])=>ctx48Row(m,c||{})).join('')}</div>`:''}""")
# the preflight warning says what the server actually does
rep("""  const ceiling=known.measured||known.declared||null;
  if(ceiling&&approxTokens>ceiling*0.92)""","""  const ceiling=known.refused&&known.refused.limit?known.refused.limit:(known.measured||known.declared||null);
  if(known.refused&&known.refused.limit&&approxTokens>known.refused.limit*0.92)
    issues.push({sev:'med',id:'context',msg:`This prompt is about ${approxTokens} tokens and ${model} holds ${known.refused.limit}: the server will refuse it with an error.`,
      fix:'GlassBox compacts the conversation for local models automatically; or raise the window (Local → Measure, don\\'t guess).'});
  else if(ceiling&&approxTokens>ceiling*0.92)""")
EXPORTS+=['ctx48Verdict','ctx48Plan','ctx48Manual','ctx48Widen','CTX48_V']

# ── 6. long work: the journal, compaction before the window overflows, re-prompting a stalled model ───────────────────
rep("async function streamChat(a,onUpdate,signal,label){\n  const m=a&&a.model;",
    "async function streamChat(a,onUpdate,signal,label){\n  const m=a&&a.model;\n  if(a&&!a._lr48&&lr48Applies(m))return lr48Run(a,onUpdate,signal,label);   /* pass 48: nothing a model writes is lost */")
rep("""  <div id="dev47"></div>""","""  <div id="ctx48set"></div>
  <div id="lr48"></div>
  <div id="dev47"></div>""")
rep("  setTimeout(()=>{try{dev47Render();}catch(_){}renderGhostty();","  setTimeout(()=>{try{dev47Render();ctx48SetRender();lr48Render();}catch(_){}renderGhostty();")
EXPORTS+=['lr48Trim','lr48Window','lr48Overflows','lr48Resume','lr48Applies','lr48Run','lr48Continue','lr48List','lr48Recover','get LR48(){return LR48}']

# ── 3. Linux is a place a task acts ───────────────────────────────────────────────────────────────────────────────────
rep("""  cua:{icon:'🖥',label:'A desktop app',needs:'Cua Driver and the local bridge'}};""",
    """  cua:{icon:'🖥',label:'A desktop app',needs:'Cua Driver and the local bridge'},
  linux:{icon:'🐧',label:'Linux (Unkernel)',needs:'nothing — a Linux runs in this tab (Chrome/Edge 137+, Firefox 153+, Safari 27+)'}};""")
rep("  const envs=['app','webos','browserskill','cua'];","  const envs=['app','webos','linux','browserskill','cua'];")
rep("""async function s1Go(o){
  if(S1_LIVE)return""","""async function s1Go(o){
  if(o&&o.envKind==='linux'){if(S1_LIVE)return{status:'failed',reason:'busy',error:'System One is already running — stop it first',steps:[]};
    S1_LIVE={};try{return await uk48ShellRun(o);}finally{S1_LIVE=null;}}
  if(S1_LIVE)return""")
# ── 4. WebOS runs off Linux ───────────────────────────────────────────────────────────────────────────────────────────
rep("""  if(cmd==='help')return say('help · apps · open <name> · theme <name> · themes · extras · storage · clear · backup · zip\\nAnything else is sent to the bridge if it is connected.');""",
    """  if(cmd==='help')return say('help · apps · open <name> · theme <name> · themes · extras · storage · clear · backup · zip · linux <command>\\nAnything else runs on the bridge if one is connected, otherwise in Linux (Unkernel) in this tab.');
  if(cmd==='linux')return uk48TermLinux(rest.join(' ')||'uname -a',say);""")
rep("""  say('Command not found, and the bridge is not connected. Type help.');""","""  if(typeof uk46Support==='function'&&uk46Support().ok)return uk48TermLinux(raw,say);
  say('Command not found, and the bridge is not connected. Type help.');""")
rep("""Type <b>help</b> for commands. Anything else is sent to the bridge if it is connected.""","""Type <b>help</b> for commands. Anything else runs on the bridge if it is connected, otherwise in Linux in this tab.""")
rep("""desc:'A real shell through the bridge, plus desktop commands'}""","""desc:'A real shell — through the bridge, or Linux in this tab — plus desktop commands'}""")
rep("""  {id:'files',   name:'Files',      icon:'📁', kind:'builtin', desc:'Your projects, Studio workspace and bridge folder'},""",
    """  {id:'files',   name:'Files',      icon:'📁', kind:'builtin', desc:'Your projects, Studio workspace and bridge folder'},
  {id:'linux',   name:'Linux',      icon:'🐧', kind:'builtin', feat:'unkernel', desc:'A real Linux in this tab: terminals, CLIs as models, the bridge'},
  {id:'linuxdesk',name:'Linux desktop',icon:'🖥', kind:'builtin', feat:'linuxdesk', desc:'The full unkernel.dev desktop, connected to GlassBox through the bridge'},""")
rep("  if(app.kind==='feature')return wosFeatureBody(app.tab,app.name);","  if(app.kind==='builtin'&&app.feat)return wosFeatureBody(app.feat,app.name);   /* pass 48: Linux on the desktop */\n  if(app.kind==='feature')return wosFeatureBody(app.tab,app.name);")
EXPORTS+=['uk48Parse','uk48Risky','uk48Prompt','uk48ShellRun','uk48TermLinux','uk48SiteUrl','uk48HostGlassbox','get UK48_GB(){return UK48_GB}']

# ── 5. the full unkernel.dev desktop, unmodified, connected through the bridge ────────────────────────────────────────
rep('    <button class="tab" data-view="unkernel">🖥 Unkernel</button>','    <button class="tab" data-view="unkernel">🖥 Unkernel</button>\n    <button class="tab" data-view="linuxdesk">🐧 Linux desktop</button>')
rep("""    <!-- ============ UNKERNEL (pass 46) ============ -->""","""    <!-- ============ LINUX DESKTOP (pass 48): unkernel.dev, unmodified ============ -->
    <section class="view" id="view-linuxdesk"><div class="wrap">
      <div class="card"><h2 style="margin-top:0">Linux desktop — the full unkernel.dev</h2>
        <p class="help">The whole <a href="https://unkernel.dev" target="_blank" rel="noopener">unkernel.dev</a> site as its authors ship it: a Linux desktop with a dock, terminals, settings, Debian or Alpine, and its own disk saved in your browser. Nothing in it is changed. GlassBox connects to it the way unkernel invites: when the bridge runs on this computer, the bridge becomes its network relay (<span class="mono">?wisp=</span>), dials the internet for it, and answers the name <span class="mono">glassbox</span> — so inside it, <span class="mono">http://glassbox</span> is this app: its models, tools, MCP server and files, the same as in the Unkernel tab.</p>
        <div id="uk48-stat" class="help" style="margin:8px 0"></div>
        <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center">
          <button class="btn" id="uk48-start" type="button">Open the desktop here</button>
          <a class="btn ghost" id="uk48-open" href="https://unkernel.dev/" target="_blank" rel="noopener">Open in its own window (faster: several CPUs)</a>
          <label class="chip"><input type="checkbox" id="uk48-connect" style="margin:0"> connect it to GlassBox through the bridge</label>
          <label class="chip"><input type="checkbox" id="uk48-lan" style="margin:0"> let it reach this computer and my network</label></div>
        <p class="help" style="margin-top:8px">Here it runs on one CPU, because a page inside another page cannot be cross-origin isolated; its own window uses several. If the browser asks whether unkernel.dev may reach devices on your network, allow it — that is the bridge on this computer.</p></div>
      <div class="card" id="uk48-host" style="padding:0;overflow:hidden;display:none"></div>
    </div></section>

    <!-- ============ UNKERNEL (pass 46) ============ -->""")
rep("'launch','webos','unkernel','connect']},","'launch','webos','unkernel','linuxdesk','connect']},")
rep('const ICONS36={"unkernel":','const ICONS36={"linuxdesk":"<svg class=\\"ic36\\" viewBox=\\"0 0 24 24\\" fill=\\"none\\" stroke=\\"currentColor\\" stroke-width=\\"2\\" stroke-linecap=\\"round\\" stroke-linejoin=\\"round\\" aria-hidden=\\"true\\"><rect width=\\"20\\" height=\\"14\\" x=\\"2\\" y=\\"3\\" rx=\\"2\\"/><path d=\\"M7 7h3v3H7zM14 7h3M14 10h3\\"/><path d=\\"M8 21h8\\"/><path d=\\"M12 17v4\\"/></svg>","unkernel":')
rep("  if(view==='unkernel')panelGuard(view,()=>{initUk46();initUk47();uk46Render();});",
    "  if(view==='unkernel')panelGuard(view,()=>{initUk46();initUk47();uk46Render();});\n  if(view==='linuxdesk')panelGuard(view,()=>{initUk48();uk48Render();});")
rep("    if(kind==='local')bridgeKeysImport().catch(()=>{});","    if(kind==='local')bridgeKeysImport().catch(()=>{});\n    if(kind==='local')setTimeout(()=>{try{uk48HostGlassbox();uk48Render();}catch(_){}},0);")
rep('''  "frame-src 'self' blob: data: https://app.spline.design https://my.spline.design https://www.openstreetmap.org";''',
    '''  "frame-src 'self' blob: data: https://app.spline.design https://my.spline.design https://www.openstreetmap.org https://unkernel.dev";''')


# ── 8. the health check-up in the ⋯ menu; 9. dismiss one suggestion at a time ──────────────────────────────────────────
module('ui48.js')
rep("""    <div class="keypill" id="projpill" title="Current project — click to manage" style="cursor:pointer">🗂 Default</div>""",
    """    <div class="keypill" id="projpill" title="Current project — click to manage" style="cursor:pointer">🗂 Default</div>
    <button class="icon-btn" id="gauntBtn" title="System health check-up" aria-label="Run the gauntlet — a system health check-up"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 12h-4l-3 8L9 4l-3 8H2"/></svg></button>""")
rep("const SEC36={autoBtn:'Automate a task',projpill:'',fsBtn:","const SEC36={autoBtn:'Automate a task',projpill:'',gauntBtn:'Run the gauntlet',fsBtn:")
rep("""  const push=(surface,sev,text,action,run)=>{
    if(!suggestOn(surface))return;""","""  const push=(surface,sev,text,action,run)=>{
    if(!suggestOn(surface)||sug48Hidden(surface,text,action))return;   /* pass 48: dismissed one at a time */""")
rep("""      `<button class="ab-chip ${esc(s.sev)}" data-sug="${i}">${esc(s.text)}
        <b>${esc(s.action)}</b></button>`).join('')}""","""      `<span class="ab-item"><button class="ab-chip ${esc(s.sev)}" data-sug="${i}">${esc(s.text)}
        <b>${esc(s.action)}</b></button><button class="ab-x" data-sugx="${i}" title="Dismiss this one" aria-label="Dismiss: ${esc(s.text)}">✕</button></span>`).join('')}""")
rep("""  const more=$('#ab-more');if(more)more.onclick=()=>{AGENTBAR_ALL=!AGENTBAR_ALL;renderAgentBar();};""","""  const more=$('#ab-more');if(more)more.onclick=()=>{AGENTBAR_ALL=!AGENTBAR_ALL;renderAgentBar();};
  bar.querySelectorAll('[data-sugx]').forEach(b=>b.onclick=e=>{e.stopPropagation();const s=sug[+b.dataset.sugx];if(!s)return;
    sug48Hide(s);AGENTBAR_LAST='';renderAgentBar();toast('Dismissed — the others stay on');});
  const un=$('#ab-unhide');if(un)un.onclick=()=>{SUGGEST.dismissed={};saveSuggest();AGENTBAR_LAST='';renderAgentBar();toast('Dismissed suggestions are back');};""")
rep("""    <button class="ab-off" id="ab-toggle" title=""","""    ${SUGGEST.dismissed&&Object.keys(SUGGEST.dismissed).length?`<button class="ab-more" id="ab-unhide" title="Show the suggestions you dismissed">↺ ${Object.keys(SUGGEST.dismissed).length} dismissed</button>`:''}
    <button class="ab-off" id="ab-toggle" title=""")
rep("  const fingerprint=JSON.stringify([st.busy,st.label,SUGGEST.on,AGENTBAR_ALL,","  const fingerprint=JSON.stringify([st.busy,st.label,SUGGEST.on,AGENTBAR_ALL,Object.keys(SUGGEST.dismissed||{}).length,")
rep('@media (pointer:coarse){:root[data-fx="aurora"] body{animation:none}}\n</style>',
    '@media (pointer:coarse){:root[data-fx="aurora"] body{animation:none}}\n'
    '/* pass 48: one suggestion dismissed at a time; a toast clicked away */\n'
    '.ab-item{display:inline-flex;align-items:stretch;gap:0;min-width:0}\n'
    '.ab-item .ab-chip{border-top-right-radius:0;border-bottom-right-radius:0}\n'
    '.ab-x{border:1px solid var(--edge);border-left:0;background:var(--panel);color:var(--ink3);border-radius:0 999px 999px 0;padding:0 9px;cursor:pointer;font-size:12px;min-width:30px}\n'
    '.ab-x:hover{color:var(--ink)}\n'
    '#toast.show{pointer-events:auto;cursor:pointer}\n</style>')
EXPORTS+=['sug48Key','sug48Hidden','sug48Hide']


# the attached-terminal path (pass 46) had the same race: each output batch its own fetch, free to overtake the one before
rep("""  const out=(sid,b,end)=>fetch(base+'/uk/host/out',{method:'POST',headers:H,body:JSON.stringify({sid,b64:b?uk46B64(b):'',end:!!end}),signal:deadline(DL_LOCAL)}).catch(()=>{});""",
    """  const OQ=new Map();   /* pass 48: one terminal's output is posted in order */
  const out=(sid,b,end)=>{const prev=OQ.get(sid)||Promise.resolve();const next=prev.then(()=>fetch(base+'/uk/host/out',{method:'POST',headers:H,body:JSON.stringify({sid,b64:b?uk46B64(b):'',end:!!end}),signal:deadline(DL_LOCAL)})).catch(()=>{});
    if(end)OQ.delete(sid);else OQ.set(sid,next);return next;};""")

# WebOS: never more icon columns than fit the width (two new Linux icons pushed one off a 375-wide screen); rows grow instead
rep("""    WOS_GRID39={rows:h>0?Math.max(3,Math.min(7,Math.floor((h-sz-16)/92)+1)):7,w:innerWidth<500?Math.max(sz+4,88):104};}""",
    """    const gw=innerWidth<500?Math.max(sz+4,88):104,dw=desk&&desk.clientWidth?desk.clientWidth:(root.clientWidth||innerWidth);
    const cols=Math.max(1,Math.floor((dw-18)/gw)),rows=h>0?Math.max(3,Math.min(7,Math.floor((h-sz-16)/92)+1)):7;
    WOS_GRID39={rows:Math.max(rows,Math.ceil(apps.length/cols)),w:gw};}""")
rep(".wos-icons{position:absolute;inset:0;z-index:3}",".wos-icons{position:absolute;inset:0;z-index:3;overflow-x:hidden;overflow-y:auto}")
for part in ['apply48b.py']:
    if os.path.exists(W+part): exec(open(W+part).read())
rep('shellMode36,tabPosFor36,tabFace36,',','.join(EXPORTS)+',shellMode36,tabPosFor36,tabFace36,')
if os.path.exists(W+'p48x/cases.js'): rep("  add({id:'fixture-chat-sweep',",rd('cases.js')+"\n  add({id:'fixture-chat-sweep',")
if os.path.exists(W+'p48x/sab.js'): rep("  {id:'sandbox-noop',",rd('sab.js')+"\n  {id:'sandbox-noop',")
out=os.environ.get('OUT','GlassBox.html')
open(W+out,'w').write(s)
print('wrote',out,len(s))
