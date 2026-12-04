/* ═══════════════════ PASS 53 — FLOWS: n8n-style node charts and Kanban boards for every agent area ═══════════════════
   A flow is stored in n8n's own shape — nodes with unique names, and connections keyed by the source node's name — so it
   exports to n8n and n8n workflows import here. GlassBox's own nodes (ask a model, an S1 decision, a tool, a skill, a
   Kanban card, a replay note, a plugin node) run here, and export to n8n as HTTP or no-op nodes with the original kept in
   the node's notes, so a round trip loses nothing.
   Any area that uses agents can be MAPPED: its latest run (from the activity hub) becomes a chart with one branch per
   agent, and a mapped flow can stay LIVE (its nodes light up as that area works) or be branched off into a flow of its
   own. Boards turn runs into cards on their own, per area, and can be planned by AI. Everything is switchable per area. */
const FN53=[
  {type:'n8n-nodes-base.manualTrigger',label:'When you press Run',icon:'▶',trigger:1,params:{}},
  {type:'n8n-nodes-base.scheduleTrigger',label:'Every N minutes',icon:'⏰',trigger:1,params:{minutes:60}},
  {type:'glassbox.eventTrigger',label:'When an area finishes a run',icon:'📡',trigger:1,params:{area:'studio'}},
  {type:'glassbox.model',label:'Ask a model',icon:'🧠',params:{model:'',system:'',prompt:'{{ $json.text }}',maxTokens:1200}},
  {type:'glassbox.s1',label:'S1 decision',icon:'🎯',params:{question:'Is this ready?',type:'yes_no',options:'',model:''}},
  {type:'glassbox.tool',label:'Call a tool',icon:'🛠',params:{tool:'',args:'{}'}},
  {type:'glassbox.skill',label:'Load a skill',icon:'📘',params:{name:''}},
  {type:'glassbox.agent',label:'Agent step',icon:'🤖',params:{agent:'',area:'',model:'',prompt:''}},
  {type:'n8n-nodes-base.httpRequest',label:'HTTP request',icon:'🌐',params:{method:'GET',url:'',body:''}},
  {type:'n8n-nodes-base.code',label:'Code (sandboxed)',icon:'⌨️',params:{jsCode:'// items: [{json:{…}}]\nreturn items;'}},
  {type:'n8n-nodes-base.if',label:'If',icon:'⑂',outs:2,params:{left:'{{ $json.text }}',op:'contains',right:''}},
  {type:'n8n-nodes-base.set',label:'Set fields',icon:'✎',params:{fields:'status=done'}},
  {type:'n8n-nodes-base.merge',label:'Merge',icon:'⊕',params:{}},
  {type:'n8n-nodes-base.wait',label:'Wait',icon:'⏳',params:{seconds:1}},
  {type:'glassbox.board',label:'Kanban card',icon:'🗂',params:{column:'To do',title:'{{ $json.text }}'}},
  {type:'glassbox.replay',label:'Replay note',icon:'🎞',params:{text:'{{ $json.text }}'}},
  {type:'glassbox.plugin',label:'Plugin node',icon:'🧩',params:{ptype:''}},
  {type:'n8n-nodes-base.noOp',label:'No operation',icon:'○',params:{}},
];
const FN53_BY=new Map(FN53.map(t=>[t.type,t]));
const FLOW53_DEF={flows:[],boards:[],ui:{flow:null,board:null,tab:'flows'},cap:0.5};
let FLOW53=Object.assign({},FLOW53_DEF,store.get('flow53',{}));
['flows','boards'].forEach(k=>{if(!Array.isArray(FLOW53[k]))FLOW53[k]=[];});FLOW53.ui=Object.assign({},FLOW53_DEF.ui,FLOW53.ui||{});
let FLOW53_ST=0;const saveFlow53=()=>{clearTimeout(FLOW53_ST);FLOW53_ST=setTimeout(()=>store.set('flow53',FLOW53),250);};
/* PURE. A node's display info, plugin nodes included. */
const fn53Info=t=>FN53_BY.get(t)||(/^plugin:/.test(t)?{type:t,label:t.slice(7),icon:'🧩',params:{}}:{type:t,label:String(t).split('.').pop(),icon:'◇',params:{},foreign:1});
/* PURE. A unique node name within a flow. */
function flow53Name(fl,base){const names=new Set((fl.nodes||[]).map(n=>n.name));let b=String(base||'Node').slice(0,40),n=b,i=2;while(names.has(n))n=b+' '+(i++);return n;}
function flow53New(name){return{id:'f'+uid(),name:name||'New flow',nodes:[],connections:{},on:false,monitor:true,live:null,ts:nowISO(),runs:[]};}
function flow53AddNode(fl,type,x,y,params,name){
  const t=fn53Info(type);const n={id:uid(),name:flow53Name(fl,name||t.label),type,typeVersion:1,position:[Math.round(x||0),Math.round(y||0)],parameters:Object.assign({},t.params,params||{})};
  fl.nodes.push(n);return n;
}
function flow53Connect(fl,from,to,out){
  const o=out||0;const c=fl.connections[from]||(fl.connections[from]={main:[]});
  while(c.main.length<=o)c.main.push([]);if(!c.main[o].some(x=>x.node===to))c.main[o].push({node:to,type:'main',index:0});
}
/* PURE. Edges as a flat list {from,to,out}. */
function flow53Edges(fl){const out=[];Object.entries(fl.connections||{}).forEach(([from,c])=>((c&&c.main)||[]).forEach((arr,o)=>(arr||[]).forEach(x=>out.push({from,to:x.node,out:o}))));return out;}
function flow53RemoveNode(fl,name){fl.nodes=fl.nodes.filter(n=>n.name!==name);delete fl.connections[name];Object.values(fl.connections).forEach(c=>(c.main||[]).forEach((arr,i)=>{c.main[i]=(arr||[]).filter(x=>x.node!==name);}));}
function flow53Rename(fl,old,nw){
  nw=String(nw||'').trim().slice(0,40);if(!nw||nw===old)return old;nw=flow53Name(fl,nw);
  const n=fl.nodes.find(x=>x.name===old);if(!n)return old;n.name=nw;
  if(fl.connections[old]){fl.connections[nw]=fl.connections[old];delete fl.connections[old];}
  Object.values(fl.connections).forEach(c=>(c.main||[]).forEach(arr=>(arr||[]).forEach(x=>{if(x.node===old)x.node=nw;})));return nw;
}
/* PURE. Fill {{ … }} from the item and earlier nodes: $json.a.b, $json["a"], $node["Name"].json.a, $now. No code is run. */
function flow53Tpl(str,json,nodesOut){
  return String(str==null?'':str).replace(/\{\{\s*([^}]+?)\s*\}\}/g,(all,ex)=>{
    let base,path=ex.trim();
    if(path==='$now')return new Date().toISOString();
    let m=/^\$node\[\s*["']([^"']+)["']\s*\]\.json(.*)$/.exec(path);
    if(m){const o=nodesOut&&nodesOut[m[1]];base=o&&o[0]&&o[0][0]?o[0][0].json:undefined;path=m[2];}
    else if(/^\$json/.test(path)){base=json;path=path.slice(5);}else return all;
    const keys=[];path.replace(/\.([A-Za-z_$][\w$]*)|\[\s*["']?([^"'\]]+)["']?\s*\]/g,(x,a,b)=>{keys.push(a||b);return '';});
    let v=base;for(const k of keys){if(v==null)break;v=v[k];}
    return v==null?'':typeof v==='object'?JSON.stringify(v):String(v);
  });
}
/* PURE. The If node's test. */
function flow53Test(left,op,right){
  const l=String(left),r=String(right),n=parseFloat(l),m=parseFloat(r);
  switch(op){case 'equals':return l===r;case 'not equals':return l!==r;case 'contains':return l.toLowerCase().includes(r.toLowerCase());
    case 'not contains':return !l.toLowerCase().includes(r.toLowerCase());case 'gt':return n>m;case 'lt':return n<m;case 'exists':return l.trim()!=='';case 'empty':return l.trim()==='';
    case 'matches':try{return new RegExp(r,'i').test(l);}catch(_){return false;}default:return false;}
}
/* PURE. Run order (Kahn's algorithm). Returns {order, loop} — loop lists nodes caught in a cycle. */
function flow53Order(fl){
  const names=fl.nodes.map(n=>n.name),indeg=new Map(names.map(n=>[n,0])),edges=flow53Edges(fl).filter(e=>indeg.has(e.to)&&indeg.has(e.from));
  edges.forEach(e=>indeg.set(e.to,indeg.get(e.to)+1));
  const q=names.filter(n=>indeg.get(n)===0),order=[];
  while(q.length){const n=q.shift();order.push(n);edges.filter(e=>e.from===n).forEach(e=>{indeg.set(e.to,indeg.get(e.to)-1);if(indeg.get(e.to)===0)q.push(e.to);});}
  return{order,loop:names.filter(n=>!order.includes(n))};
}
/* Code nodes run in a throwaway opaque frame with no network, three seconds at most. */
function flow53Code(code,items){
  return new Promise(resolve=>{
    const f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts');f.hidden=true;f.title='code node';
    const tok='k'+uid();let done=false;
    const fin=v=>{if(done)return;done=true;clearTimeout(t);removeEventListener('message',onm);try{f.remove();}catch(_){}resolve(v);};
    const onm=e=>{if(e.source===f.contentWindow&&e.data&&e.data.tok===tok)fin(e.data.err?{error:e.data.err}:{items:e.data.items});};
    const t=setTimeout(()=>fin({error:'the code took longer than 3 s'}),3000);
    addEventListener('message',onm);
    f.srcdoc='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'"><script>(async function(){try{var items='+JSON.stringify(items).replace(/</g,'\\u003c')+
      ';var out=await (async function(items){\n'+String(code).replace(/<\/(script)/gi,'<\\/$1')+'\n})(items);if(!Array.isArray(out))out=[{json:out==null?{}:out}];parent.postMessage({tok:"'+tok+'",items:JSON.parse(JSON.stringify(out))},"*");}catch(e){parent.postMessage({tok:"'+tok+'",err:String(e&&e.message||e)},"*");}})();<\/script>';
    document.body.appendChild(f);
  });
}
/* Run one node over its input items. Returns outputs: an array per output port. */
async function flow53Exec(fl,n,items,ctx){
  const p=n.parameters||{},T=(s,j)=>flow53Tpl(s,j,ctx.out);const one=a=>[a];
  switch(n.type){
    case 'n8n-nodes-base.manualTrigger':case 'n8n-nodes-base.scheduleTrigger':case 'glassbox.eventTrigger':return one(items.length?items:[{json:ctx.input||{}}]);
    case 'glassbox.model':case 'glassbox.agent':{
      if(n.type==='glassbox.agent'&&!p.model&&!p.prompt)return one(items);           // a mapped step with nothing to run passes its items on
      const model=p.model&&uk46Known().includes(p.model)?p.model:primaryModel();const out=[];
      for(const it of items.slice(0,20)){
        const pin=priceIn(model),pout=priceOut(model),prompt=T(p.prompt||'{{ $json.text }}',it.json),est=(prompt.length/4)*pin+(+p.maxTokens||1200)*pout;
        if(ctx.spent+est>ctx.cap)throw new Error('stopped before "'+n.name+'": the '+money(ctx.cap)+' limit for one run would be passed');
        const acc=await streamComplete({model,maxTokens:Math.min(+p.maxTokens||1200,8000),_view:'flows',signal:ctx.signal,
          messages:[].concat(p.system?[{role:'system',content:T(p.system,it.json)}]:[],[{role:'user',content:prompt}])},null,ctx.signal,'flow: '+fl.name+' · '+n.name);
        ctx.spent+=acc.cost||0;out.push({json:Object.assign({},it.json,{text:String(acc.content||''),model:acc.freeModel||model,cost:acc.cost||0})});
      }
      return one(out);}
    case 'glassbox.s1':{const out=[];
      for(const it of items.slice(0,20)){
        const q={id:'q1',type:p.type||'yes_no',question:T(p.question,it.json)};
        if(q.type==='choice')q.options=String(p.options||'').split(',').map(x=>x.trim()).filter(Boolean).map(name=>({name}));
        if(q.type==='score')q.levels=String(p.options||'low,medium,high').split(',').map(x=>x.trim()).filter(Boolean);
        const res=await s1Decide52({input:typeof it.json.text==='string'?it.json.text:JSON.stringify(it.json),questions:[q]},p.model&&uk46Known().includes(p.model)?p.model:s1hModel52(),ctx.signal);
        ctx.spent+=(res.usage&&res.usage.cost)||0;const a=res.answers&&res.answers.q1;
        out.push({json:Object.assign({},it.json,{decision:a?(a.choice!=null?a.choice:a.score!=null?a.score:a.probabilities?(a.probabilities.yes>=0.5?'yes':'no'):''):'',confidence:a&&(a.confidence!=null?a.confidence:a.probabilities?Math.max(a.probabilities.yes,1-a.probabilities.yes):null)})});
      }return one(out);}
    case 'glassbox.tool':{const out=[];
      for(const it of items.slice(0,20)){let args={};try{args=JSON.parse(T(p.args||'{}',it.json)||'{}');}catch(e){throw new Error('the arguments are not JSON');}
        const r=await toolInvoke(p.tool,args);if(!r.ok)throw new Error(r.error||'the tool failed');
        out.push({json:Object.assign({},it.json,{result:typeof r.result==='string'?r.result.slice(0,20000):r.result})});}
      return one(out);}
    case 'glassbox.skill':{const s=SKILLS.find(x=>x.name===p.name);if(!s)throw new Error('no skill called '+p.name);return one(items.map(it=>({json:Object.assign({},it.json,{skill:s.name,instructions:String(s.body||'').slice(0,40000)})})));}
    case 'n8n-nodes-base.httpRequest':{const out=[];
      for(const it of items.slice(0,20)){const url=T(p.url,it.json);if(!/^https:\/\//i.test(url))throw new Error('only https:// addresses');
        const init={method:String(p.method||'GET').toUpperCase(),signal:ctx.signal};if(init.method!=='GET'&&p.body){init.body=T(p.body,it.json);init.headers={'content-type':'application/json'};}
        const r=await fetch(url,Object.assign({},init,{signal:ctx.signal}));const txt=(await r.text()).slice(0,200000);let body=txt;try{body=JSON.parse(txt);}catch(_){}
        out.push({json:Object.assign({},it.json,{status:r.status,body})});}
      return one(out);}
    case 'n8n-nodes-base.code':{const r=await flow53Code(p.jsCode||'return items;',items);if(r.error)throw new Error(r.error);return one((r.items||[]).map(x=>x&&x.json?x:{json:x}));}
    case 'n8n-nodes-base.if':{const t=[],f=[];items.forEach(it=>(flow53Test(T(p.left,it.json),p.op,T(p.right,it.json))?t:f).push(it));return[t,f];}
    case 'n8n-nodes-base.set':{const pairs=String(p.fields||'').split(/\n|;/).map(s=>s.split('=')).filter(x=>x[0]&&x[0].trim());
      return one(items.map(it=>{const j=Object.assign({},it.json);pairs.forEach(([k,...v])=>{j[k.trim()]=T(v.join('='),it.json);});return{json:j};}));}
    case 'n8n-nodes-base.merge':case 'n8n-nodes-base.noOp':return one(items);
    case 'n8n-nodes-base.wait':await sleep(Math.min(60,Math.max(0,+p.seconds||0))*1000);return one(items);
    case 'glassbox.board':{const b=board53Default();items.slice(0,50).forEach(it=>board53Add(b,{title:T(p.title,it.json).slice(0,140)||'(untitled)',col:p.column||'To do',flow:fl.id}));return one(items);}
    case 'glassbox.replay':items.slice(0,5).forEach(it=>hub53Step('flows',fl.name,'note',{what:T(p.text,it.json).slice(0,160),ok:true}));return one(items);
    case 'glassbox.plugin':{const v=await plug53RunNode(p.ptype,{name:n.name,parameters:p},items.map(i=>i.json));return one((Array.isArray(v)?v:[v]).map(j=>({json:j&&typeof j==='object'?j:{value:j}})));}
    default:
      if(/^plugin:/.test(n.type)){const v=await plug53RunNode(n.type.slice(7),{name:n.name,parameters:p},items.map(i=>i.json));return one((Array.isArray(v)?v:[v]).map(j=>({json:j&&typeof j==='object'?j:{value:j}})));}
      return one(items);                                                   // a node from n8n that only n8n can run: passed through
  }
}
const FLOW53_RUNNING=new Map();
async function flow53Run(fl,opts){
  opts=opts||{};if(FLOW53_RUNNING.has(fl.id))return toast('“'+fl.name+'” is already running');
  const {order,loop}=flow53Order(fl);if(loop.length){toast('This flow has a loop through '+loop.slice(0,3).join(', ')+' — remove one connection',5000);return null;}
  const ctl=new AbortController();FLOW53_RUNNING.set(fl.id,ctl);
  const ctx={out:{},input:opts.input||{},spent:0,cap:+FLOW53.cap||0.5,signal:ctl.signal};
  const res={t:Date.now(),status:'running',nodes:{},spent:0};fl.lastRun=res;flow53Paint();
  const incoming=name=>flow53Edges(fl).filter(e=>e.to===name);
  const triggers=fl.nodes.filter(n=>fn53Info(n.type).trigger).map(n=>n.name);
  const start=opts.from?[opts.from]:triggers.length?triggers:order.slice(0,1);
  try{
    for(const name of order){
      if(ctl.signal.aborted)throw new Error('stopped');
      const n=fl.nodes.find(x=>x.name===name);if(!n||n.disabled){ctx.out[name]=[incoming(name).flatMap(e=>(ctx.out[e.from]||[])[e.out]||[])];continue;}
      const inc=incoming(name);
      let items=inc.flatMap(e=>(ctx.out[e.from]||[])[e.out]||[]);
      if(!inc.length){if(!start.includes(name)){ctx.out[name]=[[]];continue;}items=[{json:ctx.input}];}
      else if(!items.length){ctx.out[name]=[[]];res.nodes[name]={ok:true,skipped:true};continue;}
      const t0=performance.now();res.nodes[name]={running:true};flow53Paint();
      try{const outs=await flow53Exec(fl,n,items,ctx);ctx.out[name]=outs;
        res.nodes[name]={ok:true,ms:Math.round(performance.now()-t0),n:(outs[0]||[]).length,preview:JSON.stringify(((outs[0]||[])[0]||{}).json||{}).slice(0,300)};
        if(fl.monitor!==false)hub53Step('flows',fl.name,/^glassbox\.(model|agent|s1)$/.test(n.type)?'call':n.type==='glassbox.tool'?'tool':'note',{what:n.name,ok:true,ms:res.nodes[name].ms,tool:n.type==='glassbox.tool'?n.parameters.tool:undefined});}
      catch(e){res.nodes[name]={ok:false,err:String(e&&e.message||e).slice(0,300)};if(fl.monitor!==false)hub53Step('flows',fl.name,'error',{what:n.name+': '+res.nodes[name].err,ok:false});throw e;}
      flow53Paint();
    }
    res.status='done';
  }catch(e){res.status='failed';res.error=String(e&&e.message||e);}
  finally{res.spent=ctx.spent;res.t1=Date.now();FLOW53_RUNNING.delete(fl.id);fl.runs=(fl.runs||[]).concat([{t:res.t,status:res.status,spent:res.spent}]).slice(-20);saveFlow53();flow53Paint();
    const r=RUNS53.filter(x=>x.area==='flows').slice(-1)[0];if(r&&r.status==='running')hub53Close(r,res.status==='failed');}
  return res;
}
/* PURE. Static audit of a flow. */
function flow53Audit(fl){
  const f=[],add=(sev,what)=>f.push({sev,what});const nodes=fl.nodes||[];
  if(!nodes.length){add('low','is empty');return f;}
  const ed=flow53Edges(fl),names=new Set(nodes.map(n=>n.name));
  if(!nodes.some(n=>fn53Info(n.type).trigger))add('medium','has no trigger, so it only runs from its first node');
  const {loop}=flow53Order(fl);if(loop.length)add('high','has a loop ('+loop.slice(0,3).join(', ')+') — it can never finish');
  ed.forEach(e=>{if(!names.has(e.to))add('high','connects to a node that does not exist ("'+e.to+'")');});
  nodes.forEach(n=>{const p=n.parameters||{},i=fn53Info(n.type);
    if(!i.trigger&&!ed.some(e=>e.to===n.name))add('low','"'+n.name+'" has nothing feeding it');
    if(n.type==='glassbox.model'&&!String(p.prompt||'').trim())add('medium','"'+n.name+'" asks the model nothing');
    if(n.type==='n8n-nodes-base.httpRequest'&&!/^https:\/\//i.test(String(p.url||'')))add('medium','"'+n.name+'" needs an https:// address');
    if(n.type==='glassbox.tool'&&!p.tool)add('medium','"'+n.name+'" names no tool');
    if(n.type==='glassbox.eventTrigger'&&p.area==='flows')add('high','"'+n.name+'" triggers on Flows itself — it would set itself off');
    if(i.foreign)add('low','"'+n.name+'" ('+n.type+') only runs in n8n; here it passes items through');
    const blob=JSON.stringify(p);if(/\b(sk-[A-Za-z0-9_-]{16,}|sk-ant-[A-Za-z0-9_-]{10,}|AIza[0-9A-Za-z_-]{30,}|ghp_[A-Za-z0-9]{30,}|Bearer\s+[A-Za-z0-9._-]{20,})/.test(blob))add('high','"'+n.name+'" has a key or token written into it — anyone you share this flow with gets it');
  });
  const models=nodes.filter(n=>/^glassbox\.(model|agent|s1)$/.test(n.type)).length;if(models>8)add('low',models+' model nodes: each run can cost up to the limit ('+money(FLOW53.cap)+')');
  if(nodes.length>80)add('low','has '+nodes.length+' nodes');
  return f;
}
/* n8n interchange. */
const N853_OUT={
  'n8n-nodes-base.manualTrigger':n=>({typeVersion:1,parameters:{}}),
  'n8n-nodes-base.scheduleTrigger':n=>({typeVersion:1.2,parameters:{rule:{interval:[{field:'minutes',minutesInterval:+n.parameters.minutes||60}]}}}),
  'n8n-nodes-base.httpRequest':n=>({typeVersion:4.2,parameters:Object.assign({method:n.parameters.method||'GET',url:n8x(n.parameters.url),options:{}},n.parameters.body?{sendBody:true,specifyBody:'json',jsonBody:n8x(n.parameters.body)}:{})}),
  'n8n-nodes-base.code':n=>({typeVersion:2,parameters:{jsCode:n.parameters.jsCode||'return items;'}}),
  'n8n-nodes-base.if':n=>({typeVersion:2.2,parameters:{conditions:{options:{caseSensitive:false,leftValue:'',typeValidation:'loose'},combinator:'and',conditions:[{id:uid(),leftValue:n8x(n.parameters.left),rightValue:n.parameters.right||'',operator:{type:'string',operation:{'equals':'equals','not equals':'notEquals','contains':'contains','not contains':'notContains','exists':'exists','empty':'empty','matches':'regex','gt':'gt','lt':'lt'}[n.parameters.op]||'contains'}}]},options:{}}}),
  'n8n-nodes-base.set':n=>({typeVersion:3.4,parameters:{assignments:{assignments:String(n.parameters.fields||'').split(/\n|;/).map(s=>s.split('=')).filter(x=>x[0]&&x[0].trim()).map(([k,...v])=>({id:uid(),name:k.trim(),value:n8x(v.join('=')),type:'string'}))},options:{}}}),
  'n8n-nodes-base.merge':n=>({typeVersion:3,parameters:{}}),
  'n8n-nodes-base.wait':n=>({typeVersion:1.1,parameters:{amount:+n.parameters.seconds||1,unit:'seconds'}}),
  'n8n-nodes-base.noOp':n=>({typeVersion:1,parameters:{}}),
};
const n8x=s=>/\{\{/.test(String(s||''))?'='+s:String(s||'');
function flow53ToN8n(fl){
  const nodes=fl.nodes.map(n=>{
    const f=N853_OUT[n.type];let o;
    if(f)o=Object.assign({id:n.id,name:n.name,type:n.type,position:n.position},f(n));
    else if(n.type==='glassbox.model'||n.type==='glassbox.agent'||n.type==='glassbox.s1')
      o={id:n.id,name:n.name,type:'n8n-nodes-base.httpRequest',typeVersion:4.2,position:n.position,
        parameters:{method:'POST',url:'https://openrouter.ai/api/v1/chat/completions',sendBody:true,specifyBody:'json',options:{},
          jsonBody:'='+JSON.stringify({model:n.parameters.model||'openai/gpt-5-mini',messages:[].concat(n.parameters.system?[{role:'system',content:n.parameters.system}]:[],[{role:'user',content:n.parameters.prompt||n.parameters.question||''}])})},
        notes:'glassbox:'+JSON.stringify({type:n.type,parameters:n.parameters})+'\nAdd an OpenRouter (or other OpenAI-compatible) header credential in n8n.'};
    else if(n.type.startsWith('n8n-')||n.type.startsWith('@n8n/'))o=Object.assign({},n,{typeVersion:n.typeVersion||1});
    else o={id:n.id,name:n.name,type:'n8n-nodes-base.noOp',typeVersion:1,position:n.position,parameters:{},notes:'glassbox:'+JSON.stringify({type:n.type,parameters:n.parameters})+'\nA GlassBox node: runs in GlassBox, passes items through in n8n.'};
    if(n.disabled)o.disabled=true;return o;
  });
  return{name:fl.name,nodes,connections:JSON.parse(JSON.stringify(fl.connections||{})),active:false,settings:{executionOrder:'v1'},meta:{generatedBy:'GlassBox Jet'},pinData:{}};
}
function flow53FromN8n(j){
  if(typeof j==='string')j=JSON.parse(j);
  if(j&&Array.isArray(j.workflows))j=j.workflows[0];if(j&&j.data&&Array.isArray(j.data.nodes))j=j.data;
  if(!j||!Array.isArray(j.nodes))throw new Error('no "nodes" array — not an n8n workflow');
  const fl=flow53New(String(j.name||'Imported flow').slice(0,80));
  const un=x=>String(x==null?'':x).replace(/^=/,'');
  j.nodes.forEach(n=>{
    const name=flow53Name(fl,n.name||'Node');let type=String(n.type||'n8n-nodes-base.noOp'),p=n.parameters||{},params={};
    const g=/^glassbox:(\{.*\})/m.exec(String(n.notes||''));
    if(g){try{const o=JSON.parse(g[1]);type=o.type;params=o.parameters||{};}catch(_){}}
    else if(type==='n8n-nodes-base.scheduleTrigger'){const iv=p.rule&&p.rule.interval&&p.rule.interval[0]||{};params={minutes:iv.minutesInterval||(iv.hoursInterval?iv.hoursInterval*60:60)};}
    else if(type==='n8n-nodes-base.httpRequest')params={method:p.method||'GET',url:un(p.url),body:un(p.jsonBody||p.body||'')};
    else if(type==='n8n-nodes-base.code')params={jsCode:p.jsCode||p.code||'return items;'};
    else if(type==='n8n-nodes-base.if'){const c=p.conditions&&p.conditions.conditions&&p.conditions.conditions[0]||{};const op=c.operator&&c.operator.operation||'contains';
      params={left:un(c.leftValue),right:un(c.rightValue),op:{equals:'equals',notEquals:'not equals',contains:'contains',notContains:'not contains',exists:'exists',empty:'empty',regex:'matches',gt:'gt',lt:'lt'}[op]||'contains'};}
    else if(type==='n8n-nodes-base.set'){const a=p.assignments&&p.assignments.assignments||[];params={fields:a.map(x=>x.name+'='+un(x.value)).join('\n')};}
    else if(type==='n8n-nodes-base.wait')params={seconds:p.unit==='minutes'?(+p.amount||1)*60:(+p.amount||1)};
    else params=p;
    const node={id:n.id||uid(),name,type,typeVersion:n.typeVersion||1,position:Array.isArray(n.position)?n.position.map(x=>+x||0):[0,0],parameters:FN53_BY.has(type)?Object.assign({},FN53_BY.get(type).params,params):params};
    if(n.disabled)node.disabled=true;fl.nodes.push(node);
    if(name!==n.name)node._from=n.name;
  });
  const map=new Map(fl.nodes.map(n=>[n._from||n.name,n.name]));fl.nodes.forEach(n=>delete n._from);
  Object.entries(j.connections||{}).forEach(([from,c])=>Object.entries(c||{}).forEach(([kind,outs])=>{if(kind!=='main')return;(outs||[]).forEach((arr,o)=>(arr||[]).forEach(x=>{if(map.has(from)&&map.has(x.node))flow53Connect(fl,map.get(from),map.get(x.node),o);}));}));
  return fl;
}
/* Map an area: its latest run becomes a chart, one branch per agent; with no run yet, the area's known shape. */
const MAP53_SHAPES={
  relay:[['Architect plans','glassbox.agent'],['Builder writes','glassbox.agent'],['Preview runs','glassbox.tool'],['Judge scores','glassbox.s1']],
  studio:[['Upgrade with AI','glassbox.agent'],['Preview','glassbox.tool']],
  games:[['Planner writes the manifest','glassbox.agent'],['Builder: one feature','glassbox.agent'],['Probe the game','glassbox.tool'],['Judge (harness-side)','glassbox.s1']],
  council:[['Seats answer','glassbox.agent'],['Chair merges','glassbox.agent']],
  sharness:[['S1 decides','glassbox.s1'],['S2 explains','glassbox.agent']],
  systemone:[['S1 decides','glassbox.s1']],
  assistant:[['Model answers','glassbox.agent'],['Tools','glassbox.tool']],
};
function flow53Map(area){
  const fl=flow53New('Map: '+hub53AreaLabel(area));fl.live={area};fl.monitor=true;
  const trig=flow53AddNode(fl,'glassbox.eventTrigger',40,160,{area},'When '+area+' runs');
  const runs=RUNS53.filter(r=>r.area===area);const r=runs[runs.length-1];
  const lanes=[];
  if(r&&r.steps.length){
    const ags=Object.keys(r.agents);
    ags.forEach(a=>{const seq=[];r.steps.filter(s=>s.agent===a&&s.kind!=='note').forEach(s=>{const key=s.kind==='tool'?'tool:'+s.tool:'call';if(!seq.length||seq[seq.length-1].key!==key)seq.push({key,s,n:1});else seq[seq.length-1].n++;});
      lanes.push({agent:a,model:r.agents[a].model,steps:seq.slice(0,10)});});
    fl.branchOf={area,run:r.id};
  }else{const shape=MAP53_SHAPES[area]||[['Model answers','glassbox.agent']];lanes.push({agent:area,steps:shape.map(([label,type])=>({key:type==='glassbox.tool'?'tool:'+label:'call',label,type,n:1}))});
    if(area==='relay'&&typeof OPS!=='undefined'&&OPS.swarm&&OPS.swarm.members){const m=OPS.swarm.members.filter(x=>x.on&&x.concern);if(m.length>1){lanes.length=0;m.forEach(x=>lanes.push({agent:'🐝 '+x.concern,model:x.model,steps:[{key:'call',label:'🐝 '+x.concern,type:'glassbox.agent',n:1}]}));}}}
  const merge=lanes.length>1?flow53AddNode(fl,'n8n-nodes-base.merge',0,0,{},'All agents done'):null;
  let maxX=0;
  lanes.forEach((ln,li)=>{let prev=trig.name,x=260;const y=60+li*120;
    ln.steps.forEach(st=>{const isTool=/^tool:/.test(st.key);const type=st.type||(isTool?'glassbox.tool':'glassbox.agent');
      const nm=st.label||(isTool?'🛠 '+st.key.slice(5):ln.agent)+(st.n>1?' ×'+st.n:'');
      const n=flow53AddNode(fl,type,x,y,type==='glassbox.agent'?{agent:ln.agent,area,model:''}:type==='glassbox.tool'?{tool:isTool&&!st.label?st.key.slice(5):''}:{},nm);
      flow53Connect(fl,prev,n.name);prev=n.name;x+=210;});
    maxX=Math.max(maxX,x);ln.last=prev;});
  const endX=maxX+20;
  if(merge){merge.position=[endX,60+(lanes.length-1)*60];lanes.forEach(ln=>flow53Connect(fl,ln.last,merge.name));}
  const card=flow53AddNode(fl,'glassbox.board',merge?endX+210:endX,merge?merge.position[1]:60,{column:'Done',title:'{{ $json.text }}'},'Card on the board');
  flow53Connect(fl,merge?merge.name:lanes[0].last,card.name);
  return fl;
}
/* AI: make or change a flow from a description, in n8n's JSON shape. */
async function flow53AiMake(ask,model,existing){
  const cat=FN53.map(t=>t.type+' — '+t.label+' · parameters '+JSON.stringify(t.params)).concat(plug53Nodes().map(n=>'plugin:'+n.type+' — '+n.label)).join('\n');
  const acc=await streamComplete({model:model||primaryModel(),maxTokens:5000,response_format:{type:'json_object'},_view:'flows',
    messages:[{role:'system',content:'You design GlassBox flows in n8n workflow JSON: {"name","nodes":[{"name","type","position":[x,y],"parameters"}],"connections":{"<source name>":{"main":[[{"node":"<target name>","type":"main","index":0}]]}}}. Node names unique. Start with a trigger. Lay nodes out left to right 220 px apart. The If node has two outputs: main[0] true, main[1] false. Use {{ $json.field }} to pass data. Never put keys or tokens in parameters. Node types you may use:\n'+cat+'\nReturn only the JSON.'},
      {role:'user',content:existing?'CHANGE THIS FLOW: '+ask+'\n\n'+JSON.stringify({name:existing.name,nodes:existing.nodes,connections:existing.connections}):'MAKE A FLOW: '+ask}]},null,null,'flow-maker');
  let j=null;try{j=JSON.parse(acc.content);}catch(_){try{j=JSON.parse((String(acc.content).match(/\{[\s\S]*\}/)||['{}'])[0]);}catch(__){}}
  if(!j||!Array.isArray(j.nodes))throw new Error('the model returned no flow');
  const fl=flow53FromN8n(j);if(existing){fl.id=existing.id;fl.on=existing.on;fl.monitor=existing.monitor;fl.runs=existing.runs;}
  return{flow:fl,cost:acc.cost||0};
}
/* ── Boards ── */
function board53Default(){let b=FLOW53.boards.find(x=>x.id===FLOW53.ui.board)||FLOW53.boards[0];
  if(!b){b={id:'b'+uid(),name:'Agent work',cols:['To do','Running','Done','Failed'],cards:[]};FLOW53.boards.push(b);FLOW53.ui.board=b.id;saveFlow53();}return b;}
function board53Add(b,c){const card={id:'k'+uid(),col:b.cols.includes(c.col)?c.col:b.cols[0],title:String(c.title||'').slice(0,160),area:c.area||'',run:c.run||'',flow:c.flow||'',note:String(c.note||'').slice(0,600),ts:Date.now()};
  b.cards.push(card);if(b.cards.length>400)b.cards.splice(0,b.cards.length-400);saveFlow53();if(currentView()==='flows')board53Paint();return card;}
function board53Move(b,id,col){const c=b.cards.find(x=>x.id===id);if(c&&b.cols.includes(col)){c.col=col;c.ts=Date.now();saveFlow53();}}
async function board53AiPlan(b,ask,model){
  const acc=await streamComplete({model:model||primaryModel(),maxTokens:2500,response_format:{type:'json_object'},_view:'flows',
    messages:[{role:'system',content:'Break a project into Kanban cards: small, concrete, each finishable in one sitting, with a one-line note on how to check it is done. Columns available: '+b.cols.join(', ')+'. Return JSON {"cards":[{"title","column","note"}]}.'},{role:'user',content:ask}]},null,null,'board-planner');
  let j=null;try{j=JSON.parse(acc.content);}catch(_){try{j=JSON.parse((String(acc.content).match(/\{[\s\S]*\}/)||['{}'])[0]);}catch(__){}}
  const cards=(j&&j.cards||[]).slice(0,40);cards.forEach(c=>board53Add(b,{title:c.title,col:c.column,note:c.note}));return{n:cards.length,cost:acc.cost||0};
}
/* The hub drives live flows, event triggers and auto-cards. */
const FLOW53_LIT=new Map();
function flow53OnHub(kind,r,st){
  if(r.area!=='flows'&&hub53On(r.area,'board')){const b=board53Default();
    if(kind==='start')board53Add(b,{title:hub53AreaLabel(r.area)+(r.title?': '+r.title:''),col:'Running',area:r.area,run:r.id});
    if(kind==='end'){const c=b.cards.find(x=>x.run===r.id);if(c){board53Move(b,c.id,r.status==='failed'?'Failed':'Done');if(r.title&&!c.title.includes(r.title))c.title=(hub53AreaLabel(r.area)+': '+r.title).slice(0,160);c.note=hub53Recap(r).split('\n')[0];saveFlow53();if(currentView()==='flows')board53Paint();}}}
  if(kind==='step'&&st){FLOW53.flows.forEach(fl=>{if(!fl.live||fl.live.area!==r.area||fl.monitor===false)return;
    const n=fl.nodes.find(x=>(x.type==='glassbox.agent'&&x.parameters.agent===st.agent)||(x.type==='glassbox.tool'&&st.tool&&x.parameters.tool===st.tool));
    if(n){FLOW53_LIT.set(fl.id+'|'+n.name,Date.now());if(FLOW53.ui.flow===fl.id&&currentView()==='flows')flow53Paint();}});}
  if(kind==='end'&&r.area!=='flows')FLOW53.flows.forEach(fl=>{if(!fl.on)return;const t=fl.nodes.find(n=>n.type==='glassbox.eventTrigger'&&n.parameters.area===r.area);
    if(t)flow53Run(fl,{input:{area:r.area,text:hub53Recap(r),status:r.status,cost:r.cost},from:t.name});});
}
function flow53Boot(){
  HUB53_SUBS.add(flow53OnHub);
  setInterval(()=>{const now=Date.now();FLOW53.flows.forEach(fl=>{if(!fl.on)return;const t=fl.nodes.find(n=>n.type==='n8n-nodes-base.scheduleTrigger');if(!t)return;
    const every=Math.max(1,+t.parameters.minutes||60)*60000;fl.nextAt=fl.nextAt||now+every;if(now>=fl.nextAt){fl.nextAt=now+every;flow53Run(fl,{from:t.name});}});},60000);
}
/* ── The tab: chart editor, boards, and what is watched ── */
const FV53={k:1,tx:0,ty:0,sel:null,drag:null,edgeSel:null};
function flow53Cur(){return FLOW53.flows.find(f=>f.id===FLOW53.ui.flow)||FLOW53.flows[0]||null;}
function flow53Render(){
  const v=$('#view-flows');if(!v)return;const w=v.querySelector('.wrap');
  if(!w._f53){w._f53=1;w.innerHTML=`<div class="card"><h2 style="margin-top:0">🔀 Flows &amp; Boards</h2>
    <p class="help">Node charts in n8n's format, for anything agents do in GlassBox. Map an area to see its agents as a chart (live as it works), branch off a copy to run yourself, or describe a flow and have a model draw it. Import and export n8n workflows. Boards turn runs into cards on their own, or plan a project with AI.</p>
    <div class="row" role="tablist" style="gap:6px;flex-wrap:wrap"><button class="btn small" data-f53tab="flows" type="button" role="tab">Flows</button><button class="btn ghost small" data-f53tab="board" type="button" role="tab">Boards</button><button class="btn ghost small" data-f53tab="watch" type="button" role="tab">What is watched</button></div></div>
    <div id="f53-flows"></div><div id="f53-board" hidden></div><div id="f53-watch" hidden></div>`;
    w.querySelectorAll('[data-f53tab]').forEach(b=>b.onclick=()=>{FLOW53.ui.tab=b.dataset.f53tab;saveFlow53();flow53Render();});}
  w.querySelectorAll('[data-f53tab]').forEach(b=>{const on=b.dataset.f53tab===FLOW53.ui.tab;b.className='btn small'+(on?'':' ghost');b.setAttribute('aria-selected',on);});
  ['flows','board','watch'].forEach(t=>{$('#f53-'+t).hidden=FLOW53.ui.tab!==t;});
  if(FLOW53.ui.tab==='flows')flow53PaintShell();else if(FLOW53.ui.tab==='board')board53Paint();else watch53Paint();
}
function flow53PaintShell(){
  const box=$('#f53-flows');const fl=flow53Cur();
  box.innerHTML=`<div class="card"><div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">
      <select id="f53-pick" aria-label="Flow" style="flex:1 1 180px">${FLOW53.flows.map(f=>`<option value="${f.id}" ${fl&&f.id===fl.id?'selected':''}>${f.live?'● ':''}${esc(f.name)}</option>`).join('')||'<option>(no flows yet)</option>'}</select>
      <button class="btn ghost small" id="f53-new" type="button">＋ New</button><button class="btn ghost small" id="f53-map" type="button">Map an area</button>
      <label class="btn ghost small" style="cursor:pointer;display:inline-flex;align-items:center">Import n8n<input type="file" id="f53-imp" accept=".json,application/json" hidden></label>
      <button class="btn ghost small" id="f53-exp" type="button" ${fl?'':'disabled'}>Export n8n</button></div>
    <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><input id="f53-ask" placeholder="Describe a flow — e.g. every hour, ask a model for AI news, decide with S1 if it matters, and add a card" style="flex:1 1 240px" aria-label="Describe a flow">
      <div class="mp" id="f53-model" style="min-width:200px;flex:0 1 220px"></div><button class="btn small" id="f53-ai" type="button">Draw it</button><button class="btn ghost small" id="f53-aimod" type="button" ${fl?'':'disabled'}>Change with AI</button></div></div>
  ${fl?`<div class="card" style="padding:8px"><div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">
      <input id="f53-name" value="${esc(fl.name)}" aria-label="Flow name" style="flex:1 1 160px"><select id="f53-add" aria-label="Add a node"><option value="">＋ Add a node…</option>${FN53.map(t=>`<option value="${t.type}">${t.icon} ${esc(t.label)}</option>`).join('')}${plug53Nodes().map(n=>`<option value="plugin:${esc(n.type)}">🧩 ${esc(n.label)} (${esc(n.pluginName)})</option>`).join('')}</select>
      <button class="btn small" id="f53-run" type="button">${FLOW53_RUNNING.has(fl.id)?'■ Stop':'▶ Run'}</button>
      <label class="row mini" style="gap:4px"><input type="checkbox" id="f53-on" ${fl.on?'checked':''}> triggers on</label><label class="row mini" style="gap:4px"><input type="checkbox" id="f53-mon" ${fl.monitor!==false?'checked':''}> monitored</label>
      ${fl.live?`<span class="pill-sm" title="Lights up as ${esc(fl.live.area)} works">● live: ${esc(hub53AreaLabel(fl.live.area))}</span><button class="btn ghost small" id="f53-branch" type="button">Branch off</button>`:''}
      <button class="btn ghost small" id="f53-audit" type="button">Audit</button><button class="btn ghost small" id="f53-del" type="button">Delete</button>
      <span class="row mini" style="gap:4px;margin-left:auto"><button class="btn ghost small" id="f53-zo" type="button" aria-label="Zoom out">−</button><button class="btn ghost small" id="f53-zi" type="button" aria-label="Zoom in">＋</button><button class="btn ghost small" id="f53-fit" type="button">Fit</button></span></div>
    <div id="f53-canvas" style="position:relative;margin-top:6px;height:min(62vh,560px);min-height:300px;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--panel2,rgba(127,127,127,.06));touch-action:none"></div>
    <div class="mini muted" id="f53-status" style="margin-top:4px"></div><div id="f53-insp"></div></div>`:''}`;
  pickers.f53=makePicker('#f53-model',{value:FLOW53.model||primaryModel(),role:'any',onchange:id=>{FLOW53.model=id;saveFlow53();}});
  $('#f53-pick').onchange=e=>{FLOW53.ui.flow=e.target.value;FV53.sel=null;saveFlow53();flow53PaintShell();flow53Fit();};
  $('#f53-new').onclick=()=>{const f=flow53New('Flow '+(FLOW53.flows.length+1));flow53AddNode(f,'n8n-nodes-base.manualTrigger',40,120);FLOW53.flows.push(f);FLOW53.ui.flow=f.id;saveFlow53();flow53PaintShell();flow53Fit();};
  $('#f53-map').onclick=()=>{const areas=[...new Set(RUNS53.map(r=>r.area).concat(Object.keys(MAP53_SHAPES)))];
    openModal(`<h3 style="margin-top:0">Map an area as a flow</h3><p class="mini muted">Its latest run becomes a chart (one branch per agent) that lights up as the area works. With no run yet, you get the area's usual shape.</p>
      <div class="row" style="gap:6px;flex-wrap:wrap">${areas.map(a=>`<button class="btn ghost small" data-f53map="${esc(a)}" type="button">${esc(hub53AreaLabel(a))}${RUNS53.some(r=>r.area===a)?' ●':''}</button>`).join('')}</div>`);
    document.querySelectorAll('[data-f53map]').forEach(b=>b.onclick=()=>{const f=flow53Map(b.dataset.f53map);FLOW53.flows.push(f);FLOW53.ui.flow=f.id;saveFlow53();closeModal();flow53PaintShell();flow53Fit();});};
  $('#f53-imp').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const f=flow53FromN8n(await file.text());FLOW53.flows.push(f);FLOW53.ui.flow=f.id;saveFlow53();toast('Imported “'+f.name+'” ('+f.nodes.length+' nodes)');flow53PaintShell();flow53Fit();}catch(err){toast('Could not import: '+err.message,5000);}};
  const exp=$('#f53-exp');if(exp)exp.onclick=()=>{const f=flow53Cur();downloadBlob(String(f.name).replace(/[^\w-]+/g,'-')+'.n8n.json',new Blob([JSON.stringify(flow53ToN8n(f),null,1)],{type:'application/json'}));};
  $('#f53-ai').onclick=async()=>{const ask=$('#f53-ask').value.trim();if(!ask)return toast('Describe the flow first');const b=$('#f53-ai');b.disabled=true;b.textContent='Drawing…';
    try{const r=await flow53AiMake(ask,pickers.f53.get());FLOW53.flows.push(r.flow);FLOW53.ui.flow=r.flow.id;saveFlow53();const a=flow53Audit(r.flow);toast('Drew “'+r.flow.name+'” ('+money(r.cost)+')'+(a.length?' — audit: '+a[0].what:''),5000);}catch(e){toast('Could not draw it: '+e.message,5000);}flow53PaintShell();flow53Fit();};
  const aimod=$('#f53-aimod');if(aimod)aimod.onclick=async()=>{const f=flow53Cur();const ask=$('#f53-ask').value.trim()||prompt('How should “'+f.name+'” change?');if(!ask)return;aimod.disabled=true;aimod.textContent='Changing…';
    try{const r=await flow53AiMake(ask,pickers.f53.get(),f);Object.assign(f,r.flow);saveFlow53();toast('Changed ('+money(r.cost)+')');}catch(e){toast('Could not change it: '+e.message,5000);}flow53PaintShell();flow53Fit();};
  if(!fl)return;
  $('#f53-name').onchange=e=>{fl.name=e.target.value.slice(0,80)||fl.name;saveFlow53();};
  $('#f53-add').onchange=e=>{const t=e.target.value;if(!t)return;const n=flow53AddNode(fl,t,(-FV53.tx+80)/FV53.k,(-FV53.ty+80)/FV53.k);
    if(FV53.sel&&fl.nodes.some(x=>x.name===FV53.sel))flow53Connect(fl,FV53.sel,n.name);FV53.sel=n.name;saveFlow53();e.target.value='';flow53Paint();};
  $('#f53-run').onclick=()=>{const c=FLOW53_RUNNING.get(fl.id);if(c){c.abort();return;}
    const models=fl.nodes.filter(n=>/^glassbox\.(model|s1)$/.test(n.type)||(n.type==='glassbox.agent'&&(n.parameters.model||n.parameters.prompt))).length;
    $('#f53-status').textContent=models?models+' model node(s) — this run stops before passing '+money(FLOW53.cap):'';flow53Run(fl);};
  $('#f53-on').onchange=e=>{fl.on=e.target.checked;fl.nextAt=0;saveFlow53();};
  $('#f53-mon').onchange=e=>{fl.monitor=e.target.checked;saveFlow53();};
  const br=$('#f53-branch');if(br)br.onclick=()=>{const c=JSON.parse(JSON.stringify(fl));c.id='f'+uid();c.name=fl.name.replace(/^Map: /,'')+' (branch)';c.live=null;c.lastRun=null;c.runs=[];c.branchOf=Object.assign({},fl.branchOf||{},{flow:fl.id});
    c.nodes.forEach(n=>{if(n.type==='glassbox.agent'&&!n.parameters.prompt)n.parameters.prompt='{{ $json.text }}';});FLOW53.flows.push(c);FLOW53.ui.flow=c.id;saveFlow53();toast('Branched off — this copy runs on its own',2600);flow53PaintShell();flow53Fit();};
  $('#f53-audit').onclick=()=>{const a=flow53Audit(fl),sc=plug53Score(a);$('#f53-status').innerHTML='Audit '+sc.score+(a.length?': '+a.map(x=>`<span class="pill-sm">${x.sev}</span> ${esc(x.what)}`).join(' · '):' — no problems found');};
  $('#f53-del').onclick=()=>{if(!confirm('Delete the flow “'+fl.name+'”?'))return;FLOW53.flows=FLOW53.flows.filter(f=>f!==fl);FLOW53.ui.flow=FLOW53.flows[0]&&FLOW53.flows[0].id;saveFlow53();flow53PaintShell();};
  $('#f53-zi').onclick=()=>{FV53.k=Math.min(2.5,FV53.k*1.2);flow53Paint();};$('#f53-zo').onclick=()=>{FV53.k=Math.max(0.25,FV53.k/1.2);flow53Paint();};$('#f53-fit').onclick=flow53Fit;
  flow53Wire();flow53Paint();
}
const NW53=170,NH53=54;
function flow53Fit(){const fl=flow53Cur(),c=$('#f53-canvas');if(!fl||!c||!fl.nodes.length)return flow53Paint();
  const xs=fl.nodes.map(n=>n.position[0]),ys=fl.nodes.map(n=>n.position[1]);const x0=Math.min(...xs)-30,y0=Math.min(...ys)-30,x1=Math.max(...xs)+NW53+30,y1=Math.max(...ys)+NH53+30;
  const W=c.clientWidth||600,H=c.clientHeight||400;FV53.k=Math.max(0.25,Math.min(1.4,Math.min(W/(x1-x0),H/(y1-y0))));FV53.tx=-x0*FV53.k+(W-(x1-x0)*FV53.k)/2;FV53.ty=-y0*FV53.k+(H-(y1-y0)*FV53.k)/2;flow53Paint();}
/* One paint per frame: pointer moves arrive at up to 120 Hz on phones, and each paint rebuilds the chart's SVG. */
function flow53Paint(){if(FV53.raf)return;FV53.raf=requestAnimationFrame(()=>{FV53.raf=0;flow53PaintNow();});}
function flow53PaintNow(){
  const fl=flow53Cur(),c=$('#f53-canvas');if(!fl||!c||!c.isConnected)return;
  const run=fl.lastRun||{nodes:{}},now=Date.now();
  const pos=new Map(fl.nodes.map(n=>[n.name,n]));
  const edges=flow53Edges(fl).filter(e=>pos.has(e.from)&&pos.has(e.to)).map(e=>{const a=pos.get(e.from),b=pos.get(e.to),outs=fn53Info(a.type).outs||1;
    const x1=a.position[0]+NW53,y1=a.position[1]+NH53*(outs>1?(e.out===0?0.3:0.7):0.5),x2=b.position[0],y2=b.position[1]+NH53/2,dx=Math.max(40,Math.abs(x2-x1)/2);
    const sel=FV53.edgeSel&&FV53.edgeSel.from===e.from&&FV53.edgeSel.to===e.to&&FV53.edgeSel.out===e.out;
    return`<path d="M${x1},${y1} C${x1+dx},${y1} ${x2-dx},${y2} ${x2},${y2}" fill="none" stroke="${sel?'var(--accent)':'var(--muted,#888)'}" stroke-width="${sel?3:2}" data-f53edge="${esc(JSON.stringify(e))}" style="cursor:pointer"/>`+(outs>1?`<text x="${x1+6}" y="${y1-4}" font-size="10" fill="var(--muted,#888)">${e.out===0?'true':'false'}</text>`:'');}).join('');
  const nodes=fl.nodes.map(n=>{const i=fn53Info(n.type),st=run.nodes[n.name]||{},lit=now-(FLOW53_LIT.get(fl.id+'|'+n.name)||0)<2500,outs=i.outs||1;
    const col=st.running||lit?'var(--accent)':st.ok===false?'var(--bad)':st.ok?'var(--good)':'var(--line)';
    return`<g transform="translate(${n.position[0]},${n.position[1]})" data-f53node="${esc(n.name)}" style="cursor:grab" opacity="${n.disabled?0.45:1}">
      <rect width="${NW53}" height="${NH53}" rx="10" fill="var(--panel,#1b1d22)" stroke="${FV53.sel===n.name?'var(--accent)':col}" stroke-width="${FV53.sel===n.name||lit||st.running?3:1.5}"/>
      <text x="12" y="23" font-size="16">${i.icon}</text><text x="36" y="22" font-size="12" font-weight="600" fill="var(--text,#eee)">${esc(n.name.length>18?n.name.slice(0,17)+'…':n.name)}</text>
      <text x="36" y="40" font-size="10" fill="var(--muted,#999)">${esc((st.err?'✗ '+st.err:st.ok&&!st.skipped?'✓ '+(st.n!=null?st.n+' item'+(st.n===1?'':'s'):'')+(st.ms!=null?' · '+st.ms+' ms':''):st.running?'running…':i.label).slice(0,26))}</text>
      ${i.trigger?'':`<circle cx="0" cy="${NH53/2}" r="7" fill="var(--panel,#1b1d22)" stroke="var(--muted,#888)" data-f53in="${esc(n.name)}"/>`}
      ${Array.from({length:outs},(_,o)=>`<circle cx="${NW53}" cy="${NH53*(outs>1?(o===0?0.3:0.7):0.5)}" r="8" fill="var(--accent)" data-f53out="${esc(n.name)}" data-f53o="${o}" style="cursor:crosshair"/>`).join('')}</g>`;}).join('');
  c.innerHTML=`<svg width="100%" height="100%" style="display:block" role="img" aria-label="Flow chart: ${esc(fl.name)}, ${fl.nodes.length} nodes"><g transform="translate(${FV53.tx},${FV53.ty}) scale(${FV53.k})">${edges}${nodes}${FV53.drag&&FV53.drag.kind==='wire'?`<path d="M${FV53.drag.x1},${FV53.drag.y1} L${FV53.drag.x2},${FV53.drag.y2}" stroke="var(--accent)" stroke-width="2" stroke-dasharray="5 4" fill="none"/>`:''}</g></svg>`;
  const s=$('#f53-status');if(s&&run.status&&!s._held)s.textContent=run.status==='running'?'Running…':'Last run: '+run.status+(run.error?' — '+run.error:'')+(run.spent?' · '+money(run.spent):'');
  flow53Insp();
}
function flow53Wire(){
  const c=$('#f53-canvas');if(!c)return;const pts=new Map();
  const world=e=>{const r=c.getBoundingClientRect();return{x:(e.clientX-r.left-FV53.tx)/FV53.k,y:(e.clientY-r.top-FV53.ty)/FV53.k};};
  c.onpointerdown=e=>{
    pts.set(e.pointerId,{x:e.clientX,y:e.clientY});c.setPointerCapture(e.pointerId);
    if(pts.size===2){FV53.drag={kind:'pinch',d:null,k:FV53.k};return;}
    const fl=flow53Cur();const out=e.target.closest('[data-f53out]'),node=e.target.closest('[data-f53node]'),edge=e.target.closest('[data-f53edge]');
    if(out){const n=fl.nodes.find(x=>x.name===out.dataset.f53out),o=+out.dataset.f53o,outs=fn53Info(n.type).outs||1;FV53.drag={kind:'wire',from:n.name,out:o,x1:n.position[0]+NW53,y1:n.position[1]+NH53*(outs>1?(o===0?0.3:0.7):0.5),x2:n.position[0]+NW53,y2:n.position[1]+NH53/2};return;}
    if(node){const n=fl.nodes.find(x=>x.name===node.dataset.f53node);const p=world(e);FV53.sel=n.name;FV53.edgeSel=null;FV53.drag={kind:'node',n,dx:p.x-n.position[0],dy:p.y-n.position[1],moved:false};flow53Paint();return;}
    if(edge){try{FV53.edgeSel=JSON.parse(edge.dataset.f53edge);FV53.sel=null;}catch(_){}flow53Paint();return;}
    FV53.sel=null;FV53.edgeSel=null;FV53.drag={kind:'pan',x:e.clientX,y:e.clientY,tx:FV53.tx,ty:FV53.ty};flow53Paint();
  };
  c.onpointermove=e=>{
    if(pts.has(e.pointerId))pts.set(e.pointerId,{x:e.clientX,y:e.clientY});const d=FV53.drag;if(!d)return;
    if(d.kind==='pinch'&&pts.size===2){const [a,b]=[...pts.values()];const dist=Math.hypot(a.x-b.x,a.y-b.y);if(d.d==null)d.d=dist;FV53.k=Math.max(0.25,Math.min(2.5,d.k*dist/d.d));flow53Paint();return;}
    if(d.kind==='pan'){FV53.tx=d.tx+e.clientX-d.x;FV53.ty=d.ty+e.clientY-d.y;flow53Paint();return;}
    const p=world(e);
    if(d.kind==='node'){d.n.position=[Math.round((p.x-d.dx)/8)*8,Math.round((p.y-d.dy)/8)*8];d.moved=true;flow53Paint();return;}
    if(d.kind==='wire'){d.x2=p.x;d.y2=p.y;flow53Paint();}
  };
  const up=e=>{
    pts.delete(e.pointerId);const d=FV53.drag;if(!d)return;FV53.drag=null;const fl=flow53Cur();
    if(d.kind==='wire'){const p=world(e);const t=fl.nodes.find(n=>p.x>=n.position[0]-12&&p.x<=n.position[0]+NW53&&p.y>=n.position[1]&&p.y<=n.position[1]+NH53);
      if(t&&t.name!==d.from&&!fn53Info(t.type).trigger){flow53Connect(fl,d.from,t.name,d.out);if(flow53Order(fl).loop.length){const c2=fl.connections[d.from].main[d.out];c2.splice(c2.findIndex(x=>x.node===t.name),1);toast('That connection would make a loop');}}
      saveFlow53();}
    if(d.kind==='node'&&d.moved)saveFlow53();
    flow53Paint();
  };
  c.onpointerup=up;c.onpointercancel=up;
  c.onwheel=e=>{e.preventDefault();const r=c.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top,k0=FV53.k;FV53.k=Math.max(0.25,Math.min(2.5,k0*(e.deltaY<0?1.1:1/1.1)));FV53.tx=mx-(mx-FV53.tx)*FV53.k/k0;FV53.ty=my-(my-FV53.ty)*FV53.k/k0;flow53Paint();};
}
function flow53Insp(){
  const box=$('#f53-insp'),fl=flow53Cur();if(!box||!fl)return;
  if(FV53.edgeSel){const ek='e|'+FV53.edgeSel.from+'|'+FV53.edgeSel.to+'|'+FV53.edgeSel.out;if(box.dataset.node===ek)return;box.dataset.node=ek;box.innerHTML=`<div class="row" style="gap:8px;margin-top:6px;align-items:center"><span class="mini">${esc(FV53.edgeSel.from)} → ${esc(FV53.edgeSel.to)}</span><button class="btn ghost small" id="f53-edel" type="button">Remove connection</button></div>`;
    $('#f53-edel').onclick=()=>{const e=FV53.edgeSel,c=fl.connections[e.from];if(c&&c.main[e.out])c.main[e.out]=c.main[e.out].filter(x=>x.node!==e.to);FV53.edgeSel=null;saveFlow53();flow53Paint();};return;}
  const n=fl.nodes.find(x=>x.name===FV53.sel);if(!n){if(box.dataset.node==='none')return;box.dataset.node='none';box.innerHTML='<div class="mini muted" style="margin-top:6px">Tap a node to edit it. Drag from its right dot to another node to connect. Drag the background to move around; pinch or use ± to zoom.</div>';return;}
  /* Rebuilt only when the selection or its last result changes — never per paint (a drag paints every frame), and never
     under the person's cursor. */
  const st0=fl.lastRun&&fl.lastRun.nodes[n.name],key=fl.id+'|'+n.name+'|'+(st0?(st0.ok===false?'x':st0.ok?'v':'r')+(fl.lastRun.t||0):'');
  if(box.dataset.node===key||(box.dataset.node&&box.dataset.node.startsWith(fl.id+'|'+n.name+'|')&&box.contains(document.activeElement)))return;
  box.dataset.node=key;const i=fn53Info(n.type),p=n.parameters||{};
  const field=(k,v)=>{const long=/prompt|system|jsCode|body|fields|instructions|args/.test(k);const id='f53p-'+k;
    if(k==='model')return`<label class="mini" for="${id}">${k}</label><div class="mp" id="${id}" data-f53model="1"></div>`;
    if(k==='op')return`<label class="mini" for="${id}">test</label><select id="${id}" data-f53k="op">${['contains','not contains','equals','not equals','gt','lt','exists','empty','matches'].map(o=>`<option ${o===v?'selected':''}>${o}</option>`).join('')}</select>`;
    if(k==='type'&&n.type==='glassbox.s1')return`<label class="mini" for="${id}">answer type</label><select id="${id}" data-f53k="type">${['yes_no','choice','score'].map(o=>`<option ${o===v?'selected':''}>${o}</option>`).join('')}</select>`;
    if(k==='area')return`<label class="mini" for="${id}">area</label><select id="${id}" data-f53k="area">${[...document.querySelectorAll('.tab[data-view]')].map(t=>t.dataset.view).filter((x,j,a)=>a.indexOf(x)===j&&x!=='flows').map(a=>`<option value="${a}" ${a===v?'selected':''}>${esc(hub53AreaLabel(a))}</option>`).join('')}</select>`;
    if(k==='tool')return`<label class="mini" for="${id}">tool</label><select id="${id}" data-f53k="tool"><option value="">—</option>${toolNames().map(t=>`<option ${t===v?'selected':''}>${esc(t)}</option>`).join('')}</select>`;
    if(k==='name'&&n.type==='glassbox.skill')return`<label class="mini" for="${id}">skill</label><select id="${id}" data-f53k="name">${SKILLS.map(s=>`<option ${s.name===v?'selected':''}>${esc(s.name)}</option>`).join('')}</select>`;
    return`<label class="mini" for="${id}">${esc(k)}</label>${long?`<textarea id="${id}" data-f53k="${esc(k)}" rows="${k==='jsCode'?7:3}" class="${k==='jsCode'?'mono':''}">${esc(typeof v==='object'?JSON.stringify(v):v)}</textarea>`:`<input id="${id}" data-f53k="${esc(k)}" value="${esc(typeof v==='object'?JSON.stringify(v):v)}">`}`;};
  const st=(fl.lastRun&&fl.lastRun.nodes[n.name])||null;
  box.innerHTML=`<div class="card" style="margin-top:8px"><div class="row" style="gap:6px;align-items:center;flex-wrap:wrap"><span style="font-size:18px">${i.icon}</span><input id="f53-nname" value="${esc(n.name)}" aria-label="Node name" style="flex:1 1 140px"><span class="mini muted">${esc(i.label)}${i.foreign?' — runs only in n8n':''}</span>
      <label class="row mini" style="gap:4px"><input type="checkbox" id="f53-ndis" ${n.disabled?'checked':''}> off</label><button class="btn ghost small" id="f53-nrun" type="button">Run from here</button><button class="btn ghost small" id="f53-ndel" type="button">Delete</button></div>
    <div style="display:grid;gap:4px;margin-top:6px">${Object.entries(p).map(([k,v])=>field(k,v)).join('')}</div>
    ${st&&(st.preview||st.err)?`<pre class="mini" style="white-space:pre-wrap;max-height:160px;overflow:auto;margin-top:6px">${esc(st.err||st.preview)}</pre>`:''}</div>`;
  box.querySelectorAll('[data-f53k]').forEach(el=>el.onchange=()=>{const k=el.dataset.f53k;let v=el.value;if(/^(minutes|seconds|maxTokens)$/.test(k))v=+v||0;n.parameters[k]=v;saveFlow53();});
  const mp=box.querySelector('[data-f53model]');if(mp)makePicker(mp,{value:p.model||primaryModel(),role:'any',onchange:id=>{n.parameters.model=id;saveFlow53();}});
  $('#f53-nname').onchange=e=>{const nw=flow53Rename(fl,n.name,e.target.value);FV53.sel=nw;box.dataset.node='';saveFlow53();flow53Paint();};
  $('#f53-ndis').onchange=e=>{n.disabled=e.target.checked;saveFlow53();flow53Paint();};
  $('#f53-ndel').onclick=()=>{flow53RemoveNode(fl,n.name);FV53.sel=null;box.dataset.node='';saveFlow53();flow53Paint();};
  $('#f53-nrun').onclick=()=>flow53Run(fl,{from:n.name});
}
function board53Paint(){
  const box=$('#f53-board');if(!box)return;const b=board53Default();
  box.innerHTML=`<div class="card"><div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">
      <select id="b53-pick" aria-label="Board" style="flex:1 1 160px">${FLOW53.boards.map(x=>`<option value="${x.id}" ${x.id===b.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select>
      <button class="btn ghost small" id="b53-new" type="button">＋ Board</button><button class="btn ghost small" id="b53-card" type="button">＋ Card</button><button class="btn ghost small" id="b53-col" type="button">＋ Column</button><button class="btn ghost small" id="b53-clear" type="button">Clear done</button></div>
    <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><input id="b53-ask" placeholder="Plan a project with AI — e.g. ship a mobile pinball game" style="flex:1 1 240px" aria-label="Project to plan"><button class="btn small" id="b53-plan" type="button">Plan it</button></div></div>
  <div id="b53-cols" style="display:grid;grid-auto-flow:column;grid-auto-columns:minmax(220px,1fr);gap:10px;overflow-x:auto;padding-bottom:6px;-webkit-overflow-scrolling:touch">${b.cols.map(col=>{const cards=b.cards.filter(c=>c.col===col);return`<div class="card" data-b53col="${esc(col)}" style="margin:0;min-height:160px"><div class="row" style="justify-content:space-between"><b>${esc(col)}</b><span class="pill-sm">${cards.length}</span></div>
      ${cards.slice(-60).reverse().map(c=>`<div class="b53card" data-b53card="${c.id}" style="border:1px solid var(--line);border-radius:8px;padding:8px;margin-top:6px;background:var(--panel,transparent);touch-action:none;cursor:grab">
        <div class="mini" style="font-weight:600">${esc(c.title)}</div>${c.note?`<div class="mini muted">${esc(c.note)}</div>`:''}
        <div class="row" style="gap:4px;margin-top:4px;flex-wrap:wrap">${c.area?`<span class="pill-sm">${esc(c.area)}</span>`:''}${c.run?`<button class="btn ghost small" data-b53replay="${esc(c.run)}" type="button">Replay</button>`:''}
          <select data-b53move="${c.id}" aria-label="Move card" class="mini">${b.cols.map(x=>`<option ${x===c.col?'selected':''}>${esc(x)}</option>`).join('')}</select><button class="btn ghost small" data-b53del="${c.id}" type="button" aria-label="Delete card">✕</button></div></div>`).join('')}</div>`;}).join('')}</div>`;
  $('#b53-pick').onchange=e=>{FLOW53.ui.board=e.target.value;saveFlow53();board53Paint();};
  $('#b53-new').onclick=()=>{const name=prompt('Board name','Project');if(!name)return;const nb={id:'b'+uid(),name:name.slice(0,60),cols:['To do','Doing','Review','Done'],cards:[]};FLOW53.boards.push(nb);FLOW53.ui.board=nb.id;saveFlow53();board53Paint();};
  $('#b53-card').onclick=()=>{const t=prompt('Card');if(t)board53Add(b,{title:t,col:b.cols[0]});board53Paint();};
  $('#b53-col').onclick=()=>{const t=prompt('Column name');if(t&&!b.cols.includes(t)){b.cols.push(t.slice(0,30));saveFlow53();board53Paint();}};
  $('#b53-clear').onclick=()=>{b.cards=b.cards.filter(c=>c.col!=='Done');saveFlow53();board53Paint();};
  $('#b53-plan').onclick=async()=>{const ask=$('#b53-ask').value.trim();if(!ask)return toast('Describe the project first');const bt=$('#b53-plan');bt.disabled=true;bt.textContent='Planning…';
    try{const r=await board53AiPlan(b,ask,FLOW53.model||primaryModel());toast(r.n+' cards added ('+money(r.cost)+')');}catch(e){toast('Could not plan it: '+e.message,5000);}board53Paint();};
  box.querySelectorAll('[data-b53move]').forEach(s=>s.onchange=()=>{board53Move(b,s.dataset.b53move,s.value);board53Paint();});
  box.querySelectorAll('[data-b53del]').forEach(x=>x.onclick=()=>{b.cards=b.cards.filter(c=>c.id!==x.dataset.b53del);saveFlow53();board53Paint();});
  box.querySelectorAll('[data-b53replay]').forEach(x=>x.onclick=()=>{REPLAY53.sel=x.dataset.b53replay;go('replay');});
  /* drag a card to another column (pointer events, so it works with touch too) */
  box.querySelectorAll('[data-b53card]').forEach(el=>{el.onpointerdown=e=>{if(e.target.closest('select,button'))return;const id=el.dataset.b53card;el.setPointerCapture(e.pointerId);const sx=e.clientX,sy=e.clientY;let moved=false;
    el.onpointermove=m=>{const dx=m.clientX-sx,dy=m.clientY-sy;if(!moved&&Math.hypot(dx,dy)<6)return;moved=true;el.style.transform=`translate(${dx}px,${dy}px)`;el.style.opacity='.85';el.style.zIndex='5';el.style.position='relative';};
    el.onpointerup=u=>{el.onpointermove=null;el.onpointerup=null;el.style.transform='';el.style.opacity='';if(!moved)return;el.style.visibility='hidden';const t=document.elementFromPoint(u.clientX,u.clientY);el.style.visibility='';const col=t&&t.closest('[data-b53col]');if(col){board53Move(b,id,col.dataset.b53col);board53Paint();}};};});
}
function watch53Paint(){
  const box=$('#f53-watch');if(!box)return;
  const seen=new Set(RUNS53.map(r=>r.area));
  const all=[...new Set([...seen,...Object.keys(HUB53.areas),'assistant','studio','games','relay','council','sharness','systemone','declab','lab','gen','three','forge','factory','rea','study','bots','vo','mission','router','terminal','flows'])].filter(a=>document.getElementById('view-'+a));
  box.innerHTML=`<div class="card"><h3 style="margin-top:0">What is watched</h3><p class="help">Per area: <b>Monitor</b> keeps a record of each run (needed for maps and live flows), <b>Replay</b> keeps it for the Replay tab, <b>Board</b> puts each run on the board as a card. The same record feeds Mission Control and Graphs, so the views always agree.</p>
    <label class="row" style="gap:6px;align-items:center;margin:6px 0"><input type="checkbox" id="w53-agents" ${HUB53.agentsSee?'checked':''}> Agents can read replays (adds a <code>replay_recap</code> tool)</label>
    <div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:6px"><button class="btn ghost small" id="w53-allon" type="button">All on</button><button class="btn ghost small" id="w53-alloff" type="button">All off</button><button class="btn ghost small" id="w53-mc" type="button">Open Mission Control</button><button class="btn ghost small" id="w53-graphs" type="button">Open Graphs</button></div>
    <div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Area</th><th>Monitor</th><th>Replay</th><th>Board</th><th>Runs</th><th></th></tr></thead><tbody>
    ${all.map(a=>`<tr><td>${esc(hub53AreaLabel(a))}</td>${['monitor','replay','board'].map(k=>`<td><input type="checkbox" data-w53="${a}|${k}" ${hub53On(a,k)?'checked':''} aria-label="${k} ${esc(a)}"></td>`).join('')}<td>${RUNS53.filter(r=>r.area===a).length}</td><td><button class="btn ghost small" data-w53map="${a}" type="button">Map</button></td></tr>`).join('')}</tbody></table></div></div>`;
  box.querySelectorAll('[data-w53]').forEach(x=>x.onchange=()=>{const [a,k]=x.dataset.w53.split('|');hub53Set(a,k,x.checked);});
  box.querySelectorAll('[data-w53map]').forEach(x=>x.onclick=()=>{const f=flow53Map(x.dataset.w53map);FLOW53.flows.push(f);FLOW53.ui.flow=f.id;FLOW53.ui.tab='flows';saveFlow53();flow53Render();flow53Fit();});
  $('#w53-agents').onchange=e=>{HUB53.agentsSee=e.target.checked;saveHub53();};
  const setAll=on=>{all.forEach(a=>['monitor','replay','board'].forEach(k=>{if(k!=='board'||!on)hub53Set(a,k,on);}));watch53Paint();};
  $('#w53-allon').onclick=()=>setAll(true);$('#w53-alloff').onclick=()=>setAll(false);
  $('#w53-mc').onclick=()=>go('mission');$('#w53-graphs').onclick=()=>go('graphs');
}
