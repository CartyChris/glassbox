/* ═══ PASS 58 — pets: pixel creatures with real animations, your own designs, on screen and in Replay ═══
   A pet is a small spec (species, colours, accessory, name), rasterised onto a 20×20 pixel grid by pet58Grid: the body is
   an ellipse, the species adds its shapes (ears, gills, horns and wings, tufts…), the outline and shading are computed, so
   every pet is clean and symmetric and an AI-made pet is just parameters. pet58Draw adds the face and props for a state:
     idle (breathing, blinking) · think (looks up, thought bubble) · code (laptop, typing) · tool (swinging wrench, sparks)
     error (>< eyes, sweat drop) · done (happy eyes, a hop, sparkles) · sleep (closed eyes, Zz)
   Base grids are cached per spec; a frame is a few hundred fillRects at most. */
const PET58_SPECIES=['cat','fox','bunny','bear','axolotl','dragon','owl','frog','slime','ghost','robot','penguin'];
const PET58_ACC=['none','bow','hat','crown','scarf','glasses','headphones','flower'];
const PET58_DEFAULTS=[
  {id:'miso',name:'Miso',species:'cat',body:'#f4a261',accent:'#e76f51',belly:'#fde2c8',eye:'#2b2d42',acc:'bow'},
  {id:'ember',name:'Ember',species:'fox',body:'#ef6c2f',accent:'#3d2c29',belly:'#fff3e6',eye:'#2b2d42',acc:'scarf'},
  {id:'pip',name:'Pip',species:'bunny',body:'#f1f1f6',accent:'#ffb3c7',belly:'#ffffff',eye:'#3b3355',acc:'flower'},
  {id:'mochi',name:'Mochi',species:'bear',body:'#a47551',accent:'#6f4e37',belly:'#e8cfae',eye:'#2b2d42',acc:'none'},
  {id:'axie',name:'Axie',species:'axolotl',body:'#ffb3d1',accent:'#ff5d8f',belly:'#ffe3ee',eye:'#3b1f2b',acc:'none'},
  {id:'spark',name:'Spark',species:'dragon',body:'#59c3a3',accent:'#f9c74f',belly:'#d9f7ea',eye:'#1d3557',acc:'crown'},
  {id:'hoot',name:'Hoot',species:'owl',body:'#8d6e63',accent:'#f6bd60',belly:'#efdcc4',eye:'#1b1b1b',acc:'glasses'},
  {id:'lily',name:'Lily',species:'frog',body:'#7bc96f',accent:'#3a7d44',belly:'#e3f5d8',eye:'#1b1b1b',acc:'hat'},
  {id:'gloop',name:'Gloop',species:'slime',body:'#7fd1ff',accent:'#4ba3e3',belly:'#c9ecff',eye:'#16324f',acc:'none'},
  {id:'boo',name:'Boo',species:'ghost',body:'#eef0ff',accent:'#b8c0ff',belly:'#ffffff',eye:'#2b2d42',acc:'none'},
  {id:'bolt',name:'Bolt',species:'robot',body:'#9aa7c7',accent:'#5b8cff',belly:'#d7deef',eye:'#5bf5ff',acc:'headphones'},
  {id:'waddle',name:'Waddle',species:'penguin',body:'#2f3b52',accent:'#f9a03f',belly:'#f4f6fb',eye:'#111111',acc:'scarf'}];
let PET58=Object.assign({pets:[],overlay:{on:false,pet:'miso',x:-1,y:-1},avatar:'robot'},store.get('pets58',{}));
const savePet58=()=>store.set('pets58',{pets:(PET58.pets||[]).slice(0,40),overlay:PET58.overlay,avatar:PET58.avatar});
const pet58All=()=>PET58_DEFAULTS.concat(PET58.pets||[]);
const pet58Get=id=>pet58All().find(p=>p.id===id)||PET58_DEFAULTS[0];
/* PURE. A colour as a 6-digit hex, or the fallback. */
const pet58Hex=(c,d)=>/^#[0-9a-f]{6}$/i.test(String(c||''))?String(c).toLowerCase():d;
/* PURE. Make any spec safe: known species and accessory, real colours, a short name. */
function pet58Clean(s){
  s=s||{};const sp=PET58_SPECIES.includes(s.species)?s.species:'cat';
  return{id:String(s.id||('p'+Date.now().toString(36))).replace(/[^\w-]/g,'').slice(0,24)||'pet',name:String(s.name||'Pet').replace(/[<>&"]/g,'').slice(0,20),species:sp,
    body:pet58Hex(s.body,'#f4a261'),accent:pet58Hex(s.accent,'#e76f51'),belly:pet58Hex(s.belly,'#fde2c8'),eye:pet58Hex(s.eye,'#2b2d42'),acc:PET58_ACC.includes(s.acc)?s.acc:'none'};
}
/* PURE. Shade a hex colour by k (−1 darker … +1 lighter). */
function pet58Shade(hex,k){const n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,f=c=>Math.max(0,Math.min(255,Math.round(k<0?c*(1+k):c+(255-c)*k)));
  return'#'+((1<<24)+(f(r)<<16)+(f(g)<<8)+f(b)).toString(16).slice(1);}
const PET58_N=20;
/* PURE. The pet's body as a 20×20 grid of colours (null = transparent). Same spec, same grid. */
function pet58Grid(spec){
  const s=pet58Clean(spec),N=PET58_N,G=Array.from({length:N},()=>new Array(N).fill(null)),sp=s.species;
  const set=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<N&&y<N)G[y][x]=c;};
  const ell=(cx,cy,rx,ry,c,cond)=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy<=1&&(!cond||cond(x,y)))G[y][x]=c;}};
  const tri=(ax,ay,bx,by,cx2,cy2,c)=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++){const px=x+.5,py=y+.5,d=(bx-ax)*(cy2-ay)-(by-ay)*(cx2-ax);
    const u=((bx-px)*(cy2-py)-(by-py)*(cx2-px))/d,v=((cx2-px)*(ay-py)-(cy2-py)*(ax-px))/d,w=1-u-v;if(u>=0&&v>=0&&w>=0)G[y][x]=c;}};
  const B=s.body,A=s.accent,L=s.belly;
  const cx=10,cy=sp==='slime'?13.5:12,rx=sp==='slime'?8:7,ry=sp==='slime'?5.2:sp==='ghost'?7:6.4;
  /* behind the body: tails and wings */
  if(sp==='fox'){ell(16.5,14,2.6,4,B);ell(17,11.2,1.6,1.6,L);}
  if(sp==='cat')for(let i=0;i<5;i++)set(16+Math.min(1,i/2),15-i,B);
  if(sp==='dragon'){tri(3.5,9,0.5,6,2.5,12,A);tri(16.5,9,19.5,6,17.5,12,A);set(17,17,A);set(18,16,A);}
  if(sp==='bear'||sp==='bunny')set(17,15,L);
  /* ears and things on top */
  if(sp==='cat'){tri(4.5,8,6,2.5,8.5,6,B);tri(15.5,8,14,2.5,11.5,6,B);tri(5.8,6.8,6.3,4.2,7.6,5.9,A);tri(14.2,6.8,13.7,4.2,12.4,5.9,A);}
  if(sp==='fox'){tri(4,8,5.5,1.5,9,5.5,B);tri(16,8,14.5,1.5,11,5.5,B);tri(5.2,5.5,5.6,2.8,6.6,4.4,A);tri(14.8,5.5,14.4,2.8,13.4,4.4,A);}
  if(sp==='bunny'){ell(7.2,4,1.5,4,B);ell(12.8,4,1.5,4,B);ell(7.2,4.4,.7,3,A);ell(12.8,4.4,.7,3,A);}
  if(sp==='bear'){ell(5.2,6,2,2,B);ell(14.8,6,2,2,B);ell(5.2,6,1,1,A);ell(14.8,6,1,1,A);}
  if(sp==='axolotl')for(const side of[-1,1])for(let i=0;i<3;i++){const x=10+side*(6.6+i*.3),y=7+i*1.8;set(x,y,A);set(x+side,y-.6,A);set(x+side*2,y-1.1,A);}
  if(sp==='dragon'){tri(6,6.5,5,2.5,8,5.5,A);tri(14,6.5,15,2.5,12,5.5,A);}
  if(sp==='owl'){tri(4.5,7,4.5,3,7.5,6,B);tri(15.5,7,15.5,3,12.5,6,B);}
  if(sp==='frog'){ell(6.5,6.2,2.3,2.1,B);ell(13.5,6.2,2.3,2.1,B);}
  if(sp==='robot'){set(10,2,A);set(10,3,B);set(10,4,B);ell(10,1.6,1.1,1.1,A);}
  if(sp==='penguin'){/* a smooth head, no ears */}
  /* the body */
  if(sp==='robot'){for(let y=5;y<=17;y++)for(let x=3;x<=16;x++)if(!((y===5||y===17)&&(x===3||x===16)))G[y][x]=B;}
  else if(sp==='slime')ell(cx,cy,rx,ry,B,(x,y)=>y<=17);
  else ell(cx,cy,rx,ry,B);
  if(sp==='ghost')for(let x=3;x<=16;x++){const wave=(x%3===0)?1:0;for(let y=17;y<=18+wave;y++)G[y][x]=B;}
  if(sp==='slime')for(let x=3;x<=16;x++)G[17][x]=B;
  /* belly and markings */
  if(sp==='penguin')ell(10,13,4.6,5,L);
  else if(sp!=='ghost'&&sp!=='robot'&&sp!=='slime')ell(10,14.2,4,3.2,L);
  if(sp==='robot'){for(let x=6;x<=13;x++){G[13][x]=L;G[14][x]=L;}G[13][7]=A;G[13][12]=A;}
  if(sp==='owl'){ell(7,10.5,2.6,2.4,A);ell(13,10.5,2.6,2.4,A);tri(9.2,12,10.8,12,10,13.6,'#f6bd60');}
  if(sp==='axolotl'){set(5,12,A);set(15,12,A);}
  if(sp==='fox'){ell(6.2,12.6,2.4,1.6,L);ell(13.8,12.6,2.4,1.6,L);}
  if(sp==='penguin'){tri(9,12.2,11,12.2,10,13.6,A);}
  /* feet */
  if(!['ghost','slime','robot'].includes(sp)){const f=sp==='penguin'||sp==='owl'?s.accent:pet58Shade(B,-0.35);set(6,18,f);set(7,18,f);set(12,18,f);set(13,18,f);}   // mirror pairs on a 20-pixel grid: 6↔13, 7↔12
  if(sp==='robot'){set(6,18,A);set(7,18,A);set(12,18,A);set(13,18,A);}
  /* shading: the lower-right of the body is a little darker; a highlight at the top-left */
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(G[y][x]===B){if(x+y>=25&&y>=12)G[y][x]=pet58Shade(B,-0.14);else if(x+y<=12&&y>=5)G[y][x]=pet58Shade(B,0.22);}}
  /* outline: every empty pixel that touches the pet */
  const OL=pet58Shade(B,-0.62),O=G.map(r=>r.slice());
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!G[y][x]){const n=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const yy=y+dy,xx=x+dx;return yy>=0&&xx>=0&&yy<N&&xx<N&&G[yy][xx];});if(n)O[y][x]=OL;}
  return O;
}
const PET58_CACHE=new Map();
function pet58Cached(spec){const s=pet58Clean(spec),k=JSON.stringify(s);let c=PET58_CACHE.get(k);if(!c){c=pet58Grid(s);PET58_CACHE.set(k,c);if(PET58_CACHE.size>64)PET58_CACHE.delete(PET58_CACHE.keys().next().value);}return c;}
/* PURE. Which way a state animates at time t (ms): the frame index and the vertical hop in pixels. */
function pet58Frame(state,t){
  const f=Math.floor(t/(state==='code'?140:state==='tool'?180:state==='think'?400:state==='done'?160:520))%4;
  const hop=state==='done'?[0,-2,-3,-1][f]:state==='idle'?(f<2?0:-1):state==='tool'?(f%2?-1:0):state==='sleep'?0:(f%2?0:-1);
  return{f,hop};
}
/* Draw a pet in a state, its top-left at (x,y), each grid pixel `k` screen pixels. */
function pet58Draw(g,spec,state,t,x,y,k){
  const s=pet58Clean(spec),G=pet58Cached(s),{f,hop}=pet58Frame(state,t),still=typeof RP53_STILL!=='undefined'&&RP53_STILL;
  const H=still?0:hop,px=(cx,cy,c)=>{g.fillStyle=c;g.fillRect(Math.round(x+cx*k),Math.round(y+(cy+H)*k),Math.ceil(k),Math.ceil(k));};
  for(let r=0;r<PET58_N;r++){const row=G[r];for(let c=0;c<PET58_N;c++)if(row[c]){g.fillStyle=row[c];g.fillRect(Math.round(x+c*k),Math.round(y+(r+H)*k),Math.ceil(k),Math.ceil(k));}}
  /* the face */
  const ey=s.species==='frog'?6:s.species==='owl'?10:s.species==='slime'?13:10,ex1=s.species==='frog'?6:7,ex2=s.species==='frog'?13:12,E=s.eye,W='#ffffff';
  const blink=state==='idle'&&!still&&(Math.floor(t/120)%34===0);
  const eye=(ex,right)=>{
    if(state==='sleep'||blink){px(ex,ey+1,E);px(ex+1,ey+1,E);return;}
    if(state==='error'){const a2=right?ex+1:ex,b2=right?ex:ex+1;px(a2,ey,E);px(b2,ey+1,E);px(a2,ey+2,E);return;}   // > <
    if(state==='done'){px(ex,ey+1,E);px(ex+1,ey,E);px(ex+2,ey+1,E);return;}
    if(state==='code'){px(ex,ey+1,E);px(ex+1,ey+1,E);px(ex,ey+2,E);px(ex+1,ey+2,E);return;}
    px(ex,ey,E);px(ex+1,ey,E);px(ex,ey+1,E);px(ex+1,ey+1,E);px(state==='think'?ex+1:ex,state==='think'?ey-0:ey,W);
  };
  eye(ex1,false);eye(ex2-1,true);
  if(s.species!=='robot'&&s.species!=='ghost'){px(ex1-1,ey+2,'#ff9eb5');px(ex2+1,ey+2,'#ff9eb5');}
  const my=ey+3;
  if(state==='done'||state==='idle'){px(9,my,E);px(10,my,E);}else if(state==='error'){px(9,my+1,E);px(10,my,E);}else if(state==='think'){px(10,my,E);}
  /* accessories */
  const A=s.accent;
  if(s.acc==='bow'){px(12,5,'#ff5d8f');px(13,4,'#ff5d8f');px(13,6,'#ff5d8f');px(14,5,'#ff5d8f');px(13,5,'#ffd1dc');}
  if(s.acc==='hat'){for(let i=6;i<=13;i++)px(i,5,'#3d405b');for(let i=7;i<=12;i++){px(i,3,'#3d405b');px(i,4,'#3d405b');}for(let i=7;i<=12;i++)px(i,4,'#e07a5f');}
  if(s.acc==='crown'){for(let i=7;i<=12;i++)px(i,5,'#f9c74f');px(7,4,'#f9c74f');px(9,3,'#f9c74f');px(10,3,'#f9c74f');px(12,4,'#f9c74f');px(9,4,'#ff5d8f');}
  if(s.acc==='scarf'){for(let i=5;i<=14;i++)px(i,16,'#e63946');px(13,17,'#e63946');px(13,18,'#e63946');}
  if(s.acc==='glasses'){for(const ex of[ex1,ex2-1]){px(ex-1,ey-1,'#222');px(ex+2,ey-1,'#222');px(ex-1,ey+2,'#222');px(ex+2,ey+2,'#222');}px(9,ey,'#222');px(10,ey,'#222');}
  if(s.acc==='headphones'){for(let i=4;i<=15;i++)px(i,4,'#2b2d42');px(3,8,'#2b2d42');px(3,9,'#ff5d8f');px(16,8,'#2b2d42');px(16,9,'#ff5d8f');}
  if(s.acc==='flower'){px(13,4,'#ffd166');px(12,4,'#ff7eb6');px(14,4,'#ff7eb6');px(13,3,'#ff7eb6');px(13,5,'#ff7eb6');}
  /* props for the state */
  const fr=still?0:f;
  if(state==='think'){const dots=[[15,3],[17,1],[19,-1]];dots.forEach(([a,b],i)=>{if(i<=fr%4||still){px(a,b,'#ffffff');px(a+1,b,'#d7defa');}});}
  if(state==='code'){for(let i=4;i<=15;i++)px(i,16,'#5c677d');for(let i=5;i<=14;i++){px(i,13,'#1b263b');px(i,14,'#1b263b');px(i,15,'#1b263b');}
    const glow=['#5bf5ff','#90be6d','#f9c74f'];for(let i=0;i<3;i++)px(6+((fr+i*3)%8),13+i%3,glow[i]);
    px(fr%2?5:6,17,pet58Shade(s.body,-0.3));px(fr%2?14:13,17,pet58Shade(s.body,-0.3));}
  if(state==='tool'){const sw=fr%2;const wx=sw?16:15,wy=sw?9:8;px(wx,wy,'#adb5bd');px(wx+1,wy-1,'#adb5bd');px(wx+2,wy-2,'#ced4da');px(wx+2,wy-3,'#ced4da');px(wx+3,wy-2,'#ced4da');
    if(sw){px(wx+3,wy-4,'#f9c74f');px(wx+4,wy-1,'#ffbe0b');}}
  if(state==='error'){px(16,6,'#7fd1ff');px(16,7,'#4ba3e3');px(10,1,'#ff4d6d');px(10,2,'#ff4d6d');px(10,4,'#ff4d6d');}
  if(state==='done'&&!still){const sp=[[2,4],[17,3],[3,13],[18,11]];sp.forEach(([a,b],i)=>{if((fr+i)%2===0){px(a,b,'#ffe066');px(a+1,b,'#fff3b0');}});}
  if(state==='sleep'){const zz=still?0:fr%3;px(15+zz,4-zz,'#d7defa');px(16+zz,4-zz,'#d7defa');px(16+zz,3-zz,'#d7defa');}
}
/* A canvas showing a pet, for galleries and the creator. */
function pet58Canvas(spec,state,size){const c=document.createElement('canvas');const d=Math.min(2,devicePixelRatio||1);c.width=c.height=Math.round((size||80)*d);
  c.style.width=c.style.height=(size||80)+'px';c.className='pet58-cv';c.style.imageRendering='pixelated';c._pet={spec:pet58Clean(spec),state:state||'idle'};return c;}
let PET58_LOOP=0;
/* One timer animates every visible pet canvas at about 10 fps; it stops when none is on screen or the page is hidden. */
function pet58Tick(){
  PET58_LOOP=0;if(document.hidden)return;const t=performance.now();let any=false,busy=false;
  if(typeof pet58OverlayTick==='function')pet58OverlayTick();
  document.querySelectorAll('canvas.pet58-cv').forEach(c=>{const ov=!!c.closest('#pet58-overlay');if(!c.isConnected||c.offsetParent===null&&!ov)return;any=true;if(!ov||!/^(idle|sleep)$/.test(c._pet.state))busy=true;
    const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,c.width,c.height);const k=c.width/(PET58_N+4);pet58Draw(g,c._pet.spec,c._pet.state,t,2*k,3*k,k);});
  if(any)PET58_LOOP=setTimeout(pet58Tick,busy?100:250);   // a resting on-screen pet needs only a slow breath
}
const pet58Kick=()=>{if(!PET58_LOOP)PET58_LOOP=setTimeout(pet58Tick,16);};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pet58Kick();});
