# The 3D tab: editor, Foundry, Image to 3D, Spline, Viz, 3D Printer.
before(MODULE, part('three71.js'))
sub('</style>\n</head>\n<body>\n<div id="app">', '</style>\n' + part('three71.css') + '</head>\n<body>\n<div id="app">')   # STYLE_END alone is in the page five times

# ── inside the editor frame ──
sub("""renderer.domElement.addEventListener('pointerdown',e=>{
  if(tc.dragging)return;
  const r=renderer.domElement.getBoundingClientRect();
  ptr.x=((e.clientX-r.left)/r.width)*2-1;
  ptr.y=-((e.clientY-r.top)/r.height)*2+1;
  ray.setFromCamera(ptr,camera);
  const pick=[];scene.traverse(o=>{if(!isSystem(o)&&o!==scene&&(o.isMesh||o.isSprite))pick.push(o);});
  const hit=ray.intersectObjects(pick,false)[0];
  select(hit?hit.object:null);
});
""", """/* pass 71: moves, sizes, copies, picking, exports and drawing on demand (ed3Kit71, written outside this text so it can be tested) */
const K71=(${ed3Kit71})(THREE,{scene,camera,renderer,orbit,tc,ray,ptr,HELPERS,tcHelper,box,GLTFExporter,post:(k,v)=>post(k,v),exec,select,top:top69,own:own69,find:findByUuid,read:readKey,write:writeKey,look:look69,save:save69,undos:undoStack,
  sel:()=>selected,changed(){redoStack.length=0;markDirty();},env(){scene.environment=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),0.04).texture;}});
K71.taps();
if(matchMedia('(pointer:coarse)').matches)tc.setSize(1.4);
""")
sub("    if(cmd==='run'){RUN44=!!a.on;", "    if(K71.cmd(cmd,a)){}\n    else if(cmd==='run'){RUN44=!!a.on;")
# these commands moved into the kit
sub("""    else if(cmd==='wire'){scene.traverse(o=>{if(o.isMesh&&o.material&&'wireframe' in o.material)o.material.wireframe=a.on;});}\n""", "")
sub("""    else if(cmd==='center'){const o=selected;if(o){const b=new THREE.Box3().setFromObject(o);
      const c=b.getCenter(new THREE.Vector3());const before=o.position.clone();
      exec({do(){o.position.sub(c);},undo(){o.position.copy(before);}});}}\n""", "")
sub("""    else if(cmd==='set'){const o=selected;if(!o)return;
      const k=a.key,v=a.value;const old=readKey(o,k);
      exec({do(){writeKey(o,k,v);},undo(){writeKey(o,k,old);}});}
    else if(cmd==='bg'){scene.background=a.color?new THREE.Color(a.color):null;}
    else if(cmd==='fog'){scene.fog=a.on?new THREE.Fog(a.color||0x11151f,a.near||5,a.far||40):null;}\n""", "")
sub("""    else if(cmd==='p3dMesh'){const out=[];scene.updateMatrixWorld(true);
      top69().forEach(top=>top.traverse(o=>{
        if(!o.isMesh||!o.geometry||!o.visible||o.geometry.type==='PlaneGeometry'||mine69(o))return;
        const at=o.geometry.attributes.position,ix=o.geometry.index,n=ix?ix.count:at.count,v=new THREE.Vector3();
        for(let i=0;i<n&&out.length<3000000;i++){v.fromBufferAttribute(at,ix?ix.getX(i):i).applyMatrix4(o.matrixWorld);out.push(v.x,v.y,v.z);}}));
      post('p3dmesh',out);}
    else if(cmd==='exportGLTF'){
      const clone=new THREE.Scene();
      scene.children.filter(o=>!isSystem(o)&&o!==tcHelper&&o!==box).forEach(o=>clone.add(o.clone()));
      new GLTFExporter().parse(clone,g=>post('file',{name:'scene.gltf',mime:'model/gltf+json',
        text:JSON.stringify(g,null,1)}),e=>post('err',String(e&&e.message||e)),{});}\n""", "")
sub("""    else if(cmd==='ground'){const o=selected;if(o){
      const before=o.position.clone();
      const b=new THREE.Box3().setFromObject(o);
      const drop=b.min.y;
      exec({do(){o.position.y-=drop;},undo(){o.position.copy(before);}});}}\n""", "")
sub("tc.attach(selected);box.setFromObject(selected);box.visible=true;}", "tc.attach(selected);box.setFromObject(selected);box.visible=K71.solid(selected);}")
sub("  const c=own69(o.clone());c.name=o.name+' copy';", "  const c=own69(o.clone());K71.skin(o,c);c.name=o.name+' copy';")
sub("  look69();post('built69',{id:a.id,n:made.length,notes});", "  look69();post('built69',{id:a.id,n:made.filter(c=>!c.look71).length,notes});")
sub("  const o=selected;if(!o)return null;\n  const m=o.material;\n", "  const o=selected;if(!o)return null;\n  const m=Array.isArray(o.material)?o.material[0]:o.material;\n")
sub("    userData:JSON.stringify(o.userData||{})};\n  if(o.isLight)", "    userData:JSON.stringify(o.userData||{}),size71:K71.size(o),kids71:o.children.length,top71:o.parent===scene};\n  if(o.isLight)")
sub("function sync(){\n  post('tree'", "function sync(){\n  K71.wake();\n  post('tree'")
sub("  const out={...json48()};\n" if "  const out={...json48()};\n" in s else "      const out={...json48()};\n", "      const out={...json69()};\n")
sub("  const json=JSON.stringify(stripSystem(json48()));\n", "  const json=K71.inScript(stripSystem(json69())),cam=JSON.stringify(K71.cam());\n")
sub("""    'import {OrbitControls} from "three/addons/controls/OrbitControls.js";'+
    'const data='+json+';'+""", """    'import {OrbitControls} from "three/addons/controls/OrbitControls.js";'+
    'import {RoomEnvironment} from "three/addons/environments/RoomEnvironment.js";'+
    'const data='+json+',view='+cam+';'+""")
sub("""innerWidth/innerHeight,0.01,2000);cam.position.set(5,4,7);'+""", """innerWidth/innerHeight,view.n,view.f);cam.position.fromArray(view.p);'+""")
sub("""r.shadowMap.enabled=true;document.body.appendChild(r.domElement);'+
    'const o=new OrbitControls(cam,r.domElement);o.enableDamping=true;'+""", """r.shadowMap.enabled=true;document.body.appendChild(r.domElement);'+
    'try{scene.environment=new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(),0.04).texture;}catch(e){}'+   /* pass 71: the editor lights a scene this way, so a scene with no light of its own was black here */
    'const o=new OrbitControls(cam,r.domElement);o.enableDamping=true;o.target.fromArray(view.t);'+""")
sub("""  o.position.copy(pt);
  const b=new THREE.Box3().setFromObject(o);
  const drop=b.min.y-o.position.y;""", """  const high=o.position.y;
  o.position.copy(pt);
  const b=new THREE.Box3().setFromObject(o);
  if(b.isEmpty()){o.position.y+=high;return o;}   /* pass 71: a light or an empty group has no underside; this used to put it at minus infinity */
  const drop=b.min.y-o.position.y;""")
sub("    else if(cmd==='screenshot'){renderer.render(scene,camera);\n", "    else if(cmd==='screenshot'){K71.shot();\n")
sub("  _lastW=w;_lastH=h;\n  camera.aspect", "  _lastW=w;_lastH=h;K71.wake();\n  camera.aspect")
sub("""  orbit.update();
  if(selected)box.setFromObject(selected);
  renderer.render(scene,camera);
  frames++;const now=performance.now();
""", """  const now=performance.now();
  /* pass 71: a picture only when something changed. A phone showing a still scene was drawing it 60 times a second */
  if(!K71.due(now,orbit.update()||tc.dragging||playing)){frames=0;t0=now;return;}
  if(selected)box.setFromObject(selected);
  K71.draw();
  if(K71.calm(now)&&!playing){frames=0;t0=now;return;}
  frames++;
""")
sub("loop();\npost('ready',1);sync();\n`;", "loop();\nwindow.up71=true;post('ready',1);sync();\n`;")
sub("""    '"three/addons/":"'+ED3_CDN+'/examples/jsm/"}}</scr'+'ipt></head><body>'+
    '<scr'+'ipt type="module">'+body+""", """    '"three/addons/":"'+ED3_CDN+'/examples/jsm/"}}</scr'+'ipt><scr'+'ipt>('+ed3Watch71+')();</scr'+'ipt></head><body>'+
    '<scr'+'ipt type="module">'+body+""")

# ── the page around it ──
sub("function ed3Ensure(){if(ED3_FRAME&&!ED3_FRAME.srcdoc)ED3_FRAME.srcdoc=ed3Doc();}", "function ed3Ensure(){if(ED3_FRAME&&!ED3_FRAME.srcdoc){ED3_FRAME.srcdoc=ed3Doc();ed3Await71();}}")
sub("function ed3Ready44(){\n  ED3.ready=true;\n", "function ed3Ready44(){\n  ED3.ready=true;ed3Tools71();\n")
sub("    if(d.k==='ready')return ed3Restore69()", "    if(d.k==='ready')ed3Alive71();\n    if(d.k==='ready')return ed3Restore69()")
sub("    if(/69$/.test(d.k))return ed3Msg69(d);\n", "    if(/69$/.test(d.k))return ed3Msg69(d);\n    if(d.k==='dead71')return ed3Dead71(d.v);\n    if(d.k==='gl71')return ed3Gl71(d.v);\n")
sub("      ed3Tree();\n      const st=$('#ed3-stats');", "      ed3Tree();ed3Arr71();\n      const st=$('#ed3-stats');")
sub("    else if(d.k==='sel'){ED3.sel=d.v;ed3Tree();}\n    else if(d.k==='props'){ED3.props=d.v;ed3Props();}", "    else if(d.k==='sel'){ED3.sel=d.v;ed3Tree();}\n    else if(d.k==='props'){ED3.props=d.v;ed3Props();ed3Arr71();}")
sub("      if(d.v.dataUrl){const a=document.createElement('a');a.href=d.v.dataUrl;a.download=d.v.name;a.click();}\n      else downloadText(d.v.name,d.v.text);\n      toast('Exported '+d.v.name,2400);}",
    "      if(d.v.dataUrl){const a=document.createElement('a');a.href=d.v.dataUrl;a.download=d.v.name;a.click();}\n      else if(d.v.buf)downloadBlob(d.v.name,new Blob([d.v.buf],{type:d.v.mime}));\n      else downloadText(d.v.name,d.v.text);\n      toast('Exported '+d.v.name+'.'+(d.v.note||''),d.v.note?4200:2400);}")
# only an exported scene file holds all of the scene, so only that one settles "not saved yet"
sub("      ED3_SAVE69.wait=false;\n      if(d.v.name==='scene.json'&&d.v.text){try{", "      if(d.v.name==='scene.json')ED3_SAVE69.wait=false;\n      if(d.v.name==='scene.json'&&d.v.text){try{")
sub("  if(ok)ED3_SAVE69.seen=id;\n", "  if(ok)ED3_SAVE69.seen=id;else ED3_SAVE69.wait=true;\n")
sub("  $('#ed3-bg').oninput=e=>ed3Send('bg',{color:e.target.value});", "  $('#ed3-bg').oninput=e=>ed3Send('bg',{color:e.target.value,live:true});\n  $('#ed3-bg').onchange=e=>ed3Send('bg',{color:e.target.value});")
sub("""  el.innerHTML=ED3.tree.length?walk(ED3.tree,0)
    :'<p class="help" style="padding:8px">Empty scene. Use <b>Add</b> to place something.</p>';
""", """  const h71=ED3.tree.length?walk(ED3.tree,0)
    :'<p class="help" style="padding:8px">Empty scene. Use <b>Add</b> to place something.</p>';
  if(el._h71===h71&&el.firstChild)return;el._h71=h71;   /* every drag and keystroke used to build the whole list again */
  el.innerHTML=h71;
""")
sub("  if(!p){el.innerHTML='<p class=\"help\">Nothing selected.</p>';return;}", "  if(!p){el.innerHTML='<p class=\"help\">Nothing selected.</p>';el._s71='';return;}")
sub("      +chk('material.flatShading','flat shading',m.flatShading);}", "      +chk('material.flatShading','flat shading',m.flatShading)\n      +chk('material.side','both sides',m.side===2);}")
sub("  el.innerHTML=h;\n  el.querySelectorAll('[data-k]').forEach(inp=>{\n", "  if(ed3Patch71(el,h))return;\n  el.innerHTML=h;\n  el.querySelectorAll('[data-k]').forEach(inp=>{\n")
i = s.index("    const fire=()=>{\n      const k=inp.dataset.k;\n      if(inp.dataset.i!==undefined){")
j = s.index("    inp.onchange=fire;\n    if(inp.type==='color')inp.oninput=fire;", i)
s = s[:i] + "    const fire=live=>{const a=ed3Value71(inp);if(a){if(live===true)a.live=true;ed3Send('set',a);}};\n" + s[j:]
sub("    inp.onchange=fire;\n    if(inp.type==='color')inp.oninput=fire;", "    inp.onchange=()=>fire();\n    if(inp.type==='color')inp.oninput=()=>fire(true);")
sub("    fr.onload=()=>{try{ed3Send('loadJSON',{json:JSON.parse(fr.result)});}", "    fr.onload=()=>{try{const j=JSON.parse(fr.result),why=ed3Scene71(j);if(why)return toast(why,4600);ed3Send('loadJSON',{json:j});}")
sub("    {t:'Export glTF (.gltf)',c:()=>ed3Send('exportGLTF')},\n", "    {t:'Export glTF (.gltf)',c:()=>ed3Send('exportGLTF')},\n    {t:'Export GLB, one file (.glb)',c:()=>ed3Send('glb71')},\n    {t:'Export for 3D printing (.stl)',c:()=>ed3Stl71()},\n")
sub("    {t:'Center',c:()=>ed3Send('center')},\n", "    {t:'Center',c:()=>ed3Send('center')},\n    {t:'Put on the ground',c:()=>ed3Send('ground')},\n    {t:'Ungroup',c:()=>ed3Send('ungroup71')},\n")
sub("    {t:'Focus selection   F',c:()=>ed3Send('focus')},\n", "    {t:'Focus selection   F',c:()=>ed3Send('focus')},\n    {t:'Show everything',c:()=>ed3Send('view71',{})},\n    {t:'From the front',c:()=>ed3Send('view71',{dir:'front'})},\n    {t:'From the side',c:()=>ed3Send('view71',{dir:'side'})},\n    {t:'From above',c:()=>ed3Send('view71',{dir:'top'})},\n    {t:'Toggle light and camera markers',c:()=>{ED3.marks71=ED3.marks71===false;ed3Send('helpers',{on:ED3.marks71});}},\n")
sub("""              <div id="ed3-props" class="ed3-pad"></div>
            </div>
""", """              <div id="ed3-props" class="ed3-pad"></div>
            </div>
            <div id="ed3-arr71" class="ed3-arr71"></div>
""")
sub("""id="ed3-hint">W move · E rotate · R scale · F focus · ⌘Z undo · click to select</div>""", """id="ed3-hint">W move · E rotate · R scale · F focus · ⌘Z undo · click to select</div>
              <div class="ed3-fail71" id="ed3-fail71" role="alert" hidden></div>""")
sub("  ED3_FRAME=$('#ed3-frame');if(!ED3_FRAME)return;\n", "  ED3_FRAME=$('#ed3-frame');if(!ED3_FRAME)return;\n  if(coarse43())$('#ed3-hint').textContent='Tap to select · drag to turn · two fingers to move and zoom';\n  ed3Arr71();\n")
sub("  for(const end=Date.now()+20000;!ED3_SAVE69.read;await new Promise(r=>setTimeout(r,100)))\n", "  for(const end=Date.now()+20000;!ED3_SAVE69.read;await new Promise(r=>setTimeout(r,100)))\n    if(ED3.dead71)throw new Error(ED3.dead71);\n    else ")
sub("    else     if(Date.now()>end)", "    else if(Date.now()>end)")
sub("    P3_ED3CB=flat=>{clearTimeout(t);P3_ED3CB=null;\n", "    P3_ED3CB=flat=>{clearTimeout(t);P3_ED3CB=null;\n      if(flat&&flat.why)return rej(new Error(flat.why));\n")
# the Godot export gave up after four seconds, less than the editor needs to open on a phone
sub("  ED3_DUMP_CB=done;\n  ed3Send('dump',{});\n  /* If the editor never answers, say so rather than leaving a button that did nothing. */\n  setTimeout(()=>{if(ED3_DUMP_CB===done){ED3_DUMP_CB=null;\n    toast('The editor did not answer — open the Editor sub-tab first',4000);}},4000);",
    "  ed3Read69().then(()=>{\n  ED3_DUMP_CB=done;\n  ed3Send('dump',{});\n  /* If the editor never answers, say so rather than leaving a button that did nothing. */\n  setTimeout(()=>{if(ED3_DUMP_CB===done){ED3_DUMP_CB=null;\n    toast('The editor did not answer — open the Editor sub-tab first',4000);}},8000);\n  }).catch(e=>toast('Could not export: '+(e&&e.message||e),5000));")

# ── Foundry ──
sub("""    if(!id1)throw new Error('the provider accepted the request but returned no task id');
""", """    if(!id1)throw new Error('the provider accepted the request but returned no task id');
    a3dJob71({id:id1,stage:'geometry',provider:P.id,spec,ts:nowISO()});   /* paid from here on */
""")
sub("  A3D_BUSY=spec;a3dRenderPanel();\n  const t0=Date.now();", "  if(A3D.job&&!confirm('The last model you ordered was not collected yet. Order another one and forget it?'))return;\n  A3D_BUSY=spec;A3D71.stop=false;a3dRenderPanel();\n  const t0=Date.now();")
i = s.index("      a3dStatus('Geometry done — starting the texture pass…',58);\n      const s2=P.submit(spec,'refine',id1);\n      const r2=")
j = s.index("    const url=P.glb(fin);\n    if(!url)throw new Error('finished, but no GLB came back'", i)
s = s[:i] + "      fin=await a3dTexture71(P,spec,id1,geo,id=>{taskId=id;});\n    }\n" + s[j:]
sub("    a3dStatus('');\n    toast('Saved “'+item.name+'” to the library — '+lxBytes(item.bytes)+\n      ', ready to place in the editor',5200);", "    a3dStatus('');a3dJob71(null);\n    if(!item.lost71)toast('Saved “'+item.name+'” to the library — '+lxBytes(item.bytes)+\n      ', ready to place in the editor',5200);")
sub("    a3dStatus('');\n    toast(P.label+': '+e.message,7000);", "    a3dStatus('');if(e.final71)a3dJob71(null);\n    toast(P.label+': '+e.message,7000);")
sub("    await new Promise(r=>setTimeout(r,i<3?4000:15000));\n    let j;", "    await a3dNap71(i<3?4000:15000);\n    if(A3D71.stop)throw a3dStopped71();\n    let j;")
sub("    catch(e){a3dStatus(what+': '+e.message,from);continue;}", "    catch(e){if(a3dFatal71(e.message))throw Object.assign(new Error(what+': '+e.message),{final71:/HTTP (404|410)\\b/.test(e.message)});\n      a3dStatus(what+': '+e.message,from);continue;}")
sub("    if(P.failed(body))throw new Error(what+' failed'+(P.why(body)?' — '+P.why(body):''));", "    if(P.failed(body))throw Object.assign(new Error(what+' failed'+(P.why(body)?' — '+P.why(body):'')),{final71:true});")
sub("  await a3dSave(id,{glb:'data:model/gltf-binary;base64,'+b64,thumb:res.thumb||'',spec:item.spec});", "  if(await a3dSave(id,{glb:'data:model/gltf-binary;base64,'+b64,thumb:res.thumb||'',spec:item.spec})===false)a3dNoRoom71(item,res.bytes);")
sub("    const box=$('#a3d-brief');if(box)box.value=text.trim();\n    a3dStatus('');\n    toast('Brief rewritten — read it before you spend credits on it',4200);", "    const box=$('#a3d-brief');if(box)box.value=text.trim();\n    const n71=a3dUse71(text.trim(),false);\n    a3dStatus('');\n    toast(n71?'Brief rewritten, and the form and surface fields above with it. Read them before you spend credits':'Brief rewritten, but it has no form or texture line to use, so your fields are unchanged',5200);")
sub("  a3dRenderLib();\n  a3dRenderRounds();\n}", "  a3dPanel71();\n  a3dRenderLib();\n  a3dRenderRounds();\n}")
sub("    const b=$('#a3d-brief');if(b)b.value=a3dBrief(draft());", "    const b=$('#a3d-brief');if(b)b.value=A3D71.brief=a3dBrief(draft());")
sub("    const b=$('#a3d-brief');if(b)b.value=a3dBrief(Object.assign({},spec,after));", "    const b=$('#a3d-brief');if(b)b.value=A3D71.brief=a3dBrief(Object.assign({},spec,after));")
sub("      The brief that gets sent — edit it if you want</summary>", "      The brief. Edit its subject, form or texture line and the fields above follow</summary>")
sub("""      <div id="a3d-bar" hidden style="height:100%;background:var(--acc);width:0%"></div></div>
""", """      <div id="a3d-bar" hidden style="height:100%;background:var(--acc);width:0%"></div></div>
    <div id="a3d-job71" style="margin-top:8px"></div>
""")
sub("b.onclick=()=>a3dForget(b.dataset.a3ddrop));", "b.onclick=()=>{const it=(A3D.items||[]).find(x=>x.id===b.dataset.a3ddrop);\n    if(confirm('Delete “'+((it&&it.name)||'this model')+'” from this browser? It was paid for, and this cannot be undone.'))a3dForget(b.dataset.a3ddrop);});")

# ── Image to 3D ──
sub("    const code=(acc.content||'').replace(/^```(?:js|javascript)?\\n?/m,'').replace(/```\\s*$/,'');\n    return{ok:true,code,cost:acc.cost||0};\n  }catch(e){spanEnd(span,null,e);return{ok:false,error:e.message};}\n}\nfunction i3Preview(code){",
    "    const code=i3Code71(acc.content);\n    if(!/\\bbuild\\b/.test(code))return{ok:false,error:'the model answered without any model code. Try again, or choose another builder model in Settings'};\n    return{ok:true,code,cost:acc.cost||0};\n  }catch(e){spanEnd(span,null,e);return{ok:false,error:e.message};}\n}\nfunction i3Preview(code){")
sub("""function i3Preview(code){
  return `<!doctype html><html><head><meta charset="utf-8">""", """function i3Preview(code){
  return `<!doctype html><html><head><meta charset="utf-8">${I3_SAY71}""")
sub("    if(file)dataUrl=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(file);});\n    const r=await imageToThree(", "    if(file)try{dataUrl=await i3Photo71(file);}\n      catch(e){$('#i3-go').disabled=false;$('#i3-out').innerHTML='<p class=\"help\">That picture could not be opened: '+esc(e.message)+'. Try a JPEG or PNG.</p>';return;}\n    const r=await imageToThree(")

# ── Spline ──
sub("  const t0=Date.now();\n  try{\n    /* Imported on demand rather than at boot", "  const t0=Date.now(),mine71=++SPL71;\n  try{\n    /* Imported on demand rather than at boot")
sub("    if(!SPL_MOD)SPL_MOD=await import(SPL_RUNTIME);\n", "    if(!SPL_MOD)SPL_MOD=await import(SPL_RUNTIME);\n    if(mine71!==SPL71)return null;\n")
sub("    await SPL_APP.load(n.url);\n", "    await SPL_APP.load(n.url);\n    if(mine71!==SPL71)return null;\n")
sub("    const m=String(e&&e.message||e);\n    SPL_STATE={status:'error',objects:[],ms:Date.now()-t0,", "    if(mine71!==SPL71)return null;\n    const m=String(e&&e.message||e);\n    SPL_STATE={status:'error',objects:[],ms:Date.now()-t0,")
sub("  if(live&&st.status==='ready'&&stage){stage.innerHTML='';stage.appendChild(live);}\n", "  if(live&&st.status==='ready'&&stage){stage.innerHTML='';stage.appendChild(live);}\n  if(st.status==='ready')splWatch71();\n")

# ── Viz and the Brain map, which share a renderer ──
sub("""  const onClick=()=>{
    if(!hovered)return;
    const u=hovered.userData;""", """  const onClick=e=>{
    /* pass 71: a finger never hovers, so look at what is under the tap itself. It opened whatever was in the middle */
    if(tapped71)return;
    onMove(e);ray.setFromCamera(ptr,cam);const hit71=ray.intersectObjects(meshes,false)[0];
    if(!hit71)return;
    const u=hit71.object.userData;""")
sub("  let drag=false,lx=0,ly=0;\n  const dn=e=>{drag=true;lx=e.clientX;ly=e.clientY;MAP3D.auto=false;};", "  let drag=false,lx=0,ly=0,tapped71=0;   // tapped71: this press has turned the map, so its click opens nothing\n  const dn=e=>{drag=true;tapped71=0;sx71=lx=e.clientX;sy71=ly=e.clientY;MAP3D.auto=false;};let sx71=0,sy71=0;")
sub("  const mv=e=>{if(!drag)return;MAP3D.rotY+=(e.clientX-lx)*0.006;", "  const mv=e=>{if(!drag)return;if(Math.hypot(e.clientX-sx71,e.clientY-sy71)>8)tapped71=1;MAP3D.rotY+=(e.clientX-lx)*0.006;")
sub("  const g=vizBuild(source||VIZ.source);\n  VIZ.graph=g;", "  const g=vizBuild(source||VIZ.source),mine71=VIZ.run71=(VIZ.run71||0)+1;\n  VIZ.graph=g;")
sub("?await loadThree():null;\n  /* Both renderers own", "?await loadThree():null;\n  if(mine71!==VIZ.run71||(hostSel||'#viz-canvas')==='#viz-canvas'&&currentView()!=='viz')return;   /* pass 71: another source was picked, or the tab was left, while three.js loaded. That drawing could never be stopped */\n  /* Both renderers own")

# ── 3D Printer ──
sub("  const save=()=>IDB.set('print3d:project',project).catch(()=>toast('Could not save the 3D print project (storage is full)',4000));", "  let said71=0;const unsaved71=t=>{if(Date.now()-said71>20000){said71=Date.now();toast(t,6000);}};\n  const save=()=>IDB.set('print3d:project',project).then(ok=>{if(ok===false)unsaved71('Could not save the 3D print project: this browser has no room. Download the 3MF to keep it');});")
sub("      const v=await IDB.get('print3d:project',null);\n", "      const v=await IDB.getStrict('print3d:project');   /* pass 71: a failed read is not an empty project, or the next change would be saved over it */\n")
sub("      await IDB.set('print3d:mesh:'+rec.id,m);meshes.set(", "      if(await IDB.set('print3d:mesh:'+rec.id,m)===false)unsaved71('“'+rec.name+'” is here until you close the page, but this browser has no room to keep it. Download the 3MF');\n      meshes.set(")
sub("v[a.componentType]" if False else "get={5121:'getUint8',5123:'getUint16',5125:'getUint32',5126:'getFloat32'}[a.componentType];\n", "get={5120:'getInt8',5121:'getUint8',5122:'getInt16',5123:'getUint16',5125:'getUint32',5126:'getFloat32'}[a.componentType];\n    const unit71=a.normalized?{5120:127,5121:255,5122:32767,5123:65535}[a.componentType]||1:1;   /* pass 71: small models often store positions as whole numbers */\n")
sub("cs={5121:1,5123:2,5125:4,5126:4}[a.componentType]", "cs={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4}[a.componentType]")
sub("out.push(v[get](start+k*stride+c*cs,true));", "out.push(Math.max(-1e30,v[get](start+k*stride+c*cs,true)/unit71));")
sub("slice(0,v.length/3);for(const q of idx)I.push(base+q);}", "slice(0,v.length/3);\n      /* a mirrored part (negative scale) is inside out unless its triangles are turned round */\n      const det71=w[0]*(w[5]*w[10]-w[9]*w[6])-w[4]*(w[1]*w[10]-w[9]*w[2])+w[8]*(w[1]*w[6]-w[5]*w[2]),o71=det71<0?[0,2,1]:[0,1,2];\n      for(let q=0;q+2<idx.length;q+=3)for(const t of o71)I.push(base+idx[q+t]);}")

# ── self-test ──
before(CASES, r"""  add({id:'editor-draws-when-changed',sub:'rendering',uses:['ed3Kit71','ed3Doc'],
    what:'the 3D editor draws a picture when something changed or the view turns, and about twice a second otherwise',
    run:()=>{const k=g.ed3Kit71({Vector3:class{}},{renderer:{domElement:document.createElement('canvas')}});
      return [k.due(1000,false),k.due(1016,false),k.due(1033,true),k.due(1050,false),k.due(1600,false),/if\(!K71\.due\(now,/.test(g.ed3Doc())].join();},expect:v=>v==='true,false,true,false,true,true',
    antiWhat:'and right after a command it draws every frame',
    anti:()=>{const k=g.ed3Kit71({Vector3:class{}},{renderer:{domElement:document.createElement('canvas')}});k.wake(1e7);const t=performance.now();return k.due(t,false)&&k.due(t+1,false)&&!k.calm(t+1);},antiExpect:v=>v===true});
  add({id:'exported-page-holds-any-name',sub:'wiring',uses:['ed3Kit71','ed3Doc'],
    what:'an object called like a closing script tag cannot break the page the editor exports',
    run:()=>{const k=g.ed3Kit71({Vector3:class{}},{renderer:{domElement:document.createElement('canvas')}}),t=k.inScript({n:'<\/script><b>'});return !t.includes('<')&&JSON.parse(t).n==='<\/script><b>'&&/K71\.inScript\(/.test(g.ed3Doc());},expect:v=>v===true,
    antiWhat:'and ordinary names stay as they are',anti:()=>g.ed3Kit71({Vector3:class{}},{renderer:{domElement:document.createElement('canvas')}}).inScript({n:'Big tree'}),antiExpect:v=>v==='{"n":"Big tree"}'});
  add({id:'editor-says-why',sub:'wiring',uses:['ed3Why71','ed3Doc'],
    what:'when the 3D library does not load, or the browser has no 3D graphics, the editor says which and what to do',
    run:()=>[/unpkg\.com.*connection/.test(g.ed3Why71('lib')),/WebGL/.test(g.ed3Why71('THREE.WebGLRenderer: Error creating WebGL context.')),/memory/.test(g.ed3Why71('lost')),/dead71/.test(g.ed3Doc())].join(),expect:v=>v==='true,true,true,true',
    antiWhat:'and another fault is not blamed on the connection',anti:()=>g.ed3Why71('x is not defined'),antiExpect:v=>/x is not defined/.test(v)&&!/connection|WebGL/.test(v)});
  add({id:'editor-field-stays',sub:'wiring',uses:['ed3Patch71','ed3Fill71'],
    what:'after a change the property fields get new values and stay the same fields, so the keyboard and the colour picker stay open',
    run:()=>{const e=document.createElement('div'),h=(v,c)=>'<input type="number" step="1" value="'+v+'" data-k="a"><input type="checkbox" '+(c?'checked':'')+' data-k="b">';g.ed3Patch71(e,h(1,true));e.innerHTML=h(1,true);const i=e.firstChild;
      const same=g.ed3Patch71(e,h(2,false));return [same,e.firstChild===i,i.value,e.lastChild.checked].join();},expect:v=>v==='true,true,2,false',
    antiWhat:'and another kind of object gets its own fields',
    anti:()=>{const e=document.createElement('div');const a='<input type="number" value="1" data-k="a">';g.ed3Patch71(e,a);e.innerHTML=a;return g.ed3Patch71(e,a+'<input type="number" value="1" data-k="c">');},antiExpect:v=>v===false});
  add({id:'editor-number-checked',sub:'wiring',uses:['ed3Value71'],
    what:'an emptied number field changes nothing and shows its old value again',
    run:()=>{const i=document.createElement('input');i.type='number';i.defaultValue='3';i.dataset.k='scale';i.dataset.i='1';i.value='';const v=g.ed3Value71(i);return v===null&&i.value==='3';},expect:v=>v===true,
    antiWhat:'and a typed one changes only its own axis',anti:()=>{const i=document.createElement('input');i.type='number';i.dataset.k='rotation';i.dataset.i='1';i.value='180';const v=g.ed3Value71(i);return v.i+','+v.value.toFixed(3);},antiExpect:v=>v==='1,3.142'});
  add({id:'inside-itself-not-offered',sub:'wiring',uses:['ed3Others71'],
    what:'the editor does not offer to put an object inside itself or inside its own parts',
    run:()=>g.ed3Others71([{uuid:'a',name:'A',children:[{uuid:'b',name:'B',children:[]}]},{uuid:'c',name:'C',children:[]}],'a').map(x=>x[0]).join(),expect:v=>v==='c',
    antiWhat:'and everything else is there',anti:()=>g.ed3Others71([{uuid:'a',name:'A',children:[{uuid:'b',name:'B',children:[]}]},{uuid:'c',name:'C',children:[]}],'c').map(x=>x[0]).join(),antiExpect:v=>v==='a,b'});
  add({id:'scene-file-checked',sub:'wiring',uses:['ed3Scene71'],
    what:'a file that is not a scene is refused in words',
    run:()=>!!g.ed3Scene71({hello:1})&&!!g.ed3Scene71([])&&/Import model/.test(g.ed3Scene71({asset:{},nodes:[]})),expect:v=>v===true,
    antiWhat:'and a saved scene opens',anti:()=>g.ed3Scene71({object:{type:'Scene'}}),antiExpect:v=>v===''});
  add({id:'foundry-brief-is-sent',sub:'wiring',uses:['a3dRead71','a3dBrief'],
    what:'the lines you change in the Foundry brief are the ones that are sent',
    run:()=>{const r=g.a3dRead71('**SUBJECT:** brass helmet\nPASS 1\n  form: tall and thin\n  texture brief: green rust');return r.subject+'|'+r.form+'|'+r.texture;},expect:v=>v==='brass helmet|tall and thin|green rust',
    antiWhat:'and the filler of an empty brief is not taken for a wish',anti:()=>Object.keys(g.a3dRead71(g.a3dBrief({preset:'gameprop'}))).length,antiExpect:v=>v===0});
  add({id:'foundry-stops-asking',sub:'wiring',uses:['a3dFatal71'],
    what:'the Foundry stops asking about an order the provider refuses',
    run:()=>['HTTP 401 no','HTTP 404','HTTP 410'].every(g.a3dFatal71),expect:v=>v===true,
    antiWhat:'and keeps trying through a dropped connection or a busy server',anti:()=>['Failed to fetch','HTTP 429','HTTP 503'].some(g.a3dFatal71),antiExpect:v=>v===false});
  add({id:'model-code-alone',sub:'wiring',uses:['i3Code71'],
    what:'Image to 3D takes the code out of an answer with words around it',
    run:()=>g.i3Code71('Here you go:\n```js\nimport * as THREE from "three";\nfunction build(THREE){return 1;}\n```\nEnjoy!'),expect:v=>v==='function build(THREE){return 1;}',
    antiWhat:'and leaves plain code as written',anti:()=>g.i3Code71('function build(THREE){\n  return 2;\n}'),antiExpect:v=>v==='function build(THREE){\n  return 2;\n}'});
  add({id:'mirrored-part-right-way-out',sub:'print',uses:['p3ParseGLTF'],
    what:'a part that was mirrored in the modelling program is printed the right way out, also when its points are whole numbers',
    run:()=>{const f=s=>{const P=new Int16Array([0,0,0,0, 32767,0,0,0, 0,32767,0,0, 0,0,32767,0]),I=new Uint8Array([0,2,1,0,1,3,0,3,2,1,2,3]),b=new Uint8Array(44);b.set(new Uint8Array(P.buffer));b.set(I,32);
        const j={asset:{version:'2.0'},buffers:[{byteLength:44,uri:'data:;base64,'+btoa(String.fromCharCode(...b))}],bufferViews:[{buffer:0,byteLength:32,byteStride:8},{buffer:0,byteOffset:32,byteLength:12}],
          accessors:[{bufferView:0,componentType:5122,normalized:true,count:4,type:'VEC3'},{bufferView:1,componentType:5121,count:12,type:'SCALAR'}],meshes:[{primitives:[{attributes:{POSITION:0},indices:1}]}],nodes:[{mesh:0,scale:s}],scenes:[{nodes:[0]}]};
        const m=g.p3ParseGLTF(new TextEncoder().encode(JSON.stringify(j)).buffer),p=m.positions,i=m.indices;let v=0;for(let k=0;k<i.length;k+=3){const a=i[k]*3,c=i[k+1]*3,d=i[k+2]*3;v+=p[a]*(p[c+1]*p[d+2]-p[c+2]*p[d+1])+p[a+1]*(p[c+2]*p[d]-p[c]*p[d+2])+p[a+2]*(p[c]*p[d+1]-p[c+1]*p[d]);}return +(v/6).toFixed(3);};
      return f([1,1,1])+','+f([-1,1,1]);},expect:v=>v==='0.167,0.167',
    antiWhat:'and a file with no model in it is refused',anti:()=>{try{g.p3ParseGLTF(new TextEncoder().encode('{"asset":{}}').buffer);return 'read';}catch(e){return e.message;}},antiExpect:v=>v==='no meshes in this file'});
""")
after(SAB, r"""  {id:'editor-always-drawing',export:'ed3Kit71',why:'a still 3D scene drains the phone battery',broken:()=>{const real=ed3Kit71;return (T,E)=>Object.assign(real(T,E),{due:()=>true});}},
  {id:'exported-page-breaks',export:'ed3Kit71',why:'an object name can break or take over the exported page',broken:()=>{const real=ed3Kit71;return (T,E)=>Object.assign(real(T,E),{inScript:JSON.stringify});}},
  {id:'editor-blank-without-a-word',export:'ed3Why71',why:'the editor is an empty dark box and nothing says why',broken:()=>()=>''},
  {id:'editor-field-taken-away',export:'ed3Patch71',why:'the keyboard closes after every number you type',broken:()=>()=>false},
  {id:'editor-empty-number-sent',export:'ed3Value71',why:'clearing a field makes the object vanish',broken:()=>i=>({key:i.dataset.k,i:+i.dataset.i,value:parseFloat(i.value)||0})},
  {id:'object-inside-itself',export:'ed3Others71',why:'the list offers places an object cannot go',broken:()=>{const real=ed3Others71;return t=>real(t,'');}},
  {id:'any-file-is-a-scene',export:'ed3Scene71',why:'a wrong file ends in a code error',broken:()=>()=>''},
  {id:'foundry-brief-ignored',export:'a3dRead71',why:'you edit the brief and pay for something else',broken:()=>()=>({})},
  {id:'foundry-asks-for-an-hour',export:'a3dFatal71',why:'the Foundry is blocked for an hour by a wrong key',broken:()=>()=>false},
  {id:'model-words-in-code',export:'i3Code71',why:'a polite answer gives an empty dark preview',broken:()=>t=>t.replace(/^```(?:js|javascript)?\n?/m,'').replace(/```\s*$/,'')},
  {id:'mirrored-part-inside-out',export:'p3ParseGLTF',why:'half of a symmetric model is called broken',broken:()=>{const real=p3ParseGLTF;return b=>{const m=real(b);return m.positions.some(v=>v<0)&&/"scale":\[-1/.test(new TextDecoder().decode(b))?{positions:m.positions,indices:m.indices.slice().reverse()}:m;};}},
""")
sub("    tk71Dark,tk71Twin,", "    "+part('exports.txt').strip()+",\n    tk71Dark,tk71Twin,")
