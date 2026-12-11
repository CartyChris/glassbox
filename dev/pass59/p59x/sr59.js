/* ═══════════════════ PASS 59 — AUTO · SMART (one entry in every model list that picks the model for each message) ═══════════════════
   It reads the request (kind of work, length, pictures, how hard it looks), then picks among the models the person already
   uses — their primary, builder and architect, the models of their chat modes, any they add here, the free route, and a
   small model on this device. It never spends on a model nobody chose. Hard work goes to the strongest, small talk to the
   cheapest that is good enough, and a conversation too long for a model is not given to it. The choice is made BEFORE
   anything is generated: 2026 measurements found that beats answering small first and escalating, on four of five sets.
   An answer that came back empty, refused, or not the JSON that was asked for goes once to the next model. Each outcome
   is remembered per kind of work. */
const SR59_ID='auto/smart';
const SR59_DEF={extra:[],rec:{}};
let SR59=Object.assign({},SR59_DEF,store.get('sr59',{}));
if(!SR59.rec||typeof SR59.rec!=='object')SR59.rec={};if(!Array.isArray(SR59.extra))SR59.extra=[];
let SR59_T=0;const saveSr59=()=>{clearTimeout(SR59_T);SR59_T=setTimeout(()=>store.set('sr59',SR59),600);};
const SR59_COOL=new Map();let SR59_LAST=null;
const SR59_ROW={id:SR59_ID,name:'Auto · smart — picks the right one of your models for each message, and says why',_auto:true,
  context_length:null,pricing:{prompt:'0',completion:'0'},top_provider:{max_completion_tokens:null},supported_parameters:['temperature','top_p','max_tokens','stop','response_format']};
/* PURE. How hard a request looks, 0–10. */
function sr59Hard(ask,kind,chars){
  const s=String(ask||'');let h=kind==='quick'?1:kind==='chat'?(s.trim().length<40?1:3):5;   // "ok thanks" is not a job for the big model
  if(/\b(prove|proof|derive|architect(?:ure)?|refactor|debug|race condition|concurren|optimi[sz]e|security|audit|trade-?offs?|from scratch|step[- ]by[- ]step|complete (?:app|game|site)|whole (?:app|site|project)|plan)\b/i.test(s))h+=2.5;
  if(/\b(fix|bug|error|stack ?trace|algorithm|regex|sql|simulate|compare|evaluate)\b/i.test(s))h+=1;
  if((s.match(/^\s*(?:[-*]|\d+[.)])\s/gm)||[]).length>=3)h+=1;
  if(s.length>1500)h+=1;if(chars>30000)h+=1;
  if(/\b(quick(?:ly)?|short|one (?:word|line|sentence)|just|simply|briefly|translate|spell|rename|format)\b/i.test(s)&&s.length<400)h-=1.5;
  return Math.max(0,Math.min(10,h));
}
/* PURE. Score one model for a task. row={id,tier,pin,pout,ctx,vision,free,local}; rec={kind:{n,ok,ms}}. -1 = cannot. */
function sr59Score(row,t,rec){
  if(t.vision&&!row.vision)return -1;
  if(row.ctx&&t.chars/3.6+1500>row.ctx*0.9)return -1;
  const Q={frontier:9.6,strong:8.6,mid:7.2,weak:5.2}[row.tier]||7,q=row.q!=null?row.q:Q;
  const price=row.free?10:Math.max(0,10-2.4*Math.log10(1+(row.pout||0)*1e6+(row.pin||0)*3e6));
  const speed=row.local?5:{frontier:5.5,strong:7,mid:8.5,weak:8.5}[row.tier]||7;
  const w=Math.max(0.3,Math.min(0.95,0.3+t.hard*0.085));          // the harder, the more quality counts over price and speed
  let s=q*w+(price*0.65+speed*0.35)*(1-w);
  if(q<4+t.hard*0.45)s-=(4+t.hard*0.45-q)*1.2;                    // not good enough for this, however cheap
  const r=rec&&rec[t.kind];if(r&&r.n)s+=((r.ok+1)/(r.n+2)-0.7)*Math.min(3,Math.sqrt(r.n));
  return Math.round(s*100)/100;
}
/* PURE. The models for a task, best first. */
function sr59Order(t,rows,recs,cool,now){
  return rows.map(r=>({id:r.id,row:r,s:(cool&&cool[r.id]>now)?-1:sr59Score(r,t,(recs||{})[r.id])})).filter(x=>x.s>=0).sort((a,b)=>b.s-a.s||a.id.localeCompare(b.id));
}
/* PURE. Why this one, in a few words. */
function sr59Why(t,row){
  const k={code:'coding',reason:'reasoning',long:'a long conversation',vision:'a picture',quick:'a quick question',chat:'a conversation'}[t.kind]||t.kind;
  const how=t.hard>=6.5?'hard ':t.hard<=2?'easy ':'';
  return (how&&t.kind!=='quick'?how:'')+k+' → '+(row.local?'on this device':row.free?'free':row.tier==='frontier'?'your strongest':row.tier==='strong'?'a strong model':'a fast, cheap one');
}
/* PURE. Is this answer unusable? '' = fine. */
function sr59Bad(acc,o){
  const c=String(acc&&acc.content||'').trim();
  if(acc&&acc.toolCalls&&acc.toolCalls.some(Boolean))return'';
  if(!c)return'empty';
  if(o&&o.response_format&&/json/.test(String(o.response_format.type||''))){try{JSON.parse(c.replace(/^```(?:json)?\s*|\s*```$/g,''));}catch(_){return'not the JSON that was asked for';}}
  if(c.length<260&&/^(i['’]?m sorry,? but|sorry,? (?:but )?i|i (?:can(?:no|['’])t|am unable to|['’]m unable to|won['’]t be able to))\b/i.test(c)&&!/\b(because|instead|however)\b/i.test(c))return'refused';
  return'';
}
function sr59Pool(){
  const ids=[settings.primaryModel,settings.archModel,settings.buildModel,typeof ASST!=='undefined'&&ASST.model].concat(Object.values(typeof ASST!=='undefined'&&ASST.perMode||{}).map(p=>p&&p.model),SR59.extra,
    cs55Here()?cs55Models().map(m=>'claudeai/'+m[0]):[],kl45Local().slice(0,1),dev47Ready().slice(0,1));
  if(kl45Has())ids.push(KL45_ID);
  return [...new Set(ids.filter(Boolean))].filter(m=>{try{return m!==SR59_ID&&!isBridge(m)&&!/^unkernel\//.test(m)&&modelRunnable(m);}catch(_){return false;}});
}
function sr59Row(id){
  const m=CATMAP.get(id)||{},local=lr48Local(id),free=id===KL45_ID||local||!!m._device||(!priceIn(id)&&!priceOut(id)&&!!(m.pricing||PROVIDERS.some(p=>p&&p.anonymous&&id.startsWith(p.id+'/'))));
  const cs={'claudeai/claude-opus-5-5':'frontier','claudeai/claude-fable-5-2':'frontier','claudeai/claude-sonnet-5-5':'strong','claudeai/claude-haiku-5-5':'mid'}[id];
  const row={id,tier:cs||(local?'weak':modelTier(id)),pin:priceIn(id),pout:priceOut(id),ctx:id===KL45_ID?64000:cx59Window(id).known?cx59Window(id).win:0,local,free,
    vision:typeof canSee59==='function'?canSee59(id):false};
  if(id===KL45_ID)row.q=8;
  return row;
}
/* can it look at pictures? */
function canSee59(id){const m=CATMAP.get(id),a=m&&m.architecture;return !!(a&&(a.input_modalities||[]).includes('image'))||/claude|gpt-4o|gpt-[56]|gemini|vl\b|vision|llava|gemma-[34]/i.test(id);}
function sr59Task(a,label){const t=kl45Task(a.messages,Object.assign({label},a));const u=[...(a.messages||[])].reverse().find(m=>m.role==='user');t.hard=sr59Hard(cx59Text(u),t.kind,t.chars);return t;}
function sr59Pick(a,label){const t=sr59Task(a,label),now=Date.now(),cool=Object.fromEntries(SR59_COOL);let o=sr59Order(t,sr59Pool().map(sr59Row),SR59.rec,cool,now);
  if(!o.length)o=sr59Order(t,sr59Pool().map(sr59Row),SR59.rec,{},now);return{t,o};}
function sr59Note(id,kind,ok,ms){const r=SR59.rec[id]||(SR59.rec[id]={}),k=r[kind]||(r[kind]={n:0,ok:0,ms:0});k.n++;if(ok)k.ok++;if(ms)k.ms=Math.round(k.ms?k.ms*0.7+ms*0.3:ms);saveSr59();}
async function sr59Run(a,onUpdate,signal,label){
  const {t,o}=sr59Pick(a,label);
  if(!o.length)throw new Error('Auto · smart has no model to use — pick a primary model, or switch on a free provider');
  const tries=[];let best=null,err=null;
  for(const x of o.slice(0,3)){
    if(signal&&signal.aborted)throw new DOMException('Aborted','AbortError');
    const why=sr59Why(t,x.row),t0=performance.now();
    SR59_LAST={model:x.id,why,tries:tries.slice(),at:Date.now()};
    try{
      const acc=await streamChat0(Object.assign({},a,{model:x.id}),onUpdate,signal,label);
      const bad=sr59Bad(acc,a);sr59Note(x.id,t.kind,!bad,performance.now()-t0);
      acc.smart={model:x.id,why,tries:tries.slice()};if(!acc.freeModel)acc.freeModel=x.id;
      if(!bad)return acc;
      tries.push({model:x.id,why:bad});if(!best||String(acc.content||'').length>String(best.content||'').length)best=acc;
      try{comm(x.id,SR59_ID,'[moving on] '+bad,'fallback');}catch(_){}
    }catch(e){
      if(signal&&signal.aborted)throw e;
      err=e;tries.push({model:x.id,why:String(e&&e.message||e).slice(0,120)});sr59Note(x.id,t.kind,false,0);SR59_COOL.set(x.id,Date.now()+60e3);
      logEvent('smart-route',{from:x.id,why:String(e&&e.message||e).slice(0,100)});
    }
  }
  if(best){best.smart.tries=tries;return best;}
  throw new Error('Auto · smart tried '+tries.map(x=>x.model.split('/').pop()+' ('+x.why+')').join(', then '));
}
