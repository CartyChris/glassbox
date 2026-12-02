# Pass 51 — base51.html (= pass 50 as shipped) → GlassBox.html (or $OUT)
# Every provider's request shape (max_completion_tokens, effort, fast mode, learned repairs), OpenAI reasoning through the
# Responses API, output settings beside every model, Reason Lab panes that say why they are empty, the composer at the bottom.
import sys,os
W=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(W+'base51.html').read()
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
rd=lambda f:open(W+'p51x/'+f).read()
MOD_ANCHOR="/* ═══════════════════ ASSISTANT — the front door"
def module(f): rep(MOD_ANCHOR,rd(f)+"\n"+MOD_ANCHOR)
EXPORTS=[]

# ── 1. the one request path: section settings, provider shape, Responses API, repair ─────────────────────────────────
rep("async function streamChat45({model,messages,system,stop,reasoning,maxTokens,temperature,top_p,response_format,extra,web,noCache,_hold},onUpdate,signal,label){",
    "async function streamChat45({model,messages,system,stop,reasoning,maxTokens,temperature,top_p,response_format,extra,web,noCache,_hold,_view,_keepCap,_trace},onUpdate,signal,label){")
rep("  messages=chatWithSystem(messages,system);","""  messages=chatWithSystem(messages,system);
  /* pass 51: this section's output settings (⚙ beside its model, or the model menu): they win over a feature's defaults */
  const ov51=out51For(_view||curView51());
  if(ov51.maxTokens&&!_keepCap)maxTokens=Math.max(1,Math.round(+ov51.maxTokens));
  if(ov51.temperature!=null)temperature=+ov51.temperature;
  if(ov51.effort)reasoning={effort:effort51(ov51.effort)||ov51.effort};
  const eff51=effort51(reasoning&&reasoning.effort);""")
rep("  const body={model:route.model,messages,stream:true};","  let body={model:route.model,messages,stream:true};")
rep("  if(route.runtime)localTune(route.runtime,body,{temperature,top_p,max_tokens:maxTokens,response_format});",
    """  if(route.runtime)localTune(route.runtime,body,{temperature,top_p,max_tokens:maxTokens,response_format});
  /* pass 51: the provider's own shape (OpenAI: max_completion_tokens, no temperature on reasoning models; effort as
     reasoning_effort for direct providers; fast mode), then what this model taught us. Reasoning from OpenAI directly goes
     to its Responses API, the only one that returns reasoning summaries and the encrypted trace. */
  shape51(body,route,{effort:eff51,fast:ov51.fast===true},Q51[q51Key(route)]);
  const chat51=body;
  let resp51=isOpenAIDirect51(route)&&!noStream&&!(Q51[q51Key(route)]||{}).noResponses&&!!(reasoning||ov51.effort||_trace)&&
    !body.tools&&!body.functions&&!body.response_format&&!body.n&&!(messages||[]).some(m=>m&&(m.role==='tool'||m.tool_calls));
  if(resp51)body=shape51(toResp51(body),route,{},Q51[q51Key(route)]);""")
between("  let url=route.url,headers=route.headers,payload=JSON.stringify(body);","  const reader=noStream?null:res.body.getReader();",
"""  /* pass 51: one request, repaired and sent again when a provider names a parameter it refuses (out51.js) */
  const mk51=b=>{let url=resp51?route.url.replace(/\\/chat\\/completions$/,'/responses'):route.url,headers=route.headers,payload=JSON.stringify(b);
    if(route.viaBridge&&!BRIDGE_INFO&&gatewayUp37()&&gatewayAllows37(url)){
      url=location.origin+'/api/proxy?url='+encodeURIComponent(url);   // same-origin hosted gateway
    }else if(route.viaBridge){
      if(!BRIDGE_INFO)throw new Error(`${route.provider} needs the local bridge (its server blocks browsers). Start it: node glassbox-bridge.mjs — or use the hosted site, which forwards it for you`);
      payload=JSON.stringify({url,method:'POST',headers:route.headers,body:payload});
      url=bridgeBase()+'/proxy';
      headers={'Content-Type':'application/json'};
    }
    return [url,Object.assign({method:'POST',signal,headers,body:payload},route.local&&!route.viaBridge?localFetchOpts(url):{})];};
  const sent51=await post51(route,body,mk51,signal,acc,st=>{
    if(resp51&&(st===404||st===405)){resp51=false;learn51(route,{noResponses:true});return chat51;}   // no Responses API here
    return null;});
  const res=sent51.res;body=sent51.body;
  if(!res.ok){const t=sent51.text||'';
    let msg=t;try{const j=JSON.parse(t);msg=(j.error&&(j.error.message||j.error.metadata&&JSON.stringify(j.error.metadata)))||t;}catch(e){}
    throw new Error('HTTP '+res.status+': '+String(msg).slice(0,260));}
""")
rep("      const ch=j.choices&&j.choices[0];","""      if(resp51&&typeof j.type==='string'){if(resp51Event(acc,j)){if(!firstAt)firstAt=performance.now();lastTokenAt=performance.now();
          const el=performance.now()-startAt;if(acc.samples.length<600&&(!acc.samples.length||el-acc.samples[acc.samples.length-1].t>40))acc.samples.push({t:el,n:thoughtOf(acc).length});schedulePaint();}
        continue;}
      const ch=j.choices&&j.choices[0];""")
# native tool calls build their own request: same shape and repair
rep("    max_tokens:req.maxTokens||900};","    max_tokens:+(out51For(curView51()).maxTokens)||req.maxTokens||900};")
rep("    const res=await fetch(r.url,{method:'POST',headers:r.headers,body:JSON.stringify(body),signal:sig});\n    const txt=await res.text();\n    if(!res.ok)throw new Error('HTTP '+res.status+(txt?' — '+txt.slice(0,240):''));",
    "    {const ov=out51For(curView51());shape51(body,r,{effort:ov.effort,fast:ov.fast===true},Q51[q51Key(r)]);}\n"
    "    const sent=await post51(r,body,b=>[r.url,{method:'POST',headers:r.headers,body:JSON.stringify(b),signal:sig}],sig);\n"
    "    const res=sent.res,txt=sent.text||await res.text();\n    if(!res.ok)throw new Error('HTTP '+res.status+(txt?' — '+txt.slice(0,240):''));")
# the cost warning moves into out51.js (per section)
between("async function guardCheck(model,budget){","\n/* ===================== utils","/* pass 51: guardCheck lives in out51.js (a limit per section) */\n")

# ── 2. output settings beside every model ──────────────────────────────────────────────────────────────────────────────
rep("    el.innerHTML=`<div class=\"cur\" role=\"button\" tabindex=\"0\" aria-label=\"Choose model\"><span class=\"id mono\">${esc(st.value||'select model')}</span>`+",
    "    el.classList.add('mp51');el._pick51=()=>st.value;\n    el.innerHTML=`<div class=\"cur\" role=\"button\" tabindex=\"0\" aria-label=\"Choose model\"><span class=\"id mono\">${esc(st.value||'select model')}</span>`+")
rep("      `${b&&b.label?`<span class=\"pill-sm mp-${b.kind}\">${esc(b.label)}</span>`:''}<span class=\"muted\">▾</span></div>`;",
    "      `${b&&b.label?`<span class=\"pill-sm mp-${b.kind}\">${esc(b.label)}</span>`:''}<span class=\"muted\">▾</span></div>`+\n"
    "      `<button type=\"button\" class=\"out51-btn\" title=\"Output settings for this section: most tokens, effort, fast mode, temperature, cost warning\" aria-label=\"Output settings\">⚙</button>`;\n"
    "    setTimeout(out51Paint,0);")
rep("  const list=document.createElement('div');list.className='mp-list';menu.append(head,search,sels,chips,list);anchor.appendChild(menu);",
    "  const list=document.createElement('div');list.className='mp-list';menu.append(head,search,sels,chips,out51MenuRow(anchor,current),list);anchor.appendChild(menu);")
rep(".mp{position:relative}",""".mp{position:relative}
/* pass 51: output settings */
.mp.mp51{display:flex;align-items:center;gap:6px}
.mp.mp51>.cur{flex:1 1 auto;min-width:0}
.out51-btn{flex:0 0 auto;border:1px solid var(--edge);background:var(--bg);color:var(--ink2);border-radius:10px;min-width:40px;min-height:40px;cursor:pointer;position:relative;font:inherit}
.out51-btn:hover{color:var(--ink)}
.out51-btn.on::after{content:'';position:absolute;top:6px;right:6px;width:7px;height:7px;border-radius:50%;background:var(--acc)}
.out51-pop{background:var(--panel);border:1px solid var(--edge);border-radius:14px;padding:12px 14px;box-shadow:0 18px 50px -20px rgba(0,0,0,.6);display:flex;flex-direction:column;gap:6px;max-height:calc(100vh - 16px);overflow:auto}
.out51-pop .help{margin:0}
.out51-head{display:flex;align-items:center;gap:8px}
.mp-out51{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:0 4px 6px}
.mp-out51 select{font-size:12px;padding:4px 6px;min-height:32px;width:auto}
.mp .menu>.mp-out51{flex:0 0 auto}
.lab51-why{font-style:italic;white-space:normal}
/* pass 51: the Assistant's composer sits at the bottom of the window */
@media (min-width:641px){#view-assistant.view{padding-bottom:8px}#view-assistant.view.active{display:flex;flex-direction:column}#view-assistant>.wrap{flex:1 1 auto;min-height:0;width:100%;display:flex;flex-direction:column}#view-assistant .asst-shell{flex:1 1 auto;height:auto;min-height:520px}}""")
# the Assistant's composer bar: fast mode and output settings; effort reaches direct providers; OpenAI's summary is its thinking
rep('    <button type="button" class="t40-chip" data-t40s="rounds"',
    '    <button type="button" class="t40-chip${out51For(\'assistant\').fast===true?\' on\':\'\'}" data-t40s="fast" aria-pressed="${out51For(\'assistant\').fast===true}" title="Fast mode where the provider has one (OpenAI priority processing, the fastest OpenRouter provider)">${ic40(\'zap\')}Fast ${out51For(\'assistant\').fast===true?\'on\':\'off\'}</button>\n'
    '    <button type="button" class="t40-chip${OUT51.views&&OUT51.views.assistant?\' on\':\'\'}" data-t40s="out51" data-out51 title="Output settings: most tokens, effort, fast mode, temperature, cost warning">${ic40(\'sliders-horizontal\')}Output</button>\n'
    '    <button type="button" class="t40-chip" data-t40s="rounds"')
rep("    if(k==='tools')trustCycle42();",
    "    if(k==='out51'){out51Open(b,'assistant',asstCfg().model);return;}\n"
    "    if(k==='fast'){const on=out51For('assistant').fast===true;out51Set('assistant','fast',on?(OUT51.all.fast?false:null):true);toast(on?'Fast mode off':'Fast mode on where the provider has one',2000);return;}\n"
    "    if(k==='tools')trustCycle42();")
rep("  if(cfg.effort&&supports(cfg.model,'reasoning'))opts.reasoning={effort:cfg.effort};",
    "  if(cfg.effort&&(supports(cfg.model,'reasoning')||(typeof providerFor==='function'&&!!providerFor(cfg.model))))opts.reasoning={effort:cfg.effort};")
rep("      slot.reasoning=(typeof thoughtOf==='function'?thoughtOf(a):'')||'';","      slot.reasoning=(typeof thoughtOf==='function'?thoughtOf(a):'')||a.summary||'';")
rep("    slot.reasoning=(typeof thoughtOf==='function'?thoughtOf(acc):'')||slot.reasoning;","    slot.reasoning=(typeof thoughtOf==='function'?thoughtOf(acc):'')||acc.summary||slot.reasoning;")

# ── 3. Reason Lab: its own section, a fixed cap when it cuts off, and panes that say why they are empty ──────────────────
rep("      reasoning,maxTokens,temperature:+$('#lab-temp').value,top_p:+$('#lab-topp').value},(a,d)=>renderLab(a,model,d),labAbort.signal);",
    "      reasoning,maxTokens,temperature:+$('#lab-temp').value,top_p:+$('#lab-topp').value,_view:'lab',_keepCap:!!o.cutoff,_trace:true},(a,d)=>renderLab(a,model,d),labAbort.signal);")
rep("  setPane('#lab-ans',acc.content,!done);","  setPane('#lab-ans',acc.content,!done);\n  if(done)lab51Explain(acc,model);")

rep('const IC40={"check":','const IC40={"sliders-horizontal":"<path d=\\"M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4\\" />","check":')
module('out51.js')
EXPORTS+=['effort51','oaReasoning51','isOpenAIDirect51','shape51','repair51','nearest51','toResp51','resp51Event','out51Merge','out51For','out51Set','out51Caps','lab51Why','get OUT51(){return OUT51}','get Q51(){return Q51}']

rep('shellMode36,tabPosFor36,tabFace36,',','.join(EXPORTS)+',shellMode36,tabPosFor36,tabFace36,')
if os.path.exists(W+'p51x/cases.js'): rep("  add({id:'fixture-chat-sweep',",rd('cases.js')+"\n  add({id:'fixture-chat-sweep',")
if os.path.exists(W+'p51x/sab.js'): rep("  {id:'sandbox-noop',",rd('sab.js')+"\n  {id:'sandbox-noop',")
out=os.environ.get('OUT','GlassBox.html')
open(W+out,'w').write(s)
print('wrote',out,len(s))
