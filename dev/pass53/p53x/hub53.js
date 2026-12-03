/* ═══════════════════ PASS 53 — the activity hub: one record of what every agent did, for Flows, Boards and Replay ═══════════════════
   Every model call passes through streamChat and every tool call through toolInvoke, so those two are where activity is
   recorded — once — into "runs": a stretch of work in one area (a tab), with one lane per agent (a model, or a named
   member such as a swarm's "🐝 UI"). Flows draw a run as a node chart, Boards turn runs into cards, and Replay animates
   them. Each area can be switched on or off for each of the three, and agents can be allowed to read the recaps.
   Nothing here sends anything anywhere: runs live in this browser (memory, plus the last ones in IndexedDB). */
const HUB53_DEF={areas:{},defaults:{monitor:true,replay:true,board:false},agentsSee:false,keep:40};
let HUB53=Object.assign({},HUB53_DEF,store.get('hub53',{}));
HUB53.areas=HUB53.areas||{};HUB53.defaults=Object.assign({},HUB53_DEF.defaults,HUB53.defaults||{});
const saveHub53=()=>store.set('hub53',HUB53);
let RUNS53=[];const HUB53_SUBS=new Set();const HUB53_GAP=120000;
/* PURE. Which area a call belongs to: what the caller said (its view or label), else the tab that is open. */
function hub53Area(view,label,cur){
  const v=String(view||'').trim();if(/^[a-z][a-z0-9-]{1,30}$/.test(v))return v;
  const l=String(label||'').trim().toLowerCase();const m=l.match(/^([a-z][a-z0-9-]{1,30})(?=$|[:\s])/);
  if(m&&(typeof document==='undefined'||document.getElementById('view-'+m[1])))return m[1];
  return String(cur||'assistant');
}
/* PURE. A lane name: a named member (a swarm bee, a council seat) when the label names one, else the model. */
function hub53Agent(label,model){
  const l=String(label||'').trim();
  if(/^[^\w\s]{1,3}\s*\S/u.test(l)||/^(agent|member|seat|bot|worker)[\s:]/i.test(l))return l.slice(0,48);
  return String(model||'model').split('/').pop().slice(0,48)||'model';
}
const hub53On=(area,what)=>{const a=HUB53.areas[area];const v=a&&a[what];return v==null?!!HUB53.defaults[what]:!!v;};
function hub53Set(area,what,on){HUB53.areas[area]=Object.assign({},HUB53.areas[area]||{},{[what]:!!on});saveHub53();}
function hub53AreaLabel(area){const t=typeof document!=='undefined'&&document.querySelector('.tab[data-view="'+area+'"]');return t?t.textContent.trim():area;}
/* The run an event belongs to: the open run in that area, unless it has been quiet for two minutes. */
function hub53Run(area,now){
  let r=null;for(let i=RUNS53.length-1;i>=0;i--){if(RUNS53[i].area===area){r=RUNS53[i];break;}}
  if(r&&r.status==='running'&&now-r.t1<HUB53_GAP)return r;
  if(r&&r.status==='running')hub53Close(r);
  r={id:'r'+uid(),area,title:'',t0:now,t1:now,status:'running',agents:{},steps:[],cost:0,tokens:0,errors:0,calls:0,tools:0,open:0};
  RUNS53.push(r);if(RUNS53.length>HUB53.keep*2)RUNS53.splice(0,RUNS53.length-HUB53.keep*2);
  hub53Tell('start',r);return r;
}
function hub53Close(r,failed){
  if(!r||r.status!=='running')return;
  r.status=failed||(r.errors&&r.errors>=r.calls&&r.calls)?'failed':'done';hub53Tell('end',r);hub53Persist();
}
function hub53Tell(kind,r,step){HUB53_SUBS.forEach(fn=>{try{fn(kind,r,step);}catch(e){console.warn('[hub53] listener',e);}});}
/* Record one step. kind: call · tool · error · note. Monitoring off for the area = nothing is kept. */
function hub53Step(area,agent,kind,d){
  if(!hub53On(area,'monitor')&&!hub53On(area,'replay')&&!hub53On(area,'board'))return null;
  const now=Date.now(),r=hub53Run(area,now);r.t1=now;
  const ag=r.agents[agent]||(r.agents[agent]={name:agent,model:d.model||'',calls:0,tools:0,tokens:0,cost:0,errors:0,t0:now,t1:now,color:Object.keys(r.agents).length});
  ag.t1=now;if(d.model)ag.model=d.model;
  const st=Object.assign({t:now,agent,kind},d);
  if(kind==='call'){r.calls++;ag.calls++;const tk=(d.in||0)+(d.out||0);r.tokens+=tk;ag.tokens+=tk;r.cost+=d.cost||0;ag.cost+=d.cost||0;if(!r.title&&d.ask)r.title=String(d.ask).slice(0,90);}
  if(kind==='tool'){r.tools++;ag.tools++;}
  if(kind==='error'||d.ok===false){r.errors++;ag.errors++;}
  r.steps.push(st);if(r.steps.length>600)r.steps.splice(0,r.steps.length-600);
  hub53Tell('step',r,st);return st;
}
/* The last runs survive a reload (IndexedDB, compact). */
let HUB53_PT=0;
function hub53Persist(){
  clearTimeout(HUB53_PT);HUB53_PT=setTimeout(()=>{
    const keep=RUNS53.filter(r=>r.status!=='running').slice(-HUB53.keep).map(r=>Object.assign({},r,{steps:r.steps.slice(-300)}));
    IDB.set('runs53',keep).then(ok=>{if(ok===false)console.warn('[hub53] could not keep the run history (storage full)');});
  },800);
}
async function hub53Load(){
  try{const old=await IDB.get('runs53',[]);if(Array.isArray(old)&&old.length){const have=new Set(RUNS53.map(r=>r.id));RUNS53=old.filter(r=>!have.has(r.id)).concat(RUNS53);}}
  catch(e){console.warn('[hub53] run history unreadable',e);}
}
/* Tool calls, errors and swarm notes that the log already records join the run of the area that is working. */
function hub53FromLog(e){
  if(!e||!e.kind)return;
  const recent=RUNS53.length&&RUNS53[RUNS53.length-1];
  const area=recent&&recent.status==='running'&&Date.now()-recent.t1<HUB53_GAP?recent.area:(typeof currentView==='function'?currentView():'assistant');
  if(e.kind==='tool')hub53Step(area,hub53LastAgent(area),'tool',{tool:e.tool,ok:e.ok!==false,ms:e.ms||0,what:String(e.err||e.args||'').slice(0,140)});
  else if(e.kind==='tool-call')hub53Step(area,hub53LastAgent(area),'tool',{tool:e.tool,ok:e.ok!==false,what:e.connector||''});
  else if(e.kind==='error')hub53Step(area,hub53LastAgent(area),'error',{ok:false,what:String(e.message||e.err||e.error||'').slice(0,160),model:e.model});
  else if(/^(swarm|s1-harness|system-one|verify|vote|escalate|guard|rcache-hit|free-route|fallback)$/.test(e.kind))
    hub53Step(area,hub53LastAgent(area),'note',{what:e.kind+(e.why?': '+String(e.why).slice(0,100):e.tool?': '+e.tool:''),ok:e.kind!=='guard'});
}
function hub53LastAgent(area){for(let i=RUNS53.length-1;i>=0;i--){const r=RUNS53[i];if(r.area===area){const s=r.steps[r.steps.length-1];return s?s.agent:'agent';}}return 'agent';}
/* The wrapper streamChat calls: one 'call' step when a call ends, with what was asked (locally kept, first 160 characters). */
function hub53Call(a,label,acc,err,ms){
  try{
    if(a&&a._hub53skip)return;
    const area=hub53Area(a&&a._view,label,typeof currentView==='function'?currentView():'');
    const agent=hub53Agent(label,a&&a.model);
    const msgs=(a&&a.messages)||[];let ask='';for(let i=msgs.length-1;i>=0;i--){if(msgs[i].role==='user'){ask=typeof msgs[i].content==='string'?msgs[i].content:'(attachment)';break;}}
    const u=acc&&acc.usage||{};
    hub53Step(area,agent,err?'error':'call',{model:(acc&&(acc.freeModel||acc.model))||(a&&a.model)||'',in:u.prompt_tokens||0,out:u.completion_tokens||0,cost:(acc&&acc.cost)||0,ms:ms|0,
      ok:!err,ask:ask.replace(/\s+/g,' ').slice(0,160),what:err?String(err.message||err).slice(0,160):String(acc&&acc.content||'').replace(/\s+/g,' ').slice(0,160)});
  }catch(e){console.warn('[hub53] could not record a call',e);}
}
/* PURE. What happened in a run, in words — the recap every replay starts from, and what agents read when allowed. */
function hub53Recap(r){
  if(!r)return '';
  const ags=Object.values(r.agents||{}),secs=Math.max(1,Math.round((r.t1-r.t0)/1000));
  const tools={};(r.steps||[]).forEach(s=>{if(s.kind==='tool'&&s.tool)tools[s.tool]=(tools[s.tool]||0)+1;});
  const tl=Object.entries(tools).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,v])=>k+(v>1?' ×'+v:''));
  const lines=[(r.title?'“'+r.title+'” — ':'')+hub53AreaLabel(r.area)+': '+(ags.length>1?ags.length+' agents':'1 agent')+', '+r.calls+' model call'+(r.calls===1?'':'s')+
    (r.tools?', '+r.tools+' tool call'+(r.tools===1?'':'s'):'')+' in '+(secs>=90?Math.round(secs/60)+' min':secs+' s')+'; '+(r.tokens||0).toLocaleString()+' tokens'+(r.cost?', '+money(r.cost):'')+'.'];
  ags.forEach(a=>lines.push('• '+a.name+(a.model&&a.model!==a.name?' ('+String(a.model).split('/').pop()+')':'')+': '+a.calls+' call'+(a.calls===1?'':'s')+(a.tools?', '+a.tools+' tool'+(a.tools===1?'':'s'):'')+(a.errors?', '+a.errors+' error'+(a.errors===1?'':'s'):'')));
  if(tl.length)lines.push('Tools: '+tl.join(', ')+'.');
  const errs=(r.steps||[]).filter(s=>s.kind==='error').slice(-2);if(errs.length)lines.push('Problems: '+errs.map(s=>s.what).join(' · '));
  const last=[...(r.steps||[])].reverse().find(s=>s.kind==='call'&&s.ok!==false);if(last&&last.what)lines.push('Last answer began: '+last.what.slice(0,140));
  lines.push('Outcome: '+(r.status==='running'?'still running':r.status==='failed'?'failed':'finished')+'.');
  return lines.join('\n');
}
/* Agents may read recaps when the person allows it: a tool, only listed while the setting is on. */
function hub53Tool(){
  if(!HUB53.agentsSee)return null;
  return{name:'replay_recap',source:'hub53',description:'Read recaps of recent agent runs in GlassBox (what each agent did, tools, cost, outcome). Input: {"area":"<tab id, optional>","last":3}.',
    schema:{type:'object',properties:{area:{type:'string'},last:{type:'number'}}}};
}
function hub53ToolRun(args){
  const area=String((args&&args.area)||'').trim(),n=Math.max(1,Math.min(10,+(args&&args.last)||3));
  const list=RUNS53.filter(r=>(!area||r.area===area)&&hub53On(r.area,'replay')).slice(-n);
  return list.length?list.map(hub53Recap).join('\n\n'):'No recorded runs'+(area?' in '+area:'')+' yet.';
}
function hub53Boot(){
  if(typeof LOG_LISTENERS!=='undefined')LOG_LISTENERS.push(hub53FromLog);
  hub53Load();
  setInterval(()=>{const now=Date.now();RUNS53.forEach(r=>{if(r.status==='running'&&now-r.t1>HUB53_GAP)hub53Close(r);});},30000);
}
