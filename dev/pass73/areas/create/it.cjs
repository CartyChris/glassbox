const {boot,newIdb,dumpLs,sleep}=require('../../pw/boot.cjs');const f=process.argv[2];let bad=0,all=process.argv[3]==='all';
const ok=(n,c,x)=>{if(!c)bad++;if(!c||all)console.log(c?'ok  ':'FAIL',n,c?'':String(JSON.stringify(x===undefined?null:x)).slice(0,300));};
/* a canvas with real pixels: fills, discs, lines made of discs, drawImage, opacity, PNG that can be loaded again */
const PX=new Map();let pid=0;
function paper(w){
  const P=w.HTMLCanvasElement.prototype,st=c=>{const k=c.width+'x'+c.height;if(!c._px||c._k!==k){c._px=new Float32Array(c.width*c.height*4);c._k=k;}return c._px;};
  const rgb=s=>{const m=/^#(..)(..)(..)/.exec(s);return m?[1,2,3].map(i=>parseInt(m[i],16)):[0,0,0];};
  const ctx=c=>{const g={canvas:c,globalAlpha:1,fillStyle:'#000000',strokeStyle:'#000000',lineWidth:1};let p=[],cur=null,arc=null;
    const put=(i,col,a)=>{const d=st(c),b=d[i+3],o=a+b*(1-a);if(!o)return;for(let k=0;k<3;k++)d[i+k]=(col[k]*a+d[i+k]*b*(1-a))/o;d[i+3]=o;};
    const mask=(pts,r,col,a)=>{const hit=new Set();pts.forEach(([x,y])=>{for(let j=Math.max(0,Math.floor(y-r));j<=Math.min(c.height-1,y+r);j++)for(let i=Math.max(0,Math.floor(x-r));i<=Math.min(c.width-1,x+r);i++)if((i-x)**2+(j-y)**2<=r*r)hit.add((j*c.width+i)*4);});hit.forEach(i=>put(i,col,a));};
    const seg=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]))+1;for(let i=0;i<=n;i++)p.push([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);};
    Object.assign(g,{beginPath(){p=[];arc=null;},moveTo(x,y){cur=[x,y];},lineTo(x,y){seg(cur,[x,y]);cur=[x,y];},quadraticCurveTo(a,b,x,y){const s=cur;let q=s;for(let i=1;i<=8;i++){const t=i/8,z=[0,1].map(k=>(1-t)**2*s[k]+2*t*(1-t)*[a,b][k]+t*t*[x,y][k]);seg(q,z);q=z;}cur=[x,y];},
      arc(x,y,r){arc=[x,y,r];},rect(x,y,w,h){cur=[x,y];[[x+w,y],[x+w,y+h],[x,y+h],[x,y]].forEach(q=>this.lineTo(...q));},ellipse(){},fill(){if(arc)mask([[arc[0],arc[1]]],arc[2],rgb(g.fillStyle),g.globalAlpha);},stroke(){mask(p,g.lineWidth/2,rgb(g.strokeStyle),g.globalAlpha);},
      fillRect(x,y,w,h){const col=rgb(g.fillStyle);for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(((y+j)*c.width+x+i)*4,col,g.globalAlpha);},clearRect(){st(c).fill(0);},fillText(){},
      drawImage(k,x,y,W,H){const s=k._px||st(k),kw=k.width,kh=k.height;W=W||kw;H=H||kh;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const X=Math.round(x+i),Y=Math.round(y+j);if(X<0||Y<0||X>=c.width||Y>=c.height)continue;const q=(Math.floor(j*kh/H)*kw+Math.floor(i*kw/W))*4;if(s[q+3])put((Y*c.width+X)*4,[s[q],s[q+1],s[q+2]],s[q+3]*g.globalAlpha);}},
      getImageData(x,y,w,h){const d=st(c),o=new w.constructor===0?0:{data:new Uint8ClampedArray(w*h*4),width:w,height:h};for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=((y+j)*c.width+x+i)*4,b=(j*w+i)*4;for(let k=0;k<3;k++)o.data[b+k]=d[a+k];o.data[b+3]=d[a+3]*255;}return o;},
      putImageData(o,x,y){const d=st(c);for(let i=0;i<o.data.length;i++)d[i]=i%4===3?o.data[i]/255:o.data[i];}});return g;};
  P.getContext=function(){return this._g||(this._g=ctx(this));};P.toDataURL=function(){const id='P'+(++pid);PX.set(id,{w:this.width,h:this.height,d:st(this).slice()});return 'data:image/png;base64,'+Buffer.from(id).toString('base64');};P.toBlob=undefined;
  w.Image=class{set src(v){const e=PX.get(Buffer.from(String(v).split(',')[1]||'','base64').toString());setTimeout(()=>{if(!e)return this.onerror&&this.onerror();this.width=e.w;this.height=e.h;this._px=e.d;this.onload&&this.onload();},0);}};
  w.URL.createObjectURL=b=>{w.BL=b;return 'blob:x/'+(++pid);};w.URL.revokeObjectURL=()=>{};
  w.HTMLAnchorElement.prototype.click=function(){if(this.download)(w.DL=w.DL||[]).push({name:this.download,href:this.href,blob:w.BL});};
}
const until=async(fn,ms)=>{const t0=Date.now();for(;;){let v=null;try{v=await fn();}catch(_){}if(v||Date.now()-t0>(ms||4000))return v;await sleep(40);}};
const text=async(w,b)=>new Promise(r=>{const x=new w.FileReader();x.onload=()=>r(x.result);x.readAsText(b);});
(async()=>{
  const idb=newIdb();let w=await boot(f,{idb});paper(w);const E=c=>w.eval(c),T=async(n,fn)=>{try{await fn();}catch(e){ok(n+' (threw)',false,String(e&&e.stack||e).slice(0,300));}};
  const q=s=>w.document.querySelector(s),ptr=(el,type,x,y,o)=>{const e=new w.MouseEvent(type,{bubbles:true,cancelable:true,clientX:x,clientY:y});Object.defineProperties(e,Object.fromEntries(Object.entries(Object.assign({pointerId:1,pointerType:'mouse',pressure:0.5},o)).map(([k,v])=>[k,{value:v}])));el.dispatchEvent(e);};
  /* ── Studio ── */
  await T('studio',async()=>{
    E(`go('studio');WS.files={'index.html':'<p>one</p>\\n<script src="a.js"><\\/script>','a.js':'let x=1;\\nx.go();\\nlet y=2;','empty.js':''};WS.entry='index.html';WS.active='a.js';wsSave();renderStudio();`);
    const ta=q('#st-editor'),type=(v,t)=>{ta.value=v;ta.dispatchEvent(Object.assign(new w.Event('input',{bubbles:true}),{inputType:t||'insertText'}));},key=(k,o)=>{const e=new w.KeyboardEvent('keydown',Object.assign({key:k,bubbles:true,cancelable:true},o));ta.dispatchEvent(e);return e.defaultPrevented;};
    type('let x=1;\nx.go();\nlet y=2;!');E(`WS.active='index.html';renderStudio();WS.active='a.js';renderStudio();`);key('z',{ctrlKey:true});
    ok('undo survives opening another file',ta.value==='let x=1;\nx.go();\nlet y=2;'&&E(`WS.files['a.js']`)===ta.value,ta.value);
    key('z',{ctrlKey:true,shiftKey:true});ok('redo',/!$/.test(ta.value),ta.value);key('z',{metaKey:true});
    ta.setSelectionRange(3,3);E('renderStudio()');ok('a redraw leaves the caret alone',ta.selectionStart===3,ta.selectionStart);
    ta.setSelectionRange(0,12);ok('Tab stays in the editor',key('Tab'));ok('Tab moves the lines in',/^  let x=1;\n  x\.go/.test(ta.value),ta.value);key('Tab',{shiftKey:true});ok('Shift Tab moves them back',/^let x=1;\nx\.go/.test(ta.value),ta.value);
    E(`se71Find(false)`);key('f',{metaKey:true,shiftKey:true});ok('the app\'s own Shift shortcut does not open Find as well',q('#st-find71').hidden);key('Escape');ok('Esc then Tab leaves the editor',!key('Tab'));
    const v=ta.value;ta.setSelectionRange(v.length+1,v.length+1);type(v+'\u201c');ok('a curly quote becomes straight in code',E(`WS.files['a.js']`).endsWith('"'),E(`WS.files['a.js']`));type(v);
    /* an error */
    E('runPreview()');const line=E(`composePreview(true).split('\\n').indexOf('x.go();')+1`),fr=q('#st-frame');
    w.dispatchEvent(new w.MessageEvent('message',{data:{__gbPreview:1,type:'error',msg:'TypeError: x.go is not a function  (line '+line+':3)',at:{l:line,c:3,s:'about:srcdoc'}},source:fr.contentWindow}));
    const go=q('#st-console [data-go71]');ok('an error names the file and line you wrote',go&&/a\.js, line 2/.test(q('#st-console').textContent),q('#st-console').textContent);
    E(`WS.active='index.html';renderStudio()`);if(go)q('#st-console [data-go71]').click();ok('and opens it there',E('WS.active')==='a.js'&&ta.value.slice(ta.selectionStart,ta.selectionEnd)==='x.go();',[E('WS.active'),ta.selectionStart]);
    /* find */
    if(q('#sf71-q')){q('#st-findbtn71').click();q('#sf71-q').value='let';q('#sf71-q').dispatchEvent(new w.Event('input'));ok('find counts',/2 matches|of 2/.test(q('#sf71-n').textContent),q('#sf71-n').textContent);
      q('#sf71-r').value='var$&';q('#sf71-all').click();ok('replace all writes what was typed',(ta.value.match(/var\$&/g)||[]).length===2,ta.value);q('#st-undo71').click();ok('and is one undo',/^let x/.test(ta.value)&&/let y/.test(ta.value),ta.value);
      q('#sf71-line').value='3';q('#sf71-go').click();ok('go to a line',ta.value.slice(ta.selectionStart,ta.selectionEnd)==='let y=2;',ta.selectionStart);}
    /* names */
    w.prompt=()=>'a.js';q('#st-newfile').click();ok('a new file with a taken name does not empty it',E(`WS.files['a.js']`).length>5,E(`WS.files['a.js']`));
    w.prompt=()=>'empty.js';E(`renameFile('a.js')`);ok('renaming onto an empty file loses nothing',E(`Object.values(WS.files).join()`).includes('x.go'),E('WS.files'));
    w.prompt=()=>'$1.js';E(`if(!WS.files['a.js'])WS.files['a.js']='let';renameFile('a.js')`);ok('a name with $ in it',E(`WS.files['index.html']`).includes('src="$1.js"'),E(`WS.files['index.html']`));
    /* a fix that returns one file */
    E(`WS.files={'index.html':'<p>x</p>','game.js':'bad','s.css':'p{}'};WS.entry=WS.active='index.html';wsSave();renderStudio();previewErrors=['boom'];window._sc=streamChat;streamChat=async()=>({content:'===FILE: game.js===\\ngood()',finishReason:'stop'});`);await E('fixErrorsWithAI()');
    ok('a fix for one file keeps the others',E(`Object.keys(WS.files).sort().join()`)==='game.js,index.html,s.css'&&E(`WS.files['game.js']`).includes('good'),E('WS.files'));
    E(`previewErrors=['boom'];streamChat=async()=>({content:'===FILE: game.js===\\nhal',finishReason:'length'});`);await E('fixErrorsWithAI()');ok('an answer that was cut off changes nothing',E(`WS.files['game.js']`).includes('good'),E(`WS.files['game.js']`));E('streamChat=window._sc');
    E(`WS.files={'game.html':'<p>bad</p>'};WS.entry=WS.active='game.html';wsSave();renderStudio();previewErrors=['boom'];streamChat=async()=>({content:'\`\`\`html\\n<p>good</p>\\n\`\`\`',finishReason:'stop'});`);await E('fixErrorsWithAI()');ok('a fix without a file name goes into the page you have',E(`WS.files['game.html']`).includes('good')&&E(`Object.keys(WS.files).length`)===1,E('WS.files'));
    E(`WS.files={'index.html':'<p>mine</p>'};WS.entry=WS.active='index.html';wsSave();renderStudio();previewErrors=['boom'];streamChat=async()=>({content:'I am sorry, I cannot help with that.',finishReason:'stop'});`);await E('fixErrorsWithAI()');ok('an answer in words does not replace the page',E(`WS.files['index.html']`)==='<p>mine</p>',E('WS.files'));E('streamChat=window._sc');
    /* a file with Windows line ends */
    E(`WS.files={'index.html':'a\\r\\nb\\r\\ncdefgh','z.js':'1\\r\\n2\\r\\nfindme'};WS.entry=WS.active='index.html';wsSave();renderStudio();`);type('a\nbX\ncdefgh');key('z',{ctrlKey:true});const w1=ta.value;key('z',{ctrlKey:true,shiftKey:true});
    ok('redo in a Windows file loses nothing',w1==='a\nb\ncdefgh'&&ta.value==='a\nbX\ncdefgh'&&E(`WS.files['index.html']`)===ta.value,[w1,ta.value]);
    q('#st-findbtn71').click();q('#sf71-q').value='findme';q('#sf71-q').dispatchEvent(new w.Event('input'));const fz=q('#sf71-else [data-sf71="z.js"]');if(fz)fz.click();ok('a find in another Windows file lands on the word',ta.value.slice(ta.selectionStart,ta.selectionEnd)==='findme',ta.value.slice(ta.selectionStart,ta.selectionEnd));
    /* Tidy as the first thing you do */
    E(`WS.files={'index.html':'x  \\ny'};WS.entry=WS.active='index.html';wsSave();renderStudio();`);q('#st-format').click();const td=ta.value;q('#st-undo71').click();ok('Tidy can be undone',td==='x\ny'&&ta.value==='x  \ny',[td,ta.value]);
    E(`WS.files={'index.html':'<p>x</p>','game.js':'good()'};WS.entry=WS.active='index.html';wsSave();renderStudio();`);
    /* a saved copy is a copy */
    E(`creationSave({title:'mine',type:'other',files:WS.files,entry:'index.html'});WS.files['game.js']='edited later';saveCreations();`);ok('editing in Studio does not change what was saved',E(`CREATIONS[0].files['game.js']`).includes('good'),E(`CREATIONS[0].files['game.js']`));
  });
  await T('full screen',async()=>{
    const b=q('#view-studio .st-stage71');E(`STX.device='auto';renderStudioX()`);q('#stx-fs').click();ok('full screen works where the browser has none, and a button closes it',b&&b.classList.contains('full71')&&!!q('.full71x'));if(q('.full71x'))q('.full71x').click();ok('closed',!q('.full71')&&!q('.full71x')&&!w.document.documentElement.classList.contains('has-full71'));
    const bar=()=>!w.document.documentElement.classList.contains('has-full71');q('#stx-fs').click();E(`go('home')`);ok('leaving a full screen brings the tab bar back',bar()&&!q('.full71'));
    E(`DSV.shapes=[];DSV.sel=-1;DESIGN.panel='vector';go('design');renderDesign()`);q('#dsv-big71').click();q('[data-dsvadd="rect"]').click();ok('adding a shape in full screen stays in full screen',!!q('#ds-panel .full71')&&!!q('#ds-panel .full71x')&&E('DSV.shapes.length')===1,[bar(),!!q('.full71')]);
    E(`DESIGN.panel='palette';renderDesign()`);ok('a panel that is rebuilt does not hide the tab bar for good',bar());
  });
  /* ── saving ── */
  await T('exports',async()=>{
    w.DL=[];E(`DSV.shapes=[{t:'rect',x:1,y:2,w:30,h:40,fill:'#ff0000',stroke:'#000000',sw:1}];DSV.sel=-1;DESIGN.panel='vector';go('design');`);q('#dsv-dl').click();
    ok('the drawing is saved as drawing.svg',w.DL[0]&&w.DL[0].name==='drawing.svg'&&/<rect/.test(await text(w,w.DL[0].blob)),w.DL[0]&&w.DL[0].name.slice(0,60));
    w.DL=[];E(`LXCUR={id:'l',name:'App',files:{'index.html':'<img src="a.png">'},assets:{'a.png':'data:image/png;base64,iVBORw=='},mode:'web',detected:{id:'web',why:'x'},entry:'index.html',notes:[],bytes:1};lxExportZip()`);await until(()=>w.DL[0]);
    const z=w.DL[0]&&await new Promise(r=>{const x=new w.FileReader();x.onload=()=>r(Buffer.from(x.result));x.readAsArrayBuffer(w.DL[0].blob);});ok('the .zip has the picture',!!z&&z.includes('a.png\x89PNG','latin1')||!!z&&z.includes(Buffer.from([137,80,78,71])),z&&z.length);
    const set=w.eval('IDB').set;w.eval('IDB').set=async()=>false;E('LAUNCH.items=[]');await E('lxKeep()');ok('a project that could not be stored is not called kept',E('LAUNCH.items.length')===0);
    const n=E('ASSET_INDEX.length');await E(`assetAdd({kind:'svg',name:'x',svg:'<svg/>'}).catch(()=>0)`);ok('nor is an asset',E('ASSET_INDEX.length')===n);w.eval('IDB').set=set;
  });
  /* ── Vector ── */
  await T('vector',async()=>{
    E(`DSV.w=900;DSV.shapes=[{t:'rect',x:100,y:100,w:100,h:100,fill:'#ff0000',stroke:'#000000',sw:1}];DSV.sel=-1;DESIGN.panel='vector';renderDesign()`);const st=q('#dsv-stage'),at=()=>q('#dsv-stage svg')||st;
    const sw=q('#dsv-sw');at().firstElementChild.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));if(E('DSV.sel')<0){ptr(st,'pointerdown',150,150);ptr(st,'pointerup',150,150);}
    ok('a tap selects',E('DSV.sel')===0);const s1=q('#dsv-sw');s1.value='7';s1.dispatchEvent(new w.Event('input',{bubbles:true}));ok('the slider survives being moved',q('#dsv-sw')===s1&&E('DSV.shapes[0].sw')===7,E('DSV.shapes[0].sw'));
    ptr(at(),'pointerdown',150,150,{pointerType:'touch'});ptr(st,'pointermove',190,170,{pointerType:'touch'});ptr(st,'pointerup',190,170,{pointerType:'touch'});ok('a finger moves a shape',E('DSV.shapes[0].x')===140&&E('DSV.shapes[0].y')===120,E('DSV.shapes[0]'));
    ptr(at(),'pointerdown',240,220);ptr(st,'pointermove',290,260);ptr(st,'pointerup',290,260);ok('a corner resizes it',E('DSV.shapes[0].w')===150&&E('DSV.shapes[0].x')===140,E('DSV.shapes[0]'));
    const b=q('[data-vx71="draw"]');if(b)b.click();ptr(at(),'pointerdown',10,10,{pointerType:'pen'});for(let i=1;i<30;i++)ptr(st,'pointermove',10+i*4,10+Math.sin(i/3)*20,{pointerType:'pen'});ptr(st,'pointerup',126,10,{pointerType:'pen'});
    ok('a Pencil draws a path',E('DSV.shapes.length')===2&&/<path d="M10 10/.test(E('dsvSvg()')),E('DSV.shapes.length'));const u=q('#dsv-undo71');if(u){u.click();u.click();}ok('and undo takes it back',E('DSV.shapes.length')===1&&E('DSV.shapes[0].w')===100,E('DSV.shapes'));
  });
  /* ── Paint ── */
  const red=(x,y)=>E(`(()=>{const d=$('#dsp-canvas').getContext('2d').getImageData(${x},${y},1,1).data;return [d[0],d[1],d[2]]})()`);
  await T('paint',async()=>{
    E(`Object.assign(DSP,{w:120,h:80,tool:'brush',colour:'#ff0000',size:6,alpha:1});DESIGN.panel='paint';renderDesign()`);let c=q('#dsp-canvas');w.Element.prototype.getBoundingClientRect=function(){return{left:0,top:0,width:this.tagName==='svg'?900:120,height:80,right:120,bottom:80};};await sleep(60);
    ptr(c,'pointerdown',20,20);ptr(c,'pointerup',20,20);ok('a tap leaves a dot',red(20,20)[1]===0,red(20,20));
    E('DSP.alpha=0.3');ptr(c,'pointerdown',40,40);for(let i=0;i<12;i++)ptr(c,'pointermove',41+i,40);ptr(c,'pointerup',52,40);await sleep(40);const g=red(45,40)[1];ok('30% stays 30% however long the line is',g>165&&g<190,g);E('DSP.alpha=1');
    ptr(c,'pointerdown',10,70,{pointerId:5,pointerType:'pen'});ptr(c,'pointerdown',100,10,{pointerId:6,pointerType:'touch'});ptr(c,'pointermove',100,12,{pointerId:6,pointerType:'touch'});ptr(c,'pointermove',16,70,{pointerId:5,pointerType:'pen'});ptr(c,'pointerup',16,70,{pointerId:5,pointerType:'pen'});ptr(c,'pointerup',100,12,{pointerId:6,pointerType:'touch'});
    ok('a palm beside the Pencil draws nothing',red(60,40)[1]===255&&red(100,12)[1]===255,[red(60,40),red(100,12)]);
    E(`DESIGN.panel='palette';renderDesign();DESIGN.panel='paint';renderDesign()`);ok('the painting is there after another panel',red(20,20)[1]===0,red(20,20));
    q('#dsp-undo').click();await sleep(20);ok('undo still works',red(13,70)[1]===255&&red(20,20)[1]===0,[red(13,70),red(20,20)]);
    const two=()=>{ptr(c,'pointerdown',60,60,{pointerId:11,pointerType:'touch'});ptr(c,'pointerdown',70,60,{pointerId:12,pointerType:'touch'});ptr(c,'pointerup',60,60,{pointerId:11,pointerType:'touch'});ptr(c,'pointerup',70,60,{pointerId:12,pointerType:'touch'});};
    E('PT71.pen=0');[1,2].forEach(i=>{ptr(c,'pointerdown',100,20*i);ptr(c,'pointerup',100,20*i);});two();two();ok('two-finger taps undo',red(100,20)[1]===255&&red(100,40)[1]===255,[red(100,20),red(100,40)]);
    q('#dsp-redo').click();q('#dsp-redo').click();ok('and Redo brings back every one of them',red(100,20)[1]===0&&red(100,40)[1]===0,[red(100,20),red(100,40)]);q('#dsp-undo').click();q('#dsp-undo').click();
    await until(()=>E(`IDB.get('paint71',null)`),3000);await sleep(900);
  });
  /* ── Design: drafts, sites, colours ── */
  await T('design',async()=>{
    E(`DESIGN.panel='palette';renderDesign()`);const i=q('#ds-seed');i.value='#22aa66';i.dispatchEvent(new w.Event('input',{bubbles:true}));ok('the colour picker stays open while it is used',q('#ds-seed')===i&&E('DESIGN.seed')==='#22aa66');i.dispatchEvent(new w.Event('change',{bubbles:true}));ok('and the palette follows when it closes',q('#ds-seed')!==i);
    E(`DESIGN.panel='slop';renderDesign()`);q('#slop-in').value='<h1>mine</h1>';q('#slop-in').dispatchEvent(new w.Event('input',{bubbles:true}));E(`DESIGN.panel='palette';renderDesign();DESIGN.panel='slop';renderDesign()`);ok('pasted text stays',q('#slop-in').value==='<h1>mine</h1>');
    E(`DESIGN.panel='sites';renderDesign();streamComplete=async()=>({content:'<!doctype html><h1>Site</h1>',cost:0.01,finishReason:'stop'});`);q('#dss-brief').value='a shop';q('#dss-brief').dispatchEvent(new w.Event('input',{bubbles:true}));q('#dss-go').click();await sleep(50);
    E(`DESIGN.panel='palette';renderDesign();DESIGN.panel='sites';renderDesign()`);ok('the site that was built is still there',!!q('#dss-dl'),q('#dss-out')&&q('#dss-out').innerHTML.slice(0,80));w.DL=[];if(q('#dss-dl'))q('#dss-dl').click();ok('and downloads as a page',w.DL[0]&&/\.html$/.test(w.DL[0].name),w.DL[0]&&w.DL[0].name.slice(0,60));
  });
  /* ── Create Studio ── */
  await T('create',async()=>{
    E(`API_KEY='k';GENTAB='image';go('gen');GENCFG.size='1536x1024';window._ask=null;streamComplete=async o=>{window._ask=o;return{images:['data:image/png;base64,iVBORw0KGgo='],content:'',cost:0}};`);await sleep(20);
    const p=q('#gen-prompt');p.value='a red boat';p.dispatchEvent(new w.Event('input',{bubbles:true}));E('renderGenStudio()');ok('the prompt survives a redraw',q('#gen-prompt').value==='a red boat',q('#gen-prompt').value);q('#gen-prompt').value='a red boat';
    q('#gen-run').disabled=false;q('#gen-run').click();await until(()=>E('GEN_ASSETS.length'));await until(()=>q('#gen-results img'),600);ok('the picture is shown where it was made',!!q('#gen-results img'),q('#gen-results').innerHTML.slice(0,120));ok('and the prompt is still there',q('#gen-prompt').value==='a red boat');ok('the shape is asked for',/3:2/.test(JSON.stringify(w._ask.messages)),w._ask.messages);
    E(`GENTAB='assets';renderGenStudio()`);w.DL=[];const b=q('#gen-body [data-save71],#gen-body [data-dl]');b.click();await until(()=>w.DL[0]);ok('it downloads as a .png',w.DL[0]&&w.DL[0].name==='a red boat.png',w.DL[0]&&w.DL[0].name);
    const id=E('GEN_ASSETS[0].id');q('#gen-body [data-drop71],#gen-body [data-del]').click();await sleep(60);ok('deleting removes the picture itself',(await E(`IDB.get('genasset.${id}',null)`))===null&&E('GEN_ASSETS.length')===0);
    /* a model that answers with an address */
    E(`GEN_ASSETS=[{id:'far',kind:'image',name:'boat',ts:'2026-12-01T00:00:00Z',meta:{}}];GENTAB='assets'`);await E(`IDB.set('genasset.far',{dataUrl:'https://pics.example/boat.png'})`);E('renderGenStudio()');E(`document.querySelectorAll('#gen-body [data-th71]').forEach(as71Load)`);await until(()=>q('#gen-body .as71-pic img'),800);ok('a picture kept as an address is still shown',(q('#gen-body .as71-pic img')||{}).src==='https://pics.example/boat.png',(q('#gen-body .as71-pic img')||{}).src);
    w.DL=[];q('#gen-body [data-save71]').click();await until(()=>w.DL[0]);ok('and still downloads',w.DL[0]&&w.DL[0].href==='https://pics.example/boat.png',w.DL[0]&&[w.DL[0].name,w.DL[0].href]);E('GEN_ASSETS=[];saveGenAssets()');
    /* Photopea keeps its frame */
    E(`GENTAB='photopea';renderGenStudio()`);q('#ppea-mount').click();const fr=q('#ppea-frame');E(`GENTAB='image';renderGenStudio();GENTAB='photopea';renderGenStudio()`);ok('an open Photopea picture survives another tab',q('#ppea-frame')===fr&&fr.isConnected);
    /* a film is fetched */
    E(`GENCFG.geminiKey='g';GEN_JOBS=[{id:'j1',kind:'video',model:'google/veo-3.1',prompt:'waves',state:'running',op:'models/veo/operations/1',started:Date.now()}];window.fetch=async u=>{u=String(u);if(u.includes('/operations/'))return{ok:true,text:async()=>JSON.stringify({done:true,response:{generateVideoResponse:{generatedSamples:[{video:{uri:'https://generativelanguage.googleapis.com/v1beta/files/a:download'}}]}}})};return{ok:true,blob:async()=>new Blob(['mp4'],{type:'video/mp4'})}};GENTAB='video';renderGenStudio()`);
    const k=q('[data-vchk71]');if(k)k.click();await until(()=>E('GEN_JOBS[0].state')==='done',k?4000:300);ok('a finished film lands in Assets',E(`GEN_ASSETS.some(a=>a.kind==='video')`)&&E('GEN_JOBS[0].state')==='done',E('GEN_JOBS'));
    /* artifacts */
    E(`CREATIONS=[{id:'t1',title:'Tokens',type:'other',entry:'tokens.css',files:{'tokens.css':':root{--a:1}'},fileNames:['tokens.css'],ts:'2026-01-01',bytes:9},{id:'t2',title:'Game',type:'html_webapp',entry:'index.html',files:{'index.html':'<script src="a.js"><\\/script>','a.js':'const s="$&";'},fileNames:['index.html','a.js'],ts:'2026-01-02',bytes:9}];`);
    w.DL=[];await E(`(async()=>{for(const x of artCollect().filter(a=>a.id==='cr_t1'))await artExport(x)})()`);ok('a stylesheet is exported as one',w.DL[0]&&w.DL[0].name==='Tokens.css',w.DL[0]&&w.DL[0].name);
    const h=await E(`artPreviewHtml(artCollect().find(a=>a.id==='cr_t2'))`);ok('a script with $& in it is shown as written',/const s=&quot;\$&amp;&quot;/.test(h.html),h.html.slice(0,200));
  });
  E(`GEN_JOBS=[{id:'lost',kind:'video',model:'google/veo-3.1',prompt:'gone',state:'submitting',started:Date.now()-7200e3},{id:'half',kind:'video',model:'google/veo-3.1',prompt:'half',state:'saving',op:'models/veo/operations/2',urls:[],started:Date.now()-600e3}];GENCFG.geminiKey='';saveGenJobs()`);
  const ls=dumpLs(w);w.close();w=await boot(f,{idb,ls});paper(w);w.Element.prototype.getBoundingClientRect=function(){return{left:0,top:0,width:120,height:80,right:120,bottom:80};};
  await T('reload',async()=>{w.eval(`DESIGN.panel='paint';go('design');renderDesign()`);const dot=()=>w.eval(`(()=>{const d=$('#dsp-canvas').getContext('2d').getImageData(20,20,1,1).data;return [d[0],d[1]]})()`);await until(()=>dot()[1]===0,3000);const d=dot();ok('the painting is there after a reload',d[1]===0&&d[0]===255,d);
    w.eval(`DESIGN.panel='sites';renderDesign()`);ok('and so is the site',!!w.document.querySelector('#dss-dl'));});
  await T('lost order',async()=>{w.eval(`GENTAB='video';go('gen');renderGenStudio()`);await until(()=>w.eval('GEN_JOBS[0].state')==='failed',8000);ok('an order from a closed page is not "sending" for ever',w.eval('GEN_JOBS[0].state')==='failed'&&!!w.document.querySelector('[data-vdrop71="lost"]'),w.eval('GEN_JOBS[0]'));ok('a film that was being saved when the page closed is asked for again',w.eval('GEN_JOBS[1].state')==='running',w.eval('GEN_JOBS[1]'));});
  const ls3=dumpLs(w);w.close();w=await boot(f,{idb,ls:ls3});paper(w);
  await T('unreadable painting',async()=>{w.eval(`window._gs=IDB.getStrict;window._gg=IDB.get;IDB.getStrict=async k=>{if(k==='paint71')throw new Error('read failed');return window._gs.call(IDB,k);};IDB.get=async(k,d)=>k==='paint71'?d:window._gg.call(IDB,k,d);DESIGN.panel='paint';go('design');renderDesign()`);await sleep(100);
    const was=JSON.stringify(await w.eval(`window._gg.call(IDB,'paint71',null)`));w.eval('dspSnapshot()');await w.eval('pt71Save()');ok('a painting that could not be read is not painted over',was.length>20&&JSON.stringify(await w.eval(`window._gg.call(IDB,'paint71',null)`))===was);});
  ok('no page errors',!w.errs.length,w.errs.slice(0,3));console.log(bad?bad+' FAILED':'all ok');process.exit(bad?1:0);
})();
