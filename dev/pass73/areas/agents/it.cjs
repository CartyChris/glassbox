// Agents, end to end: node it.cjs <file> [only]. Prints failures and one last line. VERBOSE=1 prints every check.
const {boot:boot0,newIdb,dumpLs,sleep}=require('../../pw/boot.cjs');const f=process.argv[2],only=process.argv[3];let bad=0;const failed=[];
const ok=(n,c,x)=>{if(!c){bad++;failed.push(n);console.log('FAIL',n,JSON.stringify(x===undefined?'':x));}else if(process.env.VERBOSE)console.log('ok  ',n);};
const sse=(w,text,o,signal)=>{   // a streamed reply; o.usage, o.hang (writes, then waits for ever), o.break (writes, then the connection drops)
  const enc=new TextEncoder(),line=j=>enc.encode('data: '+JSON.stringify(j)+'\n\n'),q=[];
  for(let i=0;i<text.length;i+=4000)q.push(line({choices:[{delta:{content:text.slice(i,i+4000)}}]}));
  if(!o.hang&&!o.break){q.push(line(Object.assign({choices:[{delta:{},finish_reason:'stop'}]},o.usage===null?{}:{usage:o.usage||{prompt_tokens:1000,completion_tokens:1000}})));q.push(enc.encode('data: [DONE]\n\n'));}
  const gone=()=>new w.DOMException('The user aborted a request.','AbortError');
  return{ok:true,status:200,headers:{get:()=>null},body:{getReader:()=>({cancel(){},read:()=>new Promise((res,rej)=>{
    if(signal&&signal.aborted)return rej(gone());if(signal)signal.addEventListener('abort',()=>rej(gone()),{once:true});
    setTimeout(()=>{if(q.length)return res({value:q.shift(),done:false});if(o.break)return rej(new w.TypeError('Load failed'));if(!o.hang)res({done:true});},1);})})}};};
const MODELS=`REMOTE=['t/arch','t/build','t/rev'].map(id=>({id,name:id,context_length:200000,pricing:{prompt:'0.000001',completion:'0.00001'},top_provider:{max_completion_tokens:64000},supported_parameters:['temperature','max_tokens','response_format']}));API_KEY='test';settings.archModel='t/arch';settings.buildModel='t/build';mergeCatalog();OPS.rcache=false;OPS.fallback={on:false};AUTO_CONTINUE=false;FREE.on=true;ACHATS=[];`;
const until=async(fn,ms=30000)=>{for(let t=Date.now();Date.now()-t<ms;){try{if(await fn())return true;}catch(_){}await sleep(25);}return false;};
/* boot, then wait for the page's own start-up to be over (it takes longer when several pages share the processor) */
const boot=async(a,b)=>{const w=await boot0(a,b);await until(()=>w.eval("!!(pickers.relayBuild&&TIMERS.has('agentBar'))"),25000);await until(()=>w.eval("TIMERS.has('run71')"),700);await sleep(300);return w;};
const start=async o=>{const w=await boot(f,o);w.calls=[];w.reply=()=>({text:'ok'});
  w.fetch=(url,a)=>{if(!/chat\/completions|\/responses/.test(String(url)))return Promise.reject(new w.TypeError('Failed to fetch'));
    const b=JSON.parse(a.body),c={body:b,signal:a.signal,all:JSON.stringify(b.messages||b.input)};w.calls.push(c);
    if(a.signal&&a.signal.aborted)return Promise.reject(new w.DOMException('aborted','AbortError'));
    const r=w.reply(c,w.calls.length);if(r.fail)return Promise.reject(new w.TypeError('Load failed'));if(r.http)return Promise.resolve({ok:false,status:r.http,headers:{get:()=>null},text:async()=>'{"error":{"message":"bad key"}}'});
    if(b.stream===false){const j={choices:[{message:{role:'assistant',content:r.text},finish_reason:'stop'}],usage:{prompt_tokens:1000,completion_tokens:1000}};   // tool calls the provider's own way come in one piece
      return new Promise((res,rej)=>{if(a.signal)a.signal.addEventListener('abort',()=>rej(new w.DOMException('aborted','AbortError')));if(!r.hang)setTimeout(()=>res({ok:true,status:200,headers:{get:()=>null},text:async()=>JSON.stringify(j),json:async()=>j}),3);});}
    return Promise.resolve(sse(w,r.text,r,a.signal));};
  w.eval(MODELS);return w;};
const PLAN='## 1. OBJECTIVES\n1. a page\n\n## 5. SPRINT PROMPT\nBuild the page now.';
const page=n=>'===FILE: index.html===\n<!doctype html><html><body><p>version '+n+'</p></body></html>\n';
const relayReply=(w,o={})=>{let n=0;return c=>/REVIEWER/.test(c.all)?{text:JSON.stringify({score:o.score?o.score(n):40+n,pass:false,required_fixes:['more'],suggestions:['a','b'],summary:'s'})}
  :/You are the ARCHITECT/.test(c.all)?(o.plan||{text:PLAN}):(n++,o.build?o.build(n,c):{text:page(n)});};
const relaySet=`go('relay');OPS.advisors.forEach((a,i)=>{a.on=i===0;a.model='t/arch';});OPS.stageChecks=false;OPS.mobileQA.on=false;OPS.perfGate.on=false;OPS.regressionGate=false;OPS.vision.on=false;OPS.passes=1;OPS.swarm.on=false;OPS.vote.on=false;pickers.relayBuild.set('t/build');pickers.relayArch.set('t/arch');document.querySelector('#relay-studio').checked=false;document.querySelector('#relay-task').value='a small page';`;
const parts={
async relay(){
  const idb=newIdb();let w=await start({idb});const E=c=>w.eval(c);E(relaySet);
  w.reply=relayReply(w,{build:n=>n===2?{text:page(2),hang:true}:{text:page(n)}});
  E(`startRelay();0`);ok('relay: round one done, round two under way',await until(()=>E('RS.rounds.length')===1&&w.calls.length>=4),[E('RS&&RS.rounds.length'),w.calls.length]);
  await sleep(150);const ls=dumpLs(w),spent=E('RS.spent');w.close();
  w=await start({idb,ls});const E2=c=>w.eval(c);w.reply=relayReply(w,{build:n=>({text:page(n+1)})});
  ok('relay: a reload offers to go on',/not finished/.test(E2(`(document.querySelector('#relay-back71')||{}).textContent||''`)),E2(`(document.querySelector('#relay-back71')||{}).textContent`));
  ok('relay: the cut-off relay is in History',E2('getRelays().length')===1,E2('getRelays().length'));
  E2(`OPS.mobileQA.on=false;OPS.stageChecks=false;OPS.passes=1;OPS.vision.on=false;OPS.perfGate.on=false;OPS.regressionGate=false`);
  {await E2(`IDB.set('relay71',JSON.stringify({state:'running',at:1,win:'other',run:RS||RELAY71.saved.run}))`);E2(`window.__rl=RELAY71.saved;RELAY71.saved=null;relayBack71();Object.defineProperty(navigator,'locks',{value:{query:async()=>({held:[{name:'gb71:other'}]})},configurable:true})`);await E2(`agents71Boot()`);
    ok('relay: one that is running in another window is not offered here',!E2('RELAY71.saved')&&!E2(`document.querySelector('#relay-back71').textContent`),E2(`document.querySelector('#relay-back71').textContent`));
    E2(`FACTORY.win71='other';FACTORY.on=true;window.__fs=0;const f0=factoryStart;factoryStart=()=>{__fs++;}`);await E2(`(typeof fcBoot71==='function'?fcBoot71():Promise.resolve(factoryStart()))`);ok('factory: a second window does not run the line as well',E2('__fs')===0,E2('__fs'));
    E2(`FACTORY.win71='gone';FACTORY.on=true`);await E2(`(typeof fcBoot71==='function'?fcBoot71():Promise.resolve(factoryStart()))`);ok('factory: after a reload it goes on as before',E2('__fs')>=1,E2('__fs'));
    E2(`FACTORY.on=false;delete navigator.locks;RELAY71.saved=__rl;IDB.set('relay71',JSON.stringify(Object.assign({},__rl,{state:'running'})));relayBack71()`);await sleep(50);}
  {const s2=dumpLs(w);s2['gb.relays']='[]';const v=await boot(f,{idb,ls:s2});ok('relay: once deleted from History it does not come back at the next start',v.eval('getRelays().length')===0&&/not finished/.test(v.eval(`document.querySelector('#relay-back71').textContent`)),v.eval('getRelays().length'));v.close();}
  try{E2(`document.querySelector('#b71-go').click()`);}catch(e){}
  ok('relay: Continue runs the rounds that were left',await until(()=>E2('RS.rounds.length===4&&!relayAbort')),[E2('RS&&RS.rounds.length'),w.calls.length]);
  ok('relay: and does not plan again',w.calls.length>0&&!w.calls.some(c=>/You are the ARCHITECT/.test(c.all)),w.calls.length);
  ok('relay: spending carries on from where it was',E2('RS?RS.spent:0')>spent,[spent,E2('RS&&RS.spent')]);
  ok('relay: one History entry for one relay',E2('getRelays().length===1&&getRelays()[0].rounds.length===4'),E2('getRelays().map(r=>r.rounds.length)'));
  E2(`if(document.querySelector('#sat-later'))document.querySelector('#sat-later').click();oneMoreRound();0`);await until(()=>E2('RS.rounds.length===5&&!relayAbort'));
  ok('relay: one more round updates the same entry',E2('getRelays().length')===1&&E2('getRelays()[0].rounds.length')===5,E2('getRelays().map(r=>r.rounds.length)'));
  E2(`go('history')`);ok('relay: History can continue it',!!E2(`document.querySelector('#hist-list [data-h71="go"]')`));
  w.close();
},
async relaystop(){
  const w=await start({idb:newIdb()}),E=c=>w.eval(c);E(relaySet);
  // reset while running
  w.reply=relayReply(w,{build:()=>({text:page(1),hang:true})});E(`startRelay();0`);await until(()=>w.calls.length===2);await until(()=>E('RELAY71.live.size')>0,3000);await sleep(60);   // its first words have to be here before it is stopped
  E(`document.querySelector('#relay-reset').click()`);await sleep(200);
  ok('reset stops the run',w.calls[1].signal.aborted&&!E('relayAbort'),[w.calls[1].signal.aborted,E('!!relayAbort')]);
  ok('reset clears the page',!E('RS'));
  ok('what a stopped call wrote is counted',E('SESSION_SPEND')>0.011,E('SESSION_SPEND'));
  // stop before anything is built
  E(`WS.files={'index.html':'<p>my own work</p>'};WS.entry='index.html';document.querySelector('#relay-studio').checked=true;CREATIONS=[];`);
  w.reply=relayReply(w,{plan:{text:PLAN,hang:true}});E(`startRelay();0`);await until(()=>E('!!relayAbort'));await sleep(80);E(`document.querySelector('#relay-stop').click()`);await until(()=>!E('relayAbort'));
  ok('stopping while planning does not file your own work as its result',E('CREATIONS.length')===0,E('CREATIONS.map(c=>c.title)'));
  ok('the page says it stopped',/Stopped/.test(E(`document.querySelector('#relay-phase').textContent`)),E(`document.querySelector('#relay-phase').textContent`));
  E(`document.querySelector('#relay-studio').checked=false;closeModal()`);
  // the cap
  w.reply=relayReply(w);E(`document.querySelector('#relay-cap').value=0.05;startRelay();0`);await until(()=>E('!relayAbort&&RS&&RS.spent>=0.05'),30000);
  const n=w.calls.length,sp=E('RS?RS.spent:0');E(`oneMoreRound();0`);await sleep(250);
  ok('one more round respects the cap',w.calls.length===n,[n,w.calls.length,sp]);
  ok('the cap bounds what one build may write',w.calls.filter(c=>c.body.model==='t/build').pop().body.max_tokens<=4300,w.calls.filter(c=>c.body.model==='t/build').map(c=>c.body.max_tokens));
  E(`if(RS){closeModal();}document.querySelector('#relay-cap').value=0.05`);
  w.reply=relayReply(w,{build:()=>({text:'x'.repeat(60000),hang:true})});E(`startRelay();0`);
  ok('a call that writes past the cap is cut off',await until(()=>w.calls[w.calls.length-1].signal.aborted&&!E('relayAbort'),20000),E('RS&&RS.spent'));
  ok('and it says so',/cap/i.test(E(`document.querySelector('#relay-phase').textContent`)),E(`document.querySelector('#relay-phase').textContent`));
  E(`if(relayAbort)relayAbort.abort()`);w.close();
},
async cost(){
  const w=await start({idb:newIdb()}),E=c=>w.eval(c);
  w.reply=()=>({text:'y'.repeat(8000),usage:null});const a=await E(`streamComplete({model:'t/build',messages:[{role:'user',content:'z'.repeat(4000)}]},null,null,'x')`);
  ok('no token report is not free',a.cost>0.02&&a.cost<0.022,a.cost);ok('it is in the session total',E('SESSION_SPEND')>0.02,E('SESSION_SPEND'));
  E(`SESSION_SPEND=6;OPS.guard=Object.assign({},OPS.guard,{on:true,hardStop:5})`);const n=w.calls.length;let err='';try{await E(`streamComplete({model:'t/build',messages:[{role:'user',content:'hi'}]},null,null,'x')`);}catch(e){err=e.message;}
  ok('the hard stop stops the next paid call',w.calls.length===n&&/spending limit/i.test(err),[err,w.calls.length-n]);
  E(`OPS.guard.hardStop=0`);
  // everything that runs can be stopped, and a lock keeps the screen on
  let locks=0;Object.defineProperty(w.navigator,'wakeLock',{value:{request:async()=>{locks++;return{addEventListener(){},release:async()=>{}};}},configurable:true});
  w.reply=()=>({text:'start',hang:true});let stopped='';E(`streamComplete({model:'t/build',messages:[{role:'user',content:'long'}]},null,null,'x')`).catch(e=>{stopped=e.name;});await sleep(80);
  ok('the screen stays on during a call',locks===1,locks);
  E(`go('jev')`);const b=E(`document.querySelector('#run71-stop')`);if(b)b.click();await sleep(120);
  ok('Stop everything reaches a call that has no Stop of its own',stopped==='AbortError',stopped);w.close();
},
async factory(){
  const idb=newIdb();let w=await start({idb}),E=c=>w.eval(c);
  const reply=(st={})=>c=>/PROGRAM DESIGN — the shape/.test(c.all)?{text:JSON.stringify({callstack:'main\n+ draw',types:['T'],signatures:['draw(): void'],notes:''})}
    :/explicit verdict/.test(c.all)?{text:JSON.stringify((st.v=(st.v||0)+1)===1&&!st.pass?{verdict:'fail',blocking:[{what:'no title',why:'w',where:'index.html'}],notes:''}:{verdict:'pass',blocking:[],notes:''})}
    :/Write complete code/.test(c.all)?(st.b=(st.b||0)+1,st.build?st.build(st.b):{text:/===FILE/.test(c.all)?page(st.b):'```html\n'+page(st.b).split('\n')[1]+'\n```'}):{text:'The parts are a page and its data.'};
  const tick=n=>E(`(async()=>{for(let i=0;i<${n};i++){FACTORY.on=true;await factoryTick();}})()`);
  E(`go('factory');FACTORY.on=false;FACTORY_Q=[];FACTORY.crossFamily=false;FACTORY.reviewModel='t/rev';CREATIONS=[];WS.files={'index.html':'mine'};`);
  try{E(`fcRun71=async()=>[]`);}catch(e){}
  w.reply=reply();E(`factoryAdd('a page that draws a clock',{size:'medium'});0`);await tick(2);
  ok('factory: the plan exists before you approve it',E(`FACTORY_Q[0].state==='awaiting'&&!!(FACTORY_Q[0].artifacts.program||{}).callstack`),E(`[FACTORY_Q[0].state,FACTORY_Q[0].station,FACTORY_Q[0].artifacts]`));
  ok('factory: architecture is really written',/The parts are/.test(E(`FACTORY_Q[0].artifacts.arch||''`)));
  E(`renderFactory();document.querySelector('.fc-approve').click()`);await tick(1);
  ok('factory: the builder gets the plan',w.calls.some(c=>/Write complete code/.test(c.all)&&/\+ draw/.test(c.all)),w.calls.length);
  await tick(2);ok('factory: a rebuild sees its own files and the fixes',w.calls.some(c=>/version 1/.test(c.all)&&/Write complete code/.test(c.all)&&/no title/.test(c.all)));
  await tick(4);ok('factory: what ships is the fixed version',E(`FACTORY_Q[0].state`)==='done'&&/version 2/.test(E(`WS.files['index.html']`))&&!/version 1/.test(E(`WS.files['index.html']`)),[E(`FACTORY_Q[0].state`),E(`WS.files['index.html']`)]);
  ok('factory: and it is kept in Creations',E('CREATIONS.length')===1,E('CREATIONS.length'));
  // stop, then a reload, in the middle of a build
  E(`FACTORY.on=false;FACTORY_Q=[];factoryAdd('second page',{size:'small'});FACTORY.on=true;0`);w.reply=reply({build:()=>({text:page(9),hang:true})});
  E(`factoryTick();0`);await until(()=>E('FACTORY_BUSY'));await sleep(80);E('factoryStop()');await sleep(150);
  ok('factory: Stop cuts off the build',w.calls[w.calls.length-1].signal&&w.calls[w.calls.length-1].signal.aborted&&!E('FACTORY_BUSY'),E('FACTORY_BUSY'));
  E(`FACTORY_Q=[];factoryAdd('second page',{size:'small'});FACTORY.on=true;FACTORY_BUSY=false;factoryTick();0`);await sleep(80);E(`FACTORY.on=false;saveFactory()`);const ls=dumpLs(w);w.close();
  w=await start({idb,ls});E=c=>w.eval(c);try{E(`fcRun71=async()=>[]`);}catch(e){}E(`go('factory');FACTORY.reviewModel='t/rev';FACTORY.crossFamily=false`);w.reply=reply({pass:true});await E(`(async()=>{FACTORY.on=true;await factoryTick();FACTORY.on=false;})()`);
  ok('factory: a reload in the middle of a build builds again',/version 1/.test(E(`FACTORY_Q[0].artifacts.code||''`)),E(`[FACTORY_Q[0].station,FACTORY_Q[0].artifacts]`));
  // failures
  E(`FACTORY_Q=[];factoryAdd('planned',{size:'medium'});FACTORY.spent=0;FACTORY_Q[0].artifacts={product:'p',arch:'a'};FACTORY_Q[0].redo71='program';0`);w.reply=()=>({text:'no plan in here'});await E(`(async()=>{FACTORY.on=true;await factoryTick();FACTORY.on=false;})()`);
  ok('factory: a plan that could not be read counts towards the cap',E('FACTORY.spent')>0.01&&E(`FACTORY_Q[0].state`)==='awaiting',[E('FACTORY.spent'),E(`FACTORY_Q[0].state`)]);
  E(`FACTORY_Q=[];factoryAdd('third',{size:'small'});0`);w.reply=()=>({http:401});await E(`(async()=>{FACTORY.on=true;await factoryTick();FACTORY.on=false;})()`);
  const st=E(`FACTORY_Q[0].state`);E(`renderFactory();(document.querySelector('[data-fc71="retry"]')||document.querySelector('.fc-approve')).click()`);w.reply=reply({pass:true});await E(`(async()=>{FACTORY.on=true;await factoryTick();FACTORY.on=false;})()`);
  ok('factory: trying again repeats the failed station',st==='awaiting'&&/version 1/.test(E(`FACTORY_Q[0].artifacts.code||''`)),[st,E(`FACTORY_Q[0].station`)]);
  try{E(`fcRun71=async()=>['x is not defined']`);}catch(e){}E(`previewErrors=['x is not defined'];FACTORY_Q=[];FACTORY.pauseOnFail=true;factoryAdd('fourth',{size:'small'});0`);w.reply=reply({pass:true});const n=w.calls.length;
  await E(`(async()=>{for(let i=0;i<20;i++){FACTORY.on=true;await factoryTick();}FACTORY.on=false;})()`);
  ok('factory: a page that keeps failing stops for you',E(`FACTORY_Q[0].state`)==='awaiting'&&w.calls.length-n<=6,[E(`FACTORY_Q[0].state`),w.calls.length-n]);
  ok('factory: and the builder was told the error',w.calls.slice(n).some(c=>/Write complete code/.test(c.all)&&/x is not defined/.test(c.all)));
  E(`FACTORY_Q=[];factoryAdd('fifth',{size:'small'});FACTORY.on=false;renderFactory();document.querySelector('#fc-step').click()`);await until(()=>E(`FACTORY_Q[0].station!=='intake'&&!FACTORY_BUSY`),15000);
  ok('factory: One station works with the line stopped',E(`FACTORY_Q[0].station`)==='build',E(`FACTORY_Q[0].station`));w.close();
},
async bots(){
  const w=await start({idb:newIdb()}),E=c=>w.eval(c);E(`BOTS=[];BMSGS=[];BOT_RUNS=[];BOT_SEED.slice(0,3).forEach(b=>botAdd(b.name,b.role,'t/build',b.brief))`);
  w.reply=()=>({http:401});const r=await E(`botsRun('ship it',4)`);ok('bots: nobody can answer, so it stops after one round',w.calls.length===3,w.calls.length);ok('bots: and says why',/nobody/.test(r.stopped||''),r);
  ok('bots: each turn is in the audit',E('BOT_RUNS.length')===3,E('BOT_RUNS.length'));
  w.reply=()=>({text:'hm',hang:true});E(`CALL.invited=BOTS.map(b=>b.name);document.querySelector('#call-start').click();callSay('hello');0`);const n=w.calls.length;await until(()=>w.calls.length>=n);await sleep(60);E(`document.querySelector('#call-end').click()`);await sleep(200);
  ok('call: End stops everyone',w.calls[w.calls.length-1].signal&&w.calls[w.calls.length-1].signal.aborted&&w.calls.length<=n+1,[w.calls.length-n,w.calls[w.calls.length-1].signal&&w.calls[w.calls.length-1].signal.aborted]);
  // Ultracode with six workers and the default limit of 12 calls
  w.calls.length=0;E(`UC55.workers=6;UC55.maxCalls=12;UC55.verify=true;UC55.cap=0`);
  w.reply=c=>/You plan work/.test(c.all)?{text:JSON.stringify({parts:[1,2,3,4,5,6].map(i=>({title:'part '+i,task:'t'}))})}:/skeptical/.test(c.all)?{text:'{"ok":true,"problems":[]}'}:/Combine their results/.test(c.all)?{text:'the whole answer'}:{text:'work on it, in full'};
  let u=null,e1='';try{u=await E(`uc55Run([{role:'user',content:'six things'}],{model:'t/build'})`);}catch(e){e1=e.message;}ok('ultracode: six workers still end in an answer',u&&u.answer==='the whole answer'&&u.calls<=12,[e1,u&&u.answer,w.calls.length]);
  // Mixture of Agents: layer two fails
  E(`MOA.proposers=[{model:'t/build'},{model:'t/rev'}];MOA.aggregator='t/arch';MOA.layers=2;MOA.decider='synth'`);let k=0;w.reply=()=>++k<=3?{text:'draft '+k}:{http:500};
  const m=await E(`moaRun('q')`);ok('mixture: a finished layer is kept',m.ok&&m.answer==='draft 3'&&m.partial,m);w.close();
},
async agent(){
  const idb=newIdb();let w=await start({idb}),E=c=>w.eval(c);
  const prep=`ASST.mode='agent';go('assistant');swe41Exec=async(a,v)=>({ok:true,stdout:'printed',error:'',vfs:Object.assign({},v,{'notes.txt':'kept'}),submitted:false,ms:1});`;
  const mode=E(`Object.keys(ASST_MODES).find(k=>ASST_MODES[k].agent41)`);E(prep.replace("'agent'",JSON.stringify(mode)));
  let n=0;const step=()=>({text:'THOUGHT: step '+(++n)+'\n```js\nprint('+n+')\n```'});
  w.reply=()=>n<2?step():{text:'THOUGHT',break:true};
  await E(`asstSend('count the words')`).catch(()=>{});await until(()=>E(`achat().msgs.every(m=>!m.streaming)`));
  ok('agent: a dropped connection can be continued',!!E(`document.querySelector('[data-t40cont]')`),E(`achat().msgs.map(m=>[m.error,m.agentTask])`));
  w.reply=()=>({text:'FINAL: 42'});try{E(`document.querySelector('[data-t40cont]').click()`);}catch(e){}await until(()=>E(`achat().msgs.length>=4&&!achat().msgs.some(m=>m.streaming)`),20000);
  ok('agent: and it goes on from its finished steps',/step 2/.test(w.calls[w.calls.length-1].all)&&E(`achat().msgs.slice(-1)[0].content`)==='42',E(`achat().msgs.slice(-1)[0].content`));
  n=0;w.reply=()=>n<2?step():{text:'THOUGHT',hang:true};E(`ACHATS=[];ASST.chat='';asstSend('another job').catch(()=>{});0`);await until(()=>n===2&&w.calls.length&&E(`achat().msgs.slice(-1)[0].tools.length`)===2);await sleep(150);
  const ls=dumpLs(w);w.close();w=await start({idb,ls});E=c=>w.eval(c);const L=JSON.parse(ls['gb.assistantchats']||'[]');
  const mm=L[0]&&L[0].msgs.slice(-1)[0];w.eval(`ACHATS=store.get('assistantchats',[]);`);
  w.close();w=await boot(f,{idb,ls});const a=w.eval(`(ACHATS[0]||{msgs:[]}).msgs.slice(-1)[0]||{}`);
  await sleep(200);w.eval(`go('assistant');ACHAT=ACHATS[0].id;renderAsst()`);const th=w.eval(`document.querySelector('#asst-thread')`);
  ok('agent: after a reload its steps are on the page with one Continue',a.tools&&w.eval(`ACHATS[0].msgs.slice(-1)[0].tools.length`)===2&&th.querySelectorAll('[data-t40cont],[data-t64cont]').length===1&&!/Press Retry to ask/.test(th.textContent)&&w.eval('ACHATS[0].cost')>0,[w.eval(`JSON.stringify([ACHATS[0].msgs.slice(-1)[0].error,ACHATS[0].cost])`),th.textContent.slice(0,200)]);
  ok('agent: a reload keeps the finished steps and can go on',a.role==='assistant'&&!a.streaming&&/page closed/.test(a.error||'')&&w.eval(`/step 2/.test(ACHATS[0].hold71||'')&&ACHATS[0].vfs41['notes.txt']==='kept'`),[a.role,a.error,mm&&mm.agentTask]);w.close();
},
async broken(){   // one broken answer, in every mode of the Assistant: one state, at most one Continue, counted once, really stopped
  const w=await start({idb:newIdb()}),E=c=>w.eval(c);const mode=k=>E(`Object.keys(ASST_MODES).find(m=>m==='${k}'||ASST_MODES[m]['${k}'])`);
  E(`go('assistant');ASST.native='text';ASST.model='t/build';MOA.proposers=[{model:'t/build'},{model:'t/rev'}];MOA.aggregator='t/arch';MOA.layers=2;MOA.decider='synth';ASST.cascade={cheap:'t/build',strong:'t/arch',n:3,threshold:1};ASST.scouts={model:'t/build',writer:'t/arch'};BOTS=[];botAdd('Ana','Reviewer','t/build','');
    swe41Exec=async(a,v)=>({ok:true,stdout:'printed',error:'',vfs:Object.assign({},v,{'notes.txt':'kept'}),submitted:false,ms:1});`);
  const send=t=>E(`{const i=document.querySelector('#asst-input');i.value=${JSON.stringify(t)};i.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#asst-send').click();0}`);
  const idle=()=>until(()=>E(`!CH_RUN71.size&&!achat().msgs.some(m=>m.streaming)`),20000),last=()=>JSON.parse(E(`JSON.stringify(achat().msgs.slice(-1)[0])`));
  const conts=()=>E(`document.querySelectorAll('#asst-thread [data-t40cont],#asst-thread [data-t64cont]').length`),fresh=m=>{E(`ASST.mode='${mode(m)}';document.querySelector('#asst-new').click();SESSION_SPEND=0;0`);w.calls.length=0;};
  const same=()=>Math.abs(E('achat().cost')-E('SESSION_SPEND'))<1e-6&&E('SESSION_SPEND')>0;
  // Stop is there before the first word, and reaches every call
  for(const m of ['chat','group','moa','cascade','scouts','agent41']){
    fresh(m);w.reply=()=>({text:'',hang:true});send('hello '+m);await until(()=>w.calls.length>0);await sleep(20);
    const on=E(`(b=>b.classList.contains('stop')&&!b.disabled)(document.querySelector('#asst-send'))`);if(on)E(`document.querySelector('#asst-send').click()`);else E(`CH_RUN71.forEach(a=>a.abort())`);
    await idle();const n=w.calls.length;await sleep(150);ok(m+': Stop is offered before the first word',on);
    ok(m+': Stop ends every call and starts none',w.calls.every(c=>c.signal.aborted)&&w.calls.length===n,w.calls.map(c=>c.signal.aborted));
    ok(m+': a stop with nothing written is one plain state',last().error==='stopped'&&!last().cut&&!conts(),[last().error,last().cut,last().content]);}
  fresh('scouts');w.reply=(c,n)=>n===1?{text:JSON.stringify({independent:true,why:'x',areas:['price of corn in Iowa','history of the trombone']})}:{text:'Thought: hm',hang:true};send('two things');await until(()=>w.calls.length===3);await sleep(40);
  E(`document.querySelector('#asst-send').click()`);await idle();await sleep(100);ok('scouts: Stop reaches the scouts that use tools',w.calls.slice(1).every(c=>c.signal.aborted),w.calls.map(c=>c.signal.aborted));ok('scouts: what they wrote is counted once',same(),[E('achat().cost'),E('SESSION_SPEND')]);
  // stopped or dropped half way
  fresh('chat');w.reply=()=>({text:'Half of it is here now and more was coming',hang:true});send('q');await until(()=>/coming/.test(last().content));E(`document.querySelector('#asst-send').click()`);await idle();
  ok('chat: a stopped half shows one line and one Continue',!last().error&&last().cut==='stop'&&conts()===1,[last().error,last().cut,conts()]);ok('chat: a stopped half is counted once',same(),[E('achat().cost'),E('SESSION_SPEND')]);
  E(`settings.buildModel='t/rev';OPS.fallback={on:true}`);fresh('chat');w.reply=()=>({text:'This is the first half of a long answer that goes on. '.repeat(3),break:true});send('q');await until(()=>w.calls.length===2);await idle();
  ok('chat: two models that broke are both counted',same()&&last().cut==='lost'&&conts()===1&&w.calls.length===2,[E('achat().cost'),E('SESSION_SPEND'),last().cut,w.calls.length]);
  const e=await E(`streamComplete({model:'t/build',messages:[{role:'user',content:'z'}]},null,null,'x').catch(e=>e)`);ok('a dropped call says what it cost',e.cost71>0,e.cost71);E(`settings.buildModel='t/build';OPS.fallback={on:false}`);
  // Mixture of Agents: layer two breaks
  for(const how of ['break','hang']){fresh('moa');w.reply=(c,n)=>n<=3?{text:'A whole draft answer number '+n+' which is complete.'}:{text:'x',[how]:true};send('q');await until(()=>w.calls.length===5);await sleep(40);if(how==='hang')E(`document.querySelector('#asst-send').click()`);await idle();
    ok('mixture ('+how+'): the finished layer is shown as an answer, with no Continue',/^A whole draft answer number 3/.test(last().content)&&/layer 1 of 2/.test(last().error||'')&&!last().cut&&!conts(),[last().error,last().cut,conts()]);ok('mixture ('+how+'): counted once',same(),[E('achat().cost'),E('SESSION_SPEND')]);}
  // Cascade with no connection
  fresh('cascade');w.reply=()=>({fail:1});send('q');await sleep(100);await idle();ok('cascade: no connection is an error, not an answer',!last().content&&/Could not reach/.test(last().error||''),[last().content,last().error]);
  // agent mode
  let n=0;const step=()=>({text:'THOUGHT: step '+(++n)+'\n```js\nprint('+n+')\n```'});
  fresh('agent41');w.reply=()=>n<2?step():{fail:1};send('count');await until(()=>n===2);await idle();const k=w.calls.length;
  ok('agent: a dropped run has one Continue and no paid summary beside it',conts()===1&&!last().fin64&&!last().content&&k===4,[conts(),last().fin64,k]);
  E(`document.querySelector('[data-t40cont]').click()`);await sleep(60);await idle();ok('agent: Continue while still offline can be pressed again',conts()===1&&/step 2/.test(E(`achat().hold71||''`)),[conts(),E(`achat().hold71`)]);
  w.reply=()=>({text:'FINAL: 42'});const b=E(`document.querySelector('[data-t40cont]')`);if(b)b.click();await sleep(60);await idle();ok('agent: and then it goes on with its steps',/step 2/.test(w.calls[w.calls.length-1].all)&&last().content==='42',last().content);
  // tool calls the provider's own way
  E(`REMOTE.push({id:'t/tool',name:'t/tool',context_length:200000,pricing:{prompt:'0.000001',completion:'0.00001'},supported_parameters:['temperature','max_tokens','tools','tool_choice']});mergeCatalog();ASST.native='auto';ASST.model='t/tool'`);
  fresh('chat');w.reply=()=>({text:'A native answer that is complete.'});send('q');await until(()=>w.calls.length>0);await idle();ok('tool calls: the answer is in the spend and in the chat, once',w.calls.length===1&&w.calls[0].body.stream===false&&same()&&last().cost>0.01,[last().cost,E('SESSION_SPEND')]);
  fresh('chat');w.reply=()=>({text:'x',hang:true});send('q');await until(()=>w.calls.length>0);ok('tool calls: are in the list of what runs',E('FLIGHT71.size')===1,E('FLIGHT71.size'));E(`stopAll71()`);await idle();ok('tool calls: Stop everything reaches them',w.calls.every(c=>c.signal.aborted)&&w.calls.length===1);E('STOP71.until=0');
  fresh('chat');E(`OPS.guard=Object.assign({},OPS.guard,{on:true,hardStop:5});SESSION_SPEND=6`);send('q');await sleep(60);await idle();ok('tool calls: the spending limit holds',w.calls.length===0&&/spending limit/.test(last().error||'')&&!last().tools.length,[w.calls.length,last().error]);E(`OPS.guard.hardStop=0;ASST.native='text';ASST.model='t/build'`);
  // Reason Lab, Compare and Council call the model directly
  w.calls.length=0;w.reply=()=>({text:'half a view',hang:true});E(`cmpModels=['t/build'];go('compare');document.querySelector('#cmp-prompt').value='why';document.querySelector('#cmp-run').click()`);await until(()=>w.calls.length===1);ok('compare: is in the list of what runs, so the screen stays on',E('FLIGHT71.size')===1,E(`JSON.stringify([...FLIGHT71.values()].map(f=>[f.label,f.model]))`));E(`document.querySelector('#cmp-stop').click()`);await until(()=>!E('cmpAbort'));
  w.reply=()=>({text:'half a view',break:true});E(`document.querySelector('#cmp-run').click()`);await until(()=>!E('cmpAbort'));ok('compare: a dropped answer keeps its half',/half a view[\s\S]*connection dropped/i.test(E(`document.querySelector('#cmp-grid [data-ans]').textContent`)),E(`document.querySelector('#cmp-grid [data-ans]').textContent`));
  w.close();
},
async runs(){
  const idb=newIdb();let w=await start({idb}),E=c=>w.eval(c);
  E(`hub53Step('relay','m','call',{model:'t/build',in:1,out:1,cost:0.01,ok:true,ask:'hello'});0`);await sleep(60);w.dispatchEvent(new w.Event('pagehide'));await sleep(200);
  // History is not redrawn while another tab is open
  E(`go('lab');HN=0;{const r=renderHistory;renderHistory=function(){HN++;return r();};}saveRun({id:'h1',ts:nowISO(),type:'lab',model:'t/build',prompt:'what is up',acc:{content:'the sky'},cost:0.01});0`);
  ok('History is not redrawn behind another tab',E('HN')===0,E('HN'));E(`go('history')`);
  const u=E(`document.querySelector('#hist-list [data-h71="use"]')`);if(u)u.click();ok('a prompt can be used again',E(`document.querySelector('#lab-prompt').value`)==='what is up'&&E('currentView()')==='lab',E(`document.querySelector('#lab-prompt').value`).slice(0,60));
  // YOLO keeps what it made when a later round fails, and has a Stop
  let k=0;w.reply=()=>++k<3?{text:JSON.stringify({action:'a'+k,rationale:'r',output:'artifact '+k,steps:[],done:false})}:{http:500};
  E(`go('guards');document.querySelector('#sk-task').value='make it';document.querySelector('#sk-yolo').click()`);await until(()=>E(`/YOLO/.test(document.querySelector('#sk-yolo').textContent)&&document.querySelector('#sk-yolo-log').textContent.includes('✗')`),20000);
  ok('YOLO: a failed round does not throw the work away',/artifact 2/.test(E(`(document.querySelector('#sk-yolo-out textarea')||{}).value||''`)),E(`document.querySelector('#sk-yolo-log').textContent`).slice(-200));
  w.reply=()=>({text:'{',hang:true});E(`document.querySelector('#sk-yolo').click()`);await sleep(120);const b=E(`document.querySelector('#sk-yolo')`),dis=b.disabled;b.click();await sleep(150);
  ok('YOLO: the button stops it',!dis&&w.calls[w.calls.length-1].signal.aborted&&/YOLO/.test(b.textContent),[dis,b.textContent]);
  // a setting being tried out comes back after a reload
  const was=E(`OPS.passes`);w.reply=c=>/tunable|Propose ONE|TUNABLE/i.test(c.all)?{text:JSON.stringify({key:'passes',value:'4',hypothesis:'h'})}:k++<4?{text:'base'}:{text:'x',hang:true};k=3;
  E(`RSI.evalTask='say hi';RSI.rounds=2;rsiLoop();0`);await until(()=>E('OPS.passes')!==was,20000);const tried=E('OPS.passes');await sleep(60);
  const ls=dumpLs(w);w.close();w=await boot(f,{idb,ls});
  ok('autoresearch: a trial cut off by a reload is undone',tried!==was&&w.eval('OPS.passes')===was,[was,tried,w.eval('OPS.passes')]);
  ok('Replay keeps a run that was still open at the reload',w.eval(`RUNS53.some(r=>r.title==='hello'&&r.status==='done')`),w.eval(`RUNS53.map(r=>[r.title,r.status])`));
  ok('the spend count lasts as long as the tab',w.eval(`(()=>{addSpend(0.5);return +sessionStorage.getItem('gb.spend71')})()`)>=0.5);w.close();
}};
(async()=>{
  const todo=Object.entries(parts).filter(([k])=>!only||only.split(',').includes(k));
  const lane=async()=>{while(todo.length){const [k,fn]=todo.shift();try{await fn();}catch(e){ok(k+': ran to the end',false,String(e&&e.stack||e).slice(0,300));}}};
  await Promise.all([lane(),lane(),lane()]);
  console.log(bad?bad+' FAILED':'all ok');process.exit(bad?1:0);
})();
