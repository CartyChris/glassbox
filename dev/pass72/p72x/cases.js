  add({id:'on-device-never-swapped',sub:'free route',uses:['freeRoute','onDev72'],
    what:'a model on this device that cannot run says so; the free route does not put a cloud model in its place',
    run:()=>{const F=g.FREE,was=[F.on,F.model];F.on=true;F.model='ollama/a-free-one:4b';   /* so that there is a free model it could be swapped for */
      try{return [!!g.freeModelFor('x/y')].concat(['gguf/not-here.gguf','browser/gemini-nano'].map(m=>g.freeRoute({model:m,messages:[]})===null)).join();}finally{F.on=was[0];F.model=was[1];}},expect:v=>v==='true,true,true',
    antiWhat:'and a model on a server or in the cloud is not one of them',anti:()=>['ollama/qwen3:4b','openai/gpt-6','ggufish/x',''].map(g.onDev72).join(),antiExpect:v=>v==='false,false,false,false'});
  add({id:'on-device-bot-has-no-cloud-backup',sub:'group',uses:['botModelChain'],
    what:'a bot that answers on this device is not given a cloud model as its backup',
    run:()=>g.botModelChain({model:'gguf/mine.gguf'}).join(),expect:v=>v==='gguf/mine.gguf',
    antiWhat:'and one you named yourself is kept',anti:()=>g.botModelChain({model:'gguf/mine.gguf',fallbacks:['openai/gpt-6']}).join(),antiExpect:v=>v==='gguf/mine.gguf,openai/gpt-6'});
  add({id:'on-device-decider-stays-here',sub:'models',uses:['s1DeciderFor'],
    what:'the "any model" decider never turns an on-device model into a web call',
    run:()=>{const was=g.S1CFG.llmModel;g.S1CFG.llmModel='gguf/mine.gguf';try{const d=g.s1DeciderFor('llm','web');return !d.decide&&/inside this page/.test(d.error||'');}finally{g.S1CFG.llmModel=was;}},expect:v=>v===true,
    antiWhat:'and a model with an address is still asked there',
    anti:()=>{const was=g.S1CFG.llmModel;g.S1CFG.llmModel='ollama/mine:4b';try{return typeof g.s1DeciderFor('llm','web').decide;}finally{g.S1CFG.llmModel=was;}},antiExpect:v=>v==='function'});
  add({id:'scouts-on-this-device-stay-here',sub:'assistant',uses:['att63Kept'],
    what:'Scouts keep a picture here only when both of their own models are here; a writer left blank is the scout model',
    run:()=>{const A=g.ASST,was=A.scouts,f=(m,w)=>{A.scouts={model:m,writer:w};return g.att63Kept({scouts:true},null,{model:'ollama/q:4b'});};
      try{return [f('ollama/q:4b',''),f('ollama/q:4b','openai/gpt-6'),f('openai/gpt-6','')].join();}finally{A.scouts=was;}},expect:v=>v===(g.CX59.cloudForLocal?'false,false,false':'true,false,false'),
    antiWhat:'and a plain chat is still judged by its own model',anti:()=>[g.att63Kept({},null,{model:'openai/gpt-6'}),g.att63Kept({},['ollama/q:4b','openai/gpt-6'],{model:'ollama/q:4b'})].join(),antiExpect:v=>v==='false,false'});
  add({id:'theme-keeps-both-halves',sub:'appearance',uses:['tk71Twin','tk71Dark','ct60Ratio','UI_THEMES'],
    what:'every theme, switched to the other mode, gets a page and words that belong together',
    run:()=>Object.values(g.UI_THEMES).filter(t=>t&&t.tokens&&g.tk71Dark(t.tokens)!=null).filter(t=>{const d=g.tk71Dark(t.tokens),w=g.tk71Twin(t.tokens),bg=g.ct60Rgb(w['--bg']||w['--panel2']||w['--panel']),ink=g.ct60Rgb(w['--ink']);
      return g.tk71Dark(w)!==!d||(bg&&ink&&g.ct60Ratio(ink,bg)<7);}).length,expect:v=>v===0,
    antiWhat:'and colours that say nothing about the page are left exactly as they were',anti:()=>JSON.stringify(g.tk71Twin({'--acc':'#ff0000'})),antiExpect:v=>v==='{"--acc":"#ff0000"}'});
  add({id:'words-on-any-accent',sub:'appearance',uses:['tk71On','ct60Ratio','ct60Rgb'],
    what:'the word on a button filled with the accent reads at 4.5:1 or better, for every accent colour',
    run:()=>{let worst=99;for(let r=0;r<256;r+=51)for(let gg=0;gg<256;gg+=51)for(let b=0;b<256;b+=51)worst=Math.min(worst,g.ct60Ratio(g.ct60Rgb(g.tk71On([r,gg,b])),[r,gg,b]));return worst;},expect:v=>v>=4.5,
    antiWhat:'and white is kept where white already reads',anti:()=>g.tk71On('#0a3d91'),antiExpect:v=>v==='#ffffff'});
  add({id:'a-word-colour-is-not-a-theme',sub:'appearance',uses:['tk71Dark','tk71Css'],
    what:'a text colour picked on its own is kept: only a page colour says whether a theme is light or dark',
    run:()=>[g.tk71Dark({'--ink':'#ff3b30'}),g.tk71Dark({'--bg':'#101010','--ink':'#111111'}),g.tk71Dark({'--bg':'#fafafa'})].join(),expect:v=>v===',true,false',
    antiWhat:'and a skin rule with its own fill and its own words keeps them apart on the other side',
    anti:()=>{const m=/background:(#\w+);color:(#\w+)/.exec(g.tk71Css('.btn{background:#1b2a4a;color:#ffffff}',true))||[];return g.ct60Ratio(g.ct60Rgb(m[1]),g.ct60Rgb(m[2]));},antiExpect:v=>v>=4.5});
  add({id:'a-look-changes-only-looks',sub:'appearance',uses:['keep71','LOOK71'],
    what:'putting a look on or taking it off never touches tabs, favourites or saved layouts',
    run:()=>['hiddenTabs','hiddenCards','tabOrder','foldedGroups','groupOrder','profiles','profile'].filter(x=>g.LOOK71.includes(x)||!(x in g.keep71())).join(),expect:v=>v==='',
    antiWhat:'and it is the look, all of it, that changes',anti:()=>['theme','tokens','userCss','themeAuto','radius'].every(x=>g.LOOK71.includes(x)),antiExpect:v=>v===true});
