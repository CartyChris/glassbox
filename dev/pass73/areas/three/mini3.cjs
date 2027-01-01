// A small stand-in for three.js (positions, turns, sizes, boxes, rays against boxes) so the editor frame's own code can run without WebGL.
let N=0;const uid=()=>'u'+(++N);
class Vector2{constructor(x=0,y=0){this.x=x;this.y=y;}}
class Vector3{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}
  set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}copy(v){return this.set(v.x,v.y,v.z);}clone(){return new Vector3(this.x,this.y,this.z);}
  add(v){return this.set(this.x+v.x,this.y+v.y,this.z+v.z);}sub(v){return this.set(this.x-v.x,this.y-v.y,this.z-v.z);}
  multiplyScalar(s){return this.set(this.x*s,this.y*s,this.z*s);}setScalar(s){return this.set(s,s,s);}length(){return Math.hypot(this.x,this.y,this.z);}
  normalize(){return this.multiplyScalar(1/(this.length()||1));}distanceTo(v){return Math.hypot(this.x-v.x,this.y-v.y,this.z-v.z);}
  equals(v){return v.x===this.x&&v.y===this.y&&v.z===this.z;}toArray(){return [this.x,this.y,this.z];}fromArray(a){return this.set(a[0],a[1],a[2]);}
  applyMatrix4(m){const e=m.e,{x,y,z}=this,w=1/(e[3]*x+e[7]*y+e[11]*z+e[15]);return this.set((e[0]*x+e[4]*y+e[8]*z+e[12])*w,(e[1]*x+e[5]*y+e[9]*z+e[13])*w,(e[2]*x+e[6]*y+e[10]*z+e[14])*w);}
  project(){return this.set(this.x/10,this.y/10,0);}setFromMatrixPosition(m){return this.set(m.e[12],m.e[13],m.e[14]);}fromBufferAttribute(a,i){return this.set(a.array[i*3],a.array[i*3+1],a.array[i*3+2]);}}
class Quaternion{constructor(x=0,y=0,z=0,w=1){this.x=x;this.y=y;this.z=z;this.w=w;this.on=null;}
  set(x,y,z,w){this.x=x;this.y=y;this.z=z;this.w=w;if(this.on)this.on();return this;}copy(q){return this.set(q.x,q.y,q.z,q.w);}clone(){return new Quaternion(this.x,this.y,this.z,this.w);}
  multiply(b){return this.mul(this,b);}premultiply(a){return this.mul(a,this);}
  mul(a,b){return this.set(a.x*b.w+a.w*b.x+a.y*b.z-a.z*b.y,a.y*b.w+a.w*b.y+a.z*b.x-a.x*b.z,a.z*b.w+a.w*b.z+a.x*b.y-a.y*b.x,a.w*b.w-a.x*b.x-a.y*b.y-a.z*b.z);}
  invert(){return this.set(-this.x,-this.y,-this.z,this.w);}setFromAxisAngle(v,t){const s=Math.sin(t/2);return this.set(v.x*s,v.y*s,v.z*s,Math.cos(t/2));}
  setFromEuler(e){const c=Math.cos,s=Math.sin,a=c(e.x/2),b=c(e.y/2),d=c(e.z/2),f=s(e.x/2),g=s(e.y/2),h=s(e.z/2);return this.set(f*b*d+a*g*h,a*g*d-f*b*h,a*b*h+f*g*d,a*b*d-f*g*h);}}
class Euler{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;this.on=null;}
  set(x,y,z){this.x=x;this.y=y;this.z=z;if(this.on)this.on();return this;}copy(e){return this.set(e.x,e.y,e.z);}clone(){return new Euler(this.x,this.y,this.z);}toArray(){return [this.x,this.y,this.z,'XYZ'];}
  setFromQuaternion(q){const m=new Matrix4().compose(new Vector3(),q,new Vector3(1,1,1)).e,y=Math.asin(Math.max(-1,Math.min(1,m[8])));
    if(Math.abs(m[8])<0.9999999){this.x=Math.atan2(-m[9],m[10]);this.z=Math.atan2(-m[4],m[0]);}else{this.x=Math.atan2(m[6],m[5]);this.z=0;}this.y=y;return this;}}
class Matrix4{constructor(){this.e=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];}get elements(){return this.e;}
  copy(m){this.e=m.e.slice();return this;}clone(){return new Matrix4().copy(this);}
  compose(p,q,s){const {x,y,z,w}=q;this.e=[(1-2*(y*y+z*z))*s.x,2*(x*y+z*w)*s.x,2*(x*z-y*w)*s.x,0,2*(x*y-z*w)*s.y,(1-2*(x*x+z*z))*s.y,2*(y*z+x*w)*s.y,0,2*(x*z+y*w)*s.z,2*(y*z-x*w)*s.z,(1-2*(x*x+y*y))*s.z,0,p.x,p.y,p.z,1];return this;}
  multiply(b){return this.mul(this,b);}premultiply(a){return this.mul(a,this);}
  mul(a,b){const r=new Array(16).fill(0);for(let c=0;c<4;c++)for(let w=0;w<4;w++)for(let k=0;k<4;k++)r[c*4+w]+=a.e[k*4+w]*b.e[c*4+k];this.e=r;return this;}
  determinant(){const e=this.e;return e[0]*(e[5]*e[10]-e[9]*e[6])-e[4]*(e[1]*e[10]-e[9]*e[2])+e[8]*(e[1]*e[6]-e[5]*e[2]);}
  invert(){const e=this.e,d=this.determinant(),i=[e[5]*e[10]-e[9]*e[6],e[9]*e[2]-e[1]*e[10],e[1]*e[6]-e[5]*e[2],e[8]*e[6]-e[4]*e[10],e[0]*e[10]-e[8]*e[2],e[4]*e[2]-e[0]*e[6],e[4]*e[9]-e[8]*e[5],e[8]*e[1]-e[0]*e[9],e[0]*e[5]-e[4]*e[1]].map(v=>v/d);
    const t=[0,1,2].map(r=>-(i[r]*e[12]+i[3+r]*e[13]+i[6+r]*e[14]));this.e=[i[0],i[1],i[2],0,i[3],i[4],i[5],0,i[6],i[7],i[8],0,t[0],t[1],t[2],1];return this;}
  decompose(p,q,s){const e=this.e;let a=Math.hypot(e[0],e[1],e[2]),b=Math.hypot(e[4],e[5],e[6]),c=Math.hypot(e[8],e[9],e[10]);if(this.determinant()<0)a=-a;p.set(e[12],e[13],e[14]);s.set(a,b,c);
    const m=[e[0]/a,e[1]/a,e[2]/a,e[4]/b,e[5]/b,e[6]/b,e[8]/c,e[9]/c,e[10]/c],t=m[0]+m[4]+m[8];let k;
    if(t>0){k=0.5/Math.sqrt(t+1);q.set((m[5]-m[7])*k,(m[6]-m[2])*k,(m[1]-m[3])*k,0.25/k);}
    else if(m[0]>m[4]&&m[0]>m[8]){k=2*Math.sqrt(1+m[0]-m[4]-m[8]);q.set(0.25*k,(m[3]+m[1])/k,(m[6]+m[2])/k,(m[5]-m[7])/k);}
    else if(m[4]>m[8]){k=2*Math.sqrt(1+m[4]-m[0]-m[8]);q.set((m[3]+m[1])/k,0.25*k,(m[7]+m[5])/k,(m[6]-m[2])/k);}
    else{k=2*Math.sqrt(1+m[8]-m[0]-m[4]);q.set((m[6]+m[2])/k,(m[7]+m[5])/k,0.25*k,(m[1]-m[3])/k);}return this;}}
class Box3{constructor(a,b){this.min=a||new Vector3(1/0,1/0,1/0);this.max=b||new Vector3(-1/0,-1/0,-1/0);}
  isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z;}clone(){return new Box3(this.min.clone(),this.max.clone());}
  grow(v){for(const k of 'xyz'){this.min[k]=Math.min(this.min[k],v[k]);this.max[k]=Math.max(this.max[k],v[k]);}return this;}
  union(b){if(!b.isEmpty())this.grow(b.min).grow(b.max);return this;}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.copy(this.min).add(this.max).multiplyScalar(0.5);}getSize(t){return this.isEmpty()?t.set(0,0,0):t.copy(this.max).sub(this.min);}
  applyMatrix4(m){if(this.isEmpty())return this;const a=this.min,b=this.max,r=new Box3();for(const x of [a.x,b.x])for(const y of [a.y,b.y])for(const z of [a.z,b.z])r.grow(new Vector3(x,y,z).applyMatrix4(m));this.min=r.min;this.max=r.max;return this;}
  expandByObject(o){o.updateWorldMatrix(false,false);const g=o.geometry;if(g){if(!g.boundingBox)g.computeBoundingBox();this.union(g.boundingBox.clone().applyMatrix4(o.matrixWorld));}o.children.forEach(c=>this.expandByObject(c));return this;}
  setFromObject(o){this.min=new Vector3(1/0,1/0,1/0);this.max=new Vector3(-1/0,-1/0,-1/0);return this.expandByObject(o);}}
class Color{constructor(c){this.isColor=true;this.h=0xffffff;if(c!==undefined)this.set(c);}set(c){this.h=c&&c.isColor?c.h:typeof c==='string'?parseInt(c.replace('#',''),16):c;return this;}copy(c){this.h=c.h;return this;}clone(){return new Color(this.h);}getHex(){return this.h;}getHexString(){return this.h.toString(16).padStart(6,'0');}}
class Fog{constructor(c,n,f){this.color=new Color(c);this.near=n;this.far=f;}clone(){return new Fog(this.color.h,this.near,this.far);}}
class Object3D{constructor(){this.uuid=uid();this.name='';this.type='Object3D';this.children=[];this.parent=null;this.visible=true;this.userData={};this.animations=[];this.renderOrder=0;this.frustumCulled=true;this.castShadow=this.receiveShadow=false;
    this.position=new Vector3();this.scale=new Vector3(1,1,1);this.quaternion=new Quaternion();this.rotation=new Euler();this.matrix=new Matrix4();this.matrixWorld=new Matrix4();
    const q=this.quaternion,r=this.rotation;let b=0;q.on=()=>{if(!b){b=1;r.setFromQuaternion(q);b=0;}};r.on=()=>{if(!b){b=1;q.setFromEuler(r);b=0;}};}
  add(...l){l.forEach(o=>{if(o.parent)o.parent.remove(o);o.parent=this;this.children.push(o);});return this;}remove(...l){l.forEach(o=>{const i=this.children.indexOf(o);if(i>=0){this.children.splice(i,1);o.parent=null;}});return this;}
  traverse(f){f(this);this.children.slice().forEach(c=>c.traverse(f));}
  updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);}
  updateWorldMatrix(up,down){if(up&&this.parent)this.parent.updateWorldMatrix(true,false);this.updateMatrix();if(this.parent)this.matrixWorld.mul(this.parent.matrixWorld,this.matrix);else this.matrixWorld.copy(this.matrix);if(down)this.children.forEach(c=>c.updateWorldMatrix(false,true));}
  updateMatrixWorld(){this.updateWorldMatrix(false,true);}
  worldToLocal(v){this.updateWorldMatrix(true,false);return v.applyMatrix4(this.matrixWorld.clone().invert());}
  getWorldPosition(t){this.updateWorldMatrix(true,false);return t.setFromMatrixPosition(this.matrixWorld);}
  getWorldQuaternion(t){this.updateWorldMatrix(true,false);this.matrixWorld.decompose(new Vector3(),t,new Vector3());return t;}getWorldScale(t){this.updateWorldMatrix(true,false);this.matrixWorld.decompose(new Vector3(),new Quaternion(),t);return t;}
  attach(o){this.updateWorldMatrix(true,false);o.updateWorldMatrix(true,false);const m=this.matrixWorld.clone().invert().multiply(o.matrixWorld);m.decompose(o.position,o.quaternion,o.scale);return this.add(o);}
  clone(){const c=new this.constructor();return c.take(this);}
  take(s){this.name=s.name;this.type=s.type;this.visible=s.visible;this.position.copy(s.position);this.quaternion.copy(s.quaternion);this.scale.copy(s.scale);this.userData=JSON.parse(JSON.stringify(s.userData));
    for(const k of ['geometry','material','isLight','color','intensity','distance','angle','skeleton','bindMatrix','isMesh','isSkinnedMesh'])if(s[k]!==undefined)this[k]=s[k];s.children.forEach(c=>this.add(c.clone()));return this;}
  toJSON(){const G={},M={};const w=o=>{o.updateMatrix();const j={uuid:o.uuid,type:o.type,name:o.name,matrix:o.matrix.e.slice()};if(!o.visible)j.visible=false;if(o.geometry){G[o.geometry.uuid]={uuid:o.geometry.uuid,type:o.geometry.type,...o.geometry.parameters};j.geometry=o.geometry.uuid;}
      if(o.material){const l=[].concat(o.material);l.forEach(m=>{M[m.uuid]={uuid:m.uuid,type:m.type,color:m.color&&m.color.h,wireframe:m.wireframe||undefined};});j.material=Array.isArray(o.material)?l.map(m=>m.uuid):l[0].uuid;}
      if(o.background)j.background=o.background.h;if(o.isLight){j.color=o.color.h;j.intensity=o.intensity;}if(o.children.length)j.children=o.children.map(w);return j;};const object=w(this);return {metadata:{type:'Object'},geometries:Object.values(G),materials:Object.values(M),object};}}
class Geometry{constructor(x=1,y=1,z=1,type='BoxGeometry',p){this.uuid=uid();this.type=type;this.parameters=p||{width:x,height:y,depth:z};const a=[];for(const i of [-.5,.5])for(const j of [-.5,.5])for(const k of [-.5,.5])a.push(i*x,j*y,k*z);this.attributes={position:{array:a,count:8},normal:{}};
    const I=[0,1,3,0,3,2,4,6,7,4,7,5,0,4,5,0,5,1,2,3,7,2,7,6,0,2,6,0,6,4,1,5,7,1,7,3];this.index={count:36,getX:i=>I[i]};this.boundingBox=null;}
  computeBoundingBox(){const b=new Box3(),a=this.attributes.position.array;for(let i=0;i<a.length;i+=3)b.grow(new Vector3(a[i],a[i+1],a[i+2]));this.boundingBox=b;}dispose(){}computeVertexNormals(){}}
const geo=(type,f)=>class extends Geometry{constructor(...p){const d=f(...p);super(...d,type,{args:p});}};
class Material{constructor(o={}){this.uuid=uid();this.type='MeshStandardMaterial';this.color=new Color(o.color===undefined?0xffffff:o.color);this.emissive=new Color(0);this.wireframe=!!o.wireframe;this.opacity=1;this.transparent=false;this.side=0;this.roughness=.5;this.metalness=0;this.flatShading=false;}clone(){const m=new Material();Object.assign(m,this);m.uuid=uid();m.color=this.color.clone();m.emissive=this.emissive.clone();return m;}dispose(){}}
class Mesh extends Object3D{constructor(g,m){super();this.type='Mesh';this.isMesh=true;this.geometry=g;this.material=m;}}
class SkinnedMesh extends Mesh{constructor(g,m){super(g,m);this.isSkinnedMesh=true;}bind(s,m){this.skeleton=s;this.bindMatrix=m;}}
class Skeleton{constructor(b){this.bones=b;}clone(){return new Skeleton(this.bones);}}
class Light extends Object3D{constructor(c,i){super();this.isLight=true;this.color=new Color(c===undefined?0xffffff:c);this.intensity=i;}}
const light=(n,x)=>class extends Light{constructor(c,i){super(c,i);this.type=n;this['is'+n]=true;if(x)Object.assign(this,x);}};
class Camera extends Object3D{constructor(){super();this.isCamera=true;this.type='PerspectiveCamera';this.fov=50;this.near=.1;this.far=100;this.look=new Vector3();}updateProjectionMatrix(){}getWorldDirection(t){return t.copy(this.look).sub(this.position).normalize();}}
// a flat view: 10 units from the middle to each edge of the 400 pixel screen, so 1 unit is 20 pixels
class Raycaster{setFromCamera(p,c){this.p=p;this.c=c;}intersectObjects(l){const x=this.p.x*10,y=this.p.y*10;return l.map(object=>{object.updateWorldMatrix(true,false);if(!object.geometry.boundingBox)object.geometry.computeBoundingBox();return {object,b:object.geometry.boundingBox.clone().applyMatrix4(object.matrixWorld),point:new Vector3(x,y,0)};}).filter(h=>x>=h.b.min.x&&x<=h.b.max.x&&y>=h.b.min.y&&y<=h.b.max.y).sort((a,b)=>b.b.max.z-a.b.max.z);}}
class Target{constructor(){this.h={};}addEventListener(k,f){(this.h[k]=this.h[k]||[]).push(f);}fire(k,e){(this.h[k]||[]).forEach(f=>f(Object.assign({type:k,preventDefault(){}},e)));}}
class Renderer{constructor(){this.domElement=Object.assign(new Target(),{getBoundingClientRect:()=>({left:0,top:0,width:400,height:400}),toDataURL:()=>'data:image/png;base64,AA',style:{}});this.shadowMap={};this.info={render:{calls:0},memory:{geometries:0,textures:0}};this.draws=0;this.seen=null;}setPixelRatio(){}setSize(){}render(s){this.draws++;if(this.onDraw)this.onDraw(s);}}
class ObjectLoader{parse(j,done){const G=new Map((j.geometries||[]).map(g=>[g.uuid,g])),M=new Map((j.materials||[]).map(m=>[m.uuid,m]));
  const w=o=>{const x=/Light/.test(o.type)?new Light(o.color,o.intensity):o.geometry?new Mesh(new Geometry(),new Material({color:(M.get([].concat(o.material)[0])||{}).color,wireframe:(M.get([].concat(o.material)[0])||{}).wireframe})):new Object3D();
    x.type=o.type;x.name=o.name;x.uuid=o.uuid;x.visible=o.visible!==false;if(o.type==='Scene'){x.isScene=true;x.background=o.background===undefined?null:new Color(o.background);x.fog=null;}const m=new Matrix4();m.e=o.matrix.slice();m.decompose(x.position,x.quaternion,x.scale);(o.children||[]).forEach(c=>x.add(w(c)));return x;};
  const r=w(j.object);if(done)done(r);return r;}}
const T={Vector2,Vector3,Quaternion,Euler,Matrix4,Box3,Color,Fog,Object3D,Mesh,SkinnedMesh,Skeleton,Camera,Raycaster,ObjectLoader,WebGLRenderer:Renderer,MeshStandardMaterial:Material,MeshBasicMaterial:Material,SpriteMaterial:Material,
  Group:class extends Object3D{constructor(){super();this.type='Group';}},Bone:class extends Object3D{},Scene:class extends Object3D{constructor(){super();this.type='Scene';this.isScene=true;this.background=this.fog=this.environment=null;}},
  Sprite:class extends Object3D{constructor(m){super();this.isSprite=true;this.material=m;}},PerspectiveCamera:Camera,OrthographicCamera:Camera,Plane:class{},
  GridHelper:class extends Mesh{constructor(){super(new Geometry(20,0,20),new Material());}},AxesHelper:class extends Mesh{constructor(){super(new Geometry(2,2,2),new Material());}},
  BoxHelper:class extends Mesh{constructor(){super(new Geometry(),new Material());}setFromObject(o){this.object=o;const b=new Box3().setFromObject(o);if(!b.isEmpty())this.around=o;return this;}},
  PMREMGenerator:class{fromScene(){return {texture:{}};}},
  AmbientLight:light('AmbientLight'),HemisphereLight:light('HemisphereLight',{}),DirectionalLight:light('DirectionalLight'),PointLight:light('PointLight',{distance:30,decay:2}),SpotLight:light('SpotLight',{distance:40,angle:.5,penumbra:0,decay:2}),
  BoxGeometry:geo('BoxGeometry',(a=1,b=1,c=1)=>[a,b,c]),PlaneGeometry:geo('PlaneGeometry',(a=1,b=1)=>[a,b,0]),SphereGeometry:geo('SphereGeometry',(r=1)=>[2*r,2*r,2*r]),CylinderGeometry:geo('CylinderGeometry',(a=1,b=1,h=1)=>[2*Math.max(a,b),h,2*Math.max(a,b)]),
  OctahedronGeometry:geo('OctahedronGeometry',(r=1)=>[2*r,2*r,2*r])};
exports.THREE=T;
/* Runs the editor document's module. onPost gets what it says to the page; returns {send,env,peek}. */
exports.run=(doc,onPost)=>{
  const src=doc.slice(doc.indexOf('<script type="module">')+22,doc.lastIndexOf('</script>')).replace(/^import .*$/gm,'');
  const win=new Target();let frames=[];const parent={postMessage:(d)=>onPost(d)};let clock=0;
  const orbit=class{constructor(c){this.target=c.look;this.enabled=true;this.moving=false;}update(){return this.moving;}},tcc=class extends Target{constructor(){super();this.dragging=false;this.mode='translate';this.o=new T.Object3D();}getHelper(){return this.o;}attach(o){this.object=o;}detach(){this.object=null;}setMode(m){this.mode=m;}setSize(s){this.size=s;}setTranslationSnap(v){this.snap=v;}setRotationSnap(){}setScaleSnap(){}};
  let last=null;const Ex=class{parse(s,ok,no,o){last={names:s.children.map(c=>c.name),children:s.children,parents:s.children.map(c=>c.parent),opts:o};ok(o&&o.binary?new ArrayBuffer(8):{asset:{version:'2.0'}});}};
  const env={THREE:T,OrbitControls:orbit,TransformControls:tcc,GLTFLoader:class{setDRACOLoader(){}setMeshoptDecoder(){}},GLTFExporter:Ex,OBJLoader:class{},FBXLoader:class{},STLLoader:class{},DRACOLoader:class{setDecoderPath(){}},MeshoptDecoder:{},RoomEnvironment:class{},
    parent,window:{},document:{body:{appendChild(){}},addEventListener(){},hidden:false},addEventListener:(k,f)=>win.addEventListener(k,f),dispatchEvent:e=>win.fire('message',e),MessageEvent:class{constructor(t,o){Object.assign(this,o);}},
    innerWidth:400,innerHeight:400,devicePixelRatio:2,matchMedia:()=>({matches:true}),requestAnimationFrame:f=>{frames.push(f);},setInterval:()=>0,performance:{now:()=>clock},fetch:()=>Promise.reject(new Error('no')),atob,TextDecoder};
  const f=new Function(...Object.keys(env),src+'\nreturn {scene,camera,orbit,tc,renderer,box,HELPERS,undoStack,redoStack,top69,standalone,json69,placeAt,add,get K71(){return typeof K71==="undefined"?null:K71;},get sel(){return selected;},save:()=>save69(true)};');
  const peek=f(...Object.values(env));
  return {peek,win,env,send:m=>win.fire('message',{source:parent,data:m}),exported:()=>last,
    /* one animation frame after ms */ tick(ms=16){clock+=ms;const l=frames;frames=[];l.forEach(x=>x());},get clock(){return clock;}};
};
