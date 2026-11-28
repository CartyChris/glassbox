  add({id:'keyless-ranks-by-task',sub:'free route',uses:['kl45Order','kl45Score'],
    what:'Auto · free puts the coding model first for code and the general one first for chat, the strongest model first for both',
    run:()=>{const c=['llm7/codestral-latest','ovh/gpt-oss-20b','kilo/nvidia/nemotron-3-ultra-550b-a55b:free','ovh/Qwen3.5-9B'];
      const code=g.kl45Order({kind:'code'},c,{},1e12),chat=g.kl45Order({kind:'chat'},c,{},1e12);
      return [code[0]===c[2],code.indexOf(c[0])<code.indexOf(c[1]),chat.indexOf(c[1])<chat.indexOf(c[0])].join(',');},
    expect:v=>v==='true,true,true',
    antiWhat:'and a resting or removed model is not offered, nor a model without vision for a picture',
    anti:()=>{const now=1e12,H={'a/x':{cool:now+5e3},'a/y':{dead:now+5e3}};
      return [g.kl45Score('a/x',{kind:'chat'},H['a/x'],now),g.kl45Score('a/y',{kind:'chat'},H['a/y'],now),g.kl45Score('ovh/gpt-oss-20b',{kind:'vision',vision:true},{},now),
        g.kl45Order({kind:'chat'},['a/x','a/y','b/z'],H,now).join()].join('|');},antiExpect:v=>v==='-1|-1|-1|b/z'});
  add({id:'keyless-reads-refusals',sub:'free route',uses:['kl45Verdict'],
    what:'a refusal is read for what it means: removed, paid only, wants a key, rate limited (for as long as asked), stalled, empty',
    run:()=>{const v=m=>{const r=g.kl45Verdict(m,0);return r.why+':'+r.scope;};
      return [v('HTTP 404: The model `Mistral-Nemo-Instruct-2407` does not exist.'),v('HTTP 402: This model requires a funded account'),v('HTTP 401: A valid API key is required.'),
        v('no first word in 25 s'),v('empty answer'),v('HTTP 503: upstream overloaded'),v('data: No provider available for model: x')].join(',');},
    expect:v=>v==='removed:model,paid only:model,wants a key:provider,stalled:model,empty:model,unavailable:model,removed:model',
    antiWhat:'and a 429 that mentions an API key is still a rate limit, kept for the 16 s it asked for',
    anti:()=>{const r=g.kl45Verdict('HTTP 429: Your free token allowance has been reached. Please retry in 16 seconds. To continue, add funds and use your API key',0);return r.why+':'+r.until;},
    antiExpect:v=>v==='rate limited:16000'});
  add({id:'keyless-lists-are-the-providers-own',sub:'free route',uses:['kl45Rows'],
    what:'each free list is what the provider says it serves without a key: chat models only, its free tier only',
    run:()=>[g.kl45Rows('llm7',{data:[{id:'a',model_type:'chat',usage_based_only:false,tier:'turbo'},{id:'b',model_type:'chat',usage_based_only:false,tier:'pro'},{id:'c',model_type:'audio_to_text',usage_based_only:false,tier:'turbo'}]}).map(r=>r.id).join('+'),
      g.kl45Rows('ovh',{data:[{id:'gpt-oss-120b',pricing:{completion:'0.0000005'}},{id:'whisper-large-v3'},{id:'bge-m3'},{id:'Qwen3Guard-Gen-8B'}]}).map(r=>r.id).join('+'),
      g.kl45Rows('kilo',{data:[{id:'x/y:free'},{id:'x/y'},{id:'kilo-auto/free'},{id:'kilo-auto/frontier'}]}).map(r=>r.id).join('+'),
      g.kl45Rows('vexa',{defaults:{text:'DeepAI'},text_models:{a:{},b:{}}}).map(r=>r.id).join('+'),
      g.kl45Rows('pollen',[{name:'openai-fast',tier:'anonymous'},{name:'big',tier:'seed'}]).map(r=>r.id).join('+')].join('|'),
    expect:v=>v==='a|gpt-oss-120b|x/y:free+kilo-auto/free|DeepAI|openai-fast',
    antiWhat:'and an empty or unreadable reply lists nothing rather than throwing',
    anti:()=>[g.kl45Rows('ovh',null).length,g.kl45Rows('ovh',{}).length,g.kl45Rows('vexa',{}).length].join(''),antiExpect:v=>v==='000'});
  add({id:'keyless-continues-not-restarts',sub:'free route',uses:['kl45Join','kl45Continue'],
    what:'text a model wrote before it stopped is continued by the next one: the restated words at the seam are merged, a word boundary keeps its space',
    run:()=>JSON.stringify([g.kl45Join('1. Jupiter, a gas giant','a gas giant with a Great Red Spot'),g.kl45Join('a gas giant','with a red spot'),g.kl45Join('line one','\nline two'),g.kl45Join('x','')]),
    expect:v=>v==='["1. Jupiter, a gas giant with a Great Red Spot","a gas giant with a red spot","line one\\nline two","x"]',
    antiWhat:'and the hand-over prompt quotes the last words to restate, and the text so far',
    anti:()=>{const p=g.kl45Continue('The three largest planets are: 1. Jupiter, a gas giant');return /"are: 1\. Jupiter, a gas giant"/.test(p)&&/do not start over/i.test(p);},antiExpect:v=>v===true});
  add({id:'keyless-waits-for-the-first-free',sub:'free route',uses:['kl45Soonest','kl45Avail'],
    what:'when every free model is resting, the router waits for the one that is free soonest — never for a removed one',
    run:()=>{const now=1e12,H={'a/x':{cool:now+9e3},'a/y':{cool:now+3e3},'a/z':{dead:now+1}};const s=g.kl45Soonest(['a/x','a/y','a/z'],H,now);return s.id+':'+(s.at-now);},
    expect:v=>v==='a/y:3000',
    antiWhat:'and with nothing switched on (or only a bridge-only provider and no bridge) there is no free route at all',
    anti:()=>[g.kl45Avail([{on:true,anonymous:true,key:'',models:['m'],viaBridge:true}],false,0),g.kl45Avail([{on:false,anonymous:true,key:'',models:['m']}],true,0),
      g.kl45Avail([{on:true,anonymous:true,key:'',models:['m']}],false,0),g.kl45Avail([],false,1)].join(','),antiExpect:v=>v==='false,false,true,true'});
  add({id:'keyless-is-in-every-list',sub:'free route',uses:['modelRunnable','KL45_ID'],
    what:'Auto · free is the first entry of every model list and can run whenever any free provider can',
    run:()=>[(g.CATALOG||[])[0]&&g.CATALOG[0].id===g.KL45_ID,g.modelRunnable(g.KL45_ID,{apiKey:'',providers:[{id:'ovh',on:true,anonymous:true,key:'',models:['m']}],bridge:false,catalog:[]})].join(','),
    expect:v=>v==='true,true',
    antiWhat:'and with no free provider switched on it says so instead of pretending',
    anti:()=>g.modelRunnable(g.KL45_ID,{apiKey:'',providers:[{id:'ovh',on:false,anonymous:true,key:'',models:['m']}],bridge:false,catalog:[]}),antiExpect:v=>v===false});
  add({id:'agent-diagram-is-not-code',sub:'agent',uses:['swe45IsCode','swe41Action'],
    what:'in Agent mode an unlabelled fence holding a file tree or a diagram is not run as JavaScript; one holding code is',
    run:()=>[g.swe45IsCode('','dist/\n└─ linux_clone.html      <-- open this'),g.swe45IsCode('','fs.write("a.txt","x");submit(1)'),g.swe45IsCode('js','anything at all'),g.swe45IsCode('','const x=1;print(x)'),
      g.swe41Action('Layout:\n```\ndist/\n└─ app.html\n```\nFINAL: done',[]).kind].join(','),
    expect:v=>v==='false,true,true,true,final',
    antiWhat:'and a labelled block with a syntax error is still run, so the model sees its own error',
    anti:()=>g.swe41Action('```js\nconst x=\n```',[]).kind,antiExpect:v=>v==='js'});
