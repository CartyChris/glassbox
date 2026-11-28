# Pass 45 — base45.html (= gb-repo c4222d2, build 3f3f0d294a10725c) → GlassBox.html
# A keyless auto-router as the default: live free-model lists, task-aware choice, hand-off on any failure with the text
# so far continued; more no-key providers; Agent mode no longer runs a diagram as code.
import sys,os,re
W=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(W+'base45.html').read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit('ANCHOR x%d (want %d): %r'%(n,count,old[:200]))
    s=s.replace(old,new)
rd=lambda f:open(W+'p45x/'+f).read()
MOD_ANCHOR="/* ═══════════════════ ASSISTANT — the front door"
def module(f): rep(MOD_ANCHOR,rd(f)+"\n"+MOD_ANCHOR)
EXPORTS=[]

# ── providers: what answers without a key on 28 Nov 2026, each checked by a real call ─────────────────────────────
rep("""  {id:'ovh',label:'OVHcloud — free, no key (2 req/min)',
   base:'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1',
   key:'',on:true,viaBridge:false,anonymous:true,rpm:2,
   models:['Mistral-7B-Instruct-v0.3','gpt-oss-20b','Qwen3.6-27B','Mistral-Nemo-Instruct-2407'],""",
"""  /* Pass 45: every free list below is a starting point only — the app reads each provider's own /models at start and
     every six hours (kl45Sync), and a model that answers "does not exist" is dropped at once. These were each called on
     28 Nov 2026 and answered; Mistral-Nemo-Instruct-2407 (in this list until then) had been removed by OVH. */
  {id:'ovh',label:'OVHcloud — free, no key (2 req/min per model)',
   base:'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1',
   key:'',on:true,viaBridge:false,anonymous:true,rpm:2,rpmPer:'model',
   models:['gpt-oss-120b','DeepSeek-V4.1-Flash-1017','Qwen3.5-397B-A17B','Qwen3.8-27B','Qwen3.6-27B','qwen3.6-35b-a3b','Meta-Llama-3_3-70B-Instruct',
     'Mistral-Small-3.2-24B-Instruct-2506','gemma-4-26b-a4b','nemotron3-nano-30b','gpt-oss-20b','Qwen3.5-9B','laguna-xs-2.1'],""")
rep("""  {id:'pollinations',label:'Pollinations — free, no key (a few requests an hour)',
   base:'https://gen.pollinations.ai/v1',key:'',on:true,viaBridge:false,anonymous:true,noStream:true,rpm:6,
   models:['openai','openai-fast','openai/gpt-oss-20b'],
   hint:'No key needed for these three models (answers arrive whole, not streamed). A free key from '+
        'enter.pollinations.ai unlocks streaming and the rest of their catalogue.'},""",
"""  /* 28 Nov 2026: the gen.pollinations.ai gateway now answers 401 "a valid API key is required" to every anonymous
     request, so it is a key provider; the anonymous endpoint that still answers is text.pollinations.ai (below). */
  {id:'pollinations',label:'Pollinations — key (Pollen)',
   base:'https://gen.pollinations.ai/v1',key:'',on:false,viaBridge:false,freeTier:true,rpm:20,
   models:['openai','openai-fast','openai/gpt-oss-20b'],
   hint:'A key from enter.pollinations.ai with Pollen unlocks their whole catalogue. Without one, use Pollinations (no key) below.'},
  {id:'pollen',label:'Pollinations — free, no key (GPT-6 Luna)',base:'https://text.pollinations.ai',chatPath:'/openai',
   listUrl:'https://text.pollinations.ai/models',key:'',on:true,viaBridge:false,anonymous:true,rpm:3,models:['openai-fast'],
   hint:'Pollinations\\' anonymous endpoint: one model, streamed, CORS open, a few requests a minute per network.'},
  {id:'vexa',label:'Vexa — community gateway, no key',base:'https://vexa-ai.pages.dev',chatPath:'/chat',plain:true,
   listUrl:'https://vexa-ai.pages.dev/models?type=text&details=true',key:'',on:true,viaBridge:false,anonymous:true,rpm:10,models:['DeepAI'],
   hint:'A community gateway (github.com/vexa-intelligence/ai) that forwards to other public services. Off unless switched on in Free models: your text passes through it and the site it forwards to.'},
  {id:'horde',label:'AI Horde — volunteers, no key',base:'https://aihorde.net/api/v2',horde:true,
   listUrl:'https://aihorde.net/api/v2/status/models?type=text',key:'',on:true,viaBridge:false,anonymous:true,rpm:10,
   models:['koboldcpp/Llama-3.2-3B-Instruct'],
   hint:'Crowdsourced: volunteers run the models on their own machines (they can see the text). Slow and small; off unless switched on in Free models.'},""")
rep("   models:['gpt-oss:20b','mistral-Nemo-Instruct-2407','codestral-latest','minimax-m2.7','nemotron-3-nano:30b'],",
    "   models:['codestral-latest','gpt-oss:20b','mistral-Nemo-Instruct-2407'],")
rep("   models:['kilo-auto/free','nvidia/nemotron-3.5-super-vl:free','poolside/laguna-s-2.1:free','nvidia/nemotron-3-ultra-550b-a55b:free','cohere/north-mini-code:free'],",
    "   models:['nvidia/nemotron-3-ultra-550b-a55b:free','kilo-auto/free','nvidia/nemotron-3.5-super-vl:free','baidu/ernie-5.5-flash-preview:free','nvidia/nemotron-3.5-lightning:free',\n     'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free','particle-ai/particle-1:free','recursive/flint-v1.0:free','liquid/lfm-3-1.7b:free'],")
# a saved provider used to pin its old free list and flags for good; for the no-key tiers the shipped (then live) values win
rep("""  const merged=DEFAULT_PROVIDERS.map(d=>Object.assign({},d,byId.get(d.id)||{}));""",
"""  const merged=DEFAULT_PROVIDERS.map(d=>Object.assign({},d,byId.get(d.id)||{}));
  /* pass 45: for the managed no-key tiers, everything but the person's own key and switch comes from the app */
  merged.forEach(m=>{if(!KL45_MANAGED.includes(m.id))return;const d=DEFAULT_PROVIDERS.find(x=>x.id===m.id);
    ['label','base','chatPath','listUrl','anonymous','freeTier','noStream','plain','horde','rpm','rpmPer','viaBridge','hint','syncFilter'].forEach(k=>{if(k in d)m[k]=d[k];else delete m[k];});
    if(!m.key){m.models=d.models.slice();m.synced=[];}});""")
rep("const DEFAULT_PROVIDERS=[","const KL45_MANAGED=['ovh','llm7','kilo','pollinations','pollen','vexa','horde'];\nconst DEFAULT_PROVIDERS=[")
# the chat address: not every free endpoint lives at /chat/completions
rep("  if(prov)return{url:prov.base.replace(/\\/$/,'')+'/chat/completions',","  if(prov)return{url:prov.base.replace(/\\/$/,'')+(prov.chatPath||'/chat/completions'),")
EXPORTS+=['KL45_MANAGED']

# ── the router sits in streamChat, so every feature (twelve call it directly) gets it ───────────────────────────────
rep("async function streamChat({model,messages,system,stop,reasoning,maxTokens,temperature,top_p,response_format,extra,web,noCache},onUpdate,signal,label){",
"""/* Pass 45: "Auto · free", and any model that cannot run, are answered by the keyless router; everything else goes straight on. */
async function streamChat(a,onUpdate,signal,label){
  const m=a&&a.model;
  if(m===KL45_ID||(m&&FREE.on!==false&&!modelRunnable(m)&&kl45Has()))return kl45Run(a,onUpdate,signal,label);
  return streamChat45(a,onUpdate,signal,label);
}
async function streamChat45({model,messages,system,stop,reasoning,maxTokens,temperature,top_p,response_format,extra,web,noCache,_hold},onUpdate,signal,label){""")
rep("  const acc=accInit();acc.local=route.local;let firstAt=0;const startAt=performance.now();","  const acc=accInit();acc.local=route.local;let firstAt=0;const startAt=performance.now();\n  if(_hold)_hold.acc=acc;   // the router reads what was written even when the stream breaks")
# a community gateway takes the bare request only
rep("  if(noStream)delete body.stream;","  if(noStream)delete body.stream;\n  if(_prov&&_prov.plain){delete body.stream;}")
rep("  if(maxTokens!=null)body.max_tokens=maxTokens;","  if(maxTokens!=null&&!(_prov&&_prov.plain))body.max_tokens=maxTokens;")
rep("  if(temperature!=null&&supports(model,'temperature'))body.temperature=temperature;","  if(temperature!=null&&supports(model,'temperature')&&!(_prov&&_prov.plain))body.temperature=temperature;")
# what can run, and what the free route chooses
rep("""  if(!model)return false;
  const head=String(model).split('/')[0];""","""  if(!model)return false;
  if(model===KL45_ID)return kl45Avail(S.providers,S.bridge!=null?S.bridge:bridgeUp36(),(S.catalog||[]).filter(m=>m&&m._local).length);
  const head=String(model).split('/')[0];""")
rep("""function freeModelFor(model,st){
  const c=freeCandidates(st),k=FREE_STICKY[String(model||'')];""","""function freeModelFor(model,st){
  /* pass 45: the auto-router, unless the person pinned a free model that can run */
  if(!st&&!(FREE.model&&modelRunnable(FREE.model))&&kl45Has())return KL45_ID;
  const c=freeCandidates(st),k=FREE_STICKY[String(model||'')];""")
rep("const FREE_PREFER=['openai','gpt-oss-20b','gpt-oss:20b','kilo-auto/free','openai/gpt-oss-20b','Qwen3.6-27B','openai-fast','Mistral-Nemo-Instruct-2407','Mistral-7B-Instruct-v0.3'];",
    "const FREE_PREFER=['nvidia/nemotron-3-ultra-550b-a55b:free','kilo-auto/free','gpt-oss-120b','DeepSeek-V4.1-Flash-1017','openai-fast','Qwen3.8-27B','gpt-oss-20b','gpt-oss:20b','codestral-latest'];")
# pacing per model for providers that limit per model (OVH: 2 a minute per model per network)
rep("""  const ts=FREE_CALLS[p.id]=FREE_CALLS[p.id]||[];""","""  const fk=p.rpmPer==='model'?String(model):p.id;
  const ts=FREE_CALLS[fk]=FREE_CALLS[fk]||[];""")
# the router's own row in every list, and its badge
rep("""  CATALOG=BRIDGE_MODELS.concat(PROVIDER_MODELS,OLLAMA_MODELS,""","""  CATALOG=[KL45_ROW].concat(BRIDGE_MODELS,PROVIDER_MODELS,OLLAMA_MODELS,""")
rep("""  if(row._local)return{kind:'local',label:'LOCAL · free',free:true,runnable:true};""","""  if(id===KL45_ID)return{kind:'free',label:'FREE · AUTO',free:true,runnable:true};
  if(row._local)return{kind:'local',label:'LOCAL · free',free:true,runnable:true};""")
# the primary pill says what will actually answer
rep("""  t.textContent=id?id.split('/').pop():'choose model';""","""  const auto=id===KL45_ID||(id&&!modelRunnable(id)&&FREE.on!==false&&kl45Has());
  t.textContent=auto?'Auto · free':id?id.split('/').pop():'choose model';""")
# start: the lists the router reads
rep("  if(fr&&acc){acc.freeFrom=fr._freeFrom;acc.freeModel=o.model;","  if(fr&&acc){acc.freeFrom=fr._freeFrom;if(!acc.freeModel)acc.freeModel=o.model;")
rep("  if(settings.ollamaAuto!==false)syncOllama(true).then(n=>{if(!n)showOriginBanner();});","  try{kl45Apply();}catch(_){}\n  setTimeout(()=>{kl45Sync().then(()=>{try{renderFree();renderPrimaryPill();}catch(_){}}).catch(()=>{});},1500);\n  if(settings.ollamaAuto!==false)syncOllama(true).then(n=>{if(!n)showOriginBanner();});")
# Settings: the router, live
rep("""        <div id="free-status" class="help" style="margin-top:8px"></div>""","""        <div id="free-status" class="help" style="margin-top:8px"></div>
        <div id="free45" style="margin-top:8px"></div>""")
rep("""        <h3>🆓 Free models — every tab works without a key</h3>
        <p class="help">When a feature asks for a model that cannot run (an OpenRouter model with no key, a provider that is off),
          the call goes to a free model that can: the one you pick here, else a model on this machine, else the no-key provider.
          A model that <i>can</i> run is never switched. Free tiers are slow and rate-limited — calls are paced to the limit.</p>""",
"""        <h3>🆓 Free models — every tab works without a key</h3>
        <p class="help">With no key, and for any model that cannot run, <b>Auto · free</b> answers: it picks the best free model for the
          kind of task (code, reasoning, a quick question, a long document) from lists each provider publishes, read live. If that model
          is removed, busy, rate-limited, silent or stops half-way, the work passes to the next one and the text so far is continued.
          A model that <i>can</i> run is never switched. Pick a model below to pin one instead.</p>""")
rep("""function renderFree(){
  const st=$('#free-status');if(!st)return;""","""function renderFree(){
  try{renderFree45();}catch(_){}
  const st=$('#free-status');if(!st)return;""")
rep("""  st.innerHTML=(c.length?'Free models that can run right now: '""","""  if(!(FREE.model&&modelRunnable(FREE.model))&&kl45Has()){st.innerHTML='Answering now: <b>Auto · free</b>'+(KL45_LOG.length?' · last answer from <span class="mono">'+esc(KL45_LOG[0].model)+'</span>'+(KL45_LOG[0].hops?' after '+KL45_LOG[0].hops+' hand-off(s)':''):'');return;}
  st.innerHTML=(c.length?'Free models that can run right now: '""")
module('keyless.js')
EXPORTS+=['kl45Soonest','KL45_WAIT','KL45_ID','kl45Profile','kl45Task','kl45Score','kl45Order','kl45Verdict','kl45Avail','kl45Continue','kl45Join','kl45Rows','kl45Cands','kl45Run','kl45Sync','kl45Apply','swe45IsCode','hordeChat45','streamChat45','get KL45H(){return KL45H}','get KL45(){return KL45}']

# ── Agent mode: an unlabelled fence (a file tree, a diagram) is not a program ─────────────────────────────────────
rep("""  const code=[...s.matchAll(/```(js|javascript|python|py)?[ \\t]*\\n([\\s\\S]*?)```/gi)].filter(m=>!/^\\s*\\{\\s*"(tool|name)"/.test(m[2]));""",
    """  const code=[...s.matchAll(/```(js|javascript|python|py)?[ \\t]*\\n([\\s\\S]*?)```/gi)].filter(m=>!/^\\s*\\{\\s*"(tool|name)"/.test(m[2])&&swe45IsCode(m[1],m[2]));""")

for part in ['apply45b.py']:
    if os.path.exists(W+part): exec(open(W+part).read())
rep("shellMode36,tabPosFor36,tabFace36,",",".join(EXPORTS)+",shellMode36,tabPosFor36,tabFace36,")
if os.path.exists(W+'p45x/cases.js'): rep("  add({id:'fixture-chat-sweep',",rd('cases.js')+"\n  add({id:'fixture-chat-sweep',")
if os.path.exists(W+'p45x/sab.js'): rep("  {id:'sandbox-noop',",rd('sab.js')+"\n  {id:'sandbox-noop',")
open(W+'GlassBox.html','w').write(s)
print('ok',len(s))
