const {boot,newIdb,dumpLs,sleep}=require('../../pw/boot.cjs');const f=process.argv[2];let bad=0;
const ok=(n,c,x)=>{if(!c){bad++;console.log('FAIL',n,JSON.stringify(x===undefined?'':x).slice(0,400));}};
(async()=>{
  const idb=newIdb();let w=await boot(f,{idb}),E=c=>w.eval(c);
  const T=async(n,fn)=>{try{await fn();}catch(e){ok(n,false,'threw: '+e.message);}};
  const mock=()=>E(`window.__calls=[];ASST.native='text';ASST.useTools=false;AUTO_CONTINUE=false;streamComplete=(o,up,sg,l)=>new Promise((res,rej)=>{const c={o,up:up||(()=>{}),res,rej,sg};__calls.push(c);if(sg)sg.addEventListener('abort',()=>rej(new DOMException('aborted','AbortError')));});streamCompleteOnce=streamComplete;`);
  const q=s=>E(`(document.querySelector(${JSON.stringify(s)})||{}).textContent||''`);
  const type=async t=>{E(`{const i=document.querySelector('#asst-input');i.value=${JSON.stringify(t)};i.dispatchEvent(new Event('input',{bubbles:true}));}`);};
  const send=async t=>{await type(t);E(`document.querySelector('#asst-send').click()`);await sleep(60);};
  const last=k=>E(`JSON.parse(JSON.stringify((achat()||{msgs:[]}).msgs.slice(-1)[0]||{}))`);
  const reload=async()=>{const ls=dumpLs(w);w.close();w=await boot(f,{idb,ls});await sleep(300);mock();E(`go('assistant')`);};
  const fin=async(i,t)=>{E(`__calls[${i}].up({content:${JSON.stringify(t)}});__calls[${i}].res({content:${JSON.stringify(t)},finishReason:'stop',cost:0})`);await sleep(150);};
  mock();E(`go('assistant')`);

  await T('closed page',async()=>{
    await send('what is a lighthouse');E(`__calls[0].up({content:'A lighthouse is a tower that'})`);await sleep(1200);E(`__calls[0].up({content:'A lighthouse is a tower that shines'})`);await sleep(250);
    await reload();
    const c=E(`JSON.parse(JSON.stringify(ACHATS.find(c=>c.msgs.some(m=>/lighthouse/.test(m.content)))||null))`);
    ok('the question is there after the page closed mid answer',!!c,c);
    ok('and what was written so far, not marked as running',c&&/tower that/.test(c.msgs[1].content)&&!c.msgs[1].streaming&&c.msgs[1].cut==='closed',c&&c.msgs[1]);
    ok('the chat that was open is open again',E('!!achat()&&achat().msgs.length===2'),E('ACHAT'));
    ok('with a way to go on',/Continue/.test(q('#asst-thread')),q('#asst-thread').slice(-200));
    E(`document.querySelector('[data-t64cont]').click()`);await sleep(60);E(`__calls[0].res({content:' over the sea.',finishReason:'stop',cost:0})`);await sleep(200);
    ok('Continue joins the rest on',/shines over the sea\.$/.test(last().content)&&!last().cut,last());
  });
  await T('dropped connection',async()=>{
    E(`document.querySelector('#asst-new').click();__calls.length=0`);await send('two');E(`__calls[0].up({content:'Half of the answer'});__calls[0].rej(new TypeError('Load failed'))`);await sleep(200);
    ok('a dropped connection keeps the half with Continue',last().cut==='lost'&&last().content==='Half of the answer'&&!last().error&&/Continue/.test(q('#asst-thread')),last());
  });
  await T('retry',async()=>{
    E(`document.querySelector('#asst-new').click();__calls.length=0`);await send('pick a colour');await fin(0,'Blue it is.');
    E(`document.querySelector('[data-t40retry]').click()`);await sleep(60);await fin(1,'Green it is.');
    ok('try again answers',last().content==='Green it is.',last());
    ok('and says there are two',/Answer 2 of 2/.test(q('#asst-thread')),q('#asst-thread').slice(-200));
    E(`document.querySelector('[data-alt71]').click()`);await sleep(50);ok('the first answer is one tap away',last().content==='Blue it is.'&&/Answer 1 of 2/.test(q('#asst-thread')),last());
    E(`[...document.querySelectorAll('[data-alt71]')].pop().click()`);await sleep(50);ok('and back',last().content==='Green it is.',last());
    await reload();ok('kept after a reload',E(`ACHATS.some(c=>c.msgs.some(m=>(m.alts71||[]).some(a=>a[0].content==='Blue it is.')))`),E(`JSON.stringify(ACHATS.map(c=>c.msgs.map(m=>[m.content,m.alts71&&m.alts71.length])))`));
  });
  await T('drafts',async()=>{
    const a=E('ACHAT');await type('a long half written thought');
    E(`document.querySelector('#asst-new').click()`);await sleep(30);ok('a new chat starts empty',E(`document.querySelector('#asst-input').value`)==='',E(`document.querySelector('#asst-input').value`));
    await type('other words');E(`T40.ctx.push({id:'f1',name:'notes.txt',kind:'text',text:'file body'});ctx40Render()`);
    E(`document.querySelector('.asst-chat[data-id="${a}"]').click()`);await sleep(30);
    ok('the first chat has its own text back',E(`document.querySelector('#asst-input').value`)==='a long half written thought',E(`document.querySelector('#asst-input').value`));
    ok('without the file of the other',E('T40.ctx.length')===0);ok('the other is marked',/Draft/.test(q('#asst-list')));
    await sleep(600);await reload();
    ok('a draft is there after a reload',E(`document.querySelector('#asst-input').value`)==='a long half written thought',E(`document.querySelector('#asst-input').value`));
    const b=E(`(ACHATS.find(c=>!c.msgs.length)||{}).id`);E(`document.querySelector('.asst-chat[data-id="${b}"]').click()`);await sleep(30);
    ok('and the other draft with its file',E(`document.querySelector('#asst-input').value+'|'+T40.ctx.map(x=>x.name+x.text).join()`)==='other words|notes.txtfile body',E(`document.querySelector('#asst-input').value+'|'+T40.ctx.map(x=>x.name).join()`));
    E(`__calls.length=0;document.querySelector('#asst-send').click()`);await sleep(80);ok('the file goes with the message',/file body/.test(E(`JSON.stringify(__calls[0].o.messages)`)));await fin(0,'Read it.');
    await sleep(500);ok('a sent draft is gone',!E(`JSON.stringify(store.get('asstDrafts71',{}))`).includes('other words'));
    const n=E(`achat().msgs.length`);E(`document.querySelector('[data-rewind38]').click()`);await sleep(50);
    ok('edit and resend gives back the words and the file',E(`document.querySelector('#asst-input').value+'|'+T40.ctx.map(x=>x.name+':'+x.text).join()`)==='other words|notes.txt:file body',E(`document.querySelector('#asst-input').value.slice(0,80)+'|'+T40.ctx.length`));
    ok('and it can be sent at once',!E(`document.querySelector('#asst-send').disabled`),n);
    E(`document.querySelector('#asst-input').value='';T40.ctx=[];ctx40Render();grow40()`);
  });
  await T('drafts of two windows',async()=>{
    await sleep(500);E(`window.__two=ACHATS.filter(c=>c.id!==ACHAT)[0].id;{const d=store.get('asstDrafts71',{});d[__two]={t:'typed in the other window',at:Date.now()+5,n:1};store.set('asstDrafts71',d);}`);
    await E(`IDB.get('asst-att71',null).then(b=>IDB.set('asst-att71',Object.assign(b||{},{[__two]:{t:'',ctx:[{id:'o1',name:'other.txt',kind:'text',text:'from there'}]}})))`);await sleep(20);
    E(`T40.ctx.push({id:'m1',name:'mine.txt',kind:'text',text:'x'});ctx40Render()`);await type('typed here');await sleep(600);
    ok('a draft typed in another window is not written over',E(`(store.get('asstDrafts71',{})[__two]||{}).t`)==='typed in the other window',E(`JSON.stringify(store.get('asstDrafts71',{}))`).slice(0,300));
    ok('nor are its files',await E(`IDB.get('asst-att71',null).then(b=>!!b&&!!b[__two]&&b[__two].ctx[0].name==='other.txt'&&!!b[ACHAT])`));
    E(`T40.ctx=[];delete CH_DRAFT71.map[__two];ctx40Render()`);await type('');await sleep(500);
  });
  await T('home',async()=>{
    E(`document.querySelector('.asst-chat').click()`);await type('unsent here');E(`go('home');homeRender42();T40.ctx.push({id:'h1',name:'h.txt',kind:'text',text:'home file'});__calls.length=0`);const was=E('ACHAT');
    E(`{const i=document.querySelector('#home-input');i.value='from home';i.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#home-send').click()}`);await sleep(100);
    ok('what was attached on Home goes along',/home file/.test(E(`__calls.length?JSON.stringify(__calls[0].o.messages):''`)));await fin(0,'Hi.');
    E(`chHas71Draft`);ok('and the words in the other chat are kept',E(`DRAFT_=(CH_DRAFT71.map['${was}']||{}).t`)==='unsent here',E(`JSON.stringify(CH_DRAFT71.map)`).slice(0,300));
  });
  await T('a plugin says no',async()=>{
    E(`document.querySelector('#asst-new').click();window.__pp=plug53Prompt;plug53Prompt=async()=>({deny:'not now'})`);await send('precious words');E(`plug53Prompt=__pp`);
    ok('a stopped message goes back in the box',E(`document.querySelector('#asst-input').value`)==='precious words',E(`document.querySelector('#asst-input').value`));await type('');
  });
  await T('two chats at once',async()=>{
    E(`document.querySelector('#asst-new').click();__calls.length=0`);await send('first');const a=E('ACHAT');
    E(`document.querySelector('#asst-new').click()`);await send('second');const b=E('ACHAT');ok('both are running',E('__calls.length')===2&&a!==b);
    E(`document.querySelector('.asst-chat[data-id="${a}"]').click();document.querySelector('#asst-send').click()`);await sleep(120);
    ok('Stop stops the chat on screen and not the other',E('__calls[0].sg.aborted')===true&&E('__calls[1].sg.aborted')===false,[E('__calls[0].sg.aborted'),E('__calls[1].sg.aborted')]);
    await fin(1,'Second answer.');ok('the other finishes',E(`ACHATS.find(c=>c.id==='${b}').msgs[1].content`)==='Second answer.');
  });
  await T('a turn belongs to its chat',async()=>{
    E(`document.querySelector('#asst-new').click();achat().model='gguf/on-this-device';ASST.model='some/cloud';renderAsst();__calls.length=0`);await send('private words');
    E(`document.querySelector('#asst-new').click()`);await fin(0,'I will look that up now.');await sleep(60);
    ok('what is asked again goes to the model of that chat, not of the one on screen',E('__calls.length')===2&&E('__calls[1].o.model')==='gguf/on-this-device',E(`JSON.stringify(__calls.map(c=>c.o.model))`));await fin(1,'Here is the answer.');E(`ASST.model=''`);
  });
  await T('one Continue',async()=>{
    E(`window.__d={id:'own1',title:'t',ts:nowISO(),msgs:[{role:'user',content:'q'},{role:'assistant',content:'The tide comes in twice a',cut:'closed'}]};ACHATS.unshift(__d)`);
    await E(`(async()=>{await lr48Put({id:'j1',label:'assistant',state:'interrupted',content:'The tide comes in twice a day, near',ts:1});await lr48Put({id:'j2',label:'studio',state:'interrupted',content:'Something else',ts:2});await lr48Recover();})()`);
    ok('an answer that goes on in its chat is not offered a second time in Local',E(`lr48List().then(l=>l.map(r=>r.id).join())`)&&(await E(`lr48List().then(l=>l.filter(r=>/^j/.test(r.id)).map(r=>r.id).join())`))==='j2',await E(`lr48List().then(l=>JSON.stringify(l.map(r=>[r.id,r.label,r.state])))`));
    ok('and the words only the other copy had are in the chat',E(`__d.msgs[1].content`)==='The tide comes in twice a day, near',E(`__d.msgs[1].content`));
    ok('a small model goes on with the picture',E(`JSON.stringify(fin64ContMsgs({messages:[{role:'user',content:'what is this',ids59:['p1']}]},'It is a','gguf/x')).includes('p1')`));
    await E(`lr48Drop('j2')`);
  });
  await T('the journal can be older than the chat',async()=>{
    E(`window.__c={id:'old1',title:'t',ts:nowISO(),msgs:[{role:'user',content:'q'},{role:'assistant',content:'',streaming:true,tools:[{name:'a'},{name:'b'}]}],sv71:200};ACHATS.unshift(__c)`);
    await E(`IDB.set('asst-live71:old1',JSON.stringify({win:'gone',at:100,from:0,msgs:[{role:'user',content:'q'},{role:'assistant',content:'',streaming:true,tools:[]}]}))`);await E(`chHeal71()`);
    ok('steps saved after the last journal entry are kept',E(`__c.msgs[1].tools.length`)===2&&!E(`__c.msgs[1].streaming`),E(`JSON.stringify(__c)`));
  });
  await T('one at a time',async()=>{
    E(`document.querySelector('#asst-new').click();__calls.length=0`);await send('slow one');await type('and then this');E(`send40()`);await sleep(60);
    ok('a second message waits for the first',E('__calls.length')===1&&E(`document.querySelector('#asst-input').value`)==='and then this',E('__calls.length'));
    ok('and says so',/Waiting/.test(q('#asst-next71')),q('#asst-next71'));
    await fin(0,'Slow answer.');await sleep(100);ok('then it is sent',E('__calls.length')===2&&/and then this/.test(E(`JSON.stringify(__calls[1].o.messages)`)),E('__calls.length'));await fin(1,'Done.');
  });
  await T('delete while running',async()=>{
    E(`document.querySelector('#asst-new').click();__calls.length=0`);await send('bye');const id=E('ACHAT');E(`document.querySelector('#asst-more40').click();document.querySelector('[data-t40m="delete"]').click()`);await sleep(100);
    ok('deleting a chat stops what it was paying for',E('__calls[0].sg.aborted')===true&&!E(`ACHATS.some(c=>c.id==='${id}')`));
  });
  await T('long chat',async()=>{
    E(`ACHATS.unshift({id:'long',title:'long',ts:nowISO(),msgs:Array.from({length:400},(_,k)=>({role:k%2?'assistant':'user',ts:nowISO(),content:k===31?'the heron nests here':'message number '+k}))});ACHAT='long';renderAsst();`);
    const n=E(`document.querySelectorAll('#asst-thread .am').length`);ok('a long chat draws its newest messages',n>=40&&n<=60&&/number 399/.test(q('#asst-thread')),n);
    ok('message and place still match',E(`document.querySelector('#asst-thread').children[399].dataset.t40i`)==='399');
    E(`document.querySelector('.more71,.chMore71,[data-chmore71]').click()`);ok('earlier ones on demand',E(`document.querySelectorAll('#asst-thread .am').length`)===n+100,E(`document.querySelectorAll('#asst-thread .am').length`));
    E(`ACHAT=ACHATS[1].id;renderAsst();document.querySelector('#asst-all71').click()`);ok('a chat in the sheet looks like a row that can be pressed',E(`getComputedStyle(document.querySelector('[data-chopen71]')).minHeight`)==='56px',E(`document.querySelector('[data-chopen71]').className`));ok('all chats, by day',/Today/.test(q('.modal')),q('.modal').slice(0,200));
    E(`{const s=document.querySelector('#chats71-q');s.value='heron nests';s.oninput()}`);await sleep(200);
    ok('found by what was said',E(`document.querySelectorAll('[data-chopen71]').length`)===1&&/heron/.test(E(`document.querySelector('#chats71-list mark').textContent`)),q('#chats71-list').slice(0,300));
    E(`document.querySelector('[data-chopen71]').click()`);ok('and opened at those words',E('ACHAT')==='long'&&!!E(`document.querySelector('[data-t40i="31"].chHit71')`),E('ACHAT'));
  });
  await T('sent from elsewhere',async()=>{
    E(`document.querySelector('#asst-new').click()`);await E(`connRun('assistant',connMake('prompt','sent here','','x'))`);await sleep(60);
    ok('words sent to the Assistant can be sent on at once',/sent here/.test(E(`document.querySelector('#asst-input').value`))&&!E(`document.querySelector('#asst-send').disabled`));await type('');
  });
  await T('group chat',async()=>{
    E(`BOTS=[];botAdd('Ana','Reviewer','','');botAdd('Bo','Maker','','');ASST.mode='group';document.querySelector('#asst-new').click();__calls.length=0`);await send('hello all');await fin(0,'Ana here');await fin(1,'Bo here');await sleep(100);
    ok('a group answers in turn and ends',E(`achat().msgs.length===3&&!achat().msgs.some(m=>m.streaming)&&!CH_RUN71.size`),E(`JSON.stringify(achat().msgs)`));
    E(`document.querySelector('[data-t40retry]').click()`);await sleep(60);await fin(2,'Ana again');await fin(3,'Bo again');await sleep(100);
    E(`document.querySelector('[data-alt71]').click()`);ok('and both earlier answers come back together',E(`achat().msgs.slice(1).map(m=>m.content).join()`)==='Ana here,Bo here',E(`achat().msgs.map(m=>m.content).join()`));E(`ASST.mode='chat'`);
  });
  await T('limits',async()=>{
    E(`window.__keep=ACHATS.slice();ACHATS=Array.from({length:255},(_,i)=>({id:'n'+i,title:'n'+i,ts:'2026-06-01T00:00:00Z',msgs:[{role:'user',content:'x',ts:'2026-06-01T00:00:00Z'}]}));ACHATS[254].pinned=true;ACHATS[253].msgs[0].ts=nowISO();ACHAT='n0';saveAChats()`);
    ok('a pinned chat and one used today stay when the list is full',E(`ACHATS.length===250&&ACHATS.some(c=>c.id==='n254')&&ACHATS.some(c=>c.id==='n253')`),E(`ACHATS.length`));E(`ACHATS=__keep;ACHAT=null;saveAChats()`);await sleep(100);
  });
  await T('two windows',async()=>{
    await sleep(200);const v=await boot(f,{idb,ls:dumpLs(w)});await sleep(300);
    const old=E(`ACHATS.slice(-1)[0].id`);v.eval(`ACHATS.find(c=>c.id==='${old}').msgs.push({role:'user',content:'said in B',ts:nowISO()});ACHATS.unshift({id:'fromB',title:'B',ts:nowISO(),msgs:[{role:'user',content:'b'}]});saveAChats()`);await sleep(100);
    const k=v.localStorage;for(let i=0;i<k.length;i++)w.localStorage.setItem(k.key(i),k.getItem(k.key(i)));
    w.dispatchEvent(new w.StorageEvent('storage',{key:'gb.asstV71',oldValue:'a',newValue:'b'}));await sleep(900);
    E(`ACHATS.unshift({id:'fromA',title:'A',ts:nowISO(),msgs:[]});saveAChats()`);await sleep(150);
    const all=E(`ACHATS.map(c=>c.id+(c.msgs.some(m=>m.content==='said in B')?'+':'')).join()`);ok('a second window no longer wipes the first',/fromB/.test(all)&&/fromA/.test(all)&&all.includes(old+'+'),all.slice(0,300));v.close();
  });
  await T('history',async()=>{
    E(`store.set('runs',Array.from({length:150},(_,i)=>({id:'r'+i,ts:'2026-12-'+String(1+i%28).padStart(2,'0')+'T00:00:00Z',type:'lab',model:'m/x',prompt:'run '+i,text:'',details:[],answer:i===7?'about otters':''})));go('history')`);
    E(`document.querySelector('#hist-search').value='usage';document.querySelector('#hist-search').oninput()`);await sleep(250);E(`document.querySelector('#hist-search').value='details';document.querySelector('#hist-search').oninput()`);await sleep(250);
    ok('History search looks at words, not field names',/No history/.test(q('#hist-list')),q('#hist-count'));
    E(`document.querySelector('#hist-search').value='otters';document.querySelector('#hist-search').oninput()`);await sleep(250);ok('and finds what was said',/run 7/.test(q('#hist-list'))&&/1$/.test(q('#hist-count')),q('#hist-count'));
    E(`document.querySelector('#hist-list [data-del]').click()`);ok('deleted',E(`store.get('runs',[]).length`)===149);E(`[...document.querySelectorAll('#hist-list button')].find(b=>b.textContent==='Undo').click()`);ok('and undone',E(`store.get('runs',[]).some(r=>r.id==='r7')`));
    E(`{const o=document.createElement.bind(document);let inp;document.createElement=t=>{const e=o(t);if(t==='input'){inp=e;e.click=()=>{};}return e;};importHistory();document.createElement=o;
      const d={runs:Array.from({length:150},(_,i)=>({id:'o'+i,ts:'2025-01-01T00:00:00Z',type:'lab',model:'m/x',prompt:'old'}))};Object.defineProperty(inp,'files',{value:[new File([JSON.stringify(d)],'h.json')]});inp.onchange();}`);await sleep(300);
    ok('importing an old file does not push out what you have',E(`store.get('runs',[]).filter(r=>/^r/.test(r.id)).length`)===150,E(`store.get('runs',[]).filter(r=>/^r/.test(r.id)).length`));
  });
  await T('council',async()=>{
    E(`window.__n=0;streamChat=async(o,up)=>{const a={content:'',usage:null,cost:0,details:{}};if(/SYNTHESISER/.test(o.messages[0].content)){if(!window.__n++)throw new Error('busy');a.content='THE BRIEF';}else a.content='my view';up(a,true);return a;};cnMembers=['a/one','b/two'];go('council');document.querySelector('#cn-task').value='build a boat';document.querySelector('#cn-run').click()`);await sleep(300);
    const again=E(`[...document.querySelectorAll('#cn-synthout button')].map(b=>b.textContent).join()`);ok('a failed brief can be written again',/again/.test(again),q('#cn-synthout'));
    E(`document.querySelector('#cn-synthout button').click()`);await sleep(300);ok('without asking the members again',/THE BRIEF/.test(q('#cn-synthout')),q('#cn-synthout'));
    ok('and it is kept in History',E(`store.get('runs',[]).some(r=>r.answer==='THE BRIEF')`));
    ok('a harness finds the Council question',E(`!!document.querySelector(HL_TARGETS.council.input)`));
    E(`cmpModels=['a/one','b/two'];go('compare');document.querySelector('#cmp-prompt').value='why tides';document.querySelector('#cmp-prompt').dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#cmp-run').click()`);await sleep(700);
    E(`[...document.querySelectorAll('#cmp-grid button')].find(b=>/Continue/.test(b.textContent)).click()`);ok('an answer in Compare goes on as a chat with that model',E(`currentView()==='assistant'&&achat().model==='a/one'&&achat().msgs[1].content==='my view'`),E('currentView()'));
    await reload();ok('the Compare question is still there after a reload',E(`document.querySelector('#cmp-prompt').value`)==='why tides',E(`document.querySelector('#cmp-prompt').value`));
  });
  ok('no page errors',!w.errs.length,w.errs.slice(0,3));
  console.log(bad?bad+' FAILED':'all ok');process.exit(bad?1:0);
})();
