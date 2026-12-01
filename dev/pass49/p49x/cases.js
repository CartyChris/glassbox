  add({id:'deadline-says-what-happened',sub:'model calls',uses:['callDeadlineMsg','callDeadline'],
    what:'a call cut off by the deadline says what happened: never replied, stopped mid-answer after N characters, or hit the ceiling; the default limit is silence, with a ceiling above it',
    run:()=>{const a=g.callDeadlineMsg('silent',240,1800,0),b=g.callDeadlineMsg('idle',240,1800,5120),c=g.callDeadlineMsg('cap',240,1800,90000);
      const d=g.callDeadline(null);const r=[/never replied/.test(a),/stopped mid-answer/.test(b)&&/5120 characters/.test(b),/30 minutes/.test(c),d.cap>=d.limit*2,typeof d.tick].join('|');d.done();return r;},
    expect:v=>v==='true|true|true|true|function',
    antiWhat:'and a feature that set its own limit keeps a total limit (no silence clock)',
    anti:()=>{const d=g.callDeadline(null,20);const r=d.cap===20&&d.limit===20;d.done();return r;},antiExpect:v=>v===true});
  add({id:'upgrade-model-follows-top-right',sub:'studio',uses:['stx49Model','stx49Models'],
    what:'Upgrade with AI uses the top-right model unless a model is chosen for it; "several at once" asks each mixture member',
    run:()=>{const keep=g.STX49.model,kp=settings.primaryModel;
      try{settings.primaryModel='case/top-right';g.STX49.model='';const a=g.stx49Model();
        g.STX49.model='case/chosen';const b=g.stx49Model();g.STX49.model='mix';const c=g.stx49Models().length>=1;
        return [a,b,c].join('|');}finally{g.STX49.model=keep;settings.primaryModel=kp;}},
    expect:v=>v==='case/top-right|case/chosen|true',
    antiWhat:'and the choice is kept separately from the top-right model',
    anti:()=>{const keep=g.STX49.model;try{g.STX49.model='case/chosen';return primaryModel()!=='case/chosen';}finally{g.STX49.model=keep;}},antiExpect:v=>v===true});
  add({id:'files-drop-end-marker',sub:'studio',uses:['parseFiles'],
    what:'a closing ===END=== after a ===FILE=== block is not written into the file',
    run:()=>{const f=g.parseFiles('===FILE: index.html===\n<p>hi</p>\n===END===\n===FILE: a.js===\nx=1\n');return JSON.stringify(f);},
    expect:v=>v==='{"index.html":"<p>hi</p>\\n","a.js":"x=1\\n"}',
    antiWhat:'and text that merely mentions END stays',
    anti:()=>g.parseFiles('===FILE: n.txt===\nTHE END\n')['n.txt'],antiExpect:v=>v==='THE END\n'});
