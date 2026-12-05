  add({id:'favorites-add-move-remove',sub:'ui',uses:['fav58List','fav58Without'],
    what:'a tab added to Favorites goes where it was dropped, is never listed twice, and can be removed',
    run:()=>[g.fav58List(['a','b'],'c',1).join(','),g.fav58List(['a','b','c'],'c',0).join(','),g.fav58List(['a'],'a',5).join(','),g.fav58Without(['a','b'],'a').join(',')].join('|'),
    expect:v=>v==='a,c,b|c,a,b|a|b',
    antiWhat:'and with no position it goes to the end',
    anti:()=>g.fav58List(['a','b'],'z').join(','),antiExpect:v=>v==='a,b,z'});
  add({id:'pets-are-whole-and-safe',sub:'pets',uses:['pet58Clean','pet58Grid','PET58_DEFAULTS'],
    what:'any pet spec is made safe (known creature and accessory, real colours, a plain name), and every default pet rasterises to a solid, symmetric, outlined body',
    run:()=>{const c=g.pet58Clean({species:'unicorn',body:'red',name:'<b>Bo</b>',acc:'cape'});
      const sym=G=>G.every(r=>r.every((px,x)=>!!px===!!r[19-x]));const full=G=>G.flat().filter(Boolean).length;
      const frog=g.pet58Grid({species:'frog'}),okAll=g.PET58_DEFAULTS.every(p=>{const G=g.pet58Grid(p);return G.length===20&&G[0].length===20&&full(G)>120;});
      return [c.species,c.body,c.name,c.acc,sym(frog),okAll,g.PET58_DEFAULTS.length>=10].join('|');},
    expect:v=>v==='cat|#f4a261|bBo/b|none|true|true|true',
    antiWhat:'and a valid spec keeps its own choices',
    anti:()=>{const c=g.pet58Clean({species:'owl',body:'#112233',acc:'crown',name:'Hoot'});return [c.species,c.body,c.acc,c.name].join('|');},antiExpect:v=>v==='owl|#112233|crown|Hoot'});
  add({id:'pet-mood-follows-activity',sub:'pets',uses:['pet58Mood','pet58Frame','replay58State'],
    what:'a pet thinks or types while a model answers, shows a tool or an error while it happens, rests when nothing does, and sleeps after a while; a finished run makes it hop',
    run:()=>[g.pet58Mood({busy:1,code:true,flashUntil:0,last:0},10),g.pet58Mood({busy:1,code:false,flashUntil:0,last:0},10),g.pet58Mood({busy:0,flash:'tool',flashUntil:20,last:0},10),
      g.pet58Mood({busy:0,flashUntil:0,last:1000},2000),g.pet58Mood({busy:0,flashUntil:0,last:0},200000),g.pet58Frame('done',160).hop,
      g.replay58State([{t:0,s:{kind:'tool'}}],100,{kind:'talk',r:{status:'running'},total:9e9})].join('|'),
    expect:v=>v==='code|think|tool|idle|sleep|-2|tool',
    antiWhat:'and an error flash outranks a model call that is still running',
    anti:()=>g.pet58Mood({busy:2,code:true,flash:'error',flashUntil:50,last:0},10),antiExpect:v=>v==='error'});
  add({id:'replay-story-and-looks',sub:'replay',uses:['replay58Chapters','replay58ThemeClean'],
    what:'a run is told in chapters (setting out, trouble, a hand-over), and a described look is reduced to safe colours, effects and fonts',
    run:()=>{const it=[{t:0,s:{agent:'A',kind:'call',what:'plan it'}},{t:1000,s:{agent:'A',kind:'call'}},{t:2000,s:{agent:'A',kind:'error',what:'tests fail'}},
        {t:3000,s:{agent:'A',kind:'call'}},{t:4000,s:{agent:'A',kind:'call'}},{t:5000,s:{agent:'A',kind:'call'}},{t:6000,s:{agent:'B',kind:'call'}}];
      const ch=g.replay58Chapters(it),th=g.replay58ThemeClean({bg:['#000000'],fx:'lasers',font:'wingdings',pal:['red'],name:'<x>'});
      return [ch.length,/Setting out — plan it/.test(ch[0].title),/Trouble — tests fail/.test(ch[1].title),/B takes over/.test(ch[2].title),th.bg.length,th.fx,th.font,th.pal.length>=3,th.name].join('|');},
    expect:v=>v==='3|true|true|true|2|none|sans|true|x',
    antiWhat:'and a good look keeps its colours',
    anti:()=>g.replay58ThemeClean({bg:['#101010','#202020'],fx:'snow',font:'pixel'}).bg.join(',')+'|'+g.replay58ThemeClean({fx:'snow'}).fx,antiExpect:v=>v==='#101010,#202020|snow'});
