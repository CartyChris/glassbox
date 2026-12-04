  add({id:'claude-plan-turns-start-and-end-on-user',sub:'models',uses:['cs55Turns','cs55Effort','cs55Opts'],
    what:'a conversation sent to Claude on your plan starts and ends on a user turn with the instructions first, and effort and model map to what the runtime takes',
    run:()=>{const t=g.cs55Turns([{role:'system',content:'S'},{role:'assistant',content:'hi'},{role:'user',content:'q'},{role:'assistant',content:'a'}]);
      const o=g.cs55Opts('claudeai/claude-opus-5-5','high',false);
      return [t[0].role,/STANDING/.test(t[0].content),t[t.length-1].role,t.length,g.cs55Effort('xhigh'),g.cs55Effort('minimal'),g.cs55Effort(''),o.model,o.fast,g.cs55Opts('claudeai/claude-haiku-5-5').modelTier].join('|');},
    expect:v=>v==='user|true|user|5|high|low||claude-opus-5-5|false|quick',
    antiWhat:'and a conversation too big for one call loses its oldest turns, not its newest',
    anti:()=>{const t=g.cs55Turns(Array.from({length:40},(_,i)=>({role:'user',content:'m'+i+' '+'x'.repeat(5000)})),'',50000);return t.length<40&&t.reduce((n,x)=>n+x.content.length,0)<=50000&&/^m39 /.test(t[t.length-1].content);},antiExpect:v=>v===true});
  add({id:'ultracode-reads-plans-and-verdicts',sub:'agents',uses:['uc55Plan','uc55Verdict','uc55Budget'],
    what:'Ultracode turns any planner reply into distinct parts and any reviewer reply into a verdict, and says how many calls a setup can make',
    run:()=>[g.uc55Plan('{"parts":[{"title":"A","task":"a"},{"title":"B","task":"b"},{"title":"a","task":"dup"}]}',3).length,
      g.uc55Plan('1. one thing\n2. two things\n3. three\n4. four',2).map(p=>p.title).join(','),g.uc55Plan('no idea',3)[0].title,
      g.uc55Verdict('{"ok":false,"problems":["x breaks"]}').ok,g.uc55Verdict('OK, looks right').ok,g.uc55Budget(3,true,true)].join('|'),
    expect:v=>v==='2|one thing,two things|the whole request|false|true|13',
    antiWhat:'and a plan never has more parts than workers',
    anti:()=>g.uc55Plan(JSON.stringify({parts:Array.from({length:10},(_,i)=>({title:'p'+i}))}),3).length,antiExpect:v=>v===3});
  add({id:'skills-attach-only-when-asked',sub:'skills',uses:['sk55Want','sk55Held'],
    what:'design, 3D and headless-3D skills attach only to requests that need them, and Next.RS only when named (offered, never used, when a request merely fits it)',
    run:()=>{const w=q=>g.sk55Want(q).map(x=>x.name+(x.how==='offer'?'?':'')).join(',');
      return [w('which AI model is best for coding?'),w('build a dashboard app with dark mode'),w('make a low-poly game in three.js'),w('export the scene from Blender'),
        w('build me a todo list'),w('build the todo app with Next.RS'),w('one html file that works offline please')].join('|');},
    expect:v=>v==='|app-ui-ux-craft|3d-asset-sources|headless-3d-pipelines||app-ui-ux-craft,nextrs-forge|nextrs-forge?',
    antiWhat:'and only these skills are held back from prompts that do not say what they are for',
    anti:()=>[g.sk55Held({name:'nextrs-forge'}),g.sk55Held({name:'fable-mode'})].join('|'),antiExpect:v=>v==='true|false'});
