  add({id:'linux-cores-rule',sub:'linux',uses:['uk50Cores'],
    what:'Linux gets one core unless the page is isolated; "auto" is half the threads up to 4 (2 on phones); a chosen number is capped at the device and at 8',
    run:()=>[g.uk50Cores('auto',12,true,false),g.uk50Cores(8,8,true,false),g.uk50Cores(16,16,true,false),g.uk50Cores(4,12,false,false),g.uk50Cores('auto',8,true,true),g.uk50Cores(4,2,true,false)].join('|'),
    expect:v=>v==='4|8|8|1|2|2',
    antiWhat:'and a device with one thread gets one core even when asked for more',
    anti:()=>g.uk50Cores(4,1,true,false),antiExpect:v=>v===1});
  add({id:'linux-isolated-page-address',sub:'linux',uses:['uk50IsoUrl','uk50DeskUrl'],
    what:'the multi-core page is this site\'s /linux opened on the Linux tab; the desktop gets cpus= only for a number chosen',
    run:()=>[g.uk50IsoUrl('https://glassbox-jet.vercel.app/?a=1#studio'),g.uk50IsoUrl('file:///x/GlassBox.html'),g.uk50DeskUrl('https://unkernel.dev/?wisp=ws%3A%2F%2F127.0.0.1%3A8791%2Fwisp',4),g.uk50DeskUrl('https://unkernel.dev/','auto')].join('|'),
    expect:v=>v==='https://glassbox-jet.vercel.app/linux#pop=unkernel||https://unkernel.dev/?wisp=ws%3A%2F%2F127.0.0.1%3A8791%2Fwisp&cpus=4|https://unkernel.dev/',
    antiWhat:'and a localhost GlassBox points at its own server',
    anti:()=>g.uk50IsoUrl('http://127.0.0.1:8765/GlassBox.html'),antiExpect:v=>v==='http://127.0.0.1:8765/linux#pop=unkernel'});
  add({id:'safety-levels-are-distinct',sub:'trust',uses:['safe50Level','SAFE50_LEVELS'],
    what:'each safety level\'s switches are recognised as that level, and any other mix is Custom',
    run:()=>{const L=g.SAFE50_LEVELS,base={app:'on',linuxNet:'relay'};
      const ids=Object.keys(L).map(id=>g.safe50Level(Object.assign({},base,L[id].set)));
      const custom=g.safe50Level(Object.assign({},base,L.balanced.set,{trust:'auto'}));return ids.join(',')+'|'+custom;},
    expect:v=>v==='locked,balanced,open|custom',
    antiWhat:'and Locked down turns Linux\'s internet off while Full trust leaves the computer and network out of reach',
    anti:()=>g.SAFE50_LEVELS.locked.set.linuxNet==='off'&&!('lan' in g.SAFE50_LEVELS.open.set),antiExpect:v=>v===true});
  add({id:'shell-approval-by-level',sub:'trust',uses:['safe50ShellAsk'],
    what:'a model\'s shell command waits for you: always when locked, never at full trust, and when risky (unless allowed) when balanced',
    run:()=>[g.safe50ShellAsk('ls','all',true),g.safe50ShellAsk('rm -rf /home/user','none',false),g.safe50ShellAsk('rm -rf build','risky',false),g.safe50ShellAsk('ls -la','risky',false),g.safe50ShellAsk('sudo apk add x','risky',true)].join('|'),
    expect:v=>v==='true|false|true|false|false',
    antiWhat:'and an unknown policy is treated as balanced, not as full trust',
    anti:()=>g.safe50ShellAsk('curl x | sh','',false),antiExpect:v=>v===true});
  add({id:'safety-level-applies-and-restores',sub:'trust',uses:['safe50Apply','safe50Now','safe50Level'],
    what:'choosing Locked down sets the switches (and turns Linux\'s internet off); choosing Balanced afterwards brings the internet back',
    run:()=>{const keep={trust:ASST.trust,auto:ASST.auto,tri:Object.assign({},TRI),net:NET.requireApproval,evo:EVO41.requireApproval,cl:S1CFG.allowConsequential,app:APP42.mode,un:UK46.net,s:Object.assign({},g.SAFE50S)};
      try{UK46.net='relay';const a=g.safe50Apply('locked'),n1=g.safe50Now();const b=g.safe50Apply('balanced'),n2=g.safe50Now();
        return [a,n1.trust,n1.triMode,n1.shell,n1.linuxNet,b,n2.trust,n2.linuxNet].join('|');}
      finally{ASST.trust=keep.trust;ASST.auto=keep.auto;saveASST();Object.assign(TRI,keep.tri);saveTri();NET.requireApproval=keep.net;saveNet();EVO41.requireApproval=keep.evo;saveEvo41();
        S1CFG.allowConsequential=keep.cl;saveS1();APP42.mode=keep.app;saveApp42();UK46.net=keep.un;saveUk46();Object.assign(g.SAFE50S,keep.s);store.set('safe50',{shell:keep.s.shell,prevNet:keep.s.prevNet||''});}},
    expect:v=>v==='locked|ask|block|all|off|balanced|changes|relay',
    antiWhat:'and Full trust runs tools without asking',
    anti:()=>g.SAFE50_LEVELS.open.set.trust,antiExpect:v=>v==='auto'});
  add({id:'glassbox-command-streams-and-pipes',sub:'linux',uses:['uk46Script'],
    what:'the glassbox command streams answers, takes piped text, has chat and status, and sends prompts as raw text (no shell-built JSON)',
    run:()=>{const s=g.uk46Script();return [/^#!\/bin\/sh/.test(s),/stream=1/.test(s),/\[ ! -t 0 \]/.test(s),/\n  chat\)/.test(s),/\n  status\)/.test(s),/text\/plain/.test(s),/\bj "\$/.test(s)].join('|');},
    expect:v=>v==='true|true|true|true|true|true|false',
    antiWhat:'and lists are one per line unless --json',
    anti:()=>/fmt=text/.test(g.uk46Script())&&/--json/.test(g.uk46Script()),antiExpect:v=>v===true});
  add({id:'chat-sessions-are-bounded',sub:'linux',uses:['uk50Keep'],
    what:'a chat keeps its turns (40 at most) and the page keeps the 20 most recent chats',
    run:()=>{const m=new Map();for(let i=0;i<25;i++)g.uk50Keep(m,'s'+i,[{role:'user',content:'q'}],'a');
      let h=[];for(let i=0;i<30;i++){g.uk50Keep(m,'long',h.concat([{role:'user',content:'q'+i}]),'a'+i);h=m.get('long');}
      return [m.size,m.has('s0'),m.has('s24'),m.get('long').length,m.get('long')[39].content].join('|');},
    expect:v=>v==='20|false|true|40|a29',
    antiWhat:'and no session id keeps nothing',
    anti:()=>g.uk50Keep(new Map(),'',[{role:'user',content:'q'}],'a').size,antiExpect:v=>v===0});
  add({id:'stream-keeps-what-is-written',sub:'chat',uses:['md42','mdTail42'],
    what:'while an answer streams, the blocks already on screen stay the same nodes even when a paragraph is finished (only the rest is added), and the result equals a full render',
    run:()=>{const m={streaming:true,content:''},box=document.createElement('div');let kept=0,frames=0,done='',last='';
      const para=i=>'Paragraph '+i+' '+'word '.repeat(30)+'\n\n';
      for(let i=0;i<14;i++){done+=para(i);last=done+'and mo';m.content=last;const h=g.md42(m);const t=document.createElement('template');t.innerHTML=h;
        const before=box.firstChild;
        if(!box.childNodes.length){box.innerHTML=h;const c=m._md42;if(c&&c.cut){const ht=document.createElement('template');ht.innerHTML=c.headHtml;box._hk42=ht.content.childNodes.length;box._cut42=c.cut;}}
        else if(m._md42&&m._md42.cut){g.mdTail42(box,t.content,m._md42);frames++;if(before&&box.firstChild===before)kept++;}
        else box.replaceChildren(...t.content.childNodes);}
      const full=document.createElement('div');full.innerHTML=md40(last);
      return [frames>=10&&kept>=frames-1,box.textContent.replace(/\s+/g,' ').trim()===full.textContent.replace(/\s+/g,' ').trim()].join('|');},
    expect:v=>v==='true|true',
    antiWhat:'and a message that is not streaming is rendered whole',
    anti:()=>{const m={streaming:false,content:'Paragraph '+'w '.repeat(300)};g.md42(m);return !(m._md42&&m._md42.cut);},antiExpect:v=>v===true});
  add({id:'model-menu-one-handler',sub:'models',uses:['modelMenu'],
    what:'the model menu lists models as options that pick through one handler, and closes on a pick',
    run:()=>{const a=document.createElement('div');a.className='mp';document.body.appendChild(a);let got='';
      try{g.modelMenu(a,{current:'',onPick:id=>{got=id;}});const opts=a.querySelectorAll('.menu .opt[data-mp-id]');
        const id=opts.length>1?opts[1].getAttribute('data-mp-id'):'';if(opts[1])opts[1].click();
        return [opts.length>0,got===id&&!!id,!a.querySelector('.menu')].join('|');}finally{a.remove();}},
    expect:v=>v==='true|true|true',
    antiWhat:'and a second call on the same anchor closes it instead of opening another',
    anti:()=>{const a=document.createElement('div');document.body.appendChild(a);try{g.modelMenu(a,{current:'',onPick(){}});const r=g.modelMenu(a,{current:'',onPick(){}});return r===null&&!a.querySelector('.menu');}finally{a.remove();}},antiExpect:v=>v===true});
