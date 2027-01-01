const {boot,newIdb,dumpLs,sleep}=require('../../pw/boot.cjs');const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const f=process.argv[2];let bad=0;
const ok=(n,c,x)=>{if(!c){bad++;console.log('FAIL',n,JSON.stringify(x));}};
(async()=>{
  const idb=newIdb();let w=await boot(f,{idb}),E=c=>{try{return w.eval(c);}catch(e){return 'ERR '+e.message;}};const has=n=>E(`typeof ${n}`)!=='undefined';
  const reload=async(o={})=>{const ls=dumpLs(w);w.close();w=await boot(f,Object.assign({idb,ls},o));E(`DL=[];downloadBlob=(n,b)=>DL.push([n,b.size])`);};
  E(`DL=[];downloadBlob=(n,b)=>DL.push([n,b.size]);go('webos')`);await sleep(150);
  /* waits for something that is written in after a read, up to eight seconds: a busy machine is slower than any fixed time */
  const until=async c=>{for(let i=0;i<160&&E(c)!==true;i++)await sleep(50);};
  const click=s=>E(`(()=>{const e=document.querySelector(${JSON.stringify(s)});if(!e)return 'none';e.click();return 'ok'})()`);
  const type=(s,v)=>E(`(()=>{const t=document.querySelector(${JSON.stringify(s)});t.value=${JSON.stringify(v)};t.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  /* windows after leaving */
  E(`A1=wosInstall({name:'One',html:'<p>hello</p>',src:'x'});wosOpen(A1.id)`);await sleep(150);E(`go('home')`);await sleep(60);
  ok('pages are taken out when WebOS is left',E(`document.querySelectorAll('#wos-root iframe').length`)===0);
  E(`go('webos')`);await until(`/hello/.test((document.querySelector('#wos-root .wos-win iframe')||{}).srcdoc||'')`);ok('window filled again',E(`document.querySelectorAll('#wos-root .wos-win iframe').length`)===1&&/hello/.test(E(`document.querySelector('#wos-root .wos-win iframe').srcdoc`)),E(`document.querySelector('#wos-root .wos-body').innerHTML.slice(0,90)`));
  /* export */
  await E(`wosExportApp(A1.id)`);ok('export is named and whole',E(`DL[0][0]`)==='One.html'&&E(`DL[0][1]`)===12,E(`DL`));
  E(`DL=[];downloadText('a.txt','hello')`);ok('two arguments as before',E(`DL[0].join()`)==='a.txt,5',E(`DL`));
  /* wins, escape, menus */
  E(`for(let i=0;i<12;i++)wosClose(wosOpen('calc').id)`);ok('closed windows are forgotten',E(`WOS.wins.length`)===1,E(`WOS.wins.length`));
  E(`wosOpen('calc');wosStartMenu(true);document.activeElement.blur()`);const esc=()=>E(`document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}))`);
  esc();ok('Escape closes the menu, not the window',E(`WOS.wins.filter(x=>!x.closed).length`)===2&&E(`document.querySelector('#wos-startmenu').hidden`));
  E(`openModal('<p>x</p>');document.querySelector('.overlay [data-close]').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}))`);ok('Escape in a dialog leaves the windows',E(`WOS.wins.filter(x=>!x.closed).length`)===2);
  esc();ok('then Escape closes a window',E(`WOS.wins.filter(x=>!x.closed).length`)===1);
  E(`wosPalette(true)`);click('#wos-desk');ok('a tap beside the palette closes it',E(`document.querySelector('#wos-palette').hidden`));
  E(`wosExtraToggle('ledger',true);wosStartMenu(true)`);click('#wos-startmenu [data-wicon=ledger]');ok('the start menu leaves when an add-on opens',E(`document.querySelector('#wos-startmenu').hidden`));
  /* calculator */
  E(`wosOpen('calc')`);const calc=k=>{E(`['C'].concat(${JSON.stringify(k.split(''))}).forEach(wosCalcKey)`);return E(`document.querySelector('[data-wcd]').value`);};
  ok('2+3+4',calc('2+3+4=')==='9',calc('2+3+4='));ok('brackets',calc('2×(3+4)=')==='14',calc('2×(3+4)='));ok('order',calc('2+3×4=')==='14');ok('zero',calc('5÷0=')==='Cannot divide by zero');ok('after an error',calc('5÷0=7')==='7',calc('5÷0=7'));ok('0.1+0.2',calc('0.1+0.2=')==='0.3');
  E(`wosCalcKey('C');document.querySelector('.wos-calc .wos-btn').dispatchEvent(new KeyboardEvent('keydown',{key:'8',bubbles:true,cancelable:true}))`);ok('the keyboard works',E(`document.querySelector('[data-wcd]').value`)==='8');
  E(`WOS.wins=[];wosRender()`);
  /* notes, two windows */
  E(`wosOpen('notes')`);type('[data-wnotes]','mine');E(`N1=document.querySelector('[data-wnotes]');wosOpen('clock')`);ok('another window does not rebuild the notes',E(`document.querySelector('[data-wnotes]')===N1&&N1.value`)==='mine');
  await sleep(450);ok('notes are saved',E(`JSON.parse(localStorage.getItem('gb.webos')).notes`)==='mine');
  E(`go('home');(()=>{const o=JSON.parse(localStorage.getItem('gb.webos'));o.notes='mine, and more from the other window';localStorage.setItem('gb.webos',JSON.stringify(o));dispatchEvent(new StorageEvent('storage',{key:'gb.webos',newValue:JSON.stringify(o)}));})();wosNotify('x','y')`);
  ok('what another window saved is not written over',/other window/.test(E(`JSON.parse(localStorage.getItem('gb.webos')).notes`)),E(`JSON.parse(localStorage.getItem('gb.webos')).notes`));
  E(`go('webos')`);type('[data-wnotes]','last words');E(`dispatchEvent(new Event('pagehide'))`);ok('notes typed just before closing are saved',E(`JSON.parse(localStorage.getItem('gb.webos')).notes`)==='last words');
  /* timer */
  click('[data-wtimerstart]');await sleep(50);ok('timer shows',/left/.test(E(`document.querySelector('[data-wtimerout]').textContent`)),E(`document.querySelector('[data-wtimerout]').textContent`));
  E(`wosClose(WOS.wins.find(x=>x.app==='clock').id)`);const nn=E(`WOS.notifs.length`);E(`if(WOS.timer71){WOS.timer71.end=Date.now()-10;saveWos()}`);await sleep(1300);ok('the timer ends with its window closed',E(`WOS.notifs.length`)===nn+1&&E(`WOS.notifs[0].title`)==='Timer finished',E(`WOS.notifs[0].title`));
  /* app studio */
  E(`wosOpen('studio')`);await sleep(60);type('[data-wscode]','<p>my work</p>');type('[data-wsname]','Rocket');
  E(`prompt=()=>'index.html'`);click('[data-wsaddfile]');ok('adding a file that exists keeps it',/my work/.test(E(`WOS_STUDIO.files['index.html']`)),E(`WOS_STUDIO.files['index.html']`));
  E(`prompt=()=>'style.css'`);click('[data-wsaddfile]');click('[data-wsrm71]');ok('a file can be taken out again',E(`Object.keys(WOS_STUDIO.files).join()`)==='index.html',E(`Object.keys(WOS_STUDIO.files).join()`));
  E(`streamComplete=async()=>({content:'<h1>new</h1>'});prompt=()=>'a clock'`);click('[data-wsai]');await sleep(60);ok('the model writes',/new/.test(E(`WOS_STUDIO.files['index.html']`)));
  click('[data-wsback71]');ok('and your code can come back',/my work/.test(E(`WOS_STUDIO.files['index.html']`)),E(`WOS_STUDIO.files['index.html']`));
  E(`streamComplete=async()=>({content:''})`);click('[data-wsai]');await sleep(60);ok('an empty answer changes nothing',/my work/.test(E(`WOS_STUDIO.files['index.html']`)));
  /* an app's own storage */
  const s0=E(`document.querySelectorAll('#wos-root iframe').length`);E(`wosOpen(A1.id)`);await sleep(150);
  E(`(()=>{const fr=document.querySelector('#wos-root iframe[data-wapp]');for(const m of [{k:'tasks',v:'[1,2]'},{k:'gone',v:'x'},{k:'gone',del:1}])window.dispatchEvent(new MessageEvent('message',{data:Object.assign({__wos71ls:1},m),source:fr.contentWindow}));window.dispatchEvent(new MessageEvent('message',{data:{__wos71ls:1,k:'evil',v:'1'},source:window}));})()`);await sleep(400);
  const kept=await E(`IDB.get('wosData71:'+A1.id,null)`);ok('what an app saves is kept, for that app only',kept&&kept.tasks==='[1,2]'&&!('gone' in kept)&&!('evil' in kept),kept);
  /* project folder */
  E(`P1=wosInstall({name:'Proj',files:{'index.html':'<p>run me</p>','a.js':'1'},src:'x'});wosOpen(P1.id)`);await sleep(100);click('[data-wrun="'+E('P1.id')+'"]');await sleep(250);
  const run=()=>E(`(document.querySelector('#wos-root iframe[data-wapp="'+P1.id+'"]')||{}).srcdoc||''`);ok('a project runs',/run me/.test(run()));
  E(`wosMin(WOS.wins.find(x=>x.app===P1.id).id);wosOpen(P1.id)`);ok('and keeps running through a redraw',/run me/.test(run()));
  click('[data-wrunback71]');await sleep(60);ok('with a way back to its files',E(`document.querySelectorAll('[data-wfl]').length`)===1);
  click('[data-wrun="'+E('P1.id')+'"]');
  /* links */
  E(`prompt=()=>'example.com/a';wosNewApp('url')`);ok('a link gets its https',E(`WOS.apps[WOS.apps.length-1].url`)==='https://example.com/a',E(`WOS.apps[WOS.apps.length-1].url`));
  const na=E(`WOS.apps.length`);E(`prompt=()=>'https://';wosNewApp('url')`);ok('an empty link is not an app',E(`WOS.apps.length`)===na);
  /* wallpaper too large to keep */
  E(`WOS.notes='safe';saveWos()`);const big=await E(`(async()=>{const i=document.createElement('input');const oc=document.createElement.bind(document);let got=null;document.createElement=t=>{const e=oc(t);if(t==='input'){got=e;e.click=()=>{};}return e;};wos62Wall();document.createElement=oc;
     Object.defineProperty(got,'files',{value:[new File([new Uint8Array(9e6)],'photo.jpg',{type:'image/jpeg'})]});if(!URL.createObjectURL)URL.createObjectURL=()=>'blob:x',URL.revokeObjectURL=()=>{};got.onchange();await new Promise(r=>setTimeout(r,900));return (WOS.wallpaper||'').length;})()`);
  ok('a huge photo does not fill the storage',big<800000,big);E(`WOS.wallpaper=(WOS.wallpaper||'').length>8e5?'':WOS.wallpaper;saveWos()`);
  /* storage refused */
  await E(`(async()=>{const real=IDB.set;IDB.set=async(k,v)=>/^wosFiles:/.test(k)?false:real.call(IDB,k,v);P2=wosInstall({name:'Lost',files:{'index.html':'<p>x'},src:'x'});await new Promise(r=>setTimeout(r,80));IDB.set=real;})()`);ok('an app that could not be stored says so',/not saved/.test(E(`WOS.notifs[0].title`)),E(`WOS.notifs[0].title`));ok('and still works for now',!!(await E(`wosFiles(P2.id)`)));E(`wosUninstall(P2.id)`);
  /* music */
  if(has('wos71Songs')){await E(`(async()=>{const a=new File([new Uint8Array([1,2,3])],'song.mp3',{type:'audio/mpeg'});a.arrayBuffer=async()=>new Uint8Array([1,2,3]).buffer;wosOpen('music');await wos71Songs([a]);})()`);ok('a song is in the list',/song\.mp3/.test(E(`document.querySelector('[data-wmlist]').textContent`)));}else ok('music keeps songs',false);
  /* bundle */
  const b=await E(`xdExport(['webos'])`);ok('a bundle holds project files',b.idb['wosFiles:'+E('P1.id')]&&b.idb['wosFiles:'+E('P1.id')]['a.js']==='1',Object.keys(b.idb));ok('and what apps saved',!!(b.idb['wosData71:'+E('A1.id')]));
  const m={apps:E('WOS.apps')};
  const bk=await E(`persistCollect()`);ok('the backup holds App Studio and app data',!!bk.idb.wosStudio71&&!!bk.idb['wosData71:'+E('A1.id')],Object.keys(bk.idb));
  /* phone, and a reload */
  E(`WOS.iconPos={files:{x:900,y:50}};WOS.wins.forEach((x,i)=>{x.max=false;x.x=900;x.y=3000;x.w=820;x.h=700});saveWos()`);await reload({width:390});
  E(`(()=>{const g=(s,W,H)=>{Object.defineProperty(s,'clientWidth',{configurable:true,get:()=>W});Object.defineProperty(s,'clientHeight',{configurable:true,get:()=>H});};go('webos');g(document.querySelector('#wos-desk'),375,600);g(document.querySelector('#wos-root'),375,700);wosRender();})()`);await sleep(250);
  await until(`/my work/.test(WOS_STUDIO.files['index.html'])`);await until(`[...document.querySelectorAll('#wos-root iframe')].some(f=>/run me/.test(f.srcdoc||''))`);
  ok('App Studio after a reload',/my work/.test(E(`WOS_STUDIO.files['index.html']`))&&E(`WOS_STUDIO.name`)==='Rocket',E(`WOS_STUDIO.files['index.html'].slice(0,40)`));
  ok('a running project after a reload',/run me/.test(E(`(document.querySelector('#wos-root iframe[data-wapp="${(m.apps.find(a=>a.name==='Proj')||{}).id}"]')||{}).srcdoc||''`)));
  ok('songs after a reload',(E(`WOS.music71`)||[]).length===1&&(await E(`IDB.get('wosSong71:'+((WOS.music71||[])[0]||{}).id,null)`)||{}).buf!=null);
  const box=E(`[...document.querySelectorAll('.wos-win')].map(e=>({x:parseFloat(e.style.left),y:parseFloat(e.style.top),w:parseFloat(e.style.width)}))`);ok('windows are on the phone',box.length>0&&box.every(x=>x.x>=0&&x.x+x.w<=375&&x.y<=560),box);
  ok('icons too',E(`Math.max(...[...document.querySelectorAll('.wos-icon')].map(e=>parseFloat(e.style.left)))`)<=375-60,E(`Math.max(...[...document.querySelectorAll('.wos-icon')].map(e=>parseFloat(e.style.left)))`));
  const pe=(t,x,y,o)=>E(`(()=>{const e=new Event('${t}',{bubbles:true,cancelable:true});Object.assign(e,{clientX:${x},clientY:${y},pointerId:1,isPrimary:true,button:0,buttons:1,pointerType:'touch'},${JSON.stringify(o||{})});(${o&&o.on?`document.querySelector('${o.on}')`:'document'}).dispatchEvent(e)})()`);
  E(`document.querySelector('#wos-desk').getBoundingClientRect=()=>({left:0,top:0,right:375,bottom:600,width:375,height:600})`);
  pe('pointerdown',100,20,{on:'.wos-win .wos-bar'});pe('pointermove',900,900);const at=E(`(()=>{const w=WOS.wins.find(x=>x.id===document.querySelector('.wos-win').dataset.w);return [w.x,w.y,w.w]})()`);ok('a window cannot be dragged away',at[0]+at[2]<=375&&at[1]<=560,at);
  pe('pointercancel',0,0);ok('a cancelled drag is over',E(`WOS_DRAG`)===null,E(`JSON.stringify(WOS_DRAG)`));
  E(`wosSnap(WOS.wins[0].id,'left')`);ok('a snapped window ends above the floating dock',E(`WOS.wins[0].h`)<=520,[E(`WOS.wins[0].h`),E(`WOS.theme`)]);
  /* arcade with a thumb */
  E(`wosOpen('arcade',{arg:'snake'})`);await sleep(250);const doc=E(`document.querySelector('[data-wgame]').srcdoc`);
  const ctx=new Proxy({},{get:(t,k)=>k in t?t[k]:()=>({addColorStop(){}}),set:(t,k,v)=>(t[k]=v,true)});const play=(html,coarse)=>new Promise(res=>{const errs=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(e.message));const d=new JSDOM(html,{url:'http://localhost/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(x){x.HTMLCanvasElement.prototype.getContext=()=>ctx;x.matchMedia=()=>({matches:coarse});x.PointerEvent=x.MouseEvent;}});d.window.errs=errs;setTimeout(()=>res(d.window),250);});
  const gw=await play(doc,true);ok('snake has a pad',gw.document.querySelectorAll('.k71').length===5,[gw.document.querySelectorAll('.k71').length,gw.errs]);
  if(gw.document.querySelector('.k71')){gw.document.querySelector('[data-k=arrowdown]').dispatchEvent(new gw.Event('pointerdown',{bubbles:true,cancelable:true}));ok('and it steers',gw.eval('d.y')===1,gw.eval('JSON.stringify(d)'));gw.eval('sc=7');await sleep(600);ok('best score kept',gw.localStorage.getItem('best-snake')==='7'&&/Best 7/.test(gw.document.querySelector('.hud').textContent),gw.document.querySelector('.hud').textContent);}gw.close();
  for(const id of ['city','fps','breaker','life']){const x=await play(E(has('wos71Touch')?`wos71Touch(wosGameSrc('${id}'),'${id}')`:`wosGameSrc('${id}')`),true);ok(id+' can be played by touch',x.document.querySelectorAll('.k71').length>0&&!x.errs.length,x.errs);x.close();}
  const md=await play(E(has('wos71Touch')?`wos71Touch(wosGameSrc('snake'),'snake')`:`wosGameSrc('snake')`),false);ok('no pad with a mouse',md.document.querySelectorAll('.k71').length===0);md.close();
  /* gallery */
  await E(`(async()=>{await IDB.set('genasset.g1',{dataUrl:'data:image/png;base64,iVBORw0KGgo=',svg:''});GEN_ASSETS.unshift({id:'g1',name:'Cat',ts:nowISO()});wosExtraToggle('gallery',true);wosOpen('gallery');})()`);await sleep(150);ok('the gallery shows pictures',E(`document.querySelectorAll('.wos-card img').length`)===1);
  /* games */
  E(`LH.manifest=[];go('games');GAME53_RUN={log:[],ctl:new AbortController()};document.querySelector('#g53-probe').innerHTML='<i id=probing></i>';game53Log(GAME53_RUN,'round one','');go('home');go('games')`);
  ok('coming back to a build keeps its log and probe',/round one/.test(E(`document.querySelector('#g53-log').textContent`))&&!!E(`document.querySelector('#probing')`));E(`GAME53_RUN=null;WS.files={'index.html':'<p>my project</p>'};WS.entry='index.html'`);
  if(has('game71Backup')){await E(`game71Backup()`);E(`WS.files['index.html']='<p>game one</p>';GAME53.wrote71=game71Sig('<p>game one</p>')`);await E(`game71Backup()`);ok('a second game does not replace the copy of your project',/my project/.test((await E(`IDB.get('game53-backup',{})`)).files['index.html']));}else ok('backup',false);
  /* forge */
  if(has('forge71Keep')){await E(`forge71Keep({topic:'boats',findings:[{title:'A boat',url:'https://a.test',summary:'x',score:.5,host:'a.test',kind:'paper'}],principles:[],recommendation:''})`);await reload();await sleep(100);ok('research is still there after a reload',/A boat/.test(E(`document.querySelector('#res-out').textContent`))&&!E(`document.querySelector('#res-tobrain').disabled`));}else ok('research kept',false);
  E(`IDB.mode='local';SELF.versions=[{ts:'2026-01-01',label:'x',bytes:1,src:'a'}];renderVersions();IDB.mode='idb'`);ok('the storage warning is shown beside versions',/degraded/.test(E(`document.querySelector('#self-versions').textContent`)));
  /* plugins */
  E(`go('plugins');plug53Test=async()=>({findings:[],reg:null})`);type('#plug53-ask','half a thought');E(`plug53Render()`);ok('what you typed in Plugins stays',E(`document.querySelector('#plug53-ask').value`)==='half a thought');
  if(has('plug71Import')){const r=await E(`plug71Import(JSON.stringify([{id:'aa',name:'A',caps:[],code:'1'},{id:'bb',name:'B',caps:[],code:'2'},{id:'!!'}]),'import')`);ok('a file of many plugins goes back in',r.ok.length===2&&r.bad.length===1,r);}else ok('import many',false);
  /* an app that another GlassBox window ran since starts from what is stored now */
  E(`go('webos');WOS.wins=[];wosRender()`);await E(`(async()=>{const A1=WOS.apps.find(a=>a.name==='One');WOS71.data[A1.id]={todo:'old'};await IDB.set('wosData71:'+A1.id,{todo:'newer, from the other window'});})()`);E(`wosOpen(WOS.apps.find(a=>a.name==='One').id)`);await until(`/newer/.test((document.querySelector('#wos-root .wos-win iframe')||{}).srcdoc||'')`);
  ok('an app opens with what another window saved',/newer, from the other window/.test(E(`(document.querySelector('#wos-root .wos-win iframe')||{}).srcdoc`)));
  /* words that can be read */
  w.eval(fs.readFileSync(__dirname+'/aud71.js','utf8'));E(`go('webos');WOS.wins=[];WOS.widgets=true;wosRender();['settings','store','notes','clock','calc','appstore','monitor','files','browser','studio','toolbox','music'].forEach(a=>wosOpen(a));wosNotify('a','b','good');wosPetSay('hi')`);await sleep(200);
  let worst=[];for(const ui of ['dark','light']){E(`UI.theme='${ui}';applyUI()`);for(const [t,g] of [['liquiddark',0],['liquid',0],['platinum',0],['vista',1],['solar',1],['paper',0],['luna',0],['nord',0],['amiga',1]]){E(`WOS.theme='${t}';WOS.glass={style:'tinted',blur:26,magnify:true,tiles:true,all:${!!g}};wosRender();wosStartMenu(true);wosPalette(true);document.querySelector('#wos-notifs').hidden=false`);worst=worst.concat(w.__wosAud().filter(x=>!(/span\.wos-s56i$/.test(x.sig)&&x.r>=3)).map(x=>t+' '+ui+' '+x.r+' '+x.sig));}}
  ok('every word can be read',!worst.length,[worst.length,worst.slice(0,6)]);
  const look=E(`new Set(['aurora','sunset','forest','ocean','candy','graphite','nord','dracula','gruvbox','synth','matrix'].map(t=>{WOS.theme=t;WOS.glass={all:false};wosRender();const c=getComputedStyle(document.querySelector('.wos-win'));return c.backgroundColor+getComputedStyle(document.querySelector('#wos-root')).background})).size`);ok('every theme has its own look',look===11,look);
  ok('no page errors',!w.errs.filter(e=>!/Could not load|navigation/i.test(e)).length,w.errs.slice(0,3));
  console.log(bad?bad+' FAILED':'all ok');process.exit(bad?1:0);
})().catch(e=>{console.log('FAIL crashed',e.stack.slice(0,600));process.exit(1);});
