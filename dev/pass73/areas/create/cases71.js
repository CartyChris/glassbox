  add({id:'saved-file-has-its-name',sub:'files',uses:['as71Name'],
    what:'a saved picture or film gets the ending of its own type',
    run:()=>[g.as71Name('a red boat, at sea','data:image/png;base64,AA=='),g.as71Name('film.png','data:video/mp4;base64,AA=='),g.as71Name('logo.svg','<svg></svg>')].join('|'),
    expect:v=>v==='a red boat, at sea.png|film.mp4|logo.svg',
    antiWhat:'and a name that already has the right ending is left alone',anti:()=>g.as71Name('boat.png','data:image/png;base64,AA=='),antiExpect:v=>v==='boat.png'});
  add({id:'editor-steps-undo',sub:'studio',uses:['ud71Diff','ud71Put','ud71Push'],
    what:'letters typed in a row are one undo step, a replaced block is another, and undoing them gives back exactly what was there',
    run:()=>{const h={done:[],undone:[],t:0},seen=['ab'];let t='ab',now=1000;for(const n of ['abc','abcd','abcde','a\nde\nde']){g.ud71Push(h,g.ud71Diff(t,n),now);t=n;now+=100;seen.push(n);}
      const steps=h.done.length;while(h.done.length)t=g.ud71Put(t,h.done.pop(),true);return steps+'|'+t;},expect:v=>v==='2|ab',
    antiWhat:'and a pause starts a new step, so undo never takes back a whole session',
    anti:()=>{const h={done:[],undone:[],t:0};g.ud71Push(h,g.ud71Diff('a','ab'),1000);g.ud71Push(h,g.ud71Diff('ab','abc'),9000);return h.done.length;},antiExpect:v=>v===2});
  add({id:'editor-indents',sub:'studio',uses:['se71Indent','se71Enter','se71Unit'],
    what:'Tab moves every selected line in by the step this file uses, Shift and Tab moves them back, and Return keeps the indent',
    run:()=>{const t='if(a){\n    b();\n}\nc();',u=g.se71Unit(t),a=g.se71Indent(t,0,t.length,u),b=g.se71Indent(a.t,a.s,a.e,u,true),e=g.se71Enter('  f({})',5,5,'  ');return [u.length,a.t.split('\n')[3],b.t===t,JSON.stringify(e&&e.t)].join('|');},
    expect:v=>v==='4|    c();|true|"  f({\\n    \\n  })"',
    antiWhat:'and a line with no indent is left to the keyboard',anti:()=>g.se71Enter('abc',3,3,'  '),antiExpect:v=>v===null});
  add({id:'preview-error-finds-its-line',sub:'studio',uses:['se71Where'],
    what:'the line of the finished page that failed is traced to the file and line you wrote',
    run:()=>{const f={'index.html':'<body>\n<script src="a.js"><\/script>\n</body>','a.js':'let x=1;\nx.go();\nlet y=2;','b.js':'x.go();\nz();'};return JSON.stringify(g.se71Where('<head>shim\nmore\n<script>\nlet x=1;\nx.go();\nlet y=2;\n<\/script>'.split('\n'),5,f));},
    expect:v=>v==='{"file":"a.js","line":2}',
    antiWhat:'and a line that could be from two places is not guessed',anti:()=>g.se71Where(['}'],1,{'a.js':'}\n','b.js':'}\n'}),antiExpect:v=>v===null});
  add({id:'fix-keeps-other-files',sub:'studio',uses:['se71Merge'],
    what:'a fix that brings back one file leaves the other files of the project in place',
    run:()=>{const r=g.se71Merge({'index.html':'a','game.js':'b','s.css':'c'},{'game.js':'fixed'},'index.html');return Object.keys(r.files).length+r.files['game.js']+r.entry;},expect:v=>v==='3fixedindex.html',
    antiWhat:'and a fix that does bring back a file replaces it',anti:()=>g.se71Merge({a:'1'},{a:'2'},'a').files.a,antiExpect:v=>v==='2'});
  add({id:'code-gets-straight-quotes',sub:'studio',uses:['se71Straight'],
    what:'the curly quotes and long dashes an iPhone types become the ones code needs',run:()=>g.se71Straight('\u201ca\u201d \u2018b\u2019 \u2014'),expect:v=>v==='"a" \'b\' --',
    antiWhat:'and letters with accents are not touched',anti:()=>g.se71Straight('caf\u00e9 \u65e5'),antiExpect:v=>v==='caf\u00e9 \u65e5'});
  add({id:'preview-width-is-real',sub:'studio',uses:['dv71Fit'],
    what:'a laptop preview on a phone is 1280 wide and drawn smaller, not squeezed to the width of the phone',
    run:()=>{const f=g.dv71Fit(1280,375,500);return f.w+'|'+(f.w*f.k<=376)+'|'+Math.round(f.h*f.k);},expect:v=>v==='1280|true|500',
    antiWhat:'and a phone preview on a wide screen is not blown up',anti:()=>g.dv71Fit(375,900,600),antiExpect:v=>v.k===1&&v.x===263});
  add({id:'palm-draws-nothing',sub:'design',uses:['pt71Take','pt71Width'],
    what:'a palm that lands near a Pencil stroke draws nothing, a Pencil takes over from a palm, and pressure changes the line',
    run:()=>[g.pt71Take(null,'touch',9000,10000),g.pt71Take({type:'touch',at:9990,len:0},'pen',0,10000),g.pt71Take({type:'pen',at:0,len:50},'touch',10000,10000),g.pt71Width(10,'pen',0.2)<g.pt71Width(10,'pen',0.9)].join(),expect:v=>v==='ignore,replace,ignore,true',
    antiWhat:'and a finger on its own draws at the size that was set',anti:()=>g.pt71Take(null,'touch',0,1e6)+g.pt71Width(10,'touch',0.4),antiExpect:v=>v==='draw10'});
  add({id:'vector-shape-moves-and-resizes',sub:'design',uses:['vx71Hit','vx71Drag','vx71Box'],
    what:'the top shape under a finger is found, a drag moves it, and a corner resizes it while the opposite corner stays',
    run:()=>{const l=[{t:'rect',x:0,y:0,w:100,h:50},{t:'line',x:0,y:0,x2:100,y2:100,sw:2},{t:'circle',x:50,y:50,r:20}];const r=g.vx71Drag(l[0],'nw',10,10),m=g.vx71Drag(l[1],'',5,0);
      return [g.vx71Hit(l,50,50,5),g.vx71Hit(l,90,84,10),r.x+r.w,r.y+r.h,r.x,m.x2].join();},expect:v=>v==='2,1,100,50,10,105',
    antiWhat:'and an empty spot selects nothing',anti:()=>g.vx71Hit([{t:'line',x:0,y:0,x2:100,y2:0,sw:2}],50,60,10),antiExpect:v=>v===-1});
  add({id:'film-is-fetched',sub:'create',uses:['gen71Read'],
    what:'a finished film is found in what Google and Replicate send back',
    run:()=>[g.gen71Read('gemini',{name:'x',done:true,response:{generateVideoResponse:{generatedSamples:[{video:{uri:'https://g/f.mp4'}}]}}}),g.gen71Read('replicate',{status:'succeeded',output:'https://r/f.mp4'}),g.gen71Read('gemini',{done:true,error:{message:'blocked'}})].map(r=>r.state+(r.urls||[r.error])[0]).join(),
    expect:v=>v==='readyhttps://g/f.mp4,readyhttps://r/f.mp4,failedblocked',
    antiWhat:'and one that is still being made is not called finished',anti:()=>g.gen71Read('gemini',{name:'x'}).state+g.gen71Read('replicate',{status:'processing'}).state,antiExpect:v=>v==='runningrunning'});
  add({id:'picture-shape-is-asked-for',sub:'create',uses:['gen71Ask'],
    what:'the picture shape you pick is part of the request',run:()=>g.gen71Ask('a boat','1536x1024'),expect:v=>/^a boat\n/.test(v)&&/landscape, 3:2/.test(v),
    antiWhat:'and a square one leaves your words as they are',anti:()=>g.gen71Ask('a boat','1024x1024'),antiExpect:v=>v==='a boat'});
  add({id:'build-of-one-file-is-what-it-is',sub:'artifacts',uses:['art71Kind','art71Name'],
    what:'a build that is one stylesheet is not filed as a web page, and it is exported as a stylesheet',
    run:()=>[g.art71Kind({'tokens.css':':root{}'}),g.art71Kind({'index.html':'<p>'}),g.art71Kind({a:'',b:''}),g.art71Name('Design tokens',{'tokens.css':''},'html'),g.art71Name('data.csv',null,'json')].join(),expect:v=>v==='code,html,app,Design tokens.css,data.csv',
    antiWhat:'and a name without an ending still gets one',anti:()=>g.art71Name('Report',null,'md'),antiExpect:v=>v==='Report.md'});
  add({id:'launcher-zip-has-the-pictures',sub:'launcher',uses:['lx71Assets'],
    what:'a project exported as a .zip has its pictures, byte for byte',run:()=>{const r=g.lx71Assets({'img/a.png':'data:image/png;base64,iVBORw==','b.png':'https://x/b.png'});return [...(r.files['img/a.png']||[])].join()+'|'+r.linked;},expect:v=>v==='137,80,78,71|1',
    antiWhat:'and nothing is made up when there are none',anti:()=>Object.keys(g.lx71Assets({}).files).length,antiExpect:v=>v===0});
  add({id:'windows-file-undo-redo',sub:'studio',uses:['se71Lf','ud71Diff','ud71Put'],
    what:'undo and redo in a file with Windows line ends give back every letter',
    run:()=>{const a=g.se71Lf('a\r\nb\r\ncdefgh'),b='a\nbX\ncdefgh',op=g.ud71Diff(a,b),back=g.ud71Put(b,op,true).replace(/\r\n/g,'\n');return back+'|'+g.ud71Put(back,op,false);},expect:v=>v==='a\nb\ncdefgh|a\nbX\ncdefgh',
    antiWhat:'and a file without them stays as it is',anti:()=>g.se71Lf('a\nb'),antiExpect:v=>v==='a\nb'});
  add({id:'words-are-not-a-fix',sub:'studio',uses:['se71Usable','se71Merge'],
    what:'an answer in words alone does not replace the page, and a page without a name goes to the page you have',
    run:()=>g.se71Usable({'index.html':'I cannot do that.\n'})+'|'+JSON.stringify(g.se71Merge({'game.html':'<p>bad'},{'index.html':'<p>good'},'game.html')),expect:v=>v==='false|{"files":{"game.html":"<p>good"},"entry":"game.html"}',
    antiWhat:'and a page or a script is used',anti:()=>g.se71Usable({'index.html':'<h1>x</h1>'})&&g.se71Usable({'a.js':'go()'}),antiExpect:v=>v===true});
  add({id:'film-order-never-confirmed',sub:'create',uses:['gen71Lost'],
    what:'a film order that was being sent when the page closed is not shown as being sent for ever',
    run:()=>g.gen71Lost({state:'submitting',started:Date.now()-3600e3}),expect:v=>v===true,
    antiWhat:'and one the provider confirmed is still waited for',anti:()=>g.gen71Lost({state:'running',op:'x',started:Date.now()-3600e3})||g.gen71Lost({state:'submitting',started:Date.now()}),antiExpect:v=>v===false});
