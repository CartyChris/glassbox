/* ═══════════════════ PASS 52 — the S1 Harness inside GlassBox, LLMs as S1 models, and the Decision Lab ═══════════════════
   · S1 Harness tab: the S1 Harness Mobile app, whole and unmodified apart from two extra providers in its list — "GlassBox"
     (any GlassBox model, for its S1 and S2 roles) and "GlassBox as an S1" (its /v1/decisions protocol, answered by any
     GlassBox model). The frame's calls to https://glassbox.invalid/ never reach a network: a tiny shim hands them to this page,
     which answers chat completions with streamComplete and decisions with s1Decide52, then records every decision.
   · LLMs as S1 models: s1Decide52 gives any chat model the S1 contract — one label per question, calibrated confidence, JSON
     only — through S1H52.sys (editable in the Decision Lab), and s1Parse52 holds whatever comes back to the question's own
     options, levels or yes/no.
   · Decision Lab: golden traces for decisions. Any recorded decision can become a golden item (its expected answer editable);
     running the golden set against a model scores agreement, latency, cost and calibration, and compares with the last run
     using a noise band, so a model swap or an instruction change is judged on evidence, not on a feeling. */
const S1H52_SYS='You are a System-1 decision model: fast, terse and calibrated. For each question about the input you give exactly ONE answer and nothing else — no reasoning, no prose. '+
  'Choice questions: answer with one of the listed option names, spelled exactly. Score questions: answer with the index of one level. Yes/no questions: answer with the probability of yes, from 0 to 1. '+
  'Give every answer a confidence from 0 to 1 that matches how often you would be right. If steering from the person is included, follow it. '+
  'Reply with JSON only: {"answers":{"<question id>":{"choice":"<option name>","confidence":0.0}}} — use "score" for score questions and "yes" for yes/no questions.';
let S1H52=Object.assign({model:'',chatModel:'',sys:'',answered:0},store.get('s1h52',{}));
const saveS1h52=()=>store.set('s1h52',{model:S1H52.model||'',chatModel:S1H52.chatModel||'',sys:S1H52.sys||'',answered:S1H52.answered||0});
let DL52=Object.assign({log:[],golden:[],runs:[]},store.get('declab52',{}));
const saveDl52=()=>{DL52.log=DL52.log.slice(-300);DL52.runs=DL52.runs.slice(-20);store.set('declab52',DL52);};
const s1hModel52=()=>S1H52.model||(typeof primaryModel==='function'?primaryModel():'')||KL45_ID;
/* PURE. The prompt lines for a decisions request's questions. */
function s1Lines52(questions){
  return (questions||[]).map(q=>q.type==='choice'?`${q.id} [choice] ${q.question}\n  options: ${(q.options||[]).map(o=>o.name+(o.description?' ('+o.description+')':'')).join(' | ')}`
    :q.type==='score'?`${q.id} [score 0-${(q.levels||[]).length-1}] ${q.question}\n  levels: ${(q.levels||[]).map((l,i)=>i+'='+l).join(', ')}`
    :`${q.id} [yes_no] ${q.question}${q.yes?' (yes means: '+q.yes+')':''}${q.no?' (no means: '+q.no+')':''}`).join('\n');
}
/* PURE. A model's reply held to each question's own answers: a choice must be one of the options (by name, letter or number,
   case-insensitive), a score one of the levels, yes/no a probability. Unanswerable questions are left out (the caller says so). */
function s1Parse52(text,questions){
  let j=null;const t=String(text||'').replace(/<think>[\s\S]*?<\/think>/g,'');
  try{j=JSON.parse(t);}catch(_){const a=t.indexOf('{'),b=t.lastIndexOf('}');if(a>=0&&b>a)try{j=JSON.parse(t.slice(a,b+1));}catch(_){}}
  const src=(j&&j.answers)||j||{},out={};
  (questions||[]).forEach((q,qi)=>{
    let a=src[q.id];if(a==null&&Array.isArray(src))a=src[qi];if(a==null)return;
    if(typeof a!=='object')a=q.type==='choice'?{choice:a}:q.type==='score'?{score:a}:{yes:a};
    const conf=a.confidence!=null&&isFinite(+a.confidence)?Math.max(0,Math.min(1,+a.confidence)):null;
    if(q.type==='choice'){const opts=(q.options||[]).map(o=>o.name),raw=String(a.choice!=null?a.choice:(a.answer!=null?a.answer:'')).trim();
      let name=opts.find(o=>o.toLowerCase()===raw.toLowerCase());
      if(!name&&/^[A-Z]$/i.test(raw))name=opts['ABCDEFGHIJKLMNOPQRSTUVWXYZ'.indexOf(raw.toUpperCase())];
      if(!name&&/^\d+$/.test(raw))name=opts[+raw]||opts[+raw-1];
      if(!name)name=opts.find(o=>raw.toLowerCase().includes(o.toLowerCase()));
      if(name)out[q.id]={choice:name,confidence:conf};}
    else if(q.type==='score'){const n=Math.round(+(a.score!=null?a.score:a.answer));if(isFinite(n))out[q.id]={score:Math.max(0,Math.min((q.levels||[]).length-1,n)),confidence:conf};}
    else{let p=a.yes!=null?a.yes:(a.probability!=null?a.probability:a.answer);if(typeof p==='string')p=/^y/i.test(p)?(conf!=null?conf:0.9):/^n/i.test(p)?1-(conf!=null?conf:0.9):+p;
      if(typeof p==='boolean')p=p?0.9:0.1;if(isFinite(+p))out[q.id]={probabilities:{yes:Math.max(0,Math.min(1,+p))},confidence:conf};}
  });
  return out;
}
/* Any GlassBox model acting as an S1. req: {input, questions}. → {answers, usage, ms, model, cost, missing} */
async function s1Decide52(req,model,signal){
  const m=model||s1hModel52(),t0=performance.now(),qs=req.questions||[];
  const inp=typeof req.input==='string'?req.input:JSON.stringify(req.input||{});
  const acc=await streamComplete({model:m,messages:[{role:'system',content:S1H52.sys||S1H52_SYS},
    {role:'user',content:'INPUT:\n'+inp.slice(0,6000)+'\n\nQUESTIONS:\n'+s1Lines52(qs)}],maxTokens:Math.min(1200,120+qs.length*60),temperature:0,
    response_format:{type:'json_object'},_view:'sharness',noCache:false},null,signal,'s1-decide');
  const answers=s1Parse52(acc.content,qs),missing=qs.filter(q=>!answers[q.id]).map(q=>q.id);
  return{answers,usage:acc.usage||null,ms:Math.round(performance.now()-t0),model:acc.freeModel||m,cost:acc.cost||0,missing};
}
/* PURE. One answer as a comparable value: the option name, the score index, or yes/no. */
function s1Value52(q,a){if(!a)return null;return q.type==='choice'?a.choice:q.type==='score'?a.score:(a.probabilities&&a.probabilities.yes>=0.5?'yes':'no');}
function dl52Record(src,req,res){
  const inp=typeof req.input==='string'?req.input:JSON.stringify(req.input||{});
  (req.questions||[]).forEach(q=>{const a=res.answers[q.id];
    DL52.log.push({id:uid(),ts:nowISO(),src,model:res.model,input:inp.slice(0,2000),question:{id:q.id,type:q.type,question:String(q.question||'').slice(0,500),options:q.options,levels:q.levels,yes:q.yes,no:q.no},
      value:s1Value52(q,a),confidence:a?a.confidence:null,ms:res.ms});});
  saveDl52();
}
/* ── the frame and its bridge ── */
/* The frame runs with an opaque origin (no allow-same-origin): it cannot touch GlassBox's storage, keys or DOM. Its own settings
   (s1m.* — the only storage the harness uses) are handed in when it loads, and each change is posted back for GlassBox to keep. */
const S1H52_LSMAX=2e6;
function s1hStore52(){const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^s1m\./.test(k))o[k]=localStorage.getItem(k);}}catch(_){}return o;}
function s1hShim52(){
  const seed=JSON.stringify(s1hStore52()).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  return '<script>(function(){var M='+seed+',P=function(m){parent.postMessage(m,"*");};'+
    'var ls={getItem:function(k){k=String(k);return Object.prototype.hasOwnProperty.call(M,k)?M[k]:null;},setItem:function(k,v){k=String(k);v=String(v);M[k]=v;if(k.indexOf("s1m.")===0)P({__gb52ls:1,k:k,v:v});},'+
    'removeItem:function(k){k=String(k);delete M[k];if(k.indexOf("s1m.")===0)P({__gb52ls:1,k:k,del:1});},clear:function(){Object.keys(M).forEach(function(k){ls.removeItem(k);});},key:function(i){return Object.keys(M)[i]||null;}};'+
    'Object.defineProperty(ls,"length",{get:function(){return Object.keys(M).length;}});'+
    'try{Object.defineProperty(window,"localStorage",{value:ls,configurable:true});}catch(e){}})();<\/script>'+
    '<script>(function(){var of=window.fetch,n=0,wait={};window.addEventListener("message",function(e){var d=e.data;if(!d||!d.__gb52r||e.source!==parent)return;var w=wait[d.id];if(w){delete wait[d.id];w(d);}});'+
    'window.fetch=function(u,o){var s=String(u&&u.url||u);if(s.indexOf("https://glassbox.invalid/")!==0)return of.apply(this,arguments);'+
    'return new Promise(function(res,rej){var id=++n;wait[id]=function(d){res(new Response(d.body,{status:d.status||200,headers:{"content-type":"application/json"}}));};'+
    'var sig=o&&o.signal;if(sig)sig.addEventListener("abort",function(){if(wait[id]){delete wait[id];parent.postMessage({__gb52:1,id:id,abort:1},"*");rej(new DOMException("Aborted","AbortError"));}});'+
    'parent.postMessage({__gb52:1,id:id,url:s,method:(o&&o.method)||"GET",body:o&&typeof o.body==="string"?o.body:""},"*");});};})();<\/script>';
}
function s1hDoc52(){
  const src=S1H52_SRC;return /<head[^>]*>/i.test(src)?src.replace(/<head[^>]*>/i,m=>m+s1hShim52()):s1hShim52()+src;
}
/* First open: point the harness's roles at GlassBox, unless the person already chose providers there. */
function s1hPreset52(force){
  let s={};try{s=JSON.parse(localStorage.getItem('s1m.settings')||'{}')||{};}catch(_){}
  const off=r=>!s[r]||!s[r].provider||s[r].provider==='offline';
  if(!force&&!off('s1')&&!off('s2'))return false;
  if(force||off('s1'))s.s1={provider:'gbs1',model:'',url:'https://glassbox.invalid/v1/decisions'};
  if(force||off('s2'))s.s2={provider:'glassbox',model:'',url:'https://glassbox.invalid/v1'};
  try{localStorage.setItem('s1m.settings',JSON.stringify(s));}catch(_){return false;}
  return true;
}
const S1H52_ABORT=new Map();
async function s1hServe52(d){
  const u=new URL(d.url),p=u.pathname.replace(/\/+$/,'');let body={};try{body=d.body?JSON.parse(d.body):{};}catch(_){}
  const ctl=new AbortController();S1H52_ABORT.set(d.id,ctl);
  try{
    if(p==='/v1/models')return{status:200,body:JSON.stringify({object:'list',data:uk46Known().filter(id=>modelRunnable(id)||id===KL45_ID).map(id=>({id,object:'model'}))})};
    if(p==='/v1/decisions'){
      const known=uk46Known(),m=body.model&&known.includes(body.model)?body.model:s1hModel52();
      const res=await s1Decide52(body,m,ctl.signal);
      if(res.missing.length&&res.missing.length===(body.questions||[]).length)return{status:502,body:JSON.stringify({error:{message:'The model ('+res.model+') did not answer in the S1 format. Try another model, or edit the S1 instructions in the Decision Lab.'}})};
      dl52Record('s1 harness',body,res);S1H52.answered=(S1H52.answered||0)+(body.questions||[]).length;saveS1h52();s1hStat52();
      return{status:200,body:JSON.stringify({answers:res.answers,usage:res.usage,model:res.model})};}
    if(p==='/v1/chat/completions'){
      const known=uk46Known(),m=body.model&&known.includes(body.model)?body.model:(S1H52.chatModel||primaryModel());
      const acc=await streamComplete({model:m,messages:body.messages||[],maxTokens:body.max_completion_tokens||body.max_tokens||2000,temperature:body.temperature,
        response_format:body.response_format,_view:'sharness'},null,ctl.signal,'s1-harness');
      return{status:200,body:JSON.stringify({id:'gb-'+uid(),object:'chat.completion',model:acc.freeModel||m,choices:[{index:0,message:{role:'assistant',content:String(acc.content||'')},finish_reason:'stop'}],usage:acc.usage||null})};}
    return{status:404,body:JSON.stringify({error:{message:'GlassBox answers /v1/chat/completions, /v1/decisions and /v1/models here.'}})};
  }catch(e){return{status:ctl.signal.aborted?499:502,body:JSON.stringify({error:{message:String(e&&e.message||e)}})};}
  finally{S1H52_ABORT.delete(d.id);}
}
/* A frame's storage write is kept only for its own s1m.* keys, and only within a size limit. */
const S1H52_SANDBOX='allow-scripts allow-forms allow-modals allow-popups allow-downloads';
/* PURE. May the frame keep this key and value? Only its own s1m.* keys, within the size limit. */
function s1hKeyOk52(k,v){return /^s1m\.[\w.-]{1,80}$/.test(String(k||''))&&String(v==null?'':v).length<=S1H52_LSMAX;}
function s1hKeep52(d){
  const k=String(d.k||''),v=String(d.v==null?'':d.v);if(!s1hKeyOk52(k,d.del?'':v))return false;
  if(d.del){try{localStorage.removeItem(k);}catch(e){console.warn('[s1h52] could not remove',k,e);}return true;}
  try{localStorage.setItem(k,v);return true;}catch(e){console.warn('[s1h52] could not keep',k,e);return false;}
}
window.addEventListener('message',e=>{const d=e.data;if(!d||!(d.__gb52||d.__gb52ls))return;const f=document.getElementById('s1h52-frame');
  if(!f||e.source!==f.contentWindow)return;
  if(d.__gb52ls){s1hKeep52(d);return;}
  if(d.abort){const c=S1H52_ABORT.get(d.id);if(c)c.abort();return;}
  s1hServe52(d).then(r=>{try{f.contentWindow.postMessage({__gb52r:1,id:d.id,status:r.status,body:r.body},'*');}catch(_){}});});
function s1hStat52(){const el=$('#s1h52-stat');if(el)el.textContent=(S1H52.answered||0).toLocaleString()+' decisions answered by GlassBox models so far · '+DL52.golden.length+' golden';}
function s1hRender52(){
  const v=$('#view-sharness');if(!v)return;
  if(!v._s1h){v._s1h=1;
    v.querySelector('.wrap').innerHTML=`<div class="card"><h2 style="margin-top:0">S1 Harness</h2>
      <p class="help">The full S1 Harness Mobile — templates, maze, web pages and apps, records, steering, the decision cache, the reflex learner, the cascade, calibrated review, constrained answers, sessions and "Create app" — running here. In its Settings → Models, <b>GlassBox</b> and <b>GlassBox as an S1</b> let any model in GlassBox play either role: GlassBox gives the model the S1 instructions (edit them in the Decision Lab), holds its answers to the question's options, and records every decision for the Decision Lab.</p>
      <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center">
        <span class="mini muted">S1 model</span><div class="mp" id="s1h52-s1" style="min-width:240px;flex:1 1 240px"></div>
        <span class="mini muted">S2 model</span><div class="mp" id="s1h52-s2" style="min-width:240px;flex:1 1 240px"></div></div>
      <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px">
        <button class="btn small" id="s1h52-use" type="button">Use GlassBox models in the harness</button>
        <button class="btn ghost small" id="s1h52-reload" type="button">Reload</button>
        <button class="btn ghost small" id="s1h52-full" type="button">⛶ Full screen</button>
        <button class="btn ghost small" id="s1h52-lab" type="button">Decision Lab →</button>
        <span class="mini muted" id="s1h52-stat"></span></div></div>
      <div class="card" style="padding:0;overflow:hidden"><iframe id="s1h52-frame" title="S1 Harness" sandbox="${S1H52_SANDBOX}" style="width:100%;height:78vh;min-height:520px;border:0;display:block;background:#0e0f12"></iframe></div>`;
    pickers.s1h1=makePicker('#s1h52-s1',{value:S1H52.model||primaryModel(),role:'any',onchange:id=>{S1H52.model=id;saveS1h52();}});
    pickers.s1h2=makePicker('#s1h52-s2',{value:S1H52.chatModel||primaryModel(),role:'any',onchange:id=>{S1H52.chatModel=id;saveS1h52();}});
    const load=()=>{const f=$('#s1h52-frame');f.srcdoc=s1hDoc52();};
    $('#s1h52-use').onclick=()=>{s1hPreset52(true);load();toast('The harness now asks GlassBox for both roles',2600);};
    $('#s1h52-reload').onclick=load;
    $('#s1h52-full').onclick=()=>{const f=$('#s1h52-frame');if(f.requestFullscreen)f.requestFullscreen();};
    $('#s1h52-lab').onclick=()=>go('declab');
    s1hPreset52(false);load();}
  s1hStat52();
}

/* ── the Decision Lab ── */
let DL52_RUN=null;
/* PURE. A run's numbers from its items: agreement, confidence when right and when wrong, latency, cost. */
function dl52Score(items){
  const n=items.length,ok=items.filter(x=>x.ok),bad=items.filter(x=>!x.ok&&x.got!=null),none=items.filter(x=>x.got==null);
  const avg=(a,f)=>a.length?a.reduce((s,x)=>s+f(x),0)/a.length:null,conf=a=>avg(a.filter(x=>x.confidence!=null),x=>x.confidence);
  return{n,agree:n?ok.length/n:0,right:ok.length,wrong:bad.length,unanswered:none.length,confRight:conf(ok),confWrong:conf(bad),
    ms:Math.round(avg(items,x=>x.ms||0)||0),cost:items.reduce((s,x)=>s+(x.cost||0),0)};
}
/* PURE. This run against the last one on the same golden set: worse beats better, and small moves are noise. */
function dl52Verdict(prev,now){
  if(!prev)return{state:'first',why:'first run on this golden set'};
  const d=now.agree-prev.agree,c=prev.cost?(now.cost-prev.cost)/prev.cost:0;
  if(d<=-0.05)return{state:'worse',why:'agreement fell '+Math.round(-d*100)+' points'};
  if(c>0.4&&d<0.05)return{state:'worse',why:'costs '+Math.round(c*100)+'% more for no gain in agreement'};
  if(d>=0.05)return{state:'better',why:'agreement rose '+Math.round(d*100)+' points'};
  if(c<-0.2)return{state:'better',why:Math.round(-c*100)+'% cheaper at the same agreement'};
  return{state:'same',why:'within noise of the last run'};
}
async function dl52RunGolden(model){
  if(DL52_RUN){DL52_RUN.abort();return;}
  const set=DL52.golden.slice();if(!set.length)return toast('Make some decisions golden first (★ beside a recent decision)',3000);
  DL52_RUN=new AbortController();const sig=DL52_RUN.signal,items=[];dl52Render();
  try{
    for(const g of set){if(sig.aborted)break;
      const q=Object.assign({},g.question,{id:'q1'});let res=null,err='';
      try{res=await s1Decide52({input:g.input,questions:[q]},model,sig);}catch(e){err=String(e&&e.message||e);}
      const a=res&&res.answers.q1,got=s1Value52(q,a);
      items.push({id:g.id,expected:g.expected,got,ok:got!=null&&String(got)===String(g.expected),confidence:a?a.confidence:null,ms:res?res.ms:0,cost:res?res.cost:0,err});
      const st=$('#dl52-status');if(st)st.textContent='Running '+items.length+' / '+set.length+'…';}
    const score=dl52Score(items),prev=[...DL52.runs].reverse().find(r=>r.setSize===set.length&&r.setSig===dl52Sig());
    const run={id:uid(),ts:nowISO(),model,setSize:set.length,setSig:dl52Sig(),score,verdict:dl52Verdict(prev&&prev.score,score),items};
    DL52.runs.push(run);saveDl52();toast('Golden set: '+Math.round(score.agree*100)+'% agreement · '+run.verdict.why,4200);
  }finally{DL52_RUN=null;dl52Render();}
}
/* the same items (by id) count as the same set, even after an expected answer is corrected */
const dl52Sig=()=>DL52.golden.map(g=>g.id).sort().join('|');
function dl52Expect(g){
  const q=g.question||{};
  if(q.type==='choice')return `<select data-dl52exp="${esc(g.id)}" aria-label="Expected answer">${(q.options||[]).map(o=>`<option${String(g.expected)===o.name?' selected':''}>${esc(o.name)}</option>`).join('')}</select>`;
  if(q.type==='score')return `<select data-dl52exp="${esc(g.id)}" aria-label="Expected answer">${(q.levels||[]).map((l,i)=>`<option value="${i}"${String(g.expected)===String(i)?' selected':''}>${i} · ${esc(l)}</option>`).join('')}</select>`;
  return `<select data-dl52exp="${esc(g.id)}" aria-label="Expected answer"><option${g.expected==='yes'?' selected':''}>yes</option><option${g.expected==='no'?' selected':''}>no</option></select>`;
}
function dl52Render(){
  const v=$('#view-declab');if(!v)return;const w=v.querySelector('.wrap');
  const last=DL52.runs[DL52.runs.length-1],recent=DL52.log.slice(-30).reverse();
  const pct=x=>x==null?'–':Math.round(x*100)+'%';
  w.innerHTML=`<div class="card"><h2 style="margin-top:0">Decision Lab</h2>
    <p class="help">Golden traces for S1 decisions. Every decision a GlassBox model makes as an S1 (in the S1 Harness tab) lands below. Star the ones that are right — fix the expected answer if it was not — and the starred set becomes a frozen test: run it against any model and see agreement, calibration (is it confident when right, unsure when wrong?), speed and cost, judged against the last run with a noise band. Changing the S1 instructions? Run the set before and after.</p>
    <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><span class="mini muted">Model to test</span><div class="mp" id="dl52-model" style="min-width:260px;flex:1 1 260px"></div>
      <button class="btn" id="dl52-run" type="button">${DL52_RUN?'■ Stop':'▶ Run the golden set ('+DL52.golden.length+')'}</button><span class="mini" id="dl52-status"></span></div>
    ${last?`<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">
      <span class="chip">${esc(last.model)}</span><span class="chip ${last.verdict.state==='worse'?'warn':last.verdict.state==='better'?'good':''}">${esc(last.verdict.state)} — ${esc(last.verdict.why)}</span>
      <span class="chip">agreement ${pct(last.score.agree)} (${last.score.right}/${last.score.n})</span><span class="chip">confident when right ${pct(last.score.confRight)} · when wrong ${pct(last.score.confWrong)}</span>
      <span class="chip">${last.score.ms} ms each</span><span class="chip">${money(last.score.cost||0)}</span>${last.score.unanswered?`<span class="chip warn">${last.score.unanswered} unanswered</span>`:''}</div>`:''}
    </div>
    <div class="card"><h3 style="margin-top:0">Golden set (${DL52.golden.length})</h3>
      ${DL52.golden.length?`<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Input</th><th>Question</th><th>Expected</th><th></th></tr></thead><tbody>${DL52.golden.map(g=>`<tr>
        <td class="mini">${esc(String(g.input).slice(0,90))}</td><td class="mini">${esc(String(g.question.question).slice(0,90))}</td><td>${dl52Expect(g)}</td>
        <td><button class="btn ghost small" data-dl52del="${esc(g.id)}" aria-label="Remove from the golden set">✕</button></td></tr>`).join('')}</tbody></table></div>`:'<p class="help">Nothing golden yet. Star a decision below, or add one by hand.</p>'}
      <details style="margin-top:8px"><summary>Add a decision by hand</summary>
        <textarea id="dl52-in" rows="2" placeholder="The input the S1 sees (a record, a page state, a situation)"></textarea>
        <input id="dl52-q" placeholder="The question, e.g. Is this refund within policy?" style="margin-top:6px">
        <div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap"><select id="dl52-type" aria-label="Question type"><option value="choice">Choice</option><option value="yes_no">Yes/no</option><option value="score">Score</option></select>
          <input id="dl52-opts" placeholder="Options or levels, comma separated (choice/score)" style="flex:1 1 220px"><input id="dl52-exp" placeholder="Expected answer" style="flex:0 1 160px">
          <button class="btn small" id="dl52-add" type="button">Add</button></div></details>
      <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><button class="btn ghost small" id="dl52-export" type="button">⬇ Export</button><button class="btn ghost small" id="dl52-import" type="button">⬆ Import</button></div></div>
    <div class="card"><h3 style="margin-top:0">Recent decisions</h3>
      ${recent.length?`<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Input</th><th>Question</th><th>Answer</th><th>Model</th><th></th></tr></thead><tbody>${recent.map(r=>`<tr>
        <td class="mini">${esc(String(r.input).slice(0,80))}</td><td class="mini">${esc(String(r.question.question).slice(0,80))}</td>
        <td><b>${esc(String(r.value))}</b>${r.confidence!=null?` <span class="mini muted">${Math.round(r.confidence*100)}%</span>`:''}</td><td class="mini mono">${esc(String(r.model||'').split('/').pop())}</td>
        <td><button class="btn ghost small" data-dl52star="${esc(r.id)}" aria-label="Make golden">★</button></td></tr>`).join('')}</tbody></table></div>`:'<p class="help">None yet — run the S1 Harness with "GlassBox as an S1".</p>'}</div>
    <div class="card"><h3 style="margin-top:0">S1 instructions — what any LLM gets when it acts as an S1</h3>
      <textarea id="dl52-sys" rows="6">${esc(S1H52.sys||S1H52_SYS)}</textarea>
      <div class="row" style="gap:6px;margin-top:6px"><button class="btn small" id="dl52-sys-save" type="button">Save</button><button class="btn ghost small" id="dl52-sys-reset" type="button">Reset to the built-in instructions</button></div></div>`;
  pickers.dl52=makePicker('#dl52-model',{value:(last&&last.model)||s1hModel52(),role:'any'});
  $('#dl52-run').onclick=()=>dl52RunGolden(pickers.dl52.get());
  w.querySelectorAll('[data-dl52star]').forEach(b=>b.onclick=()=>{const r=DL52.log.find(x=>x.id===b.dataset.dl52star);if(!r)return;
    if(DL52.golden.some(g=>g.from===r.id))return toast('Already golden',1600);
    DL52.golden.push({id:uid(),from:r.id,input:r.input,question:r.question,expected:r.value});saveDl52();dl52Render();});
  w.querySelectorAll('[data-dl52del]').forEach(b=>b.onclick=()=>{DL52.golden=DL52.golden.filter(g=>g.id!==b.dataset.dl52del);saveDl52();dl52Render();});
  w.querySelectorAll('[data-dl52exp]').forEach(s=>s.onchange=()=>{const g=DL52.golden.find(x=>x.id===s.dataset.dl52exp);if(g){g.expected=s.value;saveDl52();}});
  $('#dl52-add').onclick=()=>{const inp=$('#dl52-in').value.trim(),q=$('#dl52-q').value.trim(),type=$('#dl52-type').value,list=$('#dl52-opts').value.split(',').map(x=>x.trim()).filter(Boolean),exp=$('#dl52-exp').value.trim();
    if(!inp||!q)return toast('Give the input and the question',2200);
    if(type!=='yes_no'&&list.length<2)return toast('Give at least two options or levels',2200);
    const question=type==='choice'?{type,question:q,options:list.map(n=>({name:n}))}:type==='score'?{type,question:q,levels:list}:{type,question:q};
    const expected=type==='score'?String(Math.max(0,list.indexOf(exp))):type==='yes_no'?(/^y/i.test(exp)?'yes':'no'):(list.find(x=>x.toLowerCase()===exp.toLowerCase())||list[0]);
    DL52.golden.push({id:uid(),input:inp,question,expected});saveDl52();dl52Render();};
  $('#dl52-export').onclick=()=>downloadJSON('glassbox-decision-lab.json',{golden:DL52.golden,runs:DL52.runs,sys:S1H52.sys||''});
  $('#dl52-import').onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';
    i.onchange=async()=>{try{const j=JSON.parse(await i.files[0].text());const add=(j.golden||[]).filter(g=>g&&g.question&&g.input!=null);
      DL52.golden=DL52.golden.concat(add.map(g=>Object.assign({},g,{id:uid()})));if(j.sys&&!S1H52.sys){S1H52.sys=j.sys;saveS1h52();}saveDl52();dl52Render();toast('Imported '+add.length+' golden decisions',2200);}
      catch(e){toast('Not a Decision Lab file: '+e.message,3000);}};i.click();};
  $('#dl52-sys-save').onclick=()=>{const t=$('#dl52-sys').value.trim();S1H52.sys=t===S1H52_SYS?'':t;saveS1h52();toast('S1 instructions saved',1600);};
  $('#dl52-sys-reset').onclick=()=>{S1H52.sys='';saveS1h52();dl52Render();};
}
