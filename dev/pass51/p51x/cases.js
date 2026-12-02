  add({id:'openai-gets-max-completion-tokens',sub:'model calls',uses:['shape51'],
    what:'a request to OpenAI itself names its token limit max_completion_tokens and leaves out the temperature its reasoning models refuse; other providers keep max_tokens',
    run:()=>{const oa={provider:'openai',model:'gpt-6.2-astra',url:'https://api.openai.com/v1/chat/completions'},acme={provider:'acme',model:'m1',url:'https://acme.example/v1/chat/completions'};
      const a=g.shape51({model:'gpt-6.2-astra',max_tokens:500,temperature:0.7,messages:[]},oa,{}),b=g.shape51({model:'gpt-4o',max_tokens:500,temperature:0.7,messages:[]},Object.assign({},oa,{model:'gpt-4o'}),{}),c=g.shape51({model:'m1',max_tokens:500,messages:[]},acme,{});
      return [a.max_completion_tokens,'max_tokens' in a,'temperature' in a,b.temperature,c.max_tokens].join('|');},
    expect:v=>v==='500|false|false|0.7|500',
    antiWhat:'and a fix learned from an earlier refusal is applied before sending',
    anti:()=>JSON.stringify(g.shape51({model:'m1',max_tokens:9,messages:[]},{provider:'acme',model:'m1'},{},{rename:{max_tokens:'max_completion_tokens'}})),antiExpect:v=>v==='{"model":"m1","messages":[],"max_completion_tokens":9}'});
  add({id:'provider-refusal-is-repaired',sub:'model calls',uses:['repair51'],
    what:'a provider\'s 400 that names a parameter is fixed: renamed, dropped, or set to the nearest value it takes — and the conversation itself is never touched',
    run:()=>{const e=m=>JSON.stringify({error:{message:m}});
      const a=g.repair51({max_tokens:5},e("Unsupported parameter: 'max_tokens' is not supported with this model. Use 'max_completion_tokens' instead."));
      const b=g.repair51({temperature:0.3},e("Unsupported value: 'temperature' does not support 0.3 with this model. Only the default (1) value is supported."));
      const c=g.repair51({reasoning:{effort:'xhigh'}},e("Unsupported value: 'reasoning.effort' does not support 'xhigh' with this model. Supported values are: 'low', 'medium', and 'high'."));
      const d=g.repair51({reasoning_effort:'low'},'Invalid JSON payload received. Unknown name "reasoning_effort": Cannot find field.');
      return [JSON.stringify(a.body),JSON.stringify(b.body),c.body.reasoning.effort,JSON.stringify(d.body)].join('|');},
    expect:v=>v==='{"max_completion_tokens":5}|{}|high|{}',
    antiWhat:'and an error about the messages themselves is left alone',
    anti:()=>g.repair51({model:'x',messages:[{role:'user',content:'q'}]},"Unsupported parameter: 'messages'"),antiExpect:v=>v===null});
  add({id:'effort-and-fast-reach-every-provider',sub:'model calls',uses:['shape51','effort51'],
    what:'effort goes to direct providers as reasoning_effort ("max" is xhigh); fast mode is OpenAI priority processing or OpenRouter\'s fastest provider',
    run:()=>{const oa=g.shape51({model:'gpt-6-luna',messages:[]},{provider:'openai',model:'gpt-6-luna'},{effort:'max',fast:true});
      const or=g.shape51({model:'x/y',messages:[]},{model:'x/y'},{fast:true}),gm=g.shape51({model:'g',messages:[]},{provider:'gemini',model:'g'},{effort:'low',fast:true});
      return [oa.reasoning_effort,oa.service_tier,or.provider&&or.provider.sort,gm.reasoning_effort,'service_tier' in gm,g.effort51('off'),g.effort51('auto')].join('|');},
    expect:v=>v==='xhigh|priority|throughput|low|false|none|',
    antiWhat:'and nothing is added when no effort or fast mode was chosen',
    anti:()=>JSON.stringify(g.shape51({model:'m',messages:[]},{provider:'openai',model:'m'},{})),antiExpect:v=>v==='{"model":"m","messages":[]}'});
  add({id:'openai-reasoning-through-responses',sub:'model calls',uses:['toResp51','resp51Event'],
    what:'reasoning asked of OpenAI goes to its Responses API (summary on, encrypted reasoning kept, nothing stored) and its stream fills the summary, the encrypted trace, the answer and the reasoning-token count',
    run:()=>{const r=g.toResp51({model:'gpt-6-luna',messages:[{role:'system',content:'S'},{role:'user',content:'U'}],max_completion_tokens:100,reasoning_effort:'high'});
      const acc=accInit();[{type:'response.reasoning_summary_text.delta',summary_index:0,delta:'plan '},{type:'response.reasoning_summary_text.delta',summary_index:0,delta:'it'},
        {type:'response.output_item.done',item:{type:'reasoning',id:'rs',encrypted_content:'gAAA'}},{type:'response.output_text.delta',delta:'done'},
        {type:'response.completed',response:{usage:{input_tokens:3,output_tokens:9,output_tokens_details:{reasoning_tokens:7}}}}].forEach(e=>g.resp51Event(acc,e));
      return [r.instructions,r.reasoning.summary,r.reasoning.effort,r.store,r.include[0],r.max_output_tokens,acc.summary,acc.encrypted.length,acc.content,acc.usage.completion_tokens_details.reasoning_tokens].join('|');},
    expect:v=>v==='S|auto|high|false|reasoning.encrypted_content|100|plan it|1|done|7',
    antiWhat:'and a failed response is an error, not silence',
    anti:()=>{try{g.resp51Event(accInit(),{type:'response.failed',response:{error:{message:'nope'}}});return 'no error';}catch(e){return e.message;}},antiExpect:v=>v==='nope'});
  add({id:'output-settings-per-section',sub:'model calls',uses:['out51Merge'],
    what:'a section\'s own output settings win over the ones for every section; blank or auto falls through; turning fast mode off in one section holds',
    run:()=>JSON.stringify(g.out51Merge({maxTokens:4000,fast:true,effort:'high'},{maxTokens:1234,fast:false,effort:'auto',temperature:''})),
    expect:v=>v==='{"maxTokens":1234,"effort":"high","fast":false}',
    antiWhat:'and nothing set anywhere means nothing changes',
    anti:()=>JSON.stringify(g.out51Merge({},{})),antiExpect:v=>v==='{}'});
  add({id:'reason-lab-says-why',sub:'reasoning',uses:['lab51Why'],
    what:'an empty reasoning pane says why: OpenAI never releases raw chain-of-thought; summaries need a verified organisation; on-device models have no reasoning channel',
    run:()=>{const a=g.lab51Why('openai/gpt-6-luna',{repairs:['summary-unverified']}),b=g.lab51Why('browser/gemini-nano',{});
      return [/does not release raw/.test(a.raw),/verified organisations/.test(a.sum),/no reasoning channel/.test(b.raw)].join('|');},
    expect:v=>v==='true|true|true',
    antiWhat:'and another provider\'s empty pane is not blamed on OpenAI',
    anti:()=>/OpenAI/.test(g.lab51Why('acme/m1',{}).raw),antiExpect:v=>v===false});
