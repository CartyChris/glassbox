  add({id:'pasted-page-installs',sub:'studio',uses:['isHtml52','appName52'],
    what:'a file is a web page by its content as well as its name, so a pasted HTML document installs as an app even when its file has no .html; the app is named after its <title>',
    run:()=>[g.isHtml52('MyHarness','<!doctype html><html><body>x</body></html>'),g.isHtml52('notes','  <html lang="en"><head></head><body></body></html>'),g.isHtml52('a.html',''),
      g.isHtml52('main.py','print("<html>")'),g.isHtml52('README.md','# Title'),g.appName52('Relay','<title>Relay console</title>'),g.appName52('my-app.html','<p>x</p>')].join('|'),
    expect:v=>v==='true|true|true|false|false|Relay console|my-app',
    antiWhat:'and a script that merely mentions <html> in a string is not a page',
    anti:()=>g.isHtml52('build.js','const t="<html><body>"+x;'),antiExpect:v=>v===false});
  add({id:'convert-estimate-and-references',sub:'studio',uses:['est52','refs52Block','lang52Label'],
    what:'a conversion\'s cost is estimated from what it reads and writes (free models cost nothing); references go into the prompt within the size set, newest first',
    run:()=>{const e=g.est52({'a.js':'x'.repeat(3500)},0,16000,0.000001,0.000002),z=g.est52({'a.js':'x'.repeat(3500)},0,16000,0,0);
      const r=g.refs52Block([{label:'A',text:'alpha '.repeat(500)},{label:'B',text:'beta'}],1200);
      return [e.tin>1000,e.tout>1000,e.usd>0,z.usd,/### A/.test(r),r.length<1700,g.refs52Block([],5000),g.lang52Label('other','Elm'),g.lang52Label('flask')].join('|');},
    expect:v=>v==='true|true|true|0|true|true||Elm|Python — Flask',
    antiWhat:'and a reference budget of zero sends no references',
    anti:()=>g.refs52Block([{label:'A',text:'x'}],0),antiExpect:v=>v===''});
  add({id:'small-models-get-a-small-agent',sub:'assistant',uses:['sm52Small','sm52Compact','sm52FromJson'],
    what:'Gemini Nano and other small models are recognised; their prompt keeps only the essentials, each part capped; Chrome\'s schema-bound answer becomes a tool block or plain words',
    run:()=>{const c=g.sm52Compact(['S'.repeat(5000),'T'.repeat(3000),'',null]);
      return [g.sm52Small('browser/gemini-nano'),g.sm52Small('ollama/qwen3:4b'),g.sm52Small('openrouter/meta-llama/llama-3.2-3b-instruct'),g.sm52Small('openai/gpt-6-luna'),g.sm52Small('ollama/big',{measured:4096}),
        c.length,g.sm52FromJson('{"tool":"read_web_page","args":{"url":"u"}}').startsWith('===USE TOOL==='),g.sm52FromJson('{"answer":"hi"}'),g.sm52FromJson('not json')].join('|');},
    expect:v=>v==='true|true|true|false|true|3102|true|hi|not json',
    antiWhat:'and a 70B model with a large window is not treated as small',
    anti:()=>g.sm52Small('ollama/llama3.3:70b',{measured:131072}),antiExpect:v=>v===false});
  add({id:'llm-as-s1-answers-are-held-to-the-question',sub:'s1',uses:['s1Parse52','s1Value52'],
    what:'an LLM acting as an S1 is held to each question: a choice must be one of its options (by name, letter or number), a score one of its levels, a yes/no a probability',
    run:()=>{const qs=[{id:'a',type:'choice',options:[{name:'approve'},{name:'reject'}]},{id:'b',type:'choice',options:[{name:'heat'},{name:'cool'}]},{id:'c',type:'score',levels:['low','mid','high']},{id:'d',type:'yes_no'}];
      const r=g.s1Parse52('Sure! {"answers":{"a":{"choice":"Reject","confidence":0.7},"b":"B","c":{"score":9},"d":{"yes":"yes","confidence":0.8}}}',qs);
      return [r.a.choice,r.a.confidence,r.b.choice,r.c.score,r.d.probabilities.yes,g.s1Value52(qs[3],r.d)].join('|');},
    expect:v=>v==='reject|0.7|cool|2|0.8|yes',
    antiWhat:'and a choice that is not one of the options is left unanswered rather than invented',
    anti:()=>JSON.stringify(g.s1Parse52('{"answers":{"a":{"choice":"maybe"}}}',[{id:'a',type:'choice',options:[{name:'approve'},{name:'reject'}]}])),antiExpect:v=>v==='{}'});
  add({id:'decision-lab-judges-runs',sub:'s1',uses:['dl52Score','dl52Verdict'],
    what:'a golden-set run is scored on agreement, calibration, latency and cost; against the last run, a drop in agreement is worse whatever it saved, and small moves are noise',
    run:()=>{const s=g.dl52Score([{ok:true,got:'a',confidence:0.9,ms:100,cost:0.01},{ok:false,got:'b',confidence:0.4,ms:300,cost:0.01},{ok:false,got:null,ms:0,cost:0}]);
      const prev={agree:0.8,cost:1},v=[g.dl52Verdict(prev,{agree:0.7,cost:0.1}).state,g.dl52Verdict(prev,{agree:0.9,cost:1}).state,g.dl52Verdict(prev,{agree:0.81,cost:0.5}).state,g.dl52Verdict(prev,{agree:0.8,cost:1.05}).state,g.dl52Verdict(null,s).state];
      return [s.n,s.right,s.wrong,s.unanswered,s.confRight,s.confWrong,s.ms,v.join(',')].join('|');},
    expect:v=>v==='3|1|1|1|0.9|0.4|133|worse,better,better,same,first',
    antiWhat:'and paying 50% more for the same agreement is worse',
    anti:()=>g.dl52Verdict({agree:0.8,cost:1},{agree:0.8,cost:1.5}).state,antiExpect:v=>v==='worse'});
  add({id:'updates-keep-your-settings',sub:'resilience',uses:['upd52Lost','upd52Mine'],
    what:'after an update, settings the previous build had that are now missing or unreadable are found (to be put back); the report counts what the person made their own',
    run:()=>{const before={'gb.ui':'{"theme":"light"}','gb.upgrade42':'{"log":[{"id":1},{"id":2,"undone":true}],"themes":[{}]}','gb.gone':'{"a":1}','gb.broken':'{"b":2}'};
      const now={'gb.ui':'{"theme":"light"}','gb.upgrade42':before['gb.upgrade42'],'gb.broken':'{oops'};
      const m=g.upd52Mine(before);return [g.upd52Lost(before,now).join(','),m.upgrades,m.themes,m.settings].join('|');},
    expect:v=>v==='gb.gone,gb.broken|1|1|4',
    antiWhat:'and a setting the update merely changed (still readable) is left as the update wrote it',
    anti:()=>g.upd52Lost({'gb.x':'{"v":1}'},{'gb.x':'{"v":2}'}).length,antiExpect:v=>v===0});
  add({id:'s1-harness-frame-is-walled-off',sub:'security',uses:['s1hKeyOk52','S1H52_SANDBOX'],
    what:'the S1 Harness frame runs without GlassBox\'s origin and may keep only its own s1m.* settings',
    run:()=>[/allow-same-origin/.test(g.S1H52_SANDBOX),/allow-scripts/.test(g.S1H52_SANDBOX),g.s1hKeyOk52('s1m.settings','{}'),g.s1hKeyOk52('gb.keys','x'),
      g.s1hKeyOk52('s1m.big','a'.repeat(2e6+1)),g.s1hKeyOk52('s1m../x','1')].join('|'),
    expect:v=>v==='false|true|true|false|false|false',
    antiWhat:'and GlassBox\'s own provider list is refused',
    anti:()=>g.s1hKeyOk52('gb.providers','{}'),antiExpect:v=>v===false});
