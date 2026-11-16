/* ═══════════════════ PASS 42 — UPGRADE: THE APP IMPROVES ITSELF, FROM INSIDE, WITH ANY MODEL ═══════════════════
   Say what you want; a model of your choice (OpenRouter, any provider, or a local model) proposes ONE upgrade:
     plugin  a new panel that becomes a real tab (runs in the plugin sandbox, reaches the app only through `glassbox.*`)
     theme   colours, radius, density, font and a little CSS — saved to My themes, applied with one tap, undoable
     skill   instructions the assistants can load
     agent   rules, guardrails or skills for Agent mode's harness (the same checked edits the self-improvement loop uses)
     core    a change to the app's own source: edits applied to a COPY that must start and pass the app's own test suite
             before you can download it (see the next section); a local model writes a brief instead
   The model never installs anything. The harness checks the proposal (shape, size, what it may touch, injected
   instructions, readable colours), shows it, and waits for Apply. Every applied upgrade can be undone.
   LOCAL MODELS get stricter rules, because they are the ones that drift: ADDITIONS ONLY — a new plugin, theme or skill, or
   appended agent rules; nothing existing is replaced, removed or renamed, plugins get read-only access, and nothing is
   applied without a person. The same switch can be turned on for every model.
   GOLDEN UPGRADES: each upgrade you apply is kept (with the request that produced it) and the closest ones are shown to the
   next model as worked examples — so the app gets better at upgrading itself the more it is used. A few ship built in. */
let UP42=Object.assign({model:'',additionsOnly:false,themes:[],log:[],pending:null,busy:false,err:''},store.get('upgrade42',{}));
const saveUp42=()=>store.set('upgrade42',{model:UP42.model,additionsOnly:UP42.additionsOnly,themes:(UP42.themes||[]).slice(0,40),log:(UP42.log||[]).slice(0,60)});
const GOLD42_SEED=[
  {id:'g-plugin',seeded:true,kind:'plugin',ask:'a word and reading-time counter panel for text I paste',name:'Word counter',summary:'Counts words, characters and reading time for pasted text.',caps:['read'],lang:'html',
   body:'<style>textarea{width:100%;min-height:160px;font:14px system-ui;padding:10px;border-radius:10px;border:1px solid #8884;background:transparent;color:inherit}.s{display:flex;gap:14px;margin-top:10px;font:14px system-ui}</style>\n<h2>Word counter</h2>\n<textarea id="g42t" placeholder="Paste text here"></textarea>\n<div class="s"><span id="g42w">0 words</span><span id="g42c">0 characters</span><span id="g42r">0 min read</span></div>\n<script>glassbox.ready(function(){var t=document.getElementById("g42t");t.oninput=function(){var v=t.value.trim(),n=v?v.split(/\\s+/).length:0;document.getElementById("g42w").textContent=n+" words";document.getElementById("g42c").textContent=t.value.length+" characters";document.getElementById("g42r").textContent=Math.max(1,Math.round(n/220))+" min read";};});<\/script>'},
  {id:'g-theme',seeded:true,kind:'theme',ask:'a warm paper-like light theme that is easy on the eyes',name:'Warm paper',summary:'Cream paper, brown ink, a rust accent.',lang:'json',
   body:'{"mode":"light","radius":10,"density":"comfortable","font":"georgia","tokens":{"--bg":"#f6f1e7","--bg2":"#efe8da","--panel":"#fbf7ee","--panel2":"#fffdf7","--edge":"#ddd3bf","--edge2":"#c2b59a","--ink":"#2b2118","--ink2":"#54463a","--ink3":"#7a6a5a","--acc":"#a4471f","--acc2":"#7a5a1e"},"css":""}'},
  {id:'g-skill',seeded:true,kind:'skill',ask:'teach the assistant to answer with a short summary first, then details',name:'summary-first',summary:'Lead with the answer in two sentences, then the detail.',lang:'markdown',
   body:'---\nname: summary-first\ndescription: Use when the user asks a question with a factual or decision answer; lead with the answer, then support it.\n---\n# Summary first\n1. Open with the answer in at most two sentences.\n2. Then give the reasoning or steps, most important first.\n3. End with what you could not verify, if anything.'},
  {id:'g-agent',seeded:true,kind:'agent',ask:'make the agent always double-check numbers before answering',name:'Check numbers',summary:'A guardrail: recompute any number before submitting.',lang:'json',
   body:'[{"component":"guardrails","op":"append","content":"- Before submit(), recompute every number in the answer a second way and print both results; if they differ, find out why."}]'},
];
let GOLD42=store.get('gold42',[]);
const saveGold42=()=>store.set('gold42',GOLD42.slice(0,40));
const UP42_KINDS={plugin:'A new panel (tab)',theme:'A theme',skill:'A skill',agent:'An Agent-mode rule',core:'A change to the app itself'};
/* PURE. Is this model one that runs on the user's machine? */
function upIsLocal42(model){return /^(ollama|lmstudio|llamacpp|llama\.cpp|mlxs?|locals|osaurus|vllm|local)\//i.test(String(model||''));}
/* PURE. The closest accepted upgrades to a request (same kind first), as examples. */
function goldPick42(golds,ask,n){
  const q=new Set(tc41Words(ask));
  return (golds||[]).map((g,i)=>({g,s:tc41Words(g.ask+' '+g.name+' '+g.kind).filter(w=>q.has(w)).length+(q.has(g.kind)?2:0),i}))
    .sort((a,b)=>b.s-a.s||(a.g.seeded?1:0)-(b.g.seeded?1:0)||a.i-b.i).slice(0,n||2).map(x=>x.g);
}
/* PURE. What the model is told. */
function upPrompt42(ask,o){
  const opt=o||{},ex=opt.examples||[];
  return 'You upgrade a browser app called GlassBox Jet from inside it. Propose exactly ONE upgrade for the request. You do not install it — the app checks it and the user approves.\n\n'+
    'Reply in exactly this shape and nothing else:\nKIND: plugin | theme | skill | agent | core\nNAME: a short name\nSUMMARY: one sentence, plain words\nCAPS: (plugins only) read, write, model, route — only what it needs\n```<html|json|markdown>\n…the body…\n```\n\n'+
    'KINDS\n'+
    '- plugin: body is the HTML BODY of a small panel (no <html>/<head>/<body>, no external URLs or CDNs — it is sandboxed with no network). Inline <style> and <script>. The ONLY way to reach the app is the global `glassbox`: '+
    'glassbox.ready(fn); await glassbox.read("docs"|"creations"|"brain"|"history"); await glassbox.ask(prompt) -> {text} (needs CAPS model); await glassbox.saveNote(title,text) and glassbox.openDoc(title,text) (need CAPS write); await glassbox.go(tabId) (needs CAPS route); glassbox.toast(text). Wrap everything in glassbox.ready(). Under 150 lines.\n'+
    '- theme: body is JSON {"mode":"dark"|"light","radius":0-26,"density":"compact"|"comfortable"|"spacious","font":"system"|"inter"|"georgia"|"system_rounded"|"mono_all","tokens":{…},"css":"optional, short"}. Token names: '+Object.keys(opt.tokens||{}).join(', ')+'. Colours as #rrggbb. Text (--ink) must be clearly readable on --bg and --panel2.\n'+
    '- skill: body is Markdown starting with a front-matter block (--- name: kebab-case, description: when to use it ---) then the instructions.\n'+
    '- agent: body is a JSON array of 1-3 edits for the Agent harness: {"component":"system|guardrails|memory|toolGuidance","op":"append","content":"…"} or {"component":"skills","op":"add","name":"kebab","description":"…","body":"…"} or {"component":"rules","op":"add","name":"…","when":"before|after","pattern":"regex","effect":"block|warn|hint","message":"…"}.\n'+
    '- core: only when the request needs the app\'s own source changed (a built-in tab, the shell). Body is Markdown: what to change, where, and how to check it worked. It is handed to a coding agent, not applied.\n\n'+
    (opt.additionsOnly?'ADDITIONS ONLY: propose something NEW. Do not replace, rename or remove anything that exists; agent edits must be "append" or "add"; plugins get CAPS read only.\n\n':'')+
    (opt.existing&&opt.existing.length?'Already installed (do not duplicate these names): '+opt.existing.slice(0,40).join(', ')+'\n\n':'')+
    (ex.length?'Upgrades that were accepted before — match their shape and quality:\n\n'+ex.map(g=>'REQUEST: '+g.ask+'\nKIND: '+g.kind+'\nNAME: '+g.name+'\nSUMMARY: '+g.summary+(g.caps?'\nCAPS: '+g.caps.join(', '):'')+'\n```'+g.lang+'\n'+String(g.body).slice(0,2600)+'\n```').join('\n\n')+'\n\n':'')+
    'REQUEST: '+String(ask).slice(0,2000);
}
/* PURE. A model reply as a proposal: header lines, then the first fenced block. Tolerates prose around it. */
function upParse42(text){
  const s=String(text||'');
  const head=k=>{const m=s.match(new RegExp('^[ \\t>*-]*\\**'+k+'\\**[ \\t]*[:：][ \\t]*(.+)$','im'));return m?m[1].replace(/[*`]+/g,'').trim():'';};
  const f=s.match(/```([a-zA-Z0-9]*)[ \t]*\n([\s\S]*?)(?:```|$)/);
  let kind=head('KIND').toLowerCase().split(/[\s|,]/)[0];
  const lang=f?f[1].toLowerCase():'',body=f?f[2].replace(/\s+$/,''):'';
  if(!UP42_KINDS[kind]){kind=lang==='html'?'plugin':lang==='markdown'||lang==='md'?(/^---\s*\n[\s\S]*?name\s*:/.test(body)?'skill':'core'):lang==='json'?(/^\s*\[/.test(body)?'agent':'theme'):'';}
  return{kind,name:head('NAME').slice(0,60),summary:head('SUMMARY').slice(0,240),caps:head('CAPS').toLowerCase().split(/[\s,]+/).filter(c=>['read','write','model','route'].includes(c)),lang,body};
}
const UP42_HEX=/^#[0-9a-f]{6}$/i;
/* PURE. The harness's verdict on a proposal. Blocking checks decide `ok`; `needsPerson` adds a second look. */
function upGate42(p,o){
  const opt=o||{},checks=[],add=(id,ok,label,block)=>checks.push({id,ok:!!ok,label,block:block!==false});
  let payload=null,needsPerson=false;
  const strict=!!(opt.local||opt.additionsOnly),names=new Set((opt.existing||[]).map(x=>String(x).toLowerCase()));
  add('kind',!!UP42_KINDS[p.kind],p.kind?'kind is '+p.kind:'the reply named no kind');
  add('name',p.name.length>=2,'has a name');
  add('body',p.body.length>=12,'has a body');
  if(checks.some(c=>!c.ok))return{ok:false,needsPerson:false,checks,payload:null};
  const scan=t=>{try{const r=injectionScan(String(t||''),'upgrade');return !r||r.clean;}catch(_){return true;}};
  if(p.kind==='plugin'){
    const b=p.body;
    add('size',b.length<=24000,'under 24,000 characters ('+b.length+')');
    add('no-doc',!/<\/?(html|head|body)[\s>]/i.test(b),'a panel body, not a whole page');
    add('no-net',!/(src|href|action)\s*=\s*["']?\s*(https?:)?\/\//i.test(b)&&!/\b(fetch|XMLHttpRequest|WebSocket|importScripts|EventSource)\s*\(|\bimport\s*\(|@import/i.test(b),'no network, CDN or remote scripts');
    add('no-escape',!/\b(parent|top|opener)\s*\.\s*(?!postMessage)|document\.cookie|localStorage|indexedDB/i.test(b),'does not reach outside its sandbox');
    add('bridge',/glassbox\.ready\s*\(/.test(b),'uses glassbox.ready()');
    let caps=p.caps.length?p.caps:['read'];
    if(strict&&caps.some(c=>c!=='read')){caps=['read'];add('caps',true,'access limited to read-only (additions-only rule)',false);}
    if(caps.includes('model')){needsPerson=true;add('model-cap',true,'asks to call a model — that spends from your key',false);}
    payload={name:p.name,caps,code:b};
  }else if(p.kind==='theme'){
    const j=tc41Json(p.body);add('json',!!j&&typeof j==='object'&&!Array.isArray(j),'the theme is valid JSON');
    if(j&&typeof j==='object'){
      const tok=j.tokens&&typeof j.tokens==='object'?j.tokens:{},known=Object.keys(opt.tokens||{});
      const bad=Object.keys(tok).filter(k=>!known.includes(k)),notHex=Object.entries(tok).filter(([k,v])=>!UP42_HEX.test(String(v))).map(x=>x[0]);
      add('tokens',Object.keys(tok).length>=4&&!bad.length,bad.length?'unknown colour names: '+bad.slice(0,4).join(', '):Object.keys(tok).length+' colours set');
      add('hex',!notHex.length,notHex.length?'not #rrggbb: '+notHex.slice(0,4).join(', '):'colours are #rrggbb');
      const css=String(j.css||'');
      add('css',css.length<=6000&&!/@import|url\s*\(\s*["']?\s*(https?:)?\/\/|expression\s*\(|javascript:|<\/?script/i.test(css),'CSS is short and loads nothing remote');
      if(typeof contrast36==='function'&&UP42_HEX.test(tok['--ink']||'')&&UP42_HEX.test(tok['--bg']||'')){
        const c1=contrast36(tok['--ink'],tok['--bg']),c2=UP42_HEX.test(tok['--panel2']||'')?contrast36(tok['--ink'],tok['--panel2']):c1,c=Math.min(c1,c2);
        add('contrast',c>=4.5,'text contrast '+c.toFixed(1)+':1 (needs 4.5:1)');
      }else add('contrast',false,'--ink and --bg must both be set so readability can be checked');
      payload={name:p.name,skin:{name:p.name,mode:j.mode==='light'?'light':'dark',radius:Number.isFinite(+j.radius)?Math.max(0,Math.min(26,+j.radius)):undefined,density:j.density,font:j.font,tokens:tok,css}};
    }
  }else if(p.kind==='skill'){
    const sk=typeof parseSkillMd==='function'?parseSkillMd(p.body,p.name):null;
    add('skill',!!(sk&&sk.name&&sk.body),'has a name and instructions');
    add('size',p.body.length<=9000,'under 9,000 characters');
    if(!scan(p.body)){needsPerson=true;add('inject',true,'contains instruction-shaped text aimed at the model — read it before applying',false);}
    payload=sk?{name:sk.name,skill:sk}:null;
  }else if(p.kind==='agent'){
    const j=tc41Json(p.body),edits=Array.isArray(j)?j:(j&&Array.isArray(j.edits)?j.edits:null);
    add('json',!!edits&&edits.length>0&&edits.length<=3,'one to three edits');
    if(edits){
      if(strict)add('append-only',edits.every(e=>e&&(e.op==='append'||e.op==='add')),'only adds — nothing replaced or removed (additions-only rule)');
      const r=edits41Apply(opt.harness||h41(),edits);
      add('edits',r.applied.length===edits.length&&!r.errors.length,r.errors.length?r.errors.join('; ').slice(0,160):'every edit is valid: '+r.applied.join(', '));
      add('size',r.size<=14000,'harness stays under its size cap');
      if(r.flags.length){needsPerson=true;add('inject',true,'contains instruction-shaped text — read it before applying',false);}
      payload={name:p.name,harness:r.h,applied:r.applied};
    }
  }else if(p.kind==='core'){
    add('brief',p.body.length>=60,'a brief with enough detail to act on');
    payload={name:p.name,brief:p.body};
  }
  if(p.kind!=='core'&&names.has(String((payload&&payload.name)||p.name).toLowerCase()))add('new-name',!strict,strict?'something with this name already exists — additions-only does not overwrite':'replaces the existing “'+p.name+'”',strict);
  if(strict)needsPerson=true;
  return{ok:!checks.some(c=>c.block&&!c.ok)&&!!payload,needsPerson,checks,payload};
}
function upExisting42(){
  return (PLUG.items||[]).map(p=>p.name).concat((UP42.themes||[]).map(t=>t.name),(typeof SKILLS!=='undefined'?SKILLS:[]).map(s=>s.name));
}
async function upPropose42(ask,model){
  const m=model||UP42.model||asstCfg().model||settings.archModel,local=upIsLocal42(m),strict=local||UP42.additionsOnly;
  /* A local model gets one worked example (its context is small and Ollama cuts long prompts from the front) and is
     asked to answer rather than deliberate; if it still only thought, what it drafted in its thinking is what gets checked. */
  const acc=await streamComplete(Object.assign({model:m,maxTokens:5000,temperature:0.4,messages:[{role:'user',content:upPrompt42(ask,{examples:goldPick42(GOLD42.concat(GOLD42_SEED),ask,local?1:2),tokens:UI_TOKEN_LIST,additionsOnly:strict,existing:upExisting42()})}]},
    local?{reasoning:{effort:'none'}}:{}),null,null,'upgrade');
  const said=String(acc.content||'').trim()?acc.content:String(acc.reasoningPlain||acc.reasoning||'');
  const p=upParse42(said),g=upGate42(p,{local,additionsOnly:UP42.additionsOnly,tokens:UI_TOKEN_LIST,existing:upExisting42()});
  return{ask:String(ask),model:m,local,strict,cost:acc.cost||0,proposal:p,gate:g,ts:Date.now()};
}
/* Apply a checked proposal. Returns a log entry that knows how to undo itself. */
async function upApply42(pend){
  const g=pend.gate,p=pend.proposal,pl=g.payload;if(!g.ok||!pl)throw new Error('this proposal did not pass its checks');
  const rec={id:'u'+Date.now().toString(36),ts:Date.now(),kind:p.kind,name:pl.name,ask:pend.ask,model:pend.model,undo:null};
  if(p.kind==='plugin'){const x=plugAdd({name:pl.name,caps:pl.caps,code:pl.code,by:short40(pend.model)});await plugSetSource(x.id,pl.code);plugRegister();applyUI();rec.undo={plugin:x.id};rec.open=x.id;}
  else if(p.kind==='theme'){const id='t'+Date.now().toString(36);UP42.themes=[{id,name:pl.name,skin:pl.skin}].concat((UP42.themes||[]).filter(t=>pend.strict||t.name.toLowerCase()!==pl.name.toLowerCase()));rec.undo={theme:id};rec.theme=id;}
  else if(p.kind==='skill'){const s=Object.assign({},pl.skill,{on:!pend.strict,source:'upgrade'});SKILLS.push(s);saveSkills();rec.undo={skill:s.name};}
  else if(p.kind==='agent'){const prev=H41.active;const id=h41Commit(pl.harness,'upgrade: '+pl.name+' ('+pl.applied.join(', ')+')',prev);rec.undo={harness:prev,made:id};}
  else if(p.kind==='core'){rec.brief=pl.brief;}
  UP42.log.unshift(rec);
  if(p.kind!=='core'){GOLD42.unshift({id:'g'+rec.id,kind:p.kind,ask:pend.ask,name:pl.name,summary:p.summary,caps:p.kind==='plugin'?pl.caps:undefined,lang:p.lang||'',body:p.body.slice(0,6000),model:pend.model,ts:rec.ts});saveGold42();}
  saveUp42();return rec;
}
function upUndo42(id){
  const r=(UP42.log||[]).find(x=>x.id===id);if(!r||!r.undo||r.undone)return false;const u=r.undo;
  if(u.plugin)plugRemove(u.plugin);
  if(u.theme){UP42.themes=(UP42.themes||[]).filter(t=>t.id!==u.theme);}
  if(u.skill){const i=SKILLS.findIndex(s=>s.name===u.skill&&s.source==='upgrade');if(i>=0){SKILLS.splice(i,1);saveSkills();}}
  if(u.harness&&H41.versions.some(v=>v.id===u.harness)){H41.active=u.harness;saveH41();}
  r.undone=true;GOLD42=GOLD42.filter(g=>g.id!=='g'+r.id);saveGold42();saveUp42();return true;
}
function upRender42(){
  const host=document.getElementById('up-panel');if(!host)return;
  const pend=UP42.pending,model=UP42.model||asstCfg().model||settings.archModel,local=upIsLocal42(model);
  const chk=c=>`<div class="up42-chk ${c.ok?'ok':c.block?'bad':'warn'}">${ic40(c.ok?'check':c.block?'x':'shield-alert')}<span>${esc(c.label)}</span></div>`;
  host.innerHTML=`<div class="card"><h2>Upgrade this app</h2>
    <p class="help">Describe what you want — a new panel, a theme, a skill, a rule for the agent. A model of your choice proposes it, the app checks it, and nothing is installed until you press Apply. Everything applied here can be undone. <b>Change the app itself</b> goes further: the model edits a copy of this app's source, and you only get the copy if it starts and passes all of the app's own checks.</p>
    <textarea id="up-ask" rows="3" aria-label="What should be added or changed?" placeholder="e.g. a panel that turns my Brain notes into flashcards · a calm dark green theme · make the agent always cite its sources">${esc(UP42.draft||'')}</textarea>
    <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px">
      <label class="field" style="flex:1 1 240px;margin:0">Model<input id="up-model" class="mono" value="${esc(UP42.model||'')}" placeholder="${esc(model)}" autocomplete="off"></label>
      <label class="chk"><input type="checkbox" id="up-add"${UP42.additionsOnly||local?' checked':''}${local?' disabled':''}> additions only${local?' (always on for local models)':''}</label>
      <button class="btn" id="up-go"${UP42.busy?' disabled':''}>${UP42.busy?'Working…':'Propose an upgrade'}</button>
      <button class="btn ghost" id="up-core"${UP42.busy||local||UP42.additionsOnly?' disabled':''} title="${local||UP42.additionsOnly?'Not with a local model or additions only':'Edits the app\'s own source on a copy, and tests the copy'}">Change the app itself</button></div>
    ${UP42.busy?`<p class="help" id="up-note" role="status" style="margin-top:8px">${esc(CORE42.note||'Asking the model…')}</p>`:''}
    <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${['A flashcards panel from my Brain notes','A calm dark green theme','A skill for concise, sourced answers','Make the agent verify numbers twice'].map(x=>`<button type="button" class="chip" data-upex="${esc(x)}">${esc(x)}</button>`).join('')}</div>
    ${UP42.err?`<div class="t40-err" style="margin-top:10px">${ic40('circle-alert')}<span>${esc(UP42.err)}</span></div>`:''}</div>
    ${pend?`<div class="card up42-pend"><h3>${esc(UP42_KINDS[pend.proposal.kind]||'Proposal')}: ${esc(pend.proposal.name||'(unnamed)')}</h3>
      <p class="help">${esc(pend.proposal.summary||'')} <span class="mini muted">· proposed by ${esc(short40(pend.model))}${pend.strict?' · additions only':''}${pend.cost?' · '+money(pend.cost):''}</span></p>
      <div class="up42-chks">${pend.gate.checks.map(chk).join('')}</div>
      ${pend.proposal.kind==='theme'&&pend.gate.payload?`<div class="up42-sw">${Object.entries(pend.gate.payload.skin.tokens).map(([k,v])=>`<span title="${esc(k)}" style="background:${esc(v)}"></span>`).join('')}</div>`:''}
      <details class="dd"><summary>See exactly what would be added</summary><div class="ddb"><pre class="patchbox" style="max-height:44vh">${esc(pend.proposal.body.slice(0,24000))}</pre></div></details>
      <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn good" id="up-apply"${pend.gate.ok?'':' disabled'}>${pend.proposal.kind==='core'?'Save the brief':'Apply'}</button><button class="btn ghost small" id="up-drop">Discard</button>
        <button class="btn ghost small" id="up-again">Try again</button>${pend.gate.ok?'':'<span class="help">It did not pass the checks above, so it cannot be applied.</span>'}</div></div>`:''}
    ${CORE42.pending?coreCard42(CORE42.pending):''}
    <div class="card"><h3>My themes</h3>${(UP42.themes||[]).length?`<div class="up42-themes">${UP42.themes.map(t=>`<div class="up42-th"><div class="up42-sw">${Object.values(t.skin.tokens||{}).slice(0,8).map(v=>`<span style="background:${esc(v)}"></span>`).join('')}</div><b>${esc(t.name)}</b>
        <div class="row" style="gap:6px"><button class="btn small" data-upth="${esc(t.id)}">Use</button><button class="btn small ghost" data-upthdel="${esc(t.id)}" aria-label="Delete theme ${esc(t.name)}">Delete</button></div></div>`).join('')}</div>
        <button class="btn ghost small" id="up-unskin" style="margin-top:10px">Back to the look I had before</button>`:'<p class="help">Themes you create appear here. The built-in themes, effects and layouts are still in Customise.</p>'}</div>
    <div class="card"><h3>What has been added</h3>${(UP42.log||[]).length?UP42.log.slice(0,20).map(r=>`<div class="evo41-vr"><span><b>${esc(r.name)}</b> <span class="help">${esc(r.kind)} · ${esc(short40(r.model))} · ${esc(ago40(new Date(r.ts).toISOString()))}${r.undone?' · undone':''}</span></span>
        <span class="row" style="gap:6px">${r.open&&!r.undone?`<button class="btn small ghost" data-upopen="${esc(r.open)}">Open</button>`:''}${r.brief?`<button class="btn small ghost" data-upbrief="${esc(r.id)}">Brief</button>`:''}${r.undo&&!r.undone?`<button class="btn small ghost" data-upundo="${esc(r.id)}">Undo</button>`:''}</span></div>`).join(''):'<p class="help">Nothing yet.</p>'}
      <p class="mini muted" style="margin-top:8px">${GOLD42.length} accepted upgrade${GOLD42.length===1?'':'s'} of yours and ${GOLD42_SEED.length} built-in examples guide the next proposal.</p></div>`;
  const $h=s=>host.querySelector(s);
  const run=async(core)=>{const ask=$h('#up-ask').value.trim();if(!ask)return toast('Say what you want first',1800);
    const note=x=>{const n=document.getElementById('up-note');if(n)n.textContent=x;};
    UP42.model=$h('#up-model').value.trim();UP42.additionsOnly=$h('#up-add').checked&&!upIsLocal42(UP42.model||model)?true:UP42.additionsOnly&&$h('#up-add').checked;UP42.draft=ask;UP42.busy=true;UP42.err='';saveUp42();upRender42();
    CORE42.note='';
    try{
      if(core===true){UP42.pending=null;CORE42.pending=await upCore42(ask,null,note);}
      else{const p=await upPropose42(ask);
        /* the model says this needs the app's own source changed: go and do that, on a copy */
        if(p.proposal.kind==='core'&&!p.strict){UP42.pending=null;CORE42.pending=await upCore42(ask,null,note);CORE42.pending.cost+=p.cost||0;}
        else{UP42.pending=p;CORE42.pending=null;}}
    }catch(e){UP42.err=String(e.message||e);}
    UP42.busy=false;CORE42.note='';upRender42();};
  $h('#up-go').onclick=()=>run(false);
  $h('#up-core').onclick=()=>run(true);
  coreWire42(host,()=>run(true));
  $h('#up-add').onchange=e=>{UP42.additionsOnly=e.target.checked;saveUp42();};
  host.querySelectorAll('[data-upex]').forEach(b=>b.onclick=()=>{$h('#up-ask').value=b.dataset.upex;$h('#up-ask').focus();});
  if(pend){
    $h('#up-apply').onclick=async()=>{try{const r=await upApply42(pend);UP42.pending=null;UP42.draft='';upRender42();
        if(r.open){toast('Added “'+r.name+'” as a new tab',3000);go(r.open);}else if(r.theme){toast('Saved to My themes — press Use to switch to it',3600);}
        else toast(r.kind==='core'?'Brief saved — open it and hand it to a coding agent in the Terminal':'Applied “'+r.name+'”',3600);}catch(e){UP42.err=String(e.message||e);upRender42();}};
    $h('#up-drop').onclick=()=>{UP42.pending=null;upRender42();};
    $h('#up-again').onclick=()=>run(false);
  }
  host.querySelectorAll('[data-upth]').forEach(b=>b.onclick=()=>{const t=UP42.themes.find(x=>x.id===b.dataset.upth);if(!t)return;skinApply(t.skin,{});toast('Theme “'+t.name+'” applied — “Back to the look I had before” undoes it',3600);});
  host.querySelectorAll('[data-upthdel]').forEach(b=>b.onclick=()=>{UP42.themes=UP42.themes.filter(x=>x.id!==b.dataset.upthdel);saveUp42();upRender42();});
  const un=$h('#up-unskin');if(un)un.onclick=()=>{const s=(SKIN.history||[]).shift();if(!s)return toast('Nothing to go back to',1800);skinRestore(s);saveSkin();toast('Restored “'+(s.name||'Stock')+'”',2400);};
  host.querySelectorAll('[data-upundo]').forEach(b=>b.onclick=()=>{upUndo42(b.dataset.upundo);upRender42();applyUI();toast('Undone',1600);});
  host.querySelectorAll('[data-upopen]').forEach(b=>b.onclick=()=>go(b.dataset.upopen));
  host.querySelectorAll('[data-upbrief]').forEach(b=>b.onclick=()=>{const r=UP42.log.find(x=>x.id===b.dataset.upbrief);if(!r)return;
    openModal(`<h3 style="margin-top:0">${esc(r.name)}</h3><p class="help">A change to the app's own source. Hand this to a coding agent (Claude Code, Codex, Kimi…) in the Terminal tab, in a checkout of the repo.</p><pre class="patchbox" style="max-height:50vh">${esc(r.brief)}</pre>
      <div class="row" style="gap:8px;margin-top:10px"><button class="btn small" id="up-copy">Copy</button><button class="btn small ghost" id="up-term">Open the Terminal</button></div>`);
    $('#up-copy').onclick=()=>copy40(r.brief);$('#up-term').onclick=()=>{closeModal();go('terminal');};});
}
