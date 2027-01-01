before(CASES, r"""  add({id:'agent-carry-survives-a-failed-go',sub:'assistant',uses:['agent71End'],
    what:'when Continue fails at once, the steps it was carrying on from are still there for the next try',
    run:()=>{const c={},m={agentTask:{}};g.agent71End(c,m,{status:'error',trace:[{step:0,error:'Load failed'}]},'step 1: wrote the file');return c.hold71+'|'+m.agentTask.more71;},expect:v=>v==='step 1: wrote the file|true',
    antiWhat:'and a run that finished leaves nothing to carry',anti:()=>{const c={live71:'x'},m={agentTask:{}};g.agent71End(c,m,{status:'submitted',trace:[{step:0,kind:'js',obs:'ok'}]},'old');return c.hold71+(c.live71||'')+(m.agentTask.more71||'');},antiExpect:v=>v===''});
""")
before(CASES, r"""  add({id:'relay-cap-shared-out',sub:'relay',uses:['relayShare71'],
    what:'one call may not use more than what is left of the session cap, and builders working side by side share it',
    run:()=>[g.relayShare71(0.25,0.1,1),g.relayShare71(0.25,0.9,3),g.relayShare71(0.25,5,1)].join(),expect:v=>v==='0.1,0.25,0.25',
    antiWhat:'and three builders with 30 cents left do not get 25 cents each',anti:()=>g.relayShare71(0.25,0.3,3)*3>0.3001,antiExpect:v=>v===false});
  add({id:'relay-record-can-go-on',sub:'relay',uses:['relayFrom71'],
    what:'a relay from History or an exported file becomes a session that can run more rounds, with its spending and its errors',
    run:()=>{const r=g.relayFrom71({id:'r1',task:'t',brief:'b',build:'m',spent:0.4,done:true,cycles:2,rounds:[{n:1,score:70,output:'x',errs:['boom']}]});
      return [r.id,r.baseTask,r.spent,r.done,r.cycle,r.rounds[0].verdict.score,r.rounds[0].runtimeErrors[0],r.lastErrors[0],r.rounds[0].builderModel,r.perf.rounds>0,typeof r.archAcc.text].join();},
    expect:v=>v==='r1,t,0.4,false,2,70,boom,boom,m,true,string',
    antiWhat:'and a question left open when it was cut off does not block it',anti:()=>g.relayFrom71({task:'t',rounds:[],directorPause:true}).directorPause,antiExpect:v=>v===false});
  add({id:'relay-history-fits',sub:'relay',uses:['relayTrim71'],
    what:'when History grows too big, old relays keep their best and last round and every score',
    run:()=>{const mk=i=>({id:i,rounds:[3,9,5,6].map((s,n)=>({n,score:s,output:'x'.repeat(1000)}))}),t=g.relayTrim71([mk(1),mk(2)],5000);
      return t[0].rounds.every(r=>r.output)+','+t[1].rounds.map(r=>r.output?1:0).join('')+','+t[1].rounds.map(r=>r.score).join('');},expect:v=>v==='true,0101,3956',
    antiWhat:'and nothing is cut while there is room',anti:()=>g.relayTrim71([{id:1,rounds:[{score:1,output:'a'},{score:2,output:'b'},{score:0,output:'c'}]}],1e6)[0].rounds.some(r=>!r.output),antiExpect:v=>v===false});
  add({id:'silent-usage-has-a-cost',sub:'cost',uses:['cost71','price71'],
    what:'a paid answer that came without a token count, or from a paid model with no listed price, still costs something',
    run:()=>{const M=g.CATMAP,p=(g.PROVIDERS||[]).find(x=>x&&!x.anonymous&&!x.freeTier&&/^https:/.test(x.base||''));if(!p)return 'no provider';
      M.set('t71/a',{id:'t71/a',pricing:{prompt:'0.000001',completion:'0.00001'}});M.set('t71/b',{id:'t71/b',_provider:p.id,_unpriced:true,pricing:{prompt:'0',completion:'0'}});
      try{return g.cost71({content:'x'.repeat(4000)},'t71/a',[{content:'y'.repeat(4000)}]).toFixed(4)+','+(g.cost71({content:'x',usage:{prompt_tokens:1000,completion_tokens:1000}},'t71/b',[])>0)+','+g.price71('t71/b').guess;}
      finally{M.delete('t71/a');M.delete('t71/b');}},expect:v=>v==='0.0110,true,true',
    antiWhat:'and a reported count is used as it is, and nothing written costs nothing',
    anti:()=>{const M=g.CATMAP;M.set('t71/a',{id:'t71/a',pricing:{prompt:'0.000001',completion:'0.00001'}});
      try{return [g.cost71({content:'x'.repeat(9000),usage:{prompt_tokens:10,completion_tokens:10}},'t71/a',[]).toFixed(5),g.cost71({content:''},'t71/a',[{content:'y'}])].join();}finally{M.delete('t71/a');}},antiExpect:v=>v==='0.00011,'});
  add({id:'hard-stop-stops',sub:'cost',uses:['limit71'],
    what:'once the session has spent its hard stop, a paid call does not start, and it says how to go on',
    run:()=>g.limit71(5.01,{on:true,hardStop:5},true),expect:v=>/5\.01 of \$5\.00/.test(v)&&/Mission Control/.test(v),
    antiWhat:'but a free model still runs, and so does everything when no limit is set',
    anti:()=>g.limit71(9,{on:true,hardStop:5},false)+g.limit71(9,{on:true,hardStop:0},true)+g.limit71(4.9,{on:true,hardStop:5},true),antiExpect:v=>v===''});
  add({id:'factory-ships-the-rebuilt-file',sub:'factory',uses:['fcMerge71','fcFiles71'],
    what:'a rebuilt file replaces the one that failed its review, and files it did not touch stay',
    run:()=>{const F='===FILE: ',a=F+'index.html===\nold\n\n'+F+'a.js===\nkeep\n',f=g.fcFiles71(g.fcMerge71(a,F+'index.html===\nnew\n'));return f['index.html'].trim()+','+f['a.js'].trim();},expect:v=>v==='new,keep',
    antiWhat:'and in an older item, where the replies were joined together, the last code wins',
    anti:()=>g.fcFiles71('```html\nfirst\n```\n\n```html\nsecond\n```')['index.html'].trim(),antiExpect:v=>v==='second'});
  add({id:'factory-repeats-what-was-cut-off',sub:'factory',uses:['fcNext71','fcPick71'],
    what:'a station that was cut off or failed runs again, and the oldest waiting item goes first',
    run:()=>g.fcNext71({size:'small',station:'build',redo71:'build'})+','+g.fcPick71([{id:3,state:'queued'},{id:2,state:'queued'},{id:1,state:'done'}]).id,expect:v=>v==='build,2',
    antiWhat:'and a finished station is not repeated, and the item in work is not overtaken',
    anti:()=>g.fcNext71({size:'small',station:'build',redo71:''})+','+g.fcPick71([{id:3,state:'working'},{id:2,state:'queued'}]).id,antiExpect:v=>v==='review,3'});
  add({id:'ultracode-keeps-a-call-for-the-answer',sub:'agent',uses:['uc71Left'],
    what:'checking the parts never uses up the call that puts them together',
    run:()=>g.uc71Left(11,12,'skeptic 5')+','+g.uc71Left(11,12,'synthesis'),expect:v=>v==='0,1',
    antiWhat:'and the limit itself still holds',anti:()=>g.uc71Left(12,12,'synthesis'),antiExpect:v=>v===0});
  add({id:'replay-keeps-the-open-run',sub:'replay',uses:['hub71Keep'],
    what:'a run that is still open when the page closes is kept as it stands',
    run:()=>g.hub71Keep([{id:'a',status:'done',steps:[]},{id:'b',status:'running',calls:2,errors:0,steps:[1]}],40).map(r=>r.id+r.status).join(),expect:v=>v==='adone,bdone',
    antiWhat:'and one where nothing worked is kept as failed, not as done',anti:()=>g.hub71Keep([{id:'c',status:'running',calls:1,errors:1,steps:[]}],40)[0].status,antiExpect:v=>v==='failed'});
  add({id:'agent-cut-off-by-a-reload',sub:'agent',uses:['agent71Mend'],
    what:'an agent message that was working when the page closed says so and can go on',
    run:()=>{const c={live71:'step 1',msgs:[{role:'assistant',streaming:true,agentTask:{status:'interrupted',steps:2,more71:true}}]},n=g.agent71Mend([c]);return [n,c.msgs[0].streaming,c.hold71,/2 finished steps/.test(c.msgs[0].error)].join();},expect:v=>v==='1,false,step 1,true',
    antiWhat:'and a finished message is left alone',anti:()=>{const m={role:'assistant',content:'x',agentTask:{status:'submitted',steps:2}};g.agent71Mend([{msgs:[m]}]);return m.error||'';},antiExpect:v=>v===''});
""")
after(SAB, r"""  {id:'agent-carry-dropped',export:'agent71End',why:'an agent that is continued while the phone is still offline forgets every step it had done',broken:()=>(c,m)=>{c.hold71='';}},
  {id:'relay-cap-not-shared',export:'relayShare71',why:'a relay with ten cents left starts a build that costs twenty-five',broken:()=>cap=>cap},
  {id:'relay-record-loses-spend',export:'relayFrom71',why:'a continued relay forgets what it spent and stops at a question nobody sees',broken:()=>j=>Object.assign({archAcc:{text:''},perf:{rounds:4}},j,{spent:0,rounds:(j.rounds||[])})},
  {id:'relay-history-never-trimmed',export:'relayTrim71',why:'History fills the browser storage and the newest relay is not saved',broken:()=>l=>l},
  {id:'silent-usage-free',export:'cost71',why:'a provider that reports no tokens looks free and no spending limit ever stops it',broken:()=>()=>0},
  {id:'hard-stop-only-reports',export:'limit71',why:'spending goes on past the hard stop',broken:()=>()=>''},
  {id:'factory-ships-first-draft',export:'fcMerge71',why:'the version that failed its review is the one that ships',broken:()=>a=>a},
  {id:'factory-skips-after-reload',export:'fcNext71',why:'a build cut off by a reload is skipped and nothing is reviewed',broken:()=>it=>it.station==='build'?'review':'build'},
  {id:'ultracode-spends-the-last-call',export:'uc71Left',why:'twelve paid calls end in an error instead of an answer',broken:()=>(c,m)=>m-c},
  {id:'replay-drops-open-run',export:'hub71Keep',why:'a reload erases the last agent run from Replay',broken:()=>l=>l.filter(r=>r.status!=='running')},
  {id:'agent-reload-spins-for-ever',export:'agent71Mend',why:'after a reload the message shows Working for ever',broken:()=>()=>0},
""")
