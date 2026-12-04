  add({id:'webos-dock-keeps-pins-then-running',sub:'webos',uses:['wos56DockList','wos56Hue'],
    what:'the WebOS dock shows pinned apps that exist, then running apps that are not pinned, and each app keeps one tile colour',
    run:()=>[g.wos56DockList(['a','zz','b'],['a','b','c','d'],['c','a']).join(','),g.wos56Hue('files')===g.wos56Hue('files'),g.wos56Hue('x')>=0&&g.wos56Hue('x')<360].join('|'),
    expect:v=>v==='a,b,c|true|true',
    antiWhat:'and with nothing pinned it shows only what is running',
    anti:()=>g.wos56DockList([],['a','b'],['b']).join(','),antiExpect:v=>v==='b'});
  add({id:'games-ask-for-raw-mouse',sub:'webos',uses:['play56Doc'],
    what:'a game document asks for raw mouse movement when it locks the pointer, once, right after <head>',
    run:()=>{const d=g.play56Doc('<html><head><title>x</title></head><body></body></html>');
      return [/<head><script data-gb-play56>/.test(d),g.play56Doc(d)===d,g.play56Doc(''),/unadjustedMovement/.test(d)].join('|');},
    expect:v=>v==='true|true||true',
    antiWhat:'and a document with no <head> gets it before its content',
    anti:()=>g.play56Doc('<canvas></canvas>').indexOf('<canvas>')>0,antiExpect:v=>v===true});
  add({id:'webos-store-starters-are-whole-apps',sub:'webos',uses:['WOS56_STARTERS','wos56SaverFor'],
    what:'every App Store starter is a complete document with its own script and a unique id, and each theme has a screensaver',
    run:()=>{const S=g.WOS56_STARTERS||[];return [S.length>=7,S.every(x=>/^<!doctype html>/i.test(x.html)&&/<script>/.test(x.html)&&/<\/script>/.test(x.html)),
      new Set(S.map(x=>x.id)).size===S.length,g.wos56SaverFor('liquiddark'),g.wos56SaverFor('win95'),g.wos56SaverFor('matrix')].join('|');},
    expect:v=>v==='true|true|true|bubbles|stars|rain',
    antiWhat:'and a theme it does not know drifts like Aurora',
    anti:()=>g.wos56SaverFor('nonsense'),antiExpect:v=>v==='aurora'});
