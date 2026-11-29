# Pass 48, second half (G10–G13): read by apply48.py with exec() just before the exports line.

# ── G11. free web tools in the catalogue and the dispatcher ──────────────────────────────────────────────────────────
rep("""  if(typeof READER36!=='undefined'&&READER36.on)
    out.push({name:'read_web_page',description:'Read a public web page as clean Markdown (title, text, links) — far fewer tokens than raw HTML. '+
      'Input: {"url":"https://…"}.',schema:{type:'object',properties:{url:{type:'string'}},required:['url']},source:'reader'});""",
"""  /* pass 48: search, paged reading and grep, free and keyless, for every model (local ones included) */
  if(typeof READER36!=='undefined'&&READER36.on)web48Tools().forEach(t=>out.push(t));""")
rep("    else if(spec.source==='reader')  result=await readerFetch((args||{}).url);",
    "    else if(spec.source==='reader')  result=await readerFetch((args||{}).url);\n    else if(spec.source==='web48')   result=await web48Call(name,args||{});")
EXPORTS+=['web48ParseResults','web48Unwrap','web48Slice','web48Grep','web48Search','web48Read','web48Find','web48Tools','get WEB48(){return WEB48}']

# ── G10. tool calls written as XML ────────────────────────────────────────────────────────────────────────────────────
rep("""  while((m=tag.exec(s))){const i=m[2].indexOf('{');add(tc41Norm(tc41Json(i>=0?tc41Obj(m[2],i)||m[2]:m[2])),'xml');}""",
"""  while((m=tag.exec(s))){const i=m[2].indexOf('{');add(tc41Norm(tc41Json(i>=0?tc41Obj(m[2],i)||m[2]:m[2])),'xml');}
  tc48Xml(s,n=>spec(tc41Resolve(n,names))).forEach(c=>add(c,'xml-fn'));   /* pass 48: <function name=…><param name=…>, <invoke>, <function=…> */""")
rep("  if(/===USE TOOL===|<tool_call>|<function_call>|<\\|call\\|>|to=functions\\./i.test(s))return true;",
    "  if(/===USE TOOL===|<tool_call>|<function_call>|<\\|call\\|>|to=functions\\.|<function[\\s=]|<invoke\\s/i.test(s))return true;")
EXPORTS+=['tc48Params','tc48Xml']

# ── G12. one context window for local models ──────────────────────────────────────────────────────────────────────────
rep("  stallSeconds:45,\n  preflight:true,\n};","  stallSeconds:45,\n  preflight:true,\n  ctxWindow:32768,     // pass 48: the window local models get (made real for Ollama by ctx48Ensure)\n  ctxAuto:true,\n};")
rep("  // 1. silent context overflow — the one that lies to you\n  const known=LOCAL_CTX[model]||{};",
    "  // 1. silent context overflow — the one that lies to you\n  const known=ctx48Known(LOCAL_CTX[model]);   /* pass 48: the old probe's \"lost at 2000\" no longer counts */")
rep("{g.LOCAL_CTX['gauntlet/probe']={measured:4000,firstBad:8000,ts:Date.now()};","{g.LOCAL_CTX['gauntlet/probe']={measured:4000,firstBad:8000,v:48,ts:Date.now()};",2)
rep("let GG47=Object.assign({ctx:4096,","let GG47=Object.assign({ctx:8192,")
rep("[2048,4096,8192,16384].map(c=>`<option value=\"${c}\"${+GG47.ctx===c?' selected':''}>${c} tokens</option>`)",
    "[2048,4096,8192,16384,32768].map(c=>`<option value=\"${c}\"${+GG47.ctx===c?' selected':''}>${c} tokens</option>`)")
EXPORTS+=['ctx48Known','ctx48NumCtx','ctx48Decide','ctx48Ensure','ctx48Want','ctx48SetRender']

# ── G13. models chosen from disk load: blob: and data: are not covered by `*` in connect-src ─────────────────────────
rep("""  "style-src 'self' 'unsafe-inline'; font-src 'self' data:; connect-src *; "+""",
    """  "style-src 'self' 'unsafe-inline'; font-src 'self' data:; connect-src * blob: data:; "+""")

# ── G13. own 3D models load: bytes, not URLs, in the editor; every listed format; many files at once ───────────────────
rep("import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';\n",
"""import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
/* pass 48: models arrive as bytes and are parsed here, so no fetch of a data: or blob: address is needed for the file
   itself (the app's CSP refused both, and every model chosen from disk failed with "Failed to fetch"). */
const gltf48=new GLTFLoader();
try{const dl=new DRACOLoader();dl.setDecoderPath('https://unpkg.com/three@0.160.0/examples/jsm/libs/draco/gltf/');gltf48.setDRACOLoader(dl);}catch(e){}
try{gltf48.setMeshoptDecoder(MeshoptDecoder);}catch(e){}
function bin48(dataUrl){const s=String(dataUrl||''),b=atob(s.slice(s.indexOf(',')+1)),u=new Uint8Array(b.length);for(let k=0;k<b.length;k++)u[k]=b.charCodeAt(k);return u.buffer;}
function load48(name,buf,ok,bad){
  const ext=String(name).toLowerCase().split('.').pop();
  try{
    if(ext==='glb'||ext==='gltf')gltf48.parse(buf,'',g=>{const o=g.scene;o.animations=g.animations||[];ok(o);},e=>bad(e));
    else if(ext==='obj')ok(new OBJLoader().parse(new TextDecoder().decode(buf)));
    else if(ext==='fbx')ok(new FBXLoader().parse(buf,''));
    else if(ext==='stl'){const g=new STLLoader().parse(buf);if(!g.attributes.normal)g.computeVertexNormals();
      ok(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:g.hasColors?0xffffff:0xb8bcc8,vertexColors:!!g.hasColors,metalness:0.1,roughness:0.7})));}
    else if(ext==='json')new THREE.ObjectLoader().parse(JSON.parse(new TextDecoder().decode(buf)),ok);
    else bad(new Error('unsupported file type: .'+ext));
  }catch(e){bad(e);}
}
/* An import stands on the ground to the right of what is already there, and the view frames everything, so several
   models chosen at once are side by side and visible instead of stacked under the gizmo at the origin. */
const user48=()=>scene.children.filter(o=>!isSystem(o)&&o!==tcHelper&&o!==box);
function lay48(obj){
  const bb=new THREE.Box3().setFromObject(obj);if(bb.isEmpty())return;
  let right=null;user48().forEach(o=>{const ob=new THREE.Box3().setFromObject(o);if(!ob.isEmpty())right=right==null?ob.max.x:Math.max(right,ob.max.x);});
  const sz=bb.getSize(new THREE.Vector3()),c=bb.getCenter(new THREE.Vector3());
  obj.position.y-=bb.min.y;obj.position.z-=c.z;
  obj.position.x+=right==null?-c.x:right+Math.max(0.2,sz.x*0.25)-bb.min.x;
}
function frame48(){
  const bb=new THREE.Box3();user48().forEach(o=>bb.expandByObject(o));if(bb.isEmpty())return;
  const c=bb.getCenter(new THREE.Vector3()),sz=bb.getSize(new THREE.Vector3()),r=Math.max(sz.x,sz.y,sz.z,0.5);
  orbit.target.copy(c);camera.position.copy(c).add(new THREE.Vector3(r*0.15,r*0.35,r*1.25));
  camera.near=Math.max(0.001,r/1000);camera.far=Math.max(2000,r*50);camera.updateProjectionMatrix();
}
function get48(a,then){
  if(a.buf)return then(a.buf);
  if(String(a.dataUrl||'').startsWith('data:'))return then(bin48(a.dataUrl));
  fetch(a.dataUrl).then(r=>r.arrayBuffer()).then(then).catch(e=>post('err','could not read '+a.name+': '+(e&&e.message||e)));
}
""")
between("    else if(cmd==='import'){\n      const {name,dataUrl}=a;","    else if(cmd==='play'){",
"""    else if(cmd==='import'){
      const name=String(a.name||'model');
      const done=obj=>{obj.name=name.replace(/[.][^.]+$/,'');lay48(obj);addObject(obj);frame48();};
      get48(a,buf=>load48(name,buf,done,e=>post('err','could not load '+name+': '+(e&&e.message||e))));}
""")
between("    [...files].forEach(f=>{\n      const fr=new FileReader();\n      fr.onload=()=>{\n        const url=fr.result;","    return;\n  }\n  const kind=(e.dataTransfer",
"""    [...files].forEach(f=>{
      const done=obj=>{obj.name=f.name.replace(/[.][^.]+$/,'');placeAt(obj,pt);addObject(obj);};
      f.arrayBuffer().then(buf=>load48(f.name,buf,done,er=>post('err','could not load '+f.name+': '+(er&&er.message||er))))
        .catch(er=>post('err','could not read '+f.name+': '+(er&&er.message||er)));
    });
""")
# the page side: bytes, no size-crushing base64, every chosen file
rep("""  if(file.size>60e6){
    ed3Log('err',file.name+' is '+(file.size/1e6).toFixed(0)+'MB — too large to hold in the browser.');
    toast('That file is too big (over 60MB)',3400);
    return;
  }""","""  if(file.size>600e6){
    ed3Log('err',file.name+' is '+(file.size/1e6).toFixed(0)+'MB — more than a browser tab can hold as a scene.');
    toast('That file is too big (over 600MB)',3400);
    return;
  }
  if(file.size>150e6)ed3Log('warn',file.name+' is '+(file.size/1e6).toFixed(0)+'MB; it may take a while and a lot of memory.');""")
rep("""  r.onload=()=>{
    ed3Send('import',{name:file.name,dataUrl:String(r.result)});""","""  r.onload=()=>{
    ed3Send('import',{name:file.name,buf:r.result});   /* pass 48: bytes, parsed in the frame; no data: URL to fetch */""")
rep("  r.onerror=()=>ed3Log('err','could not read '+file.name);\n  r.readAsDataURL(file);",
    "  r.onerror=()=>ed3Log('err','could not read '+file.name);\n  r.readAsArrayBuffer(file);")
rep("""  i.accept='.gltf,.glb,.obj';
  i.onchange=()=>{const f=i.files[0];if(!f)return;
    const fr=new FileReader();
    fr.onload=()=>ed3Send('import',{name:f.name,dataUrl:fr.result});
    fr.readAsDataURL(f);};""","""  i.accept=ED3_FORMATS.map(f=>'.'+f.ext).join(',');i.multiple=true;
  i.onchange=()=>[...(i.files||[])].forEach(ed3ImportFile);""")
rep("""    i.accept=ED3_FORMATS.map(f=>'.'+f.ext).join(',');
    i.onchange=()=>ed3ImportFile(i.files[0]);""","""    i.accept=ED3_FORMATS.map(f=>'.'+f.ext).join(',');i.multiple=true;
    i.onchange=()=>[...(i.files||[])].forEach(ed3ImportFile);""")
rep("      [...(e.dataTransfer.files||[])].slice(0,4).forEach(ed3ImportFile);};","      [...(e.dataTransfer.files||[])].slice(0,40).forEach(ed3ImportFile);};")
# PlayCanvas picks the parser from the file name; a blob: address has none
rep("    const asset=new pc.Asset(PCV.name,'container',{url:src});","    const asset=new pc.Asset(PCV.name,'container',{url:src,filename:PCV.name});")


# Kimi (and most generated) models are fully metallic PBR; metal shows only reflections, and the editor had nothing to reflect,
# so they rendered black. A neutral studio environment (three's RoomEnvironment) lights them as any glTF viewer does.
rep("import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';\n",
    "import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';\nimport { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';\n")
rep("renderer.shadowMap.enabled=true;\ndocument.body.appendChild(renderer.domElement);\n",
    "renderer.shadowMap.enabled=true;\ndocument.body.appendChild(renderer.domElement);\n"
    "try{scene.environment=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),0.04).texture;}catch(e){}   /* pass 48: metal needs something to reflect */\n"
    "const json48=()=>{const e=scene.environment;scene.environment=null;try{return scene.toJSON();}finally{scene.environment=e;}};   /* exports stay as they were */\n")
rep("const out={...scene.toJSON()};","const out={...json48()};")
rep("const json=JSON.stringify(stripSystem(scene.toJSON()));","const json=JSON.stringify(stripSystem(json48()));")

# read_web_page now comes from the keyless web tools (source web48); the reader case follows it
rep("g.toolCatalog().some(t=>t.name==='read_web_page'&&t.source==='reader')].join(','),",
    "g.toolCatalog().some(t=>t.name==='read_web_page'&&t.source==='web48')].join(','),")
