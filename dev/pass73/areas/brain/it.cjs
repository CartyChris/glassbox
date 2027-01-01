const {boot,newIdb,dumpLs,sleep}=require('../../pw/boot.cjs');const f=process.argv[2];let bad=0;
const ok=(n,c,x)=>{if(!c){bad++;console.log('FAIL',n,JSON.stringify(x===undefined?'':x).slice(0,400));}};
const shim=w=>{Object.defineProperty(w.HTMLElement.prototype,'innerText',{get(){return this.textContent},set(v){this.textContent=v}});
  w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:5}):/^create/.test(String(k))?()=>({addColorStop(){}}):()=>{},set:()=>true});
  w.__dl=[];w.URL.createObjectURL=b=>{if(!(b instanceof w.Blob))throw new TypeError('not a Blob');w.__last=b;return 'blob:x'};w.URL.revokeObjectURL=()=>{};
  w.HTMLAnchorElement.prototype.click=function(){if(this.download)w.__dl.push({name:this.download,blob:w.__last});};return w;};
const text=(w,b)=>new Promise(r=>{const x=new w.FileReader();x.onload=()=>r(x.result);x.readAsText(b);});
/* each check runs alone: one that throws on an old build is a failure, not the end */
const T=async(n,fn)=>{try{await fn();}catch(e){ok(n,false,String(e).slice(0,200));}};
(async()=>{
  const idb=newIdb();let w=shim(await boot(f,{idb}));const E=c=>w.eval(c),q=s=>w.document.querySelector(s);
  await T('import keeps notes',async()=>{
    await E(`(async()=>{BRAIN.docs=[];for(let i=0;i<3;i++)await brainAdd({name:'mine '+i,body:'my own important note '+i});})()`);
    const r=await E(`brainImportDocs({format:{id:'markdown',name:'Plain'},docs:Array.from({length:520},(_,i)=>({name:'n'+i,body:'body '+i,tags:[],links:[],path:'a/n'+i+'.md',folder:'a'}))})`);
    ok('an import does not push out notes you had',E(`BRAIN.docs.filter(d=>/^mine/.test(d.name)).length`)===3,[r,E('BRAIN.docs.length')]);});
  await T('files',async()=>{
    await E(`(async()=>{BRAIN.docs=[];for(const n of ['日本語','русский','Plan!','plan'])await brainAdd({name:n,body:'body of '+n});})()`);
    const z=await E(`(async()=>{const b=await brainZip();return await new Promise(r=>{const f=new FileReader();f.onload=async()=>r((await lxUnzip(f.result)).entries.map(e=>e.path));f.readAsArrayBuffer(b);});})()`);
    ok('the zip has every note',z.length===5,z);});
  await T('round trip',async()=>{
    const r=E(`(()=>{const d={id:'q',name:'My plan: v2',kind:'decision',tags:['a','b'],body:'text here',ts:'2026-01-02T03:04:05.000Z',source:'s'};const s=brainScan([{path:'my-plan.md',text:brainDocText(d)}]).docs[0];return [s.name,s.kind,s.ts,s.body,s.tags.join()];})()`);
    ok('an exported note comes back as itself',r[0]==='My plan: v2'&&r[1]==='decision'&&r[2]==='2026-01-02T03:04:05.000Z',r);
    ok('Obsidian tag lists are read',E(`brainParseFile('a.md','---\\ntags:\\n  - alpha\\n  - beta\\n---\\nhello','obsidian').tags.join()`)==='alpha,beta');});
  await T('import from files',async()=>{
    w.BIFILES=[new w.File(['one text'],'README.md'),new w.File(['# x'],'c.markdown'),new w.File([''],'blank.md')];
    await E(`(async()=>{BRAIN.docs=[];await brainAdd({name:'README',body:'my own readme'});Object.defineProperty($('#bi-one71')||$('#bi-files'),'files',{configurable:true,get:()=>BIFILES});$('#bi-scan').click();await sleep(300);$('#bi-import').click();await sleep(400);})()`);
    const t=q('#bi-out').textContent;ok('what was left out is named',/README/.test(t)&&/blank/.test(t)&&/yours was kept/.test(t)&&E(`BRAIN.docs.some(d=>d.name==='c')`),t.replace(/\s+/g,' '));
    await E(`(async()=>{$('#bi-over').checked=true;$('#bi-scan').click();await sleep(300);$('#bi-import').click();await sleep(400);})()`);
    ok('overwriting keeps the old text',E(`BRAIN.docs.find(d=>d.name==='README').body`)==='one text'&&(await E(`bin71List()`)).some(x=>x.doc.body==='my own readme'));});
  await T('delete',async()=>{
    await E(`(async()=>{BRAIN.docs=[];await brainAdd({name:'keep',body:'keep keep keep'});await brainAdd({name:'kill',body:'kill'});go('forge');renderBrainList();const b=document.querySelector('#brain-list [data-bdel]');await brainAdd({name:'background',body:'new from a relay'});b.click();await sleep(150);})()`);
    ok('delete takes the note you pressed',E(`BRAIN.docs.map(d=>d.name).sort().join()`)==='background,keep',E(`BRAIN.docs.map(d=>d.name)`));
    const u=q('#undo71 button');ok('there is an undo',!!u);if(u){u.click();await sleep(150);}
    ok('undo brings it back',E(`BRAIN.docs.some(d=>d.name==='kill')`));
    await E(`(async()=>{$('#brain-clear').click();await sleep(200);})()`);const n=E('BRAIN.docs.length');
    await E(`(async()=>{await bin71Show();await sleep(100);$('#bin71-all').click();await sleep(200);})()`);
    ok('clear all can be put back',n===0&&E('BRAIN.docs.length')>=3&&!E('BRAIN.docs').some((d,i,a)=>a.findIndex(x=>x.id===d.id)!==i),[n,E('BRAIN.docs.length')]);});
  await T('edit a note',async()=>{
    await E(`(async()=>{const d=BRAIN.docs.find(x=>x.name==='keep');note71(d.id);$('#ne71-body').value='edited';$('#ne71-body').dispatchEvent(new Event('input'));closeModal();note71(d.id);})()`);
    ok('words typed and not saved come back',q('#ne71-body').value==='edited');
    await E(`(async()=>{$('#ne71-save').click();await sleep(200);})()`);ok('the edit is saved',E(`BRAIN.docs.find(x=>x.name==='keep').body`)==='edited');
    ok('the text before it is kept',(await E('bin71List()')).some(x=>x.doc.body==='keep keep keep'));
    await E(`(async()=>{go('forge');$('#brain-new').onclick();$('#nb-name').value='once';$('#nb-body').value='b';const b=$('#nb-save');b.click();b.click();await sleep(250);})()`);
    ok('two taps make one note',E(`BRAIN.docs.filter(d=>d.name==='once').length`)===1);});
  await T('two windows',async()=>{
    const ls=dumpLs(w);const w2=shim(await boot(f,{idb,ls}));
    await E(`brainAdd({name:'from A',body:'aaa'})`);await w2.eval(`brainAdd({name:'from B',body:'bbb'})`);
    const l=(await E(`IDB.getStrict(brainKey())`)).docs.map(d=>d.name);ok('both windows keep their notes',l.includes('from A')&&l.includes('from B'),l);w2.close();});
  await T('failed read',async()=>{
    const ls=dumpLs(w),n=(await E(`IDB.getStrict(brainKey())`)).docs.length;
    const html=f;const w3=await new Promise(async r=>{const p=boot(html,{idb,ls});p.then(r);});shim(w3);
    /* a window whose first read failed */
    await w3.eval(`(async()=>{const g=IDB.getStrict,h=IDB.get;IDB.getStrict=async()=>{throw new Error('x')};IDB.get=async(k,d)=>d;BRAIN.docs=[];await brainLoad();await brainAdd({name:'after',body:'x'});IDB.getStrict=g;IDB.get=h;await brainAdd({name:'after2',body:'y'});})()`);
    const m=(await w3.eval(`IDB.getStrict(brainKey())`)).docs;ok('a failed read never wipes the notes',m.length>=n+1&&m.some(d=>d.name==='from A'),[n,m.length]);w3.close();});
  await T('two windows, more',async()=>{
    const ls=dumpLs(w),w2=shim(await boot(f,{idb,ls})),B=c=>w2.eval(c),held=async()=>(await E(`IDB.getStrict(brainKey())`)).docs;
    await E(`(async()=>{await brainAdd({name:'come back',body:'precious'});await brainAdd({name:'shared',body:'old'});})()`);await B(`brainLoad()`);
    await E(`(async()=>{window.__cb=BRAIN.docs.find(d=>d.name==='come back');await brain71Drop([__cb.id]);})()`);await B(`brainSave()`);await E(`brain71Back([__cb])`);await B(`brainSave()`);await E(`brainSave()`);
    ok('a note put back is not deleted again by another window',(await held()).some(d=>d.name==='come back')&&E(`BRAIN.docs.some(d=>d.name==='come back')`));
    await B(`brainLoad()`);await E(`(async()=>{const d=BRAIN.docs.find(d=>d.name==='shared');d.body='edited in A';d.upd71=Date.now();await brainSave();})()`);await sleep(5);
    await B(`(async()=>{go('forge');renderBrainList();const d=BRAIN.docs.find(x=>x.name==='shared'),c=document.querySelector('[data-bon="'+d.id+'"]');c.checked=false;await c.onchange();})()`);
    const d=(await held()).find(d=>d.name==='shared');ok('switching a note off elsewhere keeps the newer text',d.body==='edited in A'&&d.on===false,d);
    await B(`brainLoad()`);await E(`(async()=>{await brainLoad();const d=BRAIN.docs.find(d=>d.name==='shared');d.body='A text';d.upd71=Date.now();await brainSave();})()`);await sleep(5);
    await B(`(async()=>{const d=BRAIN.docs.find(d=>d.name==='shared');d.body='B text';d.upd71=Date.now();await brainSave();})()`);
    ok('when both edit a note, the text that lost is kept',(await held()).find(d=>d.name==='shared').body==='B text'&&(await E('bin71List()')).some(x=>x.doc.body==='A text'));
    await B(`(async()=>{BRAIN={on:false,tier:'none',docs:[],dirName:'',autoWrite:true,writerModel:'',injectLimit:14000};BR71.key='';BR71.seen=new Set();})()`);await E(`(async()=>{BRAIN.on=true;BRAIN.injectLimit=9000;await brainSave();})()`);await B(`brainAdd({name:'early',body:'x'})`);
    const h=await E(`IDB.getStrict(brainKey())`);ok('a note saved before the Brain was read does not reset its settings',h.on===true&&h.injectLimit===9000,[h.on,h.injectLimit]);w2.close();await E('brainLoad()');});
  await T('full',async()=>{
    await E(`(async()=>{window.__was=BRAIN.docs.slice();BRAIN.docs=Array.from({length:2000},(_,i)=>({id:'i'+i,name:'k'+i,body:'b',ts:new Date(2e12-i*1000).toISOString(),on:true,tags:[],kind:'insight',file:'k'+i+'.md'}));BRAIN.docs[3].ts='2001-01-01T00:00:00.000Z';
      const s=IDB.set;IDB.set=async function(k,v){return /^brainbin/.test(k)?false:s.call(IDB,k,v)};await brainAdd({name:'over',body:'x'});IDB.set=s;})()`);
    ok('with no room to keep a copy, no note is dropped at the limit',E('BRAIN.docs.length')===2001,E('BRAIN.docs.length'));
    await E(`brainAdd({name:'over2',body:'x'})`);ok('at the limit the oldest notes go, by date',E('BRAIN.docs.length')===2000&&!E(`BRAIN.docs.some(d=>d.id==='i3')`)&&E(`BRAIN.docs.some(d=>d.id==='i1998')`));
    /* an older version keeps 500 and cuts the rest off */
    await E(`(async()=>{const h=await IDB.getStrict(brainKey());h.docs.length=500;await IDB.set(brainKey(),h);})()`);const w4=shim(await boot(f,{idb,ls:dumpLs(w)}));
    ok('notes an older version cut off are in Recently deleted',(await w4.eval('bin71List()')).filter(x=>/older version/.test(x.why)).length===1500);w4.close();
    await E(`(async()=>{BRAIN.docs=__was;BR71.seen=new Set();BR71.at=new Map();await IDB.set(brainKey(),null);await brainSave();await bin71Take(()=>false);})()`);});
  await T('same names',async()=>{
    const r=await E(`(async()=>{await brainAdd({name:'Twin',body:'one'});await brainAdd({name:'Twin',body:'two'});return await brainImportDocs(brainScan(BRAIN.docs.filter(d=>d.name==='Twin').map(d=>({path:d.file,text:brainDocText(d)}))),{});})()`);ok('your own export adds nothing twice',r.added===0&&r.same===2,r);});
  await T('many lines',async()=>{ok('a very large Brain still answers',E(`(()=>{const k=BRAIN.docs;BRAIN.on=true;BRAIN.docs=Array.from({length:10},(_,i)=>({id:'z'+i,name:'z'+i,body:'a line about gliders\\n'.repeat(14000),on:true,kind:'insight',tags:[]}));try{return brainBlock(8000,'gliders').length>100;}finally{BRAIN.docs=k;}})()`)===true);});
  await T('restore',async()=>{
    await E(`(async()=>{const k=await IDB.getStrict(brainKey());window.__n=BRAIN.docs.length;const v=JSON.parse(JSON.stringify(k));v.docs=v.docs.slice(0,1);const c={id:'ckx',label:'t',ts:nowISO()};CKPTS.unshift(c);await IDB.set(ckptKey('ckx'),{data:{},brain:v});await ckptRestore('ckx');await brainSave();})()`);
    ok('a restored Brain is not mixed with the one before it',(await E(`IDB.getStrict(brainKey())`)).docs.length===1);});
  await T('calc sheets',async()=>{
    E(`(()=>{go('office');window.__ofc=JSON.parse(JSON.stringify(OFC));ofcNewBook();const b=ofcBook();b.sheets=[{name:'Alpha',cells:{}},{name:'Beta',cells:{A1:'beta data'}}];b.active=0;OFC.sel='A1';ofcSet('A1','alpha data');ofc71Manage();document.querySelector('#om71-dels').click();ofcUndo();})()`);
    ok('Undo after a sheet is deleted leaves the other sheets alone',E(`ofcBook().sheets.length`)===1&&E(`ofcBook().sheets[0].cells.A1`)==='beta data',E('ofcBook().sheets'));
    await E(`(async()=>{officeModeSwitch('generate');office71Kind('xlsx');OFFICE.doc=null;OFFICE.revs=[];OFFICE.rev=-1;const g=officeGenerate;$('#of-brief').value='x';officeGenerate=async()=>{office71Kind('docx');return{ok:true,doc:{title:'Sheet',sheets:[{name:'a',rows:[['1']]}]},cost:0};};await $('#of-go').onclick();officeGenerate=g;})()`);
    ok('a file made while you looked at another kind goes to its own kind',E('OFFICE.kind')==='xlsx'&&!!E('OFFICE.doc.sheets'),E('OFFICE.kind'));
    E(`OFC=__ofc;OFC_UNDO=[];OFC_REDO=[];ofcSaveState();`);});
  await T('preset undo',async()=>{
    E(`(()=>{store.set('lib',[{id:'l1',name:'one'}]);go('library');renderLibrary();document.querySelector('[data-dl="l1"]').click();store.set('lib',[{id:'l2',name:'made since'}]);})()`);q('#undo71 button').click();await sleep(40);
    ok('undoing a deleted preset keeps one made since',E(`store.get('lib',[]).map(x=>x.id).sort().join()`)==='l1,l2',E(`store.get('lib',[])`));});
  await T('assistant',async()=>{
    await E(`(async()=>{BRAIN.docs=[];for(const [n,b] of [['Parking','The visitor parking code changes each Monday morning'],['Launch date','We launch the glider on the ninth of March'],['Lunch','Soup is served at noon in the east hall']])await brainAdd({name:n,body:b});BRAIN.on=true;ASST.useBrain=true;ACHATS=[];ACHAT=null;window.__sys='';
      streamComplete=async(o)=>{window.__sys=JSON.stringify(o.messages);return Object.assign(accInit(),{content:'On the ninth.',finishReason:'stop'});};nt41Eligible=()=>false;go('assistant');await asstSend('when is the glider launch date?');})()`);
    const s=E('__sys');ok('notes are picked for the question',/ninth of March/.test(s)&&!/Soup is served/.test(s),s.slice(-900));
    ok('the answer says which notes',/Launch date/.test((q('.n71')||{}).textContent||''),(q('.n71')||{}).textContent);
    const b=q('.n71 [data-note71]');if(b){b.click();ok('and opens them',(q('#ne71-name')||{}).value==='Launch date');E('closeModal()');}
    ok('use is counted',E(`BRAIN.docs.find(d=>d.name==='Launch date').hits`)===1&&!E(`BRAIN.docs.find(d=>d.name==='Lunch').hits`));
    const B=E(`(()=>{BRAIN.docs.unshift({id:'zz',name:'Essay',body:'The glider launch '+'goes on and on without a stop '.repeat(120),on:true,kind:'insight',tags:[],ts:nowISO()});const b=brainBlock(1500,'glider launch ninth march');BRAIN.docs.shift();return b;})()`);
    ok('one huge paragraph does not hide the rest',/ninth of March/.test(B),B.slice(0,200));});
  await T('search',async()=>{
    E(`creationSave({title:'Space shooter',files:{'index.html':'x'}})`);
    ok('creations are found by title',E(`omniSearch('shooter').some(r=>r.kind==='Creation')`));
    ok('words in any order',E(`omniSearch('march glider').some(r=>r.title==='Launch date')`));
    E(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'k',metaKey:true,bubbles:true,cancelable:true}))`);
    ok('one search window opens, not two',!!q('.pal')&&!q('#omni').classList.contains('open'));
    E(`(()=>{const i=$('#pal-q');i.value='glider march';i.dispatchEvent(new Event('input'));[...document.querySelectorAll('.palrow')].find(r=>/Launch date/.test(r.textContent)).click();})()`);
    ok('a note opens from search',(q('#ne71-name')||{}).value==='Launch date');E('closeModal()');
    E(`(()=>{closePalette();const c=ACHATS[0];ACHAT=null;openPalette();const i=$('#pal-q');i.value=c.title;i.dispatchEvent(new Event('input'));[...document.querySelectorAll('.palrow')].find(r=>/Chat$/.test(r.textContent.trim())).click();})()`);
    ok('a chat opens from search',E('ACHAT===ACHATS[0].id'));});
  await T('library',async()=>{
    E(`SKILLS.unshift({name:'zz',desc:'Use when writing tests',body:'# Heading\\nDo x',on:true,files:{'a.md':'x'}});skillEditor(0);$('#sk-save').click()`);
    ok('editing a skill keeps its description and files',E('SKILLS[0].desc')==='Use when writing tests'&&!!E('SKILLS[0].files'),E('SKILLS[0]'));
    E(`go('library');renderSkills();document.querySelector('#skill-list [data-del]').click()`);ok('deleting a skill can be undone',!E(`SKILLS.some(s=>s.name==='zz')`)&&!!q('#undo71 button'));
    q('#undo71 button').click();await sleep(50);ok('and it comes back',E('SKILLS[0].name')==='zz');
    const n=E('PROMPTS.length');E(`renderPrompts();document.querySelector('#prompt-list [data-del]').click()`);q('#undo71 button').click();await sleep(50);ok('a prompt too',E('PROMPTS.length')===n);});
  await T('office downloads',async()=>{
    E(`go('office');__dl=[];OFFICE.kind='docx';officePush({title:'Hello',blocks:[{type:'para',text:'x'}]},'generated');officeRender();$('#of-dl').click()`);await sleep(400);
    ok('a generated document downloads',E('__dl.length')===1&&E('__dl[0].name')==='Hello.docx',[E('__dl'),q('#toast').textContent]);
    E(`__dl=[];ofwEl().innerHTML='<h1>T</h1><p>body text here</p>'`);await E(`ofwExport('txt')`);
    ok('Writer text export holds the text',E('__dl[0].name')==='Untitled 1.txt'&&/body text here/.test(await text(w,E('__dl[0].blob'))),E('__dl[0].name'));
    E(`__dl=[];officeModeSwitch('live');ofcSet('A1','5')`);await E(`ofcExport('csv')`);ok('CSV export holds the sheet',E('__dl[0].name')==='Workbook 1.csv'&&await text(w,E('__dl[0].blob'))==='5',E('__dl[0].name'));});
  await T('calc typing',async()=>{
    E(`(()=>{$('#of-live-kind').value='sheet-native';officeLiveRenderMode();$('#ofc-grid [data-k="B2"]').click();const x=$('#ofc-fx');x.value='typed';x.dispatchEvent(new Event('input'));$('#ofc-grid [data-k="C3"]').click();})()`);
    ok('tapping another cell keeps what you typed',E(`ofcSheet().cells.B2`)==='typed',E('ofcSheet().cells'));
    E(`(()=>{const x=$('#ofc-fx');x.value='=SUM(';x.dispatchEvent(new Event('input'));$('#ofc-grid [data-k="A1"]').click();x.value+=':';$('#ofc-grid [data-k="A2"]').click();})()`);
    ok('tapping a cell writes it into the formula',q('#ofc-fx').value==='=SUM(A1:A2',q('#ofc-fx').value);E('OFC71.on=false');
    E(`ofc71Paste('a\\tb\\n"x\\ty"\\t2')`);ok('a pasted table fills cells',E(`ofcSheet().cells.C3+ofcSheet().cells.D3+ofcSheet().cells.D4`)==='ab2',E('ofcSheet().cells'));
    const t=Date.now();E(`(()=>{const c={A1:'1'};for(let i=2;i<=19;i++)c['A'+i]='=A'+(i-1)+'+A'+(i-1)+'*0';for(let r=0;r<19;r++)ofcDisplay({name:'s',cells:c},0,r);})()`);ok('a running balance is quick',Date.now()-t<900,Date.now()-t);});
  await T('writer and ai',async()=>{
    await E(`(async()=>{ofwNewDoc('D','<p>my long text</p>');ofwEl().innerHTML='<p>my long text</p>';ofwSaveDoc();$('#ofw-act').value='rewrite';streamComplete=async()=>Object.assign(accInit(),{content:'<p>half',finishReason:'length'});await ofwAI();})()`);
    ok('a cut off answer leaves the document alone',/my long text/.test(E('ofwEl().innerHTML')),E('ofwEl().innerHTML'));
    await E(`(async()=>{streamComplete=async()=>Object.assign(accInit(),{content:'<p onclick="x()">new</p><img src=x onerror="window.__xss=1">',finishReason:'stop'});await ofwAI();})()`);
    ok('model code does not get in',!/onclick|onerror/.test(E('ofwEl().innerHTML')),E('ofwEl().innerHTML'));
    const u=q('#undo71 button');if(u)u.click();await sleep(80);ok('an AI change can be undone',/my long text/.test(E('ofwEl().innerHTML')));
    await E(`(async()=>{streamComplete=async()=>{ofwSaveDoc();ofwNewDoc('Other','<p>other</p>');ofwEl().innerHTML='<p>other</p>';return Object.assign(accInit(),{content:'<p>late</p>',finishReason:'stop'});};await ofwAI();ofwSaveDoc();})()`);
    ok('a late answer does not land in another document',E(`OFW.docs.find(d=>d.name==='Other').html`)==='<p>other</p>',E(`OFW.docs.map(d=>d.name+d.html)`));
    E(`(()=>{const d=OFW.docs.find(x=>x.name==='Other');ofwOpenDoc(d.id);$('#ofw-del').click();})()`);await sleep(120);const g=!E(`OFW.docs.some(d=>d.name==='Other')`);q('#undo71 button').click();await sleep(80);
    ok('a deleted document comes back',g&&E(`OFW.docs.some(d=>d.name==='Other'&&/other/.test(d.html))`));
    E(`ofwEl().innerHTML='<p>find me</p>';ofwFind('find');ofwSaveDoc()`);ok('find marks are not saved',!/ofw-hit/.test(E('ofwDoc().html')));
    E(`(()=>{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(){const e=new Error('q');e.name='QuotaExceededError';throw e};try{ofwSaveDoc();}finally{Storage.prototype.setItem=o}})()`);ok('a failed save does not say saved',!/^saved$/.test(q('#ofw-saved').textContent),q('#ofw-saved').textContent);
    E(`window.print=()=>{const p=document.querySelector('body>#print71');window.__pr=p?p.textContent:''};$('#ofw-print').click()`);await sleep(120);ok('print has the page',/find me/.test(E('window.__pr')||''));});
  await T('drafts',async()=>{
    await E(`(async()=>{officeModeSwitch('generate');OFFICE.revs=[];OFFICE.rev=-1;$('#of-kind').value='docx';OFFICE.kind='docx';officePush({title:'Kept',blocks:[{type:'para',text:'paid for'}]},'generated');officeRender();officeApplyEdit('b0.text','by hand');officeGoRev(OFFICE.rev-1);})()`);
    ok('undo takes back a hand edit',E('OFFICE.doc.blocks[0].text')==='paid for',E('OFFICE.revs.length'));
    E(`$('#of-kind').value='xlsx';$('#of-kind').onchange();$('#of-kind').value='docx';$('#of-kind').onchange()`);ok('changing the kind and back keeps the draft',!!E('OFFICE.doc')&&E('OFFICE.doc.title')==='Kept');
    await E(`brain71Drop([BRAIN.docs[0].id])`);await sleep(800);const ls=dumpLs(w);const errs=w.errs.slice();ok('no page errors',!errs.length,errs);w.close();
    w=shim(await boot(f,{idb,ls}));await sleep(300);ok('the draft is there after a reload',!!w.eval('OFFICE.doc')&&w.eval('OFFICE.doc.title')==='Kept');
    const w5=shim(await boot(f,{idb,ls}));await sleep(300);
    await w.eval(`(async()=>{officePush({title:'Newer, from A',blocks:[{type:'para',text:'y'}]},'generated');officeRender();})()`);await sleep(900);await w5.eval(`(async()=>{go('office');officeRender();})()`);await sleep(900);
    ok('opening Office in another window does not write an older draft over a newer one',(await w.eval(`IDB.getStrict('office-drafts71')`)).by.docx.doc.title==='Newer, from A');w5.close();
    ok('the deleted list too',(await w.eval('bin71List()')).length>0);});
  if(process.argv[3]==='sab'){const S=w.eval('GAUNTLET_SABOTAGE').filter(s=>/-71$/.test(s.id));for(const s of S){const r=w.eval('sabotageOne')(s);ok('sabotage '+s.id,r.caught&&r.failedCases.some(c=>w.eval('0')===0&&!/^(layout|phone)/.test(c)),r);console.log(s.id,r.failedCases.filter(c=>!SKIP.has(c)).join());}}
  console.log(bad?bad+' FAILED':'all ok');process.exit(bad?1:0);
})();
const SKIP=new Set((()=>{try{return JSON.parse(process.env.GB_SKIP||'[]');}catch(_){return[];}})());
