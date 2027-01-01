// End to end, in jsdom with IndexedDB. Prints failures and one last line. `node it.cjs base.html` shows what was broken before.
const {boot:boot0,newIdb,dumpLs,sleep}=require('../../pw/boot.cjs');
const boot=async(...a)=>{const w=await boot0(...a);for(let i=0;i<150&&!(w.__gb&&w.eval("SPILL54.ok||IDB.mode!=='idb'"));i++)await sleep(100);await sleep(100);return w;};
const until=async fn=>{for(let i=0;i<80&&!fn();i++)await sleep(100);};
const fs=require('fs'),vm=require('vm');const f=process.argv[2],loud=process.argv[3]==='-v';let bad=0;
const ok=(n,c,x)=>{if(!c)bad++;if(!c||loud)console.log(c?'ok  ':'FAIL',n,c?'':String(JSON.stringify(x)).slice(0,400));};
const part=async(n,fn)=>{try{await fn();}catch(e){ok(n+' ran',false,String(e&&e.stack||e).slice(0,300));}};
const sse=(rows,o={})=>{const enc=new TextEncoder();let i=0;return{ok:true,status:200,headers:{get:k=>k==='content-type'?(o.type||'text/event-stream'):null},text:async()=>rows.join(''),json:async()=>JSON.parse(rows.join('')),
  body:{getReader:()=>({read:async()=>{if(i<rows.length)return{done:false,value:enc.encode(rows[i++])};if(o.die)throw new TypeError('Load failed');return{done:true};},cancel:async()=>{}})}};};
const say=(t,fin)=>'data: '+JSON.stringify({choices:[{delta:{content:t},finish_reason:fin||null}]})+'\n\n';
const no=(st,msg,h)=>({ok:false,status:st,headers:{get:k=>(h||{})[k]||null},text:async()=>JSON.stringify({error:{message:msg}})});
const mkChats=(n,p,z)=>`ACHATS=Array.from({length:${n}},(_,i)=>({id:'${p}'+i,title:'${p} '+i,msgs:[{role:'user',content:'z'.repeat(${z||800})}]}));saveAChats();`;
(async()=>{
  /* 1. downloads */
  const A=[];A.push(part('downloads',async()=>{
    const w=await boot(f,{idb:newIdb()});const E=c=>w.eval(c);
    E(`window.__d=[];downloadBlob=(n,b)=>{__d.push([n,b.size]);};go('settings');renderCrossDevice();document.querySelector('#xd-export').click();`);for(let i=0;i<60&&!E('__d.length');i++)await sleep(100);
    const d=E('__d[0]')||[];ok('the bundle is a file with a name and its contents',/^glassbox-bundle-[\d-]+\.json$/.test(d[0])&&d[1]>200,d);
    /* the bundle holds the Brain */
    E(`BRAIN.docs=[{id:'n1',name:'note',body:'keep me'}];`);await E('brainSave()');const b=await E('xdExport()');ok('Brain notes are in the bundle',/keep me/.test(JSON.stringify(b.brain||'')),Object.keys(b));
    /* no key in a backup */
    E(`TFORGE.key='tf_live_0123456789abcdefghij';saveTforge();`);const s=await E('persistCollect()');ok('a backup holds no key',!/tf_live_0123/.test(JSON.stringify(s)));
    E(`BOTS=[{id:'b1',name:'Ada'}];saveBots();`);ok('a backup holds the bots',/Ada/.test(JSON.stringify((await E('persistCollect()')).data.bots||'')));
    /* what comes back */
    E(`IDB.__n=1;`);await E(`IDB.set('wosApp:a1','<p>app</p>')`);E(`WOS.apps=[{id:'a1',name:'Mine',kind:'app'}];store.set('webos',WOS);`);
    const m=await E(`ckptTake('t','t')`);await E(`IDB.set('wosApp:a1','broken')`);await E(`ckptRestore('${m.id}')`);ok('going back to a point brings the app itself back',(await E(`IDB.get('wosApp:a1','')`))==='<p>app</p>',await E(`IDB.get('wosApp:a1','')`));
    w.close();
  }));
  /* 2. merging a backup keeps what is here */
  A.push(part('restore',async()=>{
    let idb=newIdb(),w=await boot(f,{idb});
    w.eval(`UI.hiddenTabs=['lab'];saveUI();BRAIN.docs=[{id:'f1',name:'from file',body:'F'}];OFW.docs=[{id:'df',name:'file doc',html:'F'}];store.set('ofw',OFW);store.set('prompts',['one']);`);await w.eval('brainSave()');w.eval(mkChats(90,'f'));await sleep(200);
    w.eval(`PROJECTS.push({id:'pz',name:'Other'});saveProjects();localStorage.setItem('gb.p.pz.ws',JSON.stringify({files:{'a.html':'OTHER'},entry:'a.html'}));`);
    const file=JSON.stringify(await w.eval('persistCollect()'));w.close();
    idb=newIdb();w=await boot(f,{idb});
    w.eval(`BRAIN.docs=[{id:'h1',name:'here',body:'H'}];OFW.docs=[{id:'dh',name:'here doc',html:'H'}];store.set('ofw',OFW);store.set('prompts',['one']);`);await w.eval('brainSave()');w.eval(mkChats(90,'h'));await sleep(200);
    w.eval(`UI.hiddenTabs=['metrics'];saveUI();`);w.__f=file.replace(/"hiddenTabs":\[[^\]]*\]/,'"hiddenTabs":["lab"]');await w.eval(`persistImportZipJson(__f,'merge')`);await w.eval(`persistImportZipJson(__f,'merge')`);await sleep(50);
    const br=await w.eval('IDB.get(brainKey(),null)'),of=w.eval(`store.get('ofw',{})`);
    ok('the Brain here is kept and gains the notes in the file',br.docs.length===2,br.docs.map(x=>x.id));
    ok('documents here are kept',(of.docs||[]).map(x=>x.id).sort().join()==='df,dh',(of.docs||[]).map(x=>x.id));
    ok('a list without ids is not doubled',w.eval(`store.get('prompts',[]).length`)===1,w.eval(`store.get('prompts',[]).length`));
    ok('adding a backup hides no tab here',w.eval(`store.get('ui',{}).hiddenTabs.join()`)==='metrics',w.eval(`store.get('ui',{}).hiddenTabs`));
    ok('another project comes with its work',/OTHER/.test(w.localStorage.getItem('gb.p.pz.ws')||''));
    const ls=dumpLs(w);w.close();w=await boot(f,{idb,ls});ok('all chats are there after the reload',w.eval('ACHATS.length')===180,w.eval('ACHATS.length'));w.close();
  }));
  /* 3. the ZIP that "Download everything" makes can be restored */
  A.push(part('zip',async()=>{
    const w=await boot(f,{idb:newIdb()});w.TextDecoder=TextDecoder;
    const has=w.eval(`typeof restoreRead71==='function'`);if(!has)return ok('a ZIP can be restored',false);
    const z=await w.eval(`(()=>{const u=zipBytes({'README.md':'x','workspace.json':JSON.stringify({app:'Glassbox Jet',data:{prompts:['p']}})});
      const B=(a,o)=>({size:o.length,slice:(s,e)=>B(0,o.slice(s,e)),arrayBuffer:async()=>o.slice().buffer,text:async()=>new TextDecoder().decode(o)});return restoreRead71(B(0,u));})()`);
    ok('a ZIP can be restored',z.data.prompts[0]==='p');
    w.eval(`restoreAsk71({app:'Glassbox Jet',ts:'2026-12-01T10:00:00Z',data:{assistantchats:[1,2],prompts:['q']},brain:{docs:[1]}})`);
    const t=w.eval(`document.querySelector('.overlay').textContent`);ok('it says what the file holds and offers both ways',/2 chats, 1 Brain note/.test(t)&&/Add to what is here/.test(t)&&/Replace/.test(t),t);
    w.eval(`document.querySelector('[data-r71="merge"]').click()`);await until(()=>/^Restored/.test(w.eval(`document.querySelector('#r71-say').textContent`)));ok('and adds it',w.eval(`document.querySelector('#r71-say').textContent`)==='Restored. Reloading.',w.eval(`document.querySelector('#r71-say').textContent`));w.close();
  }));
  /* 4. the phone closes the database */
  A.push(part('connection',async()=>{
    const idb=newIdb(),w=await boot(f,{idb});await w.eval(`IDB.set('k71','before')`);
    w.eval(`IDB.db.close()`);ok('a save works after the connection was closed',(await w.eval(`IDB.set('k71','after')`))!==false);
    w.eval(`IDB.db&&IDB.db.close()`);ok('and so does a read',(await w.eval(`IDB.get('k71','nothing')`))==='after',await w.eval(`IDB.get('k71','nothing')`));w.close();
  }));
  /* 5. a failed read at start does not cost the older chats */
  await Promise.all(A.splice(0));
  await part('failed read',async()=>{
    const idb=newIdb();let w=await boot(f,{idb});w.eval(mkChats(120,'a'));await sleep(200);let ls=dumpLs(w);w.close();
    const OS=require('fake-indexeddb/lib/FDBObjectStore');const P=(OS.default||OS).prototype,g=P.get;let n=0;
    P.get=function(k){if(String(k).includes('spill54:assistantchats')&&!P.calm){n++;throw Object.assign(new Error('read failed'),{name:'UnknownError'});}return g.call(this,k);};
    w=await boot(f,{idb,ls});w.eval(`ACHATS.unshift({id:'new',title:'new',msgs:[{role:'user',content:'z'.repeat(3000)}]});saveAChats();`);await sleep(200);ls=dumpLs(w);w.close();P.get=g;
    w=await boot(f,{idb,ls});ok('older chats survive a start that could not read them',n>0&&w.eval('ACHATS.length')===121,[n,w.eval('ACHATS.length')]);w.close();
  });
  /* 6. projects */
  A.push(part('projects',async()=>{
    const idb=newIdb();let w=await boot(f,{idb});w.eval(mkChats(120,'a'));w.eval(`WS.files={'index.html':'A'};wsSave();`);await sleep(150);
    const pid=w.eval(`projectCreate('Second').id`);
    /* no room: nothing moves */
    w.eval(`(()=>{const S=Storage.prototype,o=S.setItem;window.__full=true;S.setItem=function(k,v){if(window.__full&&/^gb\\.p\\./.test(k)){const e=new Error('full');e.name='QuotaExceededError';throw e;}return o.call(this,k,v);};})()`);
    await w.eval(`projectSwitch('${pid}').catch(()=>{})`);await sleep(50);w.eval(`window.__full=false;ACHATS.unshift({id:'late',title:'late',msgs:[]});saveAChats();`);await sleep(150);
    let ls=dumpLs(w);w.close();w=await boot(f,{idb,ls});
    ok('a switch that did not fit changed nothing',w.eval('ACTIVE_PROJECT')==='default'&&w.eval('ACHATS.length')===121&&w.eval(`WS.files['index.html']`)==='A',[w.eval('ACTIVE_PROJECT'),w.eval('ACHATS.length')]);
    await w.eval(`projectSwitch('${pid}')`).catch(()=>{});w.eval(`try{saveAChats();wsSave();}catch(_){}`);await sleep(150);ls=dumpLs(w);w.close();w=await boot(f,{idb,ls});
    ok('the second project starts empty, whatever the old page still wrote',w.eval('ACTIVE_PROJECT')===pid&&w.eval('ACHATS.length')===0&&w.eval(`WS.files['index.html']`)!=='A',[w.eval('ACHATS.length')]);
    w.eval(mkChats(100,'b'));await sleep(150);await w.eval(`projectSwitch('default')`).catch(()=>{});await sleep(100);ls=dumpLs(w);w.close();w=await boot(f,{idb,ls});
    ok('the first one has its own back',w.eval('ACHATS.length')===121&&!w.eval(`ACHATS.some(c=>/^b/.test(c.id))`),w.eval('ACHATS.length'));
    const all=await w.eval('persistCollect()');ok('a backup holds the other project too',!!all.others&&all.others[pid].data.assistantchats.length===100,Object.keys(all.others||{}));
    await w.eval(`projectSwitch('${pid}')`).catch(()=>{});await sleep(100);ls=dumpLs(w);w.close();w=await boot(f,{idb,ls});ok('and the second its own',w.eval('ACHATS.length')===100,w.eval('ACHATS.length'));
    w.eval(`projectDelete('${pid}')`);await sleep(200);ls=dumpLs(w);w.close();w=await boot(f,{idb,ls});ok('deleting the open project goes back to the first, whole',w.eval('ACTIVE_PROJECT')==='default'&&w.eval('ACHATS.length')===121,w.eval('ACHATS.length'));
    ls=dumpLs(w);w.close();w=await boot(f,{idb,ls});ok('the open project is not kept twice',!Object.keys(dumpLs(w)).some(k=>/^gb\.p\.default\./.test(k)),Object.keys(dumpLs(w)).filter(k=>/^gb\.p\./.test(k)));
    /* before this pass the open project shared the one long list */
    w.close();const idb2=newIdb();w=await boot(f,{idb:idb2});w.eval(mkChats(120,'o'));await sleep(150);const q=w.eval(`projectCreate('Old').id`);ls=dumpLs(w);w.close();
    ls['gb.activeProject']=JSON.stringify(q);const mt=JSON.parse(ls['gb.spill54']);delete mt.v71;ls['gb.spill54']=JSON.stringify(mt);w=await boot(f,{idb:idb2,ls});ok('a project from an older build keeps its long list',w.eval('ACHATS.length')===120,w.eval('ACHATS.length'));
    /* wipe */
    w.eval(`document.querySelector('#set-wipe').click()`);await sleep(250);ok('wipe clears the database as well',(await w.eval(`idbAll()`.replace('idbAll()',`new Promise(r=>{const o=indexedDB.open('glassbox');o.onsuccess=()=>{const t=o.result.transaction('kv').objectStore('kv').getAllKeys();t.onsuccess=()=>r(t.result.filter(k=>k!=='__probe').length);}})`)))===0);
    w.close();
  }));
  /* 7. model calls */
  A.push(part('calls',async()=>{
    const w=await boot(f,{idb:newIdb()});const E=c=>w.eval(c);w.__n=0;w.__b=[];
    E(`API_KEY='k';settings.buildModel='b/two';OPS.fallback={on:true};CATMAP.set('a/one',{id:'a/one',supported_parameters:['temperature'],pricing:{prompt:'0',completion:'0'}});`);
    const call=(o,sig)=>{w.__sig=sig;return w.eval(`streamComplete(Object.assign({model:'a/one',shortOk:true,messages:[{role:'user',content:'hello there'}]},${JSON.stringify(o||{})}),null,window.__sig,'t')`);};
    const use=fn=>{w.__n=0;w.__b=[];w.fetch=async(u,i)=>{if(!/chat\/completions|\/responses/.test(u))throw new TypeError('Failed to fetch');if(i.signal&&i.signal.aborted)throw new w.DOMException('Aborted','AbortError');w.__b.push(JSON.parse(i.body));return fn(++w.__n,JSON.parse(i.body),i);};};
    const long='This is a complete first answer that is long enough to be kept by the cache.';
    use(n=>sse([say(long.replace('first','number '+n),'stop'),'data: [DONE]\n\n']));
    const a1=(await call()).content;await call({web:{engine:'exa'}});ok('web search on asks again instead of showing the old answer',w.__n===2,w.__n);
    await call({reasoning:{effort:'high'}});ok('more effort asks again',w.__n===3,w.__n);const a2=await call();ok('the very same request is still free',w.__n===3&&a2.content===a1&&a2.cached===true,w.__n);
    /* cut answers */
    E('AUTO_CONTINUE=false;');use(n=>sse([say(long+n,'length'),'data: [DONE]\n\n']));await call({messages:[{role:'user',content:'cut?'}]});const c2=await call({messages:[{role:'user',content:'cut?'}]});
    ok('a cut answer is not served again as a whole one',w.__n===2&&c2.finishReason==='length',[w.__n,c2.finishReason]);
    /* the last line has no line end */
    use(()=>sse([say('Hi.').trimEnd()+'\n\n','data: '+JSON.stringify({choices:[{delta:{content:' Bye.'},finish_reason:'stop'}]})]));ok('a last line without a line end is read',(await call({noCache:true})).content==='Hi. Bye.');
    /* one piece */
    use(()=>sse([JSON.stringify({choices:[{message:{content:'whole'},finish_reason:'stop'}]})],{type:'application/json'}));ok('an answer in one piece is read',(await call({noCache:true}).catch(e=>({content:e.message}))).content==='whole');
    use(()=>sse([say('Streamed after all.','stop'),'data: [DONE]\n\n'],{type:'application/json'}));ok('a stream that calls itself JSON is read',(await call({noCache:true}).catch(e=>({content:e.message}))).content==='Streamed after all.');
    use(()=>sse(['<html>busy'],{type:'application/json'}));E(`settings.buildModel='a/one';`);ok('a reply that cannot be read says so in words',/could not be read/.test(await call({noCache:true}).then(()=>'',e=>e.message)));E(`settings.buildModel='b/two';`);
    /* the connection ended without a word about being done */
    use(n=>sse([say(long+n)]));await call({messages:[{role:'user',content:'open end?'}]});await call({messages:[{role:'user',content:'open end?'}]});ok('an answer that just stopped is not served again',w.__n===2,w.__n);
    /* busy once */
    use(n=>n===1?no(503,'overloaded'):sse([say('fine','stop')]));ok('a busy server is asked once more',(await call({noCache:true})).content==='fine'&&w.__b[1]&&w.__b[1].model==='a/one',w.__b.map(x=>x.model));
    /* connection that fails at once */
    use(n=>{if(n===1)throw new TypeError('Load failed');return sse([say('back','stop')]);});ok('a connection that failed at once is tried again',(await call({noCache:true})).content==='back'&&w.__b[1].model==='a/one',w.__b.map(x=>x.model));
    /* dropped half way: the second model carries on */
    const half='The first half of this answer was already written when';
    use((n,b)=>b.model==='a/one'?sse([say(half)],{die:true}):sse([say(' the connection dropped, and here is the rest.','stop')]));
    const d=await call({noCache:true});ok('a second model carries on from what had arrived',d.content===half+' the connection dropped, and here is the rest.'&&w.__b[1].messages.some(m=>m.role==='assistant'&&m.content===half),d.content);
    E(`settings.buildModel='a/one';`);const e=await call({noCache:true}).then(()=>null,e=>e);ok('without one, what arrived comes with the error',!!e&&e.partial===half&&/dropped/.test(e.message),e&&e.message);
    /* never reached */
    use(()=>{throw new TypeError('Load failed');});const u=await call({noCache:true}).then(()=>null,e=>e);ok('a request that never got there says so in words',!!u&&/Could not reach openrouter\.ai\. Check your connection/.test(u.message),u&&u.message);
    /* no signal: says so, and no free model is set aside for it */
    const on=Object.getOwnPropertyDescriptor(w.Navigator.prototype,'onLine');Object.defineProperty(w.navigator,'onLine',{value:false,configurable:true});
    E(`KL45H={};`);const q=await w.eval(`streamComplete({model:'auto/free',noCache:true,messages:[{role:'user',content:'hello'}]},null,null,'t')`).then(()=>null,e=>e);
    ok('no signal is said in words and no free model is set aside',!!q&&/offline/.test(q.message)&&!w.eval(`Object.values(KL45H).some(r=>r.cool||r.dead)`),[q&&q.message,E('JSON.stringify(KL45H)')]);delete w.navigator.onLine;
    /* offline with a second cloud model set: one plain message */
    Object.defineProperty(w.navigator,'onLine',{value:false,configurable:true});E(`settings.buildModel='b/two';`);use(()=>{throw new TypeError('Load failed');});
    const off=await call({noCache:true}).then(()=>null,e=>e);ok('offline is said once and no second model is tried',!!off&&/^This device is offline/.test(off.message)&&!/fallback/.test(off.message)&&w.__b.length===1,[off&&off.message,w.__b.length]);delete w.navigator.onLine;E(`settings.buildModel='a/one';`);
    /* the Assistant offers Continue */
    w.__half=half;w.__e=e;const sl=await w.eval(`(async()=>{const s={role:'assistant',content:__half,error:String(__e&&__e.message),err64:__e,tools:[]};await fin64Slot(s,{msgs:[s]},'q',null);return s;})()`);ok('a dropped answer can be continued in the Assistant',sl.cut==='timeout'&&sl.content===half,[sl.cut,sl.error]);
    /* refusals */
    use(()=>no(429,'slow down',{'retry-after':'90'}));const r=await call({noCache:true}).then(()=>null,e=>e);ok('a refusal says how long and what next',/^HTTP 429: slow down \(retry after 90 s\).*another model/.test(r.message),r.message);
    /* Stop during a wait */
    use(()=>no(429,'slow down',{'retry-after':'9'}));const ac=new w.AbortController(),t0=Date.now();setTimeout(()=>ac.abort(),150);const st=await call({noCache:true},ac.signal).then(()=>null,e=>e);ok('Stop works while it waits for a busy model',Date.now()-t0<7000&&/abort/i.test(st.name+st.message),[Date.now()-t0,st&&st.message]);
    /* free turns */
    const T=E(`(()=>{const p={id:'zz71',label:'zz',on:true,key:'',anonymous:true,rpm:2,base:'https://x.test',models:['m']};PROVIDERS.push(p);const real=Date.now;const s=new AbortController();for(let i=0;i<5;i++)freeSlot('zz71/m',s.signal).catch(()=>{});const t=(FREE_CALLS.zz71||[]).slice().sort((a,b)=>a-b);s.abort();return t.length+'|'+(t.length>4&&t[2]-t[0]>=59000&&t[4]-t[2]>=59000);})()`);
    ok('five calls at once each take their own turn on a 2 a minute tier',T==='5|true',T);
    /* Stop everything reaches a call that waits for its turn */
    E(`window.__p={id:'yy73',label:'yy',on:true,key:'',anonymous:true,rpm:1,base:'https://y.test',models:['m']};PROVIDERS.push(__p);CATMAP.set('yy73/m',{id:'yy73/m',_provider:'yy73'});settings.buildModel='b/two';`);use(()=>sse([say('paid','stop')]));
    E(`freeSlot('yy73/m',null)`);const wt=w.eval(`streamComplete({model:'yy73/m',noCache:true,messages:[{role:'user',content:'wait'}]},null,null,'t').then(()=>'answered',e=>'stopped')`);await sleep(150);const nb=w.__n;E(`[...FLIGHT71.values()].forEach(f=>{f.stopped=true;f.ctl.abort();})`);
    const so=await Promise.race([wt,sleep(2500).then(()=>'still waiting')]);ok('Stop everything stops a call that waits for its turn, and no other model takes over',so==='stopped'&&w.__n===nb,[so,w.__n,nb]);E(`PROVIDERS.splice(PROVIDERS.indexOf(__p),1);`);
    /* the update check */
    let heads=0,gets=0;w.fetch=async(x,i)=>{const h={get:k=>k==='etag'?'"v1"':null};if(i&&i.method==='HEAD'){heads++;return{ok:true,headers:h};}gets++;return{ok:true,headers:h,text:async()=>"const APP_BUILD='abcdef0123'"};};
    const b1=await E('upd57Served()'),b2=await E('upd57Served()'),b3=await E('upd57Served()');ok('the page is downloaded once to learn its build, then only its mark is asked for',gets===1&&b1===b2&&b3==='abcdef0123',[gets,heads]);
    w.close();
  }));
  /* 8. the service worker */
  A.push(part('worker',async()=>{
    const src=process.env.GB_OLD_SW||['/../../../sw.js','/../../../../sw.js'].map(x=>__dirname+x).find(x=>fs.existsSync(x));
    const store=new Map(),H={};const keyOf=k=>typeof k==='string'?new URL(k,'https://x.test/').href:k.url;
    const cache={add:async u=>{store.set(keyOf(u),'old page');},put:async(k,v)=>{store.set(keyOf(k),v.body);},keys:async()=>[...store.keys()].map(url=>({url})),delete:async k=>store.delete(keyOf(k))};
    let net='ok',slow=0;const fast=(fn,ms)=>setTimeout(fn,ms>=1000?ms/50:ms);
    const ctx={URL,Promise,setTimeout:fast,console,Response:{error:()=>'neterror'},caches:{open:async()=>cache,match:async k=>store.get(keyOf(k)),keys:async()=>['glassbox-shell-v2'],delete:async()=>1},
      fetch:async r=>{if(net==='off')throw new TypeError('x');if(slow)await new Promise(r=>setTimeout(r,slow));const res={ok:true,type:'basic',body:'new '+r.url,clone(){return this;}};return res;},
      self:{location:{origin:'https://x.test'},addEventListener:(n,fn)=>{H[n]=fn;},skipWaiting(){},clients:{claim(){}}}};
    vm.runInNewContext(fs.readFileSync(src,'utf8'),ctx);
    const run=(n,o)=>{const w=[];let r;const e=Object.assign({waitUntil:p=>w.push(p),respondWith:p=>{r=p;}},o);H[n](e);return{done:Promise.all(w),get r(){return r;}};};
    const nav=(u,mode)=>({request:{method:'GET',url:'https://x.test'+u,mode:mode||'navigate',headers:{has:()=>false}}});
    await run('install').done;store.set('https://x.test/?gbv=1','p');store.set('https://x.test/?gbv=2','p');store.set('https://x.test/api/proxy?url=a','secret');
    await run('activate').done;ok('old copies of the page are cleared out',![...store.keys()].some(k=>/gbv|api/.test(k)),[...store.keys()]);
    for(const v of ['a','b','c']){const x=run('fetch',nav('/?gbv='+v));await x.r;await sleep(5);}
    ok('three updates leave one page behind',[...store.keys()].filter(k=>/^https:\/\/x\.test\/(\?.*)?$/.test(k)).length===1,[...store.keys()]);
    run('fetch',nav('/api/proxy?url=b','cors'));await sleep(5);ok('replies from a provider are not kept',![...store.keys()].some(k=>/api/.test(k)));
    slow=6000;const t=Date.now(),s=await run('fetch',nav('/')).r;ok('on a stuck connection the kept page opens',Date.now()-t<4500,Date.now()-t);
    const lx=await run('fetch',nav('/linux')).r;ok('a page that was never kept is waited for, not swapped for another',/^new .*\/linux$/.test(String(lx&&lx.body||lx)),lx);slow=0;
    net='off';const o=await run('fetch',nav('/?x=1')).r;ok('offline opens the kept page',!!o&&o!=='neterror',o);
  }));
  /* 9. an update, and going back and forward (pass 73) */
  const pause=w=>{w.eval(`(()=>{const o=IDB.set;window.__let=[];IDB.set=function(k,v){if(!String(k).includes('spill54:'))return o.call(IDB,k,v);return new Promise(r=>__let.push(()=>r(o.call(IDB,k,v))));};})()`);};
  const chat=(id,t,x)=>({id,ts:'2026-12-0'+(x||1)+'T10:00:00Z',title:t,msgs:[{role:'user',content:t}]});
  A.push(part('first spill',async()=>{
    /* the page closes before the database has answered */
    const idb=newIdb(),list=JSON.stringify(Array.from({length:120},(_,i)=>({id:'c'+i,title:'c'+i,files:{'index.html':'y'.repeat(900)},entry:'index.html'})));
    let w=await boot(f,{idb});w.localStorage.setItem('gb.creations',list);w.__l=list;pause(w);w.eval('CREATIONS=JSON.parse(__l);saveCreations();CREATIONS[0].title="again";saveCreations();');const at=dumpLs(w);w.close();
    w=await boot(f,{idb,ls:at});ok('a page closed before the database has the list keeps all of it',w.eval('CREATIONS.length')===120,w.eval('CREATIONS.length'));w.close();
  }));
  A.push(part('settings put back',async()=>{
    const idb=newIdb();let w=await boot(f,{idb});w.eval(mkChats(40,'a',1500));await sleep(250);w.eval(`store.set('goldens',[{id:'gd'}]);UPD52_T=0;`);await w.eval(`upd52Snap('0000000000')`);
    w.eval(mkChats(90,'n',1500).replace('ACHATS=','ACHATS=ACHATS.concat(').replace('}));saveAChats','})));saveAChats'));await sleep(250);
    /* the button after an update, with a snapshot that has no note of the long list */
    await w.eval(`IDB.get('snap52').then(s=>{s.keys['gb.spill54']='{}';return IDB.set('snap52prev',s);})`);w.eval(`upd52Tell({mine:{},failed:[{id:'x'}],total:1,passed:0});document.querySelector('#upd52-restore').click()`);await sleep(300);
    let ls=dumpLs(w);w.close();w=await boot(f,{idb,ls});ok('putting settings back keeps every chat',w.eval('ACHATS.length')===130,w.eval('ACHATS.length'));
    /* a new build arrives in the reload that switches project */
    const pid=w.eval(`projectCreate('New').id`);await w.eval(`IDB.get('snap52prev').then(s=>{window.__s=s;})`);await w.eval(`projectSwitch('${pid}')`).catch(()=>{});await sleep(100);await w.eval(`IDB.set('snap52',__s)`);
    ls=dumpLs(w);ls['gb.build52']='"0000000000"';w.close();w=await boot(f,{idb,ls});await sleep(600);ls=dumpLs(w);w.close();w=await boot(f,{idb,ls});
    ok('an update during a project switch brings nothing over from the other project',w.eval('ACTIVE_PROJECT')===pid&&w.eval(`store.get('goldens',[]).length+ACHATS.length`)===0,[w.eval('ACHATS.length'),ls['gb.goldens']]);w.close();
  }));
  A.push(part('older build',async()=>{
    /* an older build kept 60 chats and 500 notes, and wrote that over the long lists */
    const idb=newIdb();let w=await boot(f,{idb});w.eval(mkChats(200,'s',20));w.eval(`BRAIN.docs=Array.from({length:700},(_,i)=>({id:'n'+i,name:'n'+i,body:'b',file:'n'+i+'.md',kind:'insight',tags:[],ts:nowISO(),on:true}));`);await w.eval('brainSave()');await sleep(200);
    w.eval(`ACHATS=ACHATS.filter(c=>c.id!=='s150');store.set('asstGone71',[['s150',Date.now()]]);saveAChats();`);await sleep(200);let ls=dumpLs(w);
    const cut=w.eval(`JSON.stringify([${JSON.stringify(chat('o1','from the older build',9))}].concat(ACHATS).slice(0,60))`);await w.eval(`new Promise(r=>{const o=indexedDB.open('glassbox');o.onsuccess=()=>{const s=o.result.transaction('kv','readwrite').objectStore('kv');s.put(null,'spill54:assistantchats');const b=JSON.parse(JSON.stringify(BRAIN));b.docs=[{id:'o1',name:'o',body:'b',ts:nowISO(),tags:[],kind:'insight',file:'o.md',on:true}].concat(b.docs).slice(0,500);s.put(b,brainKey());s.transaction.oncomplete=()=>{o.result.close();r();};};})`);
    w.close();ls['gb.assistantchats']=cut;ls['gb.build52']='"0000000000"';const m=JSON.parse(ls['gb.spill54']||'{}');delete m.assistantchats;ls['gb.spill54']=JSON.stringify(m);
    w=await boot(f,{idb,ls});ok('a visit to an older build costs no chat and no note',w.eval('ACHATS.length')===200&&w.eval('BRAIN.docs.length')===701,[w.eval('ACHATS.length'),w.eval('BRAIN.docs.length')]);
    ok('and a deleted chat stays deleted',!w.eval(`ACHATS.some(c=>c.id==='s150')`));w.close();
  }));
  A.push(part('database refused',async()=>{
    const idb=newIdb();let w=await boot(f,{idb});w.eval(mkChats(90,'r',900));await sleep(250);let ls=dumpLs(w);w.close();
    w=await boot(f,{ls});await sleep(1700);ok('a start without the database says that the older chats are still kept',[...w.document.querySelectorAll('.toast,#toast,#toasts')].some(t=>/did not open its storage/.test(t.textContent)));w.eval(`achatNew('made then')`);await sleep(100);ls=dumpLs(w);w.close();
    w=await boot(f,{idb,ls});ok('and the next start has them all and the new one',w.eval('ACHATS.length')===91,w.eval('ACHATS.length'));w.close();
  }));
  A.push(part('two windows',async()=>{
    const idb=newIdb();let a=await boot(f,{idb}),b=await boot(f,{idb,ls:dumpLs(a)});
    const give=(from,to,k)=>{const o=dumpLs(from);for(const x in o)to.localStorage.setItem(x,o[x]);to.dispatchEvent(new to.StorageEvent('storage',{key:k,newValue:o[k],oldValue:''}));};
    a.eval(`creationSave({title:'from A',type:'other',files:{},entry:''});saveRun({id:'ra',ts:nowISO(),prompt:'A'});`);await sleep(150);give(a,b,'gb.creations');await sleep(900);
    b.eval(`creationSave({title:'from B',type:'other',files:{},entry:''});saveRun({id:'rb',ts:nowISO(),prompt:'B'});`);await sleep(150);
    ok('a save in one window keeps what the other made',b.eval(`JSON.parse(localStorage.getItem('gb.creations')).map(c=>c.title).sort().join()`)==='from A,from B'&&b.eval(`getRuns().length`)===2,b.localStorage.getItem('gb.creations'));
    /* the other window opens another project */
    const pid=a.eval(`projectCreate('P').id`);a.eval(`WS.files={'index.html':'FIRST'};wsSave();`);await a.eval(`projectSwitch('${pid}')`).catch(()=>{});await sleep(100);
    const o=dumpLs(a);b.localStorage.clear();for(const x in o)b.localStorage.setItem(x,o[x]);b.localStorage.setItem('gb.ws',JSON.stringify({files:{'index.html':'SECOND'},entry:'index.html'}));
    b.eval(`WS.files={'index.html':'FIRST edited'};wsSave();`);await b.eval(`projectSwitch('${pid}')`).catch(()=>{});
    ok('a window of another project does not write over the open one',/SECOND/.test(b.localStorage.getItem('gb.ws'))&&/FIRST edited/.test(b.localStorage.getItem('gb.p.default.ws')||''),[b.localStorage.getItem('gb.ws'),b.localStorage.getItem('gb.p.default.ws')]);a.close();b.close();
  }));
  A.push(part('coming back from a backup',async()=>{
    const idb=newIdb();let w=await boot(f,{idb});w.eval(`ACHATS=[${JSON.stringify(chat('k1','keep'))},${JSON.stringify(chat('d1','deleted'))}];saveAChats();`);const file=JSON.stringify(await w.eval('persistCollect()')),point=await w.eval(`ckptTake('t','t')`);
    w.eval(`(()=>{const c=ACHATS.find(c=>c.id==='d1');chDrop71(c);ACHATS=ACHATS.filter(x=>x!==c);saveAChats();})()`);const pid=w.eval(`projectCreate('Later').id`);
    w.__f=file;await w.eval(`persistImportZipJson(__f,'merge')`);let ls=dumpLs(w);w.close();w=await boot(f,{idb,ls});await w.eval('chPull71()');ok('a deleted chat restored from a backup stays',w.eval(`ACHATS.some(c=>c.id==='d1')`));
    await w.eval(`ckptRestore('${point.id}')`);ls=dumpLs(w);w.close();w=await boot(f,{idb,ls});ok('going back to a point keeps projects made since',w.eval(`PROJECTS.some(p=>p.id==='${pid}')`),w.eval('PROJECTS.map(p=>p.name)'));w.close();
    /* a state file saved in another project */
    w=await boot(f,{idb:newIdb()});const q=w.eval(`projectCreate('Q').id`);ls=dumpLs(w);ls['gb.activeProject']=JSON.stringify(q);w.close();const idb3=newIdb();w=await boot(f,{idb:idb3,ls});w.eval(mkChats(90,'q'));await sleep(200);w.__s=JSON.stringify(await w.eval('stateSnapshot()'));const snap=w.__s;w.close();
    const idb4=newIdb();w=await boot(f,{idb:idb4});w.__s=snap;await w.eval(`stateImport(JSON.parse(__s),{mode:'replace'})`);await sleep(150);ls=dumpLs(w);w.close();w=await boot(f,{idb:idb4,ls});
    ok('a state file brings back all the chats of the project it was saved in',w.eval('ACTIVE_PROJECT')===q&&w.eval('ACHATS.length')===90,[w.eval('ACTIVE_PROJECT'),w.eval('ACHATS.length')]);w.close();
  }));
  A.push(part('replaced from a backup',async()=>{
    const idb=newIdb();let w=await boot(f,{idb});await sleep(200);
    const pid=w.eval(`projectCreate('Away').id`);let ls=dumpLs(w);
    await w.eval(`IDB.set(PT71_KEY,{v:1,w:2,h:2,png:'data:image/png;base64,iVBORw0KGgo=',ts:nowISO()})`);
    await w.eval(`IDB.set('eeinv.inv1',{schema:'EE/1',id:'inv1',title:'Case',runLog:[]})`);await w.eval(`IDB.set('rea:evidence',[{id:'e1',note:'seen'}])`);
    w.__o=JSON.stringify([chat('new1','new')]);w.eval(`localStorage.setItem(pKey('${pid}','assistantchats'),__o)`);
    const file=JSON.stringify(await w.eval('persistCollect()'));ok('a backup holds the painting and the investigations',/"paint71"/.test(file)&&/"eeinv\.inv1"/.test(file)&&/"rea:evidence"/.test(file));
    /* a fresh browser gets them back */
    const idb2=newIdb();let w2=await boot(f,{idb:idb2});w2.__f=file;await w2.eval(`persistImportZipJson(__f,'replace')`);
    ok('a fresh browser gets the painting back',(await w2.eval('IDB.get(PT71_KEY,null)')||{}).w===2);
    ok('and the investigations',(await w2.eval(`IDB.get('eeinv.inv1',null)`)||{}).title==='Case'&&(await w2.eval(`IDB.get('rea:evidence',[])`)).length===1);w2.close();
    /* the project that is put away has a long list in the database; the file has a short one */
    w.__l=JSON.stringify(Array.from({length:90},(_,i)=>chat('old'+i,'old')));await w.eval(`IDB.set(spillAt71('assistantchats','${pid}'),__l)`);w.eval(`(()=>{const m=spill54Meta();m[spillId71('assistantchats','${pid}')]={n:90,at:1};spill54SetMeta(m);localStorage.setItem(pKey('${pid}','assistantchats'),JSON.stringify(JSON.parse(__l).slice(0,5)));})()`);
    w.__f=file;await w.eval(`persistImportZipJson(__f,'replace')`);await sleep(150);ls=dumpLs(w);ls['gb.activeProject']=JSON.stringify(pid);
    for(const k of Object.keys(ls))if(k.startsWith('gb.p.'+pid+'.'))ls['gb.'+k.slice(('gb.p.'+pid+'.').length)]=ls[k];
    w.close();w=await boot(f,{idb,ls});await sleep(300);ok('Replace leaves none of the old list in a project that was put away',w.eval(`ACHATS.map(c=>c.id).join()`)==='new1',w.eval(`ACHATS.length+' '+ACHATS.slice(0,3).map(c=>c.id)`));w.close();
  }));
  await Promise.all(A);
  console.log(bad?bad+' FAILED':'all ok');process.exit(bad?1:0);
})();
