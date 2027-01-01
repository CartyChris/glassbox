const {boot,newIdb,dumpLs,sleep}=require('../../pw/boot.cjs');const f=process.argv[2];let bad=0;
const ok=(n,c,x)=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',n,c?'':JSON.stringify(x));};
(async()=>{
  const idb=newIdb();let w=await boot(f,{idb});const E=c=>w.eval(c);
  ok('idb mode',E('IDB.mode')==='idb'&&E('SPILL54.ok')===true,[E('IDB.mode'),E('SPILL54.ok')]);
  // studio history
  E(`go('studio');WS.files={'index.html':'<p>one</p>'};WS.entry=WS.active='index.html';wsSave();WS.files['index.html']='<p>two</p>';wsSave();`);for(let i=0;i<40&&!((await E('sv71List()'))||[]).length;i++)await sleep(100);await sleep(150);
  let L=await E('sv71List()');ok('a version per outside change',L.length>=2&&L[0].files['index.html']==='<p>one</p>',L.map(v=>v.why));
  E(`document.querySelector('#st-history71').click()`);await sleep(100);
  ok('history shows',E(`document.querySelectorAll('#st-hist71 .sv71').length`)>=2,E(`document.querySelector('#st-hist71').innerHTML`).slice(0,300));
  E(`document.querySelector('#st-hist71 [data-sv71]').click()`);await sleep(150);
  ok('going back works',E(`WS.files['index.html']`)==='<p>one</p>',E(`WS.files['index.html']`));
  L=await E('sv71List()');ok('and what you left is kept',L[0].files['index.html']==='<p>two</p>',L[0]);
  const n0=L.length;E(`for(let i=0;i<5;i++){document.querySelector('#st-editor').value+='x';document.querySelector('#st-editor').dispatchEvent(new Event('input'))}`);await sleep(150);
  L=await E('sv71List()');ok('typing is one version',L.length===n0+1,[n0,L.length,L[0]&&L[0].why]);
  // creations spill
  E(`for(let i=0;i<260;i++)creationSave({title:'c'+i,type:'other',files:{'index.html':'<p>'+'y'.repeat(900)+i+'</p>'},entry:'index.html'});`);await sleep(300);
  ok('260 creations kept',E('CREATIONS.length')>=260,E('CREATIONS.length'));ok('localStorage stays small',(w.localStorage.getItem('gb.creations')||'').length<=49152);
  E(`ACHATS=Array.from({length:120},(_,i)=>({id:'a'+i,title:'chat '+i,msgs:[{role:'user',content:'z'.repeat(800)}]}));saveAChats();`);await sleep(300);
  let ls=dumpLs(w);w.close();w=await boot(f,{idb,ls});
  ok('creations back after a reload',E2(w,'CREATIONS.length')>=260,E2(w,'CREATIONS.length'));ok('chats back',E2(w,'ACHATS.length')===120,E2(w,'ACHATS.length'));
  // backup
  const bk=await w.eval('persistCollect()');ok('backup has chats, creations, history',bk.data.assistantchats.length===120&&bk.data.creations.length>=260&&Array.isArray(bk.idb['studio-versions71']),Object.keys(bk.data));
  ok('backup has no key',!('key' in bk.data)&&!('settings' in bk.data));
  // project switch
  const pid=w.eval(`projectCreate('Second').id`);await w.eval(`(async()=>{try{await projectSwitch('${pid}')}catch(e){window.__e=String(e)}})()`);await sleep(300);
  ls=dumpLs(w);w.close();w=await boot(f,{idb,ls});
  ok('second project starts empty',E2(w,'ACTIVE_PROJECT')===pid&&E2(w,'ACHATS.length')===0&&E2(w,'CREATIONS.length')===0,[E2(w,'ACTIVE_PROJECT'),E2(w,'ACHATS.length'),E2(w,'CREATIONS.length')]);
  w.eval(`ACHATS=[{id:'b1',title:'mine',msgs:[]}];saveAChats();`);await sleep(100);
  await w.eval(`projectSwitch('default')`).catch(()=>{});await sleep(300);ls=dumpLs(w);w.close();w=await boot(f,{idb,ls});
  ok('first project has its own back',E2(w,'ACHATS.length')===120&&E2(w,'CREATIONS.length')>=260&&!E2(w,`ACHATS.some(c=>c.id==='b1')`),[E2(w,'ACHATS.length'),E2(w,'CREATIONS.length')]);
  // send to
  await w.eval(`connRun('gen',connMake('image','data:image/png;base64,iVBORw0KGgo=','Cat','design'))`);ok('picture in Create',w.eval(`GEN_ASSETS[0].name`)==='Cat.png'&&/Cat\.png/.test(w.eval(`document.querySelector('#gen-body').textContent`)));
  await w.eval(`connRun('gen',connMake('prompt','a red boat','','x'))`);ok('prompt in Create',w.eval(`document.querySelector('#gen-prompt').value`)==='a red boat');
  await w.eval(`connRun('design',connMake('palette','{"primary":"#22aa66","bg":"#ffffff"}','','x'))`);ok('palette in Design',w.eval('DESIGN.seed+DESIGN.mode')==='#22aa66light',w.eval('DESIGN.seed+DESIGN.mode'));
  await w.eval(`connRun('design',connMake('html','<h1 style="background:linear-gradient(#6366f1,#ec4899)">Hi</h1>','','x'))`);ok('page in Design check',/Hi/.test(w.eval(`document.querySelector('#slop-in').value`)));
  await w.eval(`connRun('studio',connMake('html','<p>sent</p>','','x'))`);ok('page in Studio',w.eval(`WS.files['index.html']`)==='<p>sent</p>');
  console.log('page errors',w.errs.slice(0,5));console.log(bad?bad+' FAILED':'all ok');process.exit(bad?1:0);
  function E2(w,c){return w.eval(c);}
})();
