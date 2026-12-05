# Pass 57 — GlassBox56.html (passes 55–56 as shipped) → GlassBox.html (or $OUT)
# Updates that land (own-address check, escalation, "Update to latest"); the self-test's two false alarms; the fixer checks a
# clean copy first and its Agent knows its turn budget; tab drag carries the tab and drops it where released; resizable,
# collapsible, full-screen preview panes in Generative UI and Studio.
import sys,os
W=os.path.dirname(os.path.abspath(__file__))+'/'
OUT=os.environ.get('OUT',W+'GlassBox.html')
s=open(W+os.environ.get('IN','GlassBox56.html')).read()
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
rd=lambda f:open(W+'p57x/'+f).read()
MOD_ANCHOR="/* ═══════════════════ ASSISTANT — the front door"
def module(f): rep(MOD_ANCHOR,rd(f)+"\n"+MOD_ANCHOR)
EXPORTS=[]
i=s.index('</style>');s=s[:i]+rd('p57.css')+s[i:]

# ── 1 · updates ──
module('upd57.js')
rep("""    let served='';
    try{
      const r=await fetch('./index.html',{cache:'no-store',signal:deadline(DL_API)});
      const t=await r.text();
      const m=/const APP_BUILD='([^']+)'/.exec(t);
      served=m?m[1]:'';
    }catch(_){}
    if(served&&served!==APP_BUILD){PWA.update='html';pwaAnnounceUpdate();return{ok:true,found:true,served};}""",
"""    /* pass 57: ask for THIS page's own address (comparing with ./index.html could never agree where the page is another
       file), and stop asking for a build that already failed to land twice (upd57Apply explains instead) */
    const served=await upd57Served();PWA.served=served;
    if(served&&served!==APP_BUILD&&!upd57Stuck(served)){PWA.update='html';pwaAnnounceUpdate();return{ok:true,found:true,served};}""")
rep("""    <button class="btn small" id="pwa-doupdate">Update now</button>""","""    <button class="btn small" id="pwa-doupdate">Update to latest</button>""")
rep("""  $('#pwa-doupdate').onclick=()=>pwaApplyUpdate();""","""  $('#pwa-doupdate').onclick=()=>upd57Apply();   /* pass 57: one click to the newest build, escalating if a reload does not land */""")
rep("  bootSafe(cs55Boot);","  bootSafe(cs55Boot);\n  bootSafe(upd57Boot);\n  bootSafe(pane57Boot);")
EXPORTS+=['upd57Plan','upd57SelfUrl']

# ── 2 · the self-test's false alarms ──
rep("  if(SPILL54.hold){SPILL54.mem[k]=s;return plain();}                       // during the self-test: plain, and put back afterwards",
    "  /* during the self-test: memory holds the whole list and localStorage the same small head as always (writing the whole\n"
    "     list here made the self-test fail its own storage check); nothing goes to IndexedDB, and all of it is put back after */\n"
    "  if(SPILL54.hold){SPILL54.mem[k]=s;if(!Array.isArray(v)||s.length<=SPILL54.cap)return plain();\n"
    "    try{localStorage.setItem('gb.'+k,JSON.stringify(spill54Head(v,SPILL54.cap)));return true;}catch(e){console.warn('[spill54] head during the self-test',e);return false;}}")
i=s.index("id:'group-chip-is-really-clickable'")
a="? document.elementFromPoint(Math.round(r.left+r.width/2),Math.round(r.top+r.height/2))"
j=s.index(a,i);assert j-i<4000
s=s[:j]+"? document.elementsFromPoint(Math.round(r.left+r.width/2),Math.round(r.top+r.height/2))"+s[j+len(a):]
a="const tappable=pe!=='none'&&(onScreen?(!!hit&&(hit===chip||chip.contains(hit))):true);"
j=s.index(a,i);assert j-i<4000
s=s[:j]+"/* pass 57: every element under the point, not just the top one — a banner or dialog over the sidebar is not the chip\n         ignoring taps (an element with pointer-events:none is never in this list, so the real regression still fails) */\n      const tappable=pe!=='none'&&(onScreen?(hit||[]).some(e=>e===chip||chip.contains(e)):true);"+s[j+len(a):]
EXPORTS+=['spill54Set']

# ── 3 · the fixer ──
module('gfx57.js')
rep("  const ids=gfx54Targets(diag);if(!ids.length)throw new Error('nothing to fix — run the health check first');",
    "  let ids=gfx54Targets(diag);if(!ids.length)throw new Error('nothing to fix — run the health check first');")
rep("    const self=await gfx54Source();const errs=selfValidate(self.src);if(errs.length)throw new Error('the source could not be read whole ('+errs[0]+') — open GlassBox from its usual address and try again');\n",
    "    const self=await gfx54Source();const errs=selfValidate(self.src);if(errs.length)throw new Error('the source could not be read whole ('+errs[0]+') — open GlassBox from its usual address and try again');\n"
    "    /* pass 57: does a clean copy of this build fail these cases at all? If not, no edit can fix them. */\n"
    "    say('Checking the failing cases on an untouched copy first (no model calls)…');\n"
    "    {const key=self.src.length+':'+self.src.slice(-2000).length;if(!GFX54_BASE||GFX54_BASE.key!==key)GFX54_BASE={key,r:await coreEval42(self.src,90000,{sab:gfx54SabIds(ids)})};}\n"
    "    const env57=gfx57Env(GFX54_BASE.r,ids);\n"
    "    if(!env57.real.length)return{verdict:{ok:false,state:'environment',env:env57.only,why:'These pass on an untouched copy of this build ('+env57.only.join(', ')+'), so the cause is this browser’s state at the time — its saved data, something covering the page, or the self-test’s own leftovers — not GlassBox’s code. There is nothing to edit.'},patches:[],cost:0,calls:0,ids,via:self.via,ms:Date.now()-run.t0,model};\n"
    "    if(env57.only.length){say('Only in this browser, so left alone: '+env57.only.join(', '));ids=env57.real;}\n")
rep("    if(GFX54.method==='ultra'&&!(j.verdict&&j.verdict.ok)&&!run.ctl.signal.aborted&&run.spent<run.cap){",
    "    /* pass 57: an Agent run that ends with no edit (and did not conclude the code is fine) hands the rest of the budget to guided candidates */\n"
    "    if(GFX54.method==='agent'&&!(j.patches&&j.patches.length)&&j.verdict.state!=='no-bug'&&!run.ctl.signal.aborted&&run.spent<run.cap){\n"
    "      say('The agent made no edit — asking for guided candidates with the budget that is left…');j=await gfx54Guided(self.src,diag,ids,model,run,say);}\n"
    "    if(GFX54.method==='ultra'&&!(j.verdict&&j.verdict.ok)&&!run.ctl.signal.aborted&&run.spent<run.cap){")
rep("'CHECK                   — the copy starts in a sandbox and runs its self-test (at most 3 times)\\nDONE                    — you are finished; the harness judges\\n\\n'+GFX54_RULES;",
    "'CHECK                   — the copy starts in a sandbox and runs its self-test (at most 3 times)\\nDONE                    — you are finished; the harness judges\\n'+\n"
    "    'DONE NO-BUG: <why>      — the code is correct and the failure comes from somewhere else; say why in one line\\n'+\n"
    "    'Each observation ends with how many turns you have left. Do not spend them all reading: patch as soon as you know the fix.\\n\\n'+GFX54_RULES;")
rep("  let cur=src,applied=[];const lines=()=>cur.split('\\n');const obs=[];let checks=0;",
    "  let cur=src,applied=[];const lines=()=>cur.split('\\n');const obs=[];let checks=0,doneWhy='';const N=Math.max(2,Math.min(30,+GFX54.rounds||12));")
rep("  for(let r=0;r<Math.max(2,Math.min(30,+GFX54.rounds||8));r++){","  for(let r=0;r<N;r++){")
rep("    else if(act.act==='done'){break;}","    else if(act.act==='done'){const m=/NO-BUG:?\\s*([\\s\\S]*)/i.exec(reply);if(m)doneWhy=m[1].trim().slice(0,400)||'no reason given';break;}")
rep("    obs.push({role:'assistant',content:reply.slice(0,6000)},{role:'user',content:String(out).slice(0,12000)});",
    "    const left=N-r-1;\n"
    "    obs.push({role:'assistant',content:reply.slice(0,6000)},{role:'user',content:String(out).slice(0,12000)+'\\n\\n['+left+' turn'+(left===1?'':'s')+' left'+(left<=2&&!applied.length?' — PATCH now if you know the fix, or reply DONE NO-BUG: <why> if the code is correct':'')+']'});")
rep("  if(!applied.length)return{verdict:{ok:false,state:'none',why:'the agent made no edits'},patches:[]};",
    "  if(!applied.length)return{verdict:{ok:false,state:doneWhy?'no-bug':'none',why:doneWhy?'The agent found nothing wrong in the code: '+doneWhy:'the agent made no edits in '+N+' turns'},patches:[]};")
rep(">${v.ok?'✓ Fixed in the copy':v.state==='unproven'?'? Could not be proven in the sandbox':'✗ Not fixed'}</b>",
    ">${v.ok?'✓ Fixed in the copy':v.state==='unproven'?'? Could not be proven in the sandbox':v.state==='environment'||v.state==='no-bug'?'✓ Nothing to fix in GlassBox’s code':'✗ Not fixed'}</b>")
rep("<b style=\"color:${v.ok?'var(--good)':v.state==='unproven'?'var(--warn)':'var(--bad)'}\">",
    "<b style=\"color:${v.ok?'var(--good)':v.state==='unproven'||v.state==='environment'||v.state==='no-bug'?'var(--warn)':'var(--bad)'}\">")
rep("      ${(j.patches||[]).length?'<button class=\"btn small ghost\" type=\"button\" id=\"gfx54-copyp\">Copy the edits</button>':''}</div>",
    "      ${(j.patches||[]).length?'<button class=\"btn small ghost\" type=\"button\" id=\"gfx54-copyp\">Copy the edits</button>':''}\n"
    "      ${v.state==='environment'||v.state==='no-bug'?'<button class=\"btn small\" type=\"button\" id=\"gfx57-recheck\">Run these cases again here</button>':''}</div>")
rep("  const cp=$('#gfx54-copyp');if(cp)cp.onclick=",
    "  {const rc=$('#gfx57-recheck');if(rc)rc.onclick=()=>gfx57Recheck(j.ids||[]);}\n  const cp=$('#gfx54-copyp');if(cp)cp.onclick=")
rep("candidates:2,rounds:8,cap:1,","candidates:2,rounds:12,cap:1,")   # pass 57: the Agent read for 8 turns and never patched
EXPORTS+=['gfx57Env']

# ── 4 · tab drag ──
between("function initTabDrag(){","function setTabMode(m){","/* pass 57: initTabDrag lives with tabDropTarget (drag57) */\n")
between("function tabDropTarget(nav,held,x){","/* ── Dragging a whole SECTION",rd('drag57.js')+"\n")
rep("function groupDropTarget(nav,held,x){","function groupDropTarget(nav,held,x,y){")
rep("    const r=c.getBoundingClientRect();if(!r.width)return;\n    const d=x<r.left?r.left-x:x>r.right?x-r.right:0;",
    "    const r=c.getBoundingClientRect();if(!r.width)return;\n    const d=drag57Dist(r,x,y);   /* pass 57: 2-D, so a section dragged down the sidebar lands where it is let go */")
rep("groupDropTarget(nav,held,e.clientX)","groupDropTarget(nav,held,e.clientX,e.clientY)",2)
EXPORTS+=['drag57Slot','drag57Vertical','drag57Dist']

# ── 5 · resizable panes ──
module('pane57.js')
rep("  $('#gu-expand').onclick=()=>{openModal('<div id=\"gu-big\" class=\"gu-big\"></div>');const w=ouiMount($('#gu-big'),genuiWidgetOpts());w.set(GENUI.text,true);};",
    "  $('#gu-expand').onclick=()=>{openModal('<div id=\"gu-big\" class=\"gu-big\"></div>');const w=ouiMount($('#gu-big'),genuiWidgetOpts());w.set(GENUI.text,true);};\n  try{pane57Boot();}catch(e){console.warn('[pane57]',e);}")
EXPORTS+=['pane57Clamp','pane57Width','pane57Height']


# ── 6 · the boot landing never overrides a navigation that already happened ──
rep("function go(view){\n","/* pass 57: navigations so far (var: hoisted, so early boot calls are counted too) */\nvar GO57=0;\nfunction go(view){\n  GO57++;\n")
rep("  if(UI.startHome!==false&&ONB.done&&!/^#\\w/.test(location.hash||''))setTimeout(()=>{try{if(!tabHidden('home'))go('home');}catch(_){}},0);",
    "  /* pass 57: only if nothing navigated in between — a tab clicked as the app appeared was being yanked back to Home */\n"
    "  const n0=GO57;if(UI.startHome!==false&&ONB.done&&!/^#\\w/.test(location.hash||''))setTimeout(()=>{try{if(GO57===n0&&!tabHidden('home'))go('home');}catch(_){}},0);")
rep('shellMode36,tabPosFor36,tabFace36,',','.join(EXPORTS)+',shellMode36,tabPosFor36,tabFace36,')
rep("  add({id:'fixture-chat-sweep',",rd('cases.js')+"\n  add({id:'fixture-chat-sweep',")
rep("  {id:'sandbox-noop',",rd('sab.js')+"\n  {id:'sandbox-noop',")
open(OUT,'w').write(s)
print('wrote',OUT,len(s))
