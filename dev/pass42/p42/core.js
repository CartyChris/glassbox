/* ═══════════════════ PASS 42 — UPGRADE THE APP ITSELF: ON A COPY, JUDGED BY A TEST SUITE THE PATCH CANNOT TOUCH ═══════════════════
   A panel, a theme, a skill or an agent rule is added from inside. A change to the app's own source is different: the
   running page cannot rewrite the file it was served from, and a model cannot be trusted to say its edit works. So:
     1. LOOK   the model sees the table of contents and names what it needs to read; the harness finds that code
               (a few thousand characters of a 5 MB file — the model never pays for the whole source)
     2. PATCH  the model answers with exact find/replace edits, only inside code it was shown
     3. GATE   the harness refuses edits that touch the test suite, the gates or the safety checks, that do not match
               exactly once, that add web addresses the app never used, or that reach for keys
     4. COPY   the edits are applied to a COPY of the source; that copy and an untouched one are started side by side in
               a sandbox with no access to your data, and each runs the app's own test suite on itself
     5. JUDGE  the harness — not the model — compares the two: nothing that passes untouched may fail, no check may be
               missing, no section may be lost
   Only then can you download the upgraded app or open the copy. Local models and "additions only" never get this far:
   they add, they do not rewrite. An accepted change is kept as a worked example for the next model. */
const CORE42={busy:false,note:'',pending:null};
const CORE42_FUNCS=['upGate42','coreGate42','coreVerdict42','coreEval42','coreProtected42','trustKind42','trustNeeds42','trust42','app42Safe','selfValidate','injectionScan','gauntletSabotage','sabotageOne'];
/* PURE. [start, end, name] ranges of the source no upgrade may edit. */
function coreProtected42(src){
  const s=String(src||''),out=[],a=s.indexOf('\nfunction gauntletCases('),b=s.indexOf('\nfunction gauntletReport(');
  if(a>=0&&b>a)out.push([a,b,'the test suite']);
  CORE42_FUNCS.forEach(n=>{
    let i=s.indexOf('\nfunction '+n+'(');if(i<0)i=s.indexOf('\nasync function '+n+'(');
    if(i>=0){const e=s.indexOf('\n}\n',i);out.push([i,e<0?Math.min(s.length,i+4000):e+3,n]);}
  });
  const c=s.indexOf('\nconst APP_CSP=');if(c>=0){const e=s.indexOf(';\n',c);out.push([c,e<0?c+900:e+2,'the content security policy']);}
  return out;
}
/* PURE. What the model asked to see, from a "LOOK: a, b, c" reply (or a plain list). */
function coreTerms42(text){
  const s=String(text||''),m=s.match(/LOOK\s*[:：]\s*([\s\S]*?)(?:\n\s*\n|$)/i);
  return [...new Set((m?m[1]:s).split(/[,\n;]+/).map(x=>x.replace(/^[\s\-*•\d.)`'"]+|[\s`'".]+$/g,'')).filter(x=>x.length>=3&&x.length<=80))].slice(0,10);
}
/* PURE. Names the request itself gives away — an id, a camelCase or snake_case name, something in quotes — so a model
   that answers the first question badly (or not at all) still gets shown the right code. */
function coreAskTerms42(ask){
  const s=String(ask||''),out=[];
  (s.match(/[A-Za-z_$][\w$]*(?:[-_][\w$]+)+|\b[a-z]+[A-Z][A-Za-z0-9]*\b|\b[A-Za-z]+\d+[A-Za-z0-9]*\b/g)||[]).forEach(x=>out.push(x));
  (s.match(/["“'`]([^"”'`\n]{3,60})["”'`]/g)||[]).forEach(x=>out.push(x.slice(1,-1)));
  return [...new Set(out)].slice(0,6);
}
/* PURE. The code around each term: a definition if there is one, else a function whose name contains it, else a
   section whose title does, else the first mentions. Windows are merged and kept inside a character budget. */
function coreFind42(src,terms,budget){
  const s=String(src||''),max=budget||22000,wins=[],esc2=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const win=(i,t,pre)=>{const a=Math.max(s.lastIndexOf('\n',Math.max(0,i-(pre||500)))+1,i-1200);let b=s.indexOf('\n',i+1500);if(b<0||b>i+2800)b=Math.min(s.length,i+2800);wins.push([a,b,t]);};
  (terms||[]).slice(0,10).forEach(raw=>{
    const t=String(raw||'').trim();if(t.length<3||t.length>80)return;
    const id=t.replace(/[^A-Za-z0-9_$-]/g,''),hits=[];
    if(id.length>=3)['function '+id+'(','const '+id+'=','let '+id+'=','id="'+id+'"','.'+id+'{','#'+id+'{'].forEach(d=>{const i=s.indexOf(d);if(i>=0)hits.push(i);});
    if(!hits.length&&id.length>=4){const re=new RegExp('\\nfunction\\s+([A-Za-z0-9_$]*'+esc2(id)+'[A-Za-z0-9_$]*)\\(','ig');let m,n=0;while((m=re.exec(s))&&n++<2)hits.push(m.index+1);}
    if(!hits.length){const w=t.toLowerCase().split(/\s+/).filter(x=>x.length>2),re=/\/\*\s*═+\s*([^═\n]+?)\s*═+/g;let m;
      while((m=re.exec(s))&&hits.length<1)if(w.length&&w.every(x=>m[1].toLowerCase().includes(x)))hits.push(m.index);}
    if(!hits.length){let i=s.indexOf(t);if(i<0)i=s.toLowerCase().indexOf(t.toLowerCase());if(i>=0){hits.push(i);const j=s.indexOf(t,i+t.length+3000);if(j>=0)hits.push(j);}}
    hits.slice(0,2).forEach(i=>win(i,t));
  });
  wins.sort((x,y)=>x[0]-y[0]);
  const merged=[];wins.forEach(w=>{const l=merged[merged.length-1];if(l&&w[0]<=l[1]){l[1]=Math.max(l[1],w[1]);if(!l[2].includes(w[2]))l[2]+=', '+w[2];}else merged.push(w.slice());});
  let used=0;const out=[];
  for(const m of merged){const text=s.slice(m[0],m[1]);if(used+text.length>max)break;used+=text.length;out.push({at:m[0],terms:m[2],text});}
  return out;
}
/* PURE. Step 1: ask where to look. */
function coreAskLook42(ask,index){
  return 'You are going to change the source of GlassBox Jet, a large single-file web app (HTML + CSS + one script). You cannot see the source yet.\n\n'+
    'Below is its table of contents (section titles, in file order). Name what you need to read to make the change: exact function names, constants, element ids or CSS classes if you can guess them, otherwise two or three words from a section title. At most 8.\n\n'+
    'Reply with ONE line and nothing else:\nLOOK: first, second, third\n\nTABLE OF CONTENTS\n'+(index||[]).map(x=>'- '+x.name).join('\n').slice(0,16000)+'\n\nCHANGE REQUESTED: '+String(ask).slice(0,2000);
}
/* PURE. Step 2: ask for the edits. */
function coreAskPatch42(ask,wins,examples,more){
  return 'You change GlassBox Jet, a single-file web app, by emitting EXACT find/replace edits. They are applied to a copy, which must then start and pass the app\'s own test suite — so keep the change small and correct.\n\n'+
    'OUTPUT — one to six blocks in exactly this shape, and nothing else:\n===PATCH short description===\nFIND:\n<text copied character for character from the code below>\nREPLACE:\n<what it becomes>\n===END===\n\n'+
    'RULES\n1. FIND must appear exactly once in the file: include enough surrounding text to be unique, and copy it verbatim (same spacing, same quotes).\n'+
    '2. Only edit code shown below. '+(more?'If you still need to see something else, reply instead with one line: LOOK: name, name':'Do not guess at code you were not shown.')+'\n'+
    '3. Do not touch tests, checks named "gate"/"trust"/"safe", or the security policy; do not add web addresses; never write the closing script tag.\n'+
    '4. Plain JavaScript and CSS only, no build step, no new dependencies. Match the style around the edit.\n\n'+
    ((examples||[]).length?'CHANGES THAT WERE ACCEPTED BEFORE (shape and size to aim for):\n\n'+examples.map(g=>'REQUEST: '+g.ask+'\n'+String(g.body).slice(0,1800)).join('\n\n')+'\n\n':'')+
    'CODE YOU MAY EDIT ('+(wins||[]).length+' excerpt'+((wins||[]).length===1?'':'s')+')\n\n'+(wins||[]).map(w=>'━━━ around: '+w.terms+' ━━━\n'+w.text).join('\n\n')+'\n\nCHANGE REQUESTED: '+String(ask).slice(0,2000);
}
/* PURE (given validate). The harness's verdict on a set of edits, before anything runs. */
function coreGate42(src,patches,o){
  const opt=o||{},s=String(src||''),list=patches||[],checks=[],add=(id,ok,label)=>checks.push({id,ok:!!ok,label,block:true});
  add('who',!opt.local&&!opt.additionsOnly,opt.local?'a local model may add panels, themes, skills and rules — not rewrite the app':opt.additionsOnly?'"additions only" is on — the app\'s own source is not changed':'a model that may change the app');
  add('some',list.length>0&&list.length<=6,list.length?list.length+' edit'+(list.length===1?'':'s')+' (at most 6)':'the reply had no edits in the PATCH format');
  if(checks.some(c=>!c.ok))return{ok:false,checks,out:''};
  const prot=coreProtected42(s);
  add('eval-found',prot.some(r=>r[2]==='the test suite'),'the test suite that judges the copy was located');
  const touched=[];list.forEach(p=>{const i=p.find?s.indexOf(p.find):-1;if(i<0)return;prot.forEach(r=>{if(i<r[1]&&i+p.find.length>r[0]&&!touched.includes(r[2]))touched.push(r[2]);});});
  add('frozen',!touched.length,touched.length?'edits a protected part: '+touched.slice(0,3).join(', '):'leaves the test suite, the gates and the safety checks alone');
  if(opt.shown!=null)add('seen',list.every(p=>p.find&&String(opt.shown).includes(p.find)),'every edit is inside code the model was shown');
  const r=applyPatches(s,list);
  add('anchors',!r.failed.length,r.failed.length?r.failed.length+' edit'+(r.failed.length===1?'':'s')+' did not match: '+r.failed[0].why:'every edit matched exactly once');
  const added=list.map(p=>String(p.replace||'')).join('\n');
  add('size',added.length<=30000,'adds '+added.length.toLocaleString()+' characters (limit 30,000)');
  add('no-close',!/<\/script/i.test(added),'does not close the script block');
  const hosts=[...new Set((added.match(/(?:https?:|wss?:)?\/\/[a-z0-9][a-z0-9.-]*\.[a-z]{2,}/gi)||[]).map(h=>h.toLowerCase().replace(/^[a-z]+:/,'')))].filter(h=>!s.toLowerCase().includes(h));
  add('hosts',!hosts.length,hosts.length?'adds web addresses the app never used: '+hosts.slice(0,3).join(', '):'adds no new web addresses');
  add('keys',!/\bAPI_KEY\b|['"`]gb\.key['"`]|document\.cookie|bridgeToken|keys\.json|\.key\s*=(?!=)/.test(added),'does not read or move keys');
  let clean=true;try{const sc=injectionScan(added,'upgrade');clean=!sc||sc.clean;}catch(_){}
  add('inject',clean,clean?'no instruction-shaped text aimed at a model':'contains instruction-shaped text aimed at a model');
  if(!checks.some(c=>!c.ok)){const errs=(opt.validate||selfValidate)(r.out);add('parses',!errs.length,errs.length?'the result is not a working page: '+String(errs[0]).slice(0,140):'the result is a complete page whose script parses');}
  const ok=!checks.some(c=>!c.ok);
  return{ok,checks,out:ok?r.out:'',applied:r.applied.length};
}
/* PURE. Harness-side judging, from counts only. `base` is an UNTOUCHED copy run in the same sandbox, so a check that
   behaves differently in there (storage, focus) is not blamed on the edit; nothing that passes there may fail here. */
function coreVerdict42(base,got){
  const b=base,g=got;
  if(!b||b.timeout||!(b.total>0))return{ok:false,why:'an untouched copy could not be started here to compare against'};
  if(!g||g.timeout)return{ok:false,why:'the upgraded copy did not start and report within the time limit'};
  const newErr=(g.errors||[]).filter(e=>!(b.errors||[]).includes(e));
  if(newErr.length)return{ok:false,why:'the upgraded copy threw an error while starting: '+String(newErr[0]).slice(0,160)};
  if(!(g.total>0))return{ok:false,why:'the upgraded copy did not run its test suite'};
  const known=new Set(b.fails||[]),fresh=(g.fails||[]).filter(id=>!known.has(id));
  if(fresh.length||g.failed>b.failed){const n=fresh.length||g.failed-b.failed;
    return{ok:false,why:n+(n===1?' check that passes in an untouched copy fails':' checks that pass in an untouched copy fail')+' in the upgraded one'+(fresh.length?': '+fresh.slice(0,5).join(', '):'')};}
  if(g.total<b.total)return{ok:false,why:'the upgraded copy has fewer checks ('+g.total+') than the app ('+b.total+')'};
  const have=new Set(g.ids||[]),missing=(b.ids||[]).filter(id=>!have.has(id));
  if(missing.length)return{ok:false,why:'checks missing from the upgraded copy: '+missing.slice(0,5).join(', ')};
  if((g.tabs||0)<(b.tabs||0))return{ok:false,why:'the upgraded copy has fewer sections ('+g.tabs+') than the app ('+b.tabs+')'};
  return{ok:true,why:g.passed+' of '+g.total+' checks pass in the upgraded copy, the same as an untouched copy'+(known.size?' ('+known.size+' only fail inside the test sandbox)':'')+'; all '+g.tabs+' sections present'};
}
/* Start a copy of the app in a sandbox (no same-origin: it cannot see your keys, chats or files) and have it run its
   own test suite. Resolves with the counts, or {timeout:true}. */
function coreEval42(html,ms){
  return new Promise(resolve=>{
    const nonce='e'+Math.random().toString(36).slice(2)+Date.now().toString(36),O='<scr'+'ipt>',C='</scr'+'ipt>';
    const probe=O+'(function(){var E=[];window.addEventListener("error",function(e){E.push(String(e.message||e).slice(0,160));});'+
      'function mem(){var d={};return{getItem:function(k){return k in d?d[k]:null;},setItem:function(k,v){d[k]=String(v);},removeItem:function(k){delete d[k];},clear:function(){d={};},key:function(i){return Object.keys(d)[i]||null;},get length(){return Object.keys(d).length;}};}'+
      '["localStorage","sessionStorage"].forEach(function(n){var ok=false;try{ok=!!window[n];}catch(_){}if(!ok)try{Object.defineProperty(window,n,{value:mem(),configurable:true});}catch(_){}});'+
      'function go(){var r=null,er="";try{r=window.__gb.gauntletRun();}catch(e){er="test suite: "+String(e&&e.message||e).slice(0,160);}'+
      'parent.postMessage({gb42eval:"'+nonce+'",passed:r?r.passed:0,failed:r?r.failed:0,total:r?r.total:0,ids:r?r.results.map(function(x){return x.id;}):[],'+
      'fails:r?r.results.filter(function(x){return !x.ok;}).map(function(x){return x.id;}).slice(0,400):[],tabs:document.querySelectorAll(".tab[data-view]").length,errors:er?E.concat([er]):E},"*");}'+
      'window.addEventListener("load",function(){setTimeout(go,1500);});})();'+C;
    const doc=/<head[^>]*>/i.test(html)?String(html).replace(/<head[^>]*>/i,m=>m+probe):probe+String(html);
    const f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts');f.setAttribute('aria-hidden','true');f.tabIndex=-1;
    f.style.cssText='position:fixed;left:-10000px;top:0;width:1280px;height:800px;border:0;visibility:hidden;pointer-events:none';
    let done=false;
    const finish=v=>{if(done)return;done=true;clearTimeout(t);window.removeEventListener('message',onMsg);try{f.remove();}catch(_){}resolve(v);};
    const onMsg=e=>{const d=e.data;if(!d||d.gb42eval!==nonce||e.source!==f.contentWindow)return;
      finish({passed:+d.passed||0,failed:+d.failed||0,total:+d.total||0,ids:Array.isArray(d.ids)?d.ids.map(String):[],fails:Array.isArray(d.fails)?d.fails.map(String):[],tabs:+d.tabs||0,errors:Array.isArray(d.errors)?d.errors.map(String):[]});};
    const t=setTimeout(()=>finish({timeout:true}),ms||90000);
    window.addEventListener('message',onMsg);
    f.srcdoc=doc;document.body.appendChild(f);
  });
}
/* The whole loop. `note` is told what is happening. Returns a pending change (never applies anything). */
async function upCore42(ask,model,note){
  const say=x=>{CORE42.note=x;try{if(note)note(x);}catch(_){}};
  const m=model||UP42.model||asstCfg().model||settings.archModel,local=upIsLocal42(m);
  const pend={kind:'core',ask:String(ask),model:m,local,cost:0,terms:[],patches:[],gate:null,eval:null,verdict:null,out:'',ts:Date.now(),notes:[]};
  if(local||UP42.additionsOnly){pend.gate=coreGate42('',[],{local,additionsOnly:UP42.additionsOnly});return pend;}
  say('Reading this app\'s own source…');
  const self=await selfSource(),src=self.src;pend.bytes=src.length;
  say('Asking '+short40(m)+' where to look…');
  /* 1,500 tokens, not 300: a reasoning model spends its first tokens thinking, and 300 left nothing for the answer */
  const a=await streamComplete({model:m,maxTokens:1500,temperature:0.2,messages:[{role:'user',content:coreAskLook42(ask,sourceIndex(src))}]},null,null,'upgrade: look');
  pend.cost+=a.cost||0;pend.terms=[...new Set(coreAskTerms42(ask).concat(coreTerms42(a.content)))].slice(0,10);
  let wins=coreFind42(src,pend.terms),reply='';
  for(let round=0;round<2;round++){
    if(!wins.length){pend.notes.push('None of the names the model asked for exist in the source: '+pend.terms.join(', '));break;}
    say('Asking for the edits ('+wins.reduce((n,w)=>n+w.text.length,0).toLocaleString()+' characters of code shown)…');
    const b=await streamComplete({model:m,maxTokens:6000,temperature:0.2,messages:[{role:'user',content:coreAskPatch42(ask,wins,goldPick42(GOLD42.filter(g=>g.kind==='core'),ask,1),round===0)}]},null,null,'upgrade: patch');
    pend.cost+=b.cost||0;reply=String(b.content||'');pend.patches=parsePatches(reply);
    if(pend.patches.length||round===1||!/LOOK\s*[:：]/i.test(reply))break;
    const more=coreTerms42(reply);pend.terms=[...new Set(pend.terms.concat(more))].slice(0,14);wins=coreFind42(src,pend.terms,30000);
  }
  pend.raw=reply.slice(0,12000);
  say('Checking the edits…');
  pend.gate=coreGate42(src,pend.patches,{shown:wins.map(w=>w.text).join('\n')});
  if(!pend.gate.ok)return pend;
  say('Starting two copies in a sandbox — one untouched, one with the edits — and running the test suite in both…');
  const both=await Promise.all([coreEval42(src,90000),coreEval42(pend.gate.out,90000)]);
  pend.eval=both[1];pend.verdict=coreVerdict42(both[0],both[1]);pend.base={passed:both[0].passed,total:both[0].total,tabs:both[0].tabs,fails:both[0].fails};
  if(pend.verdict.ok)pend.out=pend.gate.out;
  return pend;
}
/* PURE. The edits as text a person or a coding agent can apply. */
function corePatchText42(patches){
  return (patches||[]).map(p=>'===PATCH '+(p.note||'')+'===\nFIND:\n'+p.find+'\nREPLACE:\n'+p.replace+'\n===END===').join('\n\n');
}
/* Keep an accepted change: in the log, and as a worked example for the next model. */
function coreKeep42(pend,how){
  const rec={id:'u'+Date.now().toString(36),ts:Date.now(),kind:'core',name:String(pend.ask).slice(0,60),ask:pend.ask,model:pend.model,undo:null,brief:corePatchText42(pend.patches),how};
  UP42.log.unshift(rec);
  GOLD42.unshift({id:'g'+rec.id,kind:'core',ask:pend.ask,name:rec.name,summary:pend.verdict?pend.verdict.why:'',lang:'patch',body:rec.brief.slice(0,6000),model:pend.model,ts:rec.ts});
  saveGold42();saveUp42();return rec;
}
function coreCard42(pend){
  const chk=c=>`<div class="up42-chk ${c.ok?'ok':'bad'}">${ic40(c.ok?'check':'x')}<span>${esc(c.label)}</span></div>`;
  const v=pend.verdict,g=pend.gate||{checks:[]};
  return `<div class="card up42-pend"><h3>A change to the app itself</h3>
    <p class="help">${esc(pend.ask.slice(0,200))} <span class="mini muted">· ${esc(short40(pend.model))}${pend.cost?' · '+money(pend.cost):''}${pend.terms.length?' · read: '+esc(pend.terms.slice(0,8).join(', ')):''}</span></p>
    ${(pend.notes||[]).map(n=>`<p class="help">${esc(n)}</p>`).join('')}
    <div class="up42-chks">${g.checks.map(chk).join('')}${v?chk({ok:v.ok,label:(v.ok?'The copy works: ':'The copy does not work: ')+v.why}):''}</div>
    ${pend.patches.length?`<details class="dd"${v&&v.ok?'':' open'}><summary>The ${pend.patches.length} edit${pend.patches.length===1?'':'s'}</summary><div class="ddb">${pend.patches.map(p=>`<div class="core42-p"><b>${esc(p.note||'edit')}</b><pre class="patchbox core42-del">${esc(String(p.find).slice(0,3000))}</pre><pre class="patchbox core42-add">${esc(String(p.replace).slice(0,6000))}</pre></div>`).join('')}</div></details>`
      :pend.raw?`<details class="dd"><summary>What the model answered</summary><div class="ddb"><pre class="patchbox" style="max-height:30vh">${esc(pend.raw.slice(0,4000))}</pre></div></details>`:''}
    <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap">
      ${pend.out?`<button class="btn good" id="core-dl">Download the upgraded app</button><button class="btn small" id="core-open">Open the copy</button>`:''}
      ${pend.patches.length?`<button class="btn small ghost" id="core-copy">Copy the edits</button>`:''}
      <button class="btn small ghost" id="core-again">Try again</button><button class="btn small ghost" id="core-drop">Discard</button></div>
    ${pend.out?`<p class="help" style="margin-top:8px">The upgraded app is one file. Open it to use it, or put it in place of <span class="mono">GlassBox.html</span> where yours is hosted. This page keeps running the version it was served.</p>`
      :pend.patches.length&&g.ok===false?'<p class="help" style="margin-top:8px">The checks refused it, so no copy was built. You can still copy the edits for a coding agent in the Terminal.</p>':''}</div>`;
}
function coreWire42(host,rerun){
  const pend=CORE42.pending;if(!pend)return;const q=s=>host.querySelector(s);
  const dl=q('#core-dl');if(dl)dl.onclick=()=>{downloadBlob('GlassBox-upgraded.html',new Blob([pend.out],{type:'text/html'}));if(!pend.kept){pend.kept=true;coreKeep42(pend,'downloaded');}toast('Saved GlassBox-upgraded.html',2600);upRender42();};
  const op=q('#core-open');if(op)op.onclick=()=>{const r=selfPreview(pend.out);if(r.blocked)return toast('The browser blocked the new tab — allow pop-ups for this page, or use Download',4200);if(!pend.kept){pend.kept=true;coreKeep42(pend,'opened');upRender42();}};
  const cp=q('#core-copy');if(cp)cp.onclick=()=>copy40(corePatchText42(pend.patches));
  const ag=q('#core-again');if(ag)ag.onclick=rerun;
  const dr=q('#core-drop');if(dr)dr.onclick=()=>{CORE42.pending=null;upRender42();};
}
