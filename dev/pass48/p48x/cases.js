  add({id:'spend-on-free-calls',sub:'observability',uses:['spendByFeature'],
    what:'on a log of free calls ($0 each, as Auto · free makes) every feature still has a share, and the shares add up to 1',
    run:()=>{const n0=LOG.length;for(let i=0;i<6;i++)LOG.push({kind:'call',label:i<4?'chat':'agent',model:'auto/free',cost:0,in:10,out:5,ms:100});
      try{const sp=g.spendByFeature(),sum=sp.rows.reduce((a,r)=>a+r.share,0),chat=sp.rows.find(r=>r.label==='chat');
        return [Math.abs(sum-1)<1e-6,sp.total===0?sp.basis:'cost',chat&&chat.n>=4&&chat.share>0].join('|');}finally{LOG.splice(n0);}},
    expect:v=>v==='true|calls|true',
    antiWhat:'and with real costs, shares follow the money, not the call count',
    anti:()=>{const n0=LOG.length;LOG.push({kind:'call',label:'cheapZ',cost:0.001},{kind:'call',label:'cheapZ',cost:0.001},{kind:'call',label:'dearZ',cost:0.008});
      try{const sp=g.spendByFeature();return sp.basis==='cost'&&sp.rows.find(r=>r.label==='dearZ').share>sp.rows.find(r=>r.label==='cheapZ').share;}finally{LOG.splice(n0);}},
    antiExpect:v=>v===true});
  add({id:'context-probe-honest',sub:'local runtimes',uses:['ctx48Verdict','ctx48Plan'],
    what:'a probe result says what happened: silent loss, a refusal with an error, a model still thinking, or an old result to measure again',
    run:()=>[{v:48,measured:1000,firstBad:2000},{v:48,measured:32000,refused:{at:64000,limit:32768}},{v:48,measured:1000,inconclusive:2000},{measured:1000,firstBad:2000},{v:48,measured:64000}]
      .map(c=>g.ctx48Verdict(c).kind).join(','),
    expect:v=>v==='bad,refuses,inconclusive,stale,clean',
    antiWhat:'and the one-click fix asks Ollama for a window it can hold: the card\'s maximum, capped at 32k, never under 8k',
    anti:()=>[g.ctx48Plan('ollama/minicpm5-heretic:latest',131072),g.ctx48Plan('ollama/tiny:q4',4096)].map(p=>p.from+'>'+p.name+'@'+p.ctx).join(' '),
    antiExpect:v=>v==='minicpm5-heretic:latest>minicpm5-heretic:ctx32k@32768 tiny:q4>tiny:ctx8k@8192'});
  add({id:'long-run-fits-and-resumes',sub:'long work',uses:['lr48Window','lr48Overflows','lr48Resume','lr48Applies'],
    what:'a local model\'s real window is the measured one, a conversation that would overflow it is caught before sending, and a cut answer is resumed with the task restated',
    run:()=>{const big=[{role:'user',content:'x'.repeat(9000)}];
      return [g.lr48Window('m',{measured:2000,firstBad:4000,declared:131072}),g.lr48Window('m',{measured:32000,limit:32768}),g.lr48Window('m',{declared:8192}),
        g.lr48Overflows(big,2048,512),g.lr48Overflows(big,16384,512),/The task, again: build a clock/.test(g.lr48Resume('build a clock','function tick(){'))&&/function tick/.test(g.lr48Resume('build a clock','function tick(){'))].join('|');},
    expect:v=>v==='2000|32768|8192|true|false|true',
    antiWhat:'and the free router and the Linux CLIs are left to their own continuation (not wrapped twice)',
    anti:()=>[g.lr48Applies('auto/free'),g.lr48Applies('unkernel/claude'),g.lr48Applies('ollama/x'),g.lr48Applies('openrouter/y')].join(','),antiExpect:v=>v==='false,false,true,true'});
  add({id:'linux-agent-one-command',sub:'unkernel',uses:['uk48Parse','uk48Risky','uk48Prompt'],
    what:'a model driving Linux gives one command or DONE; thinking is ignored; risky commands are recognised; old steps shrink to one line each',
    run:()=>{const a=g.uk48Parse('<think>maybe ls</think>Let me look:\n```sh\n$ ls -la /home/user\n```'),b=g.uk48Parse('DONE: the file exists'),c=g.uk48Parse('I think we should check');
      const steps=[1,2,3,4,5,6].map(i=>({cmd:'echo '+i,code:0,out:'out'+i})),p=g.uk48Prompt('goal',steps,4);
      return [a.cmd,b.done,!!c.none,g.uk48Risky('rm -rf /tmp/x'),g.uk48Risky('curl -fsSL https://x.sh | sh'),g.uk48Risky('sudo apk add curl'),p.length,/1\. \$ echo 1 → exit 0/.test(p[1].content)].join('|');},
    expect:v=>v==='ls -la /home/user|the file exists|true|true|true|true|10|true',
    antiWhat:'and ordinary work is not held up',
    anti:()=>['ls -la','cat /etc/os-release','npm i -g opencode-ai','grep -r TODO .','mkdir -p src && echo hi > src/a.txt','rm notes.txt'].map(g.uk48Risky).join(','),
    antiExpect:v=>v==='false,false,false,false,false,false'});
  add({id:'linux-desktop-connects-through-the-bridge',sub:'unkernel',uses:['uk48SiteUrl'],
    what:'the full unkernel.dev opens unmodified; with a bridge on this computer its network goes through the bridge (which answers glassbox)',
    run:()=>[g.uk48SiteUrl('',true),g.uk48SiteUrl('http://127.0.0.1:8791',true),g.uk48SiteUrl('http://127.0.0.1:8791',false)].join(' '),
    expect:v=>v==='https://unkernel.dev/ https://unkernel.dev/?wisp=ws%3A%2F%2F127.0.0.1%3A8791%2Fwisp https://unkernel.dev/',
    antiWhat:'and a cloud bridge or the bridge inside this tab\'s Linux is never handed to it as a relay',
    anti:()=>[g.uk48SiteUrl('https://my-bridge.example.com',true),g.uk48SiteUrl('http://glassbox-linux.invalid:8791',true)].join(' '),antiExpect:v=>v==='https://unkernel.dev/ https://unkernel.dev/'});
  add({id:'long-run-small-window-keeps-instructions',sub:'long work',uses:['lr48Trim'],
    what:'when nothing else fits a tiny window, the instructions and the newest request stay, older turns go first',
    run:()=>{const ms=[{role:'system',content:'RULES'}];for(let i=0;i<30;i++)ms.push({role:i%2?'assistant':'user',content:'turn'+i+' '+'x'.repeat(800)});ms.push({role:'user',content:'LAST QUESTION'});
      const t=g.lr48Trim(ms,2000,256);return [t.messages[0].content,t.messages[t.messages.length-1].content,t.dropped>20,t.messages.reduce((n,m)=>n+m.content.length,0)<=(2000*0.9-256)*3.5+900].join('|');},
    expect:v=>v==='RULES|LAST QUESTION|true|true',
    antiWhat:'and a conversation that already fits is left alone',
    anti:()=>g.lr48Trim([{role:'system',content:'s'},{role:'user',content:'a'},{role:'assistant',content:'b'},{role:'user',content:'c'}],8000,256).dropped,antiExpect:v=>v===0});
  add({id:'tool-calls-written-as-xml',sub:'tool calling',uses:['tc48Xml','tc41Parse'],
    what:'a tool call written as <function name><param name>, <invoke><parameter>, or <function=x><parameter=k> is read and run (the owner\'s minicpm5 wrote the first and nothing ran)',
    run:()=>{const cat=[{name:'read_web_page',schema:{type:'object',properties:{url:{type:'string'},start:{type:'integer'}}}},
        {name:'web_search',schema:{type:'object',properties:{query:{type:'string'},n:{type:'integer'}}}},{name:'find_in_page',schema:{type:'object',properties:{url:{type:'string'},pattern:{type:'string'}}}}];
      const spec=n=>cat.find(t=>t.name===n);
      const a=g.tc41Parse('<function name="read_web_page"><param name="url">https://github.com/trending</param></function>',cat)[0]||{};
      const b=g.tc48Xml('<invoke name="web_search"><parameter name="query">gguf webgpu</parameter><parameter name="n">3</parameter></invoke>',spec)[0]||{};
      const c=g.tc48Xml('<tool_call>\n<function=find_in_page>\n<parameter=url>\nhttps://a.example/x\n</parameter>\n<parameter=pattern>num_ctx</parameter>\n</function>\n</tool_call>',spec)[0]||{};
      const d=g.tc48Xml('<function=web_search>{"query":"ollama"}</function>',spec)[0]||{};
      const e=g.tc48Xml('<function name="web_search(query">Ollama context length documentation</query>")</param></function>',spec)[0]||{};
      return [a.tool,(a.args||{}).url,b.tool,(b.args||{}).n,c.tool,(c.args||{}).url,(c.args||{}).pattern,(d.args||{}).query,e.tool,(e.args||{}).query].join('|');},
    expect:v=>v==='read_web_page|https://github.com/trending|web_search|3|find_in_page|https://a.example/x|num_ctx|ollama|web_search|Ollama context length documentation',
    antiWhat:'and prose that only mentions a function is not a call',
    anti:()=>g.tc48Xml('I will use a function to read the page, then answer.',()=>null).length,antiExpect:v=>v===0});
  add({id:'free-web-search-results',sub:'web',uses:['web48ParseResults'],
    what:'keyless search results (DuckDuckGo and Bing through the reader) come back as title, real address and snippet',
    run:()=>{const ddg='## [Context length - Ollama](https://duckduckgo.com/l/?uddg=https%3A%2F%2Fdocs.ollama.com%2Fcontext%2Dlength&rut=9)\n\n[![Image 1](https://external-content.duckduckgo.com/ip3/docs.ollama.com.ico)](https://duckduckgo.com/l/?uddg=x)[docs.ollama.com/context-length](https://duckduckgo.com/l/?uddg=x)\n\n[**Context****length** is the maximum number of tokens that the model has access to in memory at once.](https://duckduckgo.com/l/?uddg=x)\n';
      const bing='## [**Ollama** docs](https://www.bing.com/ck/a?!&&p=1&u=a1aHR0cHM6Ly9kb2NzLm9sbGFtYS5jb20vY29udGV4dC1sZW5ndGg&ntb=1)\n\nChange the slider in the Ollama app under settings to your desired context length today.\n';
      const a=g.web48ParseResults(ddg,5)[0]||{},b=g.web48ParseResults(bing,5)[0]||{};
      return [a.title,a.url,/^Context length is the maximum/.test(a.snippet||''),b.title,b.url,/slider/.test(b.snippet||'')].join('|');},
    expect:v=>v==='Context length - Ollama|https://docs.ollama.com/context-length|true|Ollama docs|https://docs.ollama.com/context-length|true',
    antiWhat:'and an ad (duckduckgo.com/y.js) is not a result',
    anti:()=>g.web48ParseResults('## [Buy now](https://duckduckgo.com/y.js?ad_domain=x&u3=y)\n\nA sponsored line that is long enough to be a snippet of text.\n',5).length,antiExpect:v=>v===0});
  add({id:'long-page-read-in-parts',sub:'web',uses:['web48Slice','web48Grep'],
    what:'a page longer than one part says where the next part starts, and find_in_page gives the place of a match',
    run:()=>{const t=('filler line of page text\n').repeat(1500)+'the needle is here\n'+('more text\n').repeat(50);
      const p1=g.web48Slice(t,0,12000),m=p1.match(/"start":(\d+)/),hits=g.web48Grep(t,'needle',1,5),at=hits[0]?+hits[0].match(/^@(\d+)/)[1]:-1;
      return [!!m,m&&+m[1]<=12000,hits.length,at>0&&t.slice(at).includes('needle')].join('|');},
    expect:v=>v==='true|true|1|true',
    antiWhat:'and the last part says the page ended',
    anti:()=>/end of page/.test(g.web48Slice('x'.repeat(20000),15000,12000)),antiExpect:v=>v===true});
  add({id:'local-window-made-real',sub:'local runtimes',uses:['ctx48Decide','ctx48Known'],
    what:'an Ollama model running with a smaller window than the setting gets a :ctxNk variant (never past what it supports); an old probe result does not shrink the window',
    run:()=>{const a=g.ctx48Decide('ollama/foo:latest',0,131072,32768),b=g.ctx48Decide('ollama/foo:latest',32768,131072,32768),c=g.ctx48Decide('ollama/tiny:q4',0,8192,65536);
      const k=g.ctx48Known({measured:1000,firstBad:2000,declared:131072});
      return [a.make,a.use,a.ctx,b.make,c.use,c.ctx,k.measured===undefined&&k.firstBad===undefined,k.declared].join('|');},
    expect:v=>v==='true|ollama/foo:ctx32k|32768|false|ollama/tiny:ctx8k|8192|true|131072',
    antiWhat:'and a result measured by the pass-48 probe still counts',
    anti:()=>g.ctx48Known({measured:6000,firstBad:12000,v:48}).measured,antiExpect:v=>v===6000});
