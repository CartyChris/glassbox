# Pass 53 — base53.html (= pass 52 as shipped) → GlassBox.html (or $OUT)
# Plugins (everything is a plugin; Creator mode; make anything into a plugin; AI create/change/audit for plugins, skills, flows),
# Flows & Boards (n8n-compatible charts for every agent area, live maps, monitoring switches), Agent Replay, Games (five tiers,
# the Ashfall loop), the Ashfall/discipline skill packs, and the similarity kernel in Rust (WebAssembly).
import sys,os,json,re,base64
W=os.path.dirname(os.path.abspath(__file__))+'/'
OUT=os.environ.get('OUT',W+'GlassBox.html')
s=open(W+'base53.html').read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit('ANCHOR x%d (want %d): %r'%(n,count,old[:200]))
    s=s.replace(old,new)
rd=lambda f:open(W+'p53x/'+f).read()
MOD_ANCHOR="/* ═══════════════════ ASSISTANT — the front door"
def module(f): rep(MOD_ANCHOR,rd(f)+"\n"+MOD_ANCHOR)
EXPORTS=[]

# ── skill packs: Fable Mode, Ponytail, the Ashfall 3D pack, harness skills, and GlassBox's own two ──
SEED=['fable-mode','ponytail','advanced-3d-models','threejs-game-director','threejs-aaa-graphics-builder','threejs-gameplay-systems',
  'threejs-qa-release','threejs-game-ui-designer','threejs-3d-generator','threejs-debug-profiler','img2threejs','raymarching-sdf-fundamentals',
  'single-file-game-dev','realtime-gi-denoising','live-browser-verification','llm-cost-control','mcp-buildout','ashfall-aaa-loop','glassbox-plugin-development']
seeds=[]
for n in SEED:
    t=rd('skills/'+n+'.md')
    m=re.match(r'^---\n(.*?)\n---\n(.*)$',t,re.S)
    if not m: sys.exit('skill without frontmatter: '+n)
    fm,body=m.group(1),m.group(2).strip()
    d=re.search(r'^description:[ \t]*(.*)$',fm,re.M); desc=d.group(1).strip() if d else ''
    if desc in ('>','|','>-','|-'):              # a YAML block scalar: the description is the indented lines that follow
        tail=fm[d.end():].split('\n')[1:]; lines=[]
        for ln in tail:
            if ln.strip() and not ln.startswith((' ','\t')): break
            lines.append(ln.strip())
        desc=(' ' if desc.startswith('>') else '\n').join(x for x in lines if x).strip()
    desc=desc.strip('"')
    if len(desc)<30: sys.exit('skill %s: description too short to say when to use it (%r)'%(n,desc))
    if n=='img2threejs': body+='\n\n---\nimg2threejs — MIT License, Copyright (c) 2026 hoainho.'
    if re.search(r'/Users/[A-Za-z]|/home/[a-z]|C:\\Users\\|[\w.+-]+@(gmail|icloud|outlook|yahoo)\.com',body,re.I): sys.exit('personal path or address in skill '+n)
    if 'name:"'+n+'"' in s: sys.exit('skill already shipped: '+n)
    cat='discipline' if n in('fable-mode','ponytail') else 'harness' if n in('llm-cost-control','mcp-buildout','glassbox-plugin-development') else 'game'
    seeds.append({'name':n,'desc':desc,'cat':cat,'body':body})
seedjs=json.dumps(seeds,ensure_ascii=False).replace('</','<\\/')
rep("/* ── What actually gets written to localStorage ───",
"""/* pass 53: the discipline skills (Fable Mode, Ponytail — Unlazy shipped earlier), the Ashfall 3D game pack and the harness
   skills, plus GlassBox's own plugin-development and Ashfall-loop skills. Seeded switched off; Plugins → Skills switches a pack. */
const SEED_SKILLS_6="""+seedjs+""";
if(!store.get('skillsSeeded6',false)){
  const have=new Set(SKILLS.map(s=>s.name));
  SEED_SKILLS_6.forEach(k=>{
    if(have.has(k.name))return;
    SKILLS.push({id:uid(),name:k.name,desc:k.desc,body:k.body,tags:['seed','pass53',k.cat],on:false,chars:k.body.length});
  });
  saveSkills();store.set('skillsSeeded6',true);
}

/* ── What actually gets written to localStorage ───""")
rep("const SEED_ALL=[].concat(SEED_SKILLS,SEED_SKILLS_2,SEED_SKILLS_3,SEED_SKILLS_4,SEED_SKILLS_5);","const SEED_ALL=[].concat(SEED_SKILLS,SEED_SKILLS_2,SEED_SKILLS_3,SEED_SKILLS_4,SEED_SKILLS_5,SEED_SKILLS_6);")

# ── the similarity kernel (Rust → WebAssembly) and its callers ──
_wp=[os.environ.get('SIM53_WASM',''),W+'wasm53/target/wasm32-unknown-unknown/release/gbsim.wasm',W+'../../native/out/sim53.wasm']
wasm=open(next(p for p in _wp if p and os.path.exists(p)),'rb').read()   # in the repo: bash native/build.sh first
module_src=rd('sim53.js').replace('__SIM53_WASM__',base64.b64encode(wasm).decode())
rep(MOD_ANCHOR,module_src+"\n"+MOD_ANCHOR)
rep("  const qs=shingles(task,3);\n  const tri=bullets.map(b=>qs.size?jaccard(shingles(b.text,3),qs):0);",
    "  const qs=sim53Shingle(task);\n  const tri=bullets.map(b=>qs.length?sim53Jaccard(sim53Shingle(b.text),qs):0);")
rep("  const sh=shingles(text,3);\n  if(sh.size<12||text.length<60)return null;","  const sh=sim53Shingle(text);\n  if(sh.length<12||text.length<60)return null;")
rep("    if(entry.model!==model||!entry.shingles)return;\n    const sim=jaccard(sh,entry.shingles);","    if(entry.model!==model||!entry.sh53)return;\n    const sim=sim53Jaccard(sh,entry.sh53);")
rep("    shingles:OPS.semanticCache&&text?shingles(text,3):null});","    sh53:OPS.semanticCache&&text?sim53Shingle(text):null});")
rep("      const s=jaccard(shingles((T[a].task||'')+' '+(T[a].content||'').slice(0,600),3),\n                      shingles((T[b].task||'')+' '+(T[b].content||'').slice(0,600),3));",
    "      const s=sim53Jaccard(sim53Shingle((T[a].task||'')+' '+(T[a].content||'').slice(0,600)),\n                      sim53Shingle((T[b].task||'')+' '+(T[b].content||'').slice(0,600)));")
rep("    const sim=jaccard(shingles(c.baseline,3),shingles(text,3));","    const sim=sim53Jaccard(sim53Shingle(c.baseline),sim53Shingle(text));")
EXPORTS+=['sim53HashJs','sim53Shingle','sim53Jaccard','get SIM53_STATS(){return SIM53_STATS}']

# ── the activity hub, plugins, flows, replay, games ──
for f in ['hub53.js','plug53.js','flow53.js','replay53.js','game53.js']: module(f)
# every model call: plugins' model.call hooks, then the hub's record
rep("async function streamChat(a,onUpdate,signal,label){","""/* pass 53: the one door every model call passes — plugins' model.call hooks, then one record in the activity hub. */
async function streamChat(a,onUpdate,signal,label){
  const t0=performance.now();let acc=null,err=null;
  try{acc=await plug53Model(a,onUpdate,signal,label,streamChat0);return acc;}
  catch(e){err=e;throw e;}
  finally{if(!(a&&a._lr48))hub53Call(a,label,acc,err,performance.now()-t0);}
}
async function streamChat0(a,onUpdate,signal,label){""")
# tools: plugin tools and the replay tool join the catalogue; plugins gate calls after GlassBox's own gates
rep("""  /* First registration wins. Two sources advertising the same name is a real possibility once MCP""","""  try{plug53Tools().forEach(t=>out.push(t));const ht53=hub53Tool();if(ht53)out.push(ht53);}catch(e){console.warn('[pass53] plugin tools',e);}
  /* First registration wins. Two sources advertising the same name is a real possibility once MCP""")
rep("""      return{ok:false,blocked:'declined',error:tr42.why,ms:0,source:spec.source};}}""","""      return{ok:false,blocked:'declined',error:tr42.why,ms:0,source:spec.source};}}
  {const pg=await plug53ToolGate(name,args,spec.source);
    if(pg.deny){toolGateNote(name,'refused · plugin',pg.deny);logEvent('tool',{tool:name,source:spec.source,ok:false,ms:0,err:'plugin: '+pg.deny});
      return{ok:false,blocked:'plugin',error:'A plugin refused this call: '+pg.deny,ms:0,source:spec.source};}
    if(pg.args!==args){const c2=toolArgsCheck(spec.schema,pg.args);if(c2.ok)args=c2.args;}}""")
rep("    else if(spec.source==='ocr')     result=await ocrToolCall(name,args||{});","""    else if(spec.source==='plugin')  result=await plug53RunTool(name,args||{});
    else if(spec.source==='hub53')   result=hub53ToolRun(args||{});
    else if(spec.source==='ocr')     result=await ocrToolCall(name,args||{});""")
rep("  if(['memory','skill','recall','meta','reader','ocr','orch'].includes(s.source))return 'read';","  if(['memory','skill','recall','meta','reader','ocr','orch','hub53'].includes(s.source))return 'read';")
# the Assistant: plugins' /commands and prompt.submit hooks
rep("async function asstSend(text){\n  const c=achat()||achatNew(text.slice(0,48));","""async function asstSend(text){
  {const pp=await plug53Prompt(text);
    if(pp.deny){toast('A plugin stopped this message: '+pp.deny,4000);return;}
    if(pp.answered!=null){const c0=achat()||achatNew(text.slice(0,48));if(c0.title==='New chat')c0.title=text.slice(0,48);
      c0.msgs.push({role:'user',content:text,ts:nowISO()},{role:'assistant',content:pp.answered,reasoning:'',tools:[],ts:nowISO(),mode:'🧩 '+(pp.by||'plugin')});saveAChats();renderAsst();return;}
    text=pp.text;}
  const c=achat()||achatNew(text.slice(0,48));""")
# tabs and sections
rep('    <button class="tab" data-view="upgrade">✨ Upgrade</button>','    <button class="tab" data-view="upgrade">✨ Upgrade</button>\n    <button class="tab" data-view="plugins">🧩 Plugins</button>')
rep('    <button class="tab" data-view="three">🧊 3D Editor</button>','    <button class="tab" data-view="three">🧊 3D Editor</button>\n    <button class="tab" data-view="games">🎮 Games</button>')
rep('    <button class="tab" data-view="declab">⚖️ Decision Lab</button>','    <button class="tab" data-view="declab">⚖️ Decision Lab</button>\n    <button class="tab" data-view="flows">🔀 Flows</button>\n    <button class="tab" data-view="replay">🎞 Replay</button>')
rep('    <section class="view" id="view-router">','    <section class="view" id="view-plugins"><div class="wrap"></div></section>\n    <section class="view" id="view-games"><div class="wrap"></div></section>\n    <section class="view" id="view-flows"><div class="wrap"></div></section>\n    <section class="view" id="view-replay"><div class="wrap"></div></section>\n    <section class="view" id="view-router">')
rep("views:['gen','design','studio','three','spline','office','creations','artifacts']","views:['gen','design','studio','three','games','spline','office','creations','artifacts']")
rep("'jev','systemone','sharness','declab','router'","'jev','systemone','sharness','declab','flows','replay','router'")
rep("views:['upgrade','customise','settings','help']","views:['upgrade','plugins','customise','settings','help']")
rep("  if(view==='declab')panelGuard(view,dl52Render);","  if(view==='declab')panelGuard(view,dl52Render);\n  if(view==='plugins')panelGuard(view,plug53Render);\n  if(view==='flows')panelGuard(view,flow53Render);\n  if(view==='replay')panelGuard(view,replay53Render);\n  if(view==='games')panelGuard(view,game53Render);")
rep("  bootSafe(upd52Boot);","  bootSafe(upd52Boot);\n  bootSafe(hub53Boot,flow53Boot,replay53Boot);\n  sim53Boot().catch(e=>console.warn('[sim53] boot',e));\n  plug53Boot().catch(e=>console.warn('[plug53] boot',e));")
EXPORTS+=['hub53Area','hub53Agent','hub53Recap','hub53On','get RUNS53(){return RUNS53}','get HUB53(){return HUB53}',
  'plug53Check','plug53Match','plug53Clean','plug53Static','plug53Score','plug53From','plug53Emit','plug53Install','plug53Toggle','plug53Prompt','plug53Tools','skill53Static','get PLUG53(){return PLUG53}','PACK53','pack53State',
  'flow53Tpl','flow53Test','flow53Order','flow53Audit','flow53ToN8n','flow53FromN8n','flow53Map','flow53New','flow53AddNode','flow53Connect','flow53Edges','flow53Run','board53Default','get FLOW53(){return FLOW53}',
  'replay53Kind','replay53Times','replay53Demo','game53Skills','game53ProbeScore','game53Findings','game53Apply','GAME53_TIERS']
rep('shellMode36,tabPosFor36,tabFace36,',','.join(EXPORTS)+',shellMode36,tabPosFor36,tabFace36,')
if os.path.exists(W+'p53x/cases.js'): rep("  add({id:'fixture-chat-sweep',",rd('cases.js')+"\n  add({id:'fixture-chat-sweep',")
if os.path.exists(W+'p53x/sab.js'): rep("  {id:'sandbox-noop',",rd('sab.js')+"\n  {id:'sandbox-noop',")
open(OUT,'w').write(s)
print('wrote',OUT,len(s))
