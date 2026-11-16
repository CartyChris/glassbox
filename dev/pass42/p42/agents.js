/* ═══════════════════ PASS 42 — AGENT HARNESS: LONGER RUNS, EVIDENCE, APPROVALS, THE WHOLE APP ═══════════════════
   Four mechanisms, each closing a failure seen in real runs (harness-upgrade's rule: install what an observed failure needs):
   1. OBSERVATION MASKING. A long run re-sends every old tool output on every step. Old outputs are replaced by a short
      stub (the thought and the action stay), which measured the same solve rate at about half the tokens in JetBrains'
      "Complexity Trap" study. Masked in blocks of two so the cached prompt prefix survives several steps.
   2. REPEAT GUARD. The same action again cannot produce a different output in a deterministic sandbox, so it is not
      run; the model is told so. Twice in a row ends the run as "stuck" instead of burning the step budget.
   3. EVIDENCE, NOT CLAIMS. The harness, not the model, says whether an answer is backed by anything: how many actions
      ran clean, and whether the last one failed. An answer nothing was run for is labelled unverified.
   4. CONTINUE. A run stopped at the step limit keeps its files and a condensed trajectory, and resumes from them.
   Then two things that make agents useful beyond a sandbox:
   · APPROVALS PER CALL (Nod's rule, enforced in the one tool gate): reads run; anything that changes something waits
     for a yes — or everything asks, or nothing does. One card per call, with "always allow this tool".
   · APP CONTROL: tools to list, open, read and operate this app's own tabs, and to send work into them, so one agent
     can carry a job across Studio, Office, Create, Brain and the rest. Off until switched on; destructive controls and
     secret fields are refused whatever the mode. */
const OBS42_RX=/^(<returncode>|TOOL RESULTS|Format error|Your last message tried|You already ran)/;
/* PURE. Messages with old observations stubbed. keep = how many recent observations stay whole. */
function obsMask42(msgs,keep){
  const k=Number.isFinite(+keep)?Math.max(1,+keep):Infinity;
  if(k===Infinity)return msgs;
  const idx=[];msgs.forEach((m,i)=>{if(m.role==='user'&&i>0&&OBS42_RX.test(String(m.content||'')))idx.push(i);});
  const mask=Math.max(0,Math.floor((idx.length-k)/2)*2);
  if(!mask)return msgs;
  const cut=new Set(idx.slice(0,mask));
  return msgs.map((m,i)=>{
    if(!cut.has(i))return m;
    const c=String(m.content||''),err=/^<returncode>1|ERROR:|the tool failed|BLOCKED/.test(c);
    const body=c.replace(/^<returncode>\d<\/returncode>\s*<output>\s*/,'').replace(/\s*<\/output>\s*$/,'');
    if(body.length<=260)return m;
    return{role:'user',content:'[earlier output omitted to save context — '+body.length+' characters'+(err?', it was an error':'')+'. It began: '+body.slice(0,err?320:160).replace(/\s+/g,' ')+' …]'};
  });
}
/* PURE. A stable key for an action; '' when the action cannot be compared. */
function actKey42(act){
  if(!act)return '';
  if(act.kind==='js'||act.kind==='python')return act.kind+':'+String(act.code||'').replace(/\s+/g,' ').trim();
  if(act.kind==='tools')return 't:'+JSON.stringify((act.calls||[]).map(c=>[c.tool,c.args]));
  return '';
}
/* PURE. Should this action be refused as a repeat? Code always (the sandbox is deterministic); a tool call only when
   the same call just failed — a successful call may be repeated on purpose (polling). */
function repeat42(prevKey,prevOk,act){
  const k=actKey42(act);
  if(!k||k!==prevKey)return false;
  return act.kind!=='tools'||prevOk===false;
}
const REPEAT42_MSG='You already ran exactly this action and saw its result. Running it again cannot change the outcome. Do something different: read the earlier output, change the code or the arguments, or submit if you have the answer.';
/* PURE. What the trajectory proves about the answer. */
function evidence42(trace){
  /* a step that does nothing but hand in the answer is not a check of the answer */
  const bare=s=>s.submitted&&/^\s*submit\s*\([^\n]*\)\s*;?\s*$/.test(String(s.code||''));
  const acts=(trace||[]).filter(s=>(s.kind==='js'||s.kind==='python'||s.kind==='tools')&&!s.formatError&&!s.repeat&&!bare(s));
  const clean=acts.filter(s=>s.ok!==false).length,last=acts[acts.length-1];
  if(!acts.length)return{ok:false,label:'unverified · nothing was run'};
  if(last&&last.ok===false&&!last.submitted)return{ok:false,label:'unverified · last step failed'};
  return{ok:clean>0,label:'checked · '+clean+' step'+(clean===1?'':'s')+' ran clean'};
}
/* PURE. A stopped run as text the next run can continue from. */
function carry42(run){
  const t=(run&&run.trace)||[];if(!t.length)return '';
  return t.slice(-10).map(s=>'step '+(s.step+1)+(s.formatError?' [format error]':s.repeat?' [repeat refused]':'')+': '+String(s.thought||'').slice(0,220)+
    (s.code?'\n  ran: '+String(s.code).replace(/\s+/g,' ').slice(0,300):'')+(s.calls?'\n  called: '+JSON.stringify(s.calls).slice(0,200):'')+
    '\n  saw: '+String(s.obs||s.error||'').replace(/\s+/g,' ').slice(0,360)).join('\n').slice(0,5200);
}
function carryPrompt42(c,text){
  const k=c&&c.carry42;if(!k)return text;c.carry42=null;
  return 'You were stopped before finishing an earlier task in this chat. Your files are still in the sandbox. What you did:\n'+k+
    '\n\nContinue from there — do not redo finished steps.\n\nNew message from the user: '+text;
}

/* ── Approvals per call ─────────────────────────────────────────────────── */
const TRUST42={fresh:store.get('assistant',null)==null,allow:store.get('trustAllow42',[]),queue:[],last:'',lastAt:0};
const TRUST42_MODES=['ask','changes','auto'];
const TRUST42_LABEL={ask:'ask every time',changes:'ask for changes',auto:'run without asking'};
/* Decided once and written onto ASST, so the first save of anything else does not turn a new install's "ask for
   changes" into the old default: someone who already had "run automatically" keeps it, a new install asks for changes. */
function trustMode42(){
  if(!TRUST42_MODES.includes(ASST.trust))ASST.trust=ASST.auto===false?'ask':(TRUST42.fresh?'changes':'auto');
  return ASST.trust;
}
function trustSet42(mode){ASST.trust=TRUST42_MODES.includes(mode)?mode:'changes';ASST.auto=ASST.trust!=='ask';saveASST();return ASST.trust;}
function trustCycle42(){const m=trustSet42(TRUST42_MODES[(TRUST42_MODES.indexOf(trustMode42())+1)%3]);toast('Tools: '+TRUST42_LABEL[m],2200);return m;}
const TRUST42_READ=/^(get|list|read|search|find|fetch|query|describe|show|view|count|check|status|lookup|browse|open|recall|load|inspect|preview|explain|summar|analy|stat|head|tail|cat|ls|diff|validate|test|ping|whoami|health)/;
const TRUST42_WRITE=/(^|_)(create|update|delete|remove|write|send|post|put|patch|set|add|insert|run|exec|execute|deploy|publish|merge|push|commit|move|rename|upload|pay|buy|order|book|cancel|approve|reject|close|archive|invite|share|reply|comment|edit|save|install|start|stop|kill|restart|trigger|submit|act|errand)(_|$)/;
/* PURE. Does this call only look, or can it change something? Unknown → change (ask), never the other way. */
function trustKind42(spec,args){
  const s=spec||{},a=args||{},n=String(s.name||'').toLowerCase();
  if(['memory','skill','recall','meta','reader','ocr','orch'].includes(s.source))return 'read';
  if(s.source==='app')return /^app_(tabs|read|open|upgrade)$/.test(n)?'read':'change';
  if(s.source==='nod')return 'change';
  const an=s.annotations||{};
  /* a server's own "read only" label is a hint from the server, so it does not outrank a name that says otherwise */
  if(an.readOnlyHint===true&&!TRUST42_WRITE.test(n))return 'read';
  if(an.destructiveHint===true)return 'change';
  if(s._op&&s._op.method)return /^(GET|HEAD)$/i.test(s._op.method)?'read':'change';
  if(/_request$/.test(n))return /^(GET|HEAD)$/i.test(String(a.method||'GET'))?'read':'change';
  if(/_graphql$/.test(n))return /^\s*(mutation|subscription)\b/i.test(String(a.query||'').replace(/^\s*#.*$/gm,''))?'change':'read';
  const parts=n.replace(/[.\-/:]+/g,'_').split('_').filter(Boolean),tail=parts.slice(1).join('_')||n;
  if(TRUST42_WRITE.test(n))return 'change';
  if(parts.some(p=>TRUST42_READ.test(p))||TRUST42_READ.test(tail))return 'read';
  return 'change';
}
/* PURE. Whether a call must wait for a yes. */
function trustNeeds42(mode,kind,name,allow){
  if(mode==='auto')return false;
  if((allow||[]).includes(name))return false;
  return mode==='ask'||kind==='change';
}
function approval42(req){
  return new Promise(resolve=>{
    let host=document.getElementById('trust42');
    if(!host){host=document.createElement('div');host.id='trust42';host.setAttribute('role','region');host.setAttribute('aria-label','Approvals');document.body.appendChild(host);}
    const card=document.createElement('div');card.className='trust42-card';card.setAttribute('role','alertdialog');card.setAttribute('aria-label','Allow '+req.tool+'?');
    const j=v=>{try{return typeof v==='string'?v:JSON.stringify(v,null,1);}catch(_){return String(v);}};
    card.innerHTML=`<div class="trust42-h">${ic40('shield-alert')}<b>Allow ${esc(req.tool)}?</b><span class="t40-chip${req.kind==='change'?' flag':''}">${req.kind==='change'?'changes something':'reads only'}</span></div>
      ${req.text?`<div class="trust42-t">${esc(String(req.text).slice(0,600))}</div>`:''}${req.args!=null?`<pre class="trust42-a">${esc(j(req.args).slice(0,900))}</pre>`:''}
      <div class="trust42-b"><button type="button" class="btn small" data-tr="yes">Approve</button><button type="button" class="btn small ghost" data-tr="no">Decline</button>
      ${req.noAlways?'':`<button type="button" class="btn small ghost" data-tr="always">Always allow this tool</button>`}</div>`;
    const done=v=>{card.remove();if(!host.children.length)host.remove();if(sig)sig.removeEventListener('abort',onAbort);resolve(v);};
    const sig=typeof ASST_ABORT!=='undefined'&&ASST_ABORT?ASST_ABORT.signal:null,onAbort=()=>done(false);
    if(sig){if(sig.aborted)return resolve(false);sig.addEventListener('abort',onAbort);}
    card.onclick=e=>{const b=e.target.closest('[data-tr]');if(!b)return;
      if(b.dataset.tr==='always'){if(!TRUST42.allow.includes(req.tool))TRUST42.allow.push(req.tool);store.set('trustAllow42',TRUST42.allow);return done(true);}
      done(b.dataset.tr==='yes');};
    host.appendChild(card);const f=card.querySelector('[data-tr="yes"]');if(f)try{f.focus({preventScroll:true});}catch(_){}
    try{paneEvent('agent','approval',{label:req.tool,note:'waiting for you'});}catch(_){}
  });
}
/* The one check every tool call passes (called from toolInvoke). */
async function trust42(spec,args){
  const mode=trustMode42(),kind=trustKind42(spec,args);
  if(!trustNeeds42(mode,kind,spec.name,TRUST42.allow))return{ok:true,kind,asked:false};
  const ok=await approval42({tool:spec.name,kind,args});
  if(ok){TRUST42.last=spec.name;TRUST42.lastAt=Date.now();}
  return ok?{ok:true,kind,asked:true}:{ok:false,kind,asked:true,why:'you declined '+spec.name+' — do not retry it; continue without it or ask the user what they would like instead'};
}
/* A connector's own "ask before each call": not asked twice when the trust check just asked for this same call. */
async function api42Ask(tool,text){
  if(TRUST42.last===tool&&Date.now()-TRUST42.lastAt<4000){TRUST42.last='';return true;}
  return approval42({tool,kind:'change',text,noAlways:true});
}

/* ── App control ────────────────────────────────────────────────────────── */
let APP42=Object.assign({mode:'off'},store.get('appctl42',{}));APP42.idx=[];APP42.moved=false;
const saveApp42=()=>store.set('appctl42',{mode:APP42.mode});
const APP42_DANGER=/\b(delete|remove|reset|clear all|wipe|erase|forget|uninstall|restore|import (a )?backup|sign out|log ?out|revoke|purge|factory|destroy|drop)\b/i;
const APP42_SECRET=/key|token|secret|password|passphrase|credential|bearer/i;
/* PURE. May an agent operate this control? */
function app42Safe(c){
  const x=c||{},label=String(x.text||'')+' '+String(x.aria||'')+' '+String(x.title||'');
  if(x.type==='password'||x.type==='file')return{ok:false,why:'a secret or file field — the person fills this in'};
  if(APP42_SECRET.test(String(x.id||'')+' '+String(x.name||'')+' '+String(x.placeholder||'')))return{ok:false,why:'a key or token field — the person fills this in'};
  if(APP42_DANGER.test(label))return{ok:false,why:'a destructive control — ask the person to do this themselves'};
  return{ok:true};
}
function app42Tools(){
  if(APP42.mode==='off')return[];
  const ids=REGISTRY.tabs.filter(t=>!tabHidden(t.id)).map(t=>t.id);
  return[
    {name:'app_tabs',source:'app',description:'List this app\'s sections (tabs) and the places work can be sent to. Call first when a job needs another section.',schema:{type:'object',properties:{}}},
    {name:'app_open',source:'app',description:'Open one section of this app and get what is on it. tab is one of: '+ids.slice(0,70).join(', ')+'.',schema:{type:'object',properties:{tab:{type:'string'}},required:['tab']}},
    {name:'app_read',source:'app',description:'Read the section that is open: its text and its numbered controls (use the numbers with app_act).',schema:{type:'object',properties:{tab:{type:'string',description:'optional: open this section first'}}}},
    {name:'app_act',source:'app',description:'Operate a numbered control from the last app_read: click it, type text into it, or pick an option. Destructive controls and secret fields are refused.',
      schema:{type:'object',properties:{index:{type:'integer'},action:{type:'string',enum:['click','type','select']},text:{type:'string'}},required:['index','action']}},
    {name:'app_send',source:'app',description:'Send content into another section (for example HTML into studio or launch, text into office or brain, a prompt into assistant). Use app_tabs for the destinations and what each takes.',
      schema:{type:'object',properties:{to:{type:'string'},content:{type:'string'},kind:{type:'string'},title:{type:'string'}},required:['to','content']}},
    {name:'app_upgrade',source:'app',description:'Propose an upgrade to this app itself — a new panel (tab), a theme, a skill or an Agent rule. It is checked and then WAITS for the user to apply it in the Upgrade section; you cannot install it.',
      schema:{type:'object',properties:{request:{type:'string',description:'what to add, in plain words'}},required:['request']}},
  ];
}
const app42Wait=ms=>new Promise(r=>setTimeout(r,ms));
function app42Snapshot(){
  const v=document.querySelector('.view.active');if(!v)return 'no section is open';
  const idx=buIndex(v).filter(x=>x.el.offsetParent!==null).slice(0,70);
  APP42.idx=idx.map(x=>x.el);
  const lines=idx.map((x,i)=>{const e=x.el,s=app42Safe({type:e.type,id:e.id,name:e.name,placeholder:e.placeholder,text:x.text,aria:e.getAttribute('aria-label'),title:e.title});
    const val=(e.tagName==='INPUT'||e.tagName==='TEXTAREA')&&e.type!=='password'&&!APP42_SECRET.test(e.id+' '+e.name+' '+(e.placeholder||''))&&e.value?' = "'+String(e.value).slice(0,60)+'"':'';
    return '['+i+'] '+x.tag+(x.type&&x.tag==='input'?':'+x.type:'')+' "'+(s.ok?x.text:'(protected)')+'"'+val+(s.ok?'':' — not operable');});
  const text=String(v.innerText||'').replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim().slice(0,3200);
  return 'Section: '+currentView()+'\n\n'+text+'\n\nControls:\n'+lines.join('\n');
}
async function app42Call(name,a){
  const x=a||{};
  if(name==='app_tabs'){
    return 'Sections:\n'+REGISTRY.tabs.map(t=>'  '+t.id+' — '+t.text+(tabHidden(t.id)?' [switched off; app_open turns it on]':'')).join('\n')+
      '\n\nSend-to destinations (app_send):\n'+CONN_PORTS.map(p=>'  '+p.id+' — '+p.label+': takes '+p.takes.join(', ')+' ('+p.why+')').join('\n')+'\n\nOpen now: '+currentView();
  }
  if(name==='app_open'||(name==='app_read'&&x.tab&&x.tab!==currentView())){
    const id=String(x.tab||'').trim();if(!REGISTRY.tabs.some(t=>t.id===id))throw new Error('no section called "'+id+'". Call app_tabs for the list.');
    goEnsure(id,'an agent opened it');APP42.moved=true;await app42Wait(260);return app42Snapshot();
  }
  if(name==='app_read')return app42Snapshot();
  if(name==='app_act'){
    const el=APP42.idx[+x.index];
    if(!el||!el.isConnected||!el.closest('.view.active'))throw new Error('control '+x.index+' is not on the open section any more — call app_read again');
    const safe=app42Safe({type:el.type,id:el.id,name:el.name,placeholder:el.placeholder,text:el.innerText||el.value,aria:el.getAttribute('aria-label'),title:el.title});
    if(!safe.ok)throw new Error('refused: '+safe.why);
    if(x.action==='click')el.click();
    else if(x.action==='type'){if(!/^(INPUT|TEXTAREA)$/.test(el.tagName)&&!el.isContentEditable)throw new Error('control '+x.index+' does not take text');
      if(el.isContentEditable)el.textContent=String(x.text||'');else el.value=String(x.text||'');
      el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));}
    else if(x.action==='select'){if(el.tagName!=='SELECT')throw new Error('control '+x.index+' is not a list');
      const o=[...el.options].find(o=>o.value===String(x.text)||o.textContent.trim()===String(x.text));if(!o)throw new Error('no option "'+x.text+'". Options: '+[...el.options].map(o=>o.textContent.trim()).slice(0,20).join(', '));
      el.value=o.value;el.dispatchEvent(new Event('change',{bubbles:true}));}
    else throw new Error('action must be click, type or select');
    await app42Wait(320);return 'done: '+x.action+' on ['+x.index+'].\n\n'+app42Snapshot().slice(0,1800);
  }
  if(name==='app_send'){
    const p=CONN_PORTS.find(q=>q.id===String(x.to));if(!p)throw new Error('no destination "'+x.to+'". Destinations: '+CONN_PORTS.map(q=>q.id).join(', '));
    const kind=p.takes.includes(x.kind)?x.kind:p.takes[0];
    await connRun(p.id,connMake(kind,String(x.content||''),String(x.title||'From the agent').slice(0,80),'assistant'));
    APP42.moved=true;await app42Wait(260);return 'sent as '+kind+' to '+p.label+'. Now open: '+currentView();
  }
  if(name==='app_upgrade'){
    if(!String(x.request||'').trim())throw new Error('say what to add');
    const pend=await upPropose42(String(x.request));UP42.pending=pend;try{upRender42();}catch(_){}
    return 'Proposed: '+(UP42_KINDS[pend.proposal.kind]||'upgrade')+' “'+pend.proposal.name+'” — '+pend.proposal.summary+'\nChecks: '+pend.gate.checks.map(c=>(c.ok?'pass':'FAIL')+' '+c.label).join('; ')+
      '\n'+(pend.gate.ok?'It is waiting in the Upgrade section for the user to press Apply.':'It did not pass the checks, so it cannot be applied. Tell the user what failed, or propose again differently.');
  }
  throw new Error('unknown app tool '+name);
}
