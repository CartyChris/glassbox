/* ═══════════════════ PASS 42 — HOME, AND A SIDEBAR YOU CAN FIND THINGS IN ═══════════════════
   Home is the front door: one composer that starts a chat, an agent or research; quick starts built from what you said
   you came for; where you left off; and whether the app is actually ready to work (a model, the bridge, tools,
   approvals) with the one action that fixes each gap. Sixty sections stay one filter away: the sidebar gets a filter
   box, the sections you pinned, and the ones you used last. Everything that existed (themes, effects, skins, layouts,
   the phone tab bar and Classic) is untouched and still selectable; two more looks are added to the same list. */
ICONS36.home='<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>';
ICONS36.nod='<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>';
const HOME42={mode:'chat',recent:store.get('recent42',[])};
const HOME42_MODES=[['chat','Chat'],['agent','Agent'],['focus','Research']];
/* PURE. The greeting for an hour of the day. */
function homeGreet42(h){return h<5?'Still up':h<12?'Good morning':h<18?'Good afternoon':'Good evening';}
/* PURE. Quick starts: what the setup answers asked for first, then the staples, no repeats, at most eight. */
function homeStarts42(picks,interests,visible){
  const vis=new Set(visible||[]),out=[],seen=new Set();
  const add=(tab,label,why)=>{if(!tab||seen.has(tab)||!vis.has(tab))return;seen.add(tab);out.push({tab,label,why});};
  (picks||[]).forEach(id=>{const it=(interests||[]).find(x=>x.id===id);if(it)add((it.core||[])[0],it.label,it.why);});
  [['assistant','Ask or hand over a job','Chat, Agent and Research modes'],['studio','Build an app or site','Write, preview and ship'],['office','Write a document','Docs, sheets, decks'],
   ['gen','Make an image or video','Generate and edit'],['nod','Run an errand on your computer','Through Nod, with approvals'],['brain','Notes and memory','What the agents remember'],
   ['upgrade','Improve this app','Add a panel, theme or skill with any model'],['lab','See a model think','Reasoning traces'],['terminal','A terminal','Local or in the cloud']].forEach(x=>add(x[0],x[1],x[2]));
  return out.slice(0,8);
}
/* PURE. Is the app ready to work, and what is the one thing to do about each gap. */
function homeReady42(s){
  const x=s||{},rows=[];
  const cr=x.run||{ok:false,how:'none'};
  rows.push({id:'model',ok:!!cr.ok,warn:!!cr.limited,text:cr.ok?(cr.how==='key'?'A model is connected (OpenRouter key)':cr.how==='provider'?'A model provider is connected':cr.how==='local'?'Local models are available':'Free no-key models answer — limited'):'No model is connected',
    act:cr.ok&&!cr.limited?null:{label:cr.ok?'Add a key for more':'Connect a model',go:'models'}});
  rows.push({id:'bridge',ok:!!x.bridge,text:x.bridge?'The bridge is running (local tools, CLIs, Nod, blocked APIs)':'The bridge is not running — needed for local tools, Nod and APIs that refuse browsers',act:x.bridge?null:{label:'Start it',go:'handoff'}});
  rows.push({id:'tools',ok:(x.tools||0)>0,text:(x.tools||0)+' tool'+(x.tools===1?'':'s')+' ready for every model'+(x.connectors?' · '+x.connectors+' connection'+(x.connectors===1?'':'s'):''),act:{label:'Connect an API or MCP server',go:'connect'}});
  rows.push({id:'trust',ok:x.trust!=='auto',warn:x.trust==='auto',text:'Tools '+(x.trust==='ask'?'ask every time':x.trust==='changes'?'run reads and ask before changes':'run without asking'),act:{label:'Change',fn:'trust'}});
  rows.push({id:'app',ok:true,text:x.app==='off'?'Agents cannot operate the app\'s own sections':'Agents can open and operate the app\'s sections',act:{label:x.app==='off'?'Allow':'Turn off',fn:'app'}});
  return rows;
}
function homeRender42(){
  const host=document.getElementById('home-panel');if(!host)return;
  const vis=REGISTRY.tabs.filter(t=>!tabHidden(t.id)).map(t=>t.id);
  const starts=homeStarts42(ONB.picks,ONB_INTERESTS,REGISTRY.tabs.map(t=>t.id));
  const ready=homeReady42({run:canRunAnything({apiKey:API_KEY,localModels:(OLLAMA_MODELS||[]).length,providers:PROVIDERS}),bridge:typeof BRIDGE_INFO!=='undefined'&&!!BRIDGE_INFO,
    tools:toolCatalog().length,connectors:CONNECTORS.filter(c=>c.on).length,trust:trustMode42(),app:APP42.mode});
  const chats=achatOrder38(ACHATS).filter(c=>(c.msgs||[]).length).slice(0,5);
  const made=(CREATIONS||[]).slice(0,4);
  host.innerHTML=`<div class="home42">
    <h1 class="home42-hi">${homeGreet42(new Date().getHours())}</h1><p class="home42-sub">What do you want to get done?</p>
    <div class="cmp40 home42-cmp"><textarea id="home-input" rows="2" aria-label="What do you want to get done?" placeholder="Ask a question, or hand over a whole job…"></textarea>
      <div class="cmp40-bar"><div class="seg39" role="radiogroup" aria-label="How to work on it">${HOME42_MODES.map(([k,l])=>`<button type="button" role="radio" data-homemode="${k}" aria-checked="${HOME42.mode===k}"${HOME42.mode===k?' class="on"':''}>${l}</button>`).join('')}</div>
        <span class="cmp40-sp"></span><button type="button" class="cmp40-send" id="home-send" aria-label="Start">${ic40('arrow-up')}</button></div></div>
    <div class="home42-grid">${starts.map(s=>`<button type="button" class="home42-q" data-homego="${esc(s.tab)}">${ic36(s.tab)||ic40('sparkles')}<span><b>${esc(s.label)}</b><small>${esc(s.why)}</small></span></button>`).join('')}</div>
    <div class="home42-cols">
      <div class="card"><h3>Continue</h3>${chats.length?chats.map(c=>`<button type="button" class="home42-row" data-homechat="${esc(c.id)}">${ic40('message-circle')}<span><b>${esc(c.title)}</b><small>${esc(c.mode||'chat')}${c.msgs.length?' · '+c.msgs.length+' messages':''}</small></span></button>`).join(''):'<p class="help">Your chats will appear here.</p>'}
        ${made.length?'<h3 style="margin-top:14px">Made here</h3>'+made.map(c=>`<button type="button" class="home42-row" data-homego="creations">${ic40('file-text')}<span><b>${esc(c.title||'Untitled')}</b><small>${esc(c.type||'')}</small></span></button>`).join(''):''}</div>
      <div class="card"><h3>Ready to work?</h3>${ready.map(r=>`<div class="home42-r ${r.ok?(r.warn?'warn':'ok'):'bad'}"><span class="home42-dot" aria-hidden="true"></span><span class="home42-rt">${esc(r.text)}</span>${r.act?`<button type="button" class="btn small ghost" ${r.act.go?`data-homego="${r.act.go}"`:`data-homefn="${r.act.fn}"`}>${esc(r.act.label)}</button>`:''}</div>`).join('')}
        <label class="chk" style="margin-top:10px"><input type="checkbox" id="home-start"${UI.startHome!==false?' checked':''}> open on Home</label></div>
    </div></div>`;
  const send=()=>{const t=host.querySelector('#home-input').value.trim();if(!t)return;ASST.mode=HOME42.mode;saveASST();go('assistant');achatNew(t.slice(0,48));renderAsst();try{renderAsstSettings();}catch(_){}
    const i=$('#asst-input');i.value=t;grow40();send40();};
  host.querySelector('#home-send').onclick=send;
  host.querySelector('#home-input').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&(e.metaKey||e.ctrlKey||!matchMedia('(pointer:coarse)').matches)){e.preventDefault();send();}};
  host.querySelector('#home-start').onchange=e=>{UI.startHome=e.target.checked;saveUI();};
  host.onclick=e=>{let b;
    if((b=e.target.closest('[data-homemode]'))){HOME42.mode=b.dataset.homemode;return homeRender42();}
    if((b=e.target.closest('[data-homego]')))return goEnsure(b.dataset.homego);
    if((b=e.target.closest('[data-homechat]'))){ACHAT=b.dataset.homechat;T40.stick=true;go('assistant');return renderAsst();}
    if((b=e.target.closest('[data-homefn]'))){if(b.dataset.homefn==='trust')trustCycle42();else{APP42.mode=APP42.mode==='off'?'on':'off';saveApp42();toast(APP42.mode==='off'?'Agents can no longer operate the app':'Agents may now open and operate the app\'s sections — changes still follow your approval setting',3800);}
      return homeRender42();}
  };
}
/* PURE. The recent list after visiting a view: newest first, no repeats, at most six, never Home itself. */
function recent42(list,view){
  if(!view||view==='home')return (list||[]).slice(0,6);
  return [view].concat((list||[]).filter(v=>v!==view)).slice(0,6);
}
/* PURE. Does a section match a filter (every word, in its name or id). */
function sideMatch42(q,label,id){
  const w=String(q||'').toLowerCase().trim().split(/\s+/).filter(Boolean);if(!w.length)return true;
  const hay=(String(label||'')+' '+String(id||'')).toLowerCase();return w.every(x=>hay.includes(x));
}
function side42Ensure(){
  const nav=document.getElementById('tabs');if(!nav)return;
  let el=document.getElementById('side42');
  if(!el){
    el=document.createElement('div');el.id='side42';
    el.innerHTML='<input type="search" id="side42-q" placeholder="Filter sections" aria-label="Filter sections" autocomplete="off"><div id="side42-chips"></div>';
    nav.insertBefore(el,nav.firstChild);
    const q=el.querySelector('#side42-q');
    q.oninput=()=>side42Filter(q.value);
    q.onkeydown=e=>{if(e.key==='Enter'){const f=[...nav.querySelectorAll('.tab[data-view]')].find(t=>!t.classList.contains('tf42-hide')&&t.style.display!=='none');if(f){q.value='';side42Filter('');go(f.dataset.view);}}
      else if(e.key==='Escape'){q.value='';side42Filter('');}};
    el.onclick=e=>{const b=e.target.closest('[data-side42go]');if(b)return goEnsure(b.dataset.side42go);
      if(e.target.closest('#side42-pin')){const v=currentView();UI.pins42=UI.pins42||[];UI.pins42=UI.pins42.includes(v)?UI.pins42.filter(x=>x!==v):UI.pins42.concat([v]).slice(-8);saveUI();side42Sync();}};
  }else if(nav.firstChild!==el)nav.insertBefore(el,nav.firstChild);
  side42Sync();
}
function side42Filter(q){
  const nav=document.getElementById('tabs');if(!nav)return 0;let n=0;
  nav.classList.toggle('tf42-on',!!String(q||'').trim());
  nav.querySelectorAll('.tab[data-view]').forEach(t=>{const tab=REGISTRY.tabs.find(x=>x.id===t.dataset.view);
    const ok=sideMatch42(q,(UI.tabLabels&&UI.tabLabels[t.dataset.view])||(tab&&tab.text)||t.textContent,t.dataset.view);t.classList.toggle('tf42-hide',!ok);if(ok)n++;});
  return n;
}
function side42Sync(){
  const el=document.getElementById('side42-chips');if(!el)return;
  const v=currentView(),name=id=>{const t=REGISTRY.tabs.find(x=>x.id===id);return t?((UI.tabLabels&&UI.tabLabels[id])||t.text):'';};
  const pins=(UI.pins42||[]).filter(name),rec=HOME42.recent.filter(id=>name(id)&&id!==v&&!pins.includes(id)).slice(0,4);
  const key=v+'|'+pins.join(',')+'|'+rec.join(',');
  if(el.dataset.k===key)return;el.dataset.k=key;
  const chip=(id,cls)=>`<button type="button" class="side42-c ${cls}" data-side42go="${esc(id)}">${esc(name(id))}</button>`;
  el.innerHTML=`<button type="button" id="side42-pin" class="side42-c pinbtn" aria-pressed="${pins.includes(v)}" title="${pins.includes(v)?'Unpin this section':'Pin this section to the top'}" aria-label="${pins.includes(v)?'Unpin this section':'Pin this section'}">${ic40('pin')}</button>`+
    pins.map(id=>chip(id,'pin')).join('')+rec.map(id=>chip(id,'rec')).join('');
}
function home42Visit(view){
  HOME42.recent=recent42(HOME42.recent,view);store.set('recent42',HOME42.recent);
  try{side42Sync();}catch(_){}
}
function home42Boot(){
  if(UI.startHome!==false&&ONB.done&&!/^#\w/.test(location.hash||''))setTimeout(()=>{try{if(!tabHidden('home'))go('home');}catch(_){}},0);
}
