# CORE: storage that survives, backups that restore, calls that keep what arrived.
before(MODULE, part('core71.js'))
before('</head>\n<body>\n<div id="app">', part('core71.css'))

def cut(start, end, new):
    """replace from `start` up to (not including) the next `end`"""
    global s
    assert s.count(start) == 1, (s.count(start), start[:120])
    i = s.index(start); j = s.index(end, i)
    s = s[:i] + new + s[j:]

# ── IndexedDB comes back after the phone has closed it
cut("  async open(){if(this.db)return this.db;\n", "  async probe(){",
    "  opening:null,\n"
    "  async open(){if(this.db)return this.db;\n"
    "    if(!this.opening)this.opening=idbOpen71().then(d=>{this.db=d;this.opening=null;return d;},e=>{this.opening=null;throw e;});   /* pass 71 */\n"
    "    return this.opening;},\n")
sub("      const db=await this.open();\n      await new Promise((res,rej)=>{const t=db.transaction('kv','readwrite').objectStore('kv').put(1,'__probe');\n        t.onsuccess=()=>res();t.onerror=()=>rej(t.error);});",
    "      await idb71(db=>new Promise((res,rej)=>{const t=db.transaction('kv','readwrite').objectStore('kv').put(1,'__probe');\n        t.onsuccess=()=>res();t.onerror=()=>rej(t.error);}));")
sub("    if(this.mode==='idb'){try{const db=await this.open();\n      return await new Promise((res,rej)=>{const t=db.transaction('kv').objectStore('kv').get(k);\n        t.onsuccess=()=>res(t.result===undefined?d:t.result);t.onerror=()=>rej(t.error);});}",
    "    if(this.mode==='idb'){try{\n      return await idb71(db=>new Promise((res,rej)=>{const t=db.transaction('kv').objectStore('kv').get(k);\n        t.onsuccess=()=>res(t.result===undefined?d:t.result);t.onerror=()=>rej(t.error);}));}")
sub("    if(this.mode==='idb'){try{const db=await this.open();\n      return await new Promise((res,rej)=>{\n        /* Resolve when the TRANSACTION",
    "    if(this.mode==='idb'){try{\n      return await idb71(db=>new Promise((res,rej)=>{\n        /* Resolve when the TRANSACTION")
sub("        tx.onerror=()=>rej(tx.error||new Error('transaction failed'));\n      });}",
    "        tx.onerror=()=>rej(tx.error||new Error('transaction failed'));\n      }));}")
sub("    const db=await this.open();\n    return await new Promise((res,rej)=>{\n      let tx;try{tx=db.transaction('kv');}catch(e){return rej(e);}",
    "    return await idb71(db=>new Promise((res,rej)=>{\n      let tx;try{tx=db.transaction('kv');}catch(e){return rej(e);}")
sub("      tx.onabort=()=>rej(tx.error||new Error('read transaction aborted'));\n    });",
    "      tx.onabort=()=>rej(tx.error||new Error('read transaction aborted'));\n    }));")

# ── long lists: per project, never half read, never half written
sub("mem:{},spilled:{},dirty:{},gen:{},ok:false,hold:false};", "mem:{},spilled:{},dirty:{},gen:{},ok:false,hold:false,moving:false,bad:{},landed:{},had:{},off:null,home:false,q:Promise.resolve()};")
sub("  set(k,v){if(SPILL54.keys[k])return spill54Set(k,v);", "  set(k,v){if(SPILL54.moving)return true;   /* pass 71: another project (or a backup) is in place and the page is about to reload */\n    if(SPILL54.keys[k])return spill54Set(k,v);")
sub("  const a=Array.isArray(list)?list:[];let lo=0,hi=a.length;\n  while(lo<hi){const mid=(lo+hi+1)>>1;if(JSON.stringify(a.slice(0,mid)).length<=cap)lo=mid;else hi=mid-1;}\n  return a.slice(0,lo);",
    "  /* pass 71: adds up item by item and stops at the limit. It used to write out half the list, then a quarter … on every save. */\n"
    "  const a=Array.isArray(list)?list:[];let n=2,i=0;\n"
    "  for(;i<a.length;i++){const j=JSON.stringify(a[i]);n+=(j===undefined?4:j.length)+(i?1:0);if(n>cap)break;}\n  return a.slice(0,i);")
sub("delete SPILL54.spilled[k];const m=spill54Meta();delete m[k];spill54SetMeta(m);IDB.set('spill54:'+k,null).catch(",
    "delete SPILL54.spilled[k];delete SPILL54.bad[k];const m=spill54Meta();delete m[spillId71(k)];spill54SetMeta(m);SPILL54.q=Promise.all([SPILL54.q,IDB.set(spillAt71(k),null)]).catch(")
sub("m[k]={n:v.length,kept:head.length,at:Date.now()};", "m[spillId71(k)]={n:v.length,kept:head.length,at:Date.now()};")
sub("  IDB.set('spill54:'+k,s).then(ok=>{\n    if(ok===false&&gen===SPILL54.gen[k]){console.warn('[spill54] IndexedDB refused',k);\n      if(!plain()&&typeof",
    "  const put71=IDB.set(spillAt71(k),s).then(ok=>{\n    if(ok!==false)delete SPILL54.bad[k];\n    if(ok===false&&gen===SPILL54.gen[k]){console.warn('[spill54] IndexedDB refused',k);\n      if(!plain()&&(SPILL54.bad[k]=1)&&typeof")
sub("  }).catch(e=>{console.warn('[spill54] write',k,e);plain();});\n  return true;", "  }).catch(e=>{console.warn('[spill54] write',k,e);plain();});\n  SPILL54.q=Promise.all([SPILL54.q,put71]);\n  return true;")
sub("    const meta=spill54Meta();\n    for(const k of Object.keys(SPILL54.keys)){",
    "    const meta=spill54Meta();\n"
    "    /* pass 71: before it, every project shared one long list. The open project takes it along, once. */\n"
    "    if(!meta.v71){for(const k of Object.keys(SPILL54.keys)){const id=spillId71(k);if(id===k||!meta[k]||meta[id])continue;\n"
    "        const old=await IDB.getStrict('spill54:'+k);if(typeof old!=='string')continue;if(await IDB.set(spillAt71(k),old)===false){SPILL54.shared=1;continue;}meta[id]=Object.assign({},meta[k]);}\n"
    "      if(!SPILL54.shared)meta.v71=1;spill54SetMeta(meta);}\n"
    "    for(const k of Object.keys(SPILL54.keys)){")
sub("if(meta[k]){const f=await IDB.get('spill54:'+k,null);try{", "if(meta[spillId71(k)]){const f=await IDB.getStrict(spillAt71(k));try{")
sub("  }catch(e){console.warn('[spill54] could not load the full lists',e);return false;}",
    "  }catch(e){console.warn('[spill54] could not load the full lists',e);SPILL54.mem={};SPILL54.spilled={};return false;}   /* pass 71: nothing is trimmed or written over a list that could not be read */")
cut("async function spill71Swap(from,to){\n  const keys=", "/* How many are kept. Without IndexedDB", "")
sub("/* ── long lists belong to the project they were made in ── */\n/* The full chat, run and creation lists live in IndexedDB, and switching project used to move only the short copies, so\n   one project's chats turned up in the other. Throws when the browser cannot store the move; nothing has changed then. */\n", "")

# pass 73: a list leaves localStorage only after the database has it. The first start of this build moved every creation out at once, and
# a page closed in that moment kept the newest 48 KB and lost the rest.
sub("  const head=spill54Head(v,SPILL54.cap);\n  try{localStorage.setItem('gb.'+k,JSON.stringify(head));}catch(e){console.warn('[spill54] head',e);}\n  SPILL54.spilled[k]=1;",
    "  const head=spill54Head(v,SPILL54.cap),trim=()=>{if(SPILL54.moving)return;try{localStorage.setItem(lsKey73(k),JSON.stringify(head));}catch(e){console.warn('[spill54] head',e);}};\n"
    "  if(SPILL54.landed[k])trim();else try{localStorage.setItem(lsKey73(k),s);}catch(e){console.warn('[spill54] no room for the whole list, what was here stays until the database has it',e);}   /* pass 73 */\n  SPILL54.spilled[k]=1;")
sub("    if(ok!==false)delete SPILL54.bad[k];\n", "    if(ok!==false){delete SPILL54.bad[k];if(!SPILL54.landed[k]&&gen===SPILL54.gen[k]){SPILL54.landed[k]=1;trim();}}\n")
sub("    const ok=plain();\n    if(ok&&SPILL54.spilled[k]){delete SPILL54.spilled[k];", "    SPILL54.gen[k]=(SPILL54.gen[k]||0)+1;const ok=plain();\n    if(ok&&SPILL54.spilled[k]){delete SPILL54.spilled[k];delete SPILL54.landed[k];")
sub("  const plain=()=>{try{localStorage.setItem('gb.'+k,s);return true;}", "  if(!SPILL54.hold)had73(k,v);\n  const plain=()=>{try{localStorage.setItem(lsKey73(k),s);return true;}")
sub("SPILL54.mem[k]!=null?SPILL54.mem[k]:localStorage.getItem('gb.'+k);if(v==null)return d;", "SPILL54.mem[k]!=null?SPILL54.mem[k]:localStorage.getItem(SPILL54.home?lsKey73(k):'gb.'+k);if(v==null)return d;")
sub("return spill54Set(k,v);try{localStorage.setItem('gb.'+k,JSON.stringify(v));return true;}", "return spill54Set(k,v);try{localStorage.setItem(SPILL54.home?lsKey73(k):'gb.'+k,JSON.stringify(v));return true;}")
sub("  SPILL54.mem[k]=s;\n  if(!Array.isArray(v)||s.length<=SPILL54.cap){\n    SPILL54.gen", "  SPILL54.mem[k]=s;\n  if(!Array.isArray(v)||(s.length<=SPILL54.cap&&!(k==='assistantchats'&&v.length>60))){   /* pass 73: an older build would cut it at 60 */\n    SPILL54.gen")
# the long list is looked for whether or not its note is there (putting settings back could lose the note, and with it every older chat)
sub("    if(await IDB.probe()!=='idb')return false;\n    const meta=spill54Meta();", "    SPILL54.home=true;\n    if(await IDB.probe()!=='idb'){off73();return false;}\n    await return73();\n    const meta=spill54Meta();")
sub("if(meta[spillId71(k)]){const f=await IDB.getStrict(spillAt71(k));try{full=typeof f==='string'?JSON.parse(f):null;}catch(_){}}", "{let f=await IDB.getStrict(spillAt71(k));if(f==null&&SPILL54.shared)f=await IDB.getStrict('spill54:'+k);try{full=typeof f==='string'?JSON.parse(f):null;}catch(_){}}   /* pass 73: with or without a note */")
sub("SPILL54.spilled[k]=1;}\n    }\n    SPILL54.ok=true;", "SPILL54.spilled[k]=1;SPILL54.landed[k]=1;had73(k,full);}\n      had73(k,lsVal);\n    }\n    SPILL54.ok=true;")
sub("SPILL54.mem={};SPILL54.spilled={};return false;}", "SPILL54.mem={};SPILL54.spilled={};off73();return false;}")
# what an older build would cut is stored in the same transaction
sub("        try{tx.objectStore('kv').put(v,k);}catch(e){return rej(e);}", "        try{const st=tx.objectStore('kv');st.put(v,k);also73(k,v).forEach(x=>st.put(x[1],x[0]));}catch(e){return rej(e);}")
# an update puts back settings, not work, and not another project's
sub("upd52Lost(snap.keys,upd52Collect()):[];", "upd52Lost(snap.keys,upd52Collect()).filter(k=>lost73(k,snapPid73(snap.keys),ACTIVE_PROJECT)):[];")
sub("    let bad=0;Object.entries(s.keys).forEach(([k,v])=>{try{", "    let bad=0;const pid73=snapPid73(s.keys);Object.entries(s.keys).forEach(([k,v])=>{if(!setting73(k,pid73,ACTIVE_PROJECT))return;try{")

# ── projects
cut("  try{await spill71Swap(ACTIVE_PROJECT,pid);}catch(e){toast('Still in this project", "  paneEvent('agent','project-switch'",
    "  const prev=ACTIVE_PROJECT;\n"
    "  try{await projectMove71(pid);}catch(e){toast('Still in this project: '+(e&&e.message||e)+'. Nothing was changed. Free some space in Settings, then try again.',7000);return false;}   /* pass 71: all of it, or none of it */\n"
    "  const p=activeProject();\n")
cut("  const gone71=()=>Object.keys(SPILL54.keys)", "  return true;\n}\n\n/* ═══════════════════ TRACE VAULT",
    "  PROJECTS=PROJECTS.filter(p=>p.id!==pid);\n"
    "  const mine=ACTIVE_PROJECT===pid;\n"
    "  if(mine){ACTIVE_PROJECT='default';saveProjects();projectRestore('default');SPILL54.moving=true;}else saveProjects();\n"
    "  const gone=projectGone71(pid).catch(e=>console.warn('[projects]',e));\n"
    "  if(mine)gone.then(()=>location.reload());\n")
sub("  await bootSafeAsync(projectMigrate);\n", "  await bootSafeAsync(projectMigrate);bootSafe(projectTidy71);\n")

# ── backups
sub("async function persistCollect(){\n", "async function persistCollect(o){\n  o=Object.assign({projects:true,max:8e7},o);\n")
sub("  await backup71(out,8e7);\n  return out;", "  await backup71(out,o.max);\n  return backupMore71(out,o);")
sub("    const body=await persistCollect();          // the one", "    const body=await persistCollect({projects:false,max:4e6});   // pass 71: twelve of these are kept, so no big pictures   // the one")
sub("  if(!body||!body.data)return{ok:false,why:'its contents could not be read'};",
    "  if(!body||!body.data)return{ok:false,why:'its contents could not be read'};\n"
    "  if(body.project&&body.project!==ACTIVE_PROJECT)return{ok:false,why:'it was taken in the project “'+((PROJECTS.find(p=>p.id===body.project)||{}).name||'that is gone')+'”. Open that project first'};")
sub("  if(failed.length)toast(`Restored, but ${failed.length} item(s)", "  undead73(body.data.assistantchats);\n  await bodies71(body.idb,false,failed);                                  /* pass 71: the apps and files behind the lists come back too */\n  if(!await spill71Flush())failed.push('chats and Creations');\n  if(failed.length)toast(`Restored, but ${failed.length} item(s)")
cut("  const b=JSON.parse(text);\n  if(!b||b.app!=='Glassbox Jet')throw new Error('that is not a Glassbox Jet workspace file');", "}\nfunction wosQuotaMeter(){",
    "  return (await restore71(JSON.parse(text),mode)).groups;\n")
cut("    on('#pq-import',()=>{", "    /* Both handlers re-arm the schedule.", "    on('#pq-import',restorePick71);\n")
sub("  {id:'projects',label:'Projects & Creations',keys:['projects','creations']},", "  {id:'projects',label:'Projects, Studio & Creations',keys:['projects','creations','ws','artifacts']},")
sub("    p.keys.forEach(k=>{const v=store.get(k,null);if(v!=null)out.data[k]=v;});\n  });", "    p.keys.forEach(k=>{const v=store.get(k,null);if(v!=null)out.data[k]=/^(connx|ui|skillCtx)$/.test(k)?scrub71(v):v;});\n  });\n"
    "  if(want.has('projects'))await projectsOut71(out);\n"
    "  if(want.has('brain'))out.brain=await IDB.get(brainKey(),null);      /* pass 71: the box said Brain notes and nothing was packed */")
sub("      const b=await IDB.get('wosApp:'+a.id,'');\n      if(b)out.idb['wosApp:'+a.id]=b;\n    }\n  }\n  /* Explicit", "      const b=await IDB.get('wosApp:'+a.id,'');\n      if(b)out.idb['wosApp:'+a.id]=b;\n      const f=a.kind==='project'&&await IDB.get('wosFiles:'+a.id,null);if(f)out.idb['wosFiles:'+a.id]=f;\n    }\n  }\n  /* Explicit")
cut("  if(!bundle||bundle.app!=='Glassbox Jet')throw new Error('that is not a Glassbox Jet bundle');", "}\nfunction xdLanUrl(){",
    "  return (await restore71(bundle,mode)).groups;\n")
cut("  if(im)im.onclick=()=>{\n    const i=document.createElement('input');i.type='file';i.accept='.json,application/json';", "  const save=()=>{", "  if(im)im.onclick=restorePick71;\n")
sub("    try{await IDB.set(k,obj.idb[k]);}catch(_){failed.push(k);}", "    try{if(await IDB.set(k,obj.idb[k])===false)failed.push(k);}catch(_){failed.push(k);}")
sub("  return{ok:failed.length===0,wrote,failed,mode,\n", "  if(!await spill71Flush())failed.push('chats and Creations');\n  return{ok:failed.length===0,wrote,failed,mode,\n")
sub("toast(r&&r.ok?'Saved '+r.name:'Export failed',4200)", "toast(r&&r.ok?'Saved '+r.name+'. It holds your keys, so keep it private. Settings, Restore from a backup brings it back.':'Export failed',7000)")
sub("if(confirm('Wipe ALL local data (key, settings, history, workspace)?')){localStorage.clear();location.reload();}",
    "if(confirm('Wipe ALL local data: keys, settings, chats, Creations, Brain notes, pictures, every project and every point to go back to?\\n\\nThis cannot be undone. Downloaded local models stay.'))\n"
    "    wipe71().then(ok=>{if(ok)return location.reload();alert('Most of it is gone, but the browser would not clear its database. Close other Glassbox Jet windows and wipe again.');location.reload();});")

# pass 73: going back to a point keeps the projects made since (their work is still stored, and nothing would open it)
sub("  Object.entries(body.data).forEach(([k,v])=>{\n    try{if(store.set(k,v)===false)failed.push(k);}catch(_){failed.push(k);}",
    "  Object.entries(body.data).forEach(([k,v])=>{\n    if(k==='projects'&&Array.isArray(v))v=spill54Merge(v,PROJECTS);\n    try{if(store.set(k,v)===false)failed.push(k);}catch(_){failed.push(k);}")
sub("    if(r.ok){toast('Restored — reloading',2200);setTimeout(", "    if(r.ok){SPILL54.moving=true;toast('Restored — reloading',2200);setTimeout(")
# a state file opens in the project it was saved from, so its long lists go to that project's place
sub("  Object.keys(obj.data).forEach(k=>{\n    if(STATE_SKIP.has(k))return;", "  if(typeof obj.data.activeProject==='string'&&Array.isArray(obj.data.projects)&&obj.data.projects.some(p=>p&&p.id===obj.data.activeProject)){ACTIVE_PROJECT=obj.data.activeProject;localStorage.setItem('gb.activeProject',JSON.stringify(ACTIVE_PROJECT));}\n"
    "  Object.keys(obj.data).forEach(k=>{\n    if(STATE_SKIP.has(k)||k==='spill54')return;")
sub("  if(!await spill71Flush())failed.push('chats and Creations');\n  return{ok:failed.length===0,wrote,failed,mode,\n", "  undead73(obj.data.assistantchats);\n  if(!await spill71Flush())failed.push('chats and Creations');\n  return{ok:failed.length===0,wrote,failed,mode,\n")

# ── downloads
sub("function downloadText(n,t){downloadBlob(n,", "function downloadText(n,t,type){[n,t]=dlArgs71(n,t,type);downloadBlob(n,")
sub("[n,t]=dlArgs71(n,t,type);downloadBlob(n,new Blob([t],{type:'text/plain;charset=utf-8'}));}", "[n,t]=dlArgs71(n,t,type);downloadBlob(n,new Blob([t],{type:(type||'text/plain')+';charset=utf-8'}));}")
sub("document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);}", "document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);}   /* pass 71: an iPhone asks first, and the file was gone after two seconds */")
sub("  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},400);\n  UI.lastExport", "  a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);\n  UI.lastExport")

# ── model calls: the cache answers only the same request
sub("function rcacheGet(k,model,messages){", "function rcacheGet(k,model,messages,same){")
sub("    if(entry.model!==model||!entry.sh53)return;", "    if(entry.model!==model||!entry.sh53||(same!=null&&entry.same!==same))return;")
sub("function rcachePut(k,acc,model,messages){\n  if(!acc||!acc.content||acc.content.length<40)return;", "function rcachePut(k,acc,model,messages,same){\n  if(!acc||!acc.content||acc.content.length<40||!keepable71(acc))return;   /* pass 71: a cut or circling answer is never the answer */")
sub("    usage:acc.usage,model,ts:Date.now(),\n", "    usage:acc.usage,model,ts:Date.now(),same,annotations:acc.annotations,thought:{text:acc.text,summary:acc.summary,reasoningPlain:acc.reasoningPlain,details:acc.details},\n")
sub("?rcacheKey(model,messages,{maxTokens,temperature,response_format}):null;", "?rcacheKey(model,messages,same71(chat51)):null;   /* pass 71: web search, effort, tools and the rest count too */")
sub("    const hit=rcacheGet(_ck,model,messages);", "    const hit=rcacheGet(_ck,model,messages,same71(chat51));")
sub("      acc.elapsed=0;acc.ttft=0;acc.finishReason='stop';\n", "      Object.assign(acc,hit.thought);if(hit.annotations)acc.annotations=hit.annotations;\n      acc.elapsed=0;acc.ttft=0;acc.finishReason='stop';\n")
sub("    if(_ck)rcachePut(_ck,acc,model,messages);", "    if(_ck)rcachePut(_ck,acc,model,messages,same71(chat51));")

# ── model calls: what arrived is kept, waits can be stopped, refusals say what to do
sub("web,noCache,_hold,_view,_keepCap,_trace},onUpdate,signal,label){", "web,noCache,_hold,_hop,_view,_keepCap,_trace},onUpdate,signal,label){")
sub("  if(_hold)_hold.acc=acc;", "  if(_hop)acc.hop71=true;\n  if(_hold)_hold.acc=acc;")
sub("{model:m,messages:msgs,_hold:hold}),(x,done)=>{", "{model:m,messages:msgs,_hold:hold,_hop:true}),(x,done)=>{")
sub("    throw new Error('HTTP '+res.status+': '+String(msg).slice(0,260));}", "    throw new Error(httpSays71(res.status,msg,{after:+(res.headers&&res.headers.get&&res.headers.get('retry-after'))||0,keyed:!_prov||!!_prov.key,name:_prov?String(_prov.label||_prov.id).split(' — ')[0]:route.local?'the local server':'OpenRouter'}));}")
sub("  const reader=noStream?null:res.body.getReader();", "  const whole71=noStream||/^application\\/json/i.test(String(res.headers&&res.headers.get&&res.headers.get('content-type')||''));   /* pass 71: some servers answer in one piece whatever was asked */\n  /* pass 73: and some say JSON while they stream after all */\n  const text73=whole71&&!noStream?await res.text():null,sse73=text73!=null&&/^\\s*(data:|event:|id:|:)/.test(text73);let fed73=false;\n  const reader=sse73?{read:async()=>fed73?{done:true}:(fed73=true,{done:false,value:new TextEncoder().encode(text73)}),cancel:async()=>{}}:whole71?null:res.body.getReader();")
sub("  if(noStream){\n    const j=await res.json();", "  if(whole71&&!sse73){\n    let j=null;try{j=text73!=null?JSON.parse(text73):await res.json();}catch(e){if(signal&&signal.aborted)throw e;throw new Error('The reply from '+(route.provider||'the model')+' could not be read. Send it again, or pick another model.');}")
sub("  if(route.local&&LOCALCFG.stallSeconds>0){\n    watchdog=", "  if(reader&&route.local&&LOCALCFG.stallSeconds>0){\n    watchdog=")
sub("    const {value,done}=await reader.read();if(done)break;\n    buf+=dec.decode(value,{stream:true});",
    "    const {value,done}=await reader.read();\n    if(done){if(!acc.finishReason)acc.open73=true;if(!buf.trim())break;buf+=dec.decode()+'\\n';}   /* pass 71: a last line with no line end still counts */\n    else buf+=dec.decode(value,{stream:true});")
sub("throw new Error(j.error.message||'stream error');\n      if(j.usage)", "throw new Error(String(j.error.message||(typeof j.error==='string'&&j.error)||'stream error'));\n      if(j.usage)")
sub("    const [u,init]=mk(body);res=await fetch(u,Object.assign({},init,{signal:init.signal||signal}));", "    const [u,init]=mk(body);res=await send71(u,Object.assign({},init,{signal:init.signal||signal}),route,acc);")
cut("    if(res.status===429&&tries<2&&!(signal&&signal.aborted)){", "    break;\n  }\n  return{res,body,text};",
    "    const wait=again71(res.status,+(res.headers&&res.headers.get&&res.headers.get('retry-after')),tries,acc&&acc.hop71);\n"
    "    if(wait){await nap71(wait,signal);continue;}                         /* pass 71: Stop works during the wait; a busy server (502, 503, 504) is asked once more */\n")
sub("      const p=last&&String(last.content||'');if(p)err.partial=p;throw err;}\n    throw e;", "      const p=last&&String(last.content||'');if(p)err.partial=p;throw err;}\n    if(!(signal&&signal.aborted)){const d=dropped71(e,last);if(d)throw d;}\n    throw e;")
sub("  const partial=(acc&&(thoughtOf(acc)||acc.content))||'';\n  spanEnd(span,acc,err||new Error('produced too little to use'));", "  const partial=(acc&&(thoughtOf(acc)||acc.content))||'',kept71=carry71(opts,err);\n  spanEnd(span,acc,err||new Error('produced too little to use'));")
sub("  if(partial.trim())msgs.push({role:'user',content:\n", "  if(kept71)msgs.push({role:'assistant',content:kept71},{role:'user',content:kl45Continue(kept71)});   /* pass 71: the second model carries on, it does not start again */\n  else if(partial.trim())msgs.push({role:'user',content:\n")
sub("    const acc2=await streamCompleteOnce({...opts,model:target,messages:msgs},onUpdate,signal,label);\n",
    "    const acc2=await streamCompleteOnce({...opts,model:target,messages:msgs},kept71&&onUpdate?(x,d)=>onUpdate(Object.assign({},x,{content:kl45Join(kept71,String(x&&x.content||''))}),d):onUpdate,signal,label);\n"
    "    if(kept71)acc2.content=kl45Join(kept71,acc2.content);\n")
sub("    throw new Error((err?String(err.message||err):'the first model produced too little')+' — and the fallback to '+target+\n      ' failed too: '+String(e2&&e2.message||e2));",
    "    throw holdPartial71(new Error((err?String(err.message||err):'the first model produced too little')+' — and the fallback to '+target+\n      ' failed too: '+String(e2&&e2.message||e2)),err);")

sub("  return finish();\n  }finally{\n    if(watchdog){clearInterval(watchdog);watchdog=null;}", "  return finish();\n  }catch(e){                                                              /* pass 71: the last words before a break are shown and kept too */\n    if(onUpdate&&!finished&&acc.content){finished=true;try{onUpdate(acc,false);}catch(_){}}\n    throw e;\n  }finally{\n    if(watchdog){clearInterval(watchdog);watchdog=null;}")

# pass 73: without a signal a second cloud model cannot answer either, and the message said so twice
sub("  const unreachable=!!(tr&&!tr.local&&!tr.provider&&!API_KEY);", "  const unreachable=!!(tr&&!tr.local&&((!tr.provider&&!API_KEY)||(err&&err.off71&&!onDev72(target))));")

# ── free tiers: each call takes its own turn
sub("  const wait=freeSlotWait(ts,p.rpm,Date.now());\n  if(wait>0){\n", "  const wait=freeSlotWait(ts,p.rpm,Date.now()),turn=Date.now()+wait;ts.push(turn);   /* pass 71: the turn is taken before waiting, or five waiting calls all go at once */\n  if(wait>0){\n")
sub("    await new Promise((res,rej)=>{const t=setTimeout(res,wait);\n      if(signal)signal.addEventListener('abort',()=>{clearTimeout(t);rej(new DOMException('Aborted','AbortError'));},{once:true});});\n  }\n  ts.push(Date.now());while(ts.length>20)ts.shift();",
    "    const fl=flight71(signal,{model},'waiting for a turn');                 /* pass 73: “Stop everything” reaches a call that is still waiting */\n    try{await nap71(wait,fl.signal);}catch(e){const i=ts.indexOf(turn);if(i>=0)ts.splice(i,1);if(fl.f.stopped)try{e.stopped71=true;}catch(_){}throw e;}finally{fl.done();}\n  }\n  while(ts.length>20)ts.shift();")
sub("  const t=setInterval(()=>{const q=Date.now()-st.last;\n", "  const t=setInterval(()=>{if(st.held)return;const q=Date.now()-st.last;\n")
sub("  return{tick(){st.first=true;st.last=Date.now();},", "  return{hold(v){st.held=v;st.last=Date.now();},tick(){st.first=true;st.last=Date.now();},")
sub("      await freeSlot(m,ctl.signal);\n", "      w.hold(true);await freeSlot(m,ctl.signal);w.hold(false);            /* pass 71: waiting for a turn is not the model being silent */\n")

sub("      const v=kl45Verdict(why,Date.now());kl45Mark(m,v);\n", "      if(e&&e.off71&&!partial)throw e;                                    /* pass 71: no signal is not the models' fault, so none of them is set aside for it */\n      const v=kl45Verdict(why,Date.now());kl45Mark(m,v);\n")

# ── a picture of the preview comes from the preview
sub("      if(!e.data||!e.data.__gbPreview||e.data.type!=='shot')return;", "      if(e.source!==fr.contentWindow||!e.data||!e.data.__gbPreview||e.data.type!=='shot')return;")
sub("      if(!d||!d.__gbPreview||d.id!==id)return;\n      done=true;", "      if(e.source!==frame.contentWindow||!d||!d.__gbPreview||d.id!==id)return;\n      done=true;")

# ── the update check asks for a few bytes, not for the whole app
sub("  try{const r=await fetch(upd57SelfUrl(location),{cache:'no-store',signal:deadline(DL_API)});const t=await r.text();\n    const m=/const APP_BUILD='([0-9a-f]{8,})'/.exec(t);return m?m[1]:'';}catch(_){return'';}",
    "  try{\n"
    "    /* pass 71: the page is 7 MB and this ran every time the app was opened again. Its version mark is asked for first. */\n"
    "    const u=upd57SelfUrl(location);let was={};try{was=JSON.parse(localStorage.getItem('gb.upd71')||'{}')||{};}catch(_){}\n"
    "    if(was.mark&&was.build)try{const h=await fetch(u,{method:'HEAD',cache:'no-store',signal:deadline(DL_PROBE)});if(h.ok&&mark71(h.headers)===was.mark)return was.build;}catch(_){}\n"
    "    const r=await fetch(u,{cache:'no-store',signal:deadline(DL_API)});const t=await r.text();\n"
    "    const m=/const APP_BUILD='([0-9a-f]{8,})'/.exec(t),b=m?m[1]:'';\n"
    "    if(b&&mark71(r.headers))try{localStorage.setItem('gb.upd71',JSON.stringify({mark:mark71(r.headers),build:b}));}catch(e){console.warn('[upd71] the version mark was not kept',e);}\n"
    "    return b;}catch(_){return'';}")

before(CASES, part('cases.js'))
after(SAB, part('sab.js'))
sub("    tk71Dark,tk71Twin,", "    "+part('exports.txt').strip()+",\n    tk71Dark,tk71Twin,")
