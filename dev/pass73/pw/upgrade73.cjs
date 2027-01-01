// The upgrade path, item by item. node upgrade73.cjs <pass72.html> <pass73.html> [-v]
// A profile is filled in pass 72 through the app's own functions, opened in pass 73, reloaded, its projects switched, taken back to pass 72,
// changed there and brought forward again. After every step each item is compared with what it was. Last lines: failures, then `all ok` or `N FAILED`.
const {boot:boot0,newIdb,dumpLs,sleep}=require('./boot.cjs');
const [OLD,NEW,flag]=process.argv.slice(2);const loud=flag==='-v';let bad=0;
const ok=(n,c,x)=>{if(!c)bad++;if(!c||loud)console.log(c?'ok  ':'FAIL',n,c?'':String(JSON.stringify(x)).slice(0,700));};
process.on('unhandledRejection',e=>{if(loud)console.log('unhandled',e&&e.name,String(e&&e.message).slice(0,160),String(e&&e.stack).slice(0,300));});
let idb=newIdb(),ls={},w=null;
async function open(file,extra){
  w=await boot0(file,Object.assign({idb,ls},extra));
  for(let i=0;i<250&&!(w.__gb&&w.eval("SPILL54.ok||IDB.mode!=='idb'"));i++)await sleep(100);
  await sleep(900);return w;
}
/* Close as a browser does: everything asked for so far lands, the page goes, localStorage stays. */
async function shut(ms){await sleep(ms==null?700:ms);ls=dumpLs(w);if(w.errs.length)ok('no page errors',false,w.errs.slice(0,3));w.close();w=null;}
const reopen=async(f,x)=>{await shut();return open(f,x);};
const all=()=>w.eval(`new Promise((r,j)=>{const o=indexedDB.open('glassbox',1);o.onerror=()=>j(o.error);o.onsuccess=()=>{const s=o.result.transaction('kv').objectStore('kv'),K=s.getAllKeys(),V=s.getAll();V.onsuccess=()=>{const m={};K.result.forEach((k,i)=>{m[k]=V.result[i];});o.result.close();r(m);};};})`);

/* Every item the open project and the app as a whole hold, by name: {name: contents}. */
async function items(){
  const E=c=>w.eval(c),o={},put=(k,v)=>{o[k]=JSON.stringify(v);};
  E('ACHATS').forEach(c=>put('chat '+c.id,[c.title,c.msgs.map(m=>[m.role,m.content])]));
  E('CREATIONS').forEach(c=>put('creation '+c.id,[c.title,c.files,c.entry,c.ts]));
  E('getRuns()').forEach(r=>put('run '+r.id,[r.prompt,r.answer,r.model]));
  E('getRelays()').forEach(r=>put('relay '+r.id,[r.task,r.spent]));
  E('BRAIN.docs').forEach(d=>put('note '+d.id,[d.name,d.body,d.kind,d.tags]));
  E('PROJECTS').forEach(p=>put('project '+p.id,p.name));
  Object.entries(E('WS.files')).forEach(([n,t])=>put('studio file '+n,t));
  put('webos notes',E('WOS.notes'));E('WOS.apps').forEach(a=>put('webos app '+a.id,[a.name,a.kind,a.icon]));
  (E('LAUNCH.items')||[]).forEach(a=>put('launcher '+a.id,[a.name,a.entry,a.files]));
  E('ARTLIB').forEach(a=>put('artifact '+a.id,[a.title,a.kind,a.content,a.bytes]));
  E('ASSET_INDEX').forEach(a=>put('asset '+a.id,[a.name,a.kind]));E('GEN_ASSETS').forEach(a=>put('create asset '+a.id,[a.name,a.kind]));
  E('UP42.themes').forEach(t=>put('theme '+t.id,t));E('TASKS').forEach(t=>put('task '+t.id,t.title));E('BOTS').forEach(b=>put('bot '+b.id,b.name));
  E('SKILLS').forEach(s=>put('skill '+s.name,[s.on,String(s.body||'').length]));
  put('prompts',E('PROMPTS'));put('hidden tabs',E('UI.hiddenTabs').slice().sort());put('look',[E('UI.theme'),E('UI.accent'),E('UI.fontScale')]);put('skin',E('SKIN.active'));
  put('key',E('API_KEY'));put('settings',[E('settings.buildModel'),E('settings.archModel'),E('settings.callTimeout')]);put('providers',E('PROVIDERS').map(p=>[p.id,p.on,p.key]));
  put('design',[E('DESIGN.seed'),E('DESIGN.mode')]);put('goldens',E('GOLDENS'));put('sessions',E('RSESSIONS'));put('ofw',E('OFW.docs'));put('flows',(E('FLOW53').flows||[]).map(f=>[f.id,f.name]));
  const d=await all();
  for(const k of Object.keys(d))if(/^(wosApp:|wosFiles:|lxApp:|artlib:|asset\.|genasset\.)/.test(k)&&d[k]!=null)put('body '+k,d[k]);
  return o;
}
/* What `was` had that is gone or different now. `may`: names that are allowed to differ. */
const gone=(was,now,may)=>Object.keys(was).filter(k=>was[k]!==now[k]&&!(may&&may.test(k))).map(k=>k+(k in now?' (changed)':''));
const brief=l=>{const c={};l.forEach(k=>{const g=k.replace(/ .*?( \(changed\))?$/,'$1');c[g]=(c[g]||0)+1;});return [c,l.slice(0,4)];};
const same=(n,was,now,may)=>{const g=gone(was,now,may);ok(n+': every one of '+Object.keys(was).length+' items is there',!g.length,brief(g));};

const FILL=`(async()=>{
  const line=(n,i)=>('Line '+i+' of a real answer about quotes, renewals and follow ups. ').repeat(n);
  for(let i=0;i<120;i++){const c=achatNew('Chat '+i);c.msgs.push({role:'user',content:'Question '+i},{role:'assistant',content:line(6+i%20,i),tools:[],model:'deepseek/deepseek-v4-flash'});saveAChats();}
  for(let i=0;i<260;i++)creationSave({title:'Creation '+i,type:'other',files:{'index.html':'<!doctype html><h1>'+i+'</h1>'+('<p>row '+i+'</p>').repeat(60+i%90),'app.js':'console.log('+i+')'},entry:'index.html',notes:'n'+i});
  for(let i=0;i<150;i++)saveRun({id:'run'+i,ts:nowISO(),type:'lab',model:'m/x',prompt:'Run '+i,usage:{},cost:0.01,acc:{content:line(4,i),text:'',summary:''}});
  store.set('relays',Array.from({length:12},(_,i)=>({id:'rel'+i,ts:nowISO(),type:'relay',task:'Relay '+i,spent:i/10,rounds:[{n:1,score:7,output:line(20,i),verdict:{score:7}}]})));
  for(let i=0;i<600;i++)BRAIN.docs.unshift({id:uid(),name:'Note '+i,file:'note-'+i+'.md',kind:'insight',tags:['t'+i%7],body:line(3,i),source:'',ts:nowISO(),on:true});
  for(let i=0;i<3;i++)await brainAdd({name:'Added '+i,body:'added through the app '+i,tags:['x']});
  WS.files={'index.html':'<!doctype html><link rel=stylesheet href=style.css><h1>Mine</h1>','style.css':'h1{color:red}','app.js':'let a=1;'};WS.entry=WS.active='index.html';wsSave();
  WOS.notes='Call Nick about the renewal';saveWos();
  wosInstall({name:'Timer',html:'<h1>timer</h1>'});wosInstall({name:'Board',files:{'index.html':'<h1>b</h1>','b.js':'1'}});
  await lxSave('lx1',{files:{'index.html':'<p>lx</p>'},assets:{},name:'Launched',mode:'static',entry:'index.html'});LAUNCH.items=[{id:'lx1',name:'Launched',mode:'static',entry:'index.html',ts:nowISO(),files:1,assets:0,bytes:9}];saveLaunch();
  for(let i=0;i<20;i++)artSave({kind:'html',title:'Artifact '+i,content:'<p>'+'z'.repeat(i%5?200:60000)+i+'</p>'});
  await assetAdd({kind:'image',name:'logo.png',dataUrl:'data:image/png;base64,iVBORw0KGgo=' });await genSaveAsset({kind:'image',name:'cat.png',dataUrl:'data:image/png;base64,iVBORw0KGgoAAAA=',meta:{}});
  UP42.themes=[{id:'t1',name:'Mine',skin:{name:'Mine',tokens:{'--acc':'#22aa66','--bg':'#101418'}}}];saveUp42();
  UI.hiddenTabs=['metrics','local'];UI.theme='light';saveUI();
  taskAdd('Ring Ian');TASKS.push({id:'task1',title:'Send the quote',status:'todo'});saveTasks();BOTS.push({id:'bot1',name:'Ada',model:'m/x'});saveBots();
  PROMPTS.push({id:'pr1',name:'Follow up',text:'Write a follow up'});savePrompts();GOLDENS.push({id:'g1',input:'a',expected:'b'});saveGoldens();
  RSESSIONS.unshift({id:'rs1',ts:nowISO(),q:'RHT funding',out:'found'});saveRSessions();DESIGN.seed='#22aa66';saveDesign();
  OFW.docs=(OFW.docs||[]).concat([{id:'doc1',name:'Letter',html:'<p>Dear</p>'}]);store.set('ofw',OFW);FLOW53.flows=(FLOW53.flows||[]).concat([flow53New('Mine')]);saveFlow53();
  API_KEY='sk-or-test';store.set('key',API_KEY);settings.buildModel='deepseek/deepseek-v4-pro';settings.callTimeout=300;store.set('settings',settings);
})()`;
const FILL2=(p,n)=>`(async()=>{for(let i=0;i<${n};i++){const c=achatNew('${p} chat '+i);c.msgs.push({role:'user',content:'${p} '+i},{role:'assistant',content:('${p} words '+i+' ').repeat(90),tools:[]});}saveAChats();
  for(let i=0;i<30;i++)creationSave({title:'${p} creation '+i,type:'other',files:{'index.html':'<p>${p}'+('q'.repeat(3000))+i+'</p>'},entry:'index.html'});
  for(let i=0;i<20;i++)saveRun({id:'${p}run'+i,ts:nowISO(),type:'lab',model:'m/x',prompt:'${p} '+i,usage:{},cost:0,acc:{content:'${p}'.repeat(900)}});
  WS.files={'index.html':'<h1>${p}</h1>'};WS.entry=WS.active='index.html';wsSave();for(let i=0;i<5;i++)await brainAdd({name:'${p} note '+i,body:'${p} body '+i});await sleep(200);})()`;
const swap=pid=>w.eval(`projectSwitch('${pid}')`).catch(e=>ok('switch ran',false,String(e)));
const GLOBAL=/^(chat|creation|run|note|studio file|task|goldens|sessions) ?/;       // the rest belongs to the app, whatever project is open
(async()=>{
  /* 1. a full profile in pass 72 */
  await open(OLD);await w.eval(FILL);await shut(900);await open(OLD);
  const A0=await items();const n=k=>Object.keys(A0).filter(x=>x.startsWith(k+' ')).length;
  ok('the profile is a full one',n('chat')===60&&n('creation')===200&&n('run')===150&&n('note')>=500&&n('artifact')===20,['chat','creation','run','note','artifact'].map(n));
  const P1=w.eval(`projectCreate('Second').id`),P2=w.eval(`projectCreate('Third').id`);
  await w.eval(`upd52Snap(APP_BUILD)`);
  await swap(P1);await reopen(OLD);await w.eval(FILL2('B',30));await reopen(OLD);const B0=await items();
  await swap(P2);await reopen(OLD);await w.eval(FILL2('C',8));await reopen(OLD);const C0=await items();
  await swap('default');await reopen(OLD);const A1=await items();same('72, back in the first project',A0,A1,/^(project|chat|run) /);      // pass 72 itself mixes the long lists of projects and cuts them at 60 and 150
  if(process.env.DUMP)console.log(Object.keys(dumpLs(w)).map(k=>k+' '+w.localStorage.getItem(k).length).filter(x=>+x.split(' ')[1]>20000).join('\n'));

  /* 2. pass 73 on the same storage */
  const keys72=Object.keys((await shut(),ls));
  await open(NEW);const A2=await items();same('73, first start',A1,A2);
  await reopen(NEW);same('73, second start',A1,await items());
  ok('no stored setting is gone',!keys72.filter(k=>/^gb\./.test(k)&&!/^gb\.(p\.default\.|ckpts|upd|build52|rcache|spill)/.test(k)&&w.localStorage.getItem(k)==null).length,keys72.filter(k=>/^gb\./.test(k)&&w.localStorage.getItem(k)==null));
  /* the health check that runs once after an update uses fakes; none of it may stay, none of yours may go */
  await sleep(5500);w.eval('try{gauntletRun()}catch(e){window.__ge=String(e)}');await sleep(600);
  same('73, after the self-test',A1,await items());await reopen(NEW);same('73, after the self-test and a reload',A1,await items());
  /* 3. projects */
  await swap(P1);await reopen(NEW);const B1=await items();same('73, second project',B0,B1,/^(chat|run) /);
  ok('its own chats are there',Array.from({length:30},(_,i)=>i).every(i=>Object.values(B1).some(v=>v.startsWith('["B chat '+i+'"'))),0);
  await swap(P2);await reopen(NEW);same('73, third project',C0,await items(),/^(chat|run) /);
  await swap('default');await reopen(NEW);same('73, first project again',A1,await items());
  /* more than pass 72 could keep */
  await w.eval(FILL2('D',100));await sleep(300);await reopen(NEW);const A3=await items();
  ok('73 keeps more than 60 chats and 200 creations',Object.keys(A3).filter(k=>/^chat /.test(k)).length===Object.keys(A1).filter(k=>/^chat /.test(k)).length+100&&Object.keys(A3).filter(k=>/^creation /.test(k)).length===230,[Object.keys(A3).filter(k=>/^chat /.test(k)).length,Object.keys(A3).filter(k=>/^creation /.test(k)).length]);
  same('73, with new work on top',A1,A3,/^(studio file|run )/);      // 150 runs are kept in both
  /* 4. back to pass 72, change something, and forward again */
  await reopen(OLD);const A4=await items();same('back in 72, the newest work shows',Object.fromEntries(Object.entries(A3).filter(([k])=>!/^(chat|creation) /.test(k))),A4);
  ok('72 shows the newest creations at least',Object.keys(A4).filter(k=>/^creation /.test(k)).length>=8,Object.keys(A4).filter(k=>/^creation /.test(k)).length);
  w.eval(`(()=>{const c=achatNew('Made in 72');c.msgs.push({role:'user',content:'from 72'},{role:'assistant',content:'yes',tools:[]});ACHATS[3].msgs.push({role:'user',content:'one more line from 72'});saveAChats();
    creationSave({title:'Creation from 72',type:'other',files:{'index.html':'<p>72</p>'},entry:'index.html'});WS.files['index.html']='<h1>changed in 72</h1>';wsSave();
    saveRun({id:'from72run',ts:nowISO(),type:'lab',model:'m/x',prompt:'from 72',usage:{},cost:0,acc:{content:'72'}});UI.hiddenTabs=['metrics'];saveUI();})()`);
  await w.eval(`brainAdd({name:'Note from 72',body:'seventy two'})`);const A5=await items(),edited=w.eval('ACHATS[3].id');
  await reopen(NEW);const A6=await items();
  same('forward again, what 72 left',A5,A6);
  same('forward again, all from before',A3,A6,new RegExp('^(studio file|hidden tabs|chat '+edited+')'));
  ok('the line added in 72 is there',/one more line from 72/.test(A6['chat '+edited]||''),A6['chat '+edited]);
  await reopen(NEW);same('and after one more reload',A6,await items());
  await swap(P1);await reopen(NEW);same('the second project is untouched by that',B1,await items(),/^(studio file|hidden tabs)/);
  /* 5. back to 72 with another project open, switch there, forward */
  await reopen(OLD);w.eval(`(()=>{const c=achatNew('Second from 72');c.msgs.push({role:'user',content:'s72'});saveAChats();})()`);await sleep(200);
  await swap('default');await reopen(OLD);await reopen(NEW);const A7=await items();
  same('73 after a project switch made in 72',A6,A7);
  await swap(P1);await reopen(NEW);const B7=await items();same('and the second project',B1,B7,/^(studio file|hidden tabs)/);
  ok('with the chat made in 72',Object.values(B7).some(v=>v.includes('Second from 72')));
  /* 6. a backup in another browser, added to what is there and in place of it; then wipe */
  await swap('default');await reopen(NEW);const full=await items(),file=JSON.stringify(await w.eval('persistCollect()'));await shut();
  ok('a backup holds no key',!/sk-or-test/.test(file));
  const KEYS=/^(key|providers|settings|hidden tabs|look|prompts|goldens|sessions|ofw|flows|design|skin|studio file|webos notes|skill|bot|task)/;   // one value for the whole app: what is here stays when a backup is added
  for(const mode of ['merge','replace']){
    idb=newIdb();ls={};await open(NEW);
    await w.eval(`(async()=>{const c=achatNew('Here before');c.msgs.push({role:'user',content:'here'});saveAChats();creationSave({title:'Here before',type:'other',files:{'a.html':'x'},entry:'a.html'});await brainAdd({name:'Here before',body:'h'});})()`);
    const had=await items();w.__f=file;const r=await w.eval(`restore71(JSON.parse(__f),'${mode}')`);await sleep(300);ok(mode+' reports nothing lost',!r.failed.length,r.failed);await reopen(NEW);const now=await items();
    same(mode+' in another browser',full,now,mode==='merge'?KEYS:/^(key|providers|settings)/);
    if(mode==='merge')same('merge keeps what was there',had,now,/^(key|providers|settings|prompts|goldens|sessions|ofw|flows|skill|hidden|look|design|skin|webos notes|studio file)/);
    await swap(P1);await reopen(NEW);same(mode+': the second project came too',Object.fromEntries(Object.entries(B7).filter(([k])=>/^(chat|creation|run|note) /.test(k))),await items());
  }
  await w.eval('wipe71()');const left=Object.entries(await all()).filter(([k,v])=>v!=null&&k!=='__probe').map(x=>x[0]),l2=Object.keys(dumpLs(w));ok('wipe leaves nothing',!left.length&&!l2.length,[left.slice(0,8),l2.slice(0,8)]);
  w.close();
  console.log(bad?bad+' FAILED':'all ok');process.exit(bad?1:0);
})().catch(e=>{console.log('FAIL crashed',e&&e.stack||e);process.exit(1);});
