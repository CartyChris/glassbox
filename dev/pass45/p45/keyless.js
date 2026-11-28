/* ═══════════════════ PASS 45 — KEYLESS AUTO-ROUTER ("Auto · free") ═══════════════════
   With no key, every call goes here, and so does any model that cannot run. It picks the best free model for the
   kind of task, from lists read live from each free provider (never from a list typed months ago: on 28 Nov 2026
   the shipped OVH list still named Mistral-Nemo-Instruct-2407, which OVH had removed, and a chat died on its 404).
   When the model in use stops — a 404 or 402, a rate limit, an error, no first word, a stream that goes quiet, an
   empty answer — the work passes to the next model, and text already written is continued, not restarted (the
   Continue.dev pattern). Each refusal teaches the router: removed models are skipped for a day, rate-limited ones
   for as long as the provider said, and every answer updates that model's record of success and speed.
   Order of trust: Kilo's free routes (strongest, through the hosted gateway or the bridge), OVHcloud, LLM7,
   Pollinations' anonymous endpoint, a small model on this machine; the community and volunteer gateways last and
   only when switched on. */
const KL45_ID='auto/free';
const KL45_MAX_HOPS=8;
/* how long a model may take to show a first sign of life, go quiet after it, or answer whole (no stream) */
const KL45_WAIT={first:25e3,idle:30e3,whole:75e3,queue:45e3};
let KL45=Object.assign({syncedAt:0,lists:{},on:{vexa:false,horde:false}},store.get('kl45',{}));
KL45.on=Object.assign({vexa:false,horde:false},KL45.on||{});
const saveKl45=()=>store.set('kl45',KL45);
let KL45H=store.get('kl45h',{},'object');
let KL45H_T=0;
const saveKl45h=()=>{clearTimeout(KL45H_T);KL45H_T=setTimeout(()=>store.set('kl45h',KL45H),1500);};
let KL45_LOG=[];
/* What is known about a model family: overall quality, coding, reasoning, speed (0–10), vision, a context guess.
   Measured answers move a model up or down from here (kl45Score). First match wins. */
const KL45_FAMILIES=[
  [/kilo-auto\/free/i,{q:8.6,code:8.5,reason:8.5,speed:7}],
  [/nemotron-3-ultra|nemotron3-ultra/i,{q:9.3,code:9,reason:9.5,speed:7}],
  [/qwen3\.5-397b/i,{q:9.1,code:8.9,reason:9.1,speed:6}],
  [/deepseek-v4\.1|deepseek-v4/i,{q:9,code:9.1,reason:8.9,speed:7}],
  [/gpt-6[-.]?luna|openai-fast/i,{q:8.4,code:8,reason:8,speed:8}],
  [/nemotron-3\.5-super/i,{q:8.7,code:8.4,reason:8.7,speed:7,vision:true}],
  [/gpt-oss-120b|gpt-oss:120b/i,{q:8.4,code:8.3,reason:8.7,speed:7}],
  [/ernie-5\.5/i,{q:8.2,code:7.8,reason:8.2,speed:7}],
  [/qwen3\.8-27b/i,{q:8.1,code:8.2,reason:8.1,speed:7}],
  [/nemotron-3\.5-lightning/i,{q:7.8,code:7.5,reason:7.6,speed:9}],
  [/qwen3\.6-27b/i,{q:7.8,code:8,reason:7.8,speed:7}],
  [/qwen3\.6-35b-a3b/i,{q:7.5,code:7.6,reason:7.6,speed:8}],
  [/gemma-4/i,{q:7.4,code:7,reason:7.2,speed:8,vision:true}],
  [/llama-3[._]3-70b|Meta-Llama-3_3-70B/i,{q:7.2,code:7,reason:7,speed:8}],
  [/mistral-small-3\.2/i,{q:7.1,code:7,reason:6.8,speed:8,vision:true}],
  [/nemotron.*(nano|omni)|nemotron3-nano/i,{q:7,code:6.8,reason:7.2,speed:8}],
  [/gpt-oss-20b|gpt-oss:20b|gpt-oss$/i,{q:7.1,code:7,reason:7.4,speed:8}],
  [/codestral/i,{q:6.6,code:8,reason:6,speed:9}],
  [/laguna/i,{q:6.8,code:7.6,reason:6.4,speed:3}],
  [/qwen3?-?vl|qwen2\.5-vl/i,{q:7,code:6,reason:6.6,speed:6,vision:true}],
  [/particle-1|flint/i,{q:6.5,code:6.2,reason:6.4,speed:7}],
  [/qwen3\.5-9b/i,{q:6.4,code:6.4,reason:6.4,speed:8}],
  [/mistral-nemo/i,{q:5.6,code:5.4,reason:5.2,speed:8}],
  [/lfm-3-1\.7b|0\.[5-9]b|1\.7b/i,{q:4.2,code:3.8,reason:3.8,speed:9}],
  [/^DeepAI$/i,{q:5,code:4.6,reason:4.6,speed:7}],
];
/* PURE. A model's profile from its id (and size in billions when the name says, for the unknown). */
function kl45Profile(id){
  const s=String(id||'');
  for(const [re,p] of KL45_FAMILIES)if(re.test(s))return Object.assign({vision:false},p);
  const b=modelParamsB(s.split('/').pop());
  const q=b==null?6:Math.max(3.5,Math.min(8.5,3.2+Math.log2(Math.max(0.5,b))*1.05));
  return{q,code:q-0.2,reason:q-0.2,speed:b!=null&&b>100?5:7,vision:/vl\b|vision|omni/i.test(s)};
}
/* PURE. What kind of work a request is, from its messages: code, reason, long, vision, quick or chat. */
function kl45Task(messages,o){
  const ms=Array.isArray(messages)?messages:[];
  const text=ms.map(m=>typeof m.content==='string'?m.content:Array.isArray(m.content)?m.content.map(x=>x&&x.text||'').join(' '):'').join('\n');
  const vision=ms.some(m=>Array.isArray(m.content)&&m.content.some(x=>x&&(x.type==='image_url'||x.type==='input_image')));
  const last=[...ms].reverse().find(m=>m.role==='user');
  const ask=last?(typeof last.content==='string'?last.content:''):text;
  const chars=text.length,json=!!(o&&o.response_format),tools=!!(o&&o.extra&&o.extra.tools);
  let kind='chat';
  if(vision)kind='vision';
  else if(chars>60000)kind='long';
  else if(/```|\b(function|class|def |const |import |bug|stack ?trace|exception|regex|sql|html|css|javascript|typescript|python|rust|refactor|implement|compile|code|script|api|endpoint|component)\b/i.test(ask)||/(code|build|agent|swe|studio|relay|forge)/i.test(String(o&&o.label||'')))kind='code';
  else if(/\b(prove|proof|why|reason|step[- ]by[- ]step|calculate|solve|math|logic|plan|analy[sz]e|compare|trade-?offs?|evaluate|design)\b/i.test(ask))kind='reason';
  else if(ask.length<160&&ms.length<=3)kind='quick';
  return{kind,chars,vision,json,tools};
}
/* PURE. How good a model is for this task right now. h = its record {n,ok,ms,cool,dead}; now = time. -1 = not now. */
function kl45Score(id,task,h,now){
  const r=h||{};
  if((r.dead&&r.dead>now)||(r.cool&&r.cool>now))return -1;
  const p=kl45Profile(id),t=task||{kind:'chat'};
  if(t.vision&&!p.vision)return -1;
  if(t.chars&&r.ctx&&t.chars/3.2>r.ctx*0.85)return -1;
  let s=t.kind==='code'?p.code*0.75+p.q*0.25:t.kind==='reason'?p.reason*0.75+p.q*0.25:t.kind==='quick'?p.q*0.5+p.speed*0.5:p.q*0.8+p.speed*0.2;
  /* the record: a model that has answered moves up, one that keeps failing moves down; slow ones lose a little */
  if(r.n){const rate=(r.ok||0)/r.n;s+=(rate-0.75)*Math.min(4,Math.sqrt(r.n));}
  if(r.ms){s-=Math.max(0,Math.min(1.5,(r.ms-8000)/20000));}
  if(t.kind==='quick'&&r.ms)s-=Math.min(1,r.ms/30000);
  return Math.round(s*100)/100;
}
/* PURE. The resting model (rate limit, silence — not a removed one) that will be free soonest. */
function kl45Soonest(cands,health,now){
  let best=null;(cands||[]).forEach(id=>{const r=(health||{})[id]||{};if(r.dead&&r.dead>now)return;const at=r.cool&&r.cool>now?r.cool:now;
    if(!best||at<best.at)best={id,at};});
  return best;
}
/* PURE. Candidates best first; a provider that just failed gives way so the next try is elsewhere. */
function kl45Order(task,cands,health,now,avoid){
  const H=health||{};
  const scored=(cands||[]).map(id=>({id,s:kl45Score(id,task,H[id],now)})).filter(x=>x.s>=0).sort((a,b)=>b.s-a.s||a.id.localeCompare(b.id));
  if(!avoid)return scored.map(x=>x.id);
  const away=scored.filter(x=>x.id.split('/')[0]!==avoid),same=scored.filter(x=>x.id.split('/')[0]===avoid);
  return away.concat(same).map(x=>x.id);
}
/* PURE. What a failure means for the router: which record to mark, until when, and whether it is the provider. */
function kl45Verdict(msg,now){
  const t=String(msg||''),T=now||0,code=+((t.match(/\bHTTP (\d{3})\b/)||[])[1]||0);
  /* how long the provider asked for ("retry after 20", "retry in 16 seconds", "try again in 7.66s") */
  const after=()=>{const m=t.match(/retry (?:in|after)\s*(\d+(?:\.\d+)?)\s*(ms|s|sec|seconds?|m|min|minutes?)?/i);
    if(m){const n=+m[1],u=(m[2]||'s').toLowerCase();return Math.max(5e3,Math.min(30*60e3,u==='ms'?n:u.startsWith('m')?n*60e3:n*1e3));}
    return (typeof freeCoolMs==='function'&&freeCoolMs(t))||90e3;};
  const removed={why:'removed',scope:'model',until:T+24*3600e3},paid={why:'paid only',scope:'model',until:T+24*3600e3},
    key={why:'wants a key',scope:'provider',until:T+60*60e3},rate={why:'rate limited',scope:'model',until:T+after()};
  /* the status code first: a 429 that mentions an API key is still a rate limit */
  if(code===429)return rate;
  if(code===404||code===410)return removed;
  if(code===402)return paid;
  if(code===401||code===403)return key;
  if(/does not exist|not found|no provider available|model_not_found|unknown model|invalid model|is not a valid model/i.test(t))return removed;
  if(/funded account|subscription|payment required|insufficient (credit|balance|funds)|requires? (a )?paid/i.test(t))return paid;
  if(/rate.?limit|too many|quota|allowance/i.test(t))return rate;
  if(/no first word|went quiet|stalled/i.test(t))return{why:'stalled',scope:'model',until:T+180e3};
  if(/empty answer|produced nothing/i.test(t))return{why:'empty',scope:'model',until:T+300e3};
  if(code===400||/context|too long|maximum.*tokens|unsupported|invalid_request/i.test(t))return{why:'refused this request',scope:'model',until:T+600e3};
  if(/api key|unauthori[sz]ed|forbidden|authentication/i.test(t))return key;
  return{why:'unavailable',scope:'model',until:T+120e3};
}
/* PURE. Is any keyless route usable? (providers as stored; bridgeOk = bridge or hosted gateway reachable) */
function kl45Avail(providers,bridgeOk,localCount){
  return (localCount||0)>0||(providers||[]).some(p=>p&&p.on&&p.anonymous&&!p.key&&(p.models||[]).length&&!(p.viaBridge&&!bridgeOk));
}
function kl45Has(){return kl45Avail(PROVIDERS,bridgeUp36(),kl45Local().length);}
function kl45Local(){
  const maxB=FREE.localMaxB!=null?FREE.localMaxB:9;
  return (typeof CATALOG!=='undefined'?CATALOG:[]).filter(m=>m&&m._local&&!FREE_NOT_CHAT.test(m.id)&&
    (()=>{const b=m._paramsB!=null?m._paramsB:modelParamsB(m.id);return b!=null&&b<=maxB;})()).map(m=>m.id);
}
/* Every concrete free model that could answer now (switched on, reachable, not known to be gone). */
function kl45Cands(){
  const out=[];
  PROVIDERS.forEach(p=>{if(!p||!p.on||!p.anonymous||p.key)return;if(p.viaBridge&&!bridgeUp36())return;
    if((p.id==='vexa'&&!KL45.on.vexa)||(p.id==='horde'&&!KL45.on.horde))return;
    (p.models||[]).forEach(m=>out.push(p.id+'/'+m));});
  return out.concat(kl45Local());
}
function kl45Rec(id){return KL45H[id]||(KL45H[id]={n:0,ok:0,ms:0});}
const KL45_RATE={};
function kl45Mark(id,v){
  if(v.why==='rate limited'){const pid=id.split('/')[0],now=Date.now(),r=KL45_RATE[pid]=(KL45_RATE[pid]||[]).filter(t=>now-t<20e3);r.push(now);
    if(r.length>=2)v=Object.assign({},v,{scope:'provider',until:Math.max(v.until,now+60e3)});}
  if(v.scope==='provider'){const pid=id.split('/')[0];kl45Cands().filter(x=>x.split('/')[0]===pid).forEach(x=>{const r=kl45Rec(x);r.cool=v.until;r.why=v.why;});}
  else{const r=kl45Rec(id);if(v.why==='removed'||v.why==='paid only')r.dead=v.until;else r.cool=v.until;r.why=v.why;}
  const r=kl45Rec(id);r.n++;saveKl45h();
}
function kl45Good(id,ms){const r=kl45Rec(id);r.n++;r.ok++;r.ms=r.ms?Math.round(r.ms*0.7+ms*0.3):Math.round(ms);delete r.cool;delete r.why;saveKl45h();}
/* PURE. The prompt that hands written text to the next model. */
function kl45Continue(partial){
  const tail=String(partial||'').trim().split(/\s+/).slice(-6).join(' ');
  return 'Your previous reply was cut off mid-way. Continue it from exactly the point where it stops, as if you had written it. '+
    'Begin your reply with these last words of it, exactly as they are: "'+tail+'" — then carry straight on. '+
    'Do not repeat anything before them, do not start over, do not mention the interruption.\n\n--- the reply so far ends with ---\n'+String(partial||'').slice(-1500);
}
/* PURE. Join a continuation to the text before it: the restated words at the seam are merged; when the model did not
   restate them, a space goes between two words (a stream stops at a token, and tokens rarely split a word). */
function kl45Join(a,b){
  const A=String(a||''),B0=String(b||'');
  const B=B0.replace(/^\s*["“]?/,'');
  for(let k=Math.min(400,A.length,B.length);k>=8;k--){const seam=B.slice(0,k);if(A.endsWith(seam)||A.trimEnd().endsWith(seam.trimEnd()))return A.trimEnd().endsWith(seam.trimEnd())&&!A.endsWith(seam)?A.trimEnd()+B.slice(seam.trimEnd().length):A+B.slice(k);}
  const lead=B0.match(/^\s*/)[0];
  if(lead)return A+(/\s$/.test(A)?B0.slice(lead.length):(/\n/.test(lead)?'\n':' ')+B0.slice(lead.length));
  return A+(/[\w,.;:!?)]$/.test(A)&&/^[\w(]/.test(B0)?' ':'')+B0;
}
/* Timing for one attempt: first sign of life (a word or a thought) and silence after it. */
function kl45Watch(ctl,noStream){
  const st={first:false,last:Date.now(),why:''};
  const firstMs=noStream?KL45_WAIT.whole:KL45_WAIT.first,idleMs=noStream?KL45_WAIT.whole:KL45_WAIT.idle;
  const t=setInterval(()=>{const q=Date.now()-st.last;
    if(!st.first&&q>firstMs){st.why='no first word in '+Math.round(firstMs/1000)+' s';ctl.abort();}
    else if(st.first&&q>idleMs){st.why='went quiet for '+Math.round(idleMs/1000)+' s';ctl.abort();}},1000);
  return{tick(){st.first=true;st.last=Date.now();},stop(){clearInterval(t);},get why(){return st.why;}};
}
async function kl45Run(a,onUpdate,signal,label){
  const task=kl45Task(a.messages,Object.assign({label},a));
  const from=a.model&&a.model!==KL45_ID?a.model:'';
  const tried=[],hops=[];let partial='',avoid='',lastErr=null,waited=0;
  const canContinue=!task.json&&!task.tools;
  for(let hop=0;hop<KL45_MAX_HOPS;hop++){
    const now=Date.now();
    const order=kl45Order(task,kl45Cands().filter(x=>!tried.includes(x)),KL45H,now,avoid);
    /* skip a model whose provider has no free slot this minute, unless nothing else is left */
    const slotOf=m=>{const p=providerFor(m);return p&&p.rpm?freeSlotWait(FREE_CALLS[p.rpmPer==='model'?m:p.id],p.rpm,now):0;};
    let m=order.find(x=>slotOf(x)===0)||order[0];
    if(!m){
      const soon=kl45Soonest(kl45Cands().filter(x=>!tried.includes(x)||hops.some(h=>h.model===x&&/rate|stalled/.test(h.why))),KL45H,now);
      if(soon&&soon.at-now<=KL45_WAIT.queue&&waited+(soon.at-now)<=KL45_WAIT.queue){
        const ms=Math.max(500,soon.at-now);waited+=ms;
        try{toast('Every free model is busy — waiting '+Math.ceil(ms/1000)+' s for '+soon.id.split('/').pop(),Math.min(ms,6000));}catch(_){}
        await new Promise((res,rej)=>{const t=setTimeout(res,ms);if(signal)signal.addEventListener('abort',()=>{clearTimeout(t);rej(new DOMException('Aborted','AbortError'));},{once:true});});
        const i=tried.indexOf(soon.id);if(i>=0)tried.splice(i,1);hop--;continue;
      }
      break;
    }
    tried.push(m);
    const prov=providerFor(m);
    const msgs=partial&&canContinue?(a.messages||[]).concat([{role:'assistant',content:partial},{role:'user',content:kl45Continue(partial)}]):a.messages;
    const ctl=new AbortController();const stopOuter=()=>ctl.abort();
    if(signal){if(signal.aborted)throw new DOMException('Aborted','AbortError');signal.addEventListener('abort',stopOuter,{once:true});}
    const w=kl45Watch(ctl,!!(prov&&(prov.noStream||prov.horde)));
    const t0=Date.now();let seen='';const hold={acc:null};
    try{
      await freeSlot(m,ctl.signal);
      const call=/^horde\//.test(m)?hordeChat45:streamChat45;
      const acc=await call(Object.assign({},a,{model:m,messages:msgs,_hold:hold}),(x,done)=>{
        const c=String(x&&x.content||''),th=String(x&&(x.reasoningPlain||x.reasoning||'')||'');
        if(c.length+th.length>0)w.tick();seen=c;
        if(onUpdate)onUpdate(partial&&canContinue?Object.assign({},x,{content:kl45Join(partial,c)}):x,done);},ctl.signal,label);
      w.stop();
      const hasCalls=acc&&acc.toolCalls&&acc.toolCalls.some(Boolean);
      if(!String(acc&&acc.content||'').trim()&&!hasCalls)throw new Error('empty answer');
      kl45Good(m,Date.now()-t0);
      if(partial&&canContinue)acc.content=kl45Join(partial,acc.content);
      acc.freeModel=m;acc.freeFrom=from||KL45_ID;acc.handoffs=hops;
      if(hops.length){acc.fellBackFrom=hops[0].model;}
      KL45_LOG.unshift({ts:Date.now(),model:m,task:task.kind,hops:hops.length});if(KL45_LOG.length>40)KL45_LOG.length=40;
      return acc;
    }catch(e){
      w.stop();
      if(signal&&signal.aborted)throw e;
      const why=w.why||String(e&&e.message||e);
      const v=kl45Verdict(why,Date.now());kl45Mark(m,v);
      hops.push({model:m,why:v.why,detail:why.slice(0,120)});lastErr=e;
      avoid=v.scope==='provider'||v.why==='rate limited'?m.split('/')[0]:'';
      const got=String(hold.acc&&hold.acc.content||seen||'');
      if(canContinue&&got.trim().length>40)partial=partial?kl45Join(partial,got):got;
      logEvent('free-route',{from:m,to:'next',why:v.why+': '+why.slice(0,80)});
      try{comm(m,'auto/free','[handing off] '+v.why,'fallback');}catch(_){}
    }finally{if(signal)signal.removeEventListener('abort',stopOuter);}
  }
  const list=hops.map(h=>h.model.split('/').pop()+' ('+h.why+')').join(', ');
  throw new Error(hops.length?'Every free model was unavailable for this request: '+list+'. Try again in a minute, or add a key in Settings.'
    :'No free model can run right now — switch on a free provider in Settings, or connect Ollama.'+(lastErr?' ('+String(lastErr.message||lastErr)+')':''));
}
/* ── Live lists. Each free provider says what it serves; that list, filtered to what answers without a key, IS the
   menu. A model a provider drops disappears here the next time the list is read (and at once, when it 404s). ── */
const KL45_SYNC_MS=6*3600e3;
/* PURE. The free chat models in a provider's /models reply. */
function kl45Rows(pid,data){
  let rows=Array.isArray(data)?data:(data&&(data.data||data.models))||[];
  /* Vexa lists 21 models but answered only its default on 28 Nov 2026 ("No provider available" for the rest) */
  if(pid==='vexa'&&data&&!Array.isArray(data))rows=data.defaults&&data.defaults.text?[{id:String(data.defaults.text)}]:[];
  const notChat=/whisper|tts|stable-diffusion|sdxl|solaria|guard|translate|summari[sz]e|bge-|embed|rerank|clip|image|vision-only/i;
  const out=[];
  rows.forEach(m=>{
    if(!m)return;const id=String(typeof m==='string'?m:(m.id||m.name||'')).replace(/^models\//,'');if(!id||notChat.test(id))return;
    if(pid==='llm7'&&(m.model_type&&m.model_type!=='chat'||m.usage_based_only===true||m.tier&&m.tier!=='turbo'))return;
    if(pid==='kilo'&&!(/:free$/.test(id)||id==='kilo-auto/free'))return;
    if(pid==='pollen'&&m.tier&&m.tier!=='anonymous')return;
    /* OVH prices every model for keyed use and serves all of them on the anonymous tier, so price says nothing here */
    out.push({id,ctx:m.context_length||m.context_window||(m.context_length===0?null:null)||null,vision:!!(m.architecture&&(m.architecture.input_modalities||[]).includes('image'))||m.vision===true});
  });
  return out;
}
async function kl45Get(url,viaBridge){
  if(!viaBridge){const r=await fetch(url,{signal:deadline(DL_API)});if(!r.ok)throw new Error('HTTP '+r.status);return r.json();}
  if(typeof gatewayUp37==='function'&&gatewayUp37()&&gatewayAllows37(url)){
    const r=await fetch(location.origin+'/api/proxy?url='+encodeURIComponent(url),{signal:deadline(DL_API)});if(!r.ok)throw new Error('HTTP '+r.status);return r.json();}
  if(typeof BRIDGE_INFO!=='undefined'&&BRIDGE_INFO){const r=await bridgePost('/proxy',{url,method:'GET',headers:{}});
    if(typeof r!=='string')return r;const rep=repairJson(r);if(!rep.ok)throw new Error('not JSON');return rep.value;}
  throw new Error('needs the bridge or the hosted gateway');
}
async function kl45Sync(force){
  if(!force&&Date.now()-(KL45.syncedAt||0)<KL45_SYNC_MS){kl45Apply();return KL45.lists;}
  const jobs=PROVIDERS.filter(p=>p&&p.anonymous&&!p.key&&p.listUrl!==false).map(async p=>{
    const url=p.listUrl||(p.base.replace(/\/$/,'')+'/models');
    try{const rows=kl45Rows(p.id,await kl45Get(url,!!p.viaBridge));if(rows.length)KL45.lists[p.id]={at:Date.now(),rows};}
    catch(e){KL45.lists[p.id]=Object.assign({},KL45.lists[p.id]||{},{err:String(e&&e.message||e).slice(0,120),errAt:Date.now()});}
  });
  await Promise.all(jobs);KL45.syncedAt=Date.now();saveKl45();kl45Apply();
  return KL45.lists;
}
/* The live list replaces the shipped one; models it has never heard of, or that answered "does not exist", go. */
function kl45Apply(){
  let changed=false;const now=Date.now();
  PROVIDERS.forEach(p=>{
    if(!p||!p.anonymous||p.key)return;
    const L=KL45.lists[p.id];
    const live=L&&L.rows&&L.rows.length&&now-L.at<7*24*3600e3?L.rows.map(r=>r.id):null;
    let next=(live||p.models||[]).filter(m=>{const r=KL45H[p.id+'/'+m];return !(r&&r.dead&&r.dead>now);});
    if(live&&L)L.rows.forEach(r=>{if(r.ctx){kl45Rec(p.id+'/'+r.id).ctx=r.ctx;}});
    if(JSON.stringify(next)!==JSON.stringify(p.models||[])){p.models=next;p.synced=[];changed=true;}
  });
  if(changed){saveProviders();rebuildProviderModels();}
}
/* The router's own line in every model list. */
const KL45_ROW={id:KL45_ID,name:'Auto · free — the best free model for each task, handed on when one is busy',_auto:true,
  context_length:null,pricing:{prompt:'0',completion:'0'},top_provider:{max_completion_tokens:null},
  supported_parameters:['temperature','top_p','max_tokens','stop','response_format']};
/* A step marked as code only when it is code. An unlabelled fence (a file tree, a diagram, a sample) used to run as
   JavaScript and fail with "Invalid or unexpected token". PURE. */
function swe45IsCode(lang,body){
  if(lang)return true;
  const b=String(body||'');
  if(/\b(submit|print)\s*\(|\bfs\.(read|write|ls|rm|exists)\s*\(|^\s*(const|let|var|await|for|if|function|return)\b/m.test(b))return true;
  try{new (Object.getPrototypeOf(async function(){}).constructor)(b);return /[;(){}=]/.test(b);}catch(_){return false;}
}
function renderFree45(){
  const el=$('#free45');if(!el)return;
  const now=Date.now(),c=kl45Cands();
  const groups={},ranked=kl45Order({kind:'chat'},c,{},now).concat(c.filter(x=>kl45Score(x,{kind:'chat'},{},now)<0));
  ranked.forEach(id=>{const pid=id.split('/')[0];(groups[pid]=groups[pid]||[]).push(id);});   // best first in each provider
  const state=id=>{const r=KL45H[id]||{};return r.dead>now?'<span class="pill bad">gone · '+esc(r.why||'')+'</span>':r.cool>now?'<span class="pill warn">resting '+Math.ceil((r.cool-now)/60000)+' min · '+esc(r.why||'')+'</span>':r.n?'<span class="pill good">'+(r.ok||0)+'/'+r.n+' answered'+(r.ms?' · '+(r.ms/1000).toFixed(1)+' s':'')+'</span>':'';};
  const t=kl45Task([{role:'user',content:'hello'}]);
  const best=kl45Order(Object.assign(t,{kind:'chat'}),c,KL45H,now).slice(0,3);
  el.innerHTML=`<p class="help">Lists read live from each provider ${KL45.syncedAt?Math.round((now-KL45.syncedAt)/60000)+' min ago':'— not yet'} ·
      ${c.length} free models can answer now · first choices for a chat: ${best.map(x=>'<span class="mono">'+esc(x)+'</span>').join(', ')||'none'}</p>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin:6px 0"><button class="btn ghost small" type="button" id="free45-sync">Read the lists again</button>
      <label class="chip"><input type="checkbox" id="free45-vexa" ${KL45.on.vexa?'checked':''} style="margin:0"> Vexa community gateway (your text passes through a third party)</label>
      <label class="chip"><input type="checkbox" id="free45-horde" ${KL45.on.horde?'checked':''} style="margin:0"> AI Horde volunteers (slow; volunteers' machines see the text)</label></div>
    ${Object.entries(groups).map(([pid,ids])=>{const p=providerById(pid)||{label:pid};return `<details class="dd"><summary>${esc((p.label||pid).split(' — ')[0])} · ${ids.length}</summary><div class="ddb">${ids.map(id=>`<div class="row" style="gap:8px;align-items:center;margin:3px 0"><span class="mono" style="flex:1 1 220px">${esc(id.slice(pid.length+1))}</span>${state(id)}</div>`).join('')}</div></details>`;}).join('')}`;
  const s=$('#free45-sync');if(s)s.onclick=async()=>{s.disabled=true;s.textContent='Reading…';await kl45Sync(true);renderFree45();};
  const v=$('#free45-vexa');if(v)v.onchange=()=>{KL45.on.vexa=v.checked;saveKl45();renderFree45();};
  const h=$('#free45-horde');if(h)h.onchange=()=>{KL45.on.horde=h.checked;saveKl45();renderFree45();};
}
/* AI Horde: crowdsourced, anonymous key "0000000000" (its documented free use), asynchronous: submit, then poll. */
async function hordeChat45(a,onUpdate,signal){
  const name=String(a.model).slice('horde/'.length);
  const txt=m=>typeof m.content==='string'?m.content:Array.isArray(m.content)?m.content.map(x=>x&&x.text||'').join(' '):'';
  const msgs=chatWithSystem(a.messages||[],a.system);
  const prompt=msgs.map(m=>(m.role==='system'?'### System:\n':m.role==='user'?'### User:\n':'### Assistant:\n')+txt(m)).join('\n\n').slice(-12000)+'\n\n### Assistant:\n';
  const H={'Content-Type':'application/json',apikey:'0000000000','Client-Agent':'glassbox-jet:45:anonymous'};
  const r=await fetch('https://aihorde.net/api/v2/generate/text/async',{method:'POST',headers:H,signal,
    body:JSON.stringify({prompt,params:{max_length:Math.max(16,Math.min(512,a.maxTokens||400)),max_context_length:4096,stop_sequence:['### User:','### System:']},models:[name]})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok||!j.id)throw new Error('HTTP '+r.status+': '+String(j.message||'AI Horde did not accept the request').slice(0,200));
  const acc=accInit();acc.model=a.model;const t0=performance.now();
  try{
    for(;;){
      await new Promise((res,rej)=>{const t=setTimeout(res,2500);signal&&signal.addEventListener('abort',()=>{clearTimeout(t);rej(new DOMException('Aborted','AbortError'));},{once:true});});
      const s=await (await fetch('https://aihorde.net/api/v2/generate/text/status/'+j.id,{signal})).json();
      if(s.faulted)throw new Error('AI Horde: the volunteer worker failed');
      if(onUpdate){acc.reasoningPlain='queue position '+(s.queue_position||0)+(s.wait_time?' · about '+s.wait_time+' s':'');onUpdate(acc,false);}
      if(s.done){acc.reasoningPlain='';acc.content=String((s.generations&&s.generations[0]&&s.generations[0].text)||'').replace(/\n*### (User|System):[\s\S]*$/,'').trim();
        acc.ttft=acc.elapsed=performance.now()-t0;acc.finishReason='stop';acc.cost=0;onUpdate&&onUpdate(acc,true);return acc;}
    }
  }catch(e){if(signal&&signal.aborted)fetch('https://aihorde.net/api/v2/generate/text/status/'+j.id,{method:'DELETE',signal:deadline(DL_API)}).catch(()=>{});throw e;}
}
