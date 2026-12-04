  add({id:'spill-keeps-newest-and-loses-nothing',sub:'storage',uses:['spill54Head','spill54Merge'],
    what:'a list too big for localStorage keeps its newest items there, and the two copies merge back without losing or repeating anything',
    run:()=>{const list=Array.from({length:50},(_,i)=>({id:'n'+i,t:'x'.repeat(100)}));const head=g.spill54Head(list,2000);
      const merged=g.spill54Merge([{id:'new'}].concat(head),list);
      return [head.length>0&&JSON.stringify(head).length<=2000&&head[0].id==='n0',merged.length,merged[0].id,merged[merged.length-1].id].join('|');},
    expect:v=>v==='true|51|new|n49',
    antiWhat:'and a list that fits is kept whole',
    anti:()=>g.spill54Head([{id:'a'},{id:'b'}],10000).length,antiExpect:v=>v===2});
  add({id:'gauntlet-fix-verdict-is-the-harness',sub:'self-repair',uses:['gfx54Verdict'],
    what:'a fix is accepted only when the copy works, the failing case passes, and its sabotages still bite; a sandbox that cannot reproduce the failure says so',
    run:()=>{const base={total:10,passed:9,failed:1,fails:['a'],ids:['a','b'],tabs:5,errors:[]},ok={total:10,passed:10,failed:0,fails:[],ids:['a','b'],tabs:5,errors:[],sab:[{id:'s1',caught:true}]};
      return [g.gfx54Verdict(base,ok,['a'],['s1']).state,g.gfx54Verdict(base,Object.assign({},ok,{sab:[{id:'s1',caught:false}]}),['a'],['s1']).state,
        g.gfx54Verdict(base,Object.assign({},ok,{fails:['a'],failed:1,passed:9}),['a'],['s1']).state,g.gfx54Verdict(Object.assign({},base,{fails:[],failed:0,passed:10}),ok,['a'],['s1']).state].join('|');},
    expect:v=>v==='fixed|weakened|still-failing|unproven',
    antiWhat:'and a copy that breaks another check is refused',
    anti:()=>g.gfx54Verdict({total:10,passed:9,failed:1,fails:['a'],ids:['a','b'],tabs:5,errors:[]},{total:10,passed:9,failed:1,fails:['b'],ids:['a','b'],tabs:5,errors:[],sab:[]},['a'],[]).ok,antiExpect:v=>v===false});
  add({id:'gauntlet-fix-refuses-weakened-tests',sub:'self-repair',uses:['gfx54Weakens'],
    what:'an edit that makes a failing case always pass, or removes one of its expectations, is refused before it runs',
    run:()=>{const src="x\n  add({id:'t1',run:()=>f(),expect:v=>v==='ok',anti:()=>1,antiExpect:v=>v===1});\n  add({id:'t2'";const al=[[2,src.indexOf("\n  add({id:'t2'")]];
      return [!!g.gfx54Weakens(src,[{find:"expect:v=>v==='ok'",replace:'expect:v=>true'}],al),!!g.gfx54Weakens(src,[{find:"expect:v=>v==='ok',",replace:''}],al)].join('|');},
    expect:v=>v==='true|true',
    antiWhat:'and a real fix to the case is allowed',
    anti:()=>{const src="x\n  add({id:'t1',run:()=>f(1),expect:v=>v==='ok'});\n  add({id:'t2'";return g.gfx54Weakens(src,[{find:'run:()=>f(1)',replace:'run:()=>f(2)'}],[[2,src.length-12]]);},antiExpect:v=>v===''});
  add({id:'gauntlet-fix-warns-on-small-models',sub:'self-repair',uses:['gfx54Weak','gfx54AgentParse'],
    what:'local, on-device, free and small models are flagged before they try to fix the app, and agent replies are read as one action',
    run:()=>[g.gfx54Weak('ollama/qwen3:4b').length>0,g.gfx54Weak('browser/gemini-nano').length>0,g.gfx54Weak('openrouter/meta/llama:free').length>0,g.gfx54Weak('openai/gpt-6').length,
      g.gfx54AgentParse('SEARCH: flow53Audit').act,g.gfx54AgentParse('VIEW: 10-40').a,g.gfx54AgentParse('===PATCH x===\nFIND:\nab\nREPLACE:\ncd\n===END===').act,g.gfx54AgentParse('DONE').act].join('|'),
    expect:v=>v==='true|true|true|0|search|10|patch|done',
    antiWhat:'and a reply with no action is not mistaken for one',
    anti:()=>g.gfx54AgentParse('I think the problem is in the audit.').act,antiExpect:v=>v==='none'});
  add({id:'gauntlet-fix-edits-only-the-failing-case',sub:'self-repair',uses:['gfx54CaseBlock','gfx54Allowed'],
    what:'a fix may edit the failing case itself, but never another case, the sabotage list or the runner',
    run:()=>{const src="a\nfunction gauntletCases(){\n  add({id:'one',run:()=>1});\n  add({id:'two',run:()=>2});\n}\nconst GAUNTLET_SABOTAGE=[\n  {id:'s'},\n];\n";
      const b=g.gfx54CaseBlock(src,'one'),al=g.gfx54Allowed(src,['one']);return [b.text.includes("id:'one'")&&!b.text.includes("id:'two'"),al.allow.length,al.protect.some(r=>r[2]==='the sabotage list')].join('|');},
    expect:v=>v==='true|1|true',
    antiWhat:'and a case that does not exist has no block',
    anti:()=>g.gfx54CaseBlock("add({id:'one'})",'zzz'),antiExpect:v=>v===null});
