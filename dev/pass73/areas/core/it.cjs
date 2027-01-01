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
    w.eval(`BRAIN.docs=[{id:'f1',name:'from file',body:'F'}];OFW.docs=[{id:'df',name:'file doc',html:'F'}];store.set('ofw',OFW);store.set('prompts',['one']);`);await w.eval('brainSave()');w.eval(mkChats(90,'f'));await sleep(200);
    w.eval(`PROJECTS.push({id:'pz',name:'Other'});saveProjects();localStorage.setItem('gb.p.pz.ws',JSON.stringify({files:{'a.html':'OTHER'},entry:'a.html'}));`);
    const file=JSON.stringify(await w.eval('persistCollect()'));w.close();
    idb=newIdb();w=await boot(f,{idb});
    w.eval(`BRAIN.docs=[{id:'h1',name:'here',body:'H'}];OFW.docs=[{id:'dh',name:'here doc',html:'H'}];store.set('ofw',OFW);store.set('prompts',['one']);`);await w.eval('brainSave()');w.eval(mkChats(90,'h'));await sleep(200);
    w.__f=file;await w.eval(`persistImportZipJson(__f,'merge')`);await w.eval(`persistImportZipJson(__f,'merge')`);await sleep(50);
    const br=await w.eval('IDB.get(brainKey(),null)'),of=w.eval(`store.get('ofw',{})`);
    ok('the Brain here is kept and gains the notes in the file',br.docs.length===2,br.docs.map(x=>x.id));
    ok('documents here are kept',(of.docs||[]).map(x=>x.id).sort().join()==='df,dh',(of.docs||[]).map(x=>x.id));
    ok('a list without ids is not doubled',w.eval(`store.get('prompts',[]).length`)===1,w.eval(`store.get('prompts',[]).length`));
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
    /* the Assistant offers Continue */
    w.__half=half;w.__e=e;const sl=await w.eval(`(async()=>{const s={role:'assistant',content:__half,error:String(__e&&__e.message),err64:__e,tools:[]};await fin64Slot(s,{msgs:[s]},'q',null);return s;})()`);ok('a dropped answer can be continued in the Assistant',sl.cut==='timeout'&&sl.content===half,[sl.cut,sl.error]);
    /* refusals */
    use(()=>no(429,'slow down',{'retry-after':'90'}));const r=await call({noCache:true}).then(()=>null,e=>e);ok('a refusal says how long and what next',/^HTTP 429: slow down \(retry after 90 s\).*another model/.test(r.message),r.message);
    /* Stop during a wait */
    use(()=>no(429,'slow down',{'retry-after':'9'}));const ac=new w.AbortController(),t0=Date.now();setTimeout(()=>ac.abort(),150);const st=await call({noCache:true},ac.signal).then(()=>null,e=>e);ok('Stop works while it waits for a busy model',Date.now()-t0<7000&&/abort/i.test(st.name+st.message),[Date.now()-t0,st&&st.message]);
    /* free turns */
    const T=E(`(()=>{const p={id:'zz71',label:'zz',on:true,key:'',anonymous:true,rpm:2,base:'https://x.test',models:['m']};PROVIDERS.push(p);const real=Date.now;const s=new AbortController();for(let i=0;i<5;i++)freeSlot('zz71/m',s.signal).catch(()=>{});const t=(FREE_CALLS.zz71||[]).slice().sort((a,b)=>a-b);s.abort();return t.length+'|'+(t.length>4&&t[2]-t[0]>=59000&&t[4]-t[2]>=59000);})()`);
    ok('five calls at once each take their own turn on a 2 a minute tier',T==='5|true',T);
    /* the update check */
    let heads=0,gets=0;w.fetch=async(x,i)=>{const h={get:k=>k==='etag'?'"v1"':null};if(i&&i.method==='HEAD'){heads++;return{ok:true,headers:h};}gets++;return{ok:true,headers:h,text:async()=>"const APP_BUILD='abcdef0123'"};};
    const b1=await E('upd57Served()'),b2=await E('upd57Served()'),b3=await E('upd57Served()');ok('the page is downloaded once to learn its build, then only its mark is asked for',gets===1&&b1===b2&&b3==='abcdef0123',[gets,heads]);
    w.close();
  }));
  /* 8. the service worker */
  A.push(part('worker',async()=>{
    const src=process.env.GB_OLD_SW||__dirname+'/../../../../sw.js';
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
    slow=6000;const t=Date.now(),s=await run('fetch',nav('/')).r;ok('on a stuck connection the kept page opens',Date.now()-t<4500,Date.now()-t);slow=0;
    net='off';const o=await run('fetch',nav('/?x=1')).r;ok('offline opens the kept page',!!o&&o!=='neterror',o);
  }));
  await Promise.all(A);
  console.log(bad?bad+' FAILED':'all ok');process.exit(bad?1:0);
})();
