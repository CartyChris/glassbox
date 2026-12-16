  add({id:'webos-marquee-selects',sub:'webos',uses:['wos62Box','wos62Hits'],
    what:'a box drawn on the WebOS desktop, in any direction, selects exactly the icons it touches and stays inside the desktop',
    run:()=>{const R=[{id:'a',x:10,y:10,w:80,h:80},{id:'b',x:10,y:120,w:80,h:80},{id:'c',x:200,y:10,w:80,h:80}];
      const up=g.wos62Box(150,130,-40,60,300,400),all=g.wos62Box(0,0,900,900,300,400);
      return [JSON.stringify(up),g.wos62Hits(up,R).join(''),all.w+'x'+all.h,g.wos62Hits(all,R).join('')].join('|');},
    expect:v=>v==='{"x":0,"y":60,"w":150,"h":70}|ab|300x400|abc',
    antiWhat:'and a box on empty desktop selects nothing',
    anti:()=>g.wos62Hits(g.wos62Box(100,100,190,300,300,400),[{id:'a',x:10,y:10,w:80,h:80},{id:'c',x:200,y:10,w:80,h:80}]).length,antiExpect:v=>v===0});
  add({id:'webos-group-move-stays-on',sub:'webos',uses:['wos62Shift','wos62Line','wos62PetAt'],
    what:'a dragged selection moves as one and no icon of it leaves the desktop; lining up wraps at the edge; the pet starts clear of the icons',
    run:()=>{const s=g.wos62Shift([{x:20,y:30},{x:200,y:90}],-500,500,230,300),l=g.wos62Line(3,18,16,100,114,240),p=g.wos62PetAt({x:70,y:420},420,600,true),q=g.wos62PetAt({x:5,y:9},420,600,true);
      return [s.dx,s.dy,l.map(a=>a.x+','+a.y).join(' '),p.x,p.y,q.x,q.y].join('|');},
    expect:v=>v==='-20|210|18,16 118,16 18,130|334|424|5|9',
    antiWhat:'and a small move is applied as it is',
    anti:()=>{const s=g.wos62Shift([{x:20,y:30}],12,-7,230,300);return s.dx+','+s.dy;},antiExpect:v=>v==='12,-7'});
  add({id:'webos-menus-fit-the-target',sub:'webos',uses:['wos62Items'],
    what:'each right-click menu offers what fits: an installed app can be renamed and removed, a selection opened together, a window snapped',
    run:()=>{const k=(a,c)=>g.wos62Items(a,c).map(i=>i[0]).join(',');return [k('icon',{installed:true,pinned:true}),k('sel',{n:3,inst:2}),k('win',{others:2}),k('dock',{win:true}),k('desk',{}).includes('all')].join('|');},
    expect:v=>v==='open,pin,rename,export,remove|openall,line,removeall,clear|min,max,left,right,close,others|open,pin,close|true',
    antiWhat:'and a built-in app is never offered for removal',
    anti:()=>g.wos62Items('icon',{installed:false}).some(i=>/remove|rename/.test(i[0]))||g.wos62Items('sel',{n:2,inst:0}).some(i=>i[0]==='removeall'),antiExpect:v=>v===false});
