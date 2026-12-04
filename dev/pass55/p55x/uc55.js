/* ═══════════════════ PASS 55 — Ultracode: one request worked by a small team, with any model ═══════════════════
   Plan → workers in parallel → a skeptic checks each worker (one repair if it finds a problem) → synthesis → a
   completeness critic (one more repair if something asked for is missing). It is a way of calling a model, so it
   works with every model GlassBox can call: cloud APIs, local and free models, and Claude on your plan in the Artifact
   build. A small model is warned about (gfx54Weak), because each step still needs a model that can do the step.
   Bounded: at most UC55.workers workers, UC55.maxCalls calls and UC55.cap dollars, whichever comes first. Each phase is
   written to 'uc55last' as it lands, so a stopped or failed run keeps what it had. Turned on per section in the output
   settings (⚙ → Ultracode), from the model menu, or with the Assistant's Ultracode chip. Workers use no tools. */
let UC55=Object.assign({workers:3,verify:true,critic:true,maxCalls:12,cap:1},store.get('uc55',{}));
const saveUc55=()=>store.set('uc55',{workers:UC55.workers,verify:UC55.verify,critic:UC55.critic,maxCalls:UC55.maxCalls,cap:UC55.cap});
function uc55On(view){try{return out51For(view).ultra===true;}catch(_){return false;}}
/* PURE. The calls a setup makes at most. */
function uc55Budget(workers,verify,critic){const w=Math.max(1,+workers||1);return 1+w+(verify?2*w:0)+1+(critic?2:0);}
/* PURE. The planner's reply as 1..max independent parts. JSON first, then numbered or bulleted lines. */
function uc55Plan(text,max){
  const t=String(text||''),n=Math.max(1,+max||3);let list=[];
  const tryJ=s=>{try{return JSON.parse(s);}catch(_){return null;}};
  let j=tryJ(t)||tryJ((t.match(/```(?:json)?\s*([\s\S]*?)```/)||[])[1]||'')||tryJ((t.match(/\{[\s\S]*\}|\[[\s\S]*\]/)||[''])[0]);
  if(j&&!Array.isArray(j))j=j.parts||j.tasks||j.steps||null;
  if(Array.isArray(j))list=j.map(x=>typeof x==='string'?{title:x,task:x}:{title:String(x&&(x.title||x.name||x.task)||'').trim(),task:String(x&&(x.task||x.detail||x.title)||'').trim()});
  if(!list.length)list=t.split('\n').map(l=>l.match(/^\s*(?:\d+[.)]|[-*•])\s+(.{3,})$/)).filter(Boolean).map(m=>({title:m[1].trim(),task:m[1].trim()}));
  const seen=new Set();list=list.filter(p=>{const k=p.title.toLowerCase().slice(0,60);if(!p.title||seen.has(k))return false;seen.add(k);return true;});
  return list.length?list.slice(0,n):[{title:'the whole request',task:''}];
}
/* PURE. A skeptic's or critic's reply as {ok, problems}. Anything unreadable counts as no problem found (it cannot block). */
function uc55Verdict(text){
  const t=String(text||'');let j=null;
  try{j=JSON.parse((t.match(/\{[\s\S]*\}/)||[''])[0]);}catch(_){}
  if(j&&typeof j==='object'){const p=(Array.isArray(j.problems)?j.problems:Array.isArray(j.gaps)?j.gaps:[]).map(String).filter(Boolean).slice(0,8);
    return{ok:j.ok===true||(j.ok!==false&&!p.length),problems:p};}
  const lines=t.split('\n').map(l=>l.replace(/^\s*(?:\d+[.)]|[-*•])\s+/,'').trim()).filter(l=>l.length>8&&!/^(ok|no problems?|none)\b/i.test(l));
  return /^\s*(ok|no problems?|none found)\b/i.test(t)?{ok:true,problems:[]}:{ok:!lines.length,problems:lines.slice(0,8)};
}
/* Run thunks n at a time; a failed one is null. */
async function uc55Pool(fns,n){
  const out=new Array(fns.length).fill(null);let i=0;
  const lane=async()=>{while(i<fns.length){const k=i++;try{out[k]=await fns[k]();}catch(e){if(e&&e.name==='AbortError')throw e;out[k]={error:String(e&&e.message||e)};}}};
  await Promise.all(Array.from({length:Math.min(Math.max(1,n),fns.length)},lane));return out;
}
const UC55_PLAN=w=>'You plan work for a small team. Split the request below into at most '+w+' INDEPENDENT parts that can be done at the same time '+
  '(no part needs another part\'s result). If it cannot be split, return one part. Cover everything asked for, including what is easy to forget '+
  '(edge cases, errors, small screens, how to check it works). Reply with only JSON: {"parts":[{"title":"short name","task":"what this part must produce"}]}';
const UC55_WORK=(p,all)=>'You are one member of a team answering the request below. YOUR PART: '+p.title+(p.task&&p.task!==p.title?' — '+p.task:'')+'.\n'+
  'The other parts ('+all.filter(x=>x!==p).map(x=>x.title).join('; ')+') are done by others: do not do them. Do your part completely and concretely. '+
  'If it is code, write all of it, runnable, with no placeholders. State any assumption you make in one line.';
const UC55_SKEPTIC='You are a skeptical reviewer. Find what is WRONG in this team member\'s work for its part: errors, bugs, false claims, missing pieces of '+
  'its own part, things that will not run. Ignore style. Do not invent problems. Reply with only JSON: {"ok":true|false,"problems":["…"]}';
const UC55_SYN='Several team members each did one part of the request. Combine their results into ONE complete answer to the request, in the form the '+
  'request needs. Keep everything correct and drop repetition; where members disagree, use the one that is right and say why in one line. '+
  'Do not mention the team.';
const UC55_CRIT='Check this answer against the request. List only what the request asked for that the answer is MISSING or gets WRONG. '+
  'Reply with only JSON: {"ok":true|false,"problems":["…"]}';
async function uc55Run(messages,o){
  o=o||{};const W=Math.max(1,Math.min(6,+UC55.workers||3)),maxCalls=Math.max(3,+UC55.maxCalls||12),cap=+UC55.cap||0;
  let calls=0,cost=0;const log=[];
  const sys=(messages||[]).filter(m=>m.role==='system').map(m=>m.content).join('\n\n');
  const convo=(messages||[]).filter(m=>m.role!=='system'&&String(m.content||'').trim()).slice(-8);
  const ask=String((convo.filter(m=>m.role==='user').slice(-1)[0]||{}).content||'');
  const note=(phase,d)=>{log.push(Object.assign({phase,ts:Date.now()},d||{}));
    try{store.set('uc55last',{ts:Date.now(),model:o.model,ask:ask.slice(0,300),log:log.slice(-40)});}catch(e){console.warn('[uc55] the run log could not be saved',e);}
    try{o.onStep&&o.onStep(phase,d||{});}catch(_){}};
  const call=async(msgs,lab,upd,extra)=>{
    if(calls>=maxCalls)throw new Error('Ultracode stopped at its '+maxCalls+'-call limit');
    if(cap&&cost>=cap)throw new Error('Ultracode stopped at its $'+cap+' limit');
    calls++;
    const acc=await streamComplete(Object.assign({model:o.model,messages:msgs,maxTokens:o.maxTokens,_view:o.view},o.reasoning?{reasoning:o.reasoning}:{},extra||{}),upd||(()=>{}),o.signal,'ultracode:'+lab);
    cost+=+acc.cost||0;return acc;};
  const withSys=s=>[{role:'system',content:(sys?sys+'\n\n':'')+s}];
  /* 1 · plan */
  const plan=await call([{role:'system',content:UC55_PLAN(W)}].concat(convo),'plan',null,{temperature:0.2});
  const parts=uc55Plan(plan.content,W);note('plan',{parts:parts.map(p=>p.title)});
  /* 2 · workers, 3 at a time */
  const work=await uc55Pool(parts.map((p,i)=>async()=>{
    const r=await call(withSys(UC55_WORK(p,parts)).concat(convo),'worker '+(i+1));
    note('worker',{i,title:p.title,chars:(r.content||'').length});return{p,text:r.content||''};}),3);
  const good=work.filter(w=>w&&!w.error&&w.text.trim());
  if(!good.length)throw new Error('Ultracode: every worker failed'+(work[0]&&work[0].error?' ('+work[0].error+')':''));
  work.forEach((w,i)=>{if(w&&w.error)note('worker',{i,title:parts[i].title,error:w.error});});
  /* 3 · a skeptic per worker; one repair where it finds a problem */
  if(UC55.verify)await uc55Pool(good.map((w,i)=>async()=>{
    const r=await call([{role:'system',content:UC55_SKEPTIC},{role:'user',content:'REQUEST:\n'+ask.slice(0,8000)+'\n\nPART: '+w.p.title+'\n\nWORK:\n'+w.text.slice(0,30000)}],'skeptic '+(i+1),null,{temperature:0});
    const v=uc55Verdict(r.content);note('verify',{i,title:w.p.title,ok:v.ok,problems:v.problems});
    if(!v.ok&&v.problems.length){
      const fx=await call(withSys(UC55_WORK(w.p,parts)).concat(convo,[{role:'assistant',content:w.text},
        {role:'user',content:'A reviewer found these problems in your part. Fix them and give your whole part again:\n- '+v.problems.join('\n- ')}]),'repair '+(i+1));
      if(String(fx.content||'').trim()){w.text=fx.content;note('repair',{i,title:w.p.title});}
    }}),3);
  /* 4 · synthesis, streamed to the person */
  const body=good.map((w,i)=>'### Part '+(i+1)+': '+w.p.title+'\n'+w.text).join('\n\n');
  const syn=good.length===1&&parts.length===1?{content:good[0].text,cost:0}
    :await call(withSys(UC55_SYN).concat(convo,[{role:'user',content:'THE TEAM\'S RESULTS:\n\n'+body.slice(0,180000)+'\n\nNow write the one complete answer.'}]),'synthesis',o.onUpdate);
  let answer=syn.content||body;note('synthesis',{chars:answer.length});
  if(good.length===1&&parts.length===1&&o.onUpdate)o.onUpdate({content:answer},false);
  /* 5 · completeness critic; one repair */
  if(UC55.critic&&calls<maxCalls){
    try{const cr=await call([{role:'system',content:UC55_CRIT},{role:'user',content:'REQUEST:\n'+ask.slice(0,8000)+'\n\nANSWER:\n'+answer.slice(0,60000)}],'critic',null,{temperature:0});
      const v=uc55Verdict(cr.content);note('critic',{ok:v.ok,problems:v.problems});
      if(!v.ok&&v.problems.length&&calls<maxCalls){
        const fx=await call(withSys('Revise the answer so it fixes exactly these gaps, keeping everything that is right. Give the whole revised answer.').concat(convo,
          [{role:'assistant',content:answer},{role:'user',content:'Missing or wrong:\n- '+v.problems.join('\n- ')}]),'final repair',o.onUpdate);
        if(String(fx.content||'').trim()){answer=fx.content;note('final repair',{});}
      }
    }catch(e){if(o.signal&&o.signal.aborted)throw e;note('critic',{error:String(e.message||e)});}
  }
  return{answer,cost,calls,log,parts:parts.map(p=>p.title)};
}
/* A run step as a row in the Assistant's tool list. */
function uc55Tool(ph,d){
  if(ph==='plan')return{name:'ultracode · plan',ok:true,note:(d.parts||[]).length+' part(s): '+(d.parts||[]).join('; ').slice(0,160)};
  if(ph==='worker')return{name:'ultracode · worker '+((d.i||0)+1),ok:!d.error,note:d.error||d.title};
  if(ph==='verify')return{name:'ultracode · skeptic '+((d.i||0)+1),ok:d.ok,note:d.ok?'no problem found':d.problems.length+' problem(s): '+d.problems.join('; ').slice(0,160)};
  if(ph==='critic')return{name:'ultracode · critic',ok:!!d.ok&&!d.error,note:d.error||(d.ok?'nothing missing':'missing: '+(d.problems||[]).join('; ').slice(0,160))};
  return{name:'ultracode · '+ph,ok:true,note:d.title||(d.chars?d.chars+' characters':'')};
}
/* The settings block for the ⚙ output popup and the Assistant: what ultracode will do and cost, and a warning for small models. */
function uc55Help(model){
  const n=uc55Budget(UC55.workers,UC55.verify,UC55.critic);let weak=[];try{weak=gfx54Weak(model);}catch(_){}
  return 'Plans the request into up to '+UC55.workers+' parts, works them in parallel, has a skeptic check each, combines them and checks nothing is missing: up to '+
    Math.min(n,UC55.maxCalls)+' calls instead of 1'+(UC55.cap?', stopping at $'+UC55.cap:'')+'. Workers use no tools.'+
    (weak.length?' '+String(model).split('/').pop()+' '+weak.join(', ')+' — each step may be too hard for it.':'');
}
/* Where the switch does something: the Assistant, Studio (its builder, and Convert / Build), and every section at once. */
const UC55_VIEWS=['all','assistant','studio'];
/* A drop-in for streamComplete: with ultracode on in this section the call is worked by the team; otherwise it is one call.
   A swarm member (label 🐝…) is already one of a team, so it stays one call. Web search and provider extras are not passed
   to the team's calls. */
async function uc55Call(opts,onUpdate,signal,label){
  const view=(opts&&opts._view)||curView51();
  if(!opts||opts._uc55||!uc55On(view)||/^\u{1F41D}/u.test(String(label||'')))return streamComplete(opts,onUpdate,signal,label);
  const r=await uc55Run(opts.messages,{model:opts.model,maxTokens:opts.maxTokens,reasoning:opts.reasoning,view,signal,
    onUpdate:a=>{if(onUpdate){const x=accInit();x.content=a&&a.content||'';onUpdate(x,false);}}});
  const acc=accInit();acc.model=opts.model;acc.content=r.answer;acc.cost=r.cost;acc.finishReason='stop';acc.uc55={calls:r.calls,parts:r.parts};
  if(onUpdate)onUpdate(acc,true);return acc;
}
