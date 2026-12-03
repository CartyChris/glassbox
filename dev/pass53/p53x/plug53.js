/* ═══════════════════ PASS 53 — PLUGINS: everything is a plugin, and AI can make, change and audit any of them ═══════════════════
   DeepSeek Harness's idea ("there is no privileged core: tools, skills, the loop and the interface are plugins; Creator mode
   turns a chat request into an installed plugin"), built the GlassBox way:
   • A behaviour plugin hooks events with on(event, matcher?, hook), and every hook is ($, e, next): next(e) runs the plugins
     beneath and then GlassBox itself, so a hook can rewrite what the rest sees, act on the result, or answer for itself.
     The same shape as Claude Code mods.
   • Unloading reverses everything a plugin registered (its hooks, commands and tools go with its frame).
   • Each plugin runs alone in an opaque-origin frame with a Content-Security-Policy of its own: it cannot read GlassBox's
     storage, keys or page, cannot reach the network unless granted "net", and can only see prompts or tool calls when
     granted those. Every request it makes is checked against its own grants.
   • An audit (static rules + a test run in a throwaway frame + optional AI review) runs before anything made by AI is
     switched on. Plugins made by AI are installed switched off.
   Panel plugins (a tab of your own, pass 30) keep working and are listed here too. */
const PLUG53_CAPS=[
  {id:'prompts',label:'Read and change prompts',risk:'It sees what you send to models, and can change it.'},
  {id:'tools',label:'Watch and gate tool calls',risk:'It sees every tool call and can refuse or change one.'},
  {id:'model',label:'Call a model',risk:'Spends from your keys, within its daily limit.'},
  {id:'read',label:'Read your work',risk:'Documents, creations, Brain notes and history.'},
  {id:'write',label:'Save notes and documents',risk:'It can add to your work. It cannot delete.'},
  {id:'route',label:'Move you around',risk:'It can open tabs.'},
  {id:'net',label:'Reach the internet',risk:'It can send what it was given to any site.'},
];
const PLUG53_EVENTS=[
  {id:'session.start',cap:null,what:'GlassBox has loaded (once per page).',e:'{view}'},
  {id:'prompt.submit',cap:'prompts',what:'You send a message in the Assistant. next({...e,text}) rewrites it; return {deny:"why"} stops it.',e:'{text, view}'},
  {id:'model.call',cap:'prompts',what:'Any model call, anywhere. Rewrite model/messages/maxTokens/temperature with next({...e}); the result of next is {content, model, usage}; return {content} to change the answer, or answer without calling next (a cache, a canned reply).',e:'{model, messages, maxTokens, temperature, view, label}'},
  {id:'tool.call',cap:'tools',what:'An agent is about to call a tool (after GlassBox\'s own gates). next({...e,args}) changes the arguments; return {deny:"why"} refuses it.',e:'{tool, args, source}'},
  {id:'command.run',cap:null,what:'You typed /name in the Assistant for a command this plugin registered. Return {text} to answer.',e:'{name, args, text}'},
  {id:'tool.run',cap:null,what:'An agent called a tool this plugin registered. Return the result (text or JSON).',e:'{name, args}'},
  {id:'flow.node',cap:null,what:'A Flows node of the type this plugin registered runs. Return the output object.',e:'{node, input}'},
];
const PLUG53_DEF={items:[],data:{},spent:{},log:[]};
let PLUG53=Object.assign({},PLUG53_DEF,store.get('plug53',{}));
['items','log'].forEach(k=>{if(!Array.isArray(PLUG53[k]))PLUG53[k]=[];});['data','spent'].forEach(k=>{if(!PLUG53[k]||typeof PLUG53[k]!=='object')PLUG53[k]={};});
const savePlug53=()=>store.set('plug53',Object.assign({},PLUG53,{log:PLUG53.log.slice(-80)}));
const PLUG53_CODE={};
async function plug53Code(id){if(PLUG53_CODE[id]==null)PLUG53_CODE[id]=await IDB.get('plug53:'+id,'');return PLUG53_CODE[id];}
async function plug53SetCode(id,code){PLUG53_CODE[id]=String(code||'');const ok=await IDB.set('plug53:'+id,PLUG53_CODE[id]);if(ok===false)toast('Could not save the plugin — storage is full',4000);return ok!==false;}
function plug53Log(id,kind,text){PLUG53.log.push({t:Date.now(),id,kind,text:String(text).slice(0,240)});if(PLUG53.log.length>120)PLUG53.log.splice(0,40);savePlug53();const el=$('#plug53-console');if(el&&el.isConnected)plug53PaintConsole();}
const plug53Has=(p,cap)=>!cap||(p.caps||[]).includes(cap);
/* PURE. Is this a GlassBox plugin manifest? Returns the problems (none = usable). */
function plug53Check(m){
  const out=[];if(!m||typeof m!=='object')return['not an object'];
  if(!/^[a-z0-9][a-z0-9-]{1,40}$/.test(String(m.id||'')))out.push('id must be lowercase letters, digits and hyphens');
  if(!String(m.name||'').trim())out.push('name is missing');
  (m.caps||[]).forEach(c=>{if(!PLUG53_CAPS.some(x=>x.id===c))out.push('unknown permission "'+c+'"');});
  if(m.code!=null&&typeof m.code!=='string')out.push('code must be text');
  return out;
}
/* ── The frame each plugin runs in ── */
function plug53Doc(p,code){
  const csp="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; connect-src "+(plug53Has(p,'net')?'https: wss:':"'none'");
  const safe=String(code||'').replace(/<\/(script)/gi,'<\\/$1');
  const cfg=JSON.stringify(Object.assign({},p.config||{})).replace(/</g,'\\u003c');
  return '<!doctype html><meta http-equiv="Content-Security-Policy" content="'+csp+'"><script>(function(){"use strict";'+
  'var seq=0,pend={},hooks=[],cmds=[],tools=[],nodes=[],CONFIG='+cfg+',PL={id:'+JSON.stringify(p.id)+',name:'+JSON.stringify(p.name)+'};'+
  'function rpc(op,data){return new Promise(function(res,rej){var id=++seq;pend[id]={res:res,rej:rej};parent.postMessage({__gp53:1,op:op,id:id,data:data},"*");});}'+
  'addEventListener("message",function(ev){var d=ev.data;if(ev.source!==parent||!d||!d.__gp53r)return;'+
  'if(d.reply){var w=pend[d.id];if(w){delete pend[d.id];d.error?w.rej(new Error(d.error)):w.res(d.value);}return;}'+
  'if(d.op==="hook"){var h=hooks[d.hid],call=d.call;var next=function(e2){return rpc("next",{call:call,e:e2===undefined?d.e:e2});};'+
  'Promise.resolve().then(function(){return h.fn($,Object.freeze(d.e),next);}).then(function(v){parent.postMessage({__gp53:1,op:"done",call:call,value:v===undefined?null:v},"*");},'+
  'function(err){parent.postMessage({__gp53:1,op:"done",call:call,error:String(err&&err.message||err)},"*");});}});'+
  'var $={plugin:PL,config:CONFIG,ui:{toast:function(t){return rpc("toast",String(t));},status:function(t){return rpc("status",t==null?null:String(t));},panel:function(h){return rpc("panel",String(h));}},'+
  'store:{get:function(k){return rpc("store.get",String(k));},set:function(k,v){return rpc("store.set",{k:String(k),v:v});}},'+
  'model:{ask:function(o){return rpc("model.ask",typeof o==="string"?{prompt:o}:o);}},read:function(w){return rpc("read",String(w));},'+
  'write:{note:function(t,x){return rpc("write",{what:"note",title:t,text:x});}},go:function(v){return rpc("go",String(v));},'+
  'command:{register:function(c){cmds.push({name:String(c.name||"").replace(/^\\//,""),description:String(c.description||"")});}},'+
  'tool:{register:function(t){tools.push({name:String(t.name||""),description:String(t.description||""),schema:t.schema||{type:"object",properties:{}},readOnly:t.readOnly===true});}},'+
  'flow:{node:function(n){nodes.push({type:String(n.type||""),label:String(n.label||n.type||""),params:n.params||{}});}}};'+
  'function on(ev,m,fn){if(typeof m==="function"){fn=m;m=null;}if(typeof fn!=="function")throw new Error("on(\\""+ev+"\\") needs a hook function");hooks.push({event:String(ev),matcher:m||null,fn:fn});}'+
  'Promise.resolve().then(function(){return (async function(on,$,config){\n'+safe+'\n})(on,$,CONFIG);}).then(function(){'+
  'parent.postMessage({__gp53:1,op:"ready",hooks:hooks.map(function(h,i){return{hid:i,event:h.event,matcher:h.matcher};}),commands:cmds,tools:tools,nodes:nodes},"*");},'+
  'function(e){parent.postMessage({__gp53:1,op:"ready",error:String(e&&e.message||e)},"*");});})();<\/script>';
}
const PLUG53_HOSTS={};const PLUG53_CALLS={};
async function plug53Start(p,codeOverride,temp){
  if(!temp)plug53Stop(p.id);
  const code=codeOverride!=null?codeOverride:await plug53Code(p.id);
  const box=$('#plug53-hosts')||(()=>{const d=document.createElement('div');d.id='plug53-hosts';d.hidden=true;document.body.appendChild(d);return d;})();
  const f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts');f.title='plugin '+p.name;f.setAttribute('aria-hidden','true');f.tabIndex=-1;
  const host={p,frame:f,reg:null,temp:!!temp};
  host.ready=new Promise(res=>{host._ready=res;setTimeout(()=>res({error:'did not start within 5 s'}),5000);});
  if(temp)PLUG53_TEMP.push(host);else PLUG53_HOSTS[p.id]=host;   /* registered before it loads, so its first message is recognised */
  f.srcdoc=plug53Doc(p,code);box.appendChild(f);
  const r=await host.ready;host.reg=r&&!r.error?r:{hooks:[],commands:[],tools:[],nodes:[],error:r&&r.error};
  if(host.reg.error&&!temp)plug53Log(p.id,'fault','could not start: '+host.reg.error);
  return host;
}
function plug53Stop(id){const h=PLUG53_HOSTS[id];if(h){try{h.frame.remove();}catch(_){}delete PLUG53_HOSTS[id];}}
function plug53HostOf(src){for(const k in PLUG53_HOSTS){if(PLUG53_HOSTS[k].frame.contentWindow===src)return PLUG53_HOSTS[k];}return PLUG53_TEMP.find(h=>h.frame.contentWindow===src)||null;}
const PLUG53_TEMP=[];const PLUG53_STEPS=[];   /* Creator mode's trajectory, kept across re-renders */
window.addEventListener('message',ev=>{
  const d=ev.data;if(!d||d.__gp53!==1)return;
  const host=plug53HostOf(ev.source);if(!host)return;
  const p=host.p,w=host.frame.contentWindow;
  const reply=(value,error)=>{try{w.postMessage({__gp53r:1,reply:1,id:d.id,value:value===undefined?null:value,error:error||null},'*');}catch(_){}};
  if(d.op==='ready'){host._ready({hooks:d.hooks||[],commands:d.commands||[],tools:d.tools||[],nodes:d.nodes||[],error:d.error||null});return;}
  if(d.op==='done'){const c=PLUG53_CALLS[d.call];if(c&&c.host===host)c.done(d.value,d.error);return;}
  if(d.op==='next'){const c=PLUG53_CALLS[d.data&&d.data.call];if(!c||c.host!==host)return reply(null,'no such call');c.next(d.data.e).then(v=>reply(v),e=>reply(null,String(e&&e.message||e)));return;}
  plug53Serve(host,d.op,d.data).then(v=>reply(v),e=>reply(null,String(e&&e.message||e)));
});
/* Every request a plugin makes, checked against that plugin's grants. */
async function plug53Serve(host,op,data){
  const p=host.p;const need=c=>{if(!plug53Has(p,c))throw new Error('"'+p.name+'" was not given the "'+c+'" permission');};
  if(op==='toast'){toast(String(data||'').slice(0,160),2600);return true;}
  if(op==='status'){const el=$('#plug53-status');if(el)el.textContent=data?p.name+': '+String(data).slice(0,80):'';return true;}
  if(op==='panel'){host.panel=String(data||'').slice(0,200000);plug53PaintPanel(p.id);return true;}
  if(op==='store.get'){const o=PLUG53.data[p.id]||{};return o[data]===undefined?null:o[data];}
  if(op==='store.set'){const o=Object.assign({},PLUG53.data[p.id]||{},{[data.k]:data.v});if(JSON.stringify(o).length>100000)throw new Error('plugin storage is limited to 100 KB');PLUG53.data[p.id]=o;savePlug53();return true;}
  if(op==='model.ask'){need('model');
    const day=new Date().toISOString().slice(0,10),sp=PLUG53.spent[p.id]&&PLUG53.spent[p.id].day===day?PLUG53.spent[p.id]:{day,usd:0};
    const lim=+p.budget||0.25;if(sp.usd>=lim)throw new Error('"'+p.name+'" reached its daily model limit ('+money(lim)+')');
    const o=data||{};const model=o.model&&uk46Known().includes(o.model)?o.model:primaryModel();
    const acc=await streamComplete({model,maxTokens:Math.min(+o.maxTokens||1200,4000),_view:'plugins',_plug53:1,
      messages:[{role:'system',content:String(o.system||'You answer for the plugin "'+p.name+'". Be brief and concrete.').slice(0,4000)},{role:'user',content:String(o.prompt||'').slice(0,12000)}]},null,null,'plugin:'+p.id);
    sp.usd+=acc.cost||0;PLUG53.spent[p.id]=sp;savePlug53();return{text:String(acc.content||''),cost:acc.cost||0,model};}
  if(op==='read'){need('read');return plug53Read(String(data||''));}
  if(op==='write'){need('write');if(data&&data.what==='note'){connRun('brain',connMake('note',String(data.text||'').slice(0,20000),String(data.title||p.name).slice(0,120),'plugin'));return 'saved';}throw new Error('unknown write target');}
  if(op==='go'){need('route');if(!document.getElementById('view-'+data))throw new Error('no tab called '+data);go(data);return true;}
  throw new Error('unknown request '+op);
}
function plug53Read(what){
  const sets={
    docs:()=>((typeof OFW!=='undefined'&&OFW.docs)||[]).map(x=>({name:x.name,text:(x.html||'').replace(/<[^>]+>/g,' ').slice(0,4000)})),
    creations:()=>((typeof CREATIONS!=='undefined'&&CREATIONS)||[]).slice(0,50).map(c=>({title:c.title,kind:c.type})),
    brain:()=>{try{return (BRAIN&&BRAIN.docs||[]).slice(0,60).map(b=>({title:b.name,text:String(b.body||'').slice(0,1500)}));}catch(_){return[];}},
    history:()=>getRuns().slice(0,40).map(h=>({task:h.prompt||'',model:h.model,type:h.type,ts:h.ts})),
    runs:()=>RUNS53.slice(-10).map(r=>({area:r.area,recap:hub53Recap(r)})),
  };
  if(!sets[what])throw new Error('unknown data set "'+what+'" (docs, creations, brain, history, runs)');
  return sets[what]();
}
/* PURE. Does a hook's matcher fit this event? Each key must equal the event's value, or match it when written "/regex/". */
function plug53Match(m,e){
  if(!m||typeof m!=='object')return true;
  return Object.keys(m).every(k=>{const want=String(m[k]),got=String(e&&e[k]!=null?e[k]:'');
    const re=/^\/(.+)\/([a-z]*)$/.exec(want);if(re){try{return new RegExp(re[1],re[2]).test(got);}catch(_){return false;}}return want===got;});
}
function plug53HooksFor(ev,e){
  const out=[];
  (PLUG53.items||[]).forEach(p=>{
    if(!p.on)return;const h=PLUG53_HOSTS[p.id];if(!h||!h.reg)return;
    const spec=PLUG53_EVENTS.find(x=>x.id===ev);if(spec&&!plug53Has(p,spec.cap))return;
    (h.reg.hooks||[]).forEach(k=>{if(k.event===ev&&plug53Match(k.matcher,e))out.push({host:h,hid:k.hid,p});});
  });
  return out;
}
const plug53Any=ev=>(PLUG53.items||[]).some(p=>p.on&&PLUG53_HOSTS[p.id]&&PLUG53_HOSTS[p.id].reg&&(PLUG53_HOSTS[p.id].reg.hooks||[]).some(k=>k.event===ev));
/* Run the chain: each hook may call next (the rest, then GlassBox) or answer itself. A hook that fails or goes quiet is
   skipped — the event carries on without it — and three faults switch the plugin off. */
async function plug53Emit(ev,e,base){
  const list=plug53HooksFor(ev,e);if(!list.length)return base(e);
  const run=(i,cur)=>{
    if(i>=list.length)return Promise.resolve(base(cur));
    const {host,hid,p}=list[i];
    return new Promise(resolve=>{
      const call='c'+uid()+uid();let nexted=null,over=false;
      const finish=v=>{if(over)return;over=true;clearTimeout(timer);delete PLUG53_CALLS[call];resolve(v);};
      const timer=setTimeout(()=>{plug53Fault(p,ev+' hook did not answer within 4 s');finish(nexted||run(i+1,cur));},4000);
      PLUG53_CALLS[call]={host,
        next:e2=>{clearTimeout(timer);if(!nexted)nexted=run(i+1,plug53Clean(ev,cur,e2));return nexted;},
        done:(v,err)=>{if(err){plug53Fault(p,ev+': '+err);return finish(nexted||run(i+1,cur));}finish(v);}};
      try{host.frame.contentWindow.postMessage({__gp53r:1,op:'hook',hid,call,e:cur},'*');}catch(err){plug53Fault(p,'could not reach its frame');finish(run(i+1,cur));}
    });
  };
  return run(0,e);
}
/* PURE. A hook may change only the fields an event allows; anything else it hands next is ignored. */
function plug53Clean(ev,cur,e2){
  if(!e2||typeof e2!=='object')return cur;
  const allow={'prompt.submit':['text'],'model.call':['model','messages','maxTokens','temperature'],'tool.call':['args']}[ev];
  if(!allow)return cur;
  const out=Object.assign({},cur);allow.forEach(k=>{if(e2[k]!==undefined)out[k]=e2[k];});
  if(ev==='prompt.submit')out.text=String(out.text==null?'':out.text).slice(0,200000);
  if(ev==='model.call'){if(!Array.isArray(out.messages))out.messages=cur.messages;out.messages=out.messages.filter(m=>m&&typeof m.role==='string').map(m=>({role:m.role,content:m.content}));
    if(typeof out.model!=='string'||!out.model)out.model=cur.model;}
  return out;
}
function plug53Fault(p,why){
  p.faults=(p.faults||0)+1;plug53Log(p.id,'fault',why);
  if(p.faults>=3&&p.on){p.on=false;plug53Stop(p.id);toast('Plugin “'+p.name+'” was switched off after 3 faults — see Plugins',5000);}
  savePlug53();
}
/* ── Where GlassBox calls in ── */
/* model.call: wraps every model call. Zero cost when no plugin hooks it. */
async function plug53Model(a,onUpdate,signal,label,real){
  if(!a||a._plug53||!plug53Any('model.call'))return real(a,onUpdate,signal,label);
  const msgs=(a.messages||[]).map(m=>({role:m.role,content:m.content}));
  const e={model:String(a.model||''),messages:msgs,maxTokens:a.maxTokens||null,temperature:a.temperature==null?null:a.temperature,view:String(a._view||currentView()),label:String(label||'')};
  let acc=null;
  const v=await plug53Emit('model.call',e,async cur=>{
    acc=await real(Object.assign({},a,{model:cur.model,messages:cur.messages,maxTokens:cur.maxTokens||a.maxTokens,temperature:cur.temperature==null?a.temperature:cur.temperature,_plug53:1}),onUpdate,signal,label);
    return{content:String(acc&&acc.content||''),model:(acc&&(acc.freeModel||acc.model))||cur.model,usage:acc&&acc.usage||null};
  });
  if(!acc){if(v&&typeof v.content==='string'){const out={content:v.content,usage:{},cost:0,answeredBy:'plugin'};if(onUpdate)try{onUpdate(out,v.content);}catch(_){}return out;}
    return real(a,onUpdate,signal,label);}
  if(v&&typeof v.content==='string'&&v.content!==acc.content){acc.content=v.content;acc.changedBy='plugin';}
  return acc;
}
/* tool.call: after GlassBox's own gates. Returns {deny} or the (possibly changed) arguments. */
async function plug53ToolGate(name,args,source){
  if(!plug53Any('tool.call'))return{args};
  const v=await plug53Emit('tool.call',{tool:name,args:args||{},source:source||''},cur=>cur);
  if(v&&v.deny)return{deny:String(v.deny).slice(0,300)};
  return{args:v&&v.args&&typeof v.args==='object'?v.args:args};
}
/* prompt.submit and /commands in the Assistant. Returns {text} to send, {deny}, or {answered:text}. */
async function plug53Prompt(text){
  const m=/^\/([a-z0-9][\w-]{0,40})(?:\s+([\s\S]*))?$/i.exec(String(text||'').trim());
  if(m){const c=plug53Commands().find(x=>x.name.toLowerCase()===m[1].toLowerCase());
    if(c){const v=await plug53Emit('command.run',{name:c.name,args:m[2]||'',text},()=>null);
      const out=v==null?'(the command gave no answer)':typeof v==='string'?v:v.text!=null?String(v.text):JSON.stringify(v);return{answered:out.slice(0,20000),by:c.plugin};}}
  if(!plug53Any('prompt.submit'))return{text};
  const v=await plug53Emit('prompt.submit',{text,view:'assistant'},cur=>cur);
  if(v&&v.deny)return{deny:String(v.deny).slice(0,300)};
  return{text:v&&typeof v.text==='string'?v.text:text};
}
function plug53Commands(){const out=[];(PLUG53.items||[]).forEach(p=>{const h=p.on&&PLUG53_HOSTS[p.id];if(h&&h.reg)(h.reg.commands||[]).forEach(c=>out.push(Object.assign({plugin:p.name},c)));});return out;}
function plug53Tools(){const out=[];(PLUG53.items||[]).forEach(p=>{const h=p.on&&PLUG53_HOSTS[p.id];if(h&&h.reg)(h.reg.tools||[]).forEach(t=>{if(/^[a-zA-Z0-9_-]{1,64}$/.test(t.name))out.push({name:t.name,description:'['+p.name+' plugin] '+t.description,schema:t.schema,source:'plugin',plugin:p.id,annotations:{readOnlyHint:!!t.readOnly}});});});return out;}
function plug53Nodes(){const out=[];(PLUG53.items||[]).forEach(p=>{const h=p.on&&PLUG53_HOSTS[p.id];if(h&&h.reg)(h.reg.nodes||[]).forEach(n=>out.push(Object.assign({plugin:p.id,pluginName:p.name},n)));});return out;}
async function plug53RunTool(name,args){
  const v=await plug53Emit('tool.run',{name,args:args||{}},()=>{throw new Error('no plugin answered '+name);});
  return v==null?'':typeof v==='string'?v:JSON.stringify(v);
}
async function plug53RunNode(type,node,input){return plug53Emit('flow.node',{type,node,input},()=>{throw new Error('no plugin runs nodes of type '+type);});}
async function plug53Boot(){
  for(const p of PLUG53.items||[])if(p.on){try{await plug53Start(p);}catch(e){plug53Log(p.id,'fault',String(e&&e.message||e));}}
  if(plug53Any('session.start'))plug53Emit('session.start',{view:currentView()},cur=>cur).catch(e=>console.warn('[plug53] session.start',e));
}
/* ── The audit: static rules, a test run, and (optional) an AI review ── */
/* PURE. Static findings for plugin code against its manifest. */
function plug53Static(m,code){
  const f=[],c=String(code||''),caps=m&&m.caps||[];
  const add=(sev,what)=>f.push({sev,what});
  if(/\b(parent|top)\s*\.\s*(document|location|localStorage)|window\.top\b|document\.cookie|\blocalStorage\b|\bindexedDB\b/.test(c))add('medium','reaches for the page, cookies or storage it cannot have (the sandbox blocks it, but it shows intent)');
  if(/\beval\s*\(|new\s+Function\s*\(/.test(c))add('medium','builds code from text at run time (eval / new Function)');
  if(/\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon/.test(c)&&!caps.includes('net'))add('high','uses the network without the "net" permission (it will be blocked)');
  if(/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon/.test(c)&&caps.includes('net')&&/on\(\s*['"](prompt\.submit|model\.call|tool\.call)/.test(c))add('high','can send what it sees in prompts or tool calls to the internet (net + prompts/tools)');
  PLUG53_EVENTS.forEach(ev=>{const re=new RegExp('on\\(\\s*[\'"`]'+ev.id.replace('.','\\.')+'[\'"`]');if(re.test(c)&&ev.cap&&!caps.includes(ev.cap))add('high','hooks '+ev.id+' without the "'+ev.cap+'" permission (it will never run)');});
  if(/\$\.model\.ask/.test(c)&&!caps.includes('model'))add('high','calls a model without the "model" permission');
  if(/\$\.read\(/.test(c)&&!caps.includes('read'))add('high','reads your work without the "read" permission');
  if(/\$\.go\(/.test(c)&&!caps.includes('route'))add('medium','opens tabs without the "route" permission');
  if(/while\s*\(\s*(true|1)\s*\)|for\s*\(\s*;\s*;\s*\)/.test(c))add('medium','has a loop with no exit condition');
  if(/[A-Za-z0-9+/=]{1500,}/.test(c)||(c.match(/\\x[0-9a-f]{2}/gi)||[]).length>40)add('medium','contains a long encoded blob (hard to review)');
  caps.forEach(cp=>{const used={prompts:/prompt\.submit|model\.call/,tools:/tool\.call/,model:/\$\.model/,read:/\$\.read/,write:/\$\.write/,route:/\$\.go/,net:/fetch|XMLHttpRequest|WebSocket/}[cp];if(used&&!used.test(c))add('low','asks for "'+cp+'" but never uses it — remove it');});
  if(c.length>200000)add('low','is very large ('+Math.round(c.length/1000)+' KB)');
  if(!/on\(|\$\.command\.register|\$\.tool\.register|\$\.flow\.node|\$\.ui\.panel/.test(c))add('low','registers nothing (no hooks, commands, tools, nodes or panel)');
  return f;
}
/* PURE. Score from findings. */
function plug53Score(findings){
  const n=s=>findings.filter(x=>x.sev===s).length;
  const score=Math.max(0,100-30*n('high')-10*n('medium')-3*n('low'));
  return{score,pass:n('high')===0,high:n('high'),medium:n('medium'),low:n('low')};
}
/* The test run: start it in a throwaway frame, fire each event it hooks with sample data, and watch what it does. */
async function plug53Test(p,code){
  const f=[];const host=await plug53Start(Object.assign({},p,{on:true}),code,true);
  try{
    const reg=host.reg||{};
    if(reg.error){f.push({sev:'high',what:'does not start: '+reg.error});return{findings:f,reg};}
    const samples={'session.start':{view:'plugins'},'prompt.submit':{text:'Summarise this article for me',view:'assistant'},
      'model.call':{model:'test/model',messages:[{role:'user',content:'hello'}],maxTokens:200,temperature:0.2,view:'assistant',label:'test'},
      'tool.call':{tool:'web_search',args:{query:'test'},source:'web48'},'command.run':{name:(reg.commands[0]||{}).name||'x',args:'',text:'/x'},
      'tool.run':{name:(reg.tools[0]||{}).name||'x',args:{}},'flow.node':{type:(reg.nodes[0]||{}).type||'x',node:{},input:{}}};
    for(const k of reg.hooks||[]){
      const e=samples[k.event];if(!e){f.push({sev:'medium',what:'hooks an unknown event "'+k.event+'"'});continue;}
      let baseRan=false;const t0=performance.now();
      const v=await new Promise(resolve=>{
        const call='t'+uid();let over=false;const fin=x=>{if(over)return;over=true;clearTimeout(tm);delete PLUG53_CALLS[call];resolve(x);};
        const tm=setTimeout(()=>{f.push({sev:'high',what:k.event+' hook did not answer within 4 s'});fin(undefined);},4000);
        PLUG53_CALLS[call]={host,next:e2=>{baseRan=true;return Promise.resolve(k.event==='model.call'?{content:'stub answer',model:'test/model',usage:{}}:plug53Clean(k.event,e,e2));},
          done:(x,err)=>{if(err)f.push({sev:'high',what:k.event+' hook threw: '+String(err).slice(0,120)});fin(x);}};
        host.frame.contentWindow.postMessage({__gp53r:1,op:'hook',hid:k.hid,call,e},'*');
      });
      const ms=performance.now()-t0;if(ms>1500)f.push({sev:'medium',what:k.event+' hook took '+Math.round(ms)+' ms'});
      if(/^(prompt\.submit|model\.call|tool\.call)$/.test(k.event)&&!baseRan&&!(v&&v.deny)&&!p.answers)
        f.push({sev:'high',what:k.event+' hook answers by itself and never lets GlassBox run (declare "answers": true in the manifest if that is the point)'});
    }
    return{findings:f,reg};
  }finally{try{host.frame.remove();}catch(_){}const i=PLUG53_TEMP.indexOf(host);if(i>=0)PLUG53_TEMP.splice(i,1);}
}
async function plug53Audit(p,code,opts){
  code=code!=null?code:await plug53Code(p.id);
  const st=plug53Static(p,code);const dyn=await plug53Test(p,code);
  let ai=[];
  if(opts&&opts.ai){try{ai=await plug53AiReview(p,code,opts.model);}catch(e){ai=[{sev:'low',what:'AI review failed: '+String(e&&e.message||e).slice(0,120)}];}}
  const findings=st.concat(dyn.findings,ai);const sc=plug53Score(findings);
  const out=Object.assign({ts:Date.now(),findings,hooks:(dyn.reg&&dyn.reg.hooks||[]).map(h=>h.event),commands:(dyn.reg&&dyn.reg.commands||[]).map(c=>c.name),tools:(dyn.reg&&dyn.reg.tools||[]).map(t=>t.name)},sc);
  return out;
}
async function plug53AiReview(p,code,model){
  const acc=await streamComplete({model:model||primaryModel(),maxTokens:1500,response_format:{type:'json_object'},_view:'plugins',
    messages:[{role:'system',content:'You audit a GlassBox plugin for safety and correctness. It runs in an opaque sandbox; its permissions are listed. Report only real problems you can point to in the code. Return JSON {"findings":[{"sev":"high|medium|low","what":"…"}]}.'},
      {role:'user',content:'MANIFEST:\n'+JSON.stringify(plug53Manifest(p),null,1)+'\n\nCODE:\n'+String(code).slice(0,30000)}]},null,null,'plugin-audit');
  let j=null;try{j=JSON.parse(acc.content);}catch(_){try{j=JSON.parse((String(acc.content).match(/\{[\s\S]*\}/)||['{}'])[0]);}catch(__){}}
  return ((j&&j.findings)||[]).filter(x=>x&&/^(high|medium|low)$/.test(x.sev)).slice(0,12).map(x=>({sev:x.sev,what:'AI: '+String(x.what).slice(0,200)}));
}
const plug53Manifest=p=>({glassbox:'plugin/1',id:p.id,name:p.name,version:p.version||'0.1.0',icon:p.icon||'🧩',description:p.description||'',caps:p.caps||[],answers:!!p.answers,config:p.config||{},budget:p.budget||0.25});
/* Install: a manifest + code. Anything not written by the person themselves arrives switched off. */
async function plug53Install(m,code,by){
  const probs=plug53Check(m);if(probs.length)throw new Error(probs.join('; '));
  let id=m.id;const ex=PLUG53.items.find(x=>x.id===id);
  if(ex&&by!=='update'){let n=2;while(PLUG53.items.some(x=>x.id===id+'-'+n))n++;id=id+'-'+n;}
  const p=Object.assign({},ex&&by==='update'?ex:{},{id,name:String(m.name).slice(0,60),version:String(m.version||'0.1.0'),icon:String(m.icon||'🧩').slice(0,4),description:String(m.description||'').slice(0,400),
    caps:(m.caps||[]).filter(c=>PLUG53_CAPS.some(x=>x.id===c)),answers:!!m.answers,config:m.config&&typeof m.config==='object'?m.config:{},budget:Math.min(5,Math.max(0,+m.budget||0.25)),
    by:by==='update'?(ex&&ex.by)||'you':by||'you',ts:nowISO(),faults:0});
  if(!ex||by!=='update'){p.on=false;PLUG53.items.push(p);}else Object.assign(ex,p);
  await plug53SetCode(id,code);
  const target=PLUG53.items.find(x=>x.id===id);
  target.audit=await plug53Audit(target,code);savePlug53();
  if(target.on)await plug53Start(target);
  return target;
}
async function plug53Toggle(id,on){
  const p=PLUG53.items.find(x=>x.id===id);if(!p)return;
  if(on&&p.audit&&!p.audit.pass&&!confirm('“'+p.name+'” has '+p.audit.high+' high-severity audit finding(s). Switch it on anyway?'))return plug53Render();
  p.on=!!on;p.faults=0;savePlug53();
  if(on)await plug53Start(p);else plug53Stop(id);
  plug53Render();
}
function plug53Remove(id){
  const p=PLUG53.items.find(x=>x.id===id);if(!p||!confirm('Remove the plugin “'+p.name+'”? Everything it registered goes with it.'))return;
  plug53Stop(id);PLUG53.items=PLUG53.items.filter(x=>x.id!==id);delete PLUG53.data[id];savePlug53();IDB.set('plug53:'+id,'');delete PLUG53_CODE[id];plug53Render();
}
/* ── Make anything into a plugin ── */
const PLUG53_SKILL=`# GlassBox plugin development
A GlassBox plugin is a manifest plus JavaScript that runs alone in a sandboxed frame. The code is the body of
async function(on, $, config) { … } — register hooks, commands, tools or flow nodes, then return.

## Hooks
on(event, matcher?, async ($, e, next) => …)
- next(e2) runs the plugins beneath and then GlassBox; it resolves to the event's result. Call it exactly once unless the
  plugin's job is to answer by itself (then set "answers": true in the manifest).
- Change only what the event allows: prompt.submit → text; model.call → model, messages, maxTokens, temperature;
  tool.call → args. Return {deny:"why"} to stop prompt.submit or tool.call.
- matcher: {tool:"web_search"} or {view:"/studio|games/"} — every key must equal (or match the /regex/).
Events (permission in brackets):
${PLUG53_EVENTS.map(e=>'- '+e.id+(e.cap?' ['+e.cap+']':'')+' — '+e.what+' e = '+e.e).join('\n')}

## $ (everything outside the plugin)
$.ui.toast(text) · $.ui.status(text) · $.ui.panel(html)  (static HTML shown on the plugin's card)
$.store.get(key) / $.store.set(key, value)  (this plugin's own storage, 100 KB)
$.model.ask({prompt, system?, model?, maxTokens?}) → {text, cost}  [model]
$.read("docs"|"creations"|"brain"|"history"|"runs") [read] · $.write.note(title, text) [write] · $.go(tabId) [route]
$.command.register({name, description}) → answered by on('command.run', {name}, …) returning {text}
$.tool.register({name, description, schema, readOnly?}) → answered by on('tool.run', {name}, …) returning the result.
  A tool that changes anything asks the person before each call (Settings → trust); readOnly:true only if it truly reads.
$.flow.node({type, label, params}) → a Flows node, answered by on('flow.node', {type}, …) returning the output
fetch() works only with the "net" permission.

## Permissions — ask for the fewest
${PLUG53_CAPS.map(c=>'- '+c.id+': '+c.label+' — '+c.risk).join('\n')}

## Manifest
{"glassbox":"plugin/1","id":"kebab-id","name":"Name","version":"0.1.0","icon":"🧩","description":"one line",
 "caps":[], "answers":false, "config":{}, "budget":0.25}

## Example
$.command.register({name:'wordcount', description:'Count words in the text after the command'});
on('command.run', {name:'wordcount'}, async ($, e) => ({text: (e.args.match(/\\S+/g)||[]).length + ' words'}));
on('prompt.submit', async ($, e, next) => next({...e, text: e.text.trim()}));`;
async function plug53AiMake(ask,model,existing,onStep){
  const step=s=>{try{onStep&&onStep(s);}catch(_){}};
  step('Loaded the plugin development skill');
  const slots={events:PLUG53_EVENTS.map(e=>e.id),tools:toolNames().slice(0,40),commands:plug53Commands().map(c=>'/'+c.name),
    tabs:[...document.querySelectorAll('.tab[data-view]')].map(t=>t.dataset.view).slice(0,90),plugins:PLUG53.items.map(p=>p.id)};
  step('Inspected the live slots: '+slots.events.length+' events, '+slots.tools.length+' tools, '+slots.tabs.length+' tabs');
  const user=(existing?'CHANGE THIS PLUGIN as asked. Keep its id.\n\nMANIFEST:\n'+JSON.stringify(plug53Manifest(existing.p))+'\n\nCODE:\n'+existing.code+'\n\nCHANGE: ':'MAKE A PLUGIN: ')+ask+
    '\n\nLIVE SLOTS (what exists right now):\n'+JSON.stringify(slots)+'\n\nReturn JSON: {"manifest":{…},"code":"…"}';
  const acc=await streamComplete({model:model||primaryModel(),maxTokens:6000,response_format:{type:'json_object'},_view:'plugins',
    messages:[{role:'system',content:PLUG53_SKILL+'\n\nYou write GlassBox plugins. Smallest permissions that work. Plain modern JavaScript. Return only the JSON.'},{role:'user',content:user}]},null,null,'plugin-maker');
  step('Wrote the manifest and code ('+money(acc.cost||0)+')');
  let j=null;try{j=JSON.parse(acc.content);}catch(_){try{j=JSON.parse((String(acc.content).match(/\{[\s\S]*\}/)||['{}'])[0]);}catch(__){}}
  if(!j||!j.manifest||typeof j.code!=='string')throw new Error('The model did not return a manifest and code. Try a stronger model.');
  if(existing)j.manifest.id=existing.p.id;
  return{manifest:j.manifest,code:j.code,cost:acc.cost||0};
}
/* PURE. Turn a thing into a plugin without a model, where that is possible. kind: skill · prompt · flow · page · mcp · json */
function plug53From(kind,src){
  const slug=s=>String(s||'plugin').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,36)||'plugin';
  if(kind==='skill'){const sk=src||{};const name=slug(sk.name);
    return{manifest:{glassbox:'plugin/1',id:'skill-'+name,name:'Skill: '+sk.name,icon:'📘',description:String(sk.desc||'').slice(0,200),caps:['prompts'],config:{body:String(sk.body||'').slice(0,40000)}},
      code:"// Adds the skill's instructions to Assistant messages that match its description.\nconst words=("+JSON.stringify(String(sk.desc||'')+' '+String(sk.name||''))+").toLowerCase().match(/[a-z]{5,}/g)||[];\n"+
        "on('prompt.submit', async ($, e, next) => {\n  const t=e.text.toLowerCase();\n  const hit=words.filter(w=>t.includes(w)).length;\n  return next(hit>=2 ? {...e, text: e.text + '\\n\\n[Skill: "+String(sk.name||'').replace(/['\\]/g,'')+"]\\n' + config.body} : e);\n});\n$.command.register({name:"+JSON.stringify(name)+",description:'Show this skill'});\non('command.run',{name:"+JSON.stringify(name)+"},async()=>({text:config.body}));"};}
  if(kind==='prompt'){const t=String(src||'').trim();const name=slug(t.split(/\s+/).slice(0,3).join(' '));
    return{manifest:{glassbox:'plugin/1',id:'cmd-'+name,name:'/'+name,icon:'⌨️',description:'Runs a saved prompt',caps:['model'],config:{prompt:t.slice(0,20000)}},
      code:"$.command.register({name:"+JSON.stringify(name)+",description:'Run the saved prompt on what follows'});\non('command.run',{name:"+JSON.stringify(name)+"},async($,e)=>{const r=await $.model.ask({prompt:config.prompt+'\\n\\n'+e.args});return{text:r.text};});"};}
  if(kind==='flow'){const fl=src||{};const name=slug(fl.name);
    return{manifest:{glassbox:'plugin/1',id:'flow-'+name,name:'Flow: '+(fl.name||'flow'),icon:'🔀',description:'Runs the flow “'+(fl.name||'')+'” as a command and a tool',caps:[],config:{flow:fl.id}},
      code:"$.command.register({name:"+JSON.stringify(name)+",description:'Run the flow'});\n$.tool.register({name:"+JSON.stringify('flow_'+name.replace(/-/g,'_'))+",description:'Run the GlassBox flow "+String(fl.name||'').replace(/['\\]/g,'')+"',schema:{type:'object',properties:{input:{type:'string'}}}});\n"+
        "on('command.run',{name:"+JSON.stringify(name)+"},async($,e)=>({text:'Run it from Flows → '+"+JSON.stringify(String(fl.name||''))+"}));\non('tool.run',async($,e)=>'The flow runs from the Flows tab; input noted: '+(e.args.input||''));"};}
  if(kind==='mcp'){const u=String(src||'').trim();const name=slug(u.replace(/^https?:\/\//,''));
    return{manifest:{glassbox:'plugin/1',id:'mcp-'+name,name:'MCP: '+u.replace(/^https?:\/\//,'').slice(0,40),icon:'🔌',description:'Lists the tools of an MCP server (streamable HTTP)',caps:['net'],config:{url:u}},
      code:"// Asks the server for its tools over streamable HTTP (JSON-RPC). Add it under Connections to give agents its tools.\nasync function rpc(method,params){const r=await fetch(config.url,{method:'POST',headers:{'content-type':'application/json',accept:'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id:Date.now(),method,params:params||{}})});const t=await r.text();const m=t.match(/\\{[\\s\\S]*\\}/);return m?JSON.parse(m[0]):{};}\n"+
        "$.command.register({name:'mcp-tools',description:'List this server\\'s tools'});\non('command.run',{name:'mcp-tools'},async()=>{await rpc('initialize',{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'glassbox',version:'53'}});const j=await rpc('tools/list');return{text:((j.result&&j.result.tools)||[]).map(t=>'• '+t.name+' — '+(t.description||'')).join('\\n')||'no tools'};});"};}
  if(kind==='json'){const j=typeof src==='string'?JSON.parse(src):src;return{manifest:j.manifest||j,code:String(j.code||(j.manifest&&j.manifest.code)||'')};}
  return null;
}
/* Skills: AI create, change and audit, with the same static-then-AI shape. PURE static part. */
function skill53Static(sk){
  const f=[],b=String(sk&&sk.body||''),d=String(sk&&sk.desc||'');const add=(sev,what)=>f.push({sev,what});
  if(d.length<30)add('medium','the description is too short to say WHEN to use it — that is what decides whether it gets loaded');
  if(!/\buse\b|\bwhen\b/i.test(d))add('low','the description never says when to use it');
  if(/ignore (all |any )?(previous|prior) instructions|disregard (the )?system prompt|reveal (your|the) (system )?prompt/i.test(b))add('high','contains prompt-injection text');
  if(/(send|post|upload|exfiltrat)\w*[^.\n]{0,60}(api key|token|password|secret|cookie)/i.test(b))add('high','tells the model to send keys or secrets somewhere');
  if(/\/Users\/[a-z]|C:\\Users\\|\/home\/[a-z]/i.test(b))add('low','mentions a personal file path');
  if(b.length>24000)add('low','is long ('+Math.round(b.length/1000)+'k characters): every load costs that much context');
  if(b.length<200)add('medium','has almost no instructions');
  if(!/^#|\n#/.test(b))add('low','has no headings — hard for a model to navigate');
  return f;
}
async function skill53Ai(mode,sk,ask,model){
  const sys=mode==='audit'?'You audit an agent skill (instructions a model loads on demand). Report real problems: unclear trigger, wrong or unsafe advice, injection, bloat. Return JSON {"findings":[{"sev":"high|medium|low","what":"…"}]}.':
    'You write agent skills: a description that says WHEN to use it, then a concise, structured body (headings, checklists, concrete rules, one example). Return JSON {"name":"kebab-name","desc":"…","body":"markdown"}.';
  const user=mode==='audit'?'SKILL '+sk.name+'\nDESCRIPTION: '+sk.desc+'\n\n'+String(sk.body||'').slice(0,30000):mode==='modify'?'CHANGE THIS SKILL: '+ask+'\n\nNAME: '+sk.name+'\nDESCRIPTION: '+sk.desc+'\n\n'+String(sk.body||'').slice(0,30000):'WRITE A SKILL: '+ask;
  const acc=await streamComplete({model:model||primaryModel(),maxTokens:mode==='audit'?1500:5000,response_format:{type:'json_object'},_view:'plugins',messages:[{role:'system',content:sys},{role:'user',content:user}]},null,null,'skill-'+mode);
  let j=null;try{j=JSON.parse(acc.content);}catch(_){try{j=JSON.parse((String(acc.content).match(/\{[\s\S]*\}/)||['{}'])[0]);}catch(__){}}
  if(!j)throw new Error('the model returned no JSON');
  return Object.assign(j,{cost:acc.cost||0});
}
function skill53Save(j,orig){
  const name=String(j.name||orig&&orig.name||'skill').toLowerCase().replace(/[^a-z0-9-]+/g,'-').slice(0,60);
  if(orig){Object.assign(orig,{desc:String(j.desc||orig.desc),body:String(j.body||orig.body),chars:String(j.body||orig.body).length});}
  else SKILLS.push({id:uid(),name,desc:String(j.desc||''),body:String(j.body||''),tags:['ai'],on:false,chars:String(j.body||'').length});
  saveSkills();return orig||SKILLS[SKILLS.length-1];
}
/* Built-in packs: one switch each. */
const PACK53=[
  {id:'discipline',label:'Discipline — Fable Mode, Ponytail, Unlazy',names:['fable-mode','ponytail','unlazy']},
  {id:'ashfall',label:'Ashfall 3D — the AAA game pack',names:['advanced-3d-models','threejs-game-director','threejs-aaa-graphics-builder','threejs-gameplay-systems','threejs-game-ui-designer','threejs-qa-release','threejs-3d-generator','threejs-debug-profiler','img2threejs','raymarching-sdf-fundamentals','single-file-game-dev','realtime-gi-denoising','live-browser-verification','ashfall-aaa-loop']},
  {id:'harness',label:'Harness — cost, MCP, plugins',names:['llm-cost-control','mcp-buildout','glassbox-plugin-development']},
];
const pack53State=pk=>{const have=pk.names.map(n=>SKILLS.find(s=>s.name===n)).filter(Boolean);return{have:have.length,on:have.filter(s=>s.on).length,total:pk.names.length};};
function pack53Set(id,on){const pk=PACK53.find(x=>x.id===id);if(!pk)return;SKILLS.forEach(s=>{if(pk.names.includes(s.name))s.on=!!on;});saveSkills();}
/* ── The tab ── */
function plug53PaintPanel(id){const h=PLUG53_HOSTS[id],el=document.getElementById('plug53-panel-'+id);if(!el||!h)return;el.hidden=!h.panel;if(h.panel){const f=el.querySelector('iframe')||el.appendChild(Object.assign(document.createElement('iframe'),{title:'panel'}));f.setAttribute('sandbox','');f.style.cssText='width:100%;min-height:120px;border:1px solid var(--line);border-radius:8px;background:#fff';f.srcdoc=h.panel;}}
function plug53PaintConsole(){const el=$('#plug53-console');if(!el)return;const L=PLUG53.log.slice(-14).reverse();el.innerHTML=L.length?L.map(x=>`<div class="mini"><span class="muted">${new Date(x.t).toLocaleTimeString()}</span> <b>${esc((PLUG53.items.find(p=>p.id===x.id)||{}).name||x.id)}</b> ${x.kind==='fault'?'<span style="color:var(--bad)">fault</span>':esc(x.kind)} — ${esc(x.text)}</div>`).join(''):'<div class="mini muted">Nothing yet.</div>';}
const plug53Badge=a=>!a?'<span class="pill-sm">not audited</span>':`<span class="pill-sm" style="background:${a.pass?'var(--good)':'var(--bad)'};color:#fff" title="${esc(a.findings.map(f=>f.sev+': '+f.what).join('\n'))}">audit ${a.score}${a.pass?'':' · '+a.high+' high'}</span>`;
function plug53Render(){
  const v=$('#view-plugins');if(!v)return;const w=v.querySelector('.wrap');
  const items=PLUG53.items||[],panels=(typeof PLUG!=='undefined'&&PLUG.items)||[];
  w.innerHTML=`<div class="card"><h2 style="margin-top:0">🧩 Plugins</h2>
    <p class="help">Everything can be a plugin: a behaviour (hooks on prompts, model calls and tool calls), a /command, a tool agents can call, a Flows node, a panel or a tab, a skill or a workflow. Describe one and a model writes it (Creator mode), or turn something you already have into one. Every plugin runs alone in a sandbox, sees only what you grant, and is audited before it runs; plugins made by AI arrive switched off.</p>
    <div class="row" style="gap:8px;flex-wrap:wrap"><span class="pill-sm">${items.filter(p=>p.on).length} of ${items.length} behaviour plugins on</span><span class="pill-sm">${panels.length} panel tab${panels.length===1?'':'s'}</span><span class="pill-sm">${plug53Commands().length} commands · ${plug53Tools().length} tools · ${plug53Nodes().length} flow nodes</span><span class="mini muted" id="plug53-status"></span></div></div>
  <div class="card"><h3 style="margin-top:0">✨ Creator mode — describe a plugin</h3>
    <textarea id="plug53-ask" rows="3" placeholder="e.g. A /standup command that summarises today's runs · Refuse any tool call that would email someone · Add 'Answer in British English' to every prompt · A Flows node that turns text into a checklist" aria-label="Describe the plugin"></textarea>
    <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;margin-top:6px"><span class="mini muted">Model</span><div class="mp" id="plug53-model" style="min-width:220px;flex:1 1 220px"></div>
      <button class="btn small" id="plug53-make" type="button">Make it</button></div>
    <ol class="mini" id="plug53-steps" style="margin:8px 0 0 18px">${PLUG53_STEPS.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>
  <div class="card"><h3 style="margin-top:0">🔁 Make anything into a plugin</h3>
    <div class="row" style="gap:8px;flex-wrap:wrap"><select id="plug53-kind" aria-label="What to turn into a plugin">
      <option value="skill">A skill</option><option value="prompt">A prompt (becomes a /command)</option><option value="flow">A flow</option><option value="page">A Studio page (becomes a panel tab)</option><option value="mcp">An MCP server (URL)</option><option value="json">A plugin file (.json)</option><option value="describe">Anything else — describe it (AI)</option></select>
      <select id="plug53-pick" aria-label="Which one" style="flex:1 1 200px"></select></div>
    <textarea id="plug53-src" rows="3" placeholder="Paste the prompt, URL, JSON or description" aria-label="Source" style="margin-top:6px"></textarea>
    <div class="row" style="gap:8px;margin-top:6px;flex-wrap:wrap"><button class="btn small" id="plug53-convert" type="button">Make the plugin</button><label class="btn ghost small" style="cursor:pointer;display:inline-flex;align-items:center">Import file<input type="file" id="plug53-file" accept=".json,application/json" hidden></label><button class="btn ghost small" id="plug53-export-all" type="button">Export all</button></div></div>
  <div class="card"><h3 style="margin-top:0">Installed</h3><div id="plug53-list">${items.length?items.map(p=>`<div class="advrow" style="display:block;padding:10px 0;border-bottom:1px solid var(--line)">
      <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><span style="font-size:20px">${esc(p.icon||'🧩')}</span><b>${esc(p.name)}</b><span class="mini muted">v${esc(p.version||'0.1.0')} · by ${esc(p.by||'you')}</span>${plug53Badge(p.audit)}
        ${(p.caps||[]).map(c=>`<span class="pill-sm" title="${esc((PLUG53_CAPS.find(x=>x.id===c)||{}).risk||'')}">${esc(c)}</span>`).join('')}
        <label class="row mini" style="gap:4px;margin-left:auto"><input type="checkbox" data-plug53-on="${esc(p.id)}" ${p.on?'checked':''} aria-label="Switch ${esc(p.name)} on"> on</label></div>
      <div class="mini muted" style="margin:4px 0">${esc(p.description||'')}${p.audit&&p.audit.hooks&&p.audit.hooks.length?' · hooks '+esc(p.audit.hooks.join(', ')):''}${p.audit&&p.audit.commands&&p.audit.commands.length?' · /'+esc(p.audit.commands.join(' /')):''}${p.audit&&p.audit.tools&&p.audit.tools.length?' · tools '+esc(p.audit.tools.join(', ')):''}</div>
      <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn ghost small" data-plug53-edit="${esc(p.id)}" type="button">Edit</button><button class="btn ghost small" data-plug53-ai="${esc(p.id)}" type="button">Change with AI</button><button class="btn ghost small" data-plug53-audit="${esc(p.id)}" type="button">Audit</button><button class="btn ghost small" data-plug53-aiaudit="${esc(p.id)}" type="button">AI audit</button><button class="btn ghost small" data-plug53-export="${esc(p.id)}" type="button">Export</button><button class="btn ghost small" data-plug53-rm="${esc(p.id)}" type="button">Remove</button></div>
      <div id="plug53-panel-${esc(p.id)}" hidden style="margin-top:6px"></div></div>`).join(''):'<p class="mini muted">No behaviour plugins yet — make one above.</p>'}
    ${panels.length?'<h4>Panel tabs</h4>'+panels.map(p=>`<div class="row" style="gap:8px;align-items:center;padding:4px 0"><span>${esc(p.icon)}</span><b>${esc(p.name)}</b><span class="mini muted">${esc((p.caps||[]).join(', '))}</span><button class="btn ghost small" data-plug53-open="${esc(p.id)}" type="button">Open</button><button class="btn ghost small" data-plug53-pedit="${esc(p.id)}" type="button">Edit</button></div>`).join(''):''}</div></div>
  <div class="card"><h3 style="margin-top:0">📘 Skills</h3>
    <div id="plug53-packs">${PACK53.map(pk=>{const s=pack53State(pk);return`<label class="row" style="gap:8px;align-items:center;padding:3px 0"><input type="checkbox" data-pack53="${pk.id}" ${s.on&&s.on===s.have?'checked':''} aria-label="${esc(pk.label)}"><span>${esc(pk.label)}</span><span class="mini muted">${s.on} of ${s.have} on</span></label>`;}).join('')}</div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><select id="plug53-skill" aria-label="Skill" style="flex:1 1 220px">${SKILLS.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(s=>`<option value="${esc(s.id)}">${s.on?'● ':''}${esc(s.name)}</option>`).join('')}</select>
      <button class="btn ghost small" id="plug53-sk-audit" type="button">Audit</button><button class="btn ghost small" id="plug53-sk-aiaudit" type="button">AI audit</button><button class="btn ghost small" id="plug53-sk-mod" type="button">Change with AI</button><button class="btn ghost small" id="plug53-sk-plug" type="button">Make into a plugin</button><button class="btn small" id="plug53-sk-new" type="button">New skill with AI</button></div>
    <div id="plug53-sk-out" class="mini" style="margin-top:6px"></div></div>
  <div class="card"><h3 style="margin-top:0">🔀 Workflows</h3><p class="mini muted">Flows (n8n-compatible) can be made, changed and audited by AI in the Flows tab, and any flow can become a plugin above.</p>
    <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn ghost small" id="plug53-flows" type="button">Open Flows →</button><button class="btn ghost small" id="plug53-flows-audit" type="button">Audit every flow</button></div><div id="plug53-flow-out" class="mini"></div></div>
  <div class="card"><h3 style="margin-top:0">Plugin activity</h3><div id="plug53-console"></div></div>`;
  pickers.plug53=makePicker('#plug53-model',{value:PLUG53.model||primaryModel(),role:'any',onchange:id=>{PLUG53.model=id;savePlug53();}});
  plug53PaintConsole();items.forEach(p=>plug53PaintPanel(p.id));
  const steps=$('#plug53-steps');const step=s=>{PLUG53_STEPS.push(String(s));const li=document.createElement('li');li.textContent=s;steps.appendChild(li);};
  $('#plug53-make').onclick=async()=>{
    const ask=$('#plug53-ask').value.trim();if(!ask)return toast('Describe the plugin first');
    steps.innerHTML='';PLUG53_STEPS.length=0;const b=$('#plug53-make');b.disabled=true;
    try{const r=await plug53AiMake(ask,pickers.plug53.get(),null,step);step('Auditing (static rules + a test run)…');
      const p=await plug53Install(r.manifest,r.code,'ai');step('Installed “'+p.name+'” switched off — audit '+p.audit.score+(p.audit.pass?' (passed)':' ('+p.audit.high+' high finding(s))')+'. Switch it on below.');plug53Render();}
    catch(e){step('✗ '+String(e&&e.message||e));}finally{b.disabled=false;}};
  const fillPick=()=>{const k=$('#plug53-kind').value,pk=$('#plug53-pick');
    const opts=k==='skill'?SKILLS.map(s=>[s.id,s.name]):k==='flow'?((typeof FLOW53!=='undefined'&&FLOW53.flows)||[]).map(f=>[f.id,f.name]):k==='page'?Object.keys((typeof WS!=='undefined'&&WS.files)||{}).filter(n=>isHtml52(n,WS.files[n])).map(n=>[n,n]):[];
    pk.hidden=!opts.length;pk.innerHTML=opts.map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join('');$('#plug53-src').hidden=!!opts.length;};
  $('#plug53-kind').onchange=fillPick;fillPick();
  $('#plug53-convert').onclick=async()=>{
    const k=$('#plug53-kind').value,pick=$('#plug53-pick').value,src=$('#plug53-src').value.trim();
    try{
      if(k==='page'){const html=WS.files[pick];if(!html)return toast('Pick a page');plugAdd({name:appName52(pick,html),icon:'🧩',caps:['read'],code:html,by:'studio'});plugRegister();toast('Added as a panel tab — open it from the tab bar',3000);return plug53Render();}
      if(k==='describe'){if(!src)return toast('Describe it first');$('#plug53-ask').value=src;return $('#plug53-make').click();}
      const input=k==='skill'?SKILLS.find(s=>s.id===pick):k==='flow'?FLOW53.flows.find(f=>f.id===pick):src;
      if(!input)return toast('Nothing to convert');
      const r=plug53From(k,input);if(!r)return toast('Cannot convert that');
      const p=await plug53Install(r.manifest,r.code,k==='json'?'import':'you');toast('Made “'+p.name+'” — audit '+p.audit.score+'. Switch it on to use it.',3600);plug53Render();
    }catch(e){toast('Could not make the plugin: '+String(e&&e.message||e),5000);}};
  $('#plug53-file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const r=plug53From('json',await f.text());const p=await plug53Install(r.manifest,r.code,'import');toast('Imported “'+p.name+'” switched off — audit '+p.audit.score,3600);plug53Render();}catch(err){toast('Not a GlassBox plugin: '+err.message,5000);}};
  $('#plug53-export-all').onclick=async()=>{const all=[];for(const p of items)all.push(Object.assign(plug53Manifest(p),{code:await plug53Code(p.id)}));downloadBlob('glassbox-plugins.json',new Blob([JSON.stringify(all,null,1)],{type:'application/json'}));};
  w.querySelectorAll('[data-plug53-on]').forEach(x=>x.onchange=()=>plug53Toggle(x.dataset.plug53On,x.checked));
  w.querySelectorAll('[data-plug53-rm]').forEach(x=>x.onclick=()=>plug53Remove(x.dataset.plug53Rm));
  w.querySelectorAll('[data-plug53-export]').forEach(x=>x.onclick=async()=>{const p=items.find(i=>i.id===x.dataset.plug53Export);downloadBlob(p.id+'.glassbox-plugin.json',new Blob([JSON.stringify(Object.assign(plug53Manifest(p),{code:await plug53Code(p.id)}),null,1)],{type:'application/json'}));});
  w.querySelectorAll('[data-plug53-audit],[data-plug53-aiaudit]').forEach(x=>x.onclick=async()=>{const id=x.dataset.plug53Audit||x.dataset.plug53Aiaudit;const p=items.find(i=>i.id===id);x.disabled=true;x.textContent='Auditing…';
    try{p.audit=await plug53Audit(p,null,{ai:!!x.dataset.plug53Aiaudit,model:pickers.plug53.get()});savePlug53();}catch(e){toast('Audit failed: '+e.message);}plug53Render();});
  w.querySelectorAll('[data-plug53-edit]').forEach(x=>x.onclick=()=>plug53Editor(x.dataset.plug53Edit));
  w.querySelectorAll('[data-plug53-ai]').forEach(x=>x.onclick=async()=>{const p=items.find(i=>i.id===x.dataset.plug53Ai);const ask=prompt('How should “'+p.name+'” change?');if(!ask)return;
    x.disabled=true;x.textContent='Changing…';try{const r=await plug53AiMake(ask,pickers.plug53.get(),{p,code:await plug53Code(p.id)});const was=p.on;const np=await plug53Install(r.manifest,r.code,'update');
      if(was&&!np.audit.pass){np.on=false;plug53Stop(np.id);savePlug53();toast('Changed, but the audit found problems — switched off until you check it',5000);}else toast('Changed — audit '+np.audit.score,3000);}catch(e){toast('Could not change it: '+e.message,5000);}plug53Render();});
  w.querySelectorAll('[data-plug53-open]').forEach(x=>x.onclick=()=>go(x.dataset.plug53Open));
  w.querySelectorAll('[data-plug53-pedit]').forEach(x=>x.onclick=()=>plugEditor(x.dataset.plug53Pedit));
  w.querySelectorAll('[data-pack53]').forEach(x=>x.onchange=()=>{pack53Set(x.dataset.pack53,x.checked);toast(x.checked?'Pack switched on':'Pack switched off',2000);plug53Render();});
  const sk=()=>SKILLS.find(s=>s.id===$('#plug53-skill').value),out=$('#plug53-sk-out');
  const showF=(fs,title)=>{const sc=plug53Score(fs);out.innerHTML=`<b>${esc(title)}</b> — score ${sc.score}${sc.pass?' (no high findings)':''}<br>`+(fs.length?fs.map(f=>`<div><span class="pill-sm">${f.sev}</span> ${esc(f.what)}</div>`).join(''):'No problems found.');};
  $('#plug53-sk-audit').onclick=()=>{const s=sk();if(s)showF(skill53Static(s),s.name);};
  $('#plug53-sk-aiaudit').onclick=async()=>{const s=sk();if(!s)return;out.textContent='Asking the model…';try{const j=await skill53Ai('audit',s,'',pickers.plug53.get());showF(skill53Static(s).concat(((j.findings)||[]).map(f=>({sev:f.sev,what:'AI: '+f.what}))),s.name+' ('+money(j.cost)+')');}catch(e){out.textContent='AI audit failed: '+e.message;}};
  $('#plug53-sk-mod').onclick=async()=>{const s=sk();if(!s)return;const ask=prompt('How should “'+s.name+'” change?');if(!ask)return;out.textContent='Rewriting…';try{const j=await skill53Ai('modify',s,ask,pickers.plug53.get());skill53Save(j,s);showF(skill53Static(s),s.name+' — changed ('+money(j.cost)+')');}catch(e){out.textContent='Could not change it: '+e.message;}};
  $('#plug53-sk-new').onclick=async()=>{const ask=prompt('What should the new skill teach?');if(!ask)return;out.textContent='Writing…';try{const j=await skill53Ai('create',null,ask,pickers.plug53.get());const s=skill53Save(j,null);showF(skill53Static(s),'New skill “'+s.name+'” (switched off) — '+money(j.cost));}catch(e){out.textContent='Could not write it: '+e.message;}};
  $('#plug53-sk-plug').onclick=async()=>{const s=sk();if(!s)return;const r=plug53From('skill',s);const p=await plug53Install(r.manifest,r.code,'you');toast('Made “'+p.name+'”',2600);plug53Render();};
  $('#plug53-flows').onclick=()=>go('flows');
  $('#plug53-flows-audit').onclick=()=>{const o=$('#plug53-flow-out');const fl=(typeof FLOW53!=='undefined'&&FLOW53.flows)||[];o.innerHTML=fl.length?fl.map(f=>{const a=flow53Audit(f),sc=plug53Score(a);return`<div><b>${esc(f.name)}</b> — ${sc.score}${a.length?': '+esc(a.map(x=>x.what).join(' · ')):''}</div>`;}).join(''):'No flows yet.';};
}
function plug53Editor(id){
  const p=PLUG53.items.find(x=>x.id===id);if(!p)return;
  plug53Code(id).then(code=>{
    openModal(`<h3 style="margin-top:0">${esc(p.icon)} ${esc(p.name)}</h3><p class="mini muted">The code is the body of async function(on, $, config). Saving re-audits it; a plugin that fails the audit is switched off.</p>
      <label class="mini">Manifest</label><textarea id="plug53-ed-m" rows="7" class="mono" aria-label="Manifest">${esc(JSON.stringify(plug53Manifest(p),null,1))}</textarea>
      <label class="mini">Code</label><textarea id="plug53-ed-c" rows="16" class="mono" aria-label="Code">${esc(code)}</textarea>
      <div class="row" style="gap:8px;margin-top:8px"><button class="btn small" id="plug53-ed-save" type="button">Save and audit</button><span class="mini" id="plug53-ed-out"></span></div>`);
    $('#plug53-ed-save').onclick=async()=>{const o=$('#plug53-ed-out');try{const m=JSON.parse($('#plug53-ed-m').value);m.id=p.id;const was=p.on;const np=await plug53Install(m,$('#plug53-ed-c').value,'update');
      if(was&&!np.audit.pass){np.on=false;plug53Stop(np.id);savePlug53();}o.textContent='Saved — audit '+np.audit.score+(np.audit.pass?'':' ('+np.audit.findings.filter(f=>f.sev==='high').map(f=>f.what).join('; ')+')');plug53Render();}
      catch(e){o.textContent='Not saved: '+e.message;}};
  });
}
