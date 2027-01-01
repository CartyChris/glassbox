  add({id:'text-only-models-named',sub:'attach',uses:['canSee59','blind63'],
    what:'a model whose sender takes words only is never counted as able to see, whatever its name says',
    run:()=>['browser/gemini-nano','gguf/qwen3-vl-4b','cc/claude-opus','unkernel/claude'].map(m=>g.canSee59(m)).join(),expect:v=>v==='false,false,false,false',
    antiWhat:'and the same family through an API that takes pictures still is',anti:()=>['google/gemini-3.7-flash','anthropic/claude-sonnet-5'].map(m=>g.canSee59(m)).join(),antiExpect:v=>v==='true,true'});
  add({id:'team-pictures-at-the-door',sub:'attach',uses:['att63Wire','ATT59'],
    what:'in a team the picture goes to the member that sees, and the ids never reach a provider',
    run:()=>{g.ATT59.set('t63',{imgs:['data:image/png;base64,AA']});const m=g.att63Wire([{role:'user',content:'look',ids59:['t63']}],'google/gemini-3.7-flash')[0];return JSON.stringify([m.content.map(x=>x.type),'ids59' in m]);},
    expect:v=>v==='[["text","image_url"],false]',
    antiWhat:'and one that cannot see is told something is there, unless it was already described',
    anti:()=>[false,true].map(t=>g.att63Wire([{role:'user',content:'look',ids59:['t63'],told59:t}],'browser/gemini-nano')[0].content).join('|'),antiExpect:v=>/^look\n\n\(Something is attached[^|]*\|look$/.test(v)});
  add({id:'cache-blocks-are-words',sub:'ultracode',uses:['txt63'],
    what:'a system prompt sent as cache blocks is read as its words, not as [object Object]',
    run:()=>g.txt63([{type:'text',text:'RULES',cache_control:{type:'ephemeral'}},{type:'image_url',image_url:{url:'x'}}]),expect:v=>v==='RULES',
    antiWhat:'and a plain string is left alone',anti:()=>g.txt63('a\nb')+g.txt63(null),antiExpect:v=>v==='a\nb'});
  add({id:'magicpath-renews-in-time',sub:'connectors',uses:['mp63Stale','mp63Keep'],
    what:'a sign-in about to run out is renewed, and a renewal that sends no new renewal token keeps the old one',
    run:()=>[g.mp63Stale({exp:100000},50000),g.mp63Keep({access_token:'a',expires_in:3600},'c','old').refresh,g.mp63Keep({access_token:'a',refresh_token:'new'},'c','old').refresh].join(),expect:v=>v==='true,old,new',
    antiWhat:'and one with time left, or with no end date, is not',anti:()=>[g.mp63Stale({exp:999999},50000),g.mp63Stale({exp:0},50000),g.mp63Stale(null,1)].join(),antiExpect:v=>v==='false,false,false'});
  add({id:'juice-pictures-and-reference',sub:'design',uses:['juice63Body'],
    what:'Juice-1 gets at most four pictures and the finished page to build on',
    run:()=>{const b=g.juice63Body('bigger title',['a','b','c','d','e'],'gen_'+'x'.repeat(24));return [b.images.length,b.reference_ids.length,/^Keep everything/.test(b.prompt),b.model].join();},expect:v=>v==='4,1,true,juice-1',
    antiWhat:'and an id that is not a Juice page is not sent as one',anti:()=>JSON.stringify(g.juice63Body('p',[],'gen_1')),antiExpect:v=>v==='{"prompt":"p","model":"juice-1"}'});
  add({id:'openrouter-key-runs-its-makers',sub:'free route',uses:['modelRunnable'],
    what:'with an OpenRouter key, Claude, GPT and DeepSeek run even though their direct providers are off',
    run:()=>{const st={apiKey:'sk-x',providers:['anthropic','openai','deepseek','groq','nvidia'].map(id=>({id,on:false,key:''}))};
      return ['anthropic/claude-sonnet-5.5','openai/gpt-6','deepseek/deepseek-v4','groq/llama-4','nvidia/meta/llama-4'].map(m=>g.modelRunnable(m,st)?1:0).join('');},expect:v=>v==='11100',
    antiWhat:'and with no OpenRouter key they cannot',anti:()=>g.modelRunnable('anthropic/claude-sonnet-5.5',{apiKey:'',providers:[{id:'anthropic',on:false,key:''}]}),antiExpect:v=>v===false});
  add({id:'nano-says-what-to-check',sub:'local',uses:['bai63Why'],
    what:'when Chrome refuses its built-in model, the page gives Chrome\'s own requirements',
    run:()=>g.bai63Why().join(' ').replace(/<[^>]+>/g,''),expect:v=>/22 GB free/.test(v)&&/less than 10 GB/.test(v)&&/more than 4 GB/.test(v)&&/16 GB of RAM/.test(v),
    antiWhat:'and a browser that never had it keeps its own reason',anti:()=>g.bai47Support({},'Mozilla/5.0 (iPhone)').why,antiExpect:v=>/iPhone/.test(v)&&!/22 GB/.test(v)});
