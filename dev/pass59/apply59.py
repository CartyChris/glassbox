# Pass 59 — GlassBox58.html (pass 58 as shipped) → GlassBox.html (or $OUT)
# Conversation memory (automatic condensing with a background helper model), Auto · smart routing, and Flows that run
# branches side by side, retry, use a backup model and carry on from where they stopped.
import sys,os
W=os.path.dirname(os.path.abspath(__file__))+'/'
OUT=os.environ.get('OUT',W+'GlassBox.html')
s=open(W+os.environ.get('IN','GlassBox58.html')).read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit('ANCHOR x%d (want %d): %r'%(n,count,old[:200]))
    s=s.replace(old,new)
rd=lambda f:open(W+'p59x/'+f).read()
MOD_ANCHOR="/* ═══════════════════ ASSISTANT — the front door"
def module(f): rep(MOD_ANCHOR,rd(f)+"\n"+MOD_ANCHOR)
EXPORTS=[]
module('cx59.js');module('sr59.js');module('flow59.js')
EXPORTS+=['cx59Plan','cx59Align','cx59Chain','cx59Rules','cx59Anchors','cx59Check','cx59Digest','cx59Compose','cx59Extract','cx59Join','cx59Recall','cx59Fit','cx59Helper','cx59Split','CX59','CX59_MEM','cx59Says',
  'SR59_ID','sr59Hard','sr59Score','sr59Order','sr59Bad','sr59Why','flow59Opts','flow59Next','flow59Ready','flow59Node','flow59Walk','flow59Copy']

# ── the model-call door ──
rep("async function streamChat0(a,onUpdate,signal,label){\n  const m=a&&a.model;\n",
"""async function streamChat0(a,onUpdate,signal,label){
  /* pass 59: Auto · smart picks a real model first; then a conversation too long for it goes as notes + the newest turns */
  if(a&&a.model===SR59_ID)return sr59Run(a,onUpdate,signal,label);
  if(a&&!a._cx59help)cx59Yield(a.model);
  if(!a||a._lr48||a._cx59help||a._hub53skip||!Array.isArray(a.messages)||!cx59On())return streamChat59(a,onUpdate,signal,label);
  let w=null;try{w=await cx59Door(a,signal);}catch(e){if(signal&&signal.aborted)throw e;console.warn('[cx59]',e);}
  const acc=await streamChat59(w?Object.assign({},a,{messages:w.messages}):a,onUpdate,signal,label);
  if(w&&acc){acc.cx59=w.info;if(w.info&&w.info.msgs)(acc.longRun=acc.longRun||[]).push(`compacted ${w.info.from} → ${w.info.to} tokens to fit ${w.info.win?w.info.win+' tokens':'the window'}: ${w.info.msgs} older message(s) sent as ${w.info.by==='extract'?'extracted':'helper'} notes`);}
  try{cx59After(a,acc);}catch(e){console.warn('[cx59]',e);}
  return acc;
}
async function streamChat59(a,onUpdate,signal,label){
  const m=a&&a.model;
""")
rep("function lr48Applies(m){return LR48.on&&!!m&&!/^unkernel\\//.test(m)&&m!=='auto/free';}",
    "function lr48Applies(m){return LR48.on&&!!m&&!/^unkernel\\//.test(m)&&m!=='auto/free'&&m!=='auto/smart';}")
# ── Auto · smart in every list ──
rep("  CATALOG=[KL45_ROW].concat(","  CATALOG=[KL45_ROW,SR59_ROW].concat(")
rep("  if(model===KL45_ID)return kl45Avail(","  if(model===SR59_ID)return !st?sr59Pool().length>0:!!S.apiKey;   /* pass 59 */\n  if(model===KL45_ID)return kl45Avail(")
rep("  if(id===KL45_ID)return{kind:'free',label:'FREE · AUTO',free:true,runnable:true};",
    "  if(id===KL45_ID)return{kind:'free',label:'FREE · AUTO',free:true,runnable:true};\n  if(id===SR59_ID)return{kind:'mid',label:'SMART · AUTO',free:false,runnable:modelRunnable(id)};")
rep("  t.textContent=auto?'Auto · free':id?","  t.textContent=auto?'Auto · free':id===SR59_ID?'Auto · smart':id?")
rep("?'Auto · free':short40(cfg.model)||'model')}</button>","?'Auto · free':cfg.model===SR59_ID?'Auto · smart':short40(cfg.model)||'model')}</button>")
rep("&&!cfg.web&&cfg.model!==KL45_ID&&modelRunnable(cfg.model)","&&!cfg.web&&cfg.model!==KL45_ID&&cfg.model!==SR59_ID&&modelRunnable(cfg.model)")
# ── the real window, where the catalogue knows it ──
rep("function contextUtilization(chars,model){","function contextUtilization(chars,model,real){")
rep("  const win=(known.find(([rx])=>rx.test(id))||[null,128000])[1];","  const win=real||(known.find(([rx])=>rx.test(id))||[null,128000])[1];   /* pass 59: the model's own window when it is known */")
rep("const u=contextUtilization(msgChars(hist)+sys,cfg.model),tt=chatTotals40(c);","const u=contextUtilization(msgChars(hist)+sys,cfg.model,cx59Window(cfg.model).win),tt=chatTotals40(c);")
# ── the chat: older turns go as notes instead of being dropped ──
rep("""        .map(m=>({role:m.role,content:m.content})).slice(-cfg.history))};
  if(cfg.temp!=null""","""        .map(m=>({role:m.role,content:m.content})).slice(cx59On()?-400:-cfg.history))};   /* pass 59: turns past "Turns kept" go as notes */
  opts._keep=cfg.history;
  if(cfg.temp!=null""")
L=s.index("  /* Compaction destroys the prompt cache, so it runs only when the conversation is genuinely over\n     the band, never \"at 80%\"")
R=s.index("  if(MEMT.notes&&MEMT.notes.length)opts.messages=memReinject(opts.messages,MEMT.notes);",L)
s=s[:L]+s[R:]
rep("    slot.meta=turn40Estimate(turn40Meta(acc,cfg.model),acc);slot.model=slot.meta.model;\n    spanEnd(span,acc);styleNote(acc);",
    "    slot.meta=turn40Estimate(turn40Meta(acc,cfg.model),acc);slot.model=slot.meta.model;\n    cx59Slot(slot,acc.cx59,acc.smart);\n    spanEnd(span,acc);styleNote(acc);")
rep("  for(let round=0;round<=rounds;round++){\n    const t0=performance.now();\n    const r=await ntComplete({model:cfg.model,messages:msgs,",
    "  const sg59=ASST_ABORT&&ASST_ABORT.signal;if(cx59On())cx59Yield(cfg.model);\n  for(let round=0;round<=rounds;round++){\n    const t0=performance.now();\n"
    "    let w59=null;if(cx59On())try{w59=await cx59Door({model:cfg.model,messages:msgs,maxTokens:cfg.maxTokens,_keep:round?0:cfg.history},sg59);if(w59&&!round)cx59Slot(slot,w59.info);}catch(e){if(sg59&&sg59.aborted)throw e;}\n"
    "    const r=await ntComplete({model:cfg.model,messages:w59?w59.messages:msgs,")
rep("    if(!calls.length){slot.content=content;break;}\n    if(false&&","    if(!calls.length){slot.content=content;try{if(cx59On())cx59After({model:cfg.model,messages:msgs,_keep:cfg.history},{content});}catch(_){}break;}\n    if(false&&")
# details under an answer
rep("    row('Steps',(m.tools||[]).length||'')}</table>`;","    row('Steps',(m.tools||[]).length||'')}${m.smart59?row('Picked because',esc(m.smart59)):''}${m.cx59?row('Memory',esc(cx59Says(m.cx59))):''}</table>`;")
# the chip and the settings
rep("""    <button type="button" class="t40-chip" data-t40s="rounds" title="Most tool rounds per answer">""",
    """    <button type="button" class="t40-chip${cx59On()?' on':''}" data-t40s="cx59" title="Long conversations: older messages are sent as notes, so nothing is dropped. Tap to choose which model writes them">${ic40('layers')}Memory ${cx59On()?(CX59_JOB.ctl?'writing…':'auto'):'off'}</button>
    <button type="button" class="t40-chip" data-t40s="rounds" title="Most tool rounds per answer">""")
rep("    if(k==='out51'){out51Open(b,'assistant',asstCfg().model);return;}","    if(k==='cx59'){cx59Open();return;}\n    if(k==='out51'){out51Open(b,'assistant',asstCfg().model);return;}")
rep("<details style=\"margin-top:10px\"${(MEMT.notes||[]).length?' open':''}><summary>Memory for long conversations — ${(MEMT.notes||[]).length} standing note(s)</summary>",
    "<details id=\"cx59-details\" style=\"margin-top:10px\"${(MEMT.notes||[]).length?' open':''}><summary>Memory for long conversations — ${(MEMT.notes||[]).length} standing note(s)</summary>")
L=s.index("      <p class=\"help\" style=\"margin-top:6px\">Standing notes are decisions and facts that must survive any amount of history.")
R=s.index("</p>",L)
s=s[:L]+"""      <p class="help" style="margin-top:6px">When a chat grows long, its older messages are sent as notes and the newest word for word, so nothing is dropped and the chat on screen never changes. The notes are written in the background after a reply, and your own instructions are copied into them exactly. Standing notes below are restated in full every time."""+s[R:]
rep("> compact automatically when over the band</label>","> condense older messages automatically</label>")
rep("        <span class=\"help\">${MEMT.compactions||0} compaction(s) so far</span></div>","        </div><div id=\"cx59-box\">${cx59HTML()}</div>")
rep("  const mau=$('#mem-auto');if(mau)mau.onchange=()=>{MEMT.autoCompact=mau.checked;saveMemT();};","  const mau=$('#mem-auto');if(mau)mau.onchange=()=>{MEMT.autoCompact=mau.checked;saveMemT();status40Render();};\n  cx59Wire();")

# ── Flows ──
rep("  {type:'n8n-nodes-base.httpRequest',label:'HTTP request'","  {type:'glassbox.condense',label:'Condense text',icon:'🗜',params:{words:200,keep:'',model:''}},\n  {type:'n8n-nodes-base.httpRequest',label:'HTTP request'")
rep("    case 'glassbox.skill':{const s=SKILLS.find(","""    case 'glassbox.condense':{const out=[];
      for(const it of items.slice(0,20)){const src=typeof it.json.text==='string'?it.json.text:typeof it.json.result==='string'?it.json.result:typeof it.json.body==='string'?it.json.body:JSON.stringify(it.json);
        const r=await flow59Condense(Object.assign({},p,{keep:T(p.keep,it.json)}),src,ctx);ctx.spent+=r.cost;out.push({json:Object.assign({},it.json,{text:r.text,condensed:r.by})});}
      return one(out);}
    case 'glassbox.skill':{const s=SKILLS.find(""")
# a side-by-side run must not let two nodes each think the last of the budget is theirs
rep("        if(ctx.spent+est>ctx.cap)throw new Error('stopped before \"'+n.name+'\": the '+money(ctx.cap)+' limit for one run would be passed');\n        const acc=await streamComplete({model,maxTokens:Math.min(+p.maxTokens||1200,8000),_view:'flows',signal:ctx.signal,",
    "        if(ctx.spent+(ctx.held||0)+est>ctx.cap)throw new Error('stopped before \"'+n.name+'\": the '+money(ctx.cap)+' limit for one run would be passed');\n        ctx.held=(ctx.held||0)+est;let acc;\n        try{acc=await streamComplete({model,maxTokens:Math.min(+p.maxTokens||1200,8000),_view:'flows',signal:ctx.signal,")
rep("[{role:'user',content:prompt}])},null,ctx.signal,'flow: '+fl.name+' · '+n.name);\n        ctx.spent+=acc.cost||0;","[{role:'user',content:prompt}])},null,ctx.signal,'flow: '+fl.name+' · '+n.name);}finally{ctx.held-=est;}\n        ctx.spent+=acc.cost||0;")
L=s.index("  try{\n    for(const name of order){\n      if(ctl.signal.aborted)throw new Error('stopped');\n      const n=fl.nodes.find(x=>x.name===name);if(!n||n.disabled)")
R=s.index("    res.status='done';\n  }catch(e){res.status='failed';res.error=String(e&&e.message||e);}",L)
s=s[:L]+"""  /* pass 59: carry on from where the last run stopped — nodes that finished keep what they produced */
  const kept=opts.resume&&FLOW59_KEEP.get(fl.id);if(kept){res.resumed=true;const bad=new Set(kept.bad);
    for(const name of order){if(bad.has(name)||incoming(name).some(e=>bad.has(e.from)))bad.add(name);else if(kept.out[name]){ctx.out[name]=kept.out[name];res.nodes[name]=Object.assign({},kept.nodes[name],{kept:true});}}}
  try{
    await flow59Walk(fl,order,async name=>{
      if(ctl.signal.aborted)throw new Error('stopped');
      if(ctx.out[name]&&res.nodes[name]&&res.nodes[name].kept)return;
      const n=fl.nodes.find(x=>x.name===name);if(!n||n.disabled){ctx.out[name]=[incoming(name).flatMap(e=>(ctx.out[e.from]||[])[e.out]||[])];return;}
      const inc=incoming(name);
      let items=inc.flatMap(e=>(ctx.out[e.from]||[])[e.out]||[]);
      if(!inc.length){if(!start.includes(name)){ctx.out[name]=[[]];return;}items=[{json:ctx.input}];}
      else if(opts.from===name&&!items.length)items=[{json:ctx.input}];
      else if(!items.length){ctx.out[name]=[[]];res.nodes[name]={ok:true,skipped:true};return;}
      const t0=performance.now();res.nodes[name]={running:true};flow53Paint();
      try{const r=await flow59Node(fl,n,items,ctx,flow53Exec),outs=r.v;ctx.out[name]=outs;
        res.nodes[name]={ok:true,ms:Math.round(performance.now()-t0),n:(outs[0]||[]).length,preview:JSON.stringify(((outs[0]||[])[0]||{}).json||{}).slice(0,300)};
        if(r.tries>1)res.nodes[name].tries=r.tries;if(r.backup)res.nodes[name].backup=r.backup;if(r.soft)res.nodes[name].soft=r.soft;
        if(fl.monitor!==false)hub53Step('flows',fl.name,/^glassbox\\.(model|agent|s1)$/.test(n.type)?'call':n.type==='glassbox.tool'?'tool':'note',{what:n.name+(r.backup?' (backup model)':''),ok:!r.soft,ms:res.nodes[name].ms,tool:n.type==='glassbox.tool'?n.parameters.tool:undefined});}
      catch(e){res.nodes[name]={ok:false,err:String(e&&e.message||e).slice(0,300)};if(fl.monitor!==false)hub53Step('flows',fl.name,'error',{what:n.name+': '+res.nodes[name].err,ok:false});throw e;}
      flow53Paint();
    },ctl.signal);
"""+s[R:]
rep("  finally{res.spent=ctx.spent;res.t1=Date.now();FLOW53_RUNNING.delete(fl.id);","  finally{res.spent=ctx.spent;res.t1=Date.now();FLOW53_RUNNING.delete(fl.id);\n    FLOW59_KEEP.set(fl.id,{out:ctx.out,nodes:res.nodes,bad:order.filter(n=>!res.nodes[n]?!ctx.out[n]:res.nodes[n].ok===false||res.nodes[n].running)});Object.values(res.nodes).forEach(x=>{if(x.running){delete x.running;x.err='stopped';x.ok=false;}});\n    setTimeout(()=>{if(currentView()==='flows'&&flow53Cur()===fl){const b=$('#f53-run'),r=$('#f53-resume');if(b)b.textContent='▶ Run';if(r)r.hidden=res.status!=='failed';}},0);\n    ")
rep("  const triggers=fl.nodes.filter(n=>fn53Info(n.type).trigger).map(n=>n.name);\n  const start=opts.from?","  const triggers=fl.nodes.filter(n=>fn53Info(n.type).trigger).map(n=>n.name);\n  {const b=currentView()==='flows'&&flow53Cur()===fl&&$('#f53-run');if(b)b.textContent='■ Stop';}\n  const start=opts.from?")
# the editor: Resume, and how a node handles failure
rep("${FLOW53_RUNNING.has(fl.id)?'■ Stop':'▶ Run'}</button>","${FLOW53_RUNNING.has(fl.id)?'■ Stop':'▶ Run'}</button><button class=\"btn ghost small\" id=\"f53-resume\" type=\"button\" title=\"Run again from the step that failed; finished steps keep their results\"${fl.lastRun&&fl.lastRun.status==='failed'&&FLOW59_KEEP.has(fl.id)?'':' hidden'}>↻ Resume</button>")
rep("  $('#f53-on').onchange=e=>{fl.on=e.target.checked;","  $('#f53-resume').onclick=()=>{$('#f53-resume').hidden=true;flow53Run(fl,{resume:true});};\n  $('#f53-on').onchange=e=>{fl.on=e.target.checked;")
rep("    ${st&&(st.preview||st.err)?`<pre class=\"mini\"","""    ${i.trigger?'':`<details style="margin-top:6px"${n.retryOnFail||n.onError||n.backupModel?' open':''}><summary class="mini">If it fails</summary><div class="row mini" style="gap:8px;flex-wrap:wrap;align-items:center;margin-top:4px">
      <label>try <select id="f59-tries" class="mini">${[1,2,3,5].map(k=>`<option value="${k}"${(n.retryOnFail?+n.maxTries||3:1)===k?' selected':''}>${k===1?'once':k+' times'}</option>`).join('')}</select></label>
      ${/^glassbox\\.(model|agent|s1|condense)$/.test(n.type)?`<label>then this model <input id="f59-backup" class="mono" list="as-model-dl" value="${esc(n.backupModel||'')}" placeholder="none" style="width:170px"></label>`:''}
      <label class="row" style="gap:4px"><input type="checkbox" id="f59-soft"${n.onError==='continueRegularOutput'?' checked':''}> carry on anyway</label></div></details>`}
    ${st&&(st.tries>1||st.backup||st.soft)?`<div class="mini muted" style="margin-top:4px">${[st.tries>1?'took '+st.tries+' tries':'',st.backup?'answered by the backup model '+st.backup:'',st.soft?'failed but carried on: '+st.soft:''].filter(Boolean).map(esc).join(' · ')}</div>`:''}
    ${st&&(st.preview||st.err)?`<pre class="mini\"""")
rep("  $('#f53-ndis').onchange=e=>{n.disabled=e.target.checked;","  {const tr=$('#f59-tries'),bk=$('#f59-backup'),so=$('#f59-soft');\n    if(tr)tr.onchange=()=>{const k=+tr.value;if(k>1){n.retryOnFail=true;n.maxTries=k;}else{delete n.retryOnFail;delete n.maxTries;}saveFlow53();};\n    if(bk)bk.onchange=()=>{const v=bk.value.trim();if(v&&!uk46Known().includes(v)){toast('No model called '+v,2600);bk.value=n.backupModel||'';return;}if(v)n.backupModel=v;else delete n.backupModel;saveFlow53();};\n    if(so)so.onchange=()=>{if(so.checked)n.onError='continueRegularOutput';else delete n.onError;saveFlow53();};}\n  $('#f53-ndis').onchange=e=>{n.disabled=e.target.checked;")
rep("    if(n.disabled)o.disabled=true;return o;","    if(n.disabled)o.disabled=true;flow59Copy(n,o);return o;")
rep("    if(n.disabled)node.disabled=true;fl.nodes.push(node);","    if(n.disabled)node.disabled=true;flow59Copy(n,node);fl.nodes.push(node);")
rep("  const models=nodes.filter(n=>/^glassbox\\.(model|agent|s1)$/.test(n.type)).length;if(models>8)","  nodes.forEach(n=>{if(n.type==='n8n-nodes-base.httpRequest'&&!n.retryOnFail&&n.onError!=='continueRegularOutput'&&nodes.some(t=>t.type==='n8n-nodes-base.scheduleTrigger'))add('low','\"'+n.name+'\" reaches the network on a schedule with no second try set');});\n  const models=nodes.filter(n=>/^glassbox\\.(model|agent|s1)$/.test(n.type)).length;if(models>8)")

# ═══ half two: phones, hold menu, drag to Favorites, attachments ═══
module('ui59.js')
EXPORTS+=['col59Bad','edge59','att59Kind','att59Sheet','att59Content','ATT59','HOLD59','menu59']
i47=s.index('<style id="ds47">');i47=s.index('</style>',i47)+8;s=s[:i47]+'\n<style id="ds59">\n'+rd('p59.css')+'</style>'+s[i47:]
rep("  const _pv=document.getElementById('view-'+view);\n","  if(innerWidth<=1024)col59Soon(320);\n  const _pv=document.getElementById('view-'+view);\n")
# ⋯ and the two-way layout switch
rep("        if(el===b||el.classList.contains('brand'))return;\n","        if(el===b||el.id==='back59'||el.classList.contains('brand'))return;\n")
rep("  if(UI.tabPos==='top'){const a=document.querySelector('#tabs .tab.active');if(a&&a.scrollIntoView)try{a.scrollIntoView({block:'nearest',inline:'nearest'});}catch(_){}}\n}",
    "  if(UI.tabPos==='top'||(narrow&&classic)){const a=document.querySelector('#tabs .tab.active');if(a&&a.scrollIntoView)try{a.scrollIntoView({block:'nearest',inline:'nearest'});}catch(_){}}\n  if(document.getElementById('layout59'))layout59Sync();\n}")
# dragging: hold arms it, moving starts it (holding still opens the menu); the list scrolls so Favorites can be reached
rep("  const scroller=()=>{for(let a=nav;","  const scroller=scroller59;\n  document.addEventListener('hold59',()=>{if(S&&!S.armed){clearTimeout(S.timer);S=null;}});\n  nav.addEventListener('touchmove',e=>{if(S&&(S.ready||S.armed)&&e.cancelable)e.preventDefault();},{passive:false});\n  const scroller58=()=>{for(let a=nav;")
L=s.index("  const scroller58=()=>{for(let a=nav;");R=s.index("\n",L)
s=s[:L]+s[R+1:]
rep("nav.classList.toggle('fav58-over',fz>=0);if(fz>=0)return;}","nav.classList.toggle('fav58-over',fz>=0);\n      if(fz>=0){if(edge59Scroll(S.sc,x,y))S.raf=requestAnimationFrame(frame);return;}}")
L=s.index("    let more=false;\n    if(S.sc){const r=S.sc.getBoundingClientRect(),z=44;");R=s.index("    if(more)S.raf=requestAnimationFrame(frame);",L)
s=s[:L]+"    const more=edge59Scroll(S.sc,x,y);\n"+s[R:]
rep("    if(!S.mouse)S.timer=setTimeout(()=>{if(S&&!S.armed)arm();},TAB_DRAG_HOLD);\n  });","    if(!S.mouse)S.timer=setTimeout(()=>{if(S&&!S.armed){S.ready=true;try{navigator.vibrate&&navigator.vibrate(6);}catch(_){}}},TAB_DRAG_HOLD);\n  });")
rep("      else{if(d>8){clearTimeout(S.timer);S=null;}return;}}   // a swipe scrolls, it does not drag","      else if(S.ready){if(d>7)arm();else return;}\n      else{if(d>8){clearTimeout(S.timer);S=null;}return;}}   // a swipe scrolls, it does not drag")
rep("  let S=null;\n  const end=()=>{if(!S)return;const s=S;S=null;clearTimeout(s.timer);if(!s.armed)return;\n    if(s.g)s.g.remove();",
    "  let S=null;\n  document.addEventListener('hold59',()=>{if(S&&!S.armed){clearTimeout(S.timer);S=null;}});\n  nav.addEventListener('touchmove',e=>{if(S&&(S.ready||S.armed)&&e.cancelable)e.preventDefault();},{passive:false});\n"
    "  const roll=()=>{if(S&&S.armed&&edge59Scroll(S.sc,S.x,S.y))requestAnimationFrame(roll);else if(S)S.rolling=false;};\n"
    "  const end=()=>{if(!S)return;const s=S;S=null;clearTimeout(s.timer);if(!s.armed)return;\n    if(s.g)s.g.remove();")
rep("    if(!S.mouse)S.timer=setTimeout(()=>{if(S&&!S.armed)arm();},TAB_DRAG_HOLD);});","    S.sc=scroller59();if(!S.mouse)S.timer=setTimeout(()=>{if(S&&!S.armed)S.ready=true;},TAB_DRAG_HOLD);});")
rep("if(S.mouse){if(d>6&&(e.buttons&1))arm();else return;}else{if(d>8){clearTimeout(S.timer);S=null;}return;}}\n    e.preventDefault();S.x=e.clientX;S.y=e.clientY;","if(S.mouse){if(d>6&&(e.buttons&1))arm();else return;}else if(S.ready){if(d>7)arm();else return;}else{if(d>8){clearTimeout(S.timer);S=null;}return;}}\n    e.preventDefault();S.x=e.clientX;S.y=e.clientY;if(!S.rolling){S.rolling=true;requestAnimationFrame(roll);}")
# the old long press (it never fired: the drag armed first) gives way to hold59
L=s.index("  /* Touch has no right button. A long press is the platform equivalent, and it must not\n     collide with the drag");R=s.index("\n}\n\n/* pass 57: initTabDrag lives with",L)
s=s[:L]+"  /* touch: holding still for three quarters of a second does the same (hold59) */"+s[R:]
# the keyboard
rep("  if(NAV43.kb===on)return;NAV43.kb=on;\n","  if(NAV43.kb===on)return;NAV43.kb=on;\n  try{kb59(on);}catch(e){console.warn('[kb59]',e);}\n")
# a tab's menu: what people open it for comes first
L=s.index("    `<div class=\"tm-head\">${esc((label&&label.label)||view)}</div>`+");R=s.index("  document.body.appendChild(m);",L)
s=s[:L]+"""    `<div class="tm-head">${ic36(view)||''}${esc((UI.tabLabels&&UI.tabLabels[view])||(label&&(label.text||label.label))||view)}</div>`+
    `<button class="tm-item" data-tmgo="1">${ic40('arrow-up','tm-open')}Open</button>`+
    `<button class="tm-item" data-tmfav="1">${ic40('pin')}${fav58Has(view)?'Remove from Favorites':'Add to Favorites'}</button>`+
    `<button class="tm-item" data-tmpop="1">${ic40('link')}Open in a new tab</button>`+
    (grp?`<button class="tm-item" data-tmfold="${esc(grp.id)}">${ic40('layers')}${tabGroupFolded(grp.id)?'Unfold':'Fold'} “${esc(grp.label)}”</button>`:'')+
    `<button class="tm-item" data-tmhide="1">${ic40('x')}Hide this tab</button>`+
    `<div class="tm-sep"></div><div class="tm-sec">Space around this tab’s content</div><div class="tm-seg">`+
    Object.entries(CHROME_PRESETS).map(([k,v])=>`<button class="tm-item${cur===k?' on':''}" data-tmchrome="${k}" aria-pressed="${cur===k}">${esc(v.label)}</button>`).join('')+`</div>`;
"""+s[R:]
rep("    else if(b.dataset.tmpop)popOutView(view);\n","    else if(b.dataset.tmgo)go(view);\n    else if(b.dataset.tmpop)popOutView(view);\n")
rep("e.textContent='Drag a tab here, or right-click it → Add to Favorites'","e.textContent=coarse43()?'Drag a tab here, or hold it → Add to Favorites':'Drag a tab here, or right-click it → Add to Favorites'")
# Home
rep("    <div class=\"cmp40 home42-cmp\"><textarea id=\"home-input\"","    <div class=\"cmp40 home42-cmp\"><div class=\"att59\" id=\"home-att\" hidden></div><textarea id=\"home-input\"")
rep("      <div class=\"cmp40-bar\"><div class=\"seg39\" role=\"radiogroup\" aria-label=\"How to work on it\">","      <div class=\"cmp40-bar\"><button type=\"button\" class=\"home59-plus\" id=\"home-plus\" aria-label=\"Attach files, photos, videos, songs or an app\" title=\"Attach\">${ic40('plus')}</button><div class=\"seg39\" role=\"radiogroup\" aria-label=\"How to work on it\">")
rep("const t=host.querySelector('#home-input').value.trim();if(!t)return;ASST.mode=HOME42.mode;saveASST();go('assistant');achatNew(t.slice(0,48));renderAsst();",
    "const t=host.querySelector('#home-input').value.trim();if(!t&&!T40.ctx.length)return;if(att59Busy())return;HOME42.draft='';ASST.mode=HOME42.mode;saveASST();go('assistant');achatNew((t||T40.ctx[0].name).slice(0,48));renderAsst();")
rep("  host.querySelector('#home-send').onclick=send;\n","  host.querySelector('#home-send').onclick=send;home59Wire(host);\n")
# Chat
L=s.index("  bar.innerHTML=T40.ctx.map((a,k)=>`<span class=\"t40-ctxchip\">");R=s.index("\n",L)
s=s[:L]+"  bar.innerHTML=att59Chips();"+s[R:]
rep("function ctx40Render(){\n  const bar=$('#asst-ctx40');if(!bar)return;","function ctx40Render(){\n  att59Paint();\n  const bar=$('#asst-ctx40');if(!bar)return;")
rep("  const text=inp.value.trim();if(!text&&!T40.ctx.length)return;\n","  const text=inp.value.trim();if(!text&&!T40.ctx.length)return;if(att59Busy())return;\n")
rep("  const p=asstSend(full);\n  const c=achat();\n  if(c&&att.length){const um=[...c.msgs].reverse().find(m=>m.role==='user');if(um){um.shown=text;um.att=att.map(a=>a.name);renderAsst();}}\n","  att59Pend(text,att);\n  const p=asstSend(full);\n")
rep("async function asstSend(text){\n","async function asstSend(text){\n  const pend59=att59Take();   /* pass 59: what was attached; the chat shows what was typed */\n")
rep("  if(c.title==='New chat')c.title=text.slice(0,48);\n  c.msgs.push({role:'user',content:text,ts:nowISO()});\n","  if(c.title==='New chat')c.title=(pend59.shown||text).slice(0,48);\n  c.msgs.push(Object.assign({role:'user',content:text,ts:nowISO()},pend59));\n")
rep("  ASST_ABORT=new AbortController();\n  if(asstMode().group){","  ASST_ABORT=new AbortController();\n  if((pend59.ids59||[]).length||c.msgs.some(m=>(m.ids59||[]).length))try{text=await att59Ready(c,text,cfg,slot);}catch(e){console.warn('[att59]',e);}\n  if(asstMode().group){")
rep("      .concat(c.msgs.filter(m=>m.role!=='assistant'||m.content)\n        .map(m=>({role:m.role,content:m.content})).slice(cx59On()?-400:-cfg.history))};","      .concat(att59Msgs(c.msgs.filter(m=>m.role!=='assistant'||m.content),cfg.model).slice(cx59On()?-400:-cfg.history))};")
rep("  const p=asstSend(u.content);\n  if(u.shown!=null||u.att){const um=c.msgs[i];if(um&&um.role==='user'){um.shown=u.shown;um.att=u.att;renderAsst();}}\n","  if(u.shown!=null||u.att)T40.pend59={shown:u.shown,att:u.att,ids59:u.ids59,th59:u.th59,told59:u.told59};\n  const p=asstSend(u.content);\n")
rep("      <div class=\"am-body\">${esc(shown)}</div>\n","      ${att59Shown(m)}${shown?`<div class=\"am-body\">${esc(shown)}</div>`:''}\n")
L=s.index("    {ic:'paperclip',l:'Attach a file',d:'text, code, CSV, JSON, Markdown'");R=s.index("    {ic:'brain',l:'Add a Brain note'",L)
s=s[:L]+"    ...att59Items(),\n"+s[R:]
L=s.index("    inp.addEventListener('drop',async e=>{const fs=[...(e.dataTransfer&&e.dataTransfer.files||[])];if(!fs.length)return;e.preventDefault();");R=s.index("ctx40Render();});}",L)
s=s[:L]+"}"+s[R+len("ctx40Render();});}"):]

# ═══ live design, Juice-1, MagicPath, Sculta ═══
module('ld59.js');module('sc59.js')
EXPORTS+=['ld59Html','ld59Steps','juice59Err','sc59Sum','SC59','MP59']
# S1 Harness: Live design first
rep("""    v.querySelector('.wrap').innerHTML=`<div class="card"><h2 style="margin-top:0">S1 Harness</h2>""",
 """    v.querySelector('.wrap').innerHTML=`<div class="card"><div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><h2 style="margin:0;flex:1 1 auto">Live design</h2>
        <button class="btn ghost small" id="mp59-go" type="button">${CONNECTORS.some(c=>c.url===MP59.mcp&&c.token)?ic40('check')+' MagicPath connected':'Sign in to MagicPath'}</button></div>
      <p class="help">Watch a model build a screen as it writes it — or let Juice-1, MagicPath's design model, design it. Signing in to MagicPath gives every model its tools (your canvases and components) through Connectors.</p>
      <div id="ld59"></div></div>
      <div class="card"><h2 style="margin-top:0">S1 Harness</h2>""")
rep("    s1hPreset52(false);load();}","    s1hPreset52(false);load();ld59Render();\n    $('#mp59-go').onclick=()=>mp59SignIn().catch(e=>toast(String(e.message||e),4200));}")
# 3D Editor: a Sculta sub-tab
rep("""        <button class="subtab" data-tsub="pc">🅿️ PlayCanvas</button>
      </div>""","""        <button class="subtab" data-tsub="pc">🅿️ PlayCanvas</button>
        <button class="subtab" data-tsub="sculta">🦀 Sculta</button>
      </div>
      <div class="sub" id="tsub-sculta"><div class="card"><h3>🦀 Sculta — model from a script (Rust, WebAssembly)</h3><div id="sc59"></div></div></div>""")
rep("    if(k==='editor')setTimeout(ed3Nudge,60);","    if(k==='editor')setTimeout(ed3Nudge,60);\n    if(k==='sculta')sc59Render();")
# the tool
rep("  OCR_TOOLS.forEach(t=>out.push(","  out.push(SC59_TOOL);\n  OCR_TOOLS.forEach(t=>out.push(")
rep("    else if(spec.source==='ocr')     result=await ocrToolCall(name,args||{});","    else if(spec.source==='ocr')     result=await ocrToolCall(name,args||{});\n    else if(spec.source==='sculta')  result=await sc59ToolCall(args||{});")
rep("  if(['memory','skill','recall','meta','reader','ocr','orch','hub53'].includes(s.source))return 'read';","  if(['memory','skill','recall','meta','reader','ocr','orch','hub53','sculta'].includes(s.source))return 'read';")
rep("  if(t.source==='memory'||t.source==='skill'||t.source==='orch'||t.source==='meta')return","  if(t.source==='memory'||t.source==='skill'||t.source==='orch'||t.source==='meta'||t.source==='sculta')return")
# MagicPath in the connector presets
rep("  {id:'context7',label:","  {id:'magicpath',label:'MagicPath — design canvas',kind:'mcp-http',icon:'🎨',url:'https://api.magicpath.ai/mcp',\n   hint:'Sign in from S1 Harness → Live design (OAuth), or paste a token.',authLabel:'Access token (optional — signing in fills it)'},\n  {id:'context7',label:")

# ── boot, tests, exports ──
rep("  bootSafe(fav58Init);","  bootSafe(fav58Init,ui59Boot,ld59Boot);\n  cx59Boot().catch(e=>console.warn('[cx59] boot',e));")
rep("  add({id:'fixture-chat-sweep'",rd('cases.js')+"  add({id:'fixture-chat-sweep'")
rep("  {id:'sandbox-noop',",rd('sab.js')+"  {id:'sandbox-noop',")
rep("shellMode36,tabPosFor36,tabFace36,","shellMode36,tabPosFor36,tabFace36,"+",".join(EXPORTS)+",")
open(OUT,'w').write(s);print('wrote',OUT,len(s))
