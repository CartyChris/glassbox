# Agents: runs that survive, stops that stop, spending that counts.
before(MODULE, part('agents71.js'))
HEAD_END='</style>\n</head>\n<body>\n<div id="app">'
sub(HEAD_END, '</style>\n' + part('agents71.css') + HEAD_END[len('</style>\n'):])

# ── what a call cost ──
sub("    acc.cost=acc.cost!=null?acc.cost:estCostRaw(acc,model);addSpend(acc.cost);",
    "    acc.cost=acc.cost!=null?acc.cost:cost71(acc,model,messages);acc._done71=true;addSpend(acc.cost);")
sub("    throw e;\n  }finally{\n    if(watchdog)", "    cost71Lost(acc,model,messages,e);throw e;\n  }finally{\n    if(watchdog)")   # core's step adds the catch
sub("  const u=acc&&acc.usage;if(!u)return;\n  if(typeof RS!==", "  const u=acc&&(acc.usage||acc.use71);if(!u)return;\n  if(typeof RS!==")
sub("let SESSION_SPEND=0;\n", "let SESSION_SPEND=spend71Read();\n")
sub("if(c==null||isNaN(c))return; SESSION_SPEND+=c;", "if(c==null||isNaN(c))return; SESSION_SPEND+=c;spend71Keep();")
sub("$('#set-resetspend').onclick=()=>{SESSION_SPEND=0;", "$('#set-resetspend').onclick=()=>{SESSION_SPEND=0;spend71Keep();")
sub("  const opts_noCache=noCache;\n", "  const opts_noCache=noCache;\n  limit71Check(model);\n")
sub("      if(relayAbort)relayAbort.abort();\n", "      guard71Stop(trip);\n")
sub("    acc2.fellBackFrom=primaryModel;\n    spanEnd(span2,acc2);\n", "    acc2.fellBackFrom=primaryModel;\n    spanEnd(span2,acc2);\n    {const first71=(err&&err.cost71)||(acc&&acc.cost)||0;if(first71)acc2.cost=(acc2.cost||0)+first71;}   // the attempt that failed was paid for too\n")

# ── every call can be stopped; the screen stays on ──
sub("  const _dl=callDeadline(signal,_loc60?", "  const _f71=flight71(signal,opts,label),_dl=callDeadline(_f71.signal,_loc60?")
sub("_dl.got));err.stalled=_dl.why;", "_dl.got));err.stalled=_dl.why;err.cost71=e&&e.cost71;")
sub("    throw e;\n  }finally{_dl.done();if(_w60)_w60();}", "    if(_f71.f.stopped&&e)try{e.stopped71=true;}catch(_){}\n    throw e;\n  }finally{_f71.done();_dl.done();if(_w60)_w60();}")
sub("  if(signal&&signal.aborted){spanEnd(span,acc,err);throw err||new Error('aborted');}", "  if((signal&&signal.aborted)||(err&&err.stopped71)){spanEnd(span,acc,err);throw err||new Error('aborted');}")
sub("""  if(typeof RS!=='undefined'&&RS&&!RS.done&&RS.rounds)
    out.push({icon""", """  if(typeof RS!=='undefined'&&RS&&!RS.done&&RS.rounds&&relayAbort)
    out.push({icon""")
sub("""(TRIG.seen||0)+' event(s) seen'});
  }
  return out;""", """(TRIG.seen||0)+' event(s) seen'});
  }
  return out.concat(running71());""")
i = s.index("${run.length?run.map(r=>\n      `<div class=\"lx-line info\">")
j = s.index("appears here.</p>'}", i)
s = s[:i] + "${run71HTML(run)}" + s[j + len("appears here.</p>'}"):]
sub("""id="set-resetspend">Reset session spend</button></div>""", """id="set-resetspend">Reset session spend</button>
          <label class="chip"><input type="checkbox" id="set-awake71" style="margin:0"> Keep the screen on while a model is working</label></div>
        <p class="help">A phone that locks drops the connection, and with it the answer being written.</p>""")

# ── relay ──
sub("""      <div class="card" id="relay-statuscard" style="display:none">""", """      <div id="relay-back71"></div>
      <div class="card" id="relay-statuscard" style="display:none">""")
sub("""          <div class="hud" id="relay-hud"></div>""", """          <div class="hud" id="relay-hud"></div>
          <button type="button" class="btn ghost" id="relay-stop71" hidden>■ Stop</button>""")
sub("$('#relay-reset').onclick=resetRelay;", "$('#relay-reset').onclick=relayReset71;")
i = s.index("      resetRelay();RS=j;RS.done=false;\n")
j = s.index("      toast('Session resumed", i)
s = s[:i] + "      if(relayAbort)throw new Error('a relay is running. Stop it first, then load the file');\n      relayShow71(relayFrom71(j));\n" + s[j:]
sub("const setPhase=(p,s)=>{", "const setPhase=(p,s)=>{relayLive71();")
sub("+stat('spent',money(RS.spent))+stat('errors'", "+stat('spent',money(RS.spent)+' of $'+(+$('#relay-cap').value).toFixed(2))+stat('errors'")
sub("  if(!raw&&!a.summary)return toast('This run captured no reasoning to pass on');\n", "  if(!raw&&!a.summary)return toast('This run captured no reasoning to pass on');\n  if(relayAbort)return toast('A relay is already running. Stop it first.',3000);\n")
sub("  catch(e){if(e.name!=='AbortError'){toast('Relay error: '+e.message,6000);setPhase('⚠ Error',e.message);}}\n", "  catch(e){relayFail71(e);}\n")
sub("  const task=$('#relay-task').value.trim();if(!task)return toast('Describe the task');\n", "  const task=$('#relay-task').value.trim();if(!task)return toast('Describe the task');\n  if(relayAbort)return toast('A relay is already running. Stop it first.',3000);\n")
sub("    await architectPlan();\n    if(RS.directorPause)await waitForDirector();\n    await runCycles();\n  }catch(e){if(e.name!=='AbortError'){toast('Relay error: '+e.message,6000);setPhase('⚠ Error',e.message);}else setPhase('Stopped','aborted');}",
    "    relayFocus71();relayKeep71('running');\n    await architectPlan();relayKeep71('running');\n    if(RS.directorPause)await waitForDirector();\n    await runCycles();\n  }catch(e){relayFail71(e);}")
sub("    RS.done=false;RS.cycleStart=RS.rounds.length;\n", "    RS.done=false;RS.cycleStart=RS.keep71!=null?RS.keep71:RS.rounds.length;RS.keep71=null;RS.step71='build';\n")
sub("      await relayRound();\n      if(loop.on&&!RS.done){", "      await relayRound();relayKeep71('running');\n      if(loop.on&&!RS.done){")
sub("    if(!RS.done){setPhase('Stopped',loop.on", "    if(relayAbort.signal.aborted&&!RS.done)throw new DOMException('stopped','AbortError');\n    if(!RS.done){setPhase('Stopped',loop.on")
sub("async function architectEvolve(){\n", "async function architectEvolve(){\n  RS.step71='evolve';\n")
sub("  RS.brief=acc.content;\n", "  RS.brief=acc.content;RS.step71='build';\n")
sub("  if(RS)saveRelay(RS);\n", "  if(RS){saveRelay(RS);relayKeep71(RS.done&&(!RS.evolve||RS.cycle>=RS.maxCycles)?'done':'stopped');}\n")
i = s.index("  if(RS&&Object.keys(WS.files||{}).length){\n    const last=RS.rounds[RS.rounds.length-1];\n    creationSave(")
j = s.index("    renderCreations&&renderCreations();\n  }\n", i) + len("    renderCreations&&renderCreations();\n  }\n")
s = s[:i] + "  if(RS)relayFile71();\n" + s[j:]
sub("  if(ACTIVE_TASK&&ACTIVE_TASK.satisfied==null)askSatisfied(ACTIVE_TASK);\n  relayAbort=null;\n", "  if(ACTIVE_TASK&&ACTIVE_TASK.satisfied==null&&!RELAY71.after&&RS&&RS.rounds.length&&!RS.cut71)askSatisfied(ACTIVE_TASK);\n  relayEnd71();\n")
sub("  if(!RS)return;\n  RS.perf={...RS.perf,rounds:RS.rounds.length+1};\n", "  if(!RS||relayAbort)return;\n  if(relayBudgetLeft()<=0)return toast(relayCapSays71(),6000);\n  if(!RS.brief)return relayContinue71();\n  RS.perf={...RS.perf,rounds:Math.max(RS.perf.rounds||0,RS.rounds.length+1)};\n")
sub("  try{await relayRound();}catch(e){if(e.name!=='AbortError')toast('Error: '+e.message,5000);}\n", "  relayFocus71();\n  try{await relayRound();}catch(e){relayFail71(e);}\n")
sub("await waitForDirector();await runCycles();}\n    catch(e){if(e.name!=='AbortError')toast('Error: '+e.message,5000);}", "await waitForDirector();await runCycles();}\n    catch(e){relayFail71(e);}")
sub("    if(relayAbort)return toast('Wait for the current run to finish');\n", "    if(relayAbort)return toast('Wait for the current run to finish');\n    if(relayBudgetLeft()<=0)return toast(relayCapSays71(),6000);\n")
sub("  const call=advisorCall(adv,overrideCap);\n", "  const call=advisorCall(adv,relayCap71(overrideCap!=null?overrideCap:adv.cap)),key71='adv '+label;\n")
sub("    (a,d)=>{if(el)renderAdvisorCard(el,adv,call.plan,a,d,label);},relayAbort.signal,label);\n  relaySpend(estCost(acc,adv.model));",
    "    (a,d)=>{relayTick71(key71,a,adv.model);if(el)renderAdvisorCard(el,adv,call.plan,a,d,label);},relayAbort.signal,label).catch(e=>relayCut71(key71,e));\n  RELAY71.live.delete(key71);relaySpend(estCost(acc,adv.model));")
sub("  const cap=capOverride!=null?capOverride:(+OPS.builderCap||0.25);\n", "  const cap=relayCap71(capOverride!=null?capOverride:(+OPS.builderCap||0.25)),key71=label||model;\n")
sub("    (a,d)=>{if(el)el.innerHTML=`<div class=\"mini\">${esc(label||model)} building", "    (a,d)=>{relayTick71(key71,a,model);if(el)el.innerHTML=`<div class=\"mini\">${esc(label||model)} building")
sub("    relayAbort.signal,label||'Builder output');\n  relaySpend(estCost(acc,model));\n", "    relayAbort.signal,label||'Builder output').catch(e=>relayCut71(key71,e));\n  RELAY71.live.delete(key71);relaySpend(estCost(acc,model));\n")
sub("async function relayRound(){\n", "async function relayRound(){\n  RS.par71=1;\n")
sub("    const n=Math.max(2,Math.min(5,OPS.vote.n||3));\n", "    const n=Math.max(2,Math.min(5,OPS.vote.n||3));RS.par71=n;\n")
sub("    const models=tourModels.slice(0,RS.tour);\n", "    const models=tourModels.slice(0,RS.tour);RS.par71=models.length;\n")
sub("  setPhase(`🐝 Swarm round ${rn}`,`${members.length} builders", "  RS.par71=members.length;setPhase(`🐝 Swarm round ${rn}`,`${members.length} builders")
sub("  // ---- specialist sub-agents patch their own dimension ----\n", "  // ---- specialist sub-agents patch their own dimension ----\n  RS.par71=1;\n")

# ── history ──
sub("  renderHistory();fillTransplantSources();\n}\nfunction saveRelay(r){\n  const rs=getRelays();\n  rs.unshift({",
    "  if(currentView()==='history')renderHistory();fillTransplantSources();\n}\nfunction saveRelay(r){\n  const rs=getRelays().filter(x=>x.id!==r.id);\n  rs.unshift({perf:r.perf,projType:r.projType,studio:r.studio,cap71:r.cap71,baseTask:r.baseTask,")
sub("  store.set('relays',rs.slice(0,50));renderHistory();\n", "  store.set('relays',relayTrim71(rs.slice(0,50),SPILL54.ok&&!SPILL54.hold?1e7:1.5e6));if(currentView()==='history')renderHistory();\n")
sub("creations:1},cap:49152", "creations:1,relays:1},cap:49152")
sub("const BACKUP71=['assistantchats',", "const BACKUP71=['relays','factoryq','bots','bmsgs','loops','monitors','flow53','assistantchats',")
sub("""data-studio="${x.id}">🛠 Load result</button>""", """data-studio="${x.id}">🛠 Load result</button>${hist71Acts(x)}""")
sub("""<button class="btn ghost small" data-open="${x.id}" data-kind="run">View</button>""", """<button class="btn ghost small" data-open="${x.id}" data-kind="run">View</button>${hist71Acts(x)}""")

# ── software factory ──
i = s.index("/* ── The tick ──")
j = s.index("function factoryStart(){", i)
s = s[:i] + "/* The tick, and everything one station does, is factoryTick in the pass 71 block. */\n" + s[j:]
sub("    null,null,'factory-program')", "    null,fcSig71(),'factory-program')")
sub("    null,null,'factory-slices')", "    null,fcSig71(),'factory-slices')")
sub("null,null,'factory-review')", "null,fcSig71(),'factory-review')")
sub("  }catch(e){spanEnd(span,null,e);\n    return{verdict:'fail',blocking:[{what:'review failed'", "  }catch(e){spanEnd(span,null,e);if(e&&e.cost71){it.cost+=e.cost71;FACTORY.spent+=e.cost71;}\n    return{verdict:'fail',blocking:[{what:'review failed'")
sub("  if(FACTORY_TIMER)clearInterval(FACTORY_TIMER);FACTORY_TIMER=null;\n", "  if(FACTORY_TIMER)clearInterval(FACTORY_TIMER);FACTORY_TIMER=null;\n  if(FC71.ctl)FC71.ctl.abort();fcSync71();\n")
sub("FACTORY.on=true;saveFactory();\n", "FACTORY.on=true;FACTORY.win71=CH_WIN71;saveFactory();fcSync71();\n")
sub("\n  if(FACTORY.on)factoryStart();\n","\n  if(FACTORY.on)fcBoot71().catch(e=>console.warn('[factory]',e));\n")
sub("costPerShip:shipped.length?FACTORY.spent/shipped.length:0", "costPerShip:shipped.length?(FACTORY.spent+(+FACTORY.before71||0))/shipped.length:0")
sub("    ${FACTORY.simulate?'':' · <b>simulation off</b> (lower RAM)'}</p>`\n", "    ${FACTORY.simulate?'':' · <b>simulation off</b> (lower RAM)'}</p>`\n    +(FACTORY.spent>=FACTORY.budget?'<p class=\"help bad\">The cap is reached, so nothing runs. Raise the cap above, or start a new count.</p>':'')\n    +(FACTORY.spent>0?'<p><button type=\"button\" class=\"btn small ghost\" id=\"fc71-zero\">Start a new count</button></p>':'')\n")
sub("FACTORY_Q.length?FACTORY_Q.slice(0,12).map(it=>{", "FACTORY_Q.length?fcShown71().map(it=>{")
i = s.index("        ${it.state==='awaiting'?`<button class=\"btn small fc-approve\"")
j = s.index("\n", i)
s = s[:i] + "        ${fcActs71(it)}" + s[j:]
sub("${esc(FACTORY_STATIONS[s].label)}</span>`).join('')}</div>\n      ${it.artifacts.program?`<details><summary>", "${esc(FACTORY_STATIONS[s].label)}</span>`).join('')}</div>${fcSays71(it)}\n      ${it.artifacts.program&&it.artifacts.program.callstack?`<details${it.wait71==='approve'&&it.station==='program'?' open':''}><summary>")
sub("await factoryTick();$('#fc-step')", "await factoryTick(true);$('#fc-step')")
sub("  $('#fc-line').addEventListener('click',e=>{\n", "  $('#fc-state').addEventListener('click',e=>{if(!e.target.closest('#fc71-zero'))return;FACTORY.before71=(+FACTORY.before71||0)+FACTORY.spent;FACTORY.spent=0;saveFactory();renderFactory();toast('Counting from $0. The cap is $'+(+FACTORY.budget).toFixed(2)+'.',2600);});\n  $('#fc-line').addEventListener('click',e=>{\n    const f71=e.target.closest('[data-fc71]');if(f71)return fcDo71(f71.dataset.fc71,f71.dataset.id);\n")
sub("      it.artifacts[it.station]=it.artifacts[it.station]||'approved by you';\n", "      fcApprove71(it);\n")

# ── bots ──
sub("  let turn=0,done=false,cost=0;\n  const max=", "  let turn=0,done=false,cost=0,fails71=0,why71='';\n  const max=")
sub("    const b=team[turn%team.length];turn++;\n    if(onStep)onStep(`${b.name} (${b.role}) is thinking…`);\n", "    /* a full round in which nobody could answer will not get better by asking again */\n    if(fails71>=team.length){why71='nobody on the team could answer, see the last messages';break;}\n    const b=team[turn%team.length],t71=Date.now(),m71=b.model||settings.buildModel;turn++;fails71++;\n    if(onStep)onStep(`${b.name} (${b.role}) is thinking… turn ${turn} of ${max}, ${cash(cost)} so far`);\n")
sub("      if(!j||!j.message){botMsg(b.name,'ALL','(no usable reply)','error');continue;}\n", "      botAudit({botId:b.id,botName:b.name,model:acc.freeModel||m71,tried:[m71],ms:Date.now()-t71,cost:acc.cost||0,outChars:String(acc.content||'').length,ok:!!(j&&j.message),error:j&&j.message?undefined:'no usable reply'});\n      if(!j||!j.message){botMsg(b.name,'ALL','(no usable reply)','error');continue;}\n      fails71=0;\n")
sub("      if(e.name==='AbortError')break;\n      botMsg(b.name,'ALL','(failed: '+e.message+')','error');\n", "      cost+=e.cost71||0;\n      if(e.name==='AbortError'||BOT_ABORT.signal.aborted){why71='stopped by you';break;}\n      botAudit({botId:b.id,botName:b.name,model:m71,tried:[m71],ms:Date.now()-t71,cost:e.cost71||0,ok:false,error:String(e.message||e)});\n      botMsg(b.name,'ALL','(failed: '+e.message+')','error');\n")
sub("  return{ok:true,turns:turn,done,cost};", "  return{ok:true,turns:turn,done,cost,stopped:why71};")
sub("${r.done?' · goal marked met':''}", "${r.done?' · goal marked met':r.stopped?' · '+r.stopped:''}")
sub("toast('Stopping after this turn',2000);", "toast('Stopped',1800);")
sub("    const b=botByName(name);if(!b)continue;\n    if(onStep)onStep(`${b.name} is answering…`);\n", "    if(!CALL.on)break;\n    const b=botByName(name);if(!b)continue;\n    if(onStep)onStep(`${b.name} is answering…`);\n    const t71=Date.now(),m71=b.model||settings.buildModel;\n")
sub("        null,null,'call:'+b.name);\n      const said=(acc.content||'').trim();\n", "        null,CALL71.ctl&&CALL71.ctl.signal,'call:'+b.name);\n      botAudit({botId:b.id,botName:b.name,model:acc.freeModel||m71,tried:[m71],ms:Date.now()-t71,cost:acc.cost||0,outChars:String(acc.content||'').length,ok:true});\n      const said=(acc.content||'').trim();\n")
sub("    }catch(e){\n      CALL.log.push({who:b.name,text:'(could not answer: '", "    }catch(e){\n      if(!CALL.on)break;\n      CALL.log.push({who:b.name,text:'(could not answer: '")
sub("    CALL.on=true;CALL.log=[];assignVoices();", "    CALL.on=true;CALL.log=[];CALL71.ctl=new AbortController();assignVoices();")
sub("  $('#call-end').onclick=()=>{CALL.on=false;\n", "  $('#call-end').onclick=()=>{CALL.on=false;if(CALL71.ctl)CALL71.ctl.abort();\n")

# ── Ultracode: the last call is kept for the answer, and a stopped ending still hands over the parts ──
sub("    if(calls>=maxCalls)throw new Error('Ultracode stopped at its '+maxCalls+'-call limit');\n    if(cap&&cost>=cap)throw new Error('Ultracode stopped at its $'+cap+' limit');\n",
    "    const no71=t=>{const e=new Error(t);e.cost71=cost;throw e;};\n    if(uc71Left(calls,maxCalls,lab)<=0)no71('Ultracode stopped at its '+maxCalls+'-call limit');\n    if(cap&&cost>=cap)no71('Ultracode stopped at its $'+cap+' limit');\n")
sub("extra||{}),upd||(()=>{}),o.signal,'ultracode:'+lab);\n", "extra||{}),upd||(()=>{}),o.signal,'ultracode:'+lab).catch(e=>{cost+=(e&&e.cost71)||0;try{e.cost71=cost;}catch(_){}throw e;});\n")
sub("Now write the one complete answer.'}]),'synthesis',o.onUpdate);", "Now write the one complete answer.'}]),'synthesis',o.onUpdate).catch(e=>{if(o.signal&&o.signal.aborted)throw e;\n      note('synthesis',{error:String(e.message||e)});return{content:'_The parts could not be put together ('+String(e.message||e)+'), so here is each one as it was written._\\n\\n'+body};});")

# ── Mixture of Agents: a finished layer is an answer ──
sub("      if(!asm.count)throw new Error('no member produced an answer in layer '+L);", "      if(!asm.count){const e71=outs.find(o=>o&&o.error);throw new Error(signal&&signal.aborted?'stopped':'no member produced an answer in layer '+L+(e71?': '+e71.error:''));}")
sub("          return{model:m.model,role:m.role,text:'',reasoning:'',error:e.message};}\n", "          cost+=(e&&e.cost71)||0;return{model:m.model,role:m.role,text:'',reasoning:'',error:e.message};}\n")
sub("    return{ok:false,error:e.message,cost};\n  }\n}\n\n/* ═══════════════════ CONSENSUS-MARGIN", "    if(e&&e.cost71)cost+=e.cost71;\n    if(draft)return{ok:true,partial:true,answer:draft,history,cost,layers,decider,proposers:props,error:signal&&signal.aborted?'stopped':e.message};   // layers already paid for\n    return{ok:false,error:e.message,cost};\n  }\n}\n\n/* ═══════════════════ CONSENSUS-MARGIN")
sub("    if(r.ok){slot.content=r.answer;slot.cost=r.cost;c.cost=(c.cost||0)+(r.cost||0);}\n    else slot.error=r.error;\n", "    slot.cost=r.cost;c.cost=(c.cost||0)+(r.cost||0);\n    if(r.ok){slot.content=r.answer;if(r.partial){slot.whole71=r.history.length;slot.error='This is the answer from layer '+r.history.length+' of '+r.layers+'. The next layer did not finish. '+(r.error==='stopped'?'You stopped it.':relayWhy71(r.error));}else delete slot.whole71;}\n    else slot.error=r.error;\n")
sub("      if(step.phase==='aggregate'){slot.content=step.text;\n","      if(step.phase==='aggregate'){slot.content=step.text;slot.whole71=step.layer;\n")

# ── agent mode ──
sub("    catch(e){status='error';trace.push({step,error:String(e.message||e)});break;}\n    calls++;", "    catch(e){cost+=(e&&e.cost71)||0;if(opt.budget)opt.budget.spend((e&&e.cost71)||0);status=opt.signal&&opt.signal.aborted?'aborted':'error';trace.push({step,error:String(e.message||e)});break;}\n    calls++;")
sub("prevOk42=rec.ok!==false;opt.onStep&&opt.onStep(rec);\n", "prevOk42=rec.ok!==false;opt.onStep&&opt.onStep(rec);opt.onSave&&opt.onSave({trace,vfs,cost});\n")
sub("    const r=await swe41Run({prompt:carryPrompt42(c,text),files:c.vfs41||{},domain:'chat'},{signal,history:hist,\n", "    const r=await swe41Run({prompt:carryPrompt42(c,text),files:c.vfs41||{},domain:'chat'},{signal,history:hist,onSave:s71=>agent71Save(c,slot,text,s71),\n")
sub("    slot.agentTask={prompt:text,status:r.status,steps:r.steps};", "    slot.agentTask={prompt:text,status:r.status,steps:r.steps};agent71End(c,slot,r,k71);")
sub("  const think=[];\n  try{\n    const r=await swe41Run({","  const think=[],k71=c.carry42||'';if(k71){c.live71=k71;slot.agentTask={prompt:text,status:'interrupted',steps:0,more71:true};}   // what it carries on from is not lost if this breaks before its first step\n  try{\n    const r=await swe41Run({")
sub("{signal,history:hist,onSave:s71=>agent71Save(c,slot,text,s71),\n","{signal,model:chCfg71(c).model,onMine:()=>chMine71(c),history:hist,onSave:s71=>agent71Save(c,slot,text,s71,k71),\n")
sub("      rec.calls=act.calls.map(c=>({tool:c.tool,args:c.args}));\n","      rec.calls=act.calls.map(c=>({tool:c.tool,args:c.args}));if(opt.onMine)opt.onMine();\n")
sub(":((r.trace[r.trace.length-1]||{}).error||r.status);", ":relayWhy71((r.trace[r.trace.length-1]||{}).error||r.status);")
sub("m.agentTask&&/step_limit|stuck/.test(m.agentTask.status)?", "m.agentTask&&(m.agentTask.more71||/step_limit|stuck/.test(m.agentTask.status))?")
sub("if((b=q('[data-t40cont]'))){const ci=", "if((b=q('[data-t40cont]'))){agent71Cont();const ci=")

# ── Cascade, Scouts, bots and subagents: Stop reaches every call, and what broke is counted ──
sub("  const t0=performance.now();let cost=0;\n  const span=spanStart('cascade'","  const t0=performance.now();let cost=0;\n  const span=spanStart('cascade'")
sub("    catch(e){return'';}};\n  const texts=(await Promise.all(Array.from({length:n},sample))).filter(t=>t.trim());","    catch(e){cost+=(e&&e.cost71)||0;return'';}};\n  const texts=(await Promise.all(Array.from({length:n},sample))).filter(t=>t.trim());\n  if(o.signal&&o.signal.aborted){const e=new DOMException('stopped','AbortError');e.cost71=cost;spanEnd(span,null,e);throw e;}")
sub("    catch(e){answer=answer||('The escalation failed: '+e.message);}\n","    catch(e){cost+=(e&&e.cost71)||0;if(!answer||(o.signal&&o.signal.aborted)){try{e.cost71=cost;}catch(_){}spanEnd(span,null,e);throw e;}   /* pass 71: an error is not the answer */\n      dec.why+='. The stronger model did not finish ('+relayWhy71(e).slice(0,120)+'), so this is the answer most of them gave';}\n")
sub("  const span=spanStart('scouts','agent',{model,writer});let cost=0;\n","  const span=spanStart('scouts','agent',{model,writer});let cost=0;\n  const pay71=e=>{cost+=(e&&e.cost71)||0;try{e.cost71=cost;}catch(_){}spanEnd(span,null,e);throw e;},call71=x=>streamComplete(x,null,opts.signal,'scout-tools').then(a=>{cost+=a.cost||0;return a;},e=>{cost+=(e&&e.cost71)||0;throw e;});\n")
sub("    {role:'user',content:String(question)}]},null,opts.signal,'scouts-plan');","    {role:'user',content:String(question)}]},null,opts.signal,'scouts-plan').catch(pay71);")
sub("opts.onUpdate||null,opts.signal,'scouts-single');","opts.onUpdate||null,opts.signal,'scouts-single').catch(pay71);")
sub("    opts.onUpdate||null,opts.signal,'scouts-writer');","    opts.onUpdate||null,opts.signal,'scouts-writer').catch(pay71);")
sub("{model,tools,maxSteps:4,system:sys,verify:false});","{model,tools,maxSteps:4,system:sys,verify:false,complete:call71});   /* pass 71: these calls could not be stopped and were not in the cost */\n        if(opts.signal&&opts.signal.aborted)throw new DOMException('stopped','AbortError');")
sub("null,opts.signal,'scout-'+(i+1));cost+=a.cost||0;","null,opts.signal,'scout-'+(i+1)).catch(e=>{cost+=(e&&e.cost71)||0;throw e;});cost+=a.cost||0;")
sub("  if(opts.onStep)opts.onStep({phase:'scouted',scouts});\n","  if(opts.signal&&opts.signal.aborted)pay71(new DOMException('stopped','AbortError'));\n  if(opts.onStep)opts.onStep({phase:'scouted',scouts});\n")
sub("  if(!good.length)throw new Error('Ultracode: every worker failed'+(work[0]&&work[0].error?' ('+work[0].error+')':''));","  if(!good.length){const e=new Error('Ultracode: every worker failed'+(work[0]&&work[0].error?' ('+work[0].error+')':''));e.cost71=cost;throw e;}")
sub("  const tried=[];\n  const t0=Date.now();\n  for(let i=0;i<chain.length;i++){","  const tried=[];\n  const t0=Date.now();let paid71=0;\n  for(let i=0;i<chain.length;i++){")
sub("      if(!content)throw new Error('empty answer');\n      const run=botAudit({","      if(!content){const e=new Error('empty answer');e.cost71=acc.cost||0;throw e;}\n      acc.cost=(acc.cost||0)+paid71;\n      const run=botAudit({")
sub("    }catch(e){\n      if(signal&&signal.aborted){\n        botAudit({botId:b.id,botName:b.name,model,tried,ms:Date.now()-t0,ok:false,error:'stopped'});\n        return{ok:false,error:'stopped'};","    }catch(e){\n      paid71+=(e&&e.cost71)||0;\n      if(signal&&signal.aborted){\n        botAudit({botId:b.id,botName:b.name,model,tried,ms:Date.now()-t0,cost:paid71,ok:false,error:'stopped'});\n        return{ok:false,error:'stopped',cost:paid71};")
sub("        const run=botAudit({botId:b.id,botName:b.name,model,tried,ms:Date.now()-t0,ok:false,\n          error:String(e.message||e)});\n        return{ok:false,error:String(e.message||e),runId:run.id,tried};","        const run=botAudit({botId:b.id,botName:b.name,model,tried,ms:Date.now()-t0,cost:paid71,ok:false,\n          error:String(e.message||e)});\n        return{ok:false,error:String(e.message||e),runId:run.id,tried,cost:paid71};")
sub("    }else{Object.assign(slot,{error:r.error,runId:r.runId,","    }else{if(r.cost){slot.cost=r.cost;c.cost=(c.cost||0)+r.cost;}Object.assign(slot,{error:r.error,runId:r.runId,")
sub("  const t0=Date.now(),steps=[];let cost=0,answer='';\n  TC41.depth++;","  const t0=Date.now(),steps=[],sig71=ORCH41.signal||(ASST_ABORT?ASST_ABORT.signal:undefined);let cost=0,answer='';   /* pass 71: the Stop of the chat that asked */\n  TC41.depth++;")
sub("null,ORCH41.signal||(typeof ASST_ABORT!=='undefined'&&ASST_ABORT?ASST_ABORT.signal:undefined),'subagent:'+ag.name)","null,sig71,'subagent:'+ag.name)",2)

# a plan that could not be read, and a helper that broke, were paid for too
for end in ["  return j;\n}","  return (j&&j.slices)||null;\n}"]:
    sub("catch(__){return null;}}\n  it.cost+=acc.cost||0;FACTORY.spent+=acc.cost||0;\n"+end,"catch(__){}}\n  it.cost+=acc.cost||0;FACTORY.spent+=acc.cost||0;if(!j)return null;\n"+end)
sub("    catch(e){answers.push({q,a:'(the helper could not answer: '","    catch(e){relayLost71(e);if(relayAbort&&relayAbort.signal.aborted)throw e;answers.push({q,a:'(the helper could not answer: '")

# ── activity record ──
i = s.index("    const keep=RUNS53.filter(r=>r.status!=='running')")
j = s.index("\n", i)
s = s[:i] + "    const keep=hub71Keep(RUNS53,HUB53.keep);" + s[j:]
sub("  hub53Tell('step',r,st);return st;\n", "  hub53Tell('step',r,st);hub71Soon();return st;\n")

# ── YOLO, checkpoints, autoresearch, Ultrathink, research-plan-implement: a Stop, and nothing thrown away ──
sub("  let spent=0,history=[],artifact='',done=false;\n", "  let spent=0,history=[],artifact='',done=false,bad71=0;\n")
sub("      if(!j){say('round-bad',{round:r});history.push({action:'(unparseable round)',steps:[]});continue;}\n", "      if(!j){say('round-bad',{round:r});history.push({action:'(unparseable round)',steps:[]});if(++bad71>=3){say('stopped',{why:'three replies in a row could not be read'});break;}continue;}\n      bad71=0;\n")
sub("      say('did',{round:r,action:j.action,cost:acc.cost||0,spent});\n", "      say('did',{round:r,action:j.action,cost:acc.cost||0,spent});yolo71Keep({objective,artifact,spent,rounds:history.length});\n")
sub("    return{ok:false,error:e.message,artifact,history,spent};\n  }finally{YOLO_RUNNING=false;}", "    spent+=(e&&e.cost71)||0;\n    return{ok:false,error:signal&&signal.aborted?'stopped':e.message,artifact,history,spent};\n  }finally{YOLO_RUNNING=false;}")
sub("    $('#sk-yolo').disabled=true;$('#sk-yolo').textContent='Running…';\n", "    const s71=stopBtn71($('#sk-yolo'),'YOLO run');\n")
sub("    const r=await yoloRun(t,{model:$('#sk-model').value.trim()||settings.buildModel,graphId:g,\n", "    const r=await yoloRun(t,{model:$('#sk-model').value.trim()||settings.buildModel,graphId:g,signal:s71.signal,\n")
sub("        if(s.phase==='done')line(`  ✔ objective met", "        if(s.phase==='round-bad')line(`  ✗ round ${s.round}: the reply could not be read`);\n        if(s.phase==='done')line(`  ✔ objective met")
sub("    $('#sk-yolo').disabled=false;$('#sk-yolo').textContent='🚀 YOLO run';\n    if(!r.ok){line('✗ '+r.error);return;}\n", "    s71.end();yolo71Show(r,r.ok&&r.done?'Finished.':'As far as it got.');\n    if(!r.ok){line('✗ '+r.error+(r.artifact?'. What it made is below.':''));return;}\n")
sub("    if(r.artifact)$('#sk-yolo-out').innerHTML=`<textarea rows=\"12\">${esc(r.artifact)}</textarea>`;\n", "")
sub("    $('#as-run').disabled=true;$('#as-run').textContent='Running…';\n", "    const s71=stopBtn71($('#as-run'),'Run with checkpoints');\n")
sub("      rounds:ASSIST.drops,graphId:g,\n", "      rounds:ASSIST.drops,graphId:g,signal:s71.signal,\n")
sub("    $('#as-run').disabled=false;$('#as-run').textContent='▶ Run with checkpoints';\n    if(!r.ok){line('✗ '+r.error,'bad');return;}\n    line(`✔ ${r.localRounds}", "    s71.end();\n    if(!r.ok){line('✗ '+(s71.signal.aborted?'stopped':r.error)+(r.work?'. What was written so far is below.':''),'bad');if(!r.work)return;}\n    else line(`✔ ${r.localRounds}")
sub("    $('#rsi-go').disabled=true;$('#rsi-go').textContent='Running…';\n", "    const s71=stopBtn71($('#rsi-go'),'Autoresearch');RSI71=s71.signal;\n")
sub("    $('#rsi-go').disabled=false;$('#rsi-go').textContent='▶ Run autoresearch';\n", "    s71.end();RSI71=null;\n")
sub("change(s) kept.`:('✗ '+r.error);", "change(s) kept${s71.signal.aborted?', stopped early':''}.`:('✗ '+r.error);")
sub("let RSI_RUNNING=false;", "let RSI_RUNNING=false,RSI71=null;")
sub("null,null,'rsi-eval')", "null,RSI71,'rsi-eval')")
sub("      const p=await rsiPropose(null,results);\n", "      if(RSI71&&RSI71.aborted)break;\n      const p=await rsiPropose(null,results);\n      if(RSI71&&RSI71.aborted)break;\n")
sub("      const prev=OPS[p.key];\n      setOPS(", "      const prev=OPS[p.key];store.set('rsi71',{key:p.key,prev});\n      setOPS(")
sub("      else{setOPS(Object.assign({},OPS,{[p.key]:prev}));}", "      else{setOPS(Object.assign({},OPS,{[p.key]:prev}));}store.set('rsi71',{});")
sub("async function ultrathink(task,model,onStep){", "async function ultrathink(task,model,onStep,signal){")
sub("      onStep?a=>onStep(a):null,null,'ultrathink');", "      onStep?a=>onStep(a):null,signal||null,'ultrathink');")
sub("    go.disabled=true;$('#ut-live').textContent='thinking", "    const s71=stopBtn71(go,'Ultrathink');$('#ut-live').textContent='thinking")
sub("      a=>{$('#ut-live').textContent=(thoughtOf(a)||a.content||'').slice(-200);});\n    go.disabled=false;", "      a=>{$('#ut-live').textContent=(thoughtOf(a)||a.content||'').slice(-200);},s71.signal);\n    s71.end();if(s71.signal.aborted)r.error='stopped';")
sub("    b.disabled=true;b.textContent='Running…';\n    const g=GRAPH_ACTIVE||(GRAPHS[0]&&GRAPHS[0].id);\n    const res=await rpiRun(r.id,b.dataset.phase,{graphId:g});\n    b.disabled=false;\n", "    const s71=stopBtn71(b,RPI_PHASES[b.dataset.phase].label);\n    const g=GRAPH_ACTIVE||(GRAPHS[0]&&GRAPHS[0].id);\n    const res=await rpiRun(r.id,b.dataset.phase,{graphId:g,signal:s71.signal});\n    s71.end();if(s71.signal.aborted){toast('Stopped',1800);return;}\n")

# ── start-up ──
sub("  bootSafe(actInit);bootSafe(initEE);\n", "  bootSafe(actInit);bootSafe(initEE);\n  bootSafeAsync(agents71Boot);\n")

exec(part('cases.py')) if (d/'cases.py').exists() else None
sub("    tk71Dark,tk71Twin,", "    "+part('exports.txt').strip()+",\n    tk71Dark,tk71Twin,")
