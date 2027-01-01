  add({id:'cut-off-turn-comes-back',sub:'assistant',uses:['chPut71','chCut71'],
    what:'a turn that was being written when the page closed comes back as far as it got, and is not left running',
    run:()=>{const c={id:'h',msgs:[{role:'user',content:'q'},{role:'assistant',content:'',streaming:true}]};
      const put=g.chPut71(c,{from:0,msgs:[{role:'user',content:'q'},{role:'assistant',content:'half',streaming:true,tools:[{name:'x',status:'run'}]}]});c.msgs.forEach(m=>{if(m.streaming)g.chCut71(m,'closed');});
      const m=c.msgs[1];return [put,m.content,m.streaming,m.cut,m.tools[0].status].join();},expect:v=>v==='true,half,false,closed,err',
    antiWhat:'and a journal from an older turn is never laid over a newer one',
    anti:()=>{const c={id:'h',msgs:[{role:'user',content:'1'},{role:'assistant',content:'a'},{role:'user',content:'2'},{role:'assistant',content:'b'}]};return g.chPut71(c,{from:0,msgs:[{role:'user',content:'1'},{role:'assistant',content:'x'}]})+c.msgs[3].content;},antiExpect:v=>v==='falseb'});
  add({id:'dropped-answer-keeps-its-half',sub:'assistant',uses:['chLost71'],
    what:'when the connection drops half way, what was written stays and can be continued',
    run:()=>['Load failed','TypeError: Failed to fetch','The network connection was lost.','NetworkError when attempting to fetch resource.'].every(e=>{const m={role:'assistant',content:'The first half of a real answer',error:e};return g.chLost71(m)&&m.cut==='lost'&&!m.error;}),expect:v=>v===true,
    antiWhat:'and any other error, or one with nothing written yet, is shown as it is',
    anti:()=>{const a={content:'some text that is here',error:'HTTP 402: out of credit'},b={content:'',error:'Load failed'};return [g.chLost71(a),g.chLost71(b),a.error].join('|');},antiExpect:v=>v==='false|false|HTTP 402: out of credit'});
  add({id:'stop-belongs-to-its-chat',sub:'assistant',uses:['chRun71Start','chRun71End','chBusy71','CH_RUN71'],
    what:'two chats can answer at once, and stopping one leaves the other running',
    run:()=>{const a={id:'sa',msgs:[]},b={id:'sb',msgs:[]},ra={},rb={};
      try{g.chRun71Start(a,ra);g.chRun71Start(b,rb);ra.abort.abort();return [g.chBusy71(a),g.chBusy71(b),rb.abort.signal.aborted].join();}finally{g.chRun71End(ra);g.chRun71End(rb);}},expect:v=>v==='false,true,false',
    antiWhat:'and a finished turn is not running',anti:()=>{const a={id:'sc',msgs:[]},r={};g.chRun71Start(a,r);g.chRun71End(r);return g.chBusy71(a)||g.CH_RUN71.has('sc');},antiExpect:v=>v===false});
  add({id:'windows-merge-chats',sub:'storage',uses:['chMerge71'],
    what:'two windows put their chats together: new ones are added, the newer copy wins, deleted ones stay deleted',
    run:()=>{const mine=[{id:'a',ts:'3',u71:5,msgs:[1]},{id:'b',ts:'2',u71:5,msgs:[1]},{id:'d',ts:'1',u71:5,msgs:[]}];
      const r=g.chMerge71(mine,[{id:'n',ts:'4',u71:9,msgs:[]},{id:'a',ts:'3',u71:9,msgs:[1,2]},{id:'b',ts:'2',u71:1,msgs:[]},{id:'x',ts:'0',u71:2,msgs:[]}],[['d',8],['x',8]],[]);
      return r.list.map(c=>c.id+c.msgs.length).join();},expect:v=>v==='n0,a2,b1',
    antiWhat:'and a chat that is answering here is never replaced',
    anti:()=>g.chMerge71([{id:'a',u71:1,msgs:['mine']}],[{id:'a',u71:9,msgs:[]}],[['a',99]],['a']).list.map(c=>c.id+c.msgs[0]).join(),antiExpect:v=>v==='amine'});
  add({id:'full-list-drops-the-right-chat',sub:'storage',uses:['chTrim71','achatOrder38'],
    what:'when the list is full the chat used longest ago goes, not a pinned one, and lists show the one used last first',
    run:()=>{const L=()=>[{id:'new',ts:'2026-05'},{id:'old',ts:'2026-02'},{id:'used',ts:'2026-01',msgs:[{ts:'2026-06'}]},{id:'pin',ts:'2026-01',pinned:true}];
      return g.chTrim71(L(),3,'').map(c=>c.id).join()+'|'+g.achatOrder38(L()).map(c=>c.id).join();},expect:v=>v==='new,used,pin|pin,used,new,old',
    antiWhat:'and with room for all nothing goes, nor does the open chat ever',anti:()=>g.chTrim71([{id:'a',ts:'1'}],3,'').length+g.chTrim71([{id:'b',ts:'9'},{id:'a',ts:'1'}],1,'a').map(c=>c.id).join(),antiExpect:v=>v==='1a'});
  add({id:'try-again-keeps-answers',sub:'assistant',uses:['chAlts71','chPick71'],
    what:'trying again keeps the answer it replaces, and each one can be shown again',
    run:()=>{const u={role:'user',content:'q'},A=t=>({role:'assistant',content:t});u.alts71=g.chAlts71(u,[A('one')]);u.alti71=1;const c={msgs:[u,A('two')]};const out=[];
      g.chPick71(c,0);out.push(c.msgs[1].content);g.chPick71(c,1);out.push(c.msgs[1].content);u.alts71=g.chAlts71(u,[A('two')]);out.push(u.alts71.map(a=>a[0].content).join('+'));return out.join();},expect:v=>v==='one,two,one+two',
    antiWhat:'and an attempt that only failed is not kept as an answer, nor is one shown while another is being written',
    anti:()=>g.chAlts71({},[{role:'assistant',content:'',error:'x'}]).length+':'+g.chPick71({msgs:[{role:'user',alts71:[[{role:'assistant',content:'a'}]]},{role:'assistant',streaming:true}]},0),antiExpect:v=>v==='0:false'});
  add({id:'edit-brings-files-back',sub:'assistant',uses:['chAtt71Back','att40Block'],
    what:'editing a sent message brings its attachments back with their text and pictures',
    run:()=>{const f=[{name:'a.txt',text:'line\n```js\nx\n```\nend'},{name:'p.jpg',text:'(a picture, 10 × 10)'}],m={shown:'hi',att:f.map(x=>x.name),ids59:['i1'],th59:['data:t'],content:'hi\n\n'+g.att40Block(f)};
      return g.chAtt71Back(m).map(a=>[a.name,a.kind,a.text===f.find(x=>x.name===a.name).text,a.kind==='image'?a.id+a.thumb:''].join(':')).join();},expect:v=>v==='a.txt:text:true:,p.jpg:image:true:i1data:t',
    antiWhat:'and a message without any gives none',anti:()=>g.chAtt71Back({content:'### Attached: not really'}).length,antiExpect:v=>v===0});
  add({id:'drafts-fit-and-stay',sub:'storage',uses:['chDrafts71Keep'],
    what:'unsent text is kept per chat, and one too long for the small storage is marked instead of cut',
    run:()=>{const now=1e12,k=g.chDrafts71Keep({a:{t:'hello',at:now},b:{t:'x'.repeat(50000),at:now-1},c:{t:'',ctx:[{name:'f',kind:'text'}],at:now}},now);return [k.a.t,k.b.t.length,k.b.big,k.c.n].join();},expect:v=>v==='hello,0,1,1',
    antiWhat:'and an empty one or one from long ago is dropped',anti:()=>Object.keys(g.chDrafts71Keep({a:{t:'',at:1e12},b:{t:'old',at:1}},1e12)).length,antiExpect:v=>v===0});
  add({id:'find-what-was-said',sub:'assistant',uses:['chHit71','chSnip71','chDay71'],
    what:'search points at the message that holds the words and shows them marked',
    run:()=>{const c={title:'t',msgs:[{role:'user',content:'where do herons sleep'},{role:'assistant',content:'In trees. <b>Herons</b> nest high.'},{role:'user',content:'thanks'}]};return g.chHit71(c,'herons nest')+g.chSnip71(c,'herons nest');},
    expect:v=>v.startsWith('1')&&v.includes('<mark>Herons</mark>')&&v.includes('<mark>nest</mark>')&&v.includes('&lt;b&gt;')&&!v.includes('<b>'),
    antiWhat:'and a chat that does not hold them points nowhere; older chats get their own heading',
    anti:()=>g.chHit71({title:'herons',msgs:[{content:'no'}]},'herons')+'|'+g.chDay71({ts:'2026-06-09T12:00:00'},Date.parse('2026-06-10T01:00:00'))+'|'+g.chDay71({ts:'2026-06-09',pinned:true}),antiExpect:v=>v==='-1|Yesterday|Pinned'});
  add({id:'long-chat-draws-the-end',sub:'assistant',uses:['chFrom71','chSkip71'],
    what:'a chat of hundreds of messages draws the newest first and offers the rest',
    run:()=>{const st={id:null,from:0,want:-1},c={id:'l',msgs:Array(400).fill({})};const a=g.chFrom71(st,c);st.want=30;return a+','+g.chFrom71(st,c)+','+/Show 100 earlier messages of 350/.test(g.chSkip71(0,350));},expect:v=>v==='350,24,true',
    antiWhat:'and an ordinary chat is drawn whole',anti:()=>g.chFrom71({id:null,from:0,want:-1},{id:'s',msgs:Array(60).fill({})}),antiExpect:v=>v===0});
  add({id:'history-search-and-import',sub:'storage',uses:['chText71','chJoin71'],
    what:'History is searched by its words, and importing an older file adds to it without pushing anything out or doubling it',
    run:()=>{const mine=[{id:'n',ts:'2026'}],old=[{id:'o1',ts:'2024'},{id:'o2',ts:'2025'},{id:'n',ts:'2026'}];return g.chText71({prompt:'Say "hi"\nthere'}).includes('say "hi"\nthere')+'|'+g.chJoin71(mine,old,2).map(x=>x.id).join();},expect:v=>v==='true|n,o2',
    antiWhat:'and a field name is not something that was said',anti:()=>g.chText71({prompt:'x',usage:{a:1},cost:2}).includes('usage'),antiExpect:v=>v===false});
  add({id:'finished-layer-is-not-cut',sub:'assistant',uses:['chLost71','chCut71'],
    what:'an answer from a finished layer stays an answer when the next layer breaks: it says so, and no Continue is offered for it',
    run:()=>{const m=()=>({role:'assistant',content:'A whole answer.',whole71:1,streaming:true}),a=Object.assign(m(),{error:'The next layer did not finish. The connection dropped.'}),b=m();
      return [g.chLost71(a),!!a.error,a.cut||'',!!g.chCut71(b,'closed').error,b.cut||'',b.streaming].join();},expect:v=>v==='false,true,,true,,false',
    antiWhat:'and one that was being written is',anti:()=>g.chCut71({role:'assistant',content:'half',streaming:true},'closed').cut,antiExpect:v=>v==='closed'});
  add({id:'turn-keeps-its-model',sub:'assistant',uses:['chCfg71','chRun71Start','chRun71End'],
    what:'a turn that is still running keeps the model it was sent with when another chat is opened',
    run:()=>{const L=g.ACHATS.slice(),was=g.ACHAT,c=g.achatNew('self-test turn');c.model='x/sent-with';const r={};
      try{g.chRun71Start(c,r);const d=g.achatNew('self-test other');d.model='x/other';return g.chCfg71(c).model+'|'+g.asstCfg().model;}
      finally{g.chRun71End(r);g.ACHATS=L;g.ACHAT=was;}},expect:v=>v==='x/sent-with|x/other',
    antiWhat:'and with nothing running it is the model of the chat on screen',anti:()=>g.chCfg71({id:'none',msgs:[]}).model===g.asstCfg().model,antiExpect:v=>v===true});
