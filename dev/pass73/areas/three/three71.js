/* ═══════════════════ PASS 71: the 3D tab ═══════════════════ */
/* Runs INSIDE the editor frame: ed3Doc() pastes this function's own text there, so nothing in it may use the page.
   E hands over what the frame already has; the kit answers commands and decides when a picture has to be drawn. */
function ed3Kit71(THREE,E){
  const {scene,camera,orbit,tc,ray,ptr,HELPERS}=E,V3=THREE.Vector3,dom=E.renderer.domElement;
  const num=(v,d)=>typeof v==='number'&&isFinite(v)?v:d,AX=['x','y','z'];
  /* ── what counts as visible, where a thing is, how big it is ── */
  const shown=o=>{for(let c=o;c;c=c.parent)if(!c.visible)return false;return true;};
  const at=o=>{o.updateWorldMatrix(true,false);return new V3().setFromMatrixPosition(o.matrixWorld);};
  /* a light or an empty group has no box; its position stands in for one */
  const boxOf=o=>{const b=new THREE.Box3().setFromObject(o);if(!b.isEmpty())return b;const p=at(o);return new THREE.Box3(p.clone(),p.clone());};
  const solid=o=>!new THREE.Box3().setFromObject(o).isEmpty();
  /* width, height and depth along the object's own axes, scale included */
  function size(o){
    o.updateWorldMatrix(true,true);
    const inv=o.matrixWorld.clone().invert(),b=new THREE.Box3();
    o.traverse(m=>{const g=m.geometry;if(!g||!g.attributes||!g.attributes.position)return;
      if(!g.boundingBox)g.computeBoundingBox();
      b.union(g.boundingBox.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld)));});
    if(b.isEmpty())return null;
    const s=b.getSize(new V3());return [s.x*Math.abs(o.scale.x),s.y*Math.abs(o.scale.y),s.z*Math.abs(o.scale.z)];
  }
  /* the local position that moves an object by a distance measured in the scene, whatever it is inside */
  const moved=(o,d)=>{const w=at(o).add(d);if(o.parent)o.parent.worldToLocal(w);return w;};
  const pose=o=>({p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()});
  const posed=(o,x)=>{o.position.copy(x.p);o.quaternion.copy(x.q);o.scale.copy(x.s);};
  const step=(o,change)=>{const was=pose(o);change();const now=pose(o);posed(o,was);
    if(!now.p.toArray().concat(now.s.toArray()).every(isFinite))return E.post('err','that would give an impossible size or position');
    E.exec({do(){posed(o,now);},undo(){posed(o,was);}});};
  const by=(o,x,y,z)=>step(o,()=>o.position.copy(moved(o,new V3(x,y,z))));

  /* ── drawing: only when something changed, and twice a second as a safety net (textures arrive late) ── */
  let busy=0,last=-1e9,wire=false,lost=false;
  const wake=ms=>{busy=Math.max(busy,performance.now()+(ms||700));};
  const due=(t,turning)=>{if(t<busy||turning||t-last>500){last=t;return true;}return false;};
  const calm=t=>t>=busy;
  function draw(){
    marks();
    /* wireframe is a way of looking: it is put on for the picture and taken off again, so it is never saved or exported */
    const put=[];
    if(wire)E.top().forEach(r=>r.traverse(o=>[].concat(o.isMesh&&o.material||[]).forEach(m=>{if(m.wireframe===false){m.wireframe=true;put.push(m);}})));
    try{E.renderer.render(scene,camera);}finally{put.forEach(m=>{m.wireframe=false;});}
  }
  /* Up to pass 72 the Wireframe switch was written into every material and saved. Switching it off still takes that away. */
  function unwire(){
    const all=new Set();E.top().forEach(r=>r.traverse(o=>[].concat(o.isMesh&&o.material||[]).forEach(m=>{if(typeof m.wireframe==='boolean')all.add(m);})));
    const l=[...all];if(l.length&&l.every(m=>m.wireframe))E.exec({do(){l.forEach(m=>{m.wireframe=false;});},undo(){l.forEach(m=>{m.wireframe=true;});}});
  }
  /* a picture of the scene without the editor's handles on it */
  function shot(){
    const off=[HELPERS,E.tcHelper,E.box].filter(o=>o.visible);off.forEach(o=>{o.visible=false;});
    try{E.renderer.render(scene,camera);}finally{off.forEach(o=>{o.visible=true;});wake();}
  }

  /* ── lights and cameras get a marker, or there is nothing to see or tap ── */
  const MARK=new Map();
  const marked=o=>(o.isLight&&!o.isAmbientLight&&!o.isHemisphereLight&&!o.isLightProbe)||o.isCamera;
  function marks(){
    const live=new Set();
    E.top().forEach(r=>r.traverse(o=>{if(!marked(o)||!shown(o))return;live.add(o);
      let m=MARK.get(o);
      if(!m){m=new THREE.Mesh(new THREE.OctahedronGeometry(1),new THREE.MeshBasicMaterial({wireframe:true,depthTest:false,transparent:true}));m.renderOrder=999;MARK.set(o,m);HELPERS.add(m);}
      if(o.isCamera)m.material.color.set(0x7aa2ff);else m.material.color.copy(o.color);
      o.updateWorldMatrix(true,false);m.position.setFromMatrixPosition(o.matrixWorld);
      m.scale.setScalar(Math.max(0.02,camera.position.distanceTo(m.position)*0.022));}));
    for(const [o,m] of MARK)if(!live.has(o)){HELPERS.remove(m);m.geometry.dispose();m.material.dispose();MARK.delete(o);}
  }

  /* ── a tap selects; a drag, a pinch or a turn of the view does not ── */
  function ownerAt(px,py){
    const r=dom.getBoundingClientRect(),list=[],owner=new Map();
    ptr.x=((px-r.left)/r.width)*2-1;ptr.y=-((py-r.top)/r.height)*2+1;ray.setFromCamera(ptr,camera);
    if(HELPERS.visible)MARK.forEach((m,o)=>{list.push(m);owner.set(m,o);});
    const mark=ray.intersectObjects(list,false)[0];if(mark)return owner.get(mark.object);
    const pick=[];E.top().forEach(t=>t.traverse(o=>{if((o.isMesh||o.isSprite)&&shown(o))pick.push(o);}));
    const hit=ray.intersectObjects(pick,false)[0];return hit?hit.object:null;
  }
  /* where a thing shows on screen, in pixels; null when part of it is behind the eye */
  function onScreen(o,r){
    const g=o.geometry;if(!g||!g.attributes||!g.attributes.position)return null;
    if(!g.boundingBox)g.computeBoundingBox();
    const a=g.boundingBox.min,b=g.boundingBox.max,v=new V3(),s=[1/0,1/0,-1/0,-1/0];
    for(let i=0;i<8;i++){v.set(i&1?a.x:b.x,i&2?a.y:b.y,i&4?a.z:b.z).applyMatrix4(o.matrixWorld).project(camera);if(!(Math.abs(v.z)<=1))return null;
      const x=r.left+(v.x+1)/2*r.width,y=r.top+(1-v.y)/2*r.height;s[0]=Math.min(s[0],x);s[1]=Math.min(s[1],y);s[2]=Math.max(s[2],x);s[3]=Math.max(s[3],y);}
    return s;
  }
  /* a fingertip covers about 40 pixels, so a near miss takes the nearest small thing under it */
  function pick(px,py,finger){
    const o=ownerAt(px,py);if(o||!finger)return o;
    const r=dom.getBoundingClientRect();let best=null,bd=20;
    const look=(m,own)=>{const s=onScreen(m,r);if(!s||Math.max(s[2]-s[0],s[3]-s[1])>90)return;
      const d=Math.hypot(Math.max(s[0]-px,0,px-s[2]),Math.max(s[1]-py,0,py-s[3]));if(d<bd){bd=d;best=own;}};
    E.top().forEach(t=>t.traverse(m=>{if(m.isMesh&&shown(m))look(m,m);}));
    if(HELPERS.visible)MARK.forEach((m,own)=>look(m,own));
    return best;
  }
  function taps(){
    ['pointerdown','pointermove','pointerup','wheel','keydown','touchstart','touchmove','resize','dragover'].forEach(k=>addEventListener(k,()=>wake(),{capture:true,passive:true}));
    const down=new Map();let tap=null;
    dom.addEventListener('pointerdown',e=>{
      down.set(e.pointerId,1);
      tap=down.size===1&&!tc.dragging&&(e.button||0)===0?{id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()}:null;});
    dom.addEventListener('pointermove',e=>{if(tap&&e.pointerId===tap.id&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>(e.pointerType==='mouse'?4:9))tap=null;});
    dom.addEventListener('pointercancel',e=>{down.delete(e.pointerId);tap=null;});
    dom.addEventListener('pointerup',e=>{down.delete(e.pointerId);
      const t=tap;tap=null;if(!t||e.pointerId!==t.id||performance.now()-t.t>700)return;
      E.select(pick(e.clientX,e.clientY,e.pointerType!=='mouse'));});
  }

  /* ── copies ── */
  /* a copy of a rigged model gets its own bones; otherwise it keeps following the original */
  function skin(from,to){
    const pair=new Map();
    (function walk(a,b){pair.set(a,b);a.children.forEach((c,i)=>{if(b.children[i])walk(c,b.children[i]);});})(from,to);
    pair.forEach((b,a)=>{if(!a.isSkinnedMesh||!a.skeleton||!a.skeleton.bones.every(x=>pair.has(x)))return;
      const s=a.skeleton.clone();s.bones=a.skeleton.bones.map(x=>pair.get(x));b.bind(s,a.bindMatrix);});
    return to;
  }
  function copies(o,a){
    const n=Math.max(1,Math.min(100,Math.round(num(a.n,1)))),b=boxOf(o),list=[],w=at(o),q=new THREE.Quaternion(),s=new V3(),p0=new V3();
    o.matrixWorld.decompose(p0,q,s);
    const row=AX.indexOf(a.way),span=row<0?0:b.max[AX[row]]-b.min[AX[row]],gap=num(a.gap,0),go=(span+gap)||1,r=Math.max(0.01,Math.abs(num(a.gap,3))||3);
    for(let i=1;i<=n;i++){
      const c=skin(o,E.own(o.clone()));c.name=(o.name||'Object')+' '+(i+1);
      c.position.copy(w);c.quaternion.copy(q);c.scale.copy(s);
      if(row>=0)c.position[AX[row]]+=go*i;
      else{const t=i/(n+1)*Math.PI*2;
        c.position.set(w.x-r+r*Math.cos(t),w.y,w.z-r*Math.sin(t));
        c.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),t));}
      list.push(c);}
    E.exec({do(){list.forEach(c=>scene.add(c));E.select(o);},undo(){list.forEach(c=>scene.remove(c));E.select(o);}});
  }
  /* line an object up with another one, or with the middle of the scene */
  function align(o,a){
    const t=a.to?E.find(a.to):null;if(a.to&&!t)return E.post('err','that object is no longer in the scene');
    const k=AX.includes(a.axis)?a.axis:'x',M=boxOf(o),T=t?boxOf(t):new THREE.Box3(new V3(),new V3());
    const d=a.how==='start'?T.min[k]-M.min[k]:a.how==='end'?T.max[k]-M.max[k]:a.how==='after'?T.max[k]-M.min[k]:(T.min[k]+T.max[k]-M.min[k]-M.max[k])/2;
    const v=new V3();v[k]=d;by(o,v.x,v.y,v.z);
  }
  function resize(o,a){
    const now=size(o),want=num(a.value,0),i=a.i|0;
    if(!now||!(now[i]>1e-9))return E.post('err','that has no '+['width','height','depth'][i]+' to change');
    if(!(want>0))return E.post('err','a size has to be more than 0');
    const f=want/now[i],low=boxOf(o).min.y;
    step(o,()=>{AX.forEach((k,j)=>{if(a.lock||j===i)o.scale[k]*=f;});
      o.position.copy(moved(o,new V3(0,low-boxOf(o).min.y,0)));});   /* it keeps standing where it stood */
  }
  /* turn about the upright axis of the scene, also inside a turned group */
  function turn(o,deg){
    const q=new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),num(deg,90)*Math.PI/180),p=new THREE.Quaternion();
    if(o.parent){o.parent.updateWorldMatrix(true,false);o.parent.getWorldQuaternion(p);}
    step(o,()=>{o.quaternion.premultiply(p.clone().invert().multiply(q).multiply(p));});
  }
  /* left, right, away and closer as the person sees them, each along the nearest axis of the scene */
  function nudge(o,a){
    const v=camera.getWorldDirection(new V3()),flat=Math.hypot(v.x,v.z)>0.05?v:new V3(0,0,-1),d=num(a.by,0.1);
    const f=Math.abs(flat.x)>Math.abs(flat.z)?[Math.sign(flat.x),0]:[0,Math.sign(flat.z)];
    const to={up:[0,1,0],down:[0,-1,0],away:[f[0],0,f[1]],closer:[-f[0],0,-f[1]],right:[-f[1],0,f[0]],left:[f[1],0,-f[0]]}[a.dir];
    if(to)by(o,to[0]*d,to[1]*d,to[2]*d);
  }
  function ungroup(o){
    const kids=[...o.children],par=o.parent;if(!kids.length||o.geometry||!par)return E.post('err','only a group can be taken apart');
    /* a name that starts with "__" is the editor's own: out of its group such a part was in no list and in no export */
    const was=kids.map(pose),names=kids.map(k=>k.name);
    E.exec({do(){kids.forEach(k=>{par.attach(k);if(/^__/.test(k.name))k.name=k.name.replace(/^[_\s]+/,'')||'Part';});par.remove(o);E.select(kids[0]);},
      undo(){par.add(o);kids.forEach((k,i)=>{o.add(k);posed(k,was[i]);k.name=names[i];});E.select(o);}});
  }
  function view(a){
    const b=new THREE.Box3();E.top().forEach(o=>{if(o.visible)b.expandByObject(o);});
    const c=b.isEmpty()?new V3():b.getCenter(new V3()),d=b.isEmpty()?8:Math.max(2,b.getSize(new V3()).length())*1.3;
    orbit.target.copy(c);camera.position.copy(c).add(new V3(...({top:[0,1,0.001],front:[0,0.02,1],side:[1,0.02,0]}[a.dir]||[0.6,0.5,0.7])).normalize().multiplyScalar(d));
    camera.near=Math.max(0.001,d/1000);camera.far=Math.max(2000,d*20);camera.updateProjectionMatrix();orbit.update();
  }

  /* ── one value, with Undo. Dragging a colour is one step, not two hundred ── */
  const mats=(o,k)=>k.startsWith('material.')&&Array.isArray(o.material)?o.material.map(m=>({material:m})):[o];
  function set(o,a){
    const k=a.key;let v=a.value;if(typeof v==='number'&&!isFinite(v))return;
    if(a.i!==undefined){v=E.read(o,k).slice();v[a.i]=a.value;}
    const to=mats(o,k),tag=o.uuid+k,open=E.undos[E.undos.length-1];
    if(open&&open.tag71===tag&&open.live71){open.v71=v;open.live71=!!a.live;open.do();E.changed();return;}
    const old=to.map(t=>E.read(t,k));
    E.exec({tag71:tag,live71:!!a.live,v71:v,do(){to.forEach(t=>E.write(t,k,this.v71));},undo(){this.live71=false;to.forEach((t,i)=>E.write(t,k,old[i]));}});
  }
  /* background and fog, which used to have no Undo */
  function look(now,a){
    const was={b:scene.background,f:scene.fog},open=E.undos[E.undos.length-1];
    /* fog that matches the background goes on matching it */
    if(now.b&&was.f&&was.b&&was.b.isColor&&now.f===was.f&&was.f.color.getHex()===was.b.getHex()){now.f=was.f.clone();now.f.color.copy(now.b);}
    if(open&&open.look71&&open.live71){open.now71=now;open.live71=!!a.live;open.do();E.changed();return;}
    E.exec({look71:true,live71:!!a.live,now71:now,do(){scene.background=this.now71.b;scene.fog=this.now71.f;E.look();},
      undo(){this.live71=false;scene.background=was.b;scene.fog=was.f;E.look();}});
  }

  /* ── out of the editor ── */
  /* every visible triangle in the scene's own units, the right way round even when an object is mirrored */
  const MAX=333333;
  function tris(){
    scene.updateMatrixWorld(true);
    const list=[],M=new THREE.Matrix4(),v=new V3();let n=0;
    E.top().forEach(r=>r.traverse(o=>{const g=o.geometry;
      if(!o.isMesh||!g||!g.attributes.position||g.type==='PlaneGeometry'||!shown(o))return;
      const c=Math.floor((g.index||g.attributes.position).count/3),k=o.isInstancedMesh?o.count:1;n+=c*k;list.push([o,g,c,k]);}));
    if(n>MAX)return {why:'the scene has '+n.toLocaleString('en-US')+' triangles and '+MAX.toLocaleString('en-US')+' is the most that can be sent at once. Hide or delete some objects, or use a simpler model'};
    const out=new Float32Array(n*9);let w=0;
    list.forEach(([o,g,c,k])=>{for(let j=0;j<k;j++){
      if(o.isInstancedMesh){o.getMatrixAt(j,M);M.premultiply(o.matrixWorld);}else M.copy(o.matrixWorld);
      const turnIn=M.determinant()<0?[0,2,1]:[0,1,2];
      for(let i=0;i<c;i++)for(const t of turnIn){const ix=i*3+t;v.fromBufferAttribute(g.attributes.position,g.index?g.index.getX(ix):ix).applyMatrix4(M);out[w++]=v.x;out[w++]=v.y;out[w++]=v.z;}}});
    return {tris:out};
  }
  function gltf(binary){
    /* the objects themselves, not copies: a copied rig points at the wrong bones. A list under a new scene leaves them where they are */
    const s=new THREE.Scene(),top=E.top(),clips=[];s.name='Scene';s.children=top;
    top.forEach(r=>r.traverse(o=>(o.animations||[]).forEach(c=>{if(!clips.includes(c))clips.push(c);})));
    let hidden=0;top.forEach(r=>r.traverse(o=>{if(!o.visible)hidden++;}));
    scene.updateMatrixWorld(true);
    const note=hidden?' Hidden objects were left out.':'';
    new E.GLTFExporter().parse(s,g=>E.post('file',binary?{name:'scene.glb',mime:'model/gltf-binary',buf:g,note}:{name:'scene.gltf',mime:'model/gltf+json',text:JSON.stringify(g,null,1),note}),
      e=>E.post('err','could not export: '+String(e&&e.message||e)),{binary:!!binary,animations:clips});
  }
  /* text that goes inside a script tag must not be able to close it */
  const inScript=j=>JSON.stringify(j).split('<').join('\\u003c');
  const cam=()=>({p:camera.position.toArray().map(n=>+n.toFixed(4)),t:orbit.target.toArray().map(n=>+n.toFixed(4)),n:camera.near,f:camera.far});

  /* ── iOS takes the graphics away from a page it wants to save memory on ── */
  dom.addEventListener('webglcontextlost',()=>{lost=true;try{E.save(true);}catch(e){}E.post('gl71',{lost:true});});
  dom.addEventListener('webglcontextrestored',()=>{lost=false;try{E.env();}catch(e){}wake(2000);E.post('gl71',{lost:false});});

  /* returns true when the command was one of these */
  function cmd(c,a){
    wake();const o=E.sel();
    if(c==='bg')look({b:a.color?new THREE.Color(a.color):null,f:scene.fog},a);
    else if(c==='fog')look({b:scene.background,f:a.on?new THREE.Fog(a.color||0x11151f,a.near||5,a.far||40):null},a);
    else if(c==='wire'){wire=!!a.on;if(!wire)unwire();}
    else if(c==='p3dMesh'){const r=tris();
      if(a.id)E.post('tris69',Object.assign({id:a.id},r));else E.post('p3dmesh',r.tris||r);}
    else if(c==='exportGLTF')gltf(false);
    else if(c==='glb71')gltf(true);
    else if(c==='view71')view(a);
    else if(!['set','ground','center','copies71','align71','size71','turn71','nudge71','ungroup71'].includes(c))return false;
    else if(!o)return true;
    else if(c==='set')set(o,a);
    else if(c==='ground'){if(solid(o))by(o,0,-boxOf(o).min.y,0);else E.post('err','a light, a camera or an empty group has no underside to put on the ground');}
    else if(c==='center'){const m=boxOf(o).getCenter(new V3());by(o,-m.x,-m.y,-m.z);}
    else if(c==='copies71')copies(o,a);
    else if(c==='align71')align(o,a);
    else if(c==='size71')resize(o,a);
    else if(c==='turn71')turn(o,a.deg);
    else if(c==='nudge71')nudge(o,a);
    else if(c==='ungroup71')ungroup(o);
    return true;
  }
  return {cmd,wake,due,calm,draw,shot,taps,pick,skin,solid,size,tris,inScript,cam,get lost(){return lost;}};
}
/* PURE. The small classic script ahead of the editor's module: it says so when the module never started. */
function ed3Watch71(){
  addEventListener('error',e=>{
    if(window.up71)return;
    const lib=e.target&&e.target.tagName==='SCRIPT';
    parent.postMessage({__ed3:1,k:'dead71',v:lib?'lib':String(e.message||'')},'*');
  },true);
}

/* ── the page's side of the editor ── */
/* PURE. Why the editor is not there, in words a person can act on. */
function ed3Why71(v){
  if(v==='lib'||v==='slow')return 'The 3D Editor could not start: its 3D library did not load from unpkg.com. Check your connection, then try again.';
  if(v==='lost')return 'This device took the 3D graphics away to save memory. Close other tabs or apps, then start the view again.';
  if(/webgl|context/i.test(v))return 'The 3D Editor could not start: this browser has no 3D graphics (WebGL) right now. Close other tabs, then try again.';
  return 'The 3D Editor could not start'+(v?': '+String(v).slice(0,160):'')+'. Try again.';
}
let ED3_T71=0;
function ed3Dead71(v){
  clearTimeout(ED3_T71);ED3.dead71=ed3Why71(v);
  const box=$('#ed3-fail71');if(!box)return;
  if(typeof ed3Log==='function')ed3Log('err',ED3.dead71);
  box.innerHTML='<p>'+esc(ED3.dead71)+(v==='lost'&&ED3_SAVE69.wait?' The last changes are not saved yet: use File, Export scene first.':'')+'</p><button class="btn" id="ed3-again71">'+(v==='lost'?'Start the view again':'Try again')+'</button>';
  box.hidden=false;$('#ed3-again71').onclick=ed3Again71;
}
function ed3Alive71(){clearTimeout(ED3_T71);ED3.dead71='';const b=$('#ed3-fail71');if(b)b.hidden=true;}
/* The saved scene comes back by itself, and what was waiting to be sent is still in its queue. */
function ed3Again71(){
  if(!ED3_FRAME)return;
  ed3Alive71();ED3.ready=false;ED3_SAVE69.read=false;ED3_FRAME.srcdoc=ed3Doc();ed3Await71();
}
/* A fresh frame starts with Move, no snap and the grid on; the buttons here may say otherwise. */
function ed3Tools71(){
  const on=id=>{const x=$('#'+id);return !!(x&&x.checked);};
  if(ED3.mode!=='translate')ed3Send('mode',{mode:ED3.mode});if(on('ed3-snap'))ed3Send('snap',{on:true});
  if(!on('ed3-grid'))ed3Send('grid',{on:false});if(on('ed3-wire'))ed3Send('wire',{on:true});if(ED3.marks71===false)ed3Send('helpers',{on:false});
}
function ed3Await71(){clearTimeout(ED3_T71);ED3_T71=setTimeout(()=>{if(!ED3.ready&&!ED3.dead71)ed3Dead71('slow');},45000);}
/* The browser usually gives the graphics back by itself; only say something when it does not. */
function ed3Gl71(v){
  if(!v.lost)return ed3Alive71();
  clearTimeout(ED3_T71);ED3_T71=setTimeout(function look(){if(document.hidden||ED3.seen===false)ED3_T71=setTimeout(look,2000);else ed3Dead71('lost');},5000);
}
/* The properties are filled in again after every change. Building them anew took the field away from under the finger:
   the iPhone keyboard closed after each number, and the colour picker lost its field. Same fields, new values. */
function ed3Patch71(el,h){
  const sig=h.replace(/(<input\b[^>]*?) value="[^"]*"/g,'$1').replace(/(<input type="checkbox") (?:checked)?/g,'$1').replace(/(<textarea[^>]*>)[\s\S]*?(<\/textarea>)/g,'$1$2');
  const same=el._s71===sig&&el.querySelector('[data-k]');el._s71=sig;if(!same)return false;
  const t=document.createElement('template');t.innerHTML=h;
  const now=[...t.content.querySelectorAll('[data-k]')],have=[...el.querySelectorAll('[data-k]')];
  if(now.length!==have.length)return false;
  have.forEach((i,n)=>{const j=now[n];
    if(i.type==='checkbox'){i.checked=j.checked;return;}
    ed3Fill71(i,j.defaultValue);});
  return true;
}
/* A field somebody is typing in is left alone until what they typed has been used. */
function ed3Fill71(i,v){const idle=i.value===i.defaultValue;i.defaultValue=v;if(idle||i!==document.activeElement)i.value=v;}
/* What a properties field sends, or null (and the old value back) when it cannot be used. */
function ed3Value71(inp){
  const k=inp.dataset.k,rad=k==='rotation'||k==='angle';
  if(inp.type==='checkbox')return {key:k,value:k==='material.side'?(inp.checked?2:0):inp.checked};
  if(inp.type==='number'){const n=parseFloat(inp.value);
    if(!isFinite(n)){inp.value=inp.defaultValue;return null;}
    const a={key:k,value:rad?n*Math.PI/180:n};if(inp.dataset.i!==undefined)a.i=+inp.dataset.i;return a;}
  if(k==='userData'){let j=null;try{j=JSON.parse(inp.value||'{}');}catch(_){}
    if(!j||typeof j!=='object'||Array.isArray(j)){toast('Not saved: user data is written like {"tag":"door"}',4200);return null;}}
  return {key:k,value:inp.value};
}

/* ── Arrange: exact moves and sizes with a thumb ── */
const ED3_WAYS71=[['x','Sideways (X)'],['z','Forward (Z)'],['y','Upward (Y)'],['ring','In a circle']];
function ed3ArrBuild71(){
  const box=$('#ed3-arr71');if(!box||box.firstChild)return;
  const b=(act,t,x)=>'<button type="button" class="btn ghost small" data-a71="'+act+'"'+(x||'')+'>'+t+'</button>';
  const sel=(id,label,list)=>'<label>'+label+' <select id='+id+'>'+list.map(o=>'<option value="'+o[0]+'"'+(o[2]?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></label>';
  const nr=(id,label,v,x)=>'<label>'+label+' <input id='+id+' type="number" value="'+v+'"'+(x||'')+'></label>';
  box.innerHTML='<div class="ed3-hd">Arrange</div><p class="help" id="ed3-none71">Tap an object, in the view or in the Outliner, to move, size, copy or line it up here.</p><div id="ed3-on71" hidden>'+
    '<p id="ed3-who71" class="mini"></p>'+
    '<div class="row71">'+b('clone','Duplicate')+b('whole69','Whole object')+b('ground','To the ground')+b('turn71','Turn 90°')+b('ungroup71','Ungroup')+b('delete','Delete')+'</div>'+
    '<div class="row71 mv71">'+b('nudge71','Left',' data-d="left"')+b('nudge71','Right',' data-d="right"')+b('nudge71','Up',' data-d="up"')+b('nudge71','Down',' data-d="down"')+b('nudge71','Away',' data-d="away"')+b('nudge71','Closer',' data-d="closer"')+'</div>'+
    '<div class="row71">'+sel('ed3-by71','Each tap moves it',[['0.01','0.01'],['0.1','0.1',1],['0.5','0.5'],['1','1'],['5','5']])+'</div>'+
    '<div class="row71 sz71" id="ed3-size71">'+['Width','Height','Depth'].map((t,i)=>'<label>'+t+' <input type="number" min="0" step="0.1" data-z71="'+i+'"></label>').join('')+
      '<label class="chk"><input type="checkbox" id="ed3-lock71" checked> Keep its proportions</label></div>'+
    '<details><summary>Make several copies</summary><div class="row71">'+nr('ed3-n71','Copies',3,' min="1" max="100" step="1"')+sel('ed3-way71','Direction',ED3_WAYS71)+nr('ed3-gap71','Space between',0.5,' step="0.1"')+b('copies71','Make copies')+'</div></details>'+
    '<details><summary>Line it up</summary><div class="row71">'+sel('ed3-how71','Put its',[['mid','middle',1],['start','low side'],['end','high side'],['after','low side, touching the far side']])+sel('ed3-ax71','along',[['x','X'],['y','Y (up)'],['z','Z']])+'<label>of <select id="ed3-to71"></select></label>'+b('align71','Line up')+'</div></details>'+
    '<details><summary>Put it inside another object</summary><div class="row71"><label>Inside <select id="ed3-in71"></select></label>'+b('reparent','Move it there')+'</div><p class="help">What is inside moves, turns and hides together with it.</p></details></div>';
  const v=id=>$('#'+id).value;
  box.addEventListener('click',e=>{
    const t=e.target.closest('[data-a71]');if(!t||t.disabled)return;const act=t.dataset.a71;
    if(act==='nudge71')ed3Send(act,{dir:t.dataset.d,by:+v('ed3-by71')});
    else if(act==='turn71')ed3Send(act,{deg:90});
    else if(act==='copies71'){const n=parseInt(v('ed3-n71'),10),gap=parseFloat(v('ed3-gap71'));
      if(!(n>=1&&n<=100))return toast('Copies: a number from 1 to 100',3000);
      ed3Send(act,{n,way:v('ed3-way71'),gap:isFinite(gap)?gap:0});}
    else if(act==='align71')ed3Send(act,{how:v('ed3-how71'),axis:v('ed3-ax71'),to:v('ed3-to71')||null});
    else if(act==='reparent')ed3Send(act,{child:ED3.sel,parent:v('ed3-in71')||null});
    else ed3Send(act);
  });
  box.addEventListener('change',e=>{const i=e.target.dataset.z71;
    if(e.target.id==='ed3-way71'){const ring=e.target.value==='ring',g=$('#ed3-gap71');g.parentNode.firstChild.textContent=ring?'Circle radius ':'Space between ';g.value=ring?3:0.5;return;}
    if(i===undefined)return;
    const n=parseFloat(e.target.value);if(!(n>0)){e.target.value=e.target.defaultValue;return toast('A size has to be more than 0',2600);}
    ed3Send('size71',{i:+i,value:n,lock:$('#ed3-lock71').checked});});
}
/* PURE. The scene as [id, name with its depth, parent id], without the object itself and what is inside it. */
function ed3Others71(tree,not){
  const out=[],walk=(list,d,par)=>(list||[]).forEach(n=>{if(n.uuid===not)return;out.push([n.uuid,'\u00a0\u00a0'.repeat(Math.min(d,6))+String(n.name).slice(0,40),par]);walk(n.children,d+1,n.uuid);});
  walk(tree,0,'');return out.slice(0,400);
}
function ed3Arr71(){
  const box=$('#ed3-arr71');if(!box)return;ed3ArrBuild71();
  const p=ED3.sel&&ED3.props&&ED3.props.uuid===ED3.sel?ED3.props:null;
  $('#ed3-none71').hidden=!!p;$('#ed3-on71').hidden=!p;if(!p)return;
  const fmt3=v=>String(+(+v).toPrecision(4));
  $('#ed3-who71').textContent=(p.name||p.type)+(p.size71?': '+p.size71.map(fmt3).join(' x '):'');
  $('#ed3-size71').hidden=!p.size71;
  if(p.size71)$$('[data-z71]',box).forEach((i,n)=>{const v=fmt3(p.size71[n]);i.disabled=!(p.size71[n]>0);ed3Fill71(i,v);});
  const can=(a,y)=>{$('[data-a71="'+a+'"]',box).disabled=!y;};
  can('ground',!!p.size71);can('ungroup71',!!p.kids71&&!p.geometry);can('whole69',!p.top71);
  const list=ed3Others71(ED3.tree,p.uuid),key=JSON.stringify(list)+p.uuid;
  if(box._k71===key)return;box._k71=key;
  const opt=first=>'<option value="">'+first+'</option>'+list.map(o=>'<option value="'+esc(o[0])+'">'+esc(o[1])+'</option>').join('');
  const keep=$('#ed3-to71').value;$('#ed3-to71').innerHTML=opt('the middle of the scene');$('#ed3-to71').value=list.some(o=>o[0]===keep)?keep:'';
  $('#ed3-in71').innerHTML=opt('nothing (top level)');
}
/* An STL for any slicer: Z up, and 1 editor unit is 10 mm, the same as "Send to 3D Printer". */
async function ed3Stl71(){
  try{
    await ed3Read69();
    const v=await ed3Ask69('p3dMesh');
    if(v.why)throw new Error(v.why);
    if(!v.tris||v.tris.length<9)throw new Error('there is nothing solid in the scene. Flat planes and lights are left out');
    downloadBlob('scene.stl',new Blob([p3MakeSTL(p3Weld(ed3Plate71(v.tris)))],{type:'model/stl'}));
    toast('Exported scene.stl. 1 unit is 10 mm',3600);
  }catch(e){toast('Could not export: '+(e&&e.message||e),5000);}
}
/* PURE. Y up, 1 unit -> Z up, 10 mm. */
function ed3Plate71(t){const P=new Float32Array(t.length);for(let i=0;i<t.length;i+=3){P[i]=t[i]*10;P[i+1]=-t[i+2]*10;P[i+2]=t[i+1]*10;}return P;}
/* PURE. Is this a scene or model the editor can open? */
function ed3Scene71(j){
  if(j&&typeof j==='object'&&j.object&&typeof j.object==='object'&&j.object.type)return '';
  if(j&&j.asset&&(j.scenes||j.nodes))return 'That is a glTF model. Use File, Import model';
  return 'That file is not a scene saved from a three.js editor';
}

/* ── Foundry: what was paid for is not lost ── */
const A3D71={stop:false,slow:1,brief:''};
function a3dJob71(job){A3D.job=job;saveA3D();}
/* A wait that ends at once when the person presses Stop waiting. */
function a3dNap71(ms){return new Promise(r=>{const end=Date.now()+ms*A3D71.slow;(function look(){if(A3D71.stop||Date.now()>=end)r();else setTimeout(look,Math.min(300,Math.max(1,end-Date.now())));})();});}
/* PURE. Is there any point in asking again? */
function a3dFatal71(m){return /HTTP (400|401|403|404|410|422)\b/.test(String(m||''));}
const a3dStopped71=()=>Object.assign(new Error('stopped waiting. The model is still being made; collect it below when you like'),{stop71:true});
/* The surface pass. If it fails, the shape that is already paid for is kept. */
async function a3dTexture71(P,spec,id1,geo,seen){
  let id2='';
  try{
    a3dStatus('The shape is done. Starting the surface pass…',58);
    const s2=P.submit(spec,'refine',id1),r2=await a3dCall(P.id,s2.path,{method:'POST',body:JSON.stringify(s2.body)});
    id2=(r2&&(r2.result||r2.id||r2.task_id))||'';if(!id2)throw new Error('the provider gave no task for it');
    seen(id2);a3dJob71({id:id2,shape:id1,stage:'texture',provider:P.id,spec,ts:nowISO()});
    return await a3dPoll(P,id2,'texture',60,95);
  }catch(e){
    /* the surface may still be on its way (an hour went by, the key was changed): the order is kept, so it can be collected */
    if(e.stop71||(id2&&!e.final71))throw e;
    toast('The surface pass did not work ('+String(e.message||e).slice(0,120)+'). The plain shape was kept.',7000);return geo;
  }
}
/* Collects a model that was paid for and never arrived: the page was closed, the connection dropped, or the wait was stopped. */
async function a3dCollect71(){
  const job=A3D.job;if(!job)return;if(A3D_BUSY)return toast('A generation is already running',2600);
  const P=a3dProvider(job.provider),t0=Date.now();A3D_BUSY=job.spec;A3D71.stop=false;a3dRenderPanel();
  try{
    let fin,id=job.id;
    try{fin=await a3dPoll(P,job.id,job.stage,5,95);}
    catch(e){if(!e.final71||!job.shape)throw e;id=job.shape;fin=await a3dPoll(P,job.shape,'geometry',60,95);}
    const url=P.glb(fin);if(!url)throw new Error('it finished, but no model came back');
    a3dStatus('Downloading the model…',96);
    const item=await a3dKeep(job.spec,{bytes:await a3dFetchBytes(url),thumb:P.thumb(fin),provider:P.id,taskId:id,seconds:Math.round((Date.now()-t0)/1000)});
    a3dJob71(null);if(!item.lost71)toast('Collected “'+item.name+'”. It is in the library.',4200);
    return item;
  }catch(e){if(e.final71)a3dJob71(null);toast(P.label+': '+(e.message||e),7000);return null;}
  finally{A3D_BUSY=null;a3dStatus('');a3dRenderPanel();}
}
/* No room in this browser: the model goes to Downloads instead of into a library entry with nothing behind it. */
function a3dNoRoom71(item,bytes){
  A3D.items=(A3D.items||[]).filter(x=>x.id!==item.id);saveA3D();item.lost71=true;
  downloadBlob(item.name.replace(/[^\w -]+/g,'-').toLowerCase()+'.glb',new Blob([bytes],{type:'model/gltf-binary'}));
  toast('This browser has no room to keep “'+item.name+'”, so it was downloaded instead',8000);
}
/* PURE. The lines of a brief that are really sent, read back out of its text. */
function a3dRead71(text){
  const line=re=>{const m=String(text||'').match(re);return m?m[1].replace(/^[\s*_]+|[\s*_]+$/g,''):'';},out={};
  const s=line(/^[\s*#>-]*subject[\s*]*:(.+)$/im),f=line(/^[\s*#>-]*form[\s*]*:(.+)$/im),t=line(/^[\s*#>-]*texture brief[\s*]*:(.+)$/im);
  if(s&&s!=='(unnamed)')out.subject=s;
  if(f&&f!=='as described by the subject')out.form=f;
  if(t&&!/^match the subject, no invented branding/i.test(t))out.texture=t;
  return out;
}
/* The fields are what gets sent, so a changed brief is put into them where the person can see it. Returns how many changed. */
function a3dUse71(text,withSubject){
  const r=a3dRead71(text);if(!withSubject)delete r.subject;let n=0;
  for(const k of Object.keys(r)){const i=$('#a3d-'+k);if(i&&i.value.trim()!==r[k]){i.value=r[k];n++;}}
  if(n)A3D.draft=Object.assign({},A3D.draft||{},r);
  A3D71.brief=String(text||'');if(n)saveA3D();return n;
}
function a3dPanel71(){
  const b=$('#a3d-brief');
  if(b){b.value=A3D71.brief;b.oninput=()=>{A3D71.brief=b.value;};b.onchange=()=>{if(a3dUse71(b.value,true))toast('The fields above now follow your brief',2600);};}
  const host=$('#a3d-job71');if(!host)return;const job=A3D.job;
  host.innerHTML=A3D_BUSY?'<button class="btn ghost small" id="a3d-stop71">Stop waiting</button>'
    :job?'<div class="a3d-job71"><p><b>'+esc(String((job.spec&&job.spec.subject)||'A model').slice(0,80))+'</b> was ordered from '+esc(a3dProvider(job.provider).label)+' and not collected yet. Collecting it costs nothing more.</p><div class="row" style="gap:8px"><button class="btn small" id="a3d-get71">Collect it</button><button class="btn ghost small" id="a3d-drop71">Forget it</button></div></div>':'';
  const on=(id,f)=>{const x=$('#'+id);if(x)x.onclick=f;};
  on('a3d-stop71',e=>{A3D71.stop=true;e.currentTarget.disabled=true;});on('a3d-get71',a3dCollect71);
  on('a3d-drop71',()=>{if(confirm('Forget this model? You paid for it, and it can then only be found on the provider\'s own site.')){a3dJob71(null);a3dRenderPanel();}});
}

/* ── Image to 3D ── */
/* PURE. The code out of a reply: words around a fenced block are left out, and so is an import of three.js, which the page already has. */
function i3Code71(text){
  const t=String(text||''),f=[...t.matchAll(/```[\w-]*[ \t]*\n([\s\S]*?)(?:```|$)/g)].map(m=>m[1]);
  const c=(f.find(x=>/\bbuild\b/.test(x))||f.sort((a,b)=>b.length-a.length)[0]||t).trim();
  return c.replace(/^[ \t]*import\s+[^;\n]*?from\s*['"]three['"];?[ \t]*$/gm,'').replace(/^export\s+default\s+(?=(async\s+)?function\b)/gm,'').trim();
}
/* PURE. Ahead of the preview's own script: a mistake in the code, or a library that did not load, is shown instead of an empty dark box. */
const I3_SAY71='<script>addEventListener("error",function(e){var p=document.createElement("pre");p.style.cssText="position:fixed;left:0;right:0;top:0;margin:0;color:#ff9d9d;background:#0b0f16;font:13px ui-monospace,monospace;padding:12px;white-space:pre-wrap";'+
  'p.textContent=e.target&&e.target.tagName==="SCRIPT"?"The 3D library did not load. Check your connection, then build it again.":"The code has a mistake: "+e.message;document.documentElement.appendChild(p);},true);<\/script>';
/* The reference photo, made small enough for a model to take. An iPhone photo is 4000 pixels wide. */
async function i3Photo71(file){
  const url=URL.createObjectURL(file);
  try{return await att59Shrink(await att59Load(new Image(),url,'load'),1536,0.88);}finally{URL.revokeObjectURL(url);}
}

/* ── Spline: the scene stops being drawn while nobody can see it ── */
function splWatch71(){
  const stage=$('#spl-stage');if(!stage)return;
  frameVisible44(stage,on=>{if(stage.isConnected)splRun71(on);});
}
let SPL71=0;   // the newest load; an older one that finishes later changes nothing
function splRun71(on){
  const a=SPL_APP;if(!a)return;
  try{if(on){if(typeof a.play==='function')a.play();}else if(typeof a.stop==='function')a.stop();}catch(_){}
}
