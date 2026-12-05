  add({id:'tab-drop-lands-where-released',sub:'ui',uses:['drag57Slot','drag57Vertical','drag57Dist'],
    what:'a dragged tab lands in the slot under the pointer, down a vertical list or along a horizontal bar',
    run:()=>{const v=[0,33,66].map(t=>({left:0,top:t,width:200,height:30})),h=[0,100,200].map(l=>({left:l,top:0,width:90,height:30}));
      return [g.drag57Slot(v,50,10,true),g.drag57Slot(v,50,50,true),g.drag57Slot(v,50,100,true),g.drag57Slot(h,140,10,false),g.drag57Vertical(v),g.drag57Vertical(h)].join('|');},
    expect:v=>v==='0|2|3|1|true|false',
    antiWhat:'and in the sidebar a tab further down the list is further away, so the first tab no longer wins every drop',
    anti:()=>g.drag57Dist({left:0,right:200,top:100,bottom:130},50,10)-g.drag57Dist({left:0,right:200,top:0,bottom:30},50,10),antiExpect:v=>v===90});
  add({id:'update-escalates-then-stops',sub:'updates',uses:['upd57Plan','upd57SelfUrl'],
    what:'"Update to latest" reloads, then clears the cache if that did not land, then stops asking and explains — and checks the page’s own address',
    run:()=>[g.upd57Plan(null,'b',0).mode,g.upd57Plan({to:'b',tries:1,at:0},'b',1000).mode,g.upd57Plan({to:'b',tries:2,at:0},'b',1000).mode,
      g.upd57Plan({to:'b',tries:2,at:0},'c',1000).mode,g.upd57Plan({to:'b',tries:2,at:0},'b',20*60000).mode,g.upd57SelfUrl({pathname:'/GlassBox.html'})].join('|'),
    expect:v=>v==='reload|hard|stuck|reload|reload|/GlassBox.html',
    antiWhat:'and a page opened at the site root asks for the root, not another file',
    anti:()=>g.upd57SelfUrl({pathname:'/'}),antiExpect:v=>v==='/'});
  add({id:'panes-resize-and-collapse',sub:'ui',uses:['pane57Clamp','pane57Width','pane57Height'],
    what:'a pane split collapses near either end, widths are CSS of the container (they follow the window), and a card never goes below a usable height',
    run:()=>[g.pane57Clamp(5),g.pane57Clamp(95),g.pane57Clamp(50.04),g.pane57Width(50,190,0),g.pane57Height(300,-500),g.pane57Height(300,120)].join('|'),
    expect:v=>v==='0|100|50|calc((100% - 190px) * 0.5)|160|420',
    antiWhat:'and a value that is not a number falls back to an even split',
    anti:()=>g.pane57Clamp('x'),antiExpect:v=>v===50});
  add({id:'spill-hold-keeps-localstorage-small',sub:'storage',uses:['spill54Set','SPILL54'],
    what:'while the self-test runs, a big list still leaves only its newest part in localStorage (the self-test used to leave the whole list there and then fail its own storage check)',
    run:()=>{const S=g.SPILL54,big=Array.from({length:200},(_,i)=>({id:'s'+i,t:'x'.repeat(900)})),was=S.hold,prevLs=localStorage.getItem('gb.runs'),prevMem=S.mem.runs;
      S.hold=true;let out;try{g.spill54Set('runs',big);out=[(localStorage.getItem('gb.runs')||'').length<=S.cap,JSON.parse(S.mem.runs).length].join('|');}
      finally{if(prevLs==null)localStorage.removeItem('gb.runs');else localStorage.setItem('gb.runs',prevLs);if(prevMem===undefined)delete S.mem.runs;else S.mem.runs=prevMem;S.hold=was;}
      return out;},
    expect:v=>v==='true|200',
    antiWhat:'and a small list is still kept whole',
    anti:()=>{const S=g.SPILL54,was=S.hold,prevLs=localStorage.getItem('gb.runs'),prevMem=S.mem.runs;S.hold=true;let o;
      try{g.spill54Set('runs',[{id:'a'}]);o=localStorage.getItem('gb.runs');}finally{if(prevLs==null)localStorage.removeItem('gb.runs');else localStorage.setItem('gb.runs',prevLs);if(prevMem===undefined)delete S.mem.runs;else S.mem.runs=prevMem;S.hold=was;}return o;},
    antiExpect:v=>v==='[{"id":"a"}]'});
  add({id:'fixer-knows-a-clean-copy-passes',sub:'self-repair',uses:['gfx57Env'],
    what:'the fixer separates cases that fail on a clean copy (code to fix) from ones that only fail in this browser (nothing to fix)',
    run:()=>{const e=g.gfx57Env({fails:['a','z']},['a','b']);return [e.real.join(','),e.only.join(',')].join('|');},
    expect:v=>v==='a|b',
    antiWhat:'and with no clean-copy result it assumes every case is real',
    anti:()=>g.gfx57Env(null,['a','b']).real.length,antiExpect:v=>v===2});
