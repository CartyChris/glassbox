/* ═══════════════════ PASS 50 — safety levels ═══════════════════
   One choice that sets the switches GlassBox already has, in the two layers agents are built with now: whether it ASKS before
   acting (tool approvals, shell commands from a model, clicks that commit, the bot network, self-improvement) and what it can
   REACH (a run that has read private data and untrusted content may not send data out; Linux's internet; app control).
   Changing any switch by hand afterwards shows "Custom". Some things hold at every level and are not switches here: your
   computer and network stay out of Linux's reach until you tick that box yourself, keys go only to their own provider, the
   cloud terminal stays off until its owner sets a code. */
const SAFE50_LEVELS={
  locked:{icon:'🔒',label:'Locked down',blurb:'Asks before every tool call and every shell command a model wants to run. Refuses to send data out after a run has read private data and untrusted content. Linux has no internet; agents cannot operate GlassBox\'s own controls.',
    set:{trust:'ask',triOn:true,triMode:'block',netApproval:true,evoApproval:true,clicks:false,shell:'all',app:'off',linuxNet:'off'}},
  balanced:{icon:'⚖️',label:'Balanced',blurb:'Looks freely, asks before changes: tools that change something, risky shell commands (deleting, formatting, sudo, piping the internet into a shell), clicks that commit. Warns about the private-data + untrusted-content + send-out combination.',
    set:{trust:'changes',triOn:true,triMode:'warn',netApproval:true,evoApproval:true,clicks:false,shell:'risky'}},
  open:{icon:'🚀',label:'Full trust',blurb:'Runs without asking: every tool, every shell command, clicks that commit, bot-network changes, self-improvements that pass their gate. Still warns about the private-data combination, and still logs every action. For your own machine and work you can undo.',
    set:{trust:'auto',triOn:true,triMode:'warn',netApproval:false,evoApproval:false,clicks:true,shell:'none'}}
};
let SAFE50S=Object.assign({shell:'risky',prevNet:''},store.get('safe50',{}));
const saveSafe50=()=>store.set('safe50',{shell:SAFE50S.shell,prevNet:SAFE50S.prevNet||''});
/* The switches as they are now. */
function safe50Now(){
  return{trust:trustMode42(),triOn:!!TRI.on,triMode:TRI.mode,netApproval:!!NET.requireApproval,evoApproval:!!EVO41.requireApproval,
    clicks:!!S1CFG.allowConsequential,shell:SAFE50S.shell,app:APP42.mode,linuxNet:UK46.net};
}
/* PURE. Which level a set of switches is: the first whose every setting matches, else custom. */
function safe50Level(now){
  for(const [id,L] of Object.entries(SAFE50_LEVELS))if(Object.entries(L.set).every(([k,v])=>now[k]===v))return id;
  return 'custom';
}
/* PURE. The switches that differ from a level (for "Custom: …"). */
function safe50Diff(now,id){const L=SAFE50_LEVELS[id];return L?Object.keys(L.set).filter(k=>now[k]!==L.set[k]):[];}
/* PURE. Does a shell command from a model wait for the person? */
function safe50ShellAsk(cmd,policy,allowed){
  if(policy==='all')return true;
  if(policy==='none')return false;
  return uk48Risky(cmd)&&!allowed;
}
function safe50Apply(id){
  const L=SAFE50_LEVELS[id];if(!L)return safe50Level(safe50Now());
  const s=L.set,was=safe50Level(safe50Now());
  trustSet42(s.trust);
  TRI.on=s.triOn;TRI.mode=s.triMode;saveTri();
  NET.requireApproval=s.netApproval;saveNet();
  EVO41.requireApproval=s.evoApproval;saveEvo41();
  S1CFG.allowConsequential=s.clicks;saveS1();
  SAFE50S.shell=s.shell;
  if(s.app){APP42.mode=s.app;saveApp42();}
  if(s.linuxNet==='off'){if(UK46.net!=='off'){SAFE50S.prevNet=UK46.net;UK46.net='off';saveUk46();}}
  else if(was==='locked'&&UK46.net==='off'&&SAFE50S.prevNet){UK46.net=SAFE50S.prevNet;SAFE50S.prevNet='';saveUk46();}
  saveSafe50();
  try{const f=$('#uk46-form');if(f)f.querySelector('[name=net]').value=UK46.net;}catch(_){}
  return safe50Level(safe50Now());
}
const SAFE50_NAMES={trust:'tool approvals',triOn:'the private-data check',triMode:'the private-data check',netApproval:'bot-network approvals',evoApproval:'self-improvement approvals',
  clicks:'clicks that commit',shell:'shell approvals',app:'app control',linuxNet:'Linux\'s internet'};
function safe50Render(){
  const host=$('#safe50-panel');if(!host)return;
  const now=safe50Now(),cur=safe50Level(now);
  const near=cur==='custom'?Object.keys(SAFE50_LEVELS).map(id=>[id,safe50Diff(now,id).length]).sort((a,b)=>a[1]-b[1])[0][0]:cur;
  const diff=cur==='custom'?[...new Set(safe50Diff(now,near).map(k=>SAFE50_NAMES[k]))]:[];
  host.innerHTML='<div class="card" id="safe50-card"><h3 style="margin-top:0">🛡 Safety level</h3>'+
    '<p class="help">How much GlassBox does without asking you, and what it can reach. One choice sets the switches below it; you can still change any of them on its own.</p>'+
    '<div class="row" style="gap:8px;flex-wrap:wrap" role="radiogroup" aria-label="Safety level">'+
    Object.entries(SAFE50_LEVELS).map(([id,L])=>'<button type="button" class="btn'+(cur===id?'':' ghost')+'" role="radio" aria-checked="'+(cur===id)+'" data-safe50="'+id+'">'+L.icon+' '+esc(L.label)+'</button>').join('')+'</div>'+
    '<p class="help" id="safe50-now" style="margin-top:8px">'+(cur==='custom'?'<b>Custom</b> — like '+esc(SAFE50_LEVELS[near].label)+', except '+esc(diff.join(', '))+'.':'<b>'+esc(SAFE50_LEVELS[cur].label)+':</b> '+esc(SAFE50_LEVELS[cur].blurb))+'</p>'+
    '<p class="help" style="margin-top:6px">At every level: your computer and local network stay out of Linux\'s reach until you tick that box yourself; keys are sent only to their own provider; every action is logged.</p></div>';
  host.querySelectorAll('[data-safe50]').forEach(b=>b.onclick=()=>{const got=safe50Apply(b.dataset.safe50);safe50Render();
    toast('Safety: '+(SAFE50_LEVELS[got]?SAFE50_LEVELS[got].label:'Custom'),2200);});
}
