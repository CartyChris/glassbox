# Pass 42, part b — agents, approvals, app control, Nod, platforms, Home, sidebar, looks (exec'd by apply42.py)
css('ui.css')
# PLAT42 (data) has to exist before DEFAULT_PROVIDERS is built, which is far above the module anchor
_plat=rd('platforms.js');_cut=_plat.index('const OR42=')
rep("const DEFAULT_PROVIDERS=[",_plat[:_cut]+"const DEFAULT_PROVIDERS=[")
rep("];\nlet PROVIDERS=(()=>{","  ...PLAT42.map(p=>({id:p.id,label:p.label,base:p.base,key:'',on:false,viaBridge:p.viaBridge,models:p.models.slice(),hint:p.hint})),\n];\nlet PROVIDERS=(()=>{")
rep(MOD_ANCHOR,_plat[_cut:]+"\n"+MOD_ANCHOR)
for f in ['agents.js','nod.js','home.js']: module(f)
EXPORTS+=['obsMask42','actKey42','repeat42','evidence42','carry42','trustKind42','trustNeeds42','trustMode42','trustSet42','app42Safe','app42Tools','app42Call','nodReq42','nodRows42',
  'pkceChallenge42','orAuthUrl42','orFinish42','homeGreet42','homeStarts42','homeReady42','recent42','sideMatch42','side42Filter','PLAT42','OR42',
  'get NOD42(){return NOD42}','get NODS42(){return NODS42}','get APP42(){return APP42}','get TRUST42(){return TRUST42}','get HOME42(){return HOME42}']

# ── tools: app control + Nod in the catalogue, the dispatcher and the trifecta legs ──
rep("  /* pass 41: any model can hand work to a subagent; a large catalogue gets a way to find the rest */",
    "  app42Tools().forEach(t=>out.push(t));{const nt42=nodTool42();if(nt42)out.push(nt42);}\n  /* pass 41: any model can hand work to a subagent; a large catalogue gets a way to find the rest */")
rep("    else if(spec.source==='orch')    result=await orch41Delegate(args||{});",
    "    else if(spec.source==='app')     result=await app42Call(name,args||{});\n    else if(spec.source==='nod')     result=await nodErrand42(args||{});\n    else if(spec.source==='orch')    result=await orch41Delegate(args||{});")
rep("  if(t.source==='memory'||t.source==='skill'||t.source==='orch'||t.source==='meta')return{private:false,untrusted:false,exfil:false};",
    "  if(t.source==='memory'||t.source==='skill'||t.source==='orch'||t.source==='meta')return{private:false,untrusted:false,exfil:false};\n"
    "  if(t.source==='nod')return{private:false,untrusted:true,exfil:true};      // it acts in the world, on the user's accounts\n"
    "  if(t.source==='app')return{private:/^app_(read|open)$/.test(String(t.name)),untrusted:false,exfil:false};")
# ── approvals: one check, in the one gate ──
rep("  args=chk.args;\n","  args=chk.args;\n  {const tr42=await trust42(spec,args);\n    if(!tr42.ok){toolGateNote(name,'declined',tr42.why);logEvent('tool',{tool:name,source:spec.source,ok:false,ms:0,err:'declined'});\n      return{ok:false,blocked:'declined',error:tr42.why,ms:0,source:spec.source};}}\n")
rep("      if(!ASST.auto){\n","      if(false){   /* pass 42: approvals are per call, in toolInvoke (trust42) */\n")
rep("    if(!ASST.auto&&!confirm('The assistant wants to run:","    if(false&&!confirm('The assistant wants to run:")
rep("if(a.ask&&!confirm(","if(a.ask&&!await api42Ask(tool,",2)
rep("$('#asst-auto').onclick=()=>{ASST.auto=!ASST.auto;saveASST();renderAsst();\n    toast(ASST.auto?'Tools will run automatically':'Every tool call will ask first',2400);};","$('#asst-auto').onclick=()=>{trustCycle42();renderAsst();};")
rep("  $('#asst-auto').textContent=ASST.auto?'⚡ Auto':'🔒 Ask first';","  $('#asst-auto').textContent=trustMode42()==='auto'?'⚡ Auto':trustMode42()==='changes'?'🛡 Ask changes':'🔒 Ask first';")
rep("""<button type="button" class="t40-chip${ASST.auto?' on':''}" data-t40s="tools" aria-pressed="${ASST.auto?'true':'false'}" title="${ASST.auto?'Tools run without asking':'Every tool call asks first'}">${ic40('wrench')}Tools ${ASST.auto?'auto':'ask'}</button>""",
    """<button type="button" class="t40-chip${trustMode42()==='auto'?' on':''}" data-t40s="tools" title="Tools: ${TRUST42_LABEL[trustMode42()]} — tap to change">${ic40('wrench')}Tools ${({ask:'ask',changes:'ask changes',auto:'auto'})[trustMode42()]}</button>
    <button type="button" class="t40-chip${APP42.mode==='off'?'':' on'}" data-t40s="app" aria-pressed="${APP42.mode==='off'?'false':'true'}" title="${APP42.mode==='off'?'Agents cannot operate this app’s sections':'Agents can open and operate this app’s sections'} — tap to change">${ic40('layers')}App ${APP42.mode==='off'?'off':'on'}</button>""")
rep("    if(k==='tools'){ASST.auto=!ASST.auto;toast(ASST.auto?'Tools will run automatically':'Every tool call will ask first',2200);}",
    "    if(k==='tools')trustCycle42();\n    if(k==='app'){APP42.mode=APP42.mode==='off'?'on':'off';saveApp42();toast(APP42.mode==='off'?'Agents can no longer operate the app':'Agents may open and operate this app’s sections; changes follow your approval setting',3600);}")
# ── agent loop: masking, repeat guard, evidence, continue ──
rep("temperature:opt.temperature,messages:msgs},","temperature:opt.temperature,messages:obsMask42(msgs,opt.keepObs!==undefined?opt.keepObs:(h.keepObs||4))},")
rep("const trace=[];let answer,status='step_limit',cost=0,calls=0;","const trace=[];let answer,status='step_limit',cost=0,calls=0;let prevKey42='',prevOk42=true,repeats42=0;")
rep("    let obs='';\n","""    if(repeat42(prevKey42,prevOk42,act)){repeats42++;rec.repeat=true;rec.ok=false;rec.code=act.code;rec.obs=REPEAT42_MSG;trace.push(rec);opt.onStep&&opt.onStep(rec);
      if(repeats42>=2){status='stuck';break;}msgs.push({role:'user',content:REPEAT42_MSG});continue;}
    repeats42=0;prevKey42=actKey42(act);
    let obs='';
""")
rep("    rec.obs=obs;rec.ms=rec.ms||Date.now()-rec.t0;trace.push(rec);","    rec.obs=obs;rec.ms=rec.ms||Date.now()-rec.t0;trace.push(rec);prevOk42=rec.ok!==false;")
rep("const r=await swe41Run({prompt:text,files:c.vfs41||{},domain:'chat'},","const r=await swe41Run({prompt:carryPrompt42(c,text),files:c.vfs41||{},domain:'chat'},")
rep("    c.vfs41=r.vfs;","    c.vfs41=r.vfs;if(r.status==='step_limit'||r.status==='stuck')c.carry42=carry42(r);")
rep("r.status==='aborted'?'stopped':","r.status==='aborted'?'stopped':r.status==='stuck'?'stopped: it repeated the same action — press Continue for another go, or rephrase the task':")
rep("slot.agentTask={prompt:text,status:r.status,steps:r.steps};","slot.agentTask={prompt:text,status:r.status,steps:r.steps};slot.meta.evidence=evidence42(r.trace).label;")
rep("if(x.truncated)f.push('cut off');else if(x.rounds>1)f.push(x.rounds+' rounds');","if(x.truncated)f.push('cut off');else if(x.rounds>1)f.push(x.rounds+' rounds');\n  if(x.evidence)f.push(x.evidence);")
rep("/fallback|cut off|loop/.test(f)","/fallback|cut off|loop|unverified/.test(f)")
rep("""${last&&!m.streaming?`<button type="button" class="btn small" data-t40retry="${i}">${ic40('rotate-ccw')}Retry</button>`:''}</div>`:'';""",
    """${last&&!m.streaming&&m.agentTask&&/step_limit|stuck/.test(m.agentTask.status)?`<button type="button" class="btn small" data-t40cont="1">${ic40('arrow-down')}Continue</button>`:''}${last&&!m.streaming?`<button type="button" class="btn small" data-t40retry="${i}">${ic40('rotate-ccw')}Retry</button>`:''}</div>`:'';""")
rep("    if((b=q('[data-t40retry]')))return retry40();","    if((b=q('[data-t40cont]'))){const ci=$('#asst-input');ci.value='Continue from where you stopped.';grow40();return send40();}\n    if((b=q('[data-t40retry]')))return retry40();")
# ── Home + Nod tabs ──
rep('    <button class="tab" data-view="assistant">💬 Assistant</button>','    <button class="tab" data-view="home">🏠 Home</button>\n    <button class="tab" data-view="assistant">💬 Assistant</button>\n    <button class="tab" data-view="nod">🤖 Nod</button>')
rep('    <section class="view" id="view-assistant">','    <section class="view" id="view-home"><div class="wrap"><div id="home-panel"></div></div></section>\n    <section class="view" id="view-nod"><div class="wrap"><div id="nod-panel"></div></div></section>\n    <section class="view" id="view-assistant">')
rep("views:['assistant','genui',","views:['home','assistant','genui',")
rep("views:['vo','bots',","views:['nod','vo','bots',")
rep("const TAB_ESSENTIALS=['assistant',","const TAB_ESSENTIALS=['home','assistant',")
rep("const ONB_ALWAYS=['assistant',","const ONB_ALWAYS=['home','assistant',")
rep("what:'Nine tabs","what:'Ten tabs")
rep("  if(view==='hlab'){panelGuard(view,()=>hlRender());panelGuard(view,()=>evo41Render());}",
    "  if(view==='hlab'){panelGuard(view,()=>hlRender());panelGuard(view,()=>evo41Render());}\n  if(view==='home')panelGuard(view,()=>homeRender42());\n  if(view==='nod')panelGuard(view,()=>{nodRender42();if(NOD42.on&&NOD42.token&&!NODS42.ok)nodConnect42();});")
rep("  try{emo42Visit(view);}catch(_){}","  P42.view=view;\n  try{emo42Visit(view);home42Visit(view);}catch(_){}")
rep("  ONB.done=true;saveOnb();HUB39.auto=true;HUB39.slots=[];hub39Save();saveUI();applyUI();\n  go(firstVisibleTab());","  ONB.done=true;saveOnb();HUB39.auto=true;HUB39.slots=[];hub39Save();saveUI();applyUI();\n  go(tabHidden('home')?firstVisibleTab():'home');")
rep("  try{emo39Start();}catch(e){console.warn('emo39',e);}","  try{emo39Start();}catch(e){console.warn('emo39',e);}\n  try{home42Boot();orFinish42();}catch(e){console.warn('p42',e);}")
rep("  try{shell37Apply();}catch(_){}","  try{shell37Apply();}catch(_){}\n  try{side42Ensure();}catch(_){}")
rep("  nav._sig42=tabSigNow42(nav,mode);\n  tabEdges();","  {const s42=nav.querySelector('#side42');if(s42&&nav.firstChild!==s42)nav.insertBefore(s42,nav.firstChild);}\n  nav._sig42=tabSigNow42(nav,mode);\n  tabEdges();")
rep("function currentView(){\n  const v=$('.view.active');return v?v.id.replace(/^view-/,''):'';","function currentView(){\n  {const c42=P42.view&&document.getElementById('view-'+P42.view);if(c42&&c42.classList.contains('active'))return P42.view;}\n  const v=$('.view.active');return v?v.id.replace(/^view-/,''):'';")
# ── platforms UI, looks ──
rep('<div id="prov-list" style="margin-top:12px"></div>','<div id="plat42" class="plat42"></div>\n        <div id="prov-list" style="margin-top:12px"></div>')
rep("function renderProviders(){","function renderProviders(){\n  try{plat42Render();}catch(_){}")
rep("  glass:{label:'Liquid Glass',","  jet:{label:'Jet',hint:'Flat and fast: solid surfaces and hairlines, no blur. The lightest on slow devices.'},\n  contrast:{label:'High contrast',hint:'Stronger text and borders, no translucency — for bright rooms and tired eyes.'},\n  glass:{label:'Liquid Glass',")
# ── the models table is rebuilt only when what it shows changed ──
rep("  $('#mdl-count').textContent='· '+rows.length+' shown';","  $('#mdl-count').textContent='· '+rows.length+' shown';\n  {const s42=[q,rOnly,fOnly,prov,kind,mdlSort.key,mdlSort.dir,rows.length,CATALOG.length,(CATALOG_META&&CATALOG_META.fetchedAt)||'',settings.archModel,settings.buildModel].join('|');\n    if(body._s42===s42&&body.firstChild)return;body._s42=s42;}")
