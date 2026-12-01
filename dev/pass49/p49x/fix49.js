/* ═══════════════════ PASS 49 — a deadline that measures silence; Upgrade picks its model ═══════════════════
   "no answer within 240s — the model accepted the request and never replied" came up all over GlassBox. The deadline
   on every call was a 240-second STOPWATCH: a model streaming a long answer (Upgrade with AI rewrites a whole app;
   a free model writes about 20 tokens a second) was killed at 240 s while it was still writing, its text was thrown
   away, and the message said it never replied. Auto · free's hand-offs ran inside the same 240 s.
   Now the default limit is SILENCE: 240 s with nothing arriving (no first word, or nothing more after some words).
   A ceiling (30 min, Settings) stops a runaway. A feature that set its own `timeout` keeps a total limit. */
/* PURE. What to tell the person, by how the deadline fired. */
function callDeadlineMsg(why,limit,cap,got){
  if(why==='idle')return 'the model stopped mid-answer: nothing more for '+limit+'s after '+got+' characters';
  if(why==='cap')return 'still writing after '+Math.round(cap/60)+' minutes, so it was stopped at the ceiling';
  if(why==='total')return 'took longer than this feature allows ('+limit+'s)';
  return 'no answer within '+limit+'s — the model accepted the request and never replied';
}

/* ── Upgrade with AI: which model writes the upgrade ──
   '' follows the top-right model (the default), 'mix' asks your Mixture-of-Agents members for one candidate each, and
   anything else is one model you chose. */
const STX49=Object.assign({model:''},store.get('stx49',{}));
const saveStx49=()=>store.set('stx49',STX49);
function stx49Model(){return STX49.model&&STX49.model!=='mix'?STX49.model:(primaryModel()||settings.buildModel);}
function stx49Models(){
  if(STX49.model!=='mix')return[stx49Model()];
  const ms=[...new Set(moaProposers().map(m=>m&&m.model).filter(Boolean))];
  return ms.length?ms:[stx49Model()];
}
function stx49Label(){
  if(STX49.model==='mix'){const n=stx49Models().length;return 'Several at once: '+n+' model'+(n===1?'':'s')+', one candidate each';}
  if(!STX49.model){const t=$('#primarytext');return 'Top-right model · '+((t&&t.textContent)||String(primaryModel()||'').split('/').pop()||'choose');}
  return STX49.model.split('/').pop();
}
function stx49Paint(){
  const t=$('#stx-modeltext');if(t)t.textContent=stx49Label();
  const tp=$('#stx-model-top'),mx=$('#stx-model-mix');
  if(tp)tp.classList.toggle('on',!STX49.model);if(mx)mx.classList.toggle('on',STX49.model==='mix');
}
function stx49Bind(){
  const pill=$('#stx-model');if(!pill)return;
  const open=e=>{if(e)e.stopPropagation();if(e&&e.target&&e.target.closest&&e.target.closest('.menu'))return;
    modelMenu(pill,{current:stx49Model(),onPick:id=>{STX49.model=id;saveStx49();stx49Paint();}});};
  pill.onclick=open;pill.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open(e);}};
  const tp=$('#stx-model-top');if(tp)tp.onclick=()=>{STX49.model='';saveStx49();stx49Paint();};
  const mx=$('#stx-model-mix');if(mx)mx.onclick=()=>{
    if(STX49.model==='mix'){STX49.model='';saveStx49();stx49Paint();return;}
    STX49.model='mix';saveStx49();stx49Paint();
    if(!moaMembers(MOA.proposers).length)toast('No Mixture-of-Agents members are set, so it uses your Architect and Builder models. Choose members in Council → Mixture of Agents.',6000);};
  stx49Paint();
}
/* Several candidates: buttons above the card switch which one is shown. */
function stx49Switcher(host){
  const cs=STX.cands||[];if(cs.length<2||!host)return;
  const card=host.querySelector('.card');if(!card)return;
  const row=document.createElement('div');row.className='row stx49-sw';row.style.cssText='gap:6px;flex-wrap:wrap;margin:0 0 8px';
  row.innerHTML='<span class="mini muted">'+cs.length+' candidates:</span>'+cs.map((c,i)=>{const d=c.before?Math.round((c.after-c.before)/c.before*100):0;
    return '<button class="btn small'+(c===STX.cand?'':' ghost')+'" data-stx49="'+i+'">'+esc(String(c.model).split('/').pop())+' · '+(d>=0?'+':'')+d+'%</button>';}).join('');
  card.insertBefore(row,card.firstChild);
  row.querySelectorAll('[data-stx49]').forEach(b=>b.onclick=()=>{STX.cand=cs[+b.dataset.stx49];renderStxCandidate();});
}
async function stxUpgrade(){
  /* While it works the button is Stop. */
  if(STX.busy){if(STX.ctl)STX.ctl.abort();return;}
  const preset=STX_PRESETS.find(x=>x.id===STX.preset)||STX_PRESETS[0];
  const extra=$('#stx-prompt').value.trim();
  const instruction=[preset.p,extra].filter(Boolean).join('\n\n');
  if(!instruction)return toast('Say what to change',2200);
  const useErr=$('#stx-witherr')&&$('#stx-witherr').checked&&previewErrors.length;
  const models=stx49Models();
  STX.busy=true;STX.ctl=new AbortController();
  const b=$('#stx-go');b.disabled=false;b.textContent='■ Stop';
  const prog={},status=()=>{const s=$('#stx-status');if(!s)return;
    s.textContent=models.map(m=>(models.length>1?m.split('/').pop()+': ':'Writing: ')+(prog[m]==null?'waiting for the first words…':prog[m]===-1?'failed':prog[m].toLocaleString()+' characters')).join(' · ');};
  status();
  const messages=[{role:'system',content:
      'You upgrade an existing web app. Return the COMPLETE corrected files using the '+
      '===FILE: name=== format, one block per file. Never return a diff, never return partial '+
      'files, never drop a file you were given. Preserve every existing feature unless the '+
      'instruction explicitly says to remove it.'+skillBlockFor('factory')},
    {role:'user',content:'INSTRUCTION:\n'+instruction+
      (useErr?'\n\nRUNTIME ERRORS CURRENTLY THROWN:\n'+previewErrors.join('\n'):'')+
      '\n\nCURRENT FILES:\n'+filesToText(WS.files)}];
  const before=Object.values(WS.files).join('').length;
  try{
    const res=await pooled(models,async m=>{
      try{
        const acc=await streamComplete({model:m,maxTokens:16000,messages},x=>{prog[m]=String(x&&x.content||'').length;status();},STX.ctl.signal,'studio-upgrade');
        const files=parseFiles(acc.content);
        if(!Object.keys(files).length)throw new Error('the model returned nothing parseable');
        return{files,model:acc.freeModel||m,before,after:Object.values(files).join('').length,ts:nowISO()};
      }catch(e){prog[m]=-1;status();return{error:e,model:m};}
    });
    const ok=res.filter(r=>r.files),bad=res.filter(r=>r.error);
    if(!ok.length){const e=bad[0].error;
      throw new Error((STX.ctl.signal.aborted?'Stopped.':String(e&&e.message||e))+(e&&e.partial?' ('+e.partial.length.toLocaleString()+' characters arrived first)':''));}
    STX.cands=ok;STX.cand=ok[0];
    renderStxCandidate();
    const s=$('#stx-status');if(s)s.textContent=bad.length?ok.length+' of '+res.length+' models made a candidate; '+bad.map(r=>r.model.split('/').pop()+': '+String(r.error&&r.error.message||r.error).slice(0,90)).join(' · '):'';
  }catch(e){
    const st2=$('#stx-status');if(st2)st2.innerHTML=`<span style="color:var(--bad)">${esc(e.message)}</span>`;
  }
  STX.busy=false;STX.ctl=null;b.disabled=false;b.textContent='✦ Upgrade';
}
