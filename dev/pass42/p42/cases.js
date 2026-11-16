  /* ── pass 42: performance caches, agent harness, approvals, app control, Nod, platforms, Home, Upgrade, terminal, native, core ── */
  add({id:'perf-markdown-once',sub:'perf',uses:['md42Cut','md42','md40'],
    what:'a streaming answer is cut only where rendering the two halves separately gives the same HTML as rendering the whole, and the cached result equals a fresh render',
    run:()=>{const A='para one\n\npara two\n\n```js\ncode\n\nmore\n```\n\ntail';
      const L=['# Title','','First **bold** paragraph with `code` and a [link](https://example.com).','','- one','- two','','  still item two','','```js','const a = 1;','','const b = 2;','```','','| a | b |','|---|---|','| 1 | 2 |','','Second paragraph that is long enough to push this message past the four hundred character mark so that the streaming path with a cached head is the one being exercised here, not the short path.','','> a quote','','Last line, still streaming'].join('\n');
      const m={content:L,streaming:true},first=g.md42(m);m.content=L+' and more';const second=g.md42(m);
      return [g.md42Cut(A)===A.indexOf('tail'),first===g.md40(L),second===g.md40(L+' and more'),/>b<\//.test(g.md42({content:'**b**'}))].join();},
    expect:v=>v==='true,true,true,true',
    antiWhat:'and no cut is offered inside an open code fence, before an indented list continuation, or in a single line',
    anti:()=>[g.md42Cut('a\n\n```\nx\n\ny'),g.md42Cut('- item\n\n  continued\n\nend'),g.md42Cut('single line')].join(),antiExpect:v=>v==='3,21,0'});
  add({id:'perf-tab-bar-signature',sub:'perf',uses:['tabSig42'],
    what:'the tab bar is rebuilt only when something it shows changed: its order, a folded group (and then the open tab), the mode or the icon style',
    run:()=>{const b={mode:'side',rank:['a','b'],folded:[],groups:['g'],active:'a',tabs:2,icons:'line',shell:3},s=o=>g.tabSig42(Object.assign({},b,o));
      return [s({})===s({active:'b'}),s({folded:['g']})!==s({folded:['g'],active:'b'}),s({})!==s({rank:['b','a']}),s({})!==s({mode:'top'}),s({})!==s({icons:'emoji'})].join();},
    expect:v=>v==='true,true,true,true,true',
    antiWhat:'and a different number of tabs is never mistaken for the same bar',
    anti:()=>{const b={mode:'side',rank:['a','b'],folded:[],groups:['g'],active:'a',tabs:2,icons:'line',shell:3};return g.tabSig42(b)!==g.tabSig42(Object.assign({},b,{tabs:3}));},antiExpect:v=>v===true});
  add({id:'agent-old-outputs-masked',sub:'agent',uses:['obsMask42'],
    what:'on a long Agent run, old tool outputs are replaced by short stubs in blocks of two (the thoughts, the actions and the recent outputs stay), saving at least 30% of the context',
    run:()=>{const mk=n=>{const m=[{role:'system',content:'sys'},{role:'user',content:'Do the task'}];
        for(let i=0;i<n;i++){m.push({role:'assistant',content:'thought '+i+'\n```js\nstep('+i+')\n```'});m.push({role:'user',content:'<returncode>'+(i===1?1:0)+'</returncode>\n<output>\n'+(i===1?'ERROR: boom ':'')+('line '+i+' ').repeat(120)+'\n</output>'});}return m;};
      const a=mk(8),o=g.obsMask42(a,4),stub=m=>/^\[earlier output omitted/.test(m.content),len=x=>x.reduce((n,m)=>n+m.content.length,0);
      const o9=g.obsMask42(mk(9),4);
      return [o.filter(stub).length,o.length===a.length,o.slice(-8).every((m,i)=>m.content===a[a.length-8+i].content),o[2].content===a[2].content,o[1]===a[1],
        /it was an error/.test(o[5].content),(1-len(o)/len(a))>=0.3,o9.filter(stub).length].join();},
    expect:v=>v==='4,true,true,true,true,true,true,4',
    antiWhat:'and with no limit set nothing is touched, and short outputs are never stubbed',
    anti:()=>{const m=[{role:'user',content:'task'}];for(let i=0;i<6;i++){m.push({role:'assistant',content:'t'});m.push({role:'user',content:'<returncode>0</returncode>\n<output>\nok\n</output>'});}
      return [g.obsMask42(m)===m,g.obsMask42(m,1).filter(x=>/^\[earlier/.test(x.content)).length].join();},antiExpect:v=>v==='true,0'});
  add({id:'agent-repeat-refused',sub:'agent',uses:['actKey42','repeat42'],
    what:'the same code run again is refused (the sandbox is deterministic), and the same tool call is refused only when it just failed',
    run:()=>{const js={kind:'js',code:'print( 1 )'},k=g.actKey42(js),t={kind:'tools',calls:[{tool:'search',args:{q:'x'}}]},kt=g.actKey42(t);
      return [k===g.actKey42({kind:'js',code:'print(  1 )\n'}),g.repeat42(k,true,js),g.repeat42(kt,true,t),g.repeat42(kt,false,t)].join();},
    expect:v=>v==='true,true,false,true',
    antiWhat:'and a different action, or one that cannot be compared, is never refused',
    anti:()=>[g.repeat42(g.actKey42({kind:'js',code:'a()'}),true,{kind:'js',code:'b()'}),g.repeat42('',true,{kind:'none'}),g.actKey42(null)===''].join(),antiExpect:v=>v==='false,false,true'});
  add({id:'agent-answer-evidence',sub:'agent',uses:['evidence42'],
    what:'the harness, not the model, says whether an Agent answer is backed: how many steps ran clean, and whether the last one failed',
    run:()=>[g.evidence42([]).label,g.evidence42([{kind:'js',ok:true},{kind:'python',ok:true}]).label,g.evidence42([{kind:'js',ok:true},{kind:'js',ok:false}]).label,
      g.evidence42([{kind:'js',formatError:true},{kind:'js',repeat:true}]).ok,g.evidence42([{kind:'js',ok:true}]).ok,g.evidence42([{kind:'js',ok:true,submitted:true,code:'submit(7)'}]).label].join(' | '),
    expect:v=>v==='unverified · nothing was run | checked · 2 steps ran clean | unverified · last step failed | false | true | unverified · nothing was run',
    antiWhat:'and a run that submitted on purpose after a failing check still counts its clean steps',
    anti:()=>{const e=g.evidence42([{kind:'js',ok:true},{kind:'js',ok:false,submitted:true}]);return e.ok+' '+e.label;},antiExpect:v=>v==='true checked · 1 step ran clean'});
  add({id:'agent-continue-carries',sub:'agent',uses:['carry42'],
    what:'a run stopped at its step limit leaves a condensed trajectory (the last ten steps: what it ran and what it saw) to continue from',
    run:()=>{const t=[];for(let i=0;i<12;i++)t.push({step:i,thought:'think '+i,code:'run('+i+')',obs:'saw '+i});const c=g.carry42({trace:t});
      return [/step 12: think 11/.test(c),/ran: run\(11\)/.test(c),/saw: saw 11/.test(c),!/step 2: /.test(c),c.length<=5200].join();},
    expect:v=>v==='true,true,true,true,true',
    antiWhat:'and a run with no steps carries nothing',
    anti:()=>g.carry42({trace:[]})+'|'+g.carry42(null),antiExpect:v=>v==='|'});
  add({id:'approvals-read-or-change',sub:'trust',uses:['trustKind42'],
    what:'every tool call is classed as one that only looks or one that can change something — from its HTTP method, its GraphQL operation, its name and where it comes from; anything unknown counts as a change',
    run:()=>{const k=(s,a)=>g.trustKind42(s,a);
      return [k({name:'github_list_issues'}),k({name:'github_create_issue'}),k({name:'x_request'},{method:'GET'}),k({name:'x_request'},{method:'DELETE'}),
        k({name:'api_graphql'},{query:'query { a }'}),k({name:'api_graphql'},{query:'# c\nmutation { a }'}),k({name:'op',_op:{method:'POST'}}),k({name:'op',_op:{method:'get'}}),
        k({name:'nod_errand',source:'nod'}),k({name:'app_read',source:'app'}),k({name:'app_act',source:'app'}),k({name:'app_send',source:'app'}),k({name:'remember',source:'memory'}),k({name:'frobnicate'})].join();},
    expect:v=>v==='read,change,read,change,read,change,change,read,change,read,change,change,read,change',
    antiWhat:'and a name that both reads and deletes is a change, a plural like "updates" is not a write, and a server\'s own "read only" label does not outrank a name that says delete',
    anti:()=>[g.trustKind42({name:'get_and_delete_user'}),g.trustKind42({name:'list_updates'}),g.trustKind42({name:'delete_everything',annotations:{readOnlyHint:true}}),g.trustKind42({name:'lookup',annotations:{readOnlyHint:true}}),g.trustKind42({name:'peek',annotations:{destructiveHint:true}})].join(),
    antiExpect:v=>v==='change,read,change,read,change'});
  add({id:'approvals-who-waits',sub:'trust',uses:['trustNeeds42'],
    what:'reads run and changes wait for a yes — or everything asks, or nothing does — and a tool the person always allows is not asked about again',
    run:()=>[g.trustNeeds42('changes','read','a',[]),g.trustNeeds42('changes','change','a',[]),g.trustNeeds42('ask','read','a',[]),g.trustNeeds42('auto','change','a',[]),g.trustNeeds42('ask','change','a',['a'])].join(),
    expect:v=>v==='false,true,true,false,false',
    antiWhat:'and allowing one tool does not allow another',
    anti:()=>g.trustNeeds42('changes','change','b',['a']),antiExpect:v=>v===true});
  add({id:'app-control-refuses-danger',sub:'app',uses:['app42Safe','app42Tools','APP42'],
    what:'an agent operating the app\'s own tabs is refused secret fields, file pickers and destructive controls, and gets no app tools at all until app control is switched on',
    run:()=>{const s=c=>g.app42Safe(c).ok,m=g.APP42.mode;let off,on;
      try{g.APP42.mode='off';off=g.app42Tools().length;g.APP42.mode='on';on=g.app42Tools().map(t=>t.name).join('+');}finally{g.APP42.mode=m;}
      return [s({type:'password'}),s({type:'file'}),s({id:'or-key'}),s({placeholder:'Bearer token'}),s({text:'Delete all chats'}),s({aria:'Reset everything'}),s({title:'Sign out'}),off,on].join();},
    expect:v=>v==='false,false,false,false,false,false,false,0,app_tabs+app_open+app_read+app_act+app_send+app_upgrade',
    antiWhat:'and ordinary controls stay operable',
    anti:()=>[g.app42Safe({text:'Send',id:'asst-send'}).ok,g.app42Safe({text:'Open Studio'}).ok,g.app42Safe({type:'text',id:'up-ask',placeholder:'what should be added'}).ok].join(),antiExpect:v=>v==='true,true,true'});
  add({id:'nod-request-shape',sub:'nod',uses:['nodReq42'],
    what:'a request to Nod goes to its API on the address given, with the bearer token or the access cookie Nod expects, and never carries a browser Origin',
    run:()=>{const a=g.nodReq42({base:'http://127.0.0.1:4310/',token:'T',auth:'bearer'},'/api/messages',{body:{text:'hi'}}),
        b=g.nodReq42({base:'http://127.0.0.1:4310',token:'T',auth:'cookie'},'/api/state'),c=g.nodReq42({base:'https://nod.example.com',token:'T',auth:'cookie'},'/api/health');
      return [a.url,a.method,a.headers.Authorization,a.headers['Content-Type'],a.body,b.method,b.headers.Cookie,b.body===undefined,c.headers.Cookie,!('Origin' in a.headers)].join(' ');},
    expect:v=>v==='http://127.0.0.1:4310/api/messages POST Bearer T application/json {"text":"hi"} GET nod-access-4310=T true nod-access-443=T true',
    antiWhat:'and anything that is not a Nod API path on an http(s) address is refused',
    anti:()=>[g.nodReq42({base:'http://127.0.0.1:4310'},'/admin'),g.nodReq42({base:'http://127.0.0.1:4310'},'/api/../etc'),g.nodReq42({base:'http://127.0.0.1:4310'},'https://evil.example/api/x'),
      g.nodReq42({base:'ftp://x'},'/api/state'),g.nodReq42({base:''},'/api/state')].map(r=>r.error?'no':'yes').join(),antiExpect:v=>v==='no,no,no,no,no'});
  add({id:'nod-rows-and-approvals',sub:'nod',uses:['nodRows42'],
    what:'Nod\'s thread is read into rows — the text shown to people, the waiting approval with its fields, and attached file names',
    run:()=>{const r=g.nodRows42({messages:[{id:1,role:'user',text:'do x'},{id:2,role:'assistant',text:'raw',displayText:'shown',turnId:'t',
        approval:{id:'a1',state:'pending',title:'Send email',app:'Gmail',fields:[{label:'To',value:'x@y.z'}],body:'hello'},attachments:[{name:'f.txt'}]},{role:'system',text:'hidden'}]});
      return [r.length,r[0].text,r[1].text,r[1].approval.id,r[1].approval.state,r[1].approval.fields[0].label+'='+r[1].approval.fields[0].value,r[1].files.join(),g.nodRows42([{id:9,role:'user',text:'array'}]).length].join('|');},
    expect:v=>v==='2|do x|shown|a1|pending|To=x@y.z|f.txt|1',
    antiWhat:'and nothing invents rows or approvals that are not there',
    anti:()=>[g.nodRows42(null).length,g.nodRows42({}).length,g.nodRows42([{id:1,role:'assistant',text:'x',approval:{state:'pending'}}])[0].approval,g.nodRows42([{role:'tool',text:'x'}]).length].join(),antiExpect:v=>v==='0,0,,0'});
  add({id:'platforms-and-sign-in',sub:'platforms',uses:['PLAT42','orAuthUrl42'],
    what:'Meta\'s Muse Spark and the other direct platforms ship as presets with no key inside them, and OpenRouter sign-in sends the browser with a hashed challenge only',
    run:()=>{const meta=g.PLAT42.find(p=>p.id==='meta'),an=g.PLAT42.find(p=>p.id==='anthropic');
      return [meta.base,meta.models[0],g.PLAT42.every(p=>p.key===''&&/^https:\/\//.test(p.base)&&/^https:\/\//.test(p.keyUrl)),an.viaBridge,
        g.orAuthUrl42('https://openrouter.ai/auth','https://app.example/','CH')].join(' ');},
    expect:v=>v==='https://api.meta.ai/v1 muse-spark-1.1 true true https://openrouter.ai/auth?callback_url=https%3A%2F%2Fapp.example%2F&code_challenge=CH&code_challenge_method=S256',
    antiWhat:'and the sign-in address never carries the verifier or a key',
    anti:()=>/verifier|key=|secret/i.test(g.orAuthUrl42('https://openrouter.ai/auth','https://a.b/','CH')),antiExpect:v=>v===false});
  add({id:'home-starts-from-setup',sub:'home',uses:['homeGreet42','homeStarts42','recent42','sideMatch42'],
    what:'Home greets by the hour and offers what the setup answers asked for first, then the staples; the sidebar keeps recent tabs and filters by words',
    run:()=>{const st=g.homeStarts42(['code'],[{id:'code',label:'Build software',why:'w',core:['studio']}],['assistant','studio','office','nod','upgrade']);
      return [g.homeGreet42(3),g.homeGreet42(9),g.homeGreet42(13),g.homeGreet42(20),st.map(x=>x.tab).join('+'),st[0].label,g.recent42(['a','b','c'],'b').join(''),g.sideMatch42('ima gen','Images','gen'),g.sideMatch42('','x','y')].join('|');},
    expect:v=>v==='Still up|Good morning|Good afternoon|Good evening|studio+assistant+office+nod+upgrade|Build software|bac|true|true',
    antiWhat:'and a switched-off tab is never offered, there are at most eight starts and six recents, Home itself is not a recent, and a filter that matches nothing hides',
    anti:()=>{const all=['assistant','studio','office','gen','nod','brain','upgrade','lab','terminal','x1','x2'];
      return [g.homeStarts42([],[],['assistant']).map(x=>x.tab).join(),g.homeStarts42(['a','b'],[{id:'a',label:'A',why:'',core:['x1']},{id:'b',label:'B',why:'',core:['x2']}],all).length,
        g.recent42(['a','b','c','d','e','f'],'g').length,g.recent42(['a'],'home').join(),g.sideMatch42('xyz','Images','gen')].join('|');},antiExpect:v=>v==='assistant|8|6|a|false'});
  add({id:'home-readiness',sub:'home',uses:['homeReady42'],
    what:'Home says plainly what is ready and what is not — a model, the bridge, tools, how tools are approved — with the one action that fixes each',
    run:()=>{const bad=g.homeReady42({run:{ok:false},bridge:false,tools:0,trust:'auto',app:'off'}),ok=g.homeReady42({run:{ok:true,how:'key'},bridge:true,tools:5,connectors:2,trust:'changes',app:'on'});
      const r=(rows,id)=>rows.find(x=>x.id===id);
      return [r(bad,'model').ok,r(bad,'model').act.go,r(bad,'bridge').ok,r(bad,'tools').ok,r(bad,'trust').warn,r(ok,'model').ok,r(ok,'model').act,r(ok,'bridge').act,r(ok,'tools').text,r(ok,'trust').ok].join('|');},
    expect:v=>v==='false|models|false|false|true|true|||5 tools ready for every model · 2 connections|true',
    antiWhat:'and free no-key models count as connected but limited, with a way to add a key',
    anti:()=>{const m=g.homeReady42({run:{ok:true,limited:true,how:'free'}}).find(x=>x.id==='model');return [m.ok,m.warn,m.act&&m.act.go].join();},antiExpect:v=>v==='true,true,models'});
  add({id:'upgrade-reply-parsed',sub:'upgrade',uses:['upParse42'],
    what:'a model\'s upgrade proposal is read from header lines and its first fenced block, through prose, bold headers and a missing KIND',
    run:()=>{const a=g.upParse42('Sure!\nKIND: theme\nNAME: Calm green\nSUMMARY: A calm dark green.\n```json\n{"mode":"dark"}\n```\nthanks'),
        b=g.upParse42('**KIND:** plugin\n**NAME:** Counter\n**CAPS:** read, model, banana\n```html\n<p>x</p>\n```'),c=g.upParse42('```html\n<p>hello there</p>\n```'),d=g.upParse42('NAME: R\n```json\n[{"op":"append"}]\n```');
      return [a.kind,a.name,a.summary,a.lang,a.body,b.kind,b.name,b.caps.join('+'),c.kind,d.kind].join('|');},
    expect:v=>v==='theme|Calm green|A calm dark green.|json|{"mode":"dark"}|plugin|Counter|read+model|plugin|agent',
    antiWhat:'and a reply with no body, or a kind that does not exist, is not turned into something installable',
    anti:()=>{const a=g.upParse42('KIND: virus\nNAME: x\nno code here'),b=g.upParse42('');return [a.kind,a.body,b.kind,b.name,b.caps.length].join('|');},antiExpect:v=>v==='||||0'});
  add({id:'upgrade-gate',sub:'upgrade',uses:['upGate42'],
    what:'the harness, not the model, decides whether an upgrade may be applied: a panel must stay in its sandbox with no network, a theme must be readable, and a local model\'s proposal is cut to additions with read-only access',
    run:()=>{const S='<scr'+'ipt>glassbox.ready(function(){});<\/script>',pl=(body,caps)=>({kind:'plugin',name:'Counter',summary:'s',caps:caps||['read'],lang:'html',body}),
        tok={'--bg':1,'--ink':1,'--panel':1,'--panel2':1,'--accent':1},th=j=>({kind:'theme',name:'Green',summary:'s',caps:[],lang:'json',body:JSON.stringify(j)}),
        T={mode:'dark',tokens:{'--bg':'#101412','--ink':'#e8f0ea','--panel2':'#18201c','--accent':'#4caf7a'}},ok=(p,o)=>g.upGate42(p,Object.assign({tokens:tok},o||{}));
      const good=ok(pl('<h2>Hi</h2>'+S)),loc=ok(pl('<h2>Hi</h2>'+S,['read','write','model']),{local:true}),gt=ok(th(T));
      return [good.ok,good.payload.caps.join('+'),good.needsPerson,loc.ok,loc.payload.caps.join('+'),loc.needsPerson,gt.ok,gt.payload.skin.mode,
        ok({kind:'core',name:'Rework nav',summary:'',caps:[],lang:'markdown',body:'Change the navigation so that the sidebar can be collapsed; check that every tab is still reachable.'}).ok].join();},
    expect:v=>v==='true,read,false,true,read,true,true,dark,true',
    antiWhat:'and it refuses a panel that loads from the network, reaches out of its sandbox or skips the bridge, an unreadable or remote-loading theme, an overwrite under additions-only, and a reply with no kind',
    anti:()=>{const S='<scr'+'ipt>glassbox.ready(function(){});<\/script>',pl=body=>({kind:'plugin',name:'Counter',summary:'s',caps:['read'],lang:'html',body}),
        tok={'--bg':1,'--ink':1,'--panel':1,'--panel2':1,'--accent':1},th=j=>({kind:'theme',name:'Green',summary:'s',caps:[],lang:'json',body:JSON.stringify(j)}),
        T=o=>Object.assign({mode:'dark',tokens:{'--bg':'#101412','--ink':'#e8f0ea','--panel2':'#18201c','--accent':'#4caf7a'}},o),no=(p,o)=>g.upGate42(p,Object.assign({tokens:tok},o||{})).ok;
      return [no(pl('<img src="https://evil.example/x.png">'+S)),no(pl('<scr'+'ipt>glassbox.ready(function(){fetch("/x")});<\/script>')),no(pl('<scr'+'ipt>glassbox.ready(function(){parent.document.title="x"});<\/script>')),
        no(pl('<scr'+'ipt>glassbox.ready(function(){localStorage.clear()});<\/script>')),no(pl('<h2>No bridge here at all</h2>')),
        no(th(T({tokens:{'--bg':'#303030','--ink':'#333333','--panel2':'#303030','--accent':'#4caf7a'}}))),no(th(T({css:'@import url(https://x.example/a.css);'}))),
        no(th(T({tokens:{'--bg':'#101412','--ink':'#e8f0ea','--panel2':'#18201c','--evil':'#4caf7a'}}))),no(th(T({tokens:{'--bg':'red','--ink':'#e8f0ea','--panel2':'#18201c','--accent':'#4caf7a'}}))),
        no(pl('<h2>Hi</h2>'+S),{additionsOnly:true,existing:['counter']}),no({kind:'',name:'x',summary:'',caps:[],lang:'',body:'something long enough'}),
        no({kind:'agent',name:'r',summary:'',caps:[],lang:'json',body:'[{"component":"system","op":"replace","content":"x"}]'},{local:true})].join();},
    antiExpect:v=>v==='false,false,false,false,false,false,false,false,false,false,false,false'});
  add({id:'upgrade-local-and-golden',sub:'upgrade',uses:['upIsLocal42','goldPick42','upPrompt42','GOLD42_SEED'],
    what:'local models are recognised (and get the additions-only rules in their prompt), and the closest accepted upgrades are shown to the next model as worked examples — yours before the built-in ones',
    run:()=>{const pick=g.goldPick42(g.GOLD42_SEED,'a dark green theme for night reading',2),mine=g.goldPick42([{seeded:true,kind:'theme',ask:'green theme',name:'A',body:'x'},{kind:'theme',ask:'green theme',name:'B',body:'y'}],'green theme',1);
      const pr=g.upPrompt42('add a timer panel',{additionsOnly:true,examples:[{ask:'a counter',kind:'plugin',name:'Counter',summary:'s',caps:['read'],lang:'html',body:'<b>BODY-MARK</b>'}],tokens:{'--bg':1},existing:['Old one']});
      return [g.upIsLocal42('ollama/qwen3:8b'),g.upIsLocal42('lmstudio/x'),g.upIsLocal42('local/x'),pick[0].kind,mine[0].name,/ADDITIONS ONLY/.test(pr),pr.includes('BODY-MARK'),pr.includes('Old one'),pr.trim().endsWith('REQUEST: add a timer panel')].join();},
    expect:v=>v==='true,true,true,theme,B,true,true,true,true',
    antiWhat:'and a hosted model is not treated as local, and without the switch the prompt does not claim additions only',
    anti:()=>[g.upIsLocal42('openrouter/meta-llama/llama-4'),g.upIsLocal42('anthropic/claude-sonnet-5-5'),g.upIsLocal42(''),/ADDITIONS ONLY/.test(g.upPrompt42('x',{})),g.goldPick42([],'x',2).length].join(),antiExpect:v=>v==='false,false,false,false,0'});
  add({id:'terminal-connect-code',sub:'terminal',uses:['ctCode42','ctMake42'],
    what:'one pasted connect code carries a terminal\'s address and token, is found inside surrounding text, and says whether the terminal is on this machine',
    run:()=>{const code=g.ctMake42('https://abc-8080.app.github.dev/','0123456789abcdef0123'),a=g.ctCode42('Connect code: '+code+' (keep it private)'),b=g.ctCode42(g.ctMake42('http://127.0.0.1:8080','0123456789abcdef'));
      return [code.startsWith('gbt1.'),/^[A-Za-z0-9_.-]+$/.test(code),a.url,a.token,a.local,b.url,b.local].join(' ');},
    expect:v=>v==='true true https://abc-8080.app.github.dev 0123456789abcdef0123 false http://127.0.0.1:8080 true',
    antiWhat:'and a damaged code, a short token or an address that is not http(s) is refused with a reason',
    anti:()=>[g.ctCode42('hello'),g.ctCode42('gbt1.AAAAAAAAAAAAAAAAAAAAAAAAAAAA'),g.ctCode42(g.ctMake42('https://a.b','short')),g.ctCode42(g.ctMake42('javascript:alert(1)','0123456789abcdef')),g.ctCode42(g.ctMake42('not a url','0123456789abcdef'))].map(r=>r.error?'no':'yes').join(),
    antiExpect:v=>v==='no,no,no,no,no'});
  add({id:'native-join-matches-js',sub:'native',uses:['nat42Join','dsNearDupesJS','NAT42'],
    what:'the Rust near-duplicate join returns exactly the pairs and similarities the JavaScript all-pairs loop does (or steps aside when WebAssembly has not loaded)',
    run:()=>{const W='alpha bravo charlie delta echo foxtrot golf hotel india juliet kilo lima mike november oscar papa'.split(' ');let s=7;const rnd=()=>(s=(Math.imul(s,1103515245)+12345)>>>0)/4294967296;
      const texts=[];for(let i=0;i<210;i++){let t=[];if(i>5&&i%9===0){t=texts[i-3].split(' ');t[t.length-1]='changed';}else if(i>5&&i%14===0)t=texts[i-2].split(' ');else for(let k=0;k<14;k++)t.push(W[(rnd()*W.length)|0]);texts.push(t.join(' '));}
      const rows=texts.map(t=>({messages:[{role:'user',content:t}]})),ref=g.dsNearDupesJS(rows,0.6).pairs,r=g.nat42Join(rows.map(x=>'user:'+x.messages[0].content),5,0.6);
      if(r===null)return g.NAT42.ready?'null-while-ready':'js';
      return ref.length>10&&JSON.stringify(r.filter(p=>p.s>=0.6).map(p=>[p.a,p.b,+p.s.toFixed(3)]))===JSON.stringify(ref.map(p=>[p.a,p.b,p.similarity]));},
    expect:v=>v===true||v==='js',
    antiWhat:'and below the size where it pays, it is not used at all',
    anti:()=>g.nat42Join(['a b c','a b c'],5,0.5),antiExpect:v=>v===null});
  add({id:'core-what-may-be-edited',sub:'core',uses:['coreProtected42','coreTerms42','coreFind42','coreAskTerms42'],
    what:'to change the app itself a model names what it needs to read and is shown only that code — and the test suite, the gates and the security policy are marked as untouchable',
    run:()=>{const src='x\nfunction alpha(){\n  return 1;\n}\n/* ═══════════════════ HOME SCREEN ═══════════════════ */\nfunction homeGreetX(h){\n  return h;\n}\nfunction gauntletCases(g){\n  cases;\n}\nfunction gauntletReport(run){\n}\nfunction upGate42(p,o){\n  x;\n}\nconst APP_CSP=\n "y";\nend\n';
      const pr=g.coreProtected42(src).map(r=>r[2]),w=g.coreFind42(src,['alpha']),fz=g.coreFind42(src,['Greet']),sec=g.coreFind42(src,['home screen']);
      return [pr.includes('the test suite'),pr.includes('upGate42'),pr.includes('the content security policy'),g.coreTerms42('LOOK: homeGreet42, `sideMatch42`, "Home tab"\n\nthanks').join('+'),g.coreAskTerms42('give the send button (id home-send) a title "Start now", near homeGreet42 and tab_bar').join('+'),
        w.length===1&&w[0].text.includes('function alpha('),fz.length===1&&fz[0].text.includes('function homeGreetX('),sec.length===1&&sec[0].text.includes('HOME SCREEN')].join();},
    expect:v=>v==='true,true,true,homeGreet42+sideMatch42+Home tab,home-send+homeGreet42+tab_bar+Start now,true,true,true',
    antiWhat:'and a name that is nowhere in the source finds nothing, the character budget is kept, and at most ten names are read',
    anti:()=>{const src='function alpha(){\n  return 1;\n}\n'.repeat(3);return [g.coreFind42(src,['zzzzqq']).length,g.coreFind42(src,['alpha'],10).length,g.coreTerms42('LOOK: '+Array.from({length:30},(_,i)=>'name'+i).join(', ')).length,g.coreTerms42('').length].join();},antiExpect:v=>v==='0,0,10,0'});
  add({id:'core-edits-gated',sub:'core',uses:['coreGate42','corePatchText42'],
    what:'edits to the app\'s own source are applied to a copy only if each matches exactly once, inside code the model was shown, away from the test suite and the gates, adding no web address and touching no key',
    run:()=>{const src='x\nfunction alpha(){\n  return 1;\n}\nfunction beta(){\n  return 2;\n}\nfunction gauntletCases(g){\n  cases;\n}\nfunction gauntletReport(run){\n}\nend https://known.example/x\n';
      const r=g.coreGate42(src,[{note:'two',find:'  return 1;',replace:'  return 11; /* https://known.example/y */'}],{validate:()=>[],shown:'function alpha(){\n  return 1;\n}'});
      return [r.ok,r.out.includes('return 11;'),r.applied,r.checks.every(c=>c.ok),g.corePatchText42([{note:'n',find:'a',replace:'b'}])].join('|');},
    expect:v=>v==='true|true|1|true|===PATCH n===\nFIND:\na\nREPLACE:\nb\n===END===',
    antiWhat:'and it refuses an edit to the test suite, an ambiguous or unseen anchor, a new web address, a key, a closing script tag, a page that no longer parses, no edits, too many edits, a local model and additions-only',
    anti:()=>{const src='x\nfunction alpha(){\n  return 1;\n}\nfunction beta(){\n  return 2;\n}\nfunction gauntletCases(g){\n  cases;\n}\nfunction gauntletReport(run){\n}\nend\n',P=(f,r)=>[{note:'',find:f,replace:r}];
      const bad=(p,o)=>{const r=g.coreGate42(src,p,Object.assign({validate:()=>[]},o||{}));return r.ok||r.out?'ACCEPTED':r.checks.filter(c=>!c.ok).map(c=>c.id)[0];};
      return [bad(P('  cases;','  ;')),bad(P('  return','  give')),bad(P('  return 1;','  return 3;'),{shown:'function beta(){'}),bad(P('  return 1;','  return fetch("https://new-host.example/x");')),
        bad(P('  return 1;','  return API_KEY;')),bad(P('  return 1;','  return 1;<\/script>')),bad(P('  return 1;','  return 5;'),{validate:()=>['does not parse']}),bad([]),
        bad(Array.from({length:7},()=>({find:'  return 1;',replace:'x'}))),bad(P('  return 1;','  return 5;'),{local:true}),bad(P('  return 1;','  return 5;'),{additionsOnly:true})].join();},
    antiExpect:v=>v==='frozen,anchors,seen,hosts,keys,no-close,parses,some,some,who,who'});
  add({id:'core-copy-judged',sub:'core',uses:['coreVerdict42'],
    what:'an upgraded copy of the app is accepted only when it started cleanly and fails nothing that an untouched copy, run in the same sandbox, passes — with every check and every section still there',
    run:()=>{const base={passed:2,failed:1,total:3,ids:['a','b','c'],fails:['c'],tabs:5,errors:[]},v=g.coreVerdict42(base,{passed:3,failed:1,total:4,ids:['a','b','c','d'],fails:['c'],tabs:5,errors:[]});return v.ok+'|'+v.why;},
    expect:v=>v==='true|3 of 4 checks pass in the upgraded copy, the same as an untouched copy (1 only fail inside the test sandbox); all 5 sections present',
    antiWhat:'and a copy that newly fails a check, lost a check or a section, threw at start, never reported or ran no checks is refused — as is any copy when no untouched baseline could be run',
    anti:()=>{const base={passed:2,failed:1,total:3,ids:['a','b','c'],fails:['c'],tabs:5,errors:[]},ok={passed:2,failed:1,total:3,ids:['a','b','c'],fails:['c'],tabs:5,errors:[]},G=o=>g.coreVerdict42(base,Object.assign({},ok,o)).ok;
      return [G({failed:2,passed:1,fails:['b','c']}),G({failed:1,fails:['b']}),G({total:2,passed:1,ids:['a','c']}),G({ids:['a','c','z']}),G({tabs:4}),G({errors:['boom']}),g.coreVerdict42(base,{timeout:true}).ok,g.coreVerdict42(base,null).ok,
        G({total:0,passed:0,failed:0,ids:[],fails:[]}),g.coreVerdict42({timeout:true},ok).ok,g.coreVerdict42(null,ok).ok].join();},
    antiExpect:v=>v==='false,false,false,false,false,false,false,false,false,false,false'});
