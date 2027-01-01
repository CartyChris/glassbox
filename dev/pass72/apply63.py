# Pass 63 — GlassBox62.html (pass 62 + OpenCode as shipped) → GlassBox.html (or $OUT). Parts in p63x/.
import sys,os
W=os.path.dirname(os.path.abspath(__file__))+'/'
OUT=os.environ.get('OUT',W+'GlassBox.html')
s=open(os.path.join(W,os.environ.get('IN','GlassBox62.html')),encoding='utf-8',newline='').read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit('ANCHOR x%d (want %d): %r'%(n,count,old[:200]))
    s=s.replace(old,new)
rd=lambda f:open(W+'p63x/'+f).read()
MOD="/* ═══════════════════ ASSISTANT — the front door"
rep(MOD,rd('p63.js')+"\n"+MOD)
rep("  add({id:'fixture-chat-sweep'",rd('cases.js')+"  add({id:'fixture-chat-sweep'")
rep("  {id:'sandbox-noop',",rd('sab.js')+"  {id:'sandbox-noop',")
rep("shellMode36,tabPosFor36,tabFace36,","shellMode36,tabPosFor36,tabFace36,canSee59,blind63,txt63,att63Wire,mp63Stale,mp63Keep,juice63Body,bai63Why,")

# 1 · which models can look
rep("function canSee59(id){const m=CATMAP.get(id)","function canSee59(id){if(blind63(id))return false;   /* pass 63 */\n  const m=CATMAP.get(id)")

rep("const parts=[],see=model==='auto/smart'?att59Models(canSee59).length>0:canSee59(model),hear=hears59(model);","const parts=[],see=see63(model),hear=hears59(model);")
rep("  if(p)return !!(p.on&&(p.key||(p.anonymous&&!(p.viaBridge&&!(S.bridge!=null?S.bridge:bridgeUp36())))));\n",
    "  if(p&&p.on&&(p.key||(p.anonymous&&!(p.viaBridge&&!(S.bridge!=null?S.bridge:bridgeUp36())))))return true;\n  if(p&&!OR63.test(model))return false;   /* pass 63 */\n")
rep("const ask=async(model,parts,what)=>{const acc=await streamComplete({model,maxTokens:1200,","const ask=async(model,parts,what)=>{const acc=await streamComplete({model,maxTokens:1200,shortOk:true,")

# 2 · the door: a team's attachments become pictures for the model that is really asked
rep("async function streamChat0(a,onUpdate,signal,label){\n","async function streamChat0(a,onUpdate,signal,label){\n"
    "  if(a&&Array.isArray(a.messages)&&a.messages.some(m=>m&&m.ids59))a=Object.assign({},a,{messages:att63Wire(a.messages,a.model)});   /* pass 63 */\n")

# 3 · before a turn: described only when a member cannot look, and never by the cloud for a chat kept on this device
rep("""  const md=asstMode()||{},plain=!(md.group||md.agent41||md.playbook||md.harness||md.moa||md.cascade||md.scouts)&&!uc55On('assistant');
""","""  const team=att63Team(asstMode(),text,cfg),kept=!CX59.cloudForLocal&&(team||[cfg.model]).every(cx59Dev),who=can=>att59Models(can).filter(m=>!kept||cx59Dev(m))[0];   /* pass 63 */
  const keptNote=' — it was not sent to a cloud model, because this chat stays on this device (the chat settings have a switch for that)';
""")
rep("""  const see=plain&&(cfg.model==='auto/smart'?att59Models(canSee59).length>0:canSee59(cfg.model)),hear=plain&&hears59(cfg.model);
""","""  const see=!!team&&team.every(see63),hear=!!team&&team.every(hears59);
""")
rep("    const h=att59Models(canSee59)[0];\n","    const h=who(canSee59);\n")
rep("note(true,'described by '+h+', because this model cannot look at pictures');}","note(true,'described by '+h+', because '+(team&&team.length<2?'this model cannot look at pictures':'not every model here can look at pictures'));}")
rep("if(!add)note(false,'this model cannot see pictures — choose one that can (Claude, GPT, Gemini, Qwen-VL…)');","if(!add)note(false,'this model cannot see pictures — choose one that can (Claude, GPT, Gemini, Qwen-VL…)'+(kept?keptNote:''));")
rep("    const h=att59Models(hears59)[0];let d='';\n","    const h=who(hears59);let d='';\n")
rep("else if(!h)note(false,'no model you have can listen to audio — Gemini can');","else if(!h)note(false,'no model you have can listen to audio — Gemini can'+(kept?keptNote:''));")

# 4 · the modes pass the attachments on
rep("""      .map(m=>({role:m.role==='user'?'user':'assistant',
        content:(m.bot?m.bot.name+': ':'')+String(m.content||'')}));
    const r=await botTurn(b,history,signal);""","""      .map(m=>Object.assign(att63(m),{role:m.role==='user'?'user':'assistant',
        content:(m.bot?m.bot.name+': ':'')+String(m.content||'')}));
    const r=await botTurn(b,history,signal);""")
rep("""c.msgs.filter(m=>m!==slot&&(m.role!=='assistant'||m.content))
      .map(m=>({role:m.role,content:m.content})).slice(-cfg.history));
    try{const r=await uc55Run(hist""","""c.msgs.filter(m=>m!==slot&&(m.role!=='assistant'||m.content))
      .map(att63).slice(-cfg.history));
    try{const r=await uc55Run(hist""")
rep("""c.msgs.filter(m=>m.role!=='assistant'||m.content)
      .map(m=>({role:m.role,content:m.content})).slice(-cfg.history));
    try{
      if(asstMode().cascade){""","""c.msgs.filter(m=>m.role!=='assistant'||m.content)
      .map(att63).slice(-cfg.history));
    try{
      if(asstMode().cascade){""")
rep("async function moaRun(task,onStep,signal){","async function moaRun(task,onStep,signal,att){")
rep("            {role:'user',content:task+(draft?'\\n\\n=== DRAFT FROM PREVIOUS LAYER ===\\n'+draft:'')}]};","            Object.assign({},att,{role:'user',content:task+(draft?'\\n\\n=== DRAFT FROM PREVIOUS LAYER ===\\n'+draft:'')})]};")
rep("          {role:'user',content:body.text}]},null,signal,'moa-agg-L'+L);","          Object.assign({},att,{role:'user',content:body.text})]},null,signal,'moa-agg-L'+L);")
rep("""      if(think.length)slot.reasoning=think.join('\\n\\n');
      renderAsstStream();
    },ASST_ABORT.signal);""","""      if(think.length)slot.reasoning=think.join('\\n\\n');
      renderAsstStream();
    },ASST_ABORT.signal,att63([...c.msgs].reverse().find(m=>m.role==='user')||{}));""")

# 5 · Ultracode: cache blocks and pictures
rep("  const sys=(messages||[]).filter(m=>m.role==='system').map(m=>m.content).join('\\n\\n');\n  const convo=(messages||[]).filter(m=>m.role!=='system'&&String(m.content||'').trim()).slice(-8);\n  const ask=String((convo.filter(m=>m.role==='user').slice(-1)[0]||{}).content||'');",
    "  const sys=(messages||[]).filter(m=>m.role==='system').map(m=>txt63(m.content)).join('\\n\\n');   /* pass 63: a cached prompt is a list of blocks */\n  const convo=(messages||[]).filter(m=>m.role!=='system'&&(Array.isArray(m.content)?m.content.length:String(m.content||'').trim())).slice(-8);\n"
    "  const lu=convo.filter(m=>m.role==='user').slice(-1)[0]||{},ask=txt63(lu.content);\n"
    "  /* a reviewer is shown what was attached to the request, or it would call a right answer wrong */\n"
    "  const rev=t=>Object.assign({role:'user',content:Array.isArray(lu.content)?[{type:'text',text:t}].concat(lu.content.filter(x=>x&&x.type!=='text')):t},lu.ids59?{ids59:lu.ids59,told59:lu.told59}:{});")
rep("{role:'user',content:'REQUEST:\\n'+ask.slice(0,8000)+'\\n\\nPART: '+w.p.title+'\\n\\nWORK:\\n'+w.text.slice(0,30000)}]","rev('REQUEST:\\n'+ask.slice(0,8000)+'\\n\\nPART: '+w.p.title+'\\n\\nWORK:\\n'+w.text.slice(0,30000))]")
rep("{role:'user',content:'REQUEST:\\n'+ask.slice(0,8000)+'\\n\\nANSWER:\\n'+answer.slice(0,60000)}]","rev('REQUEST:\\n'+ask.slice(0,8000)+'\\n\\nANSWER:\\n'+answer.slice(0,60000))]")

# 6 · Claude on your plan: pictures, where the artifact may send them
rep("  let r;\n  try{r=await sample(cs55Turns(a.messages,a.system),o);}\n",
    "  const turns=cs55Turns(a.messages,a.system),pics=CS63.see?cs63Blobs(a.messages,8):[];if(pics.length)o.images=pics;   /* pass 63 */\n  let r,noPics=false;\n"
    "  try{r=await sample(turns,o).catch(e=>{\n"
    "    if(!pics.length||acc.content||/^(not_granted|cancelled|rate_limited|refused|session_expired|sampling_disabled|prompt_too_large)$/.test(e&&e.code||''))throw e;\n"
    "    delete o.images;noPics=true;return sample(turns,o);});}\n")
rep("  acc.content=r.text;acc.elapsed=performance.now()-t0;acc.finishReason=r.truncated?'length':'stop';acc.cost=0;\n",
    "  acc.content=r.text+(noPics?'\\n\\n_The picture could not be handed to Claude here, so this answer is from the words only._':'');acc.elapsed=performance.now()-t0;acc.finishReason=r.truncated?'length':'stop';acc.cost=0;\n")
rep("function cs55Boot(){\n  if(!cs55Here())return;\n","function cs55Boot(){\n  if(!cs55Here())return;\n  cs63Limits();\n")

# 7 · MagicPath renewal
rep("async function mcpRpc(c,method,params){\n","async function mcpRpc(c,method,params){\n  if(c.url===MP59.mcp)await mp63Fresh(c);   /* pass 63: a sign-in about to run out */\n")
rep("  let j;\n  try{j=await send(false);}catch(e){j=await send(true);}\n",
    "  let j;const used=c.token;\n  try{j=await send(false);}catch(e){const st=String(e&&e.message||e);\n"
    "    if(/^HTTP 401\\b/.test(st)&&await mp63Fresh(c,used)){headers.Authorization='Bearer '+c.token;j=await send(false);}\n"
    "    else if(/^HTTP 4\\d\\d\\b/.test(st)&&!BRIDGE_INFO)throw e;   /* the server answered: say what it said, not \"CORS\" */\n"
    "    else j=await send(true);}\n")
rep("    if(c){c.token=j.access_token;saveConnectors();}else c=connectorAdd('mcp-http',{label:'MagicPath',url:MP59.mcp,token:j.access_token});\n",
    "    store.set('mp63',mp63Keep(j,s.client));\n    if(c){c.token=j.access_token;saveConnectors();}else c=connectorAdd('mcp-http',{label:'MagicPath',url:MP59.mcp,token:j.access_token});\n")
rep("    CONNECTORS=CONNECTORS.filter(x=>x.id!==b.dataset.cxdel);saveConnectors();renderConnectors();});",
    "    CONNECTORS=CONNECTORS.filter(x=>x.id!==b.dataset.cxdel);if(!CONNECTORS.some(x=>x.url===MP59.mcp))store.set('mp63',null);saveConnectors();renderConnectors();});")

# 8 · Juice-1 and Live design: pictures, and changing a Juice page
rep("async function ld59Juice(prompt,sig){\n","async function ld59Juice(prompt,sig,ref){\n")
rep("  const g=await juice59('/generations','POST',{prompt,model:'juice-1'});\n","  const g=await juice59('/generations','POST',juice63Body(prompt,await ld63Fit(LD63.map(p=>p.url),1.8e6),ref));\n")
rep("  return{html,model:'Juice-1',cost:0};\n","  return{html,model:'Juice-1',cost:0,gen:g.id};\n")
rep("  messages.push({role:'user',content:prev?'Change it: '+prompt+'\\nReturn the whole updated document.':prompt});\n",
    "  const say=prev?'Change it: '+prompt+'\\nReturn the whole updated document.':prompt,look=LD63.length&&see63(model);\n"
    "  if(LD63.length&&!look)ld59Log(model+' cannot look at pictures, so yours were left out — choose one that can');\n"
    "  messages.push({role:'user',content:look?[{type:'text',text:say+'\\nThe pictures are references for how it should look.'}].concat(LD63.map(p=>({type:'image_url',image_url:{url:p.url}}))):say});\n")
rep("    const r=LD59.engine==='juice'&&!prev?await ld59Juice(prompt,sig):await ld59Stream(prompt,prev,sig);\n",
    "    const ref=prev&&juice63Ref(LD59V[0].gen)?LD59V[0].gen:'';\n    const r=LD59.engine==='juice'&&(!prev||ref)?await ld59Juice(prompt,sig,ref):await ld59Stream(prompt,prev,sig);\n")
rep("LD59V.unshift({id:uid(),prompt,html:r.html,model:r.model,ts:nowISO()})","LD59V.unshift({id:uid(),prompt,html:r.html,model:r.model,gen:r.gen||'',ts:nowISO()})")
rep("${cur&&!busy&&!j?`<button class=\"btn ghost\" id=\"ld59-change\"","${cur&&!busy&&(!j||juice63Ref(cur.gen))?`<button class=\"btn ghost\" id=\"ld59-change\"")
rep("a calm green palette…\" ${busy?'disabled':''}></textarea>\n","a calm green palette…\" ${busy?'disabled':''}></textarea>\n      ${ld63Html(busy)}\n")
rep("  const ch=$('#ld59-change');if(ch)ch.onclick=()=>ld59Run(true);\n","  const ch=$('#ld59-change');if(ch)ch.onclick=()=>ld59Run(true);\n  ld63Wire(host);\n")

# 9 · Gemini Nano
rep("    :BAI47.avail==='unavailable'?'<span class=\"muted\">This Chrome says it is unavailable here'+(BAI47.err?': '+esc(BAI47.err):'')+'</span>':'checking…';","    :BAI47.avail==='unavailable'?bai63Html():'checking…';")
rep("  const g=$('#bai47-get');if(g)g.onclick=()=>bai47Get();\n","  const g=$('#bai47-get');if(g)g.onclick=()=>bai47Get();\n  bai63Wire();\n")
rep("throw new Error('Chrome\\'s built-in model is not available here'+(BAI47.err?': '+BAI47.err:''));","throw new Error('Chrome\\'s built-in model is not available here'+(BAI47.err?': '+BAI47.err:'. The usual reason is disk space: Chrome needs 22 GB free. Local → On this device says what to check.'));")
open(OUT,'w',encoding='utf-8',newline='').write(s);print('wrote',OUT,len(s))
