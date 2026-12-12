# Pass 60 — GlassBox59.html (pass 59 as shipped) → GlassBox.html (or $OUT)
# Text that stays readable in every theme, and local models that run uncapped, stay warm, reuse what they have read and
# say what they are doing while a large model loads.
import sys,os
W=os.path.dirname(os.path.abspath(__file__))+'/'
OUT=os.environ.get('OUT',W+'GlassBox.html')
s=open(W+os.environ.get('IN','GlassBox59.html')).read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit('ANCHOR x%d (want %d): %r'%(n,count,old[:200]))
    s=s.replace(old,new)
rd=lambda f:open(W+'p60x/'+f).read()
MOD_ANCHOR="/* ═══════════════════ ASSISTANT — the front door"
def module(f): rep(MOD_ANCHOR,rd(f)+"\n"+MOD_ANCHOR)
EXPORTS=[]
module('ct60.js');module('local60.js')
EXPORTS+=['ct60Rgb','ct60Ratio','ct60Fit','ct60Apply','CT60','lc60Local','lc60Cap','lc60Time','lc60Steps','lc60NetErr','lc60SameServer','lc60Msg',
  'lc60Reach','lc60Stable','lc60Tools','lc60WaitText','lc60Keep','nt60Complete','LC60']
i59=s.index('<style id="ds59">');i59=s.index('</style>',i59)+8;s=s[:i59]+'\n<style id="ds60">\n'+rd('p60.css')+'</style>'+s[i59:]

# ── readability: measured and corrected where colours are applied ──
rep("  if(active){const id=active.id.replace(/^view-/,'');if(tabHidden(id))go(firstVisibleTab());}\n  try{applyTabPos();shellApply36();}catch(_){}\n}",
    "  if(active){const id=active.id.replace(/^view-/,'');if(tabHidden(id))go(firstVisibleTab());}\n  try{applyTabPos();shellApply36();}catch(_){}\n  try{ct60Apply();}catch(e){console.warn('[ct60]',e);}   /* pass 60: no theme leaves text unreadable */\n}")

# ── local models: no caps unless set ──
rep("  stallSeconds:45,\n  preflight:true,","  stallSeconds:0,       // pass 60: off — a large model loading is not a stall (set one in Local if you want it)\n  outCap:0,            // pass 60: no output cap for local models unless set\n  timeCap:0,           // pass 60: no time limit for local models unless set\n  keepAlive:'30m',     // pass 60: how long Ollama keeps the model loaded after an answer\n  warm:true,           // pass 60: load the model while you type\n  agentSteps:40,       // pass 60: agent steps on a local model (free, so a runaway guard rather than a budget)\n  preflight:true,")
rep("  ollama:{temperature:0.7,top_p:0.92,repeat_penalty:1.1,max_tokens:4096,\n    why:'Ollama’s own defaults are reasonable; the danger here is silent context truncation, '+\n        'handled separately.'},",
    "  ollama:{why:'Nothing is overridden: the model’s own settings (its Modelfile: temperature, top_p, top_k, penalties) apply, '+\n        'and there is no output cap unless you set one below. The danger here is silent context truncation, handled separately.'},")
rep("    repetition_context_size:64,max_tokens:4096,","    repetition_context_size:64,max_tokens:32768,")
rep("  llamacpp:{temperature:0.7,top_p:0.92,min_p:0.05,repeat_penalty:1.08,max_tokens:4096,","  llamacpp:{temperature:0.7,top_p:0.92,min_p:0.05,repeat_penalty:1.08,")
rep("  lmstudio:{temperature:0.7,top_p:0.92,max_tokens:4096,why:'Neutral profile.'},\n  vllm:{temperature:0.7,top_p:0.92,repetition_penalty:1.05,max_tokens:4096,why:'Neutral profile.'},",
    "  lmstudio:{temperature:0.7,top_p:0.92,why:'Neutral profile, no output cap.'},\n  vllm:{temperature:0.7,top_p:0.92,repetition_penalty:1.05,why:'Neutral profile, no output cap.'},")
rep("  if(route.runtime)localTune(route.runtime,body,{temperature,top_p,max_tokens:maxTokens,response_format});",
    "  if(route.runtime&&lc60Local(model))lc60Cap(body,LOCALCFG);   /* pass 60: a budget cap is for paid calls; a local model runs to the end of its answer */\n  if(route.runtime)localTune(route.runtime,body,{temperature,top_p,max_tokens:body.max_tokens,response_format});")
# the stall watchdog only judges a stream that has started: loading and reading the prompt are not a stall
rep("      const st=stallCheck(lastTokenAt,performance.now(),LOCALCFG.stallSeconds);",
    "      const st=stallCheck((acc.content||acc.reasoningPlain||acc.reasoning)?lastTokenAt:performance.now(),performance.now(),LOCALCFG.stallSeconds);")
rep("    acc.ttft=firstAt?firstAt-startAt:null;acc.elapsed=performance.now()-startAt;\n    if(route.local)splitThinkTags(acc);\n","    acc.ttft=firstAt?firstAt-startAt:null;acc.elapsed=performance.now()-startAt;\n    if(route.local)splitThinkTags(acc);\n    if(route.runtime==='ollama')try{lc60Keep(model,'after');}catch(_){}   /* pass 60: still loaded when the next message comes */\n")
# no silence limit or ceiling on a local call unless Local sets one; while it waits for the first token, say why
rep("""  await freeSlot(opts&&opts.model,signal);
  const _dl=callDeadline(signal,opts&&opts.timeout);
  /* every piece that arrives (answer or reasoning) resets the silence clock; Auto · free's hand-offs call _alive */
  let last=null;""","""  await freeSlot(opts&&opts.model,signal);
  const _loc60=!!(opts&&lc60Local(opts.model));
  const _dl=callDeadline(signal,_loc60?lc60Time(LOCALCFG,opts&&opts.timeout):(opts&&opts.timeout));
  /* every piece that arrives (answer or reasoning) resets the silence clock; Auto · free's hand-offs call _alive */
  let last=null;
  const _w60=_loc60&&opts.onWait?lc60Watch(opts.model,(opts.messages||[]).reduce((n,m)=>n+String(m&&m.content||'').length,0),opts.onWait,
    ()=>!!(last&&(String(last.content||'')+String(last.reasoningPlain||last.reasoning||'')).length)):null;""")
rep("    throw e;\n  }finally{_dl.done();}\n}\nasync function streamCompleteInner(","    throw e;\n  }finally{_dl.done();if(_w60)_w60();}\n}\nasync function streamCompleteInner(")
# a local server that cannot be reached: say why and how to fix it; never fall back to the same unreachable server
rep("  if(signal&&signal.aborted){spanEnd(span,acc,err);throw err||new Error('aborted');}\n  const target=cfg.to||settings.buildModel;",
    "  if(signal&&signal.aborted){spanEnd(span,acc,err);throw err||new Error('aborted');}\n  const target=cfg.to||settings.buildModel;\n  {const lc=err&&await lc60Reach(primaryModel,err,target);if(lc){err=lc.err;if(lc.stop||!cfg.on){spanEnd(span,acc,err);throw err;}}}\n  /* pass 60: another model on the same local server is the same machine — handing over means loading a second large model\n     and evicting the one you chose, for the same weights or worse. A cloud fallback, if you set one, still runs. */\n  if(lc60SameServer(primaryModel,target)){spanEnd(span,acc,err);if(err)throw err;return acc;}")
# agent runs on a local model: more steps (free), and older output folded away in batches so the prompt keeps its opening
rep("  const maxSteps=Math.max(1,Math.min(30,opt.maxSteps||h.maxSteps||12));","  const maxSteps=lc60Steps(lc60Local(model),opt.maxSteps||h.maxSteps||12,LOCALCFG);   /* pass 60 */")
rep("messages:obsMask42(msgs,opt.keepObs!==undefined?opt.keepObs:(h.keepObs||4))}","messages:obsMask42(msgs,opt.keepObs!==undefined?opt.keepObs:lc60Local(model)&&cx59On()?Infinity:(h.keepObs||4))}")   # pass 60: a local model keeps its observations (memory condenses only when the window is full), so each step only appends
# a larger-window variant keeps its tag, so :loop3 and :plain never share (and overwrite) one variant
rep("  const name=n.replace(/:.*$/,'')+':ctx'+Math.round(target/1024)+'k';",
    "  const tag=(n.match(/:(.+)$/)||[])[1]||'';\n  const name=n.replace(/:.*$/,'')+':'+(tag&&tag!=='latest'?tag+'-':'')+'ctx'+Math.round(target/1024)+'k';   /* pass 60: the tag stays, so :loop3 (and its loop file) is never replaced by another tag's variant */")
rep("    expect:v=>v==='true|ollama/foo:ctx32k|32768|false|ollama/tiny:ctx8k|8192|true|131072',","    expect:v=>v==='true|ollama/foo:ctx32k|32768|false|ollama/tiny:q4-ctx8k|8192|true|131072',")

# ── the Assistant: a stable opening for local models, the streamed native path, and the wait shown ──
a=s.index('function asstSystem(){');b=s.index('\n}\n',a)+3
old=s[a:b]
for k in ['skillsBlock(','brainBlock(','tc41Block(','sm52Compact(parts)','styleBlock()','harnessNotes(','genuiChatSystem()']:
    assert k in old,k
s=s[:a]+r"""function asstSystem(split){
  /* pass 60: split=true returns {stable, volatile} — what is the same every turn, and what was picked for this message */
  const cfg=asstCfg(),m=asstMode();
  const parts=[],S=[],V=[];const add=(t,vol)=>{if(!t)return;parts.push(t);(vol?V:S).push(t);};
  add(cfg.sys||m.sys);
  if(cfg.persona)add('HOW THE USER WANTS YOU TO WORK:\n'+cfg.persona);
  if(ASST.useSkills&&typeof skillsBlock==='function'){
    const s=skillsBlock(sm52Small(cfg.model)?1200:6000,(achat()&&achat().msgs.filter(m=>m.role==='user').slice(-1)[0]||{}).content||'');add(s,1);
  }
  if(ASST.useBrain&&BRAIN.on){
    const b=brainBlock(sm52Small(cfg.model)?1500:8000,(achat()&&achat().msgs.slice(-1)[0]||{}).content||'');add(b,1);
  }
  if(ASST.useTools&&typeof connectorBlock==='function'){
    const t=ASST.useTools===false?'':(sm52Small(cfg.model)?tc52Block(toolCatalog(),TC41.lastQuery):tc41Block(toolCatalog(),TC41.lastQuery));add(t,1);
  }
  if(sm52Small(cfg.model)){const x=sm52Compact(parts);return split?{stable:x,volatile:''}:x;}   /* pass 52: a small model gets the essentials only */
  add(styleBlock());
  add(harnessNotes((achat()&&achat().msgs.slice(-1)[0]||{}).content||''),1);
  /* Generative UI: answers may carry live OpenUI widgets (toggle in the header, or the Generative UI tab). */
  try{add(genuiChatSystem());}catch(_){}
  return split?{stable:S.join('\n\n'),volatile:V.join('\n\n')}:parts.filter(Boolean).join('\n\n');
}
"""+s[b:]
rep("  if(MEMT.notes&&MEMT.notes.length)opts.messages=memReinject(opts.messages,MEMT.notes);\n  if(cfg.web)opts.web={on:true,maxResults:6};",
    "  if(MEMT.notes&&MEMT.notes.length)opts.messages=memReinject(opts.messages,MEMT.notes);\n  if(lc60Local(cfg.model)){lc60Stable(opts);opts.onWait=t=>{slot.wait60=t;renderAsstStream();};}   /* pass 60: the same opening every turn, and the wait explained */\n  if(cfg.web)opts.web={on:true,maxResults:6};")
rep("async function nt41Turn(opts,cfg,slot,c){\n  const cat=toolCatalog(),{list}=tc41Select(cat,TC41.lastQuery,24);",
    "async function nt41Turn(opts,cfg,slot,c){\n  const cat=toolCatalog(),_loc60=lc60Local(cfg.model),{list}=_loc60?lc60Tools(c,tc41Select(cat,TC41.lastQuery,24),cat):tc41Select(cat,TC41.lastQuery,24);")
rep("    const r=await ntComplete({model:cfg.model,messages:w59?w59.messages:msgs,tools:round<rounds?sch.tools:undefined,maxTokens:cfg.maxTokens,signal:ASST_ABORT&&ASST_ABORT.signal});",
    "    const r=_loc60?await nt60Complete({model:cfg.model,messages:w59?w59.messages:msgs,tools:round<rounds?sch.tools:undefined,maxTokens:cfg.maxTokens,signal:ASST_ABORT&&ASST_ABORT.signal,onWait:opts.onWait},   /* pass 60: streamed, uncapped, same tool list every round */\n        a=>{slot.content=String(a.content||'');slot.reasoning=(typeof thoughtOf==='function'?thoughtOf(a):'')||slot.reasoning;renderAsstStream();})\n      :await ntComplete({model:cfg.model,messages:w59?w59.messages:msgs,tools:round<rounds?sch.tools:undefined,maxTokens:cfg.maxTokens,signal:ASST_ABORT&&ASST_ABORT.signal});")
rep("""  const typing=m.streaming&&!String(m.content||'').trim()&&!tl?'<div class="t40-typing" aria-label="Working"><i></i><i></i><i></i></div>':'';""",
    """  const typing=(m.streaming&&!String(m.content||'').trim()&&!tl?'<div class="t40-typing" aria-label="Working"><i></i><i></i><i></i></div>':'')+
    (m.streaming&&m.wait60&&!String(m.content||'').trim()?'<div class="t40-wait60 help" role="status">'+esc(m.wait60)+'</div>':'');   /* pass 60: what a local model is doing before its first word */""")

# ── the Living background follows the theme: a light base with soft accent shading in light themes (it was always dark,
#    under dark text) ──
rep("const LIVING36_FS=`precision mediump float;uniform vec2 r;uniform float t;uniform vec3 a;uniform vec3 b;","const LIVING36_FS=`precision mediump float;uniform vec2 r;uniform float t;uniform vec3 a;uniform vec3 b;uniform vec3 k;uniform float L;")
rep("gl_FragColor=vec4(c*g*.36*v+c*.05,1.);}`;","gl_FragColor=vec4(L>.5?mix(k,k*mix(vec3(1.),c,.8),g*.3*v):c*g*.36*v+c*.05,1.);}`;")
rep("    uA:gl.getUniformLocation(pr,'a'),uB:gl.getUniformLocation(pr,'b'),t0:performance.now()});","    uA:gl.getUniformLocation(pr,'a'),uB:gl.getUniformLocation(pr,'b'),uK:gl.getUniformLocation(pr,'k'),uL:gl.getUniformLocation(pr,'L'),t0:performance.now()});")
rep("    gl.uniform3fv(LIVING36.uB,living36Hex(css.getPropertyValue('--acc2'),[.66,.55,1]));\n","    gl.uniform3fv(LIVING36.uB,living36Hex(css.getPropertyValue('--acc2'),[.66,.55,1]));\n    {const k=(typeof ct60Rgb==='function'&&ct60Rgb(css.getPropertyValue('--bg').trim()))||[245,245,247];gl.uniform3fv(LIVING36.uK,k.map(x=>x/255));   /* pass 60 */\n     gl.uniform1f(LIVING36.uL,document.documentElement.getAttribute('data-theme')==='light'?1:0);}\n")

# ── Local → limits, in plain words ──
rep("""      <button class="chip${LOCALCFG.preflight?' on':''}" id="lc-pref">Preflight</button>
    </div>""","""      <button class="chip${LOCALCFG.preflight?' on':''}" id="lc-pref">Preflight</button>
    </div>
    <div class="row" style="gap:8px;align-items:center;margin-top:8px" id="lc60-limits">
      <b class="help" style="margin:0">Limits for local models</b><span class="help" style="margin:0">— none unless you set one (0 = none)</span>
      <label class="help">Output cap</label><input type="number" id="lc60-out" min="0" step="256" value="${+LOCALCFG.outCap||0}" style="flex:0 0 84px"><span class="help">tokens</span>
      <label class="help">Time limit</label><input type="number" id="lc60-time" min="0" step="30" value="${+LOCALCFG.timeCap||0}" style="flex:0 0 74px"><span class="help">s</span>
      <label class="help">Agent steps</label><input type="number" id="lc60-steps" min="1" max="100" value="${+LOCALCFG.agentSteps||40}" style="flex:0 0 64px">
      <label class="help">Keep loaded</label><select id="lc60-keep" style="flex:0 0 auto">${['5m','30m','2h','-1','0'].map(v=>`<option value="${v}"${String(LOCALCFG.keepAlive||'30m')===v?' selected':''}>${v==='-1'?'until Ollama quits':v==='0'?'Ollama default':v}</option>`).join('')}</select>
    </div>""")
rep("  $('#lc-stall').onchange=e=>{LOCALCFG.stallSeconds=Math.max(0,+e.target.value||0);saveLocalCfg();};",
    "  $('#lc-stall').onchange=e=>{LOCALCFG.stallSeconds=Math.max(0,+e.target.value||0);saveLocalCfg();};\n"
    "  {const n=(id,k,lo,hi)=>{const el=$(id);if(el)el.onchange=e=>{LOCALCFG[k]=Math.max(lo,Math.min(hi,Math.round(+e.target.value||0)));saveLocalCfg();};};\n"
    "   n('#lc60-out','outCap',0,1e6);n('#lc60-time','timeCap',0,86400);n('#lc60-steps','agentSteps',1,100);\n"
    "   const k=$('#lc60-keep');if(k)k.onchange=e=>{LOCALCFG.keepAlive=e.target.value==='0'?'0':e.target.value;saveLocalCfg();};}")

# ── boot, tests, exports ──
rep("  bootSafe(fav58Init,ui59Boot,ld59Boot);","  bootSafe(fav58Init,ui59Boot,ld59Boot,lc60Boot);")
rep("  add({id:'fixture-chat-sweep'",rd('cases.js')+"  add({id:'fixture-chat-sweep'")
rep("  {id:'sandbox-noop',",rd('sab.js')+"  {id:'sandbox-noop',")
rep("shellMode36,tabPosFor36,tabFace36,","shellMode36,tabPosFor36,tabFace36,"+",".join(EXPORTS)+",")
open(OUT,'w').write(s);print('wrote',OUT,len(s))
