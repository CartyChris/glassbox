  add({id:'unkernel-speaks-http',sub:'unkernel',uses:['uk46ParseReq'],
    what:'the page answers Linux with a real HTTP/1.1 server: a POST with a body, a chunked upload, and a client waiting for 100 Continue',
    run:()=>{const e=new TextEncoder(),P=s=>g.uk46ParseReq(e.encode(s));
      const a=P('POST /api/mcp HTTP/1.1\r\nHost: glassbox\r\nContent-Length: 4\r\n\r\nabcd'),b=P('POST /v1 HTTP/1.1\r\nTransfer-Encoding: chunked\r\n\r\n3\r\nabc\r\n2\r\nde\r\n0\r\n\r\n'),
        c=P('POST /x HTTP/1.1\r\nContent-Length: 9\r\nExpect: 100-continue\r\n\r\n');
      return [a.method,a.target,new TextDecoder().decode(a.body),new TextDecoder().decode(b.body),!!c.wait,!!c.cont].join('|');},
    expect:v=>v==='POST|/api/mcp|abcd|abcde|true|true',
    antiWhat:'and half a request is waited for, never answered early',
    anti:()=>{const e=new TextEncoder();return [g.uk46ParseReq(e.encode('GET / HTTP/1.1\r\nHost: g'))===null,!!g.uk46ParseReq(e.encode('POST / HTTP/1.1\r\nContent-Length: 10\r\n\r\nabc')).wait].join(',');},antiExpect:v=>v==='true,true'});
  add({id:'unkernel-only-glassbox-is-local',sub:'unkernel',uses:['uk46IsMine','UK46_IP'],
    what:'inside Linux the name glassbox (with or without the guest\'s search domain) is this page; nothing else is',
    run:()=>['glassbox','GlassBox','glassbox.lan','glassbox.local'].map(g.uk46IsMine).join(','),expect:v=>v==='true,true,true,true',
    antiWhat:'and look-alike names and real hosts go out through the relay, to a documentation-only address if ever answered here',
    anti:()=>['glassbox-jet.vercel.app','myglassbox','example.com',''].map(g.uk46IsMine).join(',')+'|'+/^198\.51\.100\./.test(g.UK46_IP),antiExpect:v=>v==='false,false,false,false|true'});
  add({id:'unkernel-speaks-both-dialects',sub:'unkernel',uses:['uk46FromAnthropic','uk46Model','uk46Prompt'],
    what:'Claude Code (Anthropic Messages) and Codex (OpenAI chat) both reach GlassBox models; an unknown model name means Auto · free',
    run:()=>{const r=g.uk46FromAnthropic({model:'claude-x',system:[{type:'text',text:'be brief'}],max_tokens:50,stream:true,messages:[{role:'user',content:[{type:'text',text:'hi'}]},{role:'assistant',content:'yo'}]});
      return [r.messages.map(m=>m.role+':'+m.content).join('/'),r.maxTokens,r.stream,g.uk46Model('nonsense',['a/b']),g.uk46Model('a/b',['a/b']),g.uk46Model('',[])].join('|');},
    expect:v=>v==='system:be brief/user:hi/assistant:yo|50|true|auto/free|a/b|auto/free',
    antiWhat:'and a CLI that takes one message gets the whole conversation, newest last',
    anti:()=>g.uk46Prompt([{role:'system',content:'S'},{role:'user',content:'Q1'},{role:'assistant',content:'A1'},{role:'user',content:'Q2'}]).split('\n\n').map(x=>x.split('\n')[1]).join(','),antiExpect:v=>v==='S,Q1,A1,Q2'});
  add({id:'unkernel-mcp-is-gated',sub:'unkernel',uses:['uk46McpQuick'],
    what:'the MCP server Linux sees says who it is and answers pings; tool requests go on to the approval gate',
    run:()=>{const a=g.uk46McpQuick({jsonrpc:'2.0',id:7,method:'initialize',params:{protocolVersion:'2025-06-18'}}),b=g.uk46McpQuick({jsonrpc:'2.0',id:8,method:'ping'});
      return [a.id,a.result.serverInfo.name,!!a.result.capabilities.tools,b.id,g.uk46McpQuick({jsonrpc:'2.0',id:9,method:'tools/call'})===null].join('|');},
    expect:v=>v==='7|glassbox-jet|true|8|true',
    antiWhat:'and a message that is not JSON-RPC 2.0, or an unknown method, is refused with the right code',
    anti:()=>[g.uk46McpQuick({id:1,method:'tools/list'}).error.code,g.uk46McpQuick({jsonrpc:'2.0',id:2,method:'resources/list'}).error.code].join(','),antiExpect:v=>v==='-32600,-32601'});
  add({id:'unkernel-needs-jspi',sub:'unkernel',uses:['uk46Support','uk46Script'],
    what:'Linux starts only where the browser has JSPI, and says which browsers do; the glassbox command covers its whole surface',
    run:()=>[g.uk46Support({WebAssembly:{Suspending:function(){}}}).ok,g.uk46Support({WebAssembly:{}}).ok,/Safari 27/.test(g.uk46Support({WebAssembly:{}}).why)].join(','),
    expect:v=>v==='true,false,true',
    antiWhat:'and the command it writes knows every subcommand the help names, and talks only to http://glassbox',
    anti:()=>{const s=g.uk46Script();return ['tabs)','open)','ask)','models)','tools)','tool)','files)','get)','put)','skills)'].every(k=>s.includes(k))&&!/https?:\/\/(?!glassbox)/.test(s);},antiExpect:v=>v===true});
  add({id:'agent-skills-spec',sub:'skills',uses:['as46Parse','as46Validate'],
    what:'a SKILL.md is read to the agentskills.io specification: front matter with metadata, folded text and colons, and its rule breaches named',
    run:()=>{const x=g.as46Parse('---\nname: pdf-processing\ndescription: Use when: handling PDFs\nlicense: Apache-2.0\nmetadata:\n  author: example-org\n  version: "1.0"\ncompatibility: >\n  needs python3\n  and poppler\nallowed-tools: Bash(git:*) Read\n---\n# Steps\nDo it.','pdf-processing');
      return [x.name,x.description,x.license,x.metadata.author,x.metadata.version,x.compatibility,x.allowedTools,x.body,x.errors.length,x.warnings.length].join('|');},
    expect:v=>v==='pdf-processing|Use when: handling PDFs|Apache-2.0|example-org|1.0|needs python3 and poppler|Bash(git:*) Read|# Steps\nDo it.|0|0',
    antiWhat:'and the specification\'s rules catch a bad name, a missing description and a folder mismatch',
    anti:()=>{const a=g.as46Parse('---\nname: PDF--Tools\n---\nx','pdf'),b=g.as46Parse('no front matter','x');return [a.errors.length>=2,a.load,b.load,a.warnings.some(w=>/folder/.test(w))].join(',');},antiExpect:v=>v==='true,false,false,true'});
  add({id:'agent-skills-folders',sub:'skills',uses:['as46FromFiles','as46Files','as46Md','as46Cap'],
    what:'a folder of skills is read with each skill\'s bundled files, and written back as the same folder',
    run:()=>{const l=g.as46FromFiles({'skills/a-b/SKILL.md':'---\nname: a-b\ndescription: d\n---\nbody','skills/a-b/references/r.md':'R','skills/a-b/scripts/s.py':'print(1)','skills/c/notes.md':'not a skill'});
      const k=l[0],f=g.as46Files({name:k.name,desc:k.desc,body:k.body,files:k.files});
      return [l.length,k.name,Object.keys(k.files).sort().join('+'),Object.keys(f).sort().join('+'),g.as46Parse(f['a-b/SKILL.md'],'a-b').errors.length].join('|');},
    expect:v=>v==='1|a-b|references/r.md+scripts/s.py|a-b/SKILL.md+a-b/references/r.md+a-b/scripts/s.py|0',
    antiWhat:'and binary files and anything past 200 KB stay out of the browser\'s storage',
    anti:()=>{const c=g.as46Cap({'a.bin':'\u0000\u0001x','b.md':'ok','c.md':'x'.repeat(300000)});return Object.keys(c).join(',');},antiExpect:v=>v==='b.md'});
  add({id:'agent-skills-disclosure',sub:'skills',uses:['as46Catalog'],
    what:'models see a catalog of names and descriptions of the skills that are on (tier 1), not their bodies',
    run:()=>{const c=g.as46Catalog([{name:'a',desc:'does A',body:'SECRET BODY',on:true},{name:'b',desc:'does B',body:'x',on:false}]);return [/<name>a<\/name>/.test(c),/does A/.test(c),/SECRET BODY/.test(c),/<name>b</.test(c)].join(',');},
    expect:v=>v==='true,true,false,false',
    antiWhat:'and with no skills on there is no catalog at all',
    anti:()=>g.as46Catalog([{name:'b',desc:'x',body:'y',on:false}]),antiExpect:v=>v===''});
