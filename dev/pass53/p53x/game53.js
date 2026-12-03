/* ═══════════════════ PASS 53 — GAMES: five tiers, from a quick prototype to an AAA game looped like Ashfall ═══════════════════
   1 Basic prototype · 2 Detailed prototype (a character you control, NPCs, a small detailed town, physics) · 3 Final but
   simple game · 4 Indie / AA · 5 AAA, looped like Ashfall.
   Tiers 3–5 run the long-horizon runner (LH: an immutable feature manifest, one feature per round, the harness — never the
   model — marks a feature passed, a checkpoint per pass). Every round is measured by a free probe that actually runs the
   game: errors, frames per second, draw calls, a canvas, touch and keyboard input, sideways overflow at phone width, and a
   screenshot for a judge that can see. Tier 5 adds the Ashfall pipeline (art bible first, PBR, lighting, LOD, post, audio,
   QA) and a regression gate: a pass that drops the frame rate or brings back errors is a regression, not progress.
   Token economy: after the first build, rounds send FIND/REPLACE patches, not whole files; the builder can be a cheap model
   while a stronger one plans and judges; skills are trimmed to the tier; the judge is skipped when the probe already shows
   the round failed; a dollar limit is checked before every call. */
const GAME53_TIERS=[
  {id:1,name:'Basic prototype',icon:'🧪',blurb:'One file, simple shapes, the core loop playable in minutes.',features:0,fixes:1,skills:['single-file-game-dev'],skillChars:3000,budget:0.2,
    brief:'A BASIC PROTOTYPE: the core mechanic playable immediately, simple shapes and colours, a score or goal, restart on R or a tap. Small and correct beats big and broken.'},
  {id:2,name:'Detailed prototype',icon:'🏘',blurb:'A character you control, some NPCs, a small detailed town, physics to test.',features:0,fixes:2,skills:['single-file-game-dev','threejs-gameplay-systems','advanced-3d-models'],skillChars:9000,budget:0.6,
    brief:'A DETAILED PROTOTYPE in three.js: a player character built from primitives with a readable silhouette and a walk/idle animation (limbs that move), controllable (WASD/arrows + mouse, and on-screen touch sticks on phones) with a third-person camera; 3–6 NPCs with simple behaviour (wander, notice the player, react); a small but detailed town or environment (streets, buildings with windows and doors, props, trees, lamps, ground texture via canvas); physics to test: gravity, jumping, collisions with buildings, pushable crates, slopes. Lighting with shadows and fog. 60 fps on a laptop.'},
  {id:3,name:'Final but simple game',icon:'🎯',blurb:'A complete small game: menu, win and lose, sound, settings, touch controls, saves.',features:9,skills:['single-file-game-dev','threejs-gameplay-systems','threejs-game-ui-designer','threejs-qa-release'],skillChars:12000,budget:2,
    brief:'A FINAL BUT SIMPLE GAME: complete and polished at small scope — title screen, how to play, the core loop with difficulty that ramps, win and lose states, score and best score saved, sound effects (WebAudio, no files), pause and settings (volume, quality), full touch controls on phones, no console errors, steady frame rate.'},
  {id:4,name:'Indie / AA game',icon:'🕹',blurb:'A real game: several systems, content, art direction and a performance budget.',features:16,skills:['threejs-game-director','threejs-gameplay-systems','threejs-aaa-graphics-builder','threejs-game-ui-designer','advanced-3d-models','threejs-qa-release','live-browser-verification'],skillChars:16000,budget:8,
    brief:'AN INDIE / AA GAME: a coherent art direction (palette, materials, lighting mood), several interlocking systems (movement, combat or puzzles, progression, inventory or upgrades), multiple areas or levels, enemies or NPCs with state machines, a HUD and menus that match the art, audio, save and load, phone and desktop controls, a performance budget (50+ fps, under 300 draw calls via instancing and merged geometry).'},
  {id:5,name:'AAA — looped like Ashfall',icon:'🔥',blurb:'Realistic, continually looped with the Ashfall skills, the gauntlet gate and every token trick.',features:26,skills:['ashfall-aaa-loop','threejs-game-director','threejs-aaa-graphics-builder','advanced-3d-models','img2threejs','realtime-gi-denoising','raymarching-sdf-fundamentals','threejs-gameplay-systems','threejs-game-ui-designer','threejs-debug-profiler','threejs-qa-release','live-browser-verification','fable-mode','unlazy'],skillChars:22000,budget:25,
    brief:'AN AAA-QUALITY GAME, looped like Ashfall: start from an ART BIBLE (reference mood, palette, materials, time of day, scale) and keep to it. Realistic look: PBR materials (MeshStandard/Physical, roughness and normal detail from canvas-generated textures), physically based lighting (sun + sky + hemisphere, soft shadows, ACES tone mapping, fog/atmospheric perspective, screen-space AO where affordable), detailed models built procedurally with proper proportions (no toy look), LOD and instancing for scale, post-processing (bloom, colour grading, vignette) within budget, believable animation (procedural gait, recoil, camera motion), spatial audio, a HUD that reads like a shipped game, menus, settings with quality presets, phone controls, saves. Every round must keep 50+ fps and zero console errors.'},
];
const GAME53_DEF={tier:2,pitch:'',engine:'three',mobile:true,planner:'',builder:'',judge:'',budget:null,rounds:12,vision:true,history:[]};
let GAME53=Object.assign({},GAME53_DEF,store.get('game53',{}));if(!Array.isArray(GAME53.history))GAME53.history=[];
const saveGame53=()=>store.set('game53',Object.assign({},GAME53,{history:GAME53.history.slice(-30)}));
let GAME53_RUN=null;
const game53Tier=id=>GAME53_TIERS.find(t=>t.id===+id)||GAME53_TIERS[1];
/* PURE. The skills block for a tier, trimmed to its budget — installed skills only, each cut fairly. */
function game53Skills(tier,skills){
  const have=(tier.skills||[]).map(n=>(skills||[]).find(s=>s.name===n)).filter(s=>s&&s.body);
  if(!have.length)return '';const each=Math.floor(tier.skillChars/have.length);
  return '\n\nSKILLS (the techniques used to build Ashfall — apply them):\n'+have.map(s=>'### '+s.name+'\n'+String(s.body).replace(/^---[\s\S]*?---\s*/,'').slice(0,each)).join('\n\n');
}
/* PURE. Score a probe when no judge model is used (or as a floor under one). */
function game53ProbeScore(pr,wantTouch){
  if(!pr)return 0;let s=100;
  s-=Math.min(60,(pr.errors||[]).length*30);
  if(!pr.hidden){if(!pr.frames)s-=50;else if(pr.fps<30)s-=20;else if(pr.fps<50)s-=8;}
  if(!pr.canvas)s-=35;if(wantTouch&&!pr.touch)s-=15;if(pr.overflow)s-=10;
  return Math.max(0,s);
}
/* PURE. Findings a round fails on: phone problems and regressions against the last good probe. */
function game53Findings(pr,base,wantTouch){
  const mobile=[],reg=[];if(!pr)return{mobile,reg};
  if(wantTouch&&!pr.touch)mobile.push('no touch or pointer controls — phones cannot play it');
  if(pr.overflow)mobile.push('the page scrolls sideways at phone width');
  if(base&&!pr.hidden&&!base.hidden){if(base.fps>=30&&pr.fps<base.fps*0.7)reg.push('frame rate fell from '+Math.round(base.fps)+' to '+Math.round(pr.fps)+' fps');
    if(base.canvas&&!pr.canvas)reg.push('the game no longer draws a canvas');}
  return{mobile,reg};
}
const GAME53_PROBE_JS=`(function(){var P={e:[],f:0,d:0,md:0,t:0,k:0,t0:performance.now()},fd=0;
addEventListener('error',function(e){var m=String(e.message||'error');if(m==='Script error.')m='an uncaught error (this browser hides its message; open the game in Studio to read it)';P.e.push(m.slice(0,200));});
addEventListener('unhandledrejection',function(e){P.e.push('unhandled: '+String(e.reason&&e.reason.message||e.reason).slice(0,200));});
var ce=console.error;console.error=function(){try{P.e.push(Array.prototype.map.call(arguments,String).join(' ').slice(0,200));}catch(_){}return ce.apply(console,arguments);};
var ael=EventTarget.prototype.addEventListener;EventTarget.prototype.addEventListener=function(t,f,o){if(/^(touchstart|touchmove|pointerdown|pointermove)$/.test(t))P.t++;if(/^key(down|up)$/.test(t))P.k++;return ael.call(this,t,f,o);};
var gc=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,o){if(/webgl/.test(k))o=Object.assign({},o||{},{preserveDrawingBuffer:true});var c=gc.call(this,k,o);
 if(c&&/webgl/.test(k)&&!c.__p){c.__p=1;['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced'].forEach(function(m){var f=c[m];if(f)c[m]=function(){fd++;return f.apply(this,arguments);};});}return c;};
var raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=function(cb){return raf(function(t){P.f++;fd=0;cb(t);if(fd>P.md)P.md=fd;P.d+=fd;});};
setTimeout(function(){var cv=document.querySelector('canvas'),shot='';try{if(cv&&cv.width){var c2=document.createElement('canvas'),s=Math.min(1,480/cv.width);c2.width=Math.max(1,cv.width*s);c2.height=Math.max(1,cv.height*s);c2.getContext('2d').drawImage(cv,0,0,c2.width,c2.height);shot=c2.toDataURL('image/jpeg',0.7);}}catch(_){}
 var sec=(performance.now()-P.t0)/1000;parent.postMessage({__g53probe:'TOKEN',errors:P.e.slice(0,20),frames:P.f,fps:P.f/Math.max(0.5,sec-0.5),avgDraws:P.f?P.d/P.f:0,maxDraws:P.md,canvas:cv?[cv.width,cv.height]:null,touch:P.t,keys:P.k,overflow:document.documentElement.scrollWidth>innerWidth+2,shot:shot,title:document.title},'*');},DUR);})();`;
/* The probe: run the game for real in a sandboxed frame at phone width, visible (browsers pause hidden frames). */
function game53Probe(html,ms){
  return new Promise(resolve=>{
    const host=$('#g53-probe');if(!host)return resolve(null);
    const tok='p'+uid();const dur=ms||3500;let done=false;
    const f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts allow-pointer-lock');f.title='Game probe';f.style.cssText='width:390px;height:700px;border:0;transform:scale(.5);transform-origin:0 0;background:#000';
    const fin=v=>{if(done)return;done=true;clearTimeout(t);removeEventListener('message',onm);resolve(v);};
    const onm=e=>{if(e.source===f.contentWindow&&e.data&&e.data.__g53probe===tok){const v=e.data;v.hidden=document.hidden||!host.offsetParent;fin(v);}};
    const t=setTimeout(()=>fin({errors:['the game did not report back within '+Math.round((dur+4000)/1000)+' s (it may have frozen)'],frames:0,fps:0,canvas:null,touch:0,keys:0,hidden:document.hidden}),dur+4000);
    addEventListener('message',onm);
    const inj='<script>'+GAME53_PROBE_JS.replace('TOKEN',tok).replace('DUR',String(dur))+'<\/script>';
    const src=String(html||'');f.srcdoc=/<head[^>]*>/i.test(src)?src.replace(/<head[^>]*>/i,m=>m+inj):inj+src;
    host.innerHTML='';const wrap=document.createElement('div');wrap.style.cssText='width:195px;height:350px;overflow:hidden;border-radius:10px;border:1px solid var(--line)';wrap.appendChild(f);host.appendChild(wrap);
  });
}
/* The judge: a model scores the round against the tier and the feature, seeing a screenshot when it can. */
async function game53Judge(tier,feature,pr,html,model,signal){
  const img=GAME53.vision&&pr&&pr.shot&&typeof visionCapable==='function'&&visionCapable(model);
  const text='TIER: '+tier.name+'\n'+tier.brief+'\n\n'+(feature?'THIS ROUND\'S FEATURE: '+feature.title+'\nVERIFIED BY: '+feature.criteria+'\n\n':'')+
    'PROBE (measured, not claimed): '+JSON.stringify({errors:pr.errors,fps:Math.round(pr.fps||0),avgDraws:Math.round(pr.avgDraws||0),canvas:pr.canvas,touch:pr.touch,keys:pr.keys,overflow:pr.overflow})+
    '\n\nCODE (excerpt):\n'+String(html).slice(0,7000)+(html.length>9000?'\n…\n'+String(html).slice(-2000):'');
  const content=img?[{type:'text',text},{type:'image_url',image_url:{url:pr.shot}}]:text;
  const acc=await streamComplete({model,maxTokens:700,response_format:{type:'json_object'},_view:'games',
    messages:[{role:'system',content:'You are a strict game QA lead. Judge only what the probe, code'+(img?' and screenshot':'')+' show. Score 0-100 for this tier; 80+ means the feature genuinely works and looks right for the tier. Return JSON {"score":n,"notes":"one or two sentences","fixes":["…"]}.'},{role:'user',content}]},null,signal,'games-judge');
  let j=null;try{j=JSON.parse(acc.content);}catch(_){try{j=JSON.parse((String(acc.content).match(/\{[\s\S]*\}/)||['{}'])[0]);}catch(__){}}
  return{score:Math.max(0,Math.min(100,+(j&&j.score)||0)),notes:String(j&&j.notes||'').slice(0,400),fixes:(j&&Array.isArray(j.fixes)?j.fixes:[]).slice(0,5).map(String),cost:acc.cost||0,saw:!!img};
}
const GAME53_SYS='You are the BUILDER of a browser game. Output ONLY files or patches, no commentary.\n'+
  'First build: one self-contained index.html (inline CSS/JS; three.js may be imported as an ES module from https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js and its addons from the same version). Format:\n===FILE: index.html===\n<full file>\n'+
  'Later rounds: change the game with patches against the current index.html — each FIND block copied exactly from the file and unique:\n===PATCH short note===\nFIND:\n<exact existing lines>\nREPLACE:\n<new lines>\n===END===\n'+
  'If a change is too large for patches, output the whole file instead. Never truncate, never leave placeholders. Keep it running with zero console errors. Canvas fills the window; handle resize and devicePixelRatio (cap at 2). Phones: on-screen touch controls, no page scrolling.';
async function game53Call(model,user,tier,signal,run){
  const est=(user.length/4+tier.skillChars/4)*priceIn(model)+16000*priceOut(model);
  if(run.spent+est>run.cap)throw new Error('stopped: the next call could pass the '+money(run.cap)+' limit');
  const acc=await streamComplete({model,maxTokens:32000,_view:'games',messages:[{role:'system',content:GAME53_SYS+game53Skills(tier,SKILLS)},{role:'user',content:user}]},
    a=>{const el=$('#g53-live');if(el)el.textContent=String(a.content||'').slice(-600);},signal,'games-build');
  run.spent+=acc.cost||0;return acc;
}
/* Apply a builder reply to Studio: patches first, the whole file when given or when patches fail. */
function game53Apply(text){
  const cur=(WS.files&&WS.files['index.html'])||'';
  const patches=parsePatches(text);
  if(patches.length&&cur){const r=applyPatches(cur,patches);if(r.applied.length&&!r.failed.length){WS.files['index.html']=r.out;return{mode:'patch',applied:r.applied.length,failed:0};}
    if(r.applied.length){WS.files['index.html']=r.out;return{mode:'patch',applied:r.applied.length,failed:r.failed.length,why:r.failed.map(f=>f.why).join('; ')};}}
  const files=parseFiles(text);const html=files['index.html']||Object.entries(files).find(([n,c])=>isHtml52(n,c))?.[1];
  if(html){WS.files=Object.assign({},files,{'index.html':html});WS.entry='index.html';WS.active='index.html';return{mode:'file',applied:1,failed:0};}
  return{mode:'none',applied:0,failed:patches.length,why:patches.length?'no patch applied':'no file or patch in the reply'};
}
function game53Log(run,text,cls){run.log.push({t:Date.now(),text,cls});const el=$('#g53-log');if(el)el.insertAdjacentHTML('beforeend',`<div class="mini" style="${cls==='bad'?'color:var(--bad)':cls==='good'?'color:var(--good)':''}">${esc(new Date().toLocaleTimeString())} · ${esc(text)}</div>`),el.scrollTop=el.scrollHeight;}
async function game53Start(resume){
  if(GAME53_RUN)return toast('A game is already being built');
  const tier=game53Tier(GAME53.tier),pitch=String(GAME53.pitch||'').trim();
  if(!pitch&&!resume)return toast('Describe the game first');
  const builder=GAME53.builder||primaryModel(),planner=GAME53.planner||builder,judge=GAME53.judge||'';
  if(!resume&&WS.files&&Object.keys(WS.files).length){
    if(!confirm('This replaces the project open in Studio. A copy of it is kept — “Restore my Studio project” puts it back. Go on?'))return;
    await IDB.set('game53-backup',{files:WS.files,entry:WS.entry,ts:Date.now()});}
  const run=GAME53_RUN={tier:tier.id,pitch,spent:0,cap:+GAME53.budget||tier.budget,ctl:new AbortController(),log:[],rounds:0,base:null,t0:Date.now()};
  const signal=run.ctl.signal;game53Paint();
  const wantTouch=!!GAME53.mobile,task='GAME: '+pitch+'\nENGINE: '+(GAME53.engine==='canvas'?'HTML canvas 2D':'three.js')+(wantTouch?'\nMust be fully playable on a phone (touch controls).':'');
  const probeRound=async()=>{
    game53Log(run,'Probing the game (it runs below)…');const pr=await game53Probe(WS.files['index.html'],tier.id>=4?4500:3500);
    game53Log(run,'Probe: '+(pr.errors.length?pr.errors.length+' error(s): '+pr.errors[0]:'no errors')+' · '+(pr.hidden?'tab hidden — frame rate not measured':Math.round(pr.fps)+' fps')+' · '+Math.round(pr.avgDraws||0)+' draws · '+(pr.canvas?'canvas '+pr.canvas.join('×'):'no canvas')+(wantTouch?' · touch '+(pr.touch?'yes':'no'):''),pr.errors.length?'bad':'');
    return pr;};
  try{
    LH.on=true;saveLH();
    if(!resume){
      game53Log(run,'Tier '+tier.id+' — '+tier.name+'. Building the first version with '+builder.split('/').pop()+'…');
      const acc=await game53Call(builder,tier.brief+'\n\n'+task+'\n\nBuild it now.',tier,signal,run);
      const ap=game53Apply(acc.content);if(ap.mode==='none')throw new Error('The builder returned no game ('+ap.why+')');
      wsSave();game53Log(run,'First version written ('+money(acc.cost||0)+').');
      if(tier.features){
        game53Log(run,'Writing the feature manifest with '+planner.split('/').pop()+' — every feature starts failing…');
        const m=await buildManifest(tier.brief+'\n\n'+task+'\n\nList '+tier.features+' features for this tier. The first is "the game loads and runs with zero console errors".',planner,null);
        if(!m||!m.length)throw new Error('The planner returned no manifest');
        game53Log(run,m.length+' features, all failing. One per round from here.');}
      else LH.manifest=[];
    }
    let fixes=0;
    for(;;){
      if(signal.aborted)throw new Error('stopped');
      const pr=await probeRound();run.rounds++;
      const f=LH.manifest.length?(LH.current||nextFeature()):null;
      const fd=game53Findings(pr,run.base,wantTouch);
      let verdict={score:game53ProbeScore(pr,wantTouch),notes:'probe score'};
      if(judge&&!pr.errors.length&&(pr.frames||pr.hidden)){try{const j=await game53Judge(tier,f,pr,WS.files['index.html'],judge,signal);run.spent+=j.cost;verdict={score:Math.min(j.score,verdict.score),notes:j.notes,fixes:j.fixes};
        game53Log(run,'Judge '+judge.split('/').pop()+(j.saw?' (saw the screenshot)':'')+': '+j.score+' — '+j.notes);}catch(e){game53Log(run,'Judge failed ('+e.message+') — using the probe score','bad');}}
      if(f){
        const res=lhJudgeFeature({runtimeErrors:pr.errors,mobileFindings:fd.mobile,regressions:fd.reg,verdict});
        game53Log(run,(res.passed?'✓ Passed: ':'✗ Not yet: ')+f.title+(res.passed?'':' — '+res.note),res.passed?'good':'bad');
        if(res.passed)run.base=pr;
        if(manifestDone()){game53Log(run,'Every feature passes. Done.','good');break;}
      }else{
        if(!pr.errors.length&&!fd.mobile.length){run.base=pr;game53Log(run,'Playable with no errors.','good');if(fixes>=tier.fixes||verdict.score>=80)break;}
        if(fixes>=tier.fixes)break;fixes++;
      }
      if(run.rounds>=+GAME53.rounds){game53Log(run,'Reached the round limit ('+GAME53.rounds+'). Press Continue to keep going.');break;}
      /* the next round: one job, the measured problems, the current file */
      const problems=[].concat(pr.errors.map(e=>'console error: '+e),fd.mobile,fd.reg,(verdict.fixes||[]));
      const user=(f?lhBrief():tier.brief+'\n\n'+task)+(problems.length?'\n\nMEASURED PROBLEMS TO FIX FIRST:\n- '+problems.join('\n- '):'')+
        '\n\nCURRENT index.html:\n'+WS.files['index.html'];
      game53Log(run,'Round '+(run.rounds+1)+': '+(f?'working on “'+(LH.current||nextFeature()||{}).title+'”':'fixing what the probe found')+'…');
      const acc=await game53Call(builder,user,tier,signal,run);const ap=game53Apply(acc.content);
      game53Log(run,ap.mode==='patch'?ap.applied+' patch(es) applied'+(ap.failed?', '+ap.failed+' did not match ('+ap.why+')':''):ap.mode==='file'?'Whole file rewritten':'Nothing applied: '+ap.why,ap.mode==='none'?'bad':'');
      wsSave();game53Log(run,'Spent so far '+money(run.spent)+' of '+money(run.cap)+'.');
    }
  }catch(e){game53Log(run,String(e&&e.message||e),'bad');}
  finally{
    const passed=LH.manifest.filter(x=>x.passes).length;
    GAME53.history.push({t:Date.now(),tier:tier.id,pitch:pitch.slice(0,120),spent:run.spent,rounds:run.rounds,passed,total:LH.manifest.length});saveGame53();
    GAME53_RUN=null;try{renderStudio();}catch(_){}game53Paint();
  }
}
function game53Paint(){
  const v=$('#view-games');if(!v||!v.querySelector('.wrap')._g53)return game53Render();
  const b=$('#g53-go'),s=$('#g53-stop'),c=$('#g53-cont');if(b)b.disabled=!!GAME53_RUN;if(s)s.hidden=!GAME53_RUN;if(c)c.hidden=!!GAME53_RUN||!LH.manifest.length||manifestDone();
  const m=$('#g53-man');if(m)m.innerHTML=LH.manifest.length?`<b>Manifest</b> — ${LH.manifest.filter(x=>x.passes).length} of ${LH.manifest.length} pass<ol class="mini" style="margin:4px 0 0 18px">${LH.manifest.map(x=>`<li style="${x.passes?'color:var(--good)':''}">${x.passes?'✓':'○'} ${esc(x.title)}${x.attempts&&!x.passes?` <span class="muted">(${x.attempts} tries${x.lastNote?': '+esc(x.lastNote):''})</span>`:''}</li>`).join('')}</ol>`:'';
  const cps=$('#g53-cps');if(cps)cps.innerHTML=(LH.checkpoints||[]).slice(-6).reverse().map(c=>`<button class="btn ghost small" data-g53cp="${c.id}" type="button">↩ after “${esc(String(c.title).slice(0,30))}”</button>`).join('');
  document.querySelectorAll('[data-g53cp]').forEach(x=>x.onclick=()=>{if(lhRestore(x.dataset.g53cp)){wsSave();renderStudio();toast('Studio rolled back to that checkpoint');}});
}
function game53Render(){
  const v=$('#view-games');if(!v)return;const w=v.querySelector('.wrap');w._g53=1;
  const t=game53Tier(GAME53.tier);
  w.innerHTML=`<div class="card"><h2 style="margin-top:0">🎮 Games</h2><p class="help">Pick how far to take it. Each tier uses the skills that built Ashfall; tiers 3–5 loop one feature at a time, and only the harness — measuring the running game — decides when a feature passes. Builds land in Studio, where you can play, edit, install as an app or convert to another language.</p>
    <div id="g53-tiers" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px">${GAME53_TIERS.map(x=>`<button type="button" class="card" data-g53tier="${x.id}" aria-pressed="${x.id===t.id}" style="margin:0;text-align:left;cursor:pointer;border:2px solid ${x.id===t.id?'var(--accent)':'var(--line)'}"><div style="font-size:22px">${x.icon}</div><b>${x.id} · ${esc(x.name)}</b><div class="mini muted">${esc(x.blurb)}</div><div class="mini" style="margin-top:4px">${x.features?x.features+' features · ':''}from ${money(x.budget)}</div></button>`).join('')}</div></div>
  <div class="card"><label class="mini" for="g53-pitch">The game</label><textarea id="g53-pitch" rows="3" placeholder="e.g. A rainy neon city at night where you deliver packages on a hover-bike, dodging drones">${esc(GAME53.pitch)}</textarea>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin-top:8px">
      <div><span class="mini muted">Builder (writes code — a cheaper model is fine)</span><div class="mp" id="g53-builder"></div></div>
      <div><span class="mini muted">Planner (writes the manifest)</span><div class="mp" id="g53-planner"></div></div>
      <div><span class="mini muted">Judge (optional — a model that can see works best)</span><div class="mp" id="g53-judge"></div></div></div>
    <div class="row" style="gap:10px;flex-wrap:wrap;margin-top:8px;align-items:center">
      <label class="mini">Engine <select id="g53-engine"><option value="three" ${GAME53.engine==='three'?'selected':''}>three.js (3D)</option><option value="canvas" ${GAME53.engine==='canvas'?'selected':''}>Canvas (2D)</option></select></label>
      <label class="mini">Spend at most $<input id="g53-budget" type="number" min="0.05" step="0.05" value="${GAME53.budget!=null?GAME53.budget:t.budget}" style="width:80px"></label>
      <label class="mini">Rounds <input id="g53-rounds" type="number" min="1" max="200" value="${GAME53.rounds}" style="width:64px"></label>
      <label class="row mini" style="gap:4px"><input type="checkbox" id="g53-mobile" ${GAME53.mobile?'checked':''}> phone controls</label>
      <label class="row mini" style="gap:4px"><input type="checkbox" id="g53-vision" ${GAME53.vision?'checked':''}> judge sees screenshots</label></div>
    <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn" id="g53-go" type="button">Build tier ${t.id}</button><button class="btn ghost" id="g53-cont" type="button" hidden>Continue the loop</button><button class="btn ghost" id="g53-stop" type="button" hidden>Stop</button>
      <button class="btn ghost small" id="g53-studio" type="button">Open in Studio</button><button class="btn ghost small" id="g53-restore" type="button">Restore my Studio project</button><button class="btn ghost small" id="g53-replay" type="button">Replay this build</button></div></div>
  <div class="card"><div style="display:grid;grid-template-columns:minmax(0,1fr) 200px;gap:10px" id="g53-grid"><div><div id="g53-man"></div><div id="g53-cps" class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"></div>
      <div id="g53-log" style="max-height:260px;overflow:auto;margin-top:8px"></div><pre id="g53-live" class="mini muted" style="white-space:pre-wrap;max-height:90px;overflow:hidden;margin-top:6px"></pre></div>
    <div><span class="mini muted">Probe (the game, running)</span><div id="g53-probe" style="margin-top:4px;min-height:120px"></div></div></div></div>
  ${GAME53.history.length?`<div class="card"><h3 style="margin-top:0">Earlier builds</h3>${GAME53.history.slice(-8).reverse().map(h=>`<div class="mini">Tier ${h.tier} · ${esc(h.pitch)} · ${h.rounds} rounds · ${h.total?h.passed+'/'+h.total+' features · ':''}${money(h.spent)}</div>`).join('')}</div>`:''}`;
  const pk=(sel,key)=>{pickers['g53'+key]=makePicker(sel,{value:GAME53[key]||(key==='judge'?'':primaryModel()),role:'any',onchange:id=>{GAME53[key]=id;saveGame53();}});};
  pk('#g53-builder','builder');pk('#g53-planner','planner');pk('#g53-judge','judge');
  w.querySelectorAll('[data-g53tier]').forEach(b=>b.onclick=()=>{GAME53.tier=+b.dataset.g53tier;GAME53.budget=null;saveGame53();game53Render();});
  $('#g53-pitch').oninput=e=>{GAME53.pitch=e.target.value;saveGame53();};
  $('#g53-engine').onchange=e=>{GAME53.engine=e.target.value;saveGame53();};
  $('#g53-budget').onchange=e=>{GAME53.budget=Math.max(0.05,+e.target.value||t.budget);saveGame53();};
  $('#g53-rounds').onchange=e=>{GAME53.rounds=Math.max(1,Math.min(200,+e.target.value||12));saveGame53();};
  $('#g53-mobile').onchange=e=>{GAME53.mobile=e.target.checked;saveGame53();};
  $('#g53-vision').onchange=e=>{GAME53.vision=e.target.checked;saveGame53();};
  $('#g53-go').onclick=()=>game53Start(false);$('#g53-cont').onclick=()=>game53Start(true);
  $('#g53-stop').onclick=()=>{if(GAME53_RUN)GAME53_RUN.ctl.abort();};
  $('#g53-studio').onclick=()=>go('studio');
  $('#g53-restore').onclick=async()=>{const b=await IDB.get('game53-backup',null);if(!b||!b.files)return toast('No saved Studio project');if(!confirm('Put back the Studio project from '+new Date(b.ts).toLocaleString()+'?'))return;WS.files=b.files;WS.entry=b.entry;WS.active=b.entry;wsSave();renderStudio();toast('Studio project restored');};
  $('#g53-replay').onclick=()=>{const r=RUNS53.filter(x=>x.area==='games').slice(-1)[0];if(!r)return toast('No recorded build yet');REPLAY53.sel=r.id;go('replay');};
  if(innerWidth<640){const g=$('#g53-grid');if(g)g.style.gridTemplateColumns='1fr';}
  game53Paint();
}
