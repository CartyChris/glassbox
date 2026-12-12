  add({id:'theme-text-stays-readable',sub:'appearance',uses:['ct60Fit','ct60Rgb','ct60Ratio'],
    what:'a theme whose quiet text is too faint on its own paper is darkened just enough to read (4.5:1), keeping its hue; a readable colour is left alone',
    run:()=>{const bg=['#faf7f0','#f3efe4','#fffdf8','#f7f3ea'].map(g.ct60Rgb),fg=g.ct60Rgb('hsl(38,18%,52%)');
      const before=Math.min(...bg.map(b=>g.ct60Ratio(fg,b))),c=g.ct60Fit(fg,bg,4.5),after=c&&Math.min(...bg.map(b=>g.ct60Ratio(c,b)));
      const warm=c&&c[0]>c[2];return [before<3,!!c&&after>=4.5&&after<5.2,warm,String(g.ct60Fit(g.ct60Rgb('#2b2620'),bg,4.5))].join('|');},
    expect:v=>v==='true|true|true|null',
    antiWhat:'and pale text on a dark theme is brightened, not darkened',
    anti:()=>{const c=g.ct60Fit(g.ct60Rgb('#3a3f4a'),[g.ct60Rgb('#0b0d12')],4.5);return !!c&&c[0]>0x3a;},antiExpect:v=>v===true});
  add({id:'local-models-run-uncapped',sub:'local runtimes',uses:['lc60Cap','lc60Time','lc60Steps'],
    what:'a local model gets no output cap, no time limit and a long step budget unless Local sets them; a short format cap a feature asked for is kept',
    run:()=>{const a=g.lc60Cap({max_tokens:4000},{outCap:0}),b=g.lc60Cap({max_tokens:200},{outCap:0}),c=g.lc60Cap({max_tokens:4000},{outCap:8000}),d=g.lc60Cap({},{outCap:1024});
      return [a.max_tokens===undefined,b.max_tokens,c.max_tokens,d.max_tokens,g.lc60Time({timeCap:0}),g.lc60Time({timeCap:0},30),g.lc60Steps(true,12,{agentSteps:40}),g.lc60Steps(false,12,{}),g.lc60Steps(false,50,{})].join('|');},
    expect:v=>v==='true|200|4000|1024|0|30|40|12|30',
    antiWhat:'and a cap you set is a real cap',
    anti:()=>g.lc60Cap({max_tokens:9000},{outCap:2048}).max_tokens,antiExpect:v=>v===2048});
  add({id:'local-unreachable-explained',sub:'local runtimes',uses:['lc60Msg','lc60SameServer','lc60NetErr'],
    what:'when Ollama refuses this site the message says so and names the fix; a fallback to another model on the same server is not tried',
    run:()=>{const m=g.lc60Msg('cors',{runtime:'ollama',origin:'https://glassbox.example'}),d=g.lc60Msg('down',{runtime:'ollama',base:'http://127.0.0.1:11434'});
      return [/refuses/.test(m),/OLLAMA_ORIGINS/.test(m),m.includes('https://glassbox.example'),/ollama serve/.test(d),
        g.lc60SameServer('ollama/q:loop3','ollama/q:plain',()=>'http://127.0.0.1:11434'),g.lc60NetErr(new Error('TypeError: Failed to fetch')),g.lc60NetErr(new Error('HTTP 500: boom'))].join('|');},
    expect:v=>v==='true|true|true|true|true|true|false',
    antiWhat:'and a cloud fallback is still allowed',
    anti:()=>g.lc60SameServer('ollama/q:loop3','openai/gpt-x',()=>'http://127.0.0.1:11434'),antiExpect:v=>v===false});
  add({id:'local-tool-list-stays-put',sub:'local runtimes',uses:['lc60Tools'],
    what:'a local chat keeps one tool list in one order (it opens the prompt), adding only a tool a new question clearly needs, at the end',
    run:()=>{const cat=['read','write','search','fetch','math'].map(name=>({name}));const chat={};
      const a=g.lc60Tools(chat,{list:[{name:'read'},{name:'write'}]},cat).list.map(t=>t.name).join(','),
            b=g.lc60Tools(chat,{list:[{name:'math'},{name:'read'}]},cat).list.map(t=>t.name).join(',');
      return a+'/'+b;},
    expect:v=>v==='read,write/read,write,math',
    antiWhat:'and a tool that no longer exists drops out',
    anti:()=>g.lc60Tools({nt60:['gone','read']},{list:[{name:'read'}]},[{name:'read'}]).list.map(t=>t.name).join(','),antiExpect:v=>v==='read'});
