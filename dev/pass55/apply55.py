# Pass 55 — GlassBox54.html (= pass 54 as shipped) → GlassBox.html (or $OUT)
# Claude on your own plan in the Claude Artifact build (claudeai/* models through window.claude.use('sample'));
# Ultracode (plan → parallel workers → skeptics → synthesis → completeness critic) for any model, in the Assistant,
# Studio and the health-check fixer; app UI/UX, 3D asset and headless-3D skills that attach themselves when a request
# needs them; corrected and added 3D MCP connectors; 3D engines across Rust, Zig, Python and Go as Studio targets;
# Next.RS only when it is asked for.
import sys,os
W=os.path.dirname(os.path.abspath(__file__))+'/'
OUT=os.environ.get('OUT',W+'GlassBox.html')
s=open(W+'GlassBox54.html').read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit('ANCHOR x%d (want %d): %r'%(n,count,old[:200]))
    s=s.replace(old,new)
rd=lambda f:open(W+'p55x/'+f).read()
MOD_ANCHOR="/* ═══════════════════ ASSISTANT — the front door"
def module(f): rep(MOD_ANCHOR,rd(f)+"\n"+MOD_ANCHOR)
EXPORTS=[]

# ── skills that attach themselves (declared before SEED_ALL, which must list them) ──
rep("const SEED_ALL=[].concat(SEED_SKILLS,SEED_SKILLS_2,SEED_SKILLS_3,SEED_SKILLS_4,SEED_SKILLS_5,SEED_SKILLS_6);",
    rd('skills55.js')+"\n"+rd('cat55.js')+"\nconst SEED_ALL=[].concat(SEED_SKILLS,SEED_SKILLS_2,SEED_SKILLS_3,SEED_SKILLS_4,SEED_SKILLS_5,SEED_SKILLS_6,SEED_SKILLS_7);")
rep("function skillsPick(query,limit,list){\n  const on=(list||SKILLS).filter(s=>s.on&&s.body);",
    "function skillsPick(query,limit,list){\n  const on=(list||SKILLS).filter(s=>s.on&&s.body&&!sk55Held(s));")
rep("function skillsBlock(limit,query){\n  const on=SKILLS.filter(s=>s.on&&s.body);",
    "/* pass 55: the skills a request calls for (sk55Auto) come first; the rest as before. */\n"
    "function skillsBlock(limit,query){\n  const a55=sk55Auto(query,Math.min(9000,limit||9000)),b55=skillsBlock0(limit,query);\n  return a55?(a55+(b55?'\\n\\n'+b55:'')):b55;\n}\n"
    "function skillsBlock0(limit,query){\n  const on=SKILLS.filter(s=>s.on&&s.body&&!sk55Held(s));")
EXPORTS+=['sk55Want','sk55Auto','sk55Held']

# ── Claude on your plan ──
module('cs55.js')
rep("  if(m&&/^unkernel\\//.test(m))return uk46CliChat(a,onUpdate,signal);",
    "  if(m&&cs55Id(m))return cs55Chat(a,onUpdate,signal);   /* pass 55: Claude on your plan (Artifact build) */\n  if(m&&/^unkernel\\//.test(m))return uk46CliChat(a,onUpdate,signal);")
rep("  if(model==='browser/gemini-nano'||/^gguf\\//.test(model))return dev47CanRun(model);\n  if(/^unkernel",
    "  if(model==='browser/gemini-nano'||/^gguf\\//.test(model))return dev47CanRun(model);\n  if(cs55Id(model))return cs55Here();\n  if(/^unkernel")
rep("function dev47Models(){\n  const rows=[];","function dev47Models(){\n  const rows=cs55Rows();   /* pass 55: Claude on your plan, only inside a Claude Artifact */")
rep("  if(m==='browser/gemini-nano'||/^gguf\\//.test(m))return{effort:'',fast:'',raw:'on-device models have no reasoning channel'};",
    "  if(cs55Id(m))return{effort:'Claude on your plan: low, medium or high (xhigh asks for high)',fast:'auto — the platform may answer faster when that costs no more; it cannot be forced'};\n"
    "  if(m==='browser/gemini-nano'||/^gguf\\//.test(m))return{effort:'',fast:'',raw:'on-device models have no reasoning channel'};")
rep("  bootSafe(gfx54AltBoot);","  bootSafe(gfx54AltBoot);\n  bootSafe(cs55Boot);")
EXPORTS+=['cs55Effort','cs55Turns','cs55Opts','cs55Err','cs55Models']

# ── Ultracode ──
module('uc55.js')
rep("const OUT51_KEYS=['maxTokens','effort','fast','temperature','guard'];","const OUT51_KEYS=['maxTokens','effort','fast','temperature','guard','ultra'];")
rep("(el.checked?true:(scope!=='all'&&OUT51.all.fast?false:null))","(el.checked?true:(scope!=='all'&&OUT51.all[k]?false:null))")
rep("""    <p class="help">${esc(caps.fast||'No fast mode for this model\\'s provider; the setting is left out.')}</p>\n""",
    """    <p class="help">${esc(caps.fast||'No fast mode for this model\\'s provider; the setting is left out.')}</p>\n"""
    """    ${UC55_VIEWS.includes(scope)?`<label class="chk"><input type="checkbox" data-k="ultra"${own.ultra===true?' checked':''}> Ultracode — a small team works each request</label>
    <p class="help uc55-help">${esc(uc55Help(model))}${scope==='all'?' Used by the Assistant and Studio.':''}</p>
    <div class="row" style="gap:6px;flex-wrap:wrap"><label class="mini">Workers <input type="number" min="1" max="6" data-uc55="workers" value="${UC55.workers}" style="width:52px"></label>
      <label class="mini">Most calls <input type="number" min="3" max="40" data-uc55="maxCalls" value="${UC55.maxCalls}" style="width:56px"></label>
      <label class="mini">Stop at $<input type="number" min="0" step="0.25" data-uc55="cap" value="${UC55.cap}" style="width:60px"></label>
      <label class="mini"><input type="checkbox" data-uc55="verify"${UC55.verify?' checked':''}> skeptics</label>
      <label class="mini"><input type="checkbox" data-uc55="critic"${UC55.critic?' checked':''}> completeness critic</label></div>`:''}\n""")
rep("  p.addEventListener('click',e=>{if(e.target.closest('[data-out51x]'))return out51Close();",
    "  p.addEventListener('change',e=>{const u=e.target.closest('[data-uc55]');if(!u)return;const k=u.dataset.uc55;\n"
    "    UC55[k]=u.type==='checkbox'?u.checked:Math.max(0,+u.value||0);saveUc55();const h=p.querySelector('.uc55-help');if(h)h.textContent=uc55Help(model);});\n"
    "  p.addEventListener('click',e=>{if(e.target.closest('[data-out51x]'))return out51Close();")
rep("""    <button type="button" class="chip mp-more51" data-out51>⚙ More</button>`;""",
    """    ${UC55_VIEWS.includes(scope)?`<label class="chip" title="${esc(uc55Help(model))}"><input type="checkbox" class="mp-ultra"${eff.ultra===true?' checked':''} style="margin:0"> Ultracode</label>`:''}
    <button type="button" class="chip mp-more51" data-out51>⚙ More</button>`;""")
rep("  row.querySelector('.mp-fast').onchange=e=>out51Set(scope,'fast',e.target.checked?true:(scope!=='all'&&OUT51.all.fast?false:null));",
    "  row.querySelector('.mp-fast').onchange=e=>out51Set(scope,'fast',e.target.checked?true:(scope!=='all'&&OUT51.all.fast?false:null));\n"
    "  {const u=row.querySelector('.mp-ultra');if(u)u.onchange=e=>out51Set(scope,'ultra',e.target.checked?true:(scope!=='all'&&OUT51.all.ultra?false:null));}")
# the Assistant: a chip, and the team branch
rep("""    <button type="button" class="t40-chip${OUT51.views&&OUT51.views.assistant?' on':''}" data-t40s="out51" data-out51""",
    """    <button type="button" class="t40-chip${uc55On('assistant')?' on':''}" data-t40s="ultra" aria-pressed="${uc55On('assistant')}" title="Ultracode: plan, parallel workers, skeptics, synthesis and a completeness check — up to ${Math.min(uc55Budget(UC55.workers,UC55.verify,UC55.critic),UC55.maxCalls)} calls a message">${ic40('git-fork')}Ultracode ${uc55On('assistant')?'on':'off'}</button>
    <button type="button" class="t40-chip${OUT51.views&&OUT51.views.assistant?' on':''}" data-t40s="out51" data-out51""")
rep("    if(k==='fast'){const on=out51For('assistant').fast===true;",
    "    if(k==='ultra'){const on=uc55On('assistant');out51Set('assistant','ultra',on?(OUT51.all.ultra?false:null):true);\n"
    "      if(!on){let w=[];try{w=gfx54Weak(asstCfg().model);}catch(_){}toast('Ultracode on: each message is planned, worked by up to '+UC55.workers+' workers, checked and combined'+(w.length?' — '+asstCfg().model.split('/').pop()+' '+w.join(', ')+', so a step may be too hard for it':''),w.length?6000:3200);}\n"
    "      else toast('Ultracode off',1800);renderAsst();return;}\n"
    "    if(k==='fast'){const on=out51For('assistant').fast===true;")
rep("  if(asstMode().cascade||asstMode().scouts){",
    "  /* pass 55: Ultracode — the message is planned, worked by a small team, checked and combined (uc55Run) */\n"
    "  if(uc55On('assistant')&&!asstMode().moa){\n"
    "    const hist=[{role:'system',content:asstSystem()}].concat(c.msgs.filter(m=>m!==slot&&(m.role!=='assistant'||m.content))\n"
    "      .map(m=>({role:m.role,content:m.content})).slice(-cfg.history));\n"
    "    try{const r=await uc55Run(hist,{model:cfg.model,maxTokens:cfg.maxTokens,view:'assistant',signal:ASST_ABORT.signal,\n"
    "        reasoning:cfg.effort?{effort:cfg.effort}:null,\n"
    "        onUpdate:a=>{slot.content=a.content||'';renderAsstStream();},onStep:(ph,d)=>{slot.tools.push(uc55Tool(ph,d));renderAsstStream();}});\n"
    "      slot.content=r.answer;slot.cost=r.cost;c.cost=(c.cost||0)+(r.cost||0);slot.mode='ultracode · '+r.calls+' calls';\n"
    "    }catch(e){slot.error=(ASST_ABORT&&ASST_ABORT.signal.aborted)?'stopped':e.message;}\n"
    "    slot.streaming=false;slot.t1=Date.now();saveAChats();renderAsst();\n"
    "    return slot;\n"
    "  }\n"
    "  if(asstMode().cascade||asstMode().scouts){")
# Studio: the builder and Convert / Build
rep("  const acc=await streamComplete(Object.assign({\n      model,\n      messages:cacheOrderedMessages({model,noCache:OPS.cache&&OPS.cache.on===false,",
    "  const acc=await uc55Call(Object.assign({   /* pass 55: Ultracode when it is on for this section */\n      model,\n      messages:cacheOrderedMessages({model,noCache:OPS.cache&&OPS.cache.on===false,")
rep("      const acc=await streamComplete({model,maxTokens:+STC52.maxOut||16000,messages:[{role:'system',content:CONV52_SYS(target)+skillBlockFor('factory')},{role:'user',content:user}],_view:'studio'},",
    "      const acc=await uc55Call({model,maxTokens:+STC52.maxOut||16000,messages:[{role:'system',content:CONV52_SYS(target)+skillBlockFor('factory')+conv55Extra(target)},{role:'user',content:user}],_view:'studio'},")
EXPORTS+=['uc55Plan','uc55Verdict','uc55Budget','get UC55(){return UC55}']

# the fixer: a third method
rep("function gfx54Est(method,ctxChars,candidates,rounds,pin,pout){\n",
    "function gfx54Est(method,ctxChars,candidates,rounds,pin,pout){\n"
    "  if(method==='ultra'){const a=gfx54Est('guided',ctxChars,candidates,rounds,pin,pout),b=gfx54Est('agent',ctxChars,candidates,rounds,pin,pout);return{tin:a.tin+b.tin,tout:a.tout+b.tout,usd:a.usd+b.usd};}\n")
rep("    const j=GFX54.method==='agent'?await gfx54Agent(self.src,diag,ids,model,run,say):await gfx54Guided(self.src,diag,ids,model,run,say);",
    "    let j=GFX54.method==='agent'?await gfx54Agent(self.src,diag,ids,model,run,say):await gfx54Guided(self.src,diag,ids,model,run,say);\n"
    "    /* pass 55: Ultracode — when no guided candidate passes, the Agent takes over with the budget that is left */\n"
    "    if(GFX54.method==='ultra'&&!(j.verdict&&j.verdict.ok)&&!run.ctl.signal.aborted&&run.spent<run.cap){\n"
    "      say('No guided candidate passed — the Agent takes over, searching and checking for itself…');\n"
    "      const j2=await gfx54Agent(self.src,diag,ids,model,run,say);if(j2&&(j2.verdict&&j2.verdict.ok||!j.patches||!j.patches.length))j=j2;}")
rep("""<input type="radio" name="gfx54-m" value="guided" ${GFX54.method!=='agent'?'checked':''}>""",
    """<input type="radio" name="gfx54-m" value="guided" ${GFX54.method!=='agent'&&GFX54.method!=='ultra'?'checked':''}>""")
rep("""<span style="flex:1 1 0;min-width:0">Agent — the model searches, reads, edits and runs the checks itself (best with strong models)</span></label></div>""",
    """<span style="flex:1 1 0;min-width:0">Agent — the model searches, reads, edits and runs the checks itself (best with strong models)</span></label>
        <label class="row mini" style="gap:6px;align-items:flex-start;flex-wrap:nowrap"><input type="radio" name="gfx54-m" value="ultra" ${GFX54.method==='ultra'?'checked':''}><span style="flex:1 1 0;min-width:0">Ultracode — guided candidates first; if none passes, the Agent takes over (most thorough, most calls)</span></label></div>""")

# ── 3D MCP connectors: corrected commands, two more ──
rep("   cmd:'uvx blender-mcp',","   cmd:'uvx mcp-for-blender',")
rep("'not enough. Several forks exist with very different tool counts; check which one you '+\n        'installed before trusting a tool name.',",
    "'not enough. The project (github.com/ahujasid/blender-mcp) was renamed mcp-for-blender; `uvx blender-mcp` still names the old '+\n        'release. For Blender with no window, use the headless connector below.',")
rep("   cmd:'uvx unity-mcp',","   cmd:'uvx --from mcpforunityserver mcp-for-unity --transport stdio',")
rep("'it drives the Editor, not a built game.',",
    "'it drives the Editor, not a built game. Package: github.com/CoplayDev/unity-mcp (Package Manager → add from git URL, or '+\n        '`openupm add com.coplaydev.unity-mcp`). Needs Python 3.10+ and uv.',")
rep("   cmd:'uvx unreal-mcp',","   cmd:'npx -y @runreal/unreal-mcp',")
rep("'the project.',\n   authLabel:''},\n  {id:'godot'",
    "'the project (Project Settings → Python → enable Remote Execution; keep it bound to 127.0.0.1). '+\n        'Tools: editor_run_python, editor_list_assets, editor_export_asset. A plugin-based alternative with more tools: '+\n        'github.com/flopperam/unreal-engine-mcp.',\n   authLabel:''},\n  {id:'godot'")
rep("   cmd:'uvx godot-mcp',","   cmd:'npx -y @coding-solo/godot-mcp',")
rep("'younger — expect a smaller tool surface.',\n   authLabel:''},",
    "'younger — expect a smaller tool surface. Set GODOT_PATH if it cannot find Godot (github.com/Coding-Solo/godot-mcp).',\n   authLabel:''},\n"
    "  {id:'blender-headless',label:'Blender — headless (no window)',kind:'mcp-stdio',icon:'🧊',\n"
    "   cmd:'uvx blender-mcp-server',\n"
    "   hint:'Runs Blender with no window (blender -b) for scripted modelling, conversion and renders — for CI and agents. '+\n"
    "        'github.com/djeada/blender-mcp-server; its README lists the transport flags (headless runs each script in its own blender -b). '+\n"
    "        'Blender must be installed and on PATH.',\n"
    "   authLabel:''},\n"
    "  {id:'threejs-devtools',label:'three.js — live scene inspector',kind:'mcp-stdio',icon:'🧩',\n"
    "   cmd:'npx -y threejs-devtools-mcp',\n"
    "   hint:'Lets a model inspect and change a running three.js scene (objects, materials, lights, cameras) through a bridge in the '+\n"
    "        'page. Needs the app\\'s dev server running and its tab open with the bridge added — it reads a live page, not files.',\n"
    "   authLabel:''},")

# ── Studio targets: 3D engines by language, and Next.RS (only when picked) ──
rep("  ['electron','Electron desktop app'],['tauri','Tauri desktop app (Rust + web)'],['react-native','React Native (Expo)'],['other','Other — type it']];",
    "  ['electron','Electron desktop app'],['tauri','Tauri desktop app (Rust + web)'],['react-native','React Native (Expo)'],\n"
    "  ['r3f','React Three Fiber (React + three.js)'],['three-webgpu','three.js with the WebGPU renderer (TSL)'],['babylon','Babylon.js 3D (single HTML file)'],['playcanvas','PlayCanvas engine'],\n"
    "  ['bevy','Rust — Bevy 3D game (ECS on wgpu)'],['wgpu','Rust — wgpu (WebGPU) renderer'],['three-d','Rust — three-d (WebGL2/WebGPU, also wasm)'],['fyrox','Rust — Fyrox 3D engine'],['macroquad','Rust — macroquad game'],\n"
    "  ['zig-mach','Zig — Mach engine'],['zig-raylib','Zig — raylib (raylib-zig)'],['panda3d','Python — Panda3D 3D game'],['ursina','Python — Ursina 3D game'],['moderngl','Python — ModernGL (OpenGL)'],\n"
    "  ['bpy','Python — Blender script (bpy; runs headless with blender -b -P)'],['g3n','Go — G3N 3D engine'],['raylib-go','Go — raylib-go'],['ebiten','Go — Ebitengine 2D game'],['unreal','C++ — Unreal Engine 5'],\n"
    "  ['nextrs','Next.RS (Rust-native React — forge, one offline HTML file)'],['other','Other — type it']];")
rep("const CONV52_SYS=t=>",
    "/* pass 55: the skills the target or the person's notes call for (Next.RS only when named or picked) */\n"
    "function conv55Extra(t){let d='';try{d=(document.querySelector('#stc52-desc')||{}).value||'';}catch(_){}const b=sk55Auto(t+'\\n'+d,9000);return b?'\\n\\n'+b:'';}\n"
    "const CONV52_SYS=t=>")

rep('shellMode36,tabPosFor36,tabFace36,',','.join(EXPORTS)+',shellMode36,tabPosFor36,tabFace36,')
if os.path.exists(W+'p55x/cases.js'): rep("  add({id:'fixture-chat-sweep',",rd('cases.js')+"\n  add({id:'fixture-chat-sweep',")
if os.path.exists(W+'p55x/sab.js'): rep("  {id:'sandbox-noop',",rd('sab.js')+"\n  {id:'sandbox-noop',")
open(OUT,'w').write(s)
print('wrote',OUT,len(s))
