// The 3D tab end to end: the page in jsdom, and the editor frame's own code running on a small stand-in for three.js.
const {boot,newIdb,dumpLs,sleep}=require('../../pw/boot.cjs');const M=require('./mini3.cjs');const f=process.argv[2];let bad=0,n=0;
const ok=(name,c,x)=>{n++;if(!c){bad++;console.log('FAIL',name,JSON.stringify(x===undefined?'':x).slice(0,300));}};
const until=async(c,ms=15000)=>{for(const e=Date.now()+ms;Date.now()<e&&!c();)await sleep(25);};
const ready=async w=>{await until(()=>{try{return w.eval('!!ED3_FRAME&&!!window.__gb');}catch(e){return false;}},40000);await sleep(300);return w;};
const near=(a,b)=>Math.abs(a-b)<1e-6;
/* joins the page's frame to the editor code: what one says the other hears, in order */
function join(w,{start=true}={}){
  const fr=w.document.querySelector('#ed3-frame'),L={E:null,said:[],starts:0};let doc='';
  const cw={postMessage(d){if(L.E)L.E.send(JSON.parse(JSON.stringify(d),(k,v)=>v));}};
  Object.defineProperty(fr,'contentWindow',{configurable:true,get:()=>cw});
  Object.defineProperty(fr,'srcdoc',{configurable:true,get:()=>doc,set(v){doc=v;L.starts++;if(!L.hold)L.go();}});
  L.go=()=>{const q=[];let live=false;
    const tell=d=>{L.said.push(d);const ev=new w.Event('message');ev.data=d;Object.defineProperty(ev,'source',{value:cw});w.dispatchEvent(ev);};
    L.E=M.run(doc,d=>{if(live)tell(d);else q.push(d);});live=true;q.forEach(tell);};
  L.say=d=>{const ev=new w.Event('message');ev.data=Object.assign({__ed3:1},d);Object.defineProperty(ev,'source',{value:cw});w.dispatchEvent(ev);};
  L.hold=!start;return L;
}
(async()=>{
  const idb=newIdb();let w=await ready(await boot(f,{idb}));const X=c=>{try{return w.eval(c);}catch(e){return 'threw: '+e.message;}};const D=()=>w.document;
  let L=join(w);X(`window.__t=[];toast=(t)=>{window.__t.push(String(t));};window.__dl=[];downloadBlob=(n,b)=>{window.__dl.push([n,b]);}`);
  X('window.__rmt=renderMapThree');X(`go('three')`);X(`document.querySelector('#three-nav [data-tsub="editor"]').click()`);X('ed3Ensure()');await until(()=>X('ED3.ready')===true);
  const P=()=>L.E.peek,C=(c,a)=>X(`ed3Send(${JSON.stringify(c)},${JSON.stringify(a||{})})`),top=()=>P().top69(),by=name=>{let r;top().forEach(t=>t.traverse(o=>{if(o.name===name)r=o;}));return r;};
  ok('the editor starts and answers',X('ED3.ready')===true,L.said.slice(0,3));
  // ground, centre, palette drop: a light has no underside
  C('add',{kind:'mesh',sub:'box'});C('add',{kind:'light',sub:'point'});C('ground');
  ok('a light put on the ground stays in the scene',top().every(o=>o.position.toArray().every(isFinite)),top().map(o=>o.position.toArray()));
  C('place',{kind:'light',sub:'point',x:200,y:200});ok('a light dropped on the scene lands at a real place',top().every(o=>o.position.toArray().every(isFinite)),top().map(o=>o.position.toArray()));
  ok('choosing a light does not leave the frame around the last object',P().box.visible===false||P().box.around===P().sel);
  // inside a turned, scaled group
  C('clear');C('add',{kind:'mesh',sub:'box'});C('group');const g=top()[0];g.scale.set(2,2,2);g.rotation.set(0,0,Math.PI/2);g.position.set(3,5,0);
  C('select',{uuid:g.children[0].uuid});C('ground');const b=new M.THREE.Box3().setFromObject(g.children[0]);
  ok('to the ground works inside a turned and scaled group',near(b.min.y,0),b.min);
  // undo for everything the page can send
  C('clear');C('add',{kind:'mesh',sub:'box'});const u0=P().undoStack.length,bg0=P().scene.background.getHex();
  C('bg',{color:'#ff0000'});C('undo');ok('a background colour can be undone',P().scene.background.getHex()===bg0&&P().undoStack.length===u0,[P().scene.background.getHex(),P().undoStack.length,u0]);
  C('fog',{on:true,color:'#11151f'});const fog=!!P().scene.fog;C('undo');ok('fog can be undone',fog&&!P().scene.fog);
  C('bg',{color:'#223344'});C('fog',{on:true,color:'#223344'});C('bg',{color:'#445566'});ok('fog follows the background it matched',P().scene.fog.color.getHex()===0x445566,P().scene.fog.color.getHex());C('undo');C('undo');C('undo');
  // dragging a colour is one undo step, and the field being used survives
  C('clear');C('add',{kind:'mesh',sub:'box'});const box=top()[0];C('select',{uuid:box.uuid});const sel=k=>D().querySelector('#ed3-props [data-k="'+k+'"]');
  const u1=P().undoStack.length,col=sel('material.color'),was=box.material.color.getHex();
  ['#111111','#222222','#333333'].forEach(v=>{col.value=v;col.dispatchEvent(new w.Event('input'));});col.dispatchEvent(new w.Event('change'));
  ok('the colour field is still there while it is dragged',col.isConnected);ok('dragging a colour is one undo step',P().undoStack.length===u1+1,P().undoStack.length-u1);
  C('undo');ok('and undo goes all the way back',box.material.color.getHex()===was,box.material.color.getHexString());
  const px=D().querySelector('#ed3-props [data-k="position"][data-i="0"]'),py=D().querySelector('#ed3-props [data-k="position"][data-i="1"]');
  box.position.set(0.123456789,0,0.00001);px.focus();py.focus();py.value='2.5';py.dispatchEvent(new w.Event('change'));
  ok('typing one number leaves the others exact',box.position.y===2.5&&box.position.x===0.123456789&&box.position.z===0.00001,box.position.toArray());
  ok('the keyboard stays up: the field keeps its focus',D().activeElement===py&&py.isConnected);
  C('undo');ok('a field shows the undone value',D().querySelector('#ed3-props [data-k="position"][data-i="1"]').value==='0',py.value);
  const sx=D().querySelector('#ed3-props [data-k="scale"][data-i="0"]');sx.value='';sx.dispatchEvent(new w.Event('change'));ok('an emptied size field does not flatten the object',box.scale.x===1,box.scale.x);
  const ud=sel('userData');ud.value='{broken';X('window.__t.length=0');ud.dispatchEvent(new w.Event('change'));ok('user data that is not JSON says so',X(`window.__t.join()`).includes('Not saved'),X('window.__t'));
  // wireframe is a view, not a change to the model
  C('wire',{on:true});let wired=null;P().renderer.onDraw=()=>{wired=box.material.wireframe;};L.E.tick(20);P().renderer.onDraw=null;
  ok('wireframe shows',wired===true,wired);ok('and is not written into the model',box.material.wireframe===false&&!JSON.stringify(P().json69()).includes('"wireframe":true'));C('wire',{on:false});
  // a scene saved by pass 72 with the Wireframe switch on
  box.material.wireframe=true;C('wire',{on:true});C('wire',{on:false});ok('switching Wireframe off clears what pass 72 wrote into the model',box.material.wireframe===false);C('undo');ok('and that can be undone',box.material.wireframe===true);box.material.wireframe=false;
  C('add',{kind:'mesh',sub:'sphere'});box.material.wireframe=true;C('wire',{on:true});C('wire',{on:false});ok('one object made of wire on purpose stays so',box.material.wireframe===true);box.material.wireframe=false;C('undo');
  // drawing only when something changed
  const d0=P().renderer.draws;for(let i=0;i<120;i++)L.E.tick(50);const idle=P().renderer.draws-d0;ok('a still scene is hardly drawn (6 s)',idle<40,idle);
  const d1=P().renderer.draws;C('ground');for(let i=0;i<10;i++)L.E.tick(16);ok('a change is drawn at once',P().renderer.draws-d1>=9,P().renderer.draws-d1);
  const d2=P().renderer.draws;for(let i=0;i<60;i++)L.E.tick(50);P().orbit.moving=true;const d3=P().renderer.draws;for(let i=0;i<20;i++)L.E.tick(16);P().orbit.moving=false;ok('turning the view is smooth',P().renderer.draws-d3>=20,P().renderer.draws-d3);
  C('run',{on:false});L.E.tick(16);const d4=P().renderer.draws;for(let i=0;i<50;i++)L.E.tick(50);ok('off screen nothing is drawn',P().renderer.draws===d4);C('run',{on:true});
  // tap, drag, near miss, hidden things, lights
  C('clear');C('add',{kind:'mesh',sub:'box'});C('add',{kind:'mesh',sub:'sphere'});const [A,B]=top();A.scale.set(.2,.2,.2);B.position.set(5,5,0);
  const dom=P().renderer.domElement,ev=(k,x,y,o)=>dom.fire(k,Object.assign({pointerId:1,clientX:x,clientY:y,pointerType:'touch',button:0},o));
  C('select',{uuid:B.uuid});ev('pointerdown',50,300);ev('pointermove',90,300);ev('pointerup',90,300);ok('turning the view keeps the selection',P().sel===B,P().sel&&P().sel.name);
  ev('pointerdown',200,200);ev('pointerdown',260,200,{pointerId:2});ev('pointerup',200,200);ev('pointerup',260,200,{pointerId:2});ok('a pinch keeps the selection',P().sel===B,P().sel&&P().sel.name);
  ev('pointerdown',212,206);ev('pointerup',212,206);ok('a tap just beside a small object takes it',P().sel===A,P().sel&&P().sel.name);
  ev('pointerdown',20,380);ev('pointerup',20,380);ok('a tap on nothing lets go',!P().sel);
  A.visible=false;ev('pointerdown',200,200);ev('pointerup',200,200);ok('a hidden object cannot be tapped',P().sel!==A);A.visible=true;
  C('add',{kind:'light',sub:'point'});C('select',{});L.E.tick(16);P().sel;top()[2].position.set(-5,-5,0);L.E.tick(600);ev('pointerdown',100,300);ev('pointerup',100,300);ok('a light has a marker that can be tapped',!!(P().sel&&P().sel.isLight));
  C('clear');L.E.tick(16);ok('and the marker goes with it',P().HELPERS.children.length===0);
  // copies, line up, sizes, turn, ungroup through the panel
  C('add',{kind:'mesh',sub:'box'});const q=s=>D().querySelector(s),press=a=>q('#ed3-arr71 [data-a71="'+a+'"]')&&q('#ed3-arr71 [data-a71="'+a+'"]').click();
  ok('the Arrange panel opens for a selection',!!q('#ed3-on71')&&!q('#ed3-on71').hidden);
  if(q('#ed3-on71')){
    const one=top()[0],u=P().undoStack.length;q('#ed3-n71').value='4';q('#ed3-gap71').value='0.5';press('copies71');
    ok('four copies in a row',top().length===5&&near(top()[4].position.x,6),top().map(o=>o.position.x));ok('in one undo step',P().undoStack.length===u+1);C('undo');ok('which takes them all back',top().length===1);
    q('#ed3-way71').value='ring';q('#ed3-way71').dispatchEvent(new w.Event('change',{bubbles:true}));q('#ed3-n71').value='3';press('copies71');
    ok('a circle closes',top().length===4&&near(top()[2].position.x,-6)&&near(top()[1].position.x,-3)&&near(top()[1].position.z,-3),top().map(o=>o.position.toArray()));C('undo');
    C('select',{uuid:one.uuid});const h=q('#ed3-arr71 [data-z71="1"]');ok('the real size is shown',h.value==='1',h.value);h.value='3';h.dispatchEvent(new w.Event('change',{bubbles:true}));
    let bb=new M.THREE.Box3().setFromObject(one);ok('a typed height is the real height, in proportion, still standing',near(bb.max.y-bb.min.y,3)&&near(bb.max.x-bb.min.x,3)&&near(bb.min.y,-0.5),[bb.min,bb.max]);C('undo');
    C('add',{kind:'mesh',sub:'sphere'});const two=top()[1];two.position.set(9,9,9);q('#ed3-to71').value=one.uuid;q('#ed3-ax71').value='y';q('#ed3-how71').value='after';press('align71');
    bb=new M.THREE.Box3().setFromObject(two);ok('lined up on top of the other one',near(bb.min.y,0.5),bb.min);
    P().camera.position.set(0,2,8);P().orbit.target.set(0,0,0);const z0=two.position.z;q('#ed3-by71').value='0.5';q('#ed3-arr71 [data-d="away"]').click();ok('Away goes away from the eye',near(two.position.z,z0-0.5),two.position.z-z0);
    press('turn71');ok('turned a quarter',near(Math.abs(two.rotation.y),Math.PI/2)||near(two.quaternion.y,Math.SQRT1_2),two.quaternion);
    C('group');const gp=P().sel;ok('ungroup is offered for a group',!q('[data-a71="ungroup71"]').disabled);press('ungroup71');ok('a group comes apart',!top().includes(gp)&&top().includes(two));C('undo');ok('and back together',top().includes(gp)&&gp.children[0]===two);
  }
  // a part named like the editor's own things (many exporters call the root "__root__")
  C('clear');{const g9=new M.THREE.Group(),r9=new M.THREE.Group();g9.name='Robot';r9.name='__root__';r9.add(new M.THREE.Mesh(new M.THREE.BoxGeometry(),new M.THREE.MeshStandardMaterial({color:1})));g9.add(r9);P().scene.add(g9);C('select',{uuid:g9.uuid});C('ungroup71');
    ok('a part called __root__ is still in the list after Ungroup',X('ED3.tree.length')===1,X('ED3.tree'));C('undo');ok('and has its name back after undo',r9.name==='__root__'&&g9.children[0]===r9,r9.name);}
  // exports
  C('clear');const R=new M.THREE.Group();R.name='</script><b>';const bone=new M.THREE.Bone(),sk=new M.THREE.SkinnedMesh(new M.THREE.BoxGeometry(),new M.THREE.MeshStandardMaterial({color:0x123456}));R.add(bone);R.add(sk);sk.bind(new M.THREE.Skeleton([bone]),new M.THREE.Matrix4());R.animations=[{name:'Walk'}];P().scene.add(R);
  const html=P().standalone();ok('a name cannot break the exported page',(html.match(/<\/script>/g)||[]).length===2,(html.match(/<\/script>/g)||[]).length);
  ok('the exported page is lit like the editor',/environment=/.test(html));const sc=html.slice(html.indexOf('type="module">')+14,html.lastIndexOf('</script>'));
  let err='';try{new Function(sc.replace(/import .*?;/g,''));}catch(e){err=e.message;}ok('the exported page parses',!err,err);
  C('exportGLTF');let ex=L.E.exported();ok('a rig is exported itself, not a copy with the wrong bones',ex.children[0]===R&&R.parent===P().scene);ok('with its animation',(ex.opts.animations||[]).length===1,ex.opts);
  X('window.__dl.length=0');C('glb71');ok('GLB is one file with its bytes',X('window.__dl.length')===1&&X('window.__dl[0][0]')==='scene.glb'&&X('window.__dl[0][1].size')===8,X('window.__dl.length'));
  C('select',{uuid:R.uuid});C('clone');const cp=top().find(o=>o.name.endsWith(' copy'));ok('a copied rig has its own bones',cp.children[1].skeleton.bones[0]===cp.children[0]);
  C('clear');C('add',{kind:'mesh',sub:'box'});top()[0].scale.x=-1;const big=top()[0].geometry;
  let m=await X(`p3EditorMesh().then(m=>p3Stats(m.positions,m.indices).parts+'/'+(()=>{let v=0;const P=m.positions,I=m.indices;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;v+=P[a]*(P[b+1]*P[c+2]-P[b+2]*P[c+1])+P[a+1]*(P[b+2]*P[c]-P[b]*P[c+2])+P[a+2]*(P[b]*P[c+1]-P[b+1]*P[c]);}return Math.sign(v);})()).catch(e=>'E '+e.message)`);
  const plain=async()=>X(`p3EditorMesh().then(m=>{let v=0;const P=m.positions,I=m.indices;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;v+=P[a]*(P[b+1]*P[c+2]-P[b+2]*P[c+1])+P[a+1]*(P[b+2]*P[c]-P[b]*P[c+2])+P[a+2]*(P[b]*P[c+1]-P[b+1]*P[c]);}return Math.sign(v);})`);
  const s1=await plain();top()[0].scale.x=1;const s2=await plain();ok('a mirrored object prints the same way out',s1===s2,[s1,s2,m]);
  big.index={count:3000003,getX:()=>0};m=f.includes('base')?'not tried, it takes a minute':await X(`p3EditorMesh().then(()=>'sent',e=>e.message)`);ok('a model too big to send says so instead of arriving in part',/triangles/.test(m),m);
  C('clear');C('add',{kind:'mesh',sub:'box'});X('window.__dl.length=0');await X('typeof ed3Stl71==="function"&&ed3Stl71()');ok('STL export',X('window.__dl[0]&&window.__dl[0][0]')==='scene.stl'&&X('window.__dl[0][1].size')===84+12*50,X('window.__dl.length'));
  X('window.__dl.length=0;makeZip=async f=>Object.keys(f).join()');X('ed3Godot()');await until(()=>X('window.__dl.length')>0,3000);ok('the Godot export still arrives',X('window.__dl[0]&&window.__dl[0][0]')==='glassbox-godot-project.zip',X('window.__t.slice(-2)'));
  // one imported mesh with two materials
  const mm=new M.THREE.Mesh(new M.THREE.BoxGeometry(),[new M.THREE.MeshStandardMaterial({color:1}),new M.THREE.MeshStandardMaterial({color:2})]);mm.name='two';P().scene.add(mm);C('select',{uuid:mm.uuid});
  C('set',{key:'material.color',value:'#00ff00'});ok('a mesh with two materials can be coloured',mm.material.every(x=>x.color.getHex()===0xff00),mm.material.map(x=>x.color.h));C('undo');ok('and each colour comes back',mm.material.map(x=>x.color.h).join()==='1,2',mm.material.map&&mm.material.map(x=>x.color.h));
  // the Assistant's count is not put up by the background
  const r=await X(`scene69Call('scene3d_build',{background:'#101010',objects:[{shape:'box'},{shape:'sphere'}]})`);ok('the Assistant counts objects, not the background',/Added 2 object/.test(r),r);
  // opening something that is not a scene
  ok('a wrong file is refused in words',X(`typeof ed3Scene71==='function'&&ed3Scene71({hello:1})`).length>20&&X(`ed3Scene71({object:{type:'Scene'}})`)==='');
  // saved, reloaded, and the library that does not load
  L.E.peek.save();await until(()=>/Saved/.test((D().querySelector('#ed3-saved69')||{}).textContent||''));await sleep(150);const ls=dumpLs(w);w.close();
  w=await ready(await boot(f,{idb,ls}));L=join(w,{start:false});X('window.__rmt=renderMapThree');X(`window.__t=[];toast=t=>window.__t.push(String(t))`);X(`go('three')`);X('ed3Ensure()');X(`ed3Send('add',{kind:'mesh',sub:'cylinder'})`);
  L.say({k:'dead71',v:'lib'});ok('a 3D library that does not load says so',!!q2()&&!q2().hidden&&/did not load/.test(q2().textContent),q2()&&q2().textContent);
  function q2(){return w.document.querySelector('#ed3-fail71');}
  const t0=Date.now(),why=await X(`ed3Read69().then(()=>'',e=>e.message)`);ok('and whoever waits for the scene is told at once',/did not load/.test(why)&&Date.now()-t0<2000,[why,Date.now()-t0]);
  if(q2()&&!q2().hidden){L.hold=false;q2().querySelector('button').click();await until(()=>X('ED3.ready')===true);await sleep(50);ok('Try again brings the scene back, and what was waiting',q2().hidden&&L.E.peek.top69().length>=5&&L.E.peek.top69().some(o=>o.name==='Cylinder'),L.E&&L.E.peek.top69().map(o=>o.name));
    L.say({k:'gl71',v:{lost:true}});L.say({k:'gl71',v:{lost:false}});ok('graphics that come back by themselves say nothing',q2().hidden);}
  // Foundry
  X(`A3D.items=[];A3D.keys={meshy:'k'};saveA3D();A3D71S=typeof A3D71==='object'?A3D71:null;if(A3D71S)A3D71S.slow=0.002;`);
  const fake=(mode)=>X(`window.__n=[];a3dFetchBytes=async u=>new Uint8Array([1,2,3]);a3dCall=async(p,path,init)=>{window.__n.push((init&&init.method)+' '+path+(init&&init.body?' '+JSON.parse(init.body).mode:''));
    const ref=init&&init.body&&JSON.parse(init.body).mode==='refine';if(ref&&${JSON.stringify(mode)}==='norefine')throw new Error('HTTP 402');if(init&&init.method==='POST')return {result:ref?'t2':'t1'};
    if(${JSON.stringify(mode)}==='down')throw new Error('Failed to fetch');if(${JSON.stringify(mode)}==='gone')throw new Error('HTTP 404');return {status:'SUCCEEDED',progress:100,model_urls:{glb:'x'},id:path};};`);
  if(X('!!A3D71S')){
    X('a3dRenderPanel()');fake('norefine');await X(`a3dGenerate({provider:'meshy',preset:'gameprop',subject:'helmet',form:'round'})`);ok('a failed surface pass keeps the shape that was paid for',X('A3D.items.length')===1,X('window.__t'));
    fake('down');const run=X(`a3dGenerate({provider:'meshy',preset:'gameprop',subject:'lamp',form:'tall'})`);await until(()=>X('window.__n.length')>2);X(`document.querySelector('#a3d-stop71').click()`);await run;
    ok('stopping keeps the order',X(`A3D.job&&A3D.job.id`)==='t1'&&X(`A3D.job.spec.subject`)==='lamp',X('JSON.stringify(A3D.job)'));
    const ls2=dumpLs(w);ok('and it is stored',/"job":\{"id":"t1"/.test(ls2['gb.foundry']||''));
    fake('ok');X('window.__n.length=0');X(`document.querySelector('#a3d-get71').click()`);await until(()=>X('A3D_BUSY')===null);await sleep(30);ok('collecting it later costs nothing and lands in the library',X('A3D.items[0].name')==='lamp'&&!X('A3D.job')&&X('window.__n').every(x=>/^GET/.test(x)),X('window.__n'));
    X(`A3D.job={id:'t2',shape:'t1',stage:'texture',provider:'meshy',spec:{subject:'vase',preset:'gameprop'}}`);X(`a3dCall=async(p,path)=>/t2/.test(path)?{status:'FAILED'}:{status:'SUCCEEDED',model_urls:{glb:'x'}}`);await X('a3dCollect71()');
    ok('a surface pass that failed while you were away still leaves the shape',X('A3D.items[0].name')==='vase'&&!X('A3D.job'),X('window.__t'));
    X(`A3D.job=null;a3dRenderPanel()`);fake('ok');X(`window.__c=a3dCall;a3dCall=async(p,path,init)=>{if(!(init&&init.method==='POST')&&/t2/.test(path))throw new Error('HTTP 401');return window.__c(p,path,init);}`);const n9=X('A3D.items.length');await X(`a3dGenerate({provider:'meshy',preset:'gameprop',subject:'sword',form:'x'})`);
    ok('a surface pass that is still being made stays to be collected',X('A3D.items.length')===n9&&X('A3D.job&&A3D.job.id')==='t2'&&X('A3D.job.shape')==='t1',[X('JSON.stringify(A3D.job)'),X('A3D.items.length')-n9]);X('A3D.job=null');
    fake('gone');const c0=Date.now();await X(`a3dGenerate({provider:'meshy',preset:'lowpoly',subject:'cup',form:'x'})`);ok('an order the provider does not know ends the wait',X('A3D_BUSY')===null&&X('window.__n').length===2,X('window.__n'));
    fake('ok');X(`window.__set=IDB.set;IDB.set=async(k,v)=>/^a3dAsset/.test(k)?false:window.__set.call(IDB,k,v);window.__dl=[];downloadBlob=(n,b)=>window.__dl.push(n)`);await X(`a3dGenerate({provider:'meshy',preset:'lowpoly',subject:'big',form:'x'})`);X('IDB.set=window.__set');
    ok('no room: the model is downloaded, not listed with nothing behind it',X('window.__dl.join()')==='big.glb'&&!X(`A3D.items.some(x=>x.name==='big')`),[X('window.__dl'),X('A3D.items.map(x=>x.name)')]);
    X(`A3D.draft={subject:'a',form:'b',texture:'c'};a3dRenderPanel()`);X(`(()=>{const b=document.querySelector('#a3d-brief');b.value='SUBJECT: brass helmet\\nPASS 1\\n  form: tall and thin\\n  texture brief: green rust';b.onchange&&b.onchange();})()`);
    ok('an edited brief is what gets sent',X(`document.querySelector('#a3d-form').value+'|'+document.querySelector('#a3d-subject').value+'|'+document.querySelector('#a3d-texture').value`)==='tall and thin|brass helmet|green rust');
    X('window.confirm=()=>false');const k=X('A3D.items.length');X(`document.querySelector('[data-a3ddrop]').click()`);ok('deleting a paid model asks first',X('A3D.items.length')===k);X('window.confirm=()=>true');
  }else ok('Foundry keeps what was paid for',false);
  // Image to 3D
  ok('words around the code are left out',X(`typeof i3Code71==='function'&&i3Code71('Here it is:\\n\`\`\`js\\nimport * as THREE from "three";\\nfunction build(THREE){return 1;}\\n\`\`\`\\nEnjoy')`)==='function build(THREE){return 1;}');
  ok('a mistake in the code is shown',/The code has a mistake/.test(X(`i3Preview('x')`)));
  // Spline
  X(`SPL_MOD={Application:class{constructor(){window.__ap=this;this.on=true;}async load(u){await new Promise(r=>setTimeout(r,/slow/.test(u)?120:10));}getAllObjects(){return[{name:this.u||'o'}]}play(){this.on=true}stop(){this.on=false}dispose(){}}};go('spline')`);
  const a1=X(`splLoad('https://prod.spline.design/slowslow1/scene.splinecode')`),a2=X(`splLoad('https://prod.spline.design/fastfast1/scene.splinecode')`);await a1;await a2;await sleep(50);
  ok('two loads: the newest wins',X('SPL.scenes.map(s=>s.url).join()').split(',').length===1&&/fast/.test(X('SPL.scenes[0].url')),X('SPL.scenes.map(s=>s.url)'));
  if(X('typeof splRun71')==='function'){X('splRun71(false)');ok('Spline stops off screen',X('window.__ap.on')===false);X('splRun71(true)');ok('and goes on',X('window.__ap.on')===true);}else ok('Spline stops off screen',false);
  // Viz: leaving while three.js loads
  const three=await X(`(async()=>{let n=0;window.__go=null;loadThree=()=>new Promise(r=>window.__go=()=>r({}));renderMapThree=async()=>{n++;};renderMapCanvas=()=>{n++;};go('viz');vizRender('#viz-canvas','skills');await new Promise(r=>setTimeout(r,30));go('home');if(window.__go)window.__go();await new Promise(r=>setTimeout(r,60));return n;})()`);
  ok('leaving Viz while it loads starts no drawing that nobody can stop',three===0,three);
  // a tap in the map opens what is under the finger, a turn opens nothing
  const T2=Object.assign({},M.THREE,{WebGLRenderer:class{constructor(){this.domElement=w.document.createElement('canvas');this.domElement.getBoundingClientRect=()=>({left:0,top:0,width:400,height:400});}setPixelRatio(){}setSize(){}render(){}dispose(){}}});w.__T=T2;
  const tap=await X(`(async()=>{const got=[],g={nodes:[{name:'middle',x:0,y:0,z:0,r:1,color:'#ffffff',kind:'a',open:()=>got.push('middle')},{name:'corner',x:5,y:5,z:0,r:1,color:'#ffffff',kind:'a',open:()=>got.push('corner')}],edges:[]};
    MAP3D.auto=false;MAP3D.rotX=MAP3D.rotY=0;const h=document.createElement('div');document.body.appendChild(h);await window.__rmt(h,g,window.__T);const c=h.querySelector('canvas'),ev=(t,k,x,y)=>t.dispatchEvent(new MouseEvent(k,{clientX:x,clientY:y,bubbles:true}));
    await new Promise(r=>setTimeout(r,40));ev(c,'pointerdown',300,100);ev(window,'pointerup',300,100);ev(c,'click',300,100);ev(c,'pointerdown',200,200);ev(window,'pointermove',260,200);ev(window,'pointerup',260,200);ev(c,'click',260,200);MAP3D.rotY=0;
    ev(c,'pointerdown',20,380);ev(window,'pointerup',20,380);ev(c,'click',20,380);MAP3D.stop();return got.join();})()`);
  ok('a tap in the map opens the node under the finger',tap==='corner',tap);
  // 3D Printer
  const p3=await X(`(async()=>{const q=await new Promise(r=>{const o=IDB.set,t=toast;let said='';toast=x=>{said+=x;};IDB.set=async(k,v)=>/^print3d/.test(k)?false:o.call(IDB,k,v);p3Run=async()=>({kernel:false,error:'x'});P3D.addAsset({name:'cube',kind:'mesh',mesh:{positions:[0,0,0,1,0,0,0,1,0],indices:[0,1,2]}},'you').then(()=>setTimeout(()=>{IDB.set=o;toast=t;r(said);},50));});return q;})()`);
  ok('a print project that could not be saved says so',/no room/.test(p3),p3);
  w.close();w=await ready(await boot(f,{idb:newIdb()}));
  const lose=await X(`(async()=>{p3Run=async()=>({kernel:false,error:'x'});await IDB.set('print3d:project',{rev:3,assets:[],plates:[{items:[]},{items:[]}],log:[]});const g=IDB.get,s=IDB.getStrict;IDB.get=async(k,d)=>/^print3d:project/.test(k)?d:g.call(IDB,k,d);IDB.getStrict=async k=>{if(/^print3d:project/.test(k))throw new Error('read failed');return s.call(IDB,k);};
    let e1='';try{await P3D.addAsset({name:'x',code:'return 1',kind:'code'},'you');}catch(e){e1=e.message;}IDB.get=g;IDB.getStrict=s;await new Promise(r=>setTimeout(r,80));return ((await IDB.get('print3d:project',null))||{plates:[]}).plates.length+e1;})()`);
  ok('a failed read does not overwrite the print project',lose==='2read failed',lose);
  if(w.errs.length)ok('no page errors',false,w.errs.slice(0,3));
  console.log(bad?bad+' FAILED of '+n:'all ok ('+n+')');process.exit(bad?1:0);
})().catch(e=>{console.log('FAILED, stopped after '+n+': '+(e&&e.stack||e));process.exit(1);});
