/* ═══════════════════ PASS 54 — FIX THE HEALTH CHECK WITH ANY MODEL — NO BRIDGE NEEDED ═══════════════════
   Step 2 of "Fix failing cases" used to require a coding harness on a bridge. Now there are four ways, and the person
   picks: any model right here (cloud API, local, Ollama, free, on-device), a coding harness on this Mac, the cloud
   terminal, or a hand-off to copy into another agent.

   "Any model, here" works on a COPY of this app's own source, the same way Upgrade's core changes do (pass 42):
     • Guided (Agentless-style: localize → repair → validate): the model writes find/replace edits from the diagnosis and
       the code it is shown; up to N candidates; each is judged; the first that passes wins. Cheap, and steady with
       mid-size models.
     • Agent (mini-SWE-agent-style): the model works in turns — SEARCH, VIEW, PATCH, CHECK, DONE — on the copy until the
       checks pass or the budget runs out. Best with strong models. Only the latest observations are re-sent (keeping the
       last few tool results measured better and cheaper than full history in long-horizon tool use).
   Judging is the harness's, never the model's: the edits must match exactly once, stay out of the other tests, the gates,
   trust and the security policy; the copy and an untouched copy start side by side in a sandbox with no access to your
   data and run the self-test; nothing that passes untouched may fail; the failing cases must pass; and the sabotages
   that prove those cases can fail must still be caught (so a fix cannot weaken a test into passing).
   Where the fix goes is the person's choice: this browser (a saved build used instead of the official one, with one click
   back and automatic re-application when GlassBox updates), the GlassBox.html file on this computer, a GitHub repository
   (a pull request or a commit), the bridge's folder, or a download. */
const GFX54_DEF={route:'',method:'guided',model:'',candidates:2,rounds:8,cap:1,save:{alt:true,file:false,github:false,bridge:false,download:false},
  gh:{repo:'',branch:'',pr:true,token:''},bridgeDir:'',ack:{}};
let GFX54=Object.assign({},GFX54_DEF,store.get('gfx54',{}));
GFX54.save=Object.assign({},GFX54_DEF.save,GFX54.save||{});GFX54.gh=Object.assign({},GFX54_DEF.gh,GFX54.gh||{});GFX54.ack=GFX54.ack||{};
const saveGfx54=()=>store.set('gfx54',GFX54);
let GFX54_RUN=null,GFX54_BASE=null;
/* PURE. Why a model may be too small to fix this app (empty = no worry). */
function gfx54Weak(model,known){
  const m=String(model||''),out=[];if(!m)return['no model chosen'];
  if(/^(browser\/|gguf\/)/.test(m))out.push('it runs on this device');
  else if(upIsLocal42(m))out.push('it is a local model');
  if(typeof sm52Small==='function'&&sm52Small(m,known))out.push('it is a small model');
  if(/:free$|^auto\/free$|\/free\b/i.test(m))out.push('it is a free tier');
  const win=known&&(known.measured||known.limit||known.numCtx)||0;if(win&&win<32000)out.push('its window is '+Math.round(win/1000)+'k tokens');
  return out;
}
/* PURE. The source text of one gauntlet case, by id: from its add({id:'…' to the next case. */
function gfx54CaseBlock(src,id){
  const s=String(src||''),a=s.indexOf("add({id:'"+id+"'");if(a<0)return null;
  let start=s.lastIndexOf('\n',a)+1,end=s.indexOf('\n  add({id:',a+10);const fnEnd=s.indexOf('\n}\n',a);
  if(end<0||(fnEnd>0&&fnEnd<end))end=fnEnd;if(end<0)end=Math.min(s.length,a+6000);
  return{start,end,text:s.slice(start,end)};
}
/* PURE. Ranges a gauntlet fix may edit inside the protected test suite (the failing cases themselves), and ranges it may
   never edit beyond the usual ones (the sabotage list and the self-test runner). */
function gfx54Allowed(src,ids){
  const s=String(src||'');const allow=(ids||[]).map(id=>gfx54CaseBlock(s,id)).filter(Boolean).map(b=>[b.start,b.end,'case']);
  const protect=[];
  const sb=s.indexOf('\nconst GAUNTLET_SABOTAGE=[');if(sb>=0){const e=s.indexOf('\n];',sb);protect.push([sb,e<0?sb+200000:e+3,'the sabotage list']);}
  ['gauntletRun','gauntletRunCases','gauntletSandbox','gauntletBuild','sabotageOne','gfx54Verdict'].forEach(n=>{const i=s.indexOf('\nfunction '+n+'(');if(i>=0){const e=s.indexOf('\n}\n',i);protect.push([i,e<0?i+4000:e+3,n]);}});
  return{allow,protect};
}
/* PURE. The harness's verdict on a fix: the copy works (coreVerdict42), the failing cases pass, and the sabotages that
   prove them still bite. A case that already passes in the untouched copy cannot be proven here (it fails only because of
   something in this browser), so it is "unproven", to be checked after saving. */
function gfx54Verdict(base,got,targets,sabIds){
  const cv=coreVerdict42(base,got);
  if(!cv.ok)return{ok:false,state:'broken',why:cv.why};
  const bf=new Set(base.fails||[]),gf=new Set(got.fails||[]);
  const proven=(targets||[]).filter(id=>bf.has(id)),unproven=(targets||[]).filter(id=>!bf.has(id));
  const still=proven.filter(id=>gf.has(id));
  if(still.length)return{ok:false,state:'still-failing',why:'still failing in the copy: '+still.join(', ')};
  const sab=got.sab||[],missed=(sabIds||[]).filter(id=>!sab.some(x=>x.id===id&&x.caught));
  if(missed.length)return{ok:false,state:'weakened',why:'the test can no longer fail — sabotage not caught: '+missed.join(', ')};
  if(!proven.length)return{ok:false,state:'unproven',unproven,why:'the sandbox copy passes these cases with or without the edit ('+unproven.join(', ')+'), so only this browser can confirm the fix'};
  return{ok:true,state:'fixed',unproven,why:proven.length+' failing case'+(proven.length===1?'':'s')+' now pass'+(proven.length===1?'es':'')+'; '+cv.why};
}
/* PURE. An edit to a failing case that makes it unable to fail (an expectation that is always true) — refused before it runs. */
function gfx54Weakens(src,patches,allow){
  const s=String(src||'');
  for(const p of patches||[]){const i=p.find?s.indexOf(p.find):-1;if(i<0||!(allow||[]).some(a=>i>=a[0]&&i<a[1]))continue;
    if(/\b(expect|antiExpect)\s*:\s*(\(\s*\w*\s*\)|\w+)?\s*=>\s*(true|!0|1|!false)\s*(?:[,})\n]|$)/.test(p.replace||''))return'makes a test always pass ('+String(p.replace).match(/\b(expect|antiExpect)\s*:[^,\n]*/)[0].slice(0,60)+')';
    const cnt=t=>(String(t).match(/\b(expect|antiExpect)\s*:/g)||[]).length;if(cnt(p.replace)<cnt(p.find))return'removes an expectation from a test';}
  return '';
}
/* PURE. Rough cost before running. */
function gfx54Est(method,ctxChars,candidates,rounds,pin,pout){
  const tin=method==='agent'?rounds*(9000+ctxChars/8):candidates*(ctxChars/4+2500),tout=method==='agent'?rounds*1500:candidates*3000;
  return{tin:Math.round(tin),tout:Math.round(tout),usd:tin*(pin||0)+tout*(pout||0)};
}
/* PURE. One agent action from a reply: SEARCH / VIEW / PATCH / CHECK / DONE. */
function gfx54AgentParse(text){
  const t=String(text||'');const p=parsePatches(t);if(p.length)return{act:'patch',patches:p};
  let m=/^\s*SEARCH\s*[:：]\s*(.+)$/im.exec(t);if(m)return{act:'search',q:m[1].trim().replace(/^`|`$/g,'')};
  m=/^\s*VIEW\s*[:：]\s*(\d+)\s*[-–]\s*(\d+)/im.exec(t);if(m)return{act:'view',a:+m[1],b:+m[2]};
  if(/^\s*CHECK\b/im.test(t))return{act:'check'};if(/^\s*DONE\b/im.test(t))return{act:'done'};
  return{act:'none'};
}
/* Where this app's source comes from: the saved build when one is running, else the served file. */
async function gfx54Source(){
  if(window.__GB_ALT){const h=await IDB.get('alt54:html',null);if(typeof h==='string'&&h.length>5000)return{src:h,via:'your saved build'};}
  return selfSource();
}
function gfx54Targets(diag){const r=GAUNTLET_LAST;const ids=r&&r.results?r.results.filter(x=>!x.ok).map(x=>x.id):[];return ids.length?ids:(diag&&diag.cases||[]).map(c=>c.id);}
function gfx54SabIds(ids){
  let cases=[];try{cases=gauntletBuild().cases;}catch(_){}
  const uses=new Set();ids.forEach(id=>{const c=cases.find(k=>k.id===id);(c&&c.uses||[]).forEach(u=>uses.add(u));});
  return (window.__gb&&window.__gb.GAUNTLET_SABOTAGE||[]).filter(s=>uses.has(s.export)).map(s=>s.id).slice(0,4);
}
/* The code a model needs: each failing case, the exports it uses, and where the diagnosis pointed. */
function gfx54Windows(src,diag,ids,budget){
  const wins=[],max=budget||24000;let used=0;
  ids.forEach(id=>{const b=gfx54CaseBlock(src,id);if(b&&used+b.text.length<max){wins.push({at:b.start,terms:'case '+id,text:b.text});used+=b.text.length;}});
  let cases=[];try{cases=gauntletBuild().cases;}catch(_){}
  const terms=[];ids.forEach(id=>{const c=cases.find(k=>k.id===id);(c&&c.uses||[]).forEach(u=>terms.push(u));});
  (diag&&diag.cases||[]).forEach(c=>{if(c.fix&&c.fix.target&&c.fix.target!=='case')terms.push(c.fix.target);});
  coreFind42(src,[...new Set(terms)].slice(0,8),Math.max(4000,max-used)).forEach(w=>{if(!wins.some(x=>x.at===w.at)){wins.push(w);used+=w.text.length;}});
  (diag&&diag.cases||[]).forEach(c=>{const f=c.fix&&c.fix.find;if(!f||f.length<8)return;const i=src.indexOf(f);if(i<0||wins.some(w=>i>=w.at&&i<w.at+w.text.length))return;
    const a=Math.max(0,src.lastIndexOf('\n',Math.max(0,i-600))+1),b=Math.min(src.length,i+f.length+1200);if(used+(b-a)<max+6000){wins.push({at:a,terms:'where the diagnosis points',text:src.slice(a,b)});used+=b-a;}});
  return wins;
}
const GFX54_RULES='RULES\n1. Fix each failing case at its cause. A test-assumption fix keeps the test proving the same contract on every device — never weaken a test to make it pass (the harness checks this with sabotage).\n'+
  '2. A check that measures real data on this device and finds real excess usually means the APP lets it grow — fix the app.\n'+
  '3. FIND must be copied character for character and appear exactly once; include enough surrounding text to be unique.\n'+
  '4. Do not edit other tests, the sabotage list, anything named gate/trust/safe, or the security policy. No new web addresses. Never write the closing script tag.\n'+
  '5. Plain JavaScript and CSS, no build step, no dependencies. Keep the change as small as the fix allows.';
function gfx54DiagText(diag){return (diag&&diag.cases||[]).map(c=>'- '+c.id+' ['+c.verdict+', '+(c.confidence||'?')+']: '+c.cause+(c.evidence?'\n  evidence: '+c.evidence:'')+(c.fix?'\n  proposed: FIND '+JSON.stringify(String(c.fix.find).slice(0,300))+' → REPLACE '+JSON.stringify(String(c.fix.replace).slice(0,300)):'')).join('\n');}
/* Judge a set of edits: gate, then the two sandbox copies. The untouched copy is evaluated once per source. */
async function gfx54Judge(src,patches,ids,shown,say,maxEdits){
  const al=gfx54Allowed(src,ids);
  const gate=coreGate42(src,patches,{shown,allow:al.allow,protect:al.protect,maxEdits:maxEdits||6});
  const weak=gfx54Weakens(src,patches,al.allow);
  if(weak){gate.checks.push({id:'weaken',ok:false,label:weak,block:true});gate.ok=false;gate.out='';}
  if(!gate.ok)return{gate,verdict:{ok:false,state:'refused',why:(gate.checks.find(c=>!c.ok)||{}).label||'refused'}};
  const sab=gfx54SabIds(ids),key=src.length+':'+src.slice(-2000).length;
  if(!GFX54_BASE||GFX54_BASE.key!==key){say&&say('Starting an untouched copy of the app in a sandbox to compare against…');GFX54_BASE={key,r:await coreEval42(src,90000,{sab})};}
  say&&say('Starting the fixed copy in a sandbox and running the self-test…');
  const got=await coreEval42(gate.out,90000,{sab});
  return{gate,eval:got,base:GFX54_BASE.r,verdict:gfx54Verdict(GFX54_BASE.r,got,ids,sab),out:gate.out};
}
function gfx54Ask(model,messages,run,label,maxTokens,temperature){
  const est=messages.reduce((n,m)=>n+String(m.content).length,0)/4*priceIn(model)+(maxTokens||4000)*priceOut(model);
  if(run.spent+est>run.cap)throw new Error('stopped before the next call: it could pass your limit of '+money(run.cap)+' (spent '+money(run.spent)+')');
  return streamComplete({model,messages,maxTokens:maxTokens||4000,temperature:temperature==null?0.2:temperature,_view:currentView()},null,run.ctl.signal,label).then(a=>{run.spent+=a.cost||0;run.calls++;return a;});
}
/* Guided: localize (the diagnosis and the windows) → repair (candidates) → validate (the judge). */
async function gfx54Guided(src,diag,ids,model,run,say){
  const small=gfx54Weak(model).length>0,wins=gfx54Windows(src,diag,ids,small?10000:24000),shown=wins.map(w=>w.text).join('\n');
  const temps=[0.2,0.6,0.9];let feedback='',best=null;
  const tries=Math.max(1,Math.min(3,+GFX54.candidates||1))+1;               // N candidates, then one repair that is told why the last was refused
  for(let i=0;i<tries;i++){
    if(run.ctl.signal.aborted)throw new Error('stopped');
    say('Asking '+short40(model)+' for candidate '+(i+1)+'…');
    const a=await gfx54Ask(model,[{role:'system',content:'You fix GlassBox Jet, a large single-file web app, by emitting EXACT find/replace edits that are applied to a copy and judged by the app\'s own self-test.\n\n'+GFX54_RULES+
      '\n\nOUTPUT — one to six blocks, nothing else:\n===PATCH short description===\nFIND:\n<exact existing text>\nREPLACE:\n<new text>\n===END==='},
      {role:'user',content:'FAILING CASES: '+ids.join(', ')+'\n\nDIAGNOSIS\n'+gfx54DiagText(diag)+(feedback?'\n\nYOUR LAST ATTEMPT WAS REFUSED: '+feedback+'\nTry a different, correct fix.':'')+
        '\n\nCODE YOU MAY EDIT\n'+wins.map(w=>'━━━ '+w.terms+' ━━━\n'+w.text).join('\n\n')}],run,'gauntlet fix: candidate '+(i+1),6000,temps[Math.min(i,2)]);
    const patches=parsePatches(String(a.content||''));
    if(!patches.length){feedback='the reply had no edits in the PATCH format';say('Candidate '+(i+1)+': no edits in the reply.');continue;}
    const j=await gfx54Judge(src,patches,ids,shown,say);j.patches=patches;j.model=model;
    say('Candidate '+(i+1)+': '+(j.verdict.ok?'✓ ':'✗ ')+j.verdict.why);
    if(j.verdict.ok)return j;
    if(!best||(j.verdict.state==='unproven'&&best.verdict.state!=='unproven'))best=j;
    feedback=j.verdict.why;
  }
  return best||{verdict:{ok:false,state:'none',why:'no candidate produced edits the checks would accept'},patches:[]};
}
/* Agent: one action per turn on a working copy; the harness answers each one and judges at the end. */
async function gfx54Agent(src,diag,ids,model,run,say){
  let cur=src,applied=[];const lines=()=>cur.split('\n');const obs=[];let checks=0;
  const sys='You fix GlassBox Jet (one large HTML file) by working on a copy. Reply with exactly ONE action per turn:\n'+
    'SEARCH: <text>          — lines that contain the text (up to 12, with line numbers)\nVIEW: <from>-<to>       — those lines (at most 160)\n'+
    '===PATCH note===\nFIND:\n<exact text>\nREPLACE:\n<new text>\n===END===   — one or more edits, applied to your copy\n'+
    'CHECK                   — the copy starts in a sandbox and runs its self-test (at most 3 times)\nDONE                    — you are finished; the harness judges\n\n'+GFX54_RULES;
  const first='FAILING CASES: '+ids.join(', ')+'\n\nDIAGNOSIS\n'+gfx54DiagText(diag)+'\n\nThe failing cases are at:\n'+ids.map(id=>{const b=gfx54CaseBlock(cur,id);return '- '+id+': line '+(b?cur.slice(0,b.start).split('\n').length:'?');}).join('\n');
  for(let r=0;r<Math.max(2,Math.min(30,+GFX54.rounds||8));r++){
    if(run.ctl.signal.aborted)throw new Error('stopped');
    const msgs=[{role:'system',content:sys},{role:'user',content:first}].concat(obs.slice(-10));
    const a=await gfx54Ask(model,msgs,run,'gauntlet fix: agent turn '+(r+1),3000,0.2);
    const reply=String(a.content||''),act=gfx54AgentParse(reply);let out='';
    if(act.act==='search'){const L=lines(),q=act.q.toLowerCase(),hits=[];for(let i=0;i<L.length&&hits.length<12;i++)if(L[i].toLowerCase().includes(q))hits.push((i+1)+': '+L[i].slice(0,220));out=hits.length?hits.join('\n'):'no line contains that';}
    else if(act.act==='view'){const L=lines(),a0=Math.max(1,act.a),b0=Math.min(L.length,Math.max(a0,Math.min(act.b,a0+159)));out=L.slice(a0-1,b0).map((l,i)=>(a0+i)+': '+l).join('\n');}
    else if(act.act==='patch'){const res=applyPatches(cur,act.patches);if(res.applied.length){cur=res.out;applied=applied.concat(res.applied);}
      out=res.applied.length+' edit(s) applied'+(res.failed.length?', '+res.failed.length+' refused: '+res.failed.map(f=>f.why).join('; '):'')+'. Total edits so far: '+applied.length+'.';}
    else if(act.act==='check'){if(checks>=3)out='no checks left — reply DONE';else{checks++;say('The agent asked for a check…');const j=await gfx54Judge(src,applied,ids,null,say,12);out=j.verdict.ok?'CHECK: the copy passes — reply DONE':'CHECK: '+j.verdict.why;}}
    else if(act.act==='done'){break;}
    else out='Reply with one action: SEARCH, VIEW, PATCH, CHECK or DONE.';
    say('Turn '+(r+1)+': '+act.act+(act.act==='search'?' “'+act.q.slice(0,40)+'”':act.act==='view'?' '+act.a+'–'+act.b:act.act==='patch'?' ('+act.patches.length+')':''));
    obs.push({role:'assistant',content:reply.slice(0,6000)},{role:'user',content:String(out).slice(0,12000)});
  }
  if(!applied.length)return{verdict:{ok:false,state:'none',why:'the agent made no edits'},patches:[]};
  const j=await gfx54Judge(src,applied,ids,null,say,12);j.patches=applied;j.model=model;return j;
}
async function gfx54Fix(diag,say){
  const ids=gfx54Targets(diag);if(!ids.length)throw new Error('nothing to fix — run the health check first');
  const model=GFX54.model||GTFIX.model||primaryModel();
  const run=GFX54_RUN={ctl:new AbortController(),spent:0,calls:0,cap:Math.max(0.01,+GFX54.cap||1),t0:Date.now()};
  try{
    say('Reading '+(window.__GB_ALT?'your saved build':'this app\'s own source')+'…');
    const self=await gfx54Source();const errs=selfValidate(self.src);if(errs.length)throw new Error('the source could not be read whole ('+errs[0]+') — open GlassBox from its usual address and try again');
    const j=GFX54.method==='agent'?await gfx54Agent(self.src,diag,ids,model,run,say):await gfx54Guided(self.src,diag,ids,model,run,say);
    j.cost=run.spent;j.calls=run.calls;j.ids=ids;j.via=self.via;j.ms=Date.now()-run.t0;
    try{ledgerRecord({request:'fix '+ids.length+' gauntlet failure(s) in the browser',model,surface:'gauntlet fix',cluster:'debug',checks:{passed:j.verdict.ok?1:0,failed:j.verdict.ok?0:1},cost:run.spent});}catch(_){}
    return j;
  }finally{GFX54_RUN=null;}
}
/* ── Saving the fix ── */
function gfx54B64(s){const u=new TextEncoder().encode(s);let out='';for(let i=0;i<u.length;i+=0x8000)out+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(out);}
async function gfx54SaveAlt(html,j){
  if(await IDB.probe()!=='idb')throw new Error('this browser cannot keep a saved build (no IndexedDB)');
  const prev=gfx54AltMeta(),base=window.__GB_ALT&&prev?prev.base:APP_BUILD;
  if(await IDB.set('alt54:html',html)===false)throw new Error('the browser refused to store the build (storage full?)');
  const patches=((prev&&prev.on&&window.__GB_ALT?(await IDB.get('alt54:patches',[]))||[]:[])).concat(j.patches||[]);
  await IDB.set('alt54:patches',patches);
  gfx54AltSetMeta({on:true,base,ts:Date.now(),model:j.model||'',cases:j.ids||[],verify:true,fails:0,size:html.length,edits:patches.length});
  return'saved in this browser — reload to use it';
}
function gfx54AltMeta(){try{return JSON.parse(localStorage.getItem('gb.alt54')||'null');}catch(_){return null;}}
function gfx54AltSetMeta(m){try{localStorage.setItem('gb.alt54',JSON.stringify(m));}catch(e){console.warn('[gfx54] could not save the build record',e);}}
async function gfx54SaveFile(html){
  if(typeof window.showOpenFilePicker!=='function')throw new Error('this browser cannot write files directly — use Download');
  let h=await IDB.get('fsh54',null);
  if(!h){[h]=await window.showOpenFilePicker({types:[{description:'GlassBox',accept:{'text/html':['.html']}}],excludeAcceptAllOption:false});await IDB.set('fsh54',h);}
  if((await h.queryPermission({mode:'readwrite'}))!=='granted'&&(await h.requestPermission({mode:'readwrite'}))!=='granted')throw new Error('permission to write '+h.name+' was not given');
  const w=await h.createWritable();await w.write(html);await w.close();return'written to '+h.name;
}
async function gfx54SaveGitHub(html,j){
  const g=GFX54.gh,tok=g.token||(typeof CLOUD!=='undefined'&&CLOUD.ghToken)||'';const repo=(g.repo||(typeof CLOUD!=='undefined'&&CLOUD.repo)||'').trim();
  if(!/^[\w.-]+\/[\w.-]+$/.test(repo))throw new Error('set the repository as owner/name');if(!tok)throw new Error('add a GitHub token with contents (and pull request) write access');
  const H={Authorization:'Bearer '+tok,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'};
  const api=async(p,o)=>{const r=await fetch('https://api.github.com/repos/'+repo+p,Object.assign({headers:H,signal:deadline(120000)},o||{}));const t=await r.text();let x={};try{x=JSON.parse(t);}catch(_){}if(!r.ok)throw new Error('GitHub '+r.status+': '+(x.message||t.slice(0,120)));return x;};
  const base=g.branch||(await api('')).default_branch;const ref=await api('/git/ref/heads/'+encodeURIComponent(base));const parent=ref.object.sha;const pc=await api('/git/commits/'+parent);
  const blob=await api('/git/blobs',{method:'POST',body:JSON.stringify({content:gfx54B64(html),encoding:'base64'})});
  const tree=await api('/git/trees',{method:'POST',body:JSON.stringify({base_tree:pc.tree.sha,tree:['GlassBox.html','index.html'].map(path=>({path,mode:'100644',type:'blob',sha:blob.sha}))})});
  const msg='Fix health check: '+(j.ids||[]).join(', ');
  const c=await api('/git/commits',{method:'POST',body:JSON.stringify({message:msg+'\n\nMade in GlassBox Jet with '+(j.model||'a model')+' and judged by its own self-test.',tree:tree.sha,parents:[parent]})});
  if(g.pr!==false){const nb='glassbox-fix-'+Date.now().toString(36);await api('/git/refs',{method:'POST',body:JSON.stringify({ref:'refs/heads/'+nb,sha:c.sha})});
    const pr=await api('/pulls',{method:'POST',body:JSON.stringify({title:msg,head:nb,base,body:'The failing cases, the edits and the self-test result are in the commit. Review, then merge to deploy.'})});return'pull request opened: '+pr.html_url;}
  await api('/git/refs/heads/'+encodeURIComponent(base),{method:'PATCH',body:JSON.stringify({sha:c.sha})});return'committed to '+repo+'@'+base+' ('+c.sha.slice(0,7)+')';
}
async function gfx54SaveBridge(html){
  if(!BRIDGE_INFO)throw new Error('no bridge connected');
  const dir=GFX54.bridgeDir||GTFIX.repo||(BRIDGE_KIND==='cloud'?'/workspaces/glassbox':'~/Desktop/All Finished Apps/gb-repo');
  const w=await bridgePost('/handoff/write',{dir,files:{'GlassBox.html':html,'index.html':html}});
  if(!w||!w.ok)throw new Error((w&&w.error)||'the bridge could not write the files');return'written to '+(w.dir||dir);
}
async function gfx54Save(j){
  const out=[],html=j.out;if(!html)throw new Error('nothing to save');
  const tasks=[['alt',gfx54SaveAlt],['file',gfx54SaveFile],['github',gfx54SaveGitHub],['bridge',gfx54SaveBridge],['download',async h=>{downloadBlob('GlassBox.html',new Blob([h],{type:'text/html'}));return'downloaded GlassBox.html';}]];
  for(const [k,f] of tasks){if(!GFX54.save[k])continue;try{out.push({k,ok:true,msg:await f(html,j)});}catch(e){out.push({k,ok:false,msg:String(e&&e.message||e)});}}
  if(!out.length)out.push({k:'none',ok:false,msg:'choose at least one place to save it'});
  return out;
}
/* ── The saved build at run time ── */
async function gfx54AltBoot(){
  const m=gfx54AltMeta();
  if(window.__GB_ALT){
    try{localStorage.removeItem('gb.alt54boot');}catch(_){}
    if(m&&m.fails){m.fails=0;gfx54AltSetMeta(m);}
    gfx54AltBar();
    if(m&&m.verify)setTimeout(()=>gfx54AltVerify(),4000);
    setTimeout(()=>gfx54AltOfficialCheck(),9000);
  }else if(m&&!m.on&&m.off&&!m.told){m.told=true;gfx54AltSetMeta(m);setTimeout(()=>toast('Your saved build did not start ('+m.off+'), so GlassBox is on the official build. Fix it again from the health check.',7000),2500);}
}
function gfx54AltBar(extra){
  let bar=$('#alt54-bar');if(!bar){bar=document.createElement('div');bar.id='alt54-bar';bar.setAttribute('role','status');
    bar.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 86px);z-index:60;max-width:min(560px,calc(100vw - 24px));background:var(--panel2);border:1px solid var(--edge2);border-radius:12px;padding:8px 10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px;box-shadow:0 8px 28px rgba(0,0,0,.35)';
    document.body.appendChild(bar);}
  const m=gfx54AltMeta()||{};
  bar.innerHTML=`<span>🛠 You are using your fixed build${m.ts?' from '+esc(new Date(m.ts).toLocaleDateString()):''}.${extra?' '+extra:''}</span>
    <button class="btn small ghost" type="button" id="alt54-off">Use the official build</button><button class="btn small ghost" type="button" id="alt54-hide" aria-label="Hide">✕</button>`;
  $('#alt54-off').onclick=()=>{if(!confirm('Switch back to the official GlassBox? Your fixed build stays saved; turn it on again from the health check.'))return;const mm=gfx54AltMeta()||{};mm.on=false;mm.off='';gfx54AltSetMeta(mm);location.replace(location.pathname+location.hash);};
  $('#alt54-hide').onclick=()=>bar.remove();
}
async function gfx54AltVerify(){
  const m=gfx54AltMeta();if(!m||!m.verify)return;
  try{const r=gauntletRun();const still=(m.cases||[]).filter(id=>r.results.some(x=>x.id===id&&!x.ok));
    m.verify=false;m.verified={ok:!still.length,still,at:Date.now(),passed:r.passed,total:r.total};gfx54AltSetMeta(m);
    gfx54AltBar(still.length?'✗ Still failing here: '+esc(still.join(', ')):'✓ The fix works here: '+r.passed+'/'+r.total+' checks pass.');}
  catch(e){console.warn('[gfx54] verify',e);}
}
/* When GlassBox itself updates, the saved build is on an older version. Offer to carry the fix over (re-apply its edits to
   the new official file and judge them again), switch to the official build, or keep going. */
async function gfx54AltOfficialCheck(){
  const m=gfx54AltMeta();if(!m||!m.on||!window.__GB_ALT)return;
  let served='';try{const r=await fetch('./index.html?official='+Date.now(),{cache:'no-store',signal:deadline(DL_API)});const t=await r.text();const x=/const APP_BUILD='([0-9a-f]{8,})'/.exec(t);served=x?x[1]:'';}catch(_){}
  if(!served||served===m.base)return;
  gfx54AltBar('GlassBox has an official update. <button class="btn small" type="button" id="alt54-carry">Carry my fix over</button>');
  const b=$('#alt54-carry');if(b)b.onclick=()=>gfx54AltCarry(b);
}
async function gfx54AltCarry(btn){
  btn.disabled=true;btn.textContent='Checking…';
  try{
    const r=await fetch('./index.html?official='+Date.now(),{cache:'no-store',signal:deadline(DL_API)});const src=await r.text();
    const patches=await IDB.get('alt54:patches',[])||[],m=gfx54AltMeta()||{};const ids=m.cases||[];
    const res=applyPatches(src,patches);
    if(!res.applied.length||res.failed.length){
      const ev=await coreEval42(src,90000,{});const fixedUpstream=ids.length&&!ids.some(id=>(ev.fails||[]).includes(id));
      if(fixedUpstream){m.on=false;m.off='';gfx54AltSetMeta(m);toast('The official update already includes a fix — switching to it',4000);setTimeout(()=>location.replace(location.pathname),1200);return;}
      btn.textContent='Your edits no longer fit the new version — fix it again from the health check';return;}
    const j=await gfx54Judge(src,patches,ids,null,null);
    if(!j.verdict.ok&&j.verdict.state!=='unproven'){btn.textContent='The carried-over fix did not pass: '+j.verdict.why.slice(0,80);return;}
    await IDB.set('alt54:html',j.out);m.base=(/const APP_BUILD='([0-9a-f]{8,})'/.exec(src)||[])[1]||m.base;m.ts=Date.now();m.verify=true;gfx54AltSetMeta(m);
    toast('Your fix is now on the latest GlassBox — reloading',3000);setTimeout(()=>location.reload(),1200);
  }catch(e){btn.disabled=false;btn.textContent='Could not carry it over: '+String(e.message||e).slice(0,80);}
}
/* ── The bridge, from inside the dialog ── */
function gfx54BridgeCmds(){
  const o=/^https?:/.test(location.origin)&&!/^(http:\/\/(127\.0\.0\.1|localhost))/.test(location.origin)?location.origin:'https://glassbox-jet.vercel.app';
  return[{os:'macOS / Linux',cmd:'curl -fsSL '+o+'/glassbox-bridge.mjs -o ~/glassbox-bridge.mjs && node ~/glassbox-bridge.mjs'},
    {os:'Windows (PowerShell)',cmd:'iwr '+o+'/glassbox-bridge.mjs -OutFile $HOME\\glassbox-bridge.mjs; node $HOME\\glassbox-bridge.mjs'},
    {os:'From a checkout of the repo',cmd:'node glassbox-bridge.mjs'}];
}
function gfx54BridgeHtml(){
  const safari=/Safari/.test(navigator.userAgent)&&!/Chrome|Chromium|Edg\//.test(navigator.userAgent)&&location.protocol==='https:';
  return`<div class="help" id="gfx54-bstat">${BRIDGE_INFO?'✓ Connected to '+(BRIDGE_KIND==='cloud'?'the cloud terminal':'this Mac’s bridge')+'.':'Not connected.'}</div>
    <p class="help" style="margin:6px 0">Start the bridge in a terminal (it needs <a href="https://nodejs.org" target="_blank" rel="noopener noreferrer">Node.js</a> 18 or later), then press Connect within 10 minutes:</p>
    ${gfx54BridgeCmds().map(c=>`<div class="mini muted">${esc(c.os)}</div><div class="row" style="gap:6px;align-items:center;margin-bottom:4px"><code class="mono cmdbox" style="flex:1 1 200px;overflow-x:auto;white-space:nowrap">${esc(c.cmd)}</code><button class="btn ghost small" type="button" data-gfx54-copy="${esc(c.cmd)}">Copy</button></div>`).join('')}
    ${safari?'<p class="help">Safari cannot reach a bridge on this Mac from the hosted site. Use Chrome or Edge here, the cloud terminal, or fix with a model right here.</p>':''}
    <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><button class="btn small" type="button" id="gfx54-connect">Connect the bridge</button><button class="btn small ghost" type="button" id="gfx54-cloud">Set up the cloud terminal…</button></div>`;
}
/* ── The dialog ── */
function gfx54RouteDefault(){return GFX54.route||(BRIDGE_INFO?'bridge':'here');}
function gfx54Open(){
  const r=GAUNTLET_LAST;if(!r||r.green)return toast('Nothing failed — run the health check first',3000);
  const fails=r.results.filter(x=>!x.ok),route=gfx54RouteDefault(),m=gfx54AltMeta();
  const harnessOpts=(typeof hhAll==='function'?hhAll():[]).filter(h=>h.run).map(h=>`<option value="${esc(h.id)}"${h.id===GTFIX.harness?' selected':''}>${esc(h.label)}</option>`).join('');
  const routes=[['here','Any model, here'],['bridge','Coding harness on this Mac'],['cloud','Cloud terminal'],['copy','Copy for another agent']];
  openModal(`<h3 style="margin-top:0">🛠 Fix ${fails.length} failing case${fails.length>1?'s':''}</h3>
    <p class="help">Step 1 asks a model to diagnose each case from its own code and this device's facts — nothing changes. Step 2 fixes it the way you choose. Whatever does the fixing, GlassBox runs its own checks to say whether it worked.</p>
    <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><div style="flex:1 1 220px"><div class="mp" id="gtf-model"></div></div><button class="btn" id="gtf-diag" type="button">1 · Diagnose</button></div>
    <div id="gtf-out" style="margin-top:10px">${GTFIX.last&&GTFIX.last.cases&&GTFIX.last.cases.length?gtfixHtml(GTFIX.last):''}</div>
    <h4 style="margin:14px 0 6px">2 · Fix it</h4>
    <div class="row" role="tablist" style="gap:6px;flex-wrap:wrap">${routes.map(([k,l])=>`<button type="button" role="tab" class="btn small${k===route?'':' ghost'}" aria-selected="${k===route}" data-gfx54-route="${k}">${esc(l)}</button>`).join('')}</div>
    <div id="gfx54-here" ${route==='here'?'':'hidden'} style="margin-top:8px">
      <p class="help">Any model you have — a cloud API, Ollama or another local server, a free model, or one on this device — fixes a copy of GlassBox right in this tab. Nothing is installed and no bridge is needed.</p>
      <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><span class="mini muted">Fix with</span><div style="flex:1 1 220px"><div class="mp" id="gfx54-model"></div></div></div>
      <div id="gfx54-warn"></div>
      <div class="row" style="gap:10px;flex-wrap:wrap;margin-top:6px;align-items:center">
        <label class="row mini" style="gap:6px;align-items:flex-start;flex-wrap:nowrap"><input type="radio" name="gfx54-m" value="guided" ${GFX54.method!=='agent'?'checked':''}><span style="flex:1 1 0;min-width:0">Guided — edits from the diagnosis, a few candidates (cheapest; good for most models)</span></label>
        <label class="row mini" style="gap:6px;align-items:flex-start;flex-wrap:nowrap"><input type="radio" name="gfx54-m" value="agent" ${GFX54.method==='agent'?'checked':''}><span style="flex:1 1 0;min-width:0">Agent — the model searches, reads, edits and runs the checks itself (best with strong models)</span></label></div>
      <div class="row" style="gap:10px;flex-wrap:wrap;margin-top:6px;align-items:center">
        <label class="mini">Candidates <input id="gfx54-cand" type="number" min="1" max="3" value="${GFX54.candidates}" style="width:56px"></label>
        <label class="mini">Agent turns <input id="gfx54-rounds" type="number" min="2" max="30" value="${GFX54.rounds}" style="width:60px"></label>
        <label class="mini">Spend at most $<input id="gfx54-cap" type="number" min="0.01" step="0.05" value="${GFX54.cap}" style="width:76px"></label><span class="mini muted" id="gfx54-est"></span></div>
      <div style="margin-top:8px"><div class="mini muted">Save the fix to</div>
        <label class="row mini" style="gap:6px;align-items:flex-start;flex-wrap:nowrap"><input type="checkbox" data-gfx54-save="alt" ${GFX54.save.alt?'checked':''}><span style="flex:1 1 0;min-width:0">This browser — use the fixed build here instead of the official one (one click back; carried over when GlassBox updates)</span></label>
        <label class="row mini" style="gap:6px;align-items:flex-start;flex-wrap:nowrap" ${typeof window.showOpenFilePicker==='function'?'':'hidden'}><input type="checkbox" data-gfx54-save="file" ${GFX54.save.file?'checked':''}><span style="flex:1 1 0;min-width:0">The GlassBox.html file on this computer (you pick it once)</span></label>
        <label class="row mini" style="gap:6px;align-items:flex-start;flex-wrap:nowrap"><input type="checkbox" data-gfx54-save="github" ${GFX54.save.github?'checked':''}><span style="flex:1 1 0;min-width:0">A GitHub repository (a pull request, or a commit) — Vercel and other hosts redeploy from it</span></label>
        <div id="gfx54-gh" ${GFX54.save.github?'':'hidden'} class="row" style="gap:6px;flex-wrap:wrap;margin:4px 0 4px 22px"><input id="gfx54-ghrepo" placeholder="owner/repo" value="${esc(GFX54.gh.repo||(typeof CLOUD!=='undefined'?CLOUD.repo:''))}" style="flex:1 1 140px" aria-label="GitHub repository"><input id="gfx54-ghbranch" placeholder="branch (default)" value="${esc(GFX54.gh.branch)}" style="flex:0 1 120px" aria-label="Branch"><input id="gfx54-ghtok" type="password" placeholder="token (contents + pull requests)" value="${esc(GFX54.gh.token)}" style="flex:1 1 160px" aria-label="GitHub token"><label class="row mini" style="gap:4px"><input type="checkbox" id="gfx54-ghpr" ${GFX54.gh.pr!==false?'checked':''}> as a pull request</label></div>
        <label class="row mini" style="gap:6px;align-items:flex-start;flex-wrap:nowrap"><input type="checkbox" data-gfx54-save="bridge" ${GFX54.save.bridge?'checked':''}><span style="flex:1 1 0;min-width:0">The bridge's folder (this Mac or the cloud terminal)</span></label>
        <label class="row mini" style="gap:6px;align-items:flex-start;flex-wrap:nowrap"><input type="checkbox" data-gfx54-save="download" ${GFX54.save.download?'checked':''}><span style="flex:1 1 0;min-width:0">Download GlassBox.html</span></label></div>
      <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><button class="btn" type="button" id="gfx54-go">Fix it here</button><button class="btn ghost" type="button" id="gfx54-stop" hidden>Stop</button></div>
      <ol class="mini" id="gfx54-log" style="margin:8px 0 0 18px;max-height:30vh;overflow:auto"></ol><div id="gfx54-res"></div></div>
    <div id="gfx54-bridge" ${route==='bridge'||route==='cloud'?'':'hidden'} style="margin-top:8px">
      <div id="gfx54-bpanel">${gfx54BridgeHtml()}</div>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><select id="gtf-h" aria-label="Coding harness">${harnessOpts}</select>
        <input id="gtf-repo" class="mono" style="flex:1 1 220px" value="${esc(GTFIX.repo)}" placeholder="${esc(BRIDGE_KIND==='cloud'?'/workspaces/glassbox':'~/Desktop/All Finished Apps/gb-repo')}" aria-label="Repository folder on the bridge machine">
        <button class="btn" id="gtf-run" type="button" ${BRIDGE_INFO?'':'disabled'}>Fix it there</button></div>
      <div id="gtf-run-out" class="help"></div></div>
    <div id="gfx54-copy" ${route==='copy'?'':'hidden'} style="margin-top:8px"><p class="help">A hand-off any coding agent can follow — Claude Code, Codex, Hermes, DeepSeek Harness, Cursor… Save it next to GlassBox.html and tell the agent: <span class="mono">Read HANDOFF.md and do exactly what it says.</span></p>
      <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn small" type="button" id="gfx54-copyh">Copy the hand-off</button><button class="btn small ghost" type="button" id="gfx54-dlh">Download HANDOFF.md</button></div></div>
    ${m&&m.on?`<p class="help" style="margin-top:10px">You have a saved fixed build${window.__GB_ALT?' (running now)':''}. <button class="btn small ghost" type="button" id="gfx54-altoff">Use the official build</button></p>`:''}`);
  try{makePicker('#gtf-model',{value:GTFIX.model||primaryModel(),role:'any',onchange:id=>{GTFIX.model=id;saveGtfix();}});}catch(_){}
  const warn=()=>{const mdl=GFX54.model||GTFIX.model||primaryModel(),w=gfx54Weak(mdl),el=$('#gfx54-warn');if(!el)return;
    el.innerHTML=w.length?`<div class="help" style="border:1px solid var(--warn);border-radius:10px;padding:8px;margin-top:6px">⚠ <b>${esc(short40(mdl))}</b> may not be strong enough to fix GlassBox: ${esc(w.join(', '))}. Fixing it means reading long code and writing exact edits. The checks will refuse a bad fix, so trying costs only time${/local|device/.test(w.join(' '))?'':' and a little money'}.
      <label class="row" style="gap:6px;margin-top:4px"><input type="checkbox" id="gfx54-ack" ${GFX54.ack[mdl]?'checked':''}> Try it anyway with this model</label></div>`:'';
    const a=$('#gfx54-ack');if(a)a.onchange=()=>{GFX54.ack[mdl]=a.checked;saveGfx54();};
    const est=gfx54Est(GFX54.method,24000,GFX54.candidates,GFX54.rounds,priceIn(mdl),priceOut(mdl)),ee=$('#gfx54-est');if(ee)ee.textContent='≈ '+(est.usd?money(est.usd):'free')+' at most for this setup';};
  try{makePicker('#gfx54-model',{value:GFX54.model||GTFIX.model||primaryModel(),role:'any',onchange:id=>{GFX54.model=id;saveGfx54();warn();}});}catch(_){}
  warn();
  document.querySelectorAll('[data-gfx54-route]').forEach(b=>b.onclick=()=>{GFX54.route=b.dataset.gfx54Route;saveGfx54();
    document.querySelectorAll('[data-gfx54-route]').forEach(x=>{const on=x===b;x.className='btn small'+(on?'':' ghost');x.setAttribute('aria-selected',on);});
    $('#gfx54-here').hidden=GFX54.route!=='here';$('#gfx54-bridge').hidden=!(GFX54.route==='bridge'||GFX54.route==='cloud');$('#gfx54-copy').hidden=GFX54.route!=='copy';});
  document.querySelectorAll('input[name="gfx54-m"]').forEach(x=>x.onchange=()=>{GFX54.method=x.value;saveGfx54();warn();});
  $('#gfx54-cand').onchange=e=>{GFX54.candidates=Math.max(1,Math.min(3,+e.target.value||1));saveGfx54();warn();};
  $('#gfx54-rounds').onchange=e=>{GFX54.rounds=Math.max(2,Math.min(30,+e.target.value||8));saveGfx54();warn();};
  $('#gfx54-cap').onchange=e=>{GFX54.cap=Math.max(0.01,+e.target.value||1);saveGfx54();};
  document.querySelectorAll('[data-gfx54-save]').forEach(x=>x.onchange=()=>{GFX54.save[x.dataset.gfx54Save]=x.checked;saveGfx54();if(x.dataset.gfx54Save==='github')$('#gfx54-gh').hidden=!x.checked;});
  [['#gfx54-ghrepo','repo'],['#gfx54-ghbranch','branch'],['#gfx54-ghtok','token']].forEach(([s,k])=>{const el=$(s);if(el)el.onchange=()=>{GFX54.gh[k]=el.value.trim();saveGfx54();};});
  const pr=$('#gfx54-ghpr');if(pr)pr.onchange=()=>{GFX54.gh.pr=pr.checked;saveGfx54();};
  $('#gtf-diag').onclick=async()=>{const b=$('#gtf-diag');b.disabled=true;$('#gtf-out').innerHTML='<p class="help">Diagnosing '+fails.length+' case(s)…</p>';
    try{const d=await gtfixDiagnose(r);$('#gtf-out').innerHTML=d.ok?gtfixHtml(d):'<p class="help">✗ '+esc(d.error)+'</p>';}catch(e){$('#gtf-out').innerHTML='<p class="help">✗ '+esc(e.message||e)+'</p>';}finally{b.disabled=false;}};
  const log=$('#gfx54-log'),say=t=>{const li=document.createElement('li');li.textContent=t;log.appendChild(li);log.scrollTop=log.scrollHeight;};
  $('#gfx54-go').onclick=async()=>{
    const mdl=GFX54.model||GTFIX.model||primaryModel();
    if(gfx54Weak(mdl).length&&!GFX54.ack[mdl])return toast('Tick “Try it anyway”, or choose a larger model',3200);
    if(!GTFIX.last||!GTFIX.last.cases||!GTFIX.last.cases.length)toast('Fixing without a diagnosis — the model sees only the failing cases',3000);
    const go=$('#gfx54-go'),st=$('#gfx54-stop');go.disabled=true;st.hidden=false;log.innerHTML='';$('#gfx54-res').innerHTML='';
    st.onclick=()=>{if(GFX54_RUN)GFX54_RUN.ctl.abort();};
    try{const j=await gfx54Fix(GTFIX.last||{cases:[]},say);gfx54Result(j);}
    catch(e){say('✗ '+String(e&&e.message||e));}finally{go.disabled=false;st.hidden=true;}};
  const wireBridge=()=>{
    const c=$('#gfx54-connect');if(c)c.onclick=async()=>{c.disabled=true;c.textContent='Looking for the bridge…';try{await probeBridge(false);}catch(_){}
      $('#gfx54-bpanel').innerHTML=gfx54BridgeHtml();const run=$('#gtf-run');if(run)run.disabled=!BRIDGE_INFO;wireBridge();toast(BRIDGE_INFO?'Bridge connected':'No bridge answered — is it running? Connect within 10 minutes of starting it.',3600);};
    const cl=$('#gfx54-cloud');if(cl)cl.onclick=()=>{closeModal();go('terminal');toast('Set up the cloud terminal here, then reopen “Fix failing cases” — your diagnosis is kept',5000);};
    document.querySelectorAll('[data-gfx54-copy]').forEach(b=>b.onclick=()=>{try{navigator.clipboard.writeText(b.dataset.gfx54Copy);toast('Command copied');}catch(_){toast('Select the command and copy it');}});};
  wireBridge();
  $('#gtf-h').onchange=e=>{GTFIX.harness=e.target.value;saveGtfix();};
  $('#gtf-repo').onchange=e=>{GTFIX.repo=e.target.value.trim();saveGtfix();};
  $('#gtf-run').onclick=async()=>{if(!GTFIX.last||!GTFIX.last.cases||!GTFIX.last.cases.length)return toast('Diagnose first',2500);
    const b=$('#gtf-run'),o=$('#gtf-run-out');b.disabled=true;o.textContent='Running the harness, then the checks… this can take several minutes.';
    const x=await gtfixToHarness(GTFIX.last);b.disabled=false;
    o.innerHTML=x.ok?`<b style="color:${x.green?'var(--good)':'var(--bad)'}">${x.green?'✓ Checks green':'✗ Checks not green'}</b> after ${esc(x.harness)} (exit ${esc(String(x.exit))}) · ${x.gate.map(g=>esc((g.ok?'✓ ':'✗ ')+(g.total-(g.failed||0))+'/'+g.total)).join(' · ')||'the checks did not report'} · hand-off: <span class="mono">${esc(x.dir)}</span><pre class="mono fw-out">${esc(x.out)}</pre>`:'✗ '+esc(x.error);};
  const hand=()=>gtfixHandoff(GTFIX.last||{cases:[]},'the folder that holds GlassBox.html');
  $('#gfx54-copyh').onclick=()=>{try{navigator.clipboard.writeText(hand());toast('Hand-off copied');}catch(_){toast('Could not copy — use Download');}};
  $('#gfx54-dlh').onclick=()=>downloadBlob('HANDOFF.md',new Blob([hand()],{type:'text/markdown'}));
  const ao=$('#gfx54-altoff');if(ao)ao.onclick=()=>{const mm=gfx54AltMeta()||{};mm.on=false;gfx54AltSetMeta(mm);toast('Back to the official build'+(window.__GB_ALT?' — reloading':''),2400);if(window.__GB_ALT)setTimeout(()=>location.replace(location.pathname+location.hash),900);else closeModal();};
}
function gfx54Result(j){
  const box=$('#gfx54-res');if(!box)return;const v=j.verdict||{};
  const chk=c=>`<div class="up42-chk ${c.ok?'ok':'bad'}">${ic40(c.ok?'check':'x')}<span>${esc(c.label)}</span></div>`;
  box.innerHTML=`<div class="card" style="margin-top:8px"><b style="color:${v.ok?'var(--good)':v.state==='unproven'?'var(--warn)':'var(--bad)'}">${v.ok?'✓ Fixed in the copy':v.state==='unproven'?'? Could not be proven in the sandbox':'✗ Not fixed'}</b>
    <div class="help">${esc(v.why||'')}</div><div class="mini muted">${esc(short40(j.model||''))} · ${j.calls||0} call${j.calls===1?'':'s'} · ${money(j.cost||0)} · ${Math.round((j.ms||0)/1000)} s</div>
    ${j.gate?`<div class="up42-chks">${j.gate.checks.map(chk).join('')}</div>`:''}
    ${(j.patches||[]).length?`<details class="dd"><summary>The ${j.patches.length} edit${j.patches.length===1?'':'s'}</summary><pre class="patchbox" style="max-height:30vh">${esc(corePatchText42(j.patches))}</pre></details>`:''}
    <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">
      ${j.out&&(v.ok||v.state==='unproven')?`<button class="btn good" type="button" id="gfx54-save">${v.ok?'Save the fix':'Save it and check it in this browser'}</button>`:''}
      ${(j.patches||[]).length?'<button class="btn small ghost" type="button" id="gfx54-copyp">Copy the edits</button>':''}</div><div id="gfx54-saved" class="help"></div></div>`;
  const cp=$('#gfx54-copyp');if(cp)cp.onclick=()=>{try{navigator.clipboard.writeText(corePatchText42(j.patches));toast('Edits copied');}catch(_){}};
  const sv=$('#gfx54-save');if(sv)sv.onclick=async()=>{sv.disabled=true;const o=$('#gfx54-saved');o.textContent='Saving…';
    const res=await gfx54Save(j);o.innerHTML=res.map(x=>(x.ok?'✓ ':'✗ ')+esc(x.msg)).join('<br>')+(res.some(x=>x.k==='alt'&&x.ok)?' <button class="btn small" type="button" id="gfx54-reload">Reload now to use it</button>':'');
    const rl=$('#gfx54-reload');if(rl)rl.onclick=()=>location.reload();sv.disabled=false;};
}
