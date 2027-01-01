# Assistant, Compare, Council and History: nothing typed, sent or paid for is lost; old chats can be found.
before(MODULE, part('chat71.js'))
before('</head>\n<body>\n<div id="app">\n  <!-- 2,656 focusable', part('chat71.css'))   # STYLE_END matches five places in this base

# ── page ──
sub('<input id="asst-search40" type="search"', '<button type="button" class="btn small ghost" id="asst-all71" aria-haspopup="dialog">All chats</button>\n          <input id="asst-search40" type="search"')
sub('<button class="btn small ghost" id="asst-stop" hidden>', '<button type="button" id="asst-next71" aria-pressed="false" hidden>Send next</button>\n              <button class="btn small ghost" id="asst-stop" hidden>')

# ── a turn: saved when sent, one controller per chat, closed off however it ends ──
sub("async function asstSend(text){\n  const p3t=P3D.turnStart();\n  const r=await asstSend0(text);",
    "async function asstSend(text){\n"
    "  if(chBusy71(achat())){toast('Still answering. Stop it first, or wait until it is done.',3200);return;}\n"
    "  const run71={};let err71=null;\n"
    "  try{return await asstTurn71(text,run71);}\n"
    "  catch(e){err71=e;console.warn('[assistant]',e);if(!run71.c)toast('That could not be sent: '+String(e&&e.message||e),5000);}\n"
    "  finally{chRun71End(run71,err71);T40.chBack71=null;}\n}\n"
    "async function asstTurn71(text,run71){\n  const p3t=P3D.turnStart();\n  const r=await asstSend0(text,run71);")
sub("  const c=r?ACHATS.find(x=>x.msgs.includes(r)):achat();if(!c)return r;\n  const sg=ASST_ABORT&&ASST_ABORT.signal;",
    "  const c=r?ACHATS.find(x=>x.msgs.includes(r)):run71.c||achat();if(!c)return r;\n  const sg=run71.abort?run71.abort.signal:ASST_ABORT&&ASST_ABORT.signal;")
sub("    await fin64Slot(s,c,String(body||text)", "    if(chLost71(s))continue;\n    await fin64Slot(s,c,String(body||text)")
sub("async function asstSend0(text){", "async function asstSend0(text,run71){")
sub("  const cfg=asstCfg();\n  ASST_ABORT=new AbortController();\n", "  const cfg=asstCfg();\n  const ASST_ABORT=chRun71Start(c,run71);   /* pass 71: this turn's own, so Stop in one chat never stops another */\n")
sub("    if(pp.deny){toast(", "    if(pp.deny){T40.pend59=null;chBack71();toast(")
sub("  ASST_ABORT=new AbortController();fin64Resume(m,c,ASST_ABORT.signal);",
    "  const run71={};fin64Resume(m,c,chRun71Start(c,run71).signal).finally(()=>chRun71End(run71));")
sub("  const c=achat();if(!c||c.msgs.some(m=>m.streaming))return;const m=c.msgs[+b.dataset.t64cont]",
    "  const c=achat();if(!c||chBusy71(c)||c.msgs.some(m=>m.streaming))return;const m=c.msgs[+b.dataset.t64cont]")
sub("({stop:'Stopped before the end.',", "({broke:'It broke off before the end'+(m.why71?': '+esc(m.why71):'.'),lost:'The connection dropped before the end.',closed:'The page closed before the end.',stop:'Stopped before the end.',")
sub("maxTokens:cfg.maxTokens,signal:ASST_ABORT&&ASST_ABORT.signal,onWait:opts.onWait}", "maxTokens:cfg.maxTokens,signal:sg59,onWait:opts.onWait}")
sub("maxTokens:cfg.maxTokens,signal:ASST_ABORT&&ASST_ABORT.signal});\n    meta=turn40Merge(", "maxTokens:cfg.maxTokens,signal:sg59});\n    meta=turn40Merge(")
sub("function renderAsstStream(){stream42();}", "function renderAsstStream(){chLive71();stream42();}")
sub("if(send.classList.contains('stop')){if(ASST_ABORT)ASST_ABORT.abort();setTimeout(send40Sync,50);return;}", "if(send.classList.contains('stop')){chStop71(achat());return;}")
sub("  $('#asst-stop').onclick=()=>{if(ASST_ABORT)ASST_ABORT.abort();};", "  $('#asst-stop').onclick=()=>chStop71(achat());")
sub("  const run=!!(ASST_ABORT&&!ASST_ABORT.signal.aborted&&(achat()||{msgs:[]}).msgs.some(m=>m.streaming));", "  const run=chBusy71(achat());chNext71Sync(run);")

# ── one state for one broken answer (review of pass 73) ──
sub("  const pend59=att59Take();   /* pass 59: what was attached; the chat shows what was typed */\n","  const pend59=att59Take(),was71=achat();   /* pass 59: what was attached; the chat shows what was typed */\n")
sub("  const c=achat()||achatNew(text.slice(0,48));\n  if(c.title==='New chat')c.title=(pend59","  const c=(was71&&ACHATS.includes(was71)?was71:achat())||achatNew(text.slice(0,48));   /* pass 71: the chat it was typed in, also when a plugin took its time */\n  if(c.title==='New chat')c.title=(pend59")
sub("  const cfg=asstCfg();\n  const ASST_ABORT=chRun71Start(c,run71);","  const cfg=asstCfg(),mode71=asstMode();\n  const ASST_ABORT=chRun71Start(c,run71);")
for a in ["  if(asstMode().group){\n    /* The empty","  if(asstMode().agent41){\n    await swe41Turn","  if(asstMode().playbook){\n    /* Routed","  if(asstMode().harness){\n    /* An applied","  if(uc55On('assistant')&&!asstMode().moa){","  if(asstMode().cascade||asstMode().scouts){","      if(asstMode().cascade){\n        const r=","  if(asstMode().moa){\n    /* Reasoning","    const s=hlSpec(asstMode().harness);"]:
    sub(a,a.replace('asstMode()','mode71'))
sub("[{role:'system',content:asstSystem()}]","[{role:'system',content:chSys71(c)}]",3)
sub("  const cfg=asstCfg(),bot=slot.bot&&(BOTS||[]).find(b=>b.name===slot.bot.name),model=(bot&&bot.model)||cfg.model;\n","  const cfg=chCfg71(c),bot=slot.bot&&(BOTS||[]).find(b=>b.name===slot.bot.name),model=(bot&&bot.model)||cfg.model;\n")
sub("  const t0=Date.now(),cfg=asstCfg(),bot=slot.bot","  const t0=Date.now(),cfg=chCfg71(c),bot=slot.bot")
sub("{const t=String(slot.content||'').trim();if(t&&!fin64Why(t))slot.cut='stop';return;}","{const t=String(slot.content||'').trim();if(slot.whole71)return;if(t&&!fin64Why(t)){slot.cut='stop';delete slot.error;}else if(e)slot.error='stopped';return;}\n  if(slot.whole71||(e&&slot.agentTask&&slot.agentTask.more71))return;   /* pass 71: a finished layer is an answer; a broken agent run has its own Continue, and no paid summary beside it */")
# the rest of an answer that broke off: what had arrived of it stays, and what it cost is counted
sub("    let c;\n    try{c=await send(o,(a,d)=>onUpdate&&onUpdate(merge(a),d));}\n    catch(e){if(e&&e.partial){acc=merge({content:String(e.partial),finishReason:'length'});}","    let c,la71=null;\n    try{c=await send(o,(a,d)=>{la71=a;if(onUpdate)onUpdate(merge(a),d);});}\n    catch(e){const p71=String(e&&e.partial||la71&&la71.content||'');if(p71){acc=merge({content:p71,finishReason:'length',cost:e&&e.cost71});}else if(e&&e.cost71)acc.cost=(acc.cost||0)+e.cost71;")
# money: a call that broke was paid for, whichever way it broke
sub("  x.stalled='dropped';x.partial=p;return x;","  x.stalled='dropped';x.partial=p;if(e.cost71)x.cost71=e.cost71;return x;")
sub("function holdPartial71(x,err){","function holdPartial71(x,err,e2){const paid=(+(err&&err.cost71)||0)+(+(e2&&e2.cost71)||0);if(paid)x.cost71=paid;")
sub("      ' failed too: '+String(e2&&e2.message||e2)),err);","      ' failed too: '+String(e2&&e2.message||e2)),err,e2);")
sub("    if(acc&&!err){acc.fallbackFailed=","    if(acc&&!err){if(e2&&e2.cost71)acc.cost=(acc.cost||0)+e2.cost71;acc.fallbackFailed=")
sub("    }catch(e){slot.error=e.message;}\n    slot.streaming=false;saveAChats();renderAsst();\n    return slot;","    }catch(e){slot.error=e.message;chPaid71(slot,c,e);}\n    slot.streaming=false;saveAChats();renderAsst();\n    return slot;",3)
sub("    }catch(e){slot.error=(ASST_ABORT&&ASST_ABORT.signal.aborted)?'stopped':e.message;}","    }catch(e){slot.error=(ASST_ABORT&&ASST_ABORT.signal.aborted)?'stopped':e.message;chPaid71(slot,c,e);}")
sub("    slot.error=e.message;slot.err64=e;spanEnd(span,null,e);","    slot.error=e.message;slot.err64=e;chPaid71(slot,c,e);spanEnd(span,null,e);")
# ── calls made straight through streamChat (Reason Lab, Compare, Council, Transplant) are in Stop everything and keep the screen on too ──
sub("  const t0=performance.now();let acc=null,err=null;\n  try{pet58Busy(1,a);}catch(_){}","  const t0=performance.now(),f71=a&&(a._alive||a._lr48)?null:flight71(signal,a,label);let acc=null,err=null;if(f71)signal=f71.signal;\n  try{pet58Busy(1,a);}catch(_){}")
sub("performance.now()-t0);try{pet58Busy(-1,a,err);}catch(_){}}","performance.now()-t0);try{pet58Busy(-1,a,err);}catch(_){}if(f71)f71.done();}")
sub("  const all=await lr48List();let n=0;\n","  try{await Promise.race([CH_HEAL71.p,sleep(9000)]);await chOwn71();}catch(e){console.warn('[chat71] journal',e);}\n  const all=await lr48List();let n=0;\n")
sub("  const open=all.filter(r=>r.state==='interrupted').length;\n","  const open=all.filter(r=>r.state==='interrupted'&&!/^(agent:step|moa-|cascade-|scout|ultracode:|bot-|factory-)/.test(r.label||'')).length;   /* those runs have a Continue, or a Retry, of their own */\n")
# reading a picture for a chat: with the mode it was sent in, stopped by its own Stop, and paid for by that chat
sub("  const u=[...c.msgs].reverse().find(m=>m.role==='user');\n  for(const m of c.msgs)for(const id of m.ids59||[])","  const md71=asstMode(),u=[...c.msgs].reverse().find(m=>m.role==='user');\n  for(const m of c.msgs)for(const id of m.ids59||[])")
sub("  const team=att63Team(asstMode(),text,cfg),kept=att63Kept(asstMode(),team,cfg)","  const team=att63Team(md71,text,cfg),kept=att63Kept(md71,team,cfg)")
sub("null,ASST_ABORT&&ASST_ABORT.signal,'attachment');return","null,(CH_RUN71.get(c.id)||ASST_ABORT||{}).signal,'attachment');c.cost=(c.cost||0)+(acc&&acc.cost||0);return")
# a small model goes on with the picture it was asked about
sub("  let ask='';for(let i=msgs.length-1;i>=0;i--){const t=fin64Text(msgs[i]&&msgs[i].content);","  let ask='',pic71=null;for(let i=msgs.length-1;i>=0;i--){const t=fin64Text(msgs[i]&&msgs[i].content);")
sub("&&!/^(TOOL RESULTS|CONTINUE)/.test(t)){ask=t;break;}}","&&!/^(TOOL RESULTS|CONTINUE)/.test(t)){ask=t;pic71=att63(msgs[i]);break;}}")
sub("    {role:'user',content:'REQUEST:\\n'+ask+","    {...pic71,role:'user',content:'REQUEST:\\n'+ask+")
# ── tool calls the provider's own way went round every counter: not in the spend, not under the limit, not in Stop everything ──
sub("  const ctl=new AbortController();\n  /* DL_WORK, the existing","  limit71Check(req.model);const f71=flight71(req.signal,{model:req.model},'assistant');\n  const ctl=new AbortController();\n  /* DL_WORK, the existing")
sub("    const sig=req.signal&&typeof AbortSignal!=='undefined'&&AbortSignal.any?AbortSignal.any([req.signal,ctl.signal]):(req.signal||ctl.signal);\n    {const ov","    ctl.signal.addEventListener('abort',()=>f71.f.ctl.abort());const sig=f71.signal,t71=performance.now();\n    {const ov")
sub("    return{message:ch.message||{},finish:ch.finish_reason||'',usage:j.usage||null};\n  }finally{clearTimeout(timer);}","    const paid71=ntPaid71(req,ch.message||{},j.usage||null,ch.finish_reason||'',performance.now()-t71);\n    return{message:ch.message||{},finish:ch.finish_reason||'',usage:j.usage||null,cost:paid71};\n  }finally{clearTimeout(timer);f71.done();}")
sub("finishReason:r.finish,cost:r.usage&&r.usage.cost},cfg.model));","finishReason:r.finish,cost:r.cost!=null?r.cost:r.acc&&r.acc.cost!=null?r.acc.cost:r.usage&&r.usage.cost},cfg.model));slot.cost=meta.cost||0;")
sub("  const sg59=ASST_ABORT&&ASST_ABORT.signal;if(cx59On())","  const sg59=(CH_RUN71.get(c.id)||ASST_ABORT||{}).signal;if(cx59On())")
sub("    const tt0=Date.now();\n    const res=await tc41RunAll(calls.map(","    const tt0=Date.now();chMine71(c);\n    const res=await tc41RunAll(calls.map(")
sub("      const tt0=Date.now();\n      try{r=await handleToolCalls(","      const tt0=Date.now();chMine71(c);\n      try{r=await handleToolCalls(")
sub("{slot.err64=e;slot.error=String(e.message||e);slot.streaming=false;slot.t1=Date.now();return slot;}","{slot.err64=e;slot.error=String(e.message||e);c.cost=(c.cost||0)+(slot.cost||0);chPaid71(slot,c,e);slot.streaming=false;slot.t1=Date.now();return slot;}")
sub("    catch(e){if(ASST_ABORT&&ASST_ABORT.signal.aborted){slot.error='stopped';","    catch(e){if(e&&e.stopped71&&!ASST_ABORT.signal.aborted){slot.error=String(e.message||e);c.cost=(c.cost||0)+(slot.cost||0);slot.streaming=false;slot.t1=Date.now();return slot;}   /* pass 71: a reached limit is not a refusal of tools */\n      if(ASST_ABORT&&ASST_ABORT.signal.aborted){slot.error='stopped';c.cost=(c.cost||0)+(slot.cost||0);")

# ── lists: the newest copy wins, pinned chats are never the ones that go ──
sub("if(ACHATS.length>max)ACHATS.length=max;store.set('assistantchats',ACHATS);};", "chTrim71(ACHATS,max,ACHAT);chStamp71();store.set('assistantchats',ACHATS);chTold71();};")
sub("/* PURE. Pinned chats first, otherwise the existing order. */\nfunction achatOrder38(list){return (list||[]).filter(c=>c&&c.pinned).concat((list||[]).filter(c=>c&&!c.pinned));}",
    "/* PURE. Pinned chats first, then the ones used last (pass 71: a chat you go on with used to stay where it was made). */\n"
    "function achatOrder38(list){return (list||[]).filter(Boolean).sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0)||(CH_LAST71(a)>CH_LAST71(b)?-1:CH_LAST71(a)<CH_LAST71(b)?1:0));}")

# ── drafts ──
sub("function renderAsst(){\n  const th=$('#asst-thread');if(!th)return;\n", "function renderAsst(){\n  const th=$('#asst-thread');if(!th)return;\n  chDraft71Sync();chOpen71Note();\n")
sub("Math.max(44,t.scrollHeight))+'px';send40Sync();}\nasync function send40(){", "Math.max(44,t.scrollHeight))+'px';send40Sync();chDraft71Soon();}\nasync function send40(){")
sub("  bar.hidden=!T40.ctx.length;send40Sync();\n", "  bar.hidden=!T40.ctx.length;send40Sync();chDraft71Soon();\n")
sub("if(!text&&!T40.ctx.length)return;if(att59Busy())return;\n  const att=T40.ctx.slice();", "if(!text&&!T40.ctx.length)return;if(att59Busy())return;\n  if(chBusy71(achat()))return chQueue71(true);\n  const att=T40.ctx.slice();")
sub("  inp.value='';grow40();T40.stick=true;\n", "  chSent71(text,att);inp.value='';grow40();T40.stick=true;\n")
sub("ci.value='Continue from where you stopped.';grow40();return send40();}", "return ci&&chSay71('Continue from where you stopped.');}")
sub("      const inp=$('#asst-input');inp.value=s.p;grow40();send40();return;}", "      chSay71(s.p);return;}")
sub("    try{const a=await att59Read(f);const i=T40.ctx.indexOf(hold);if(i<0)continue;T40.ctx[i]=a;", "    try{const a=await att59Read(f);const l71=chAtt71List(hold),i=l71.indexOf(hold);if(i<0)continue;l71[i]=a;")
sub("    }catch(e){const i=T40.ctx.indexOf(hold);if(i>=0)T40.ctx.splice(i,1);toast((f.name||'That file')", "    }catch(e){const l71=chAtt71List(hold),i=l71.indexOf(hold);if(i>=0)l71.splice(i,1);toast((f.name||'That file')")
sub("i=T40.ctx.indexOf(hold);if(i>=0)T40.ctx[i]={id:hold.id,", "l71=chAtt71List(hold),i=l71.indexOf(hold);if(i>=0)l71[i]={id:hold.id,")
sub("  catch(e){const i=T40.ctx.indexOf(hold);if(i>=0)T40.ctx.splice(i,1);toast(name+", "  catch(e){const l71=chAtt71List(hold),i=l71.indexOf(hold);if(i>=0)l71.splice(i,1);toast(name+")
# what was attached on Home goes with the message, not with the chat that was open before
sub(".slice(0,48));renderAsst();try{renderAsstSettings();}catch(_){}\n", ".slice(0,48));const ctx71=T40.ctx;T40.ctx=[];renderAsst();T40.ctx=ctx71;try{renderAsstSettings();}catch(_){}\n")

# words put in the box from elsewhere left Send switched off until something was typed
sub("P3D.placedText(i.value);i.focus();}", "P3D.placedText(i.value);grow40();i.focus();}")
sub("const inp=$('#asst-input');if(inp){inp.value=t;inp.focus();}},120);void c;", "const inp=$('#asst-input');if(inp){inp.value=t;grow40();inp.focus();}},120);void c;")

# ── edit, retry, delete ──
sub("const r=achatRewind38(c.id,+rw.dataset.rewind38);", "const m71=c.msgs[+rw.dataset.rewind38];if(chBusy71(c))chStop71(c);const r=achatRewind38(c.id,+rw.dataset.rewind38);")
sub("if(inp){inp.value=r.text;inp.focus();}toast('Rewound", "if(inp){chEdit71(m71,r.text);inp.focus();}toast('Rewound")
sub("(before rewind)';copy.pinned=false;", "(before rewind)';copy.pinned=false;copy.msgs.forEach(m=>{if(m.streaming)chCut71(m,'stop');});")
sub("const u=c.msgs[i];c.msgs.splice(i);saveAChats();\n", "if(chBusy71(c))return;\n  const u=c.msgs[i],old71=c.msgs.splice(i).slice(1);saveAChats();\n")
sub("told59:u.told59};\n  const p=asstSend(u.content);", "told59:u.told59};\n  if(c.hold71&&u.content==='Continue from where you stopped.')agent71Cont();   /* the steps it carries on from go with it again */\n  chRetry71(c,u,old71);\n  const p=asstSend(u.content);")
sub("${asstOfferHTML(m)}", "${chAlt71HTML(m,i)}${asstOfferHTML(m)}")
sub("This cannot be undone.'))return;ACHATS=ACHATS.filter(x=>x!==c);", "This cannot be undone.'))return;chDrop71(c);ACHATS=ACHATS.filter(x=>x!==c);")

# ── find, and draw long chats quickly ──
sub("  return (list||[]).filter(c=>{const hay=((c.title||'')+' '+(c.msgs||[]).map(m=>typeof m.content==='string'?m.content:'').join(' ')).toLowerCase();return w.every(x=>hay.includes(x));});",
    "  return (list||[]).filter(c=>{const hay=chHay71(c);return w.every(x=>hay.includes(x));});")
sub("  const list=chatFind40(achatOrder38(ACHATS),T40.q);\n  return list.map(x=>{const lm=(x.msgs||[])[x.msgs.length-1];\n    return `<button class=\"asst-chat",
    "  const all71=chatFind40(achatOrder38(ACHATS),T40.q),list=innerWidth<900?all71.slice(0,20):all71;let day=''; /* a phone has every chat under All chats */\n"
    "  return list.map(x=>{const lm=(x.msgs||[])[(x.msgs||[]).length-1],h71=chHead71(x,day);day=chDay71(x);\n    return h71+`<button class=\"asst-chat")
sub("${lm&&lm.ts?' · '+ago40(lm.ts):''}</small></button>`;}).join('')", "${lm&&lm.ts?' · '+ago40(lm.ts):''}</small>${T40.q?'<small class=\"chSnip71\">'+chSnip71(x,T40.q)+'</small>':''}${chTag71(x)}</button>`;}).join('')")
sub("  const want=c.msgs.map((m,i)=>asstMsgHTML(m,i));", "  const f71=chFrom71(CH_SHOW71,c),want=c.msgs.map((m,i)=>i<f71?chSkip71(i,f71):asstMsgHTML(m,i));")
sub("  const s=$('#asst-search40');if(s)s.oninput=()=>{T40.q=s.value;$('#asst-list').innerHTML=chatList40HTML();};",
    "  const s=$('#asst-search40');let t71=0;if(s)s.oninput=()=>{T40.q=s.value;clearTimeout(t71);t71=setTimeout(()=>{$('#asst-list').innerHTML=chatList40HTML();},90);};")
sub("    ACHAT=b.dataset.id;T40.stick=true;renderAsst();};", "    chOpen71(b.dataset.id,T40.q);};")
sub("  $('#asst-new').onclick=()=>{achatNew();T40.stick=true;renderAsst();const i=$('#asst-input');if(i)i.focus();};", "  $('#asst-new').onclick=chNew71;")
sub("  renderAsstSettings();renderAsst();\n  try{init40();}", "  try{chChat71Boot();}catch(e){console.warn('chat71',e);}\n  renderAsstSettings();renderAsst();\n  try{init40();}")
# ── History ──
sub("  $('#hist-search').oninput=renderHistory;", "  $('#hist-search').oninput=chHist71Soon;")
sub(".filter(x=>!q||JSON.stringify(x).toLowerCase().includes(q))", ".filter(x=>!q||chText71(x).includes(q))")
sub("    if(b.dataset.kind==='relay')store.set('relays',getRelays().filter", "    const all71=b.dataset.kind==='relay'?getRelays():getRuns(),at71=all71.findIndex(x=>x.id===b.dataset.del);\n    if(b.dataset.kind==='relay')store.set('relays',getRelays().filter")
sub("    renderHistory();fillTransplantSources();});\n}\nfunction openHist(", "    renderHistory();fillTransplantSources();chHist71Undo(b.dataset.kind,all71[at71],at71);});\n}\nfunction openHist(")
sub("<pre class=\"out\">${esc(x.answer)}</pre></div></details>`:''}`;\n  }\n  openModal(html);", "<pre class=\"out\">${esc(x.answer)}</pre></div></details>`:''}`;\n  }\n  openModal(html+chHist71Acts(x));chHist71Wire(x);")
sub("store.set('runs',[...d.runs,...getRuns()].slice(0,150));", "store.set('runs',chJoin71(getRuns(),d.runs,150));")
sub("store.set('relays',[...d.relays,...getRelays()].slice(0,50));", "store.set('relays',chJoin71(getRelays(),d.relays,50));")
sub("store.set('lib',[...d.lib,...store.get('lib',[])]);", "store.set('lib',chJoin71(store.get('lib',[]),d.lib));")

# ── Compare and Council ──
sub("  council:{label:'Council',input:'#cn-prompt',", "  council:{label:'Council',input:'#cn-task',")
sub("'#council-out','#cmp-out','#hist-list'];", "'#council-out','#cmp-out','#hist-list','#cmp-grid','#cmp-divout','#cn-grid','#cn-synthout'];")
sub("    }catch(e){if(e.name!=='AbortError')cells[id].querySelector('[data-ans]').textContent='⚠ '+e.message;}\n", "    }catch(e){chCell71Stop(cells[id],e);}\n", 2)
sub("      cmpLast[id]=thoughtOf(acc);\n", "      cmpLast[id]=thoughtOf(acc);chCell71Acts(cells[id],id,prompt,acc.content);\n")
sub("  if(Object.keys(results).length&&!cnAbort.signal.aborted){\n    const synth=", "  if(Object.keys(results).length&&!cnAbort.signal.aborted){const write71=async()=>{\n    const synth=")
sub("      cnBrief=acc.content;$('#cn-torelay').disabled=false;\n", "      cnBrief=acc.content;$('#cn-torelay').disabled=false;chBrief71(task,synth,acc);chCell71Acts($('#cn-synthout .card'),synth,task,acc.content);\n")
sub("Synthesis failed: '+esc(e.message)+'</div>';}\n  }\n", "The brief was not finished: '+esc(e.name==='AbortError'?'you stopped it':e.message)+'. What the members said is still above.</div>';chAgain71(write71);}\n  };await write71();}\n")


# ── self-test ──
before(CASES, part('cases.js'))
after(SAB, part('sab.js'))
sub("    tk71Dark,tk71Twin,", "    "+part('exports.txt').strip()+",\n    tk71Dark,tk71Twin,")
