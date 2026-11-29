# Pass 46 — base46.html (= gb-repo 0b7fabc, pass 45) → GlassBox.html
# Unkernel (a real Linux in a tab, GlassBox reachable from inside it, its CLIs as models, terminals on the Mac attachable),
# Agent Skills (agentskills.io) as the skill format, and Adaption (datasets and AutoScientist training) as connector, provider and skills.
import sys,os,re
W=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(W+'base46.html').read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit('ANCHOR x%d (want %d): %r'%(n,count,old[:200]))
    s=s.replace(old,new)
rd=lambda f:open(W+'p46x/'+f).read()
MOD_ANCHOR="/* ═══════════════════ ASSISTANT — the front door"
def module(f): rep(MOD_ANCHOR,rd(f)+"\n"+MOD_ANCHOR)
EXPORTS=[]

# ── the Unkernel tab ───────────────────────────────────────────────────────────────────────────────────────────────────
rep('    <button class="tab" data-view="terminal">⌨️ Terminal</button>','    <button class="tab" data-view="terminal">⌨️ Terminal</button>\n    <button class="tab" data-view="unkernel">🖥 Unkernel</button>')
rep('    <section class="view" id="view-terminal"><div class="wrap">','''    <!-- ============ UNKERNEL (pass 46) ============ -->
    <section class="view" id="view-unkernel"><div class="wrap">
      <div class="card"><h2 style="margin-top:0">Unkernel — a real Linux, in this tab</h2>
        <p class="help">Linux 7 compiled to WebAssembly (<a href="https://unkernel.dev" target="_blank" rel="noopener">unkernel</a>, MIT): Alpine or Debian, a real package manager, a disk that keeps your changes, the internet, and terminals. It runs on this device. Inside it, <span class="mono">http://glassbox/</span> is this app: the <span class="mono">glassbox</span> command, an OpenAI- and Anthropic-compatible endpoint for every GlassBox model, and an MCP server with GlassBox's tools — so Claude Code, Codex, Kimi or Gemini running here can work the rest of GlassBox. Anything that changes something waits for your approval here.</p>
        <div id="uk46-status" class="help" style="margin:8px 0"></div>
        <form id="uk46-form" class="row" style="gap:8px;flex-wrap:wrap;align-items:center" onsubmit="return false">
          <label class="field">Distribution <select name="distro"><option value="debian">Debian 13 · 78 MB (best for the CLIs)</option><option value="alpine">Alpine 3.24 · 4 MB</option></select></label>
          <label class="field">Internet <select name="net"><option value="relay">through unkernel.dev's public relay</option><option value="own">through my own Wisp relay</option><option value="off">off</option></select></label>
          <label class="field" style="flex:1 1 200px">Your relay <input name="relay" class="mono" placeholder="wss://your-relay.example/"></label>
          <label class="field">Memory (MiB) <input name="mem" type="number" min="256" max="4096" step="256" style="width:90px"></label>
          <label class="chip"><input type="checkbox" name="persist" style="margin:0"> keep changes (stored in this browser)</label>
        </form>
        <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn" id="uk46-boot" type="button">Start Linux</button>
          <button class="btn ghost small" id="uk46-detect" type="button">Look for CLIs again</button></div>
      </div>
      <div class="card"><div id="uk46-tabs" class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px"></div>
        <div id="uk46-term" style="height:56vh;min-height:320px;background:#0b0d12;border-radius:12px;overflow:hidden;padding:6px"></div></div>
      <div class="card"><h3 style="margin-top:0">Coding CLIs — each one becomes a model in every model list</h3>
        <div id="uk46-clis" class="row" style="gap:6px;flex-wrap:wrap"></div>
        <p class="help" style="margin-top:8px">Installs in a terminal above, so its sign-in happens there once and stays on the disk. Then pick <b>Claude Code · in Linux</b> (or any of them) in a model list anywhere — a chat, an agent, a council — and the answer comes from that CLI running here.</p></div>
      <div class="card"><h3 style="margin-top:0">GlassBox, from inside Linux</h3>
        <pre class="mono" style="white-space:pre-wrap;font-size:12px">glassbox help                      everything below, in the shell
glassbox ask "summarise my notes"  any GlassBox model ("auto" = the best free one)
glassbox open studio               move this window
glassbox tool &lt;name&gt; '{json}'      run a GlassBox tool (changes wait for you)
export OPENAI_BASE_URL=http://glassbox/v1          # Codex, OpenCode, Kimi… on GlassBox models
export ANTHROPIC_BASE_URL=http://glassbox ANTHROPIC_API_KEY=glassbox   # Claude Code on GlassBox models
claude mcp add --transport http glassbox http://glassbox/api/mcp       # GlassBox's tools inside Claude Code</pre>
        <p class="help"><b>From Ghostty, Warp or any terminal on this Mac:</b> with the bridge running (<span class="mono">node glassbox-bridge.mjs</span>), run <span class="mono">node glassbox-bridge.mjs attach</span> — that terminal becomes a shell in this Linux. Your files: the Studio project is at <span class="mono">/mnt/glassbox/studio</span> (both ways); every skill is in <span class="mono">~/.agents/skills</span> and <span class="mono">~/.claude/skills</span>.</p></div>
    </div></section>

    <section class="view" id="view-terminal"><div class="wrap">''')
rep("   views:['factory','forge','library','specs','handoff','harnesshub','launch','webos','connect']},","   views:['factory','forge','library','specs','handoff','harnesshub','launch','webos','unkernel','connect']},")
rep('const ICONS36={"modelhub":','const ICONS36={"unkernel":"<svg class=\\"ic36\\" viewBox=\\"0 0 24 24\\" fill=\\"none\\" stroke=\\"currentColor\\" stroke-width=\\"2\\" stroke-linecap=\\"round\\" stroke-linejoin=\\"round\\" aria-hidden=\\"true\\"><rect width=\\"20\\" height=\\"14\\" x=\\"2\\" y=\\"3\\" rx=\\"2\\"/><path d=\\"m6 8 3 2-3 2\\"/><path d=\\"M12 12h4\\"/><path d=\\"M8 21h8\\"/><path d=\\"M12 17v4\\"/></svg>","modelhub":')
rep("  if(view==='terminal')panelGuard(view,()=>{renderTerm();cloudRender();});","  if(view==='terminal')panelGuard(view,()=>{renderTerm();cloudRender();});\n  if(view==='unkernel')panelGuard(view,()=>{initUk46();uk46Render();});")
module('unkernel.js')
rep("let OLLAMA_MODELS=[],BRIDGE_MODELS=[];","let OLLAMA_MODELS=[],BRIDGE_MODELS=[],UK46_MODELS=[];")
rep("/* The CLIs as models in every model list. */\nlet UK46_MODELS=[];\n","/* The CLIs as models in every model list. */\n") if False else None
s=s.replace("/* The CLIs as models in every model list. */\nlet UK46_MODELS=[];\n","/* The CLIs as models in every model list (UK46_MODELS is declared with the other model lists). */\n")
rep("  CATALOG=[KL45_ROW].concat(BRIDGE_MODELS,PROVIDER_MODELS,OLLAMA_MODELS,","  CATALOG=[KL45_ROW].concat(UK46_MODELS,BRIDGE_MODELS,PROVIDER_MODELS,OLLAMA_MODELS,")
# a CLI in Linux answers like any model; it can run whenever it is installed (Linux starts itself when asked)
rep("""  const m=a&&a.model;
  if(m===KL45_ID||""","""  const m=a&&a.model;
  if(m&&/^unkernel\\//.test(m))return uk46CliChat(a,onUpdate,signal);
  if(m===KL45_ID||""")
rep("""  if(model===KL45_ID)return kl45Avail(""","""  if(/^unkernel\\//.test(model))return !!(typeof UK46!=='undefined'&&(UK46.clis||[]).includes(model.slice(9))&&uk46Support().ok);
  if(model===KL45_ID)return kl45Avail(""")
rep("""  if(id===KL45_ID)return{kind:'free',label:'FREE · AUTO',free:true,runnable:true};""","""  if(id===KL45_ID)return{kind:'free',label:'FREE · AUTO',free:true,runnable:true};
  if(row._unkernel)return{kind:'local',label:'IN LINUX',free:true,runnable:true};""")
EXPORTS+=['uk46McpQuick','uk46IsMine','uk46ParseReq','uk46Net','UK46_IP','uk46Support','uk46Script','uk46Prompt','uk46FromAnthropic','uk46Model','uk46Api','uk46Mcp','uk46Boot','uk46Detect','uk46CliChat','uk46Models','UK46_CLIS','UK46_HOST','get UK(){return UK}','get UK46(){return UK46}','get UK46_MODELS(){return UK46_MODELS}']

# ── Agent Skills ───────────────────────────────────────────────────────────────────────────────────────────────────────
module('skills.js')
# the catalog goes in the tool's description (tier 1), the body on load (tier 2), a bundled file on request (tier 3)
rep("""    out.push({name:'load_skill',description:'Open one of your installed skills and read its full instructions. '+
      'Input: {"name":"<skill name>"}.',schema:{type:'object',properties:{name:{type:'string'}},required:['name']},source:'skill'});""",
"""    out.push({name:'load_skill',description:'Open one of your installed skills and read its full instructions. '+
      'Input: {"name":"<skill name>"}.\\n'+as46Catalog(SKILLS),schema:{type:'object',properties:{name:{type:'string',enum:SKILLS.filter(x=>x.on&&x.body).map(x=>x.name).slice(0,200)}},required:['name']},source:'skill'});
  if(typeof SKILLS!=='undefined'&&SKILLS.some(x=>x.on&&x.files&&Object.keys(x.files).length))
    out.push({name:'read_skill_file',description:'Read a file bundled with a skill (a path its instructions mention, such as references/guide.md or scripts/run.py). '+
      'Input: {"name":"<skill>","path":"references/…"}.',schema:{type:'object',properties:{name:{type:'string'},path:{type:'string'}},required:['name','path']},source:'skill'});""")
rep("""      result='--- SKILL: '+sk.name+' ---\\n'+sk.body;""","""      if(name==='read_skill_file'){const pth=String((args||{}).path||'').replace(/^\\.?\\/+/,'');const f=sk.files&&sk.files[pth];
        if(f==null)throw new Error('"'+sk.name+'" has no file '+pth+'. It has: '+Object.keys(sk.files||{}).join(', '));result=String(f);}
      else{const res=Object.keys(sk.files||{});
        result='--- SKILL: '+sk.name+' ---\\n'+sk.body+(res.length?'\\n\\n--- bundled files (open one with read_skill_file) ---\\n'+res.join('\\n'):'');}""")
rep("""      const sk=SKILLS.find(x=>x.on&&x.body&&x.name.toLowerCase()===want)||SKILLS.find(x=>x.on&&x.body&&x.name.toLowerCase().includes(want)&&want);""",
    """      const sk=SKILLS.find(x=>x.on&&x.body&&x.name.toLowerCase()===want)||SKILLS.find(x=>x.on&&x.body&&x.name.toLowerCase().includes(want)&&want);
      /* read_skill_file names the skill the same way */""")
# a skill pack from GitHub comes with its folder now, not only SKILL.md
rep("""      $('#st-imp').onclick=async()=>{const pick=[...out.querySelectorAll('[data-stp]:checked')].map(c=>paths[+c.dataset.stp]);let n=0,chars=0,skipped=0;""",
"""      $('#st-imp').onclick=async()=>{const pick=[...out.querySelectorAll('[data-stp]:checked')].map(c=>paths[+c.dataset.stp]);
        /* pass 46: whole Agent Skills folders (SKILL.md with its references/, scripts/, assets/) */
        try{const list=await as46FromRepo(repo,pick);const r=as46Add(list,'https://github.com/'+repo,false);
          toast(r.n+' skill(s) imported from '+repo+(r.skipped?', '+r.skipped+' skipped':'')+' — switched off until selected',5000);renderAs46();return;}
        catch(e){toast('Folder import failed ('+e.message+') — importing SKILL.md files only',4000);}
        let n=0,chars=0,skipped=0;""")
rep("""  h.innerHTML=`<div class="card"><h3 style="margin-top:0">Import a skill pack</h3>""","""  h.innerHTML=`<div id="as46"></div><div class="card"><h3 style="margin-top:0">Import a skill pack</h3>""")
rep("""  $$('[data-st38]').forEach(b=>b.onclick=()=>{const x=STACK38[+b.dataset.st38];""","""  try{renderAs46();}catch(_){}
  $$('[data-st38]').forEach(b=>b.onclick=()=>{const x=STACK38[+b.dataset.st38];""")
EXPORTS+=['as46Yaml','as46Parse','as46Validate','as46Md','as46Files','as46FromFiles','as46Cap','as46Catalog','as46Add','as46FromRepo']

# ── Adaption: datasets and AutoScientist training, from the agent ─────────────────────────────────────────────────────────
rep("const STACK38_PACKS=[","const STACK38_PACKS=[['adaptionlabs/adaption-hermes-plugin','Adaption: datasets, synthetic data and AutoScientist fine-tuning (pair with the Adaption connector)'],")
rep("""  {id:'github-mcp',label:'GitHub — official MCP server',kind:'mcp-http',""","""  {id:'adaption-mcp',label:'Adaption — train your own model',kind:'mcp-http',icon:'🧪',url:'https://api.prod.adaptionlabs.ai/api/v1/mcp',
   hint:'Adaption\\'s hosted MCP server (docs.adaptionlabs.ai): import, adapt, augment and invent datasets, then fine-tune with AutoScientist. Needs an Adaption API key; training spends Adaption credits, so every launch waits for your approval. Add the Adaption skills too (Library → Import a skill pack). Through the hosted gateway or the bridge.',
   authLabel:'Adaption API key'},
  {id:'github-mcp',label:'GitHub — official MCP server',kind:'mcp-http',""")
rep("""  {id:'nvidia',label:'NVIDIA NIM — free developer key (≈40 req/min)',""","""  {id:'adaption',label:'Adaption — your trained models (key)',base:'https://api.prod.adaptionlabs.ai/api/v1',key:'',on:false,viaBridge:true,rpm:30,
   models:[],hint:'Models you trained with Adaption\\'s AutoScientist, through their chat-completions API. Paste your Adaption API key; the list fills from your account.'},
  {id:'nvidia',label:'NVIDIA NIM — free developer key (≈40 req/min)',""")
# a hosted MCP server that does not answer browsers goes through the deployment's own gateway, like the providers do
rep("""    const res=await fetch(c.url,{method:'POST',headers,body:JSON.stringify(body),signal:deadline(DL_WORK)});""",
    """    const viaGw=typeof gatewayUp37==='function'&&gatewayUp37()&&gatewayAllows37(c.url)&&!BRIDGE_INFO;
    const res=await fetch(viaGw?location.origin+'/api/proxy?url='+encodeURIComponent(c.url):c.url,{method:'POST',headers,body:JSON.stringify(body),signal:deadline(DL_WORK)});""")

for part in ['apply46b.py']:
    if os.path.exists(W+part): exec(open(W+part).read())
rep("shellMode36,tabPosFor36,tabFace36,",",".join(EXPORTS)+",shellMode36,tabPosFor36,tabFace36,")
if os.path.exists(W+'p46x/cases.js'): rep("  add({id:'fixture-chat-sweep',",rd('cases.js')+"\n  add({id:'fixture-chat-sweep',")
if os.path.exists(W+'p46x/sab.js'): rep("  {id:'sandbox-noop',",rd('sab.js')+"\n  {id:'sandbox-noop',")
open(W+'GlassBox.html','w').write(s)
print('ok',len(s))
