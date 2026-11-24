  add({id:'home-screen-fit-never-measured',sub:'ui',uses:['fit44','home39Apply'],
    what:'the Home Screen fit is a setting, not a measurement: auto and off are CSS, a number is a bounded manual value',
    run:()=>['auto','off','40','999','x','',null,0].map(v=>g.fit44(v)).join(','),
    expect:v=>v==='auto,off,40,160,auto,auto,auto,0',
    antiWhat:'and nothing that sizes the page reads the size of the page (that loop relaid the app out 28 times a second)',
    anti:()=>/innerHeight|visualViewport|screen\s*\.|screenH39|clientHeight/.test(String(g.home39Apply)),antiExpect:v=>v===false});
  add({id:'long-prose-folds-before-paint',sub:'ui',uses:['foldGuess44','scanRoots44','clamp36'],
    what:'a long description is folded without waiting or measuring on a phone; on a wide screen a visible one is measured and a hidden one is guessed',
    run:()=>[g.foldGuess44(300,393,true),g.foldGuess44(300,393,false),g.foldGuess44(300,1400,true),g.foldGuess44(300,1400,false),g.foldGuess44(600,1400,false)].join(','),
    expect:v=>v==='true,true,,false,true',
    antiWhat:'only the containers that changed are scanned (once each), and a flood falls back to the page',
    anti:()=>{const a=document.createElement('div'),b=document.createElement('div'),c=document.createElement('div');a.appendChild(b);document.body.append(a,c);
      try{const r=g.scanRoots44([b,a,c,b]);const many=g.scanRoots44(Array.from({length:40},()=>document.createElement('i')).map(x=>(c.appendChild(x),x)));
        return (r.length===2&&r.includes(a)&&r.includes(c))+','+(many===null);}finally{a.remove();c.remove();}},antiExpect:v=>v==='true,true'});
  add({id:'long-prose-stays-open',sub:'ui',uses:['clamp36','clampKey44','CLAMP44'],
    what:'a description the person opened stays open when its panel is drawn again',
    run:()=>{const long='Opened once and it stays open however often the panel is drawn, '.repeat(6);
      const draw=t=>{const box=document.createElement('div');box.style.cssText='position:fixed;left:-2000px;top:0;width:300px';
        box.innerHTML='<div class="card"><p>'+t+'</p></div>';document.body.appendChild(box);g.clamp36(box);return box;};
      const one=draw(long);one.querySelector('.more36').click();const a=one.querySelector('p').classList.contains('open');one.remove();
      const two=draw(long),b=two.querySelector('p').classList.contains('open'),l=two.querySelector('.more36').textContent;
      two.querySelector('.more36').click();two.remove();
      const three=draw(long),c=three.querySelector('p').classList.contains('open');three.remove();
      return [a,b,l,c].join(',');},
    expect:v=>v==='true,true,Less,false',
    antiWhat:'and another description is not opened by it, while the same one with a new count is',
    anti:()=>{const mk=t=>{const el=document.createElement('p');el.textContent=t;return g.clampKey44(el);};
      return [mk('one description')===mk('another description'),mk('seen 3 times')===mk('seen 14 times')].join(',');},antiExpect:v=>v==='false,true'});
  add({id:'look-applied-twice-writes-nothing',sub:'rendering',uses:['css44','cssDel44','text44','applyUI'],
    what:'applying the look again when nothing changed writes nothing to the page root',
    run:()=>{const de=document.documentElement;g.applyUI();
      const mo=new MutationObserver(()=>{});mo.observe(de,{attributes:true});mo.observe(document.body,{attributes:true});const uc=document.getElementById('user-css');if(uc)mo.observe(uc,{childList:true,characterData:true,subtree:true});
      g.applyUI();g.applyUI();const n=mo.takeRecords().length;mo.disconnect();return n;},
    expect:v=>v===0,
    antiWhat:'and a real change is still written, once',
    anti:()=>{const el=document.createElement('div');document.body.appendChild(el);const mo=new MutationObserver(()=>{});mo.observe(el,{attributes:true,childList:true});
      try{g.css44(el,'--x44','1px');g.css44(el,'--x44','1px');g.css44(el,'--x44','2px');g.cssDel44(el,'--x44');g.cssDel44(el,'--x44');g.text44(el,'a');g.text44(el,'a');return mo.takeRecords().length;}finally{mo.disconnect();el.remove();}},antiExpect:v=>v===4});
  add({id:'activity-line-never-moves-the-page',sub:'ui',uses:['agentSlot44'],
    what:'activity that starts and stops floats over the page: the line takes no height unless the page opened with it',
    run:()=>{const el=document.createElement('div');el.className='agentbar on';el.innerHTML='<div class="ab-state busy"><span class="ab-dot"></span><span class="ab-label">Working</span></div>';
      document.body.appendChild(el);try{const r=el.getBoundingClientRect().height,s=el.firstChild.getBoundingClientRect().height;return r+','+(s>18);}finally{el.remove();}},
    expect:v=>v==='0,true',
    antiWhat:'and a suggestion line is a real line with a height that does not depend on what it says',
    anti:()=>{const h=t=>{const el=document.createElement('div');el.className='agentbar slot';el.innerHTML=t;document.body.appendChild(el);const r=el.getBoundingClientRect().height;el.remove();return r;};
      const a=h(''),b=h('<div class="ab-state busy"><span class="ab-dot"></span><span class="ab-label">Working</span></div>');return (a>=34)+','+(Math.abs(a-b)<1);},antiExpect:v=>v==='true,true'});
  add({id:'two-windows-do-not-answer-each-other',sub:'storage',uses:['storageMatters44'],
    what:'a write from another window redraws this one only when it is ours and changed',
    run:()=>[g.storageMatters44({key:'gb.projects',oldValue:'1',newValue:'2'}),g.storageMatters44({key:'gb.recent42',oldValue:'1',newValue:'2'}),
      g.storageMatters44({key:'gb.hub39',oldValue:'1',newValue:'2'})||g.storageMatters44({key:'gb.webos',oldValue:'1',newValue:'2'}),g.storageMatters44({key:'gb.projects',oldValue:'1',newValue:'1'}),
      g.storageMatters44({key:'someoneelse',oldValue:'1',newValue:'2'}),g.storageMatters44({key:null})].join(','),
    expect:v=>v==='true,false,false,false,false,false',
    antiWhat:'a key that merely starts like a bookkeeping key still counts',
    anti:()=>g.storageMatters44({key:'gb.recent42x',oldValue:'1',newValue:'2'}),antiExpect:v=>v===true});
  add({id:'hidden-editor-draws-nothing',sub:'rendering',uses:['ed3Doc','frameVisible44'],
    what:'the 3D editor can be told it is off screen, and then it neither draws nor asks for the next frame',
    run:()=>{const d=g.ed3Doc();const l=d.slice(d.indexOf('function loop(){'),d.indexOf('post(\'ready\',1)'));
      return [/if\(!RUN44\)\{looping=false;return;\}/.test(l),l.indexOf('RUN44')<l.indexOf('requestAnimationFrame'),/cmd==='run'/.test(d),/setInterval\(\(\)=>\{if\(RUN44\)resize\(\);\},400\)/.test(d)].join(',');},
    expect:v=>v==='true,true,true,true',
    antiWhat:'and being visible is reported once per frame element, not once per page visit',
    anti:()=>{const f=document.createElement('div');let n=0;g.frameVisible44(f,()=>n++);const first=f._vis44;g.frameVisible44(f,()=>n++);return first===1&&n<=1;},antiExpect:v=>v===true});
  add({id:'phone-does-not-poll-itself',sub:'rendering',uses:['watchNow44'],
    what:'a phone looks for a local model server only while its help is on screen; a computer keeps looking; neither does in the background',
    run:()=>{const seen={getClientRects:()=>[1]},off={getClientRects:()=>[]};
      return [g.watchNow44(true,false,seen),g.watchNow44(true,false,off),g.watchNow44(true,false,null),g.watchNow44(false,false,off),g.watchNow44(false,true,seen)].join(',');},
    expect:v=>v==='true,false,false,true,false',
    antiWhat:'and a background phone never polls',
    anti:()=>g.watchNow44(true,true,{getClientRects:()=>[1]}),antiExpect:v=>v===false});
  add({id:'bar-never-off-screen',sub:'ui',uses:['fitVerdict44'],
    what:'when iOS gives the app the whole screen it is used; a build that never does falls back, after waiting, to what is visible',
    run:()=>[g.fitVerdict44(912,912,1),g.fitVerdict44(844,912,1),g.fitVerdict44(844,912,2),g.fitVerdict44(844,912,3),g.fitVerdict44(911,912,1)].join(','),
    expect:v=>v==='full,wait,wait,short,full',
    antiWhat:'and a viewport that arrives late, on the last look, still counts as full',
    anti:()=>g.fitVerdict44(912,912,3),antiExpect:v=>v==='full'});
  add({id:'keyboard-or-not',sub:'ui',uses:['kbTakes44','editable43'],
    what:'a keyboard is a big bite out of the tallest area seen; a toolbar, a short viewport or a pinch is not',
    run:()=>[g.kbTakes44(912,508,1),g.kbTakes44(912,844,1),g.kbTakes44(912,400,1.6),g.kbTakes44(912,912,1)].join(','),
    expect:v=>v==='true,false,false,false',
    antiWhat:'and a menu or a date picker is not typing: the bar stays',
    anti:()=>{const mk=(h)=>{const d=document.createElement('div');d.innerHTML=h;return d.firstChild;};
      return [g.editable43(mk('<select></select>')),g.editable43(mk('<input type="date">')),g.editable43(mk('<input type="search">')),g.editable43(mk('<textarea></textarea>'))].join(',');},antiExpect:v=>v==='false,false,true,true'});
  add({id:'section-stays-open',sub:'ui',uses:['detRestore44','detKey44','DET44'],
    what:'a section the person opened is open again when its panel is drawn again, even if a count in its title changed',
    run:()=>{const mk=n=>{const b=document.createElement('div');b.className='view';b.id='view-p44';b.innerHTML='<details><summary>Probe list ('+n+')</summary>x</details>';document.body.appendChild(b);return b;};
      const a=mk(3);g.DET44.set(g.detKey44(a.firstChild),true);a.remove();
      const b=mk(7);const was=b.firstChild.open;g.detRestore44(b);const now=b.firstChild.open;g.DET44.delete(g.detKey44(b.firstChild));b.remove();return was+','+now;},
    expect:v=>v==='false,true',
    antiWhat:'and a title used more than once on a page opens nothing: it does not say which one',
    anti:()=>{const b=document.createElement('div');b.className='view';b.id='view-p44';b.innerHTML='<details><summary>Same</summary>x</details><details><summary>Same</summary>y</details>';document.body.appendChild(b);
      g.DET44.set(g.detKey44(b.firstChild),true);g.detRestore44(b);const n=b.querySelectorAll('details[open]').length;g.DET44.delete(g.detKey44(b.firstChild));b.remove();return n;},antiExpect:v=>v===0});
  add({id:'stored-length-without-parsing',sub:'rendering',uses:['storeLen44'],
    what:'the number of stored entries is right, and right again after the list changes',
    run:()=>{const k='gb.probe44';try{localStorage.setItem(k,'[1,2,3]');const a=g.storeLen44('probe44');localStorage.setItem(k,'[1,2,3,4]');const b=g.storeLen44('probe44');localStorage.setItem(k,'[9,9,9,9]');return a+','+b+','+g.storeLen44('probe44');}finally{localStorage.removeItem(k);}},
    expect:v=>v==='3,4,4',
    antiWhat:'and something that is not a list, or not there, counts as nothing',
    anti:()=>{const k='gb.probe44';try{localStorage.setItem(k,'{"a":1}');const a=g.storeLen44('probe44');localStorage.removeItem(k);return a+','+g.storeLen44('probe44');}finally{localStorage.removeItem(k);}},antiExpect:v=>v==='0,0'});
  add({id:'desktop-windows-leave-with-the-desktop',sub:'rendering',uses:['wosPark44'],
    what:'leaving the web desktop takes its window pages out of the document',
    run:()=>{const r=document.getElementById('wos-root');if(!r)return 'no desktop';const f=document.createElement('iframe');f.srcdoc='x';r.appendChild(f);g.wosPark44();const gone=!f.isConnected;if(!gone)f.remove();return gone;},
    expect:v=>v===true,
    antiWhat:'and nothing else in the app loses its frames',
    anti:()=>{const n=document.querySelectorAll('#st-frame,#ed3-frame').length;g.wosPark44();return n>0&&document.querySelectorAll('#st-frame,#ed3-frame').length===n;},antiExpect:v=>v===true});
