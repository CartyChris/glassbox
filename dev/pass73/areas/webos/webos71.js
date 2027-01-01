/* ═══════════════════ PASS 71 — WebOS: nothing blank, nothing lost, everything within reach ═══════════════════
   • Leaving WebOS takes its frames out (wosPark44), and the windows then came back empty. They are filled again now.
   • What you write is kept: Notes survive a second GlassBox window, App Studio survives a reload, installed apps and games
     have storage of their own (their sandbox has none, so "saved in this app" was not true), songs stay in Music.
   • A window or icon placed on a wide screen is brought back in reach on a narrow one. Lost drags end.
   • Ten themes that only had a name have colours; every theme's words can be read (webos71.css). */
const WOS71={raw:null,dirty:false,data:{},saveT:{},files:{},popId:'',tick:0,stT:0,stTouched:false,song:{id:'',url:''},songs:{},full:{},pops:new Set(),w:0,h:0};
const WOS71_LSMAX=2e6;

/* ── colour: a tile's two stops, dark enough for a white glyph ── */
const WOS71_TILE=new Map();
/* PURE. The lightness at which white can be read on this hue (3:1, a glyph), never lighter than `from`. */
function wos71Light(h,s,from){let l=from;while(l>12&&ct60Ratio([255,255,255],ct60FromHsl(((h%360)+360)%360,s,l))<3.1)l--;return l;}
function wos71Tile(id){
  const h=wos56Hue(id);if(!WOS71_TILE.has(h))WOS71_TILE.set(h,'--h:'+h+';--l71:'+wos71Light(h,82,62)+'%;--m71:'+wos71Light(h+34,78,43)+'%');
  return WOS71_TILE.get(h);
}

/* ── windows and icons stay within reach ── */
/* PURE. Where a window goes on a desktop of this size: never larger than it, its title bar and buttons always in view and
   never behind a dock that floats over the desktop (dock: its height). */
function wos71Fit(w,W,H,dock){
  const o={x:+w.x||0,y:+w.y||0,w:+w.w||820,h:+w.h||560};if(!(W>0&&H>0))return o;const d=Math.min(+dock||0,Math.max(0,H-200));
  o.w=Math.min(Math.max(o.w,Math.min(260,W)),W);o.h=Math.min(Math.max(o.h,Math.min(160,H)),H-(W<700?d:0));
  o.x=Math.max(0,Math.min(o.x,W<700?W-o.w:W-Math.min(o.w,160)));o.y=Math.max(0,Math.min(o.y,H-d-46));
  return o;
}
/* PURE. Is a saved icon place on this desktop? One left at the far side of a wide screen is not reachable on a phone. */
function wos71OnDesk(p,W,size){return !!p&&isFinite(p.x)&&isFinite(p.y)&&p.x>=-4&&p.y>=-4&&(!(W>0)||p.x<=W-Math.min(size,W)+8);}
function wos71Size(){const d=$('#wos-desk');return{W:(d&&d.clientWidth)||0,H:(d&&d.clientHeight)||0};}
function wos71Dock(){const r=$('#wos-root');return r&&r.hasAttribute('data-wglassy')?84:0;}
function wos71Seat(w){const s=wos71Size();return Object.assign(w,wos71Fit(w,s.W,s.H,wos71Dock()));}
function wos71Css(w){const s=wos71Size(),f=wos71Fit(w,s.W,s.H,wos71Dock());return `left:${f.x}px;top:${f.y}px;width:${f.w}px;height:${f.h}px`;}
/* a window that was made to fill a phone gets a size of its own when it is let go */
function wos71Unmax(w){const s=wos71Size();if(!w.max&&s.W>0&&s.W<700&&w.w>s.W-36){w.w=s.W-36;w.h=Math.min(w.h,Math.round(s.H*.68));w.x=14;w.y=10;}}
function wos71DragEnd(){
  const r=$('#wos-root');if(r)r.classList.remove('drag71');
  if(WOS_DRAG&&WOS_DRAG.mode){WOS_DRAG=null;saveWos();}
}

/* ── what another GlassBox window saved ── */
function wos71Mark(){try{WOS71.raw=localStorage.getItem('gb.webos');}catch(_){}}
function wos71Reload(){
  if(WOS_DRAG&&WOS_DRAG.mode)return;
  const mine=WOS71.dirty?WOS.notes:null;WOS=Object.assign({},WOS_DEFAULTS,store.get('webos',{}));if(mine!=null)WOS.notes=mine;
  wos71Mark();if(WOS.timer71)wos71TimerRun();
  if(currentView()==='webos'&&$('#wos-root .wos-desk'))wosRender();
}
function wos71Flush(said){
  let ok=true;if(WOS71.dirty){ok=saveWos()!==false;WOS71.dirty=!ok;}
  const s=said||$('#wos-root [data-wnstatus]');if(s)s.textContent=ok?'Saved':'Not saved: this browser’s storage is full';
  return ok;
}

/* ── storage for installed apps ──
   An app runs in an opaque sandbox, where touching localStorage throws. It gets a stand-in of its own: seeded when the app
   opens, every change posted here and kept under that app's id alone. It never sees GlassBox's storage or another app's. */
function wos71Tag(data){
  const seed=JSON.stringify(JSON.stringify(data||{})).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  return '<script data-gb-ls71>(function(){var MAX='+WOS71_LSMAX+',own=function(o,k){return Object.prototype.hasOwnProperty.call(o,k)};'+
    'function mk(S,keep){var P=function(m){if(!keep)return;try{m.__wos71ls=1;parent.postMessage(m,"*")}catch(e){}},size=function(){var n=0;for(var k in S)if(own(S,k))n+=k.length+S[k].length;return n},'+
    'api={getItem:function(k){k=String(k);return own(S,k)?S[k]:null},setItem:function(k,v){k=String(k);v=String(v);if(size()-(own(S,k)?k.length+S[k].length:0)+k.length+v.length>MAX)throw new DOMException("This app has used all of its storage.","QuotaExceededError");S[k]=v;P({k:k,v:v})},'+
    'removeItem:function(k){k=String(k);if(own(S,k)){delete S[k];P({k:k,del:1})}},clear:function(){for(var k in S)delete S[k];P({clear:1})},key:function(i){var a=Object.keys(S);return i<a.length?a[i]:null}};'+
    'return new Proxy(api,{get:function(t,k){if(k==="length")return Object.keys(S).length;if(typeof k!=="string"||own(t,k))return t[k];return own(S,k)?S[k]:t[k]},set:function(t,k,v){t.setItem(k,v);return true},'+
    'deleteProperty:function(t,k){t.removeItem(k);return true},has:function(t,k){return k in t||own(S,k)},ownKeys:function(){return Object.keys(S)},getOwnPropertyDescriptor:function(t,k){return own(S,k)?{value:S[k],writable:true,enumerable:true,configurable:true}:undefined}})}'+
    'try{Object.defineProperty(window,"localStorage",{configurable:true,value:mk(JSON.parse('+seed+'),true)});Object.defineProperty(window,"sessionStorage",{configurable:true,value:mk({},false)})}catch(e){}})();<\/script>';
}
/* PURE. A document with its storage put in first, before any script of the app's own. */
function wos71Doc(html,data){
  const s=play56Doc(html);if(!s||s.indexOf('<script data-gb-ls71>')>=0)return s;const tag=wos71Tag(data);
  return /<head(?:\s[^>]*)?>/i.test(s)?s.replace(/<head(?:\s[^>]*)?>/i,m=>m+tag):tag+s;   /* not <header>: the app's first script came before its storage */
}
/* PURE. One change from an app, applied. Returns the new data, or null when it is refused. */
function wos71Apply(data,m){
  const d=Object.assign({},data||{});if(!m||typeof m!=='object')return null;
  if(m.clear)return{};const k=String(m.k==null?'':m.k);if(k.length>2000)return null;
  if(m.del)delete d[k];else{const v=String(m.v==null?'':m.v);Object.defineProperty(d,k,{value:v,writable:true,enumerable:true,configurable:true});
    let n=0;for(const x of Object.keys(d))n+=x.length+d[x].length;if(n>WOS71_LSMAX)return null;}
  return d;
}
async function wos71Data(id){if(!WOS71.data[id]){const v=await IDB.get('wosData71:'+id,null);if(!WOS71.data[id])WOS71.data[id]=v&&typeof v==='object'?v:{};}return WOS71.data[id];}
/* For an app that opens: what is stored now, because another GlassBox window may have run it since. */
async function wos71Fresh(id){if(!WOS71.saveT[id]&&!WOS71.full[id])delete WOS71.data[id];return wos71Data(id);}
async function wos71Take(id,m){
  const was=await wos71Data(id),d=wos71Apply(WOS71.data[id]||was,m);if(!d)return;WOS71.data[id]=d;
  clearTimeout(WOS71.saveT[id]);WOS71.saveT[id]=setTimeout(()=>wos71Put(id),150);
}
/* a change from an app running in its own window. Every open GlassBox hears it, so each starts from what is stored. */
function wos71Heard(id,m){if(!wosApp(id))return;if(!WOS71.pops.has(id)){WOS71.pops.add(id);if(!WOS71.saveT[id])delete WOS71.data[id];}wos71Take(id,m);}
async function wos71Put(id){
  clearTimeout(WOS71.saveT[id]);delete WOS71.saveT[id];
  if(await IDB.set('wosData71:'+id,WOS71.data[id]||{})===false&&!WOS71.full[id]){WOS71.full[id]=1;
    wosNotify('“'+((wosApp(id)||{}).name||'An app')+'” could not save','This browser’s storage is full. What you do in it now is gone when it closes. Free some space first.','warn');}
}
const wos71PutAll=()=>Object.keys(WOS71.saveT).forEach(wos71Put);

/* ── apps made of several files run in their window, with a way back to the files ── */
function wos71RunView(app,w){
  return `<div class="wos-arcade"><div class="wos-srow"><button class="wos-btn" data-wrunback71="${esc(w.id)}">← Files</button><b>${esc(app.name)}</b></div>
    <iframe class="wos-frame" data-wapp="${esc(app.id)}" title="${esc(app.name)}"
      sandbox="allow-scripts allow-forms allow-modals allow-popups allow-downloads allow-pointer-lock"
      allow="fullscreen;autoplay;gamepad;clipboard-write"></iframe></div>`;
}
/* PURE. A web address as typed, made whole; '' when it is not one. */
function wos71Url(v){
  let s=String(v||'').trim();if(!s||/\s/.test(s))return'';if(!/^[a-z][a-z0-9+.-]*:/i.test(s)||/^[^/:]+:\d+(\/|$)/.test(s))s='https://'+s.replace(/^\/+/,'');
  try{const u=new URL(s);return /^https?:$/.test(u.protocol)&&(u.hostname.includes('.')||u.hostname==='localhost'||u.hostname[0]==='[')?u.href:'';}catch(_){return'';}
}
function wos71LinkView(app){
  const u=wos71Url(app.url);if(!u)return `<div class="wos-pad"><h3>${esc(app.name)}</h3><p class="wos-desc">“${esc(app.url)}” is not a web address. Remove this app and add the link again.</p></div>`;
  return `<div class="wos-arcade"><div class="wos-srow"><span class="wos-desc" style="flex:1;min-width:120px">Blank? That site does not allow being shown inside another page.</span>
      <button class="wos-btn" data-wexturl="${esc(u)}">Open in a real tab</button><button class="wos-btn" data-watlas="${esc(u)}">Open in Browser</button></div>
    <iframe class="wos-frame" data-wapp="${esc(app.id)}" title="${esc(app.name)}"
      sandbox="allow-scripts allow-forms allow-modals allow-popups allow-downloads allow-pointer-lock"
      allow="fullscreen;autoplay;gamepad;clipboard-write"></iframe></div>`;
}
function wos71NotKept(app){
  wosNotify('“'+app.name+'” is not saved','This browser’s storage is full. The app works until you close GlassBox, then it is gone. Free some space and install it again.','warn');
}

/* ── the arcade under a thumb ── */
const WOS71_PADS={city:{pad:'arrowup,arrowleft,arrowdown,arrowright',act:[' ','Boost'],say:'Use the pad to drive'},
  fps:{pad:'w,a,s,d',say:'Pad to move, drag to look'},snake:{pad:'arrowup,arrowleft,arrowdown,arrowright',act:[' ','Again'],say:'Swipe or use the pad',best:1},
  breaker:{act:[' ','Launch'],say:'Drag to move, tap to launch',best:1},life:{act:[' ','Run or pause'],two:['c','Clear'],say:'Draw with a finger'}};
/* Runs inside a game's own frame, after the game: its K, c, a and sc are in the same script scope. */
const WOS71_PADJS=`function(P,id){
  const box=document.createElement('div'),key=(k,d)=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{key:k,bubbles:true}));
  const hud=document.querySelector('.hud');
  if(P.best){let best=0;try{best=+localStorage.getItem('best-'+id)||0;}catch(_){}
    const b=document.createElement('div');b.id='best71';hud.appendChild(b);const show=()=>{b.textContent='Best '+best;};show();
    setInterval(()=>{let n=0;try{n=sc;}catch(_){}if(n>best){best=n;try{localStorage.setItem('best-'+id,String(best));}catch(_){}show();}},400);}
  const on=()=>{if(box.isConnected)return;
    const st=document.createElement('style');st.textContent='.k71{position:fixed;z-index:5;border:1px solid #ffffff55;border-radius:16px;background:#101828cc;color:#fff;font:700 15px system-ui;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;display:grid;place-items:center}.k71.on{background:#2f6fe0}#c{touch-action:none}';
    document.head.appendChild(st);document.body.appendChild(box);
    const say=document.createElement('div');say.textContent=P.say;hud.appendChild(say);
    const mk=(k,t,css)=>{const b=document.createElement('button');b.className='k71';b.textContent=t;b.setAttribute('aria-label',t);b.dataset.k=k;b.style.cssText=css;
      const up=()=>{if(b.classList.contains('on')){b.classList.remove('on');key(k,false);}};
      b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();b.classList.add('on');key(k,true);try{b.setPointerCapture(e.pointerId);}catch(_){}});
      ['pointerup','pointercancel','lostpointercapture'].forEach(t=>b.addEventListener(t,up));box.appendChild(b);};
    if(P.pad){const k=P.pad.split(','),s='width:56px;height:56px;';mk(k[0],'▲',s+'left:70px;bottom:132px');mk(k[1],'◀',s+'left:10px;bottom:72px');mk(k[2],'▼',s+'left:70px;bottom:12px');mk(k[3],'▶',s+'left:130px;bottom:72px');}
    if(P.act)mk(P.act[0],P.act[1],'right:12px;bottom:72px;min-width:76px;height:60px;padding:0 12px');
    if(P.two)mk(P.two[0],P.two[1],'right:12px;bottom:140px;min-width:76px;height:48px;padding:0 12px');
    let x0=0,y0=0,lx=0;
    c.addEventListener('pointerdown',e=>{x0=lx=e.clientX;y0=e.clientY;if(id==='breaker'){dispatchEvent(new MouseEvent('mousemove',{clientX:e.clientX}));}if(id==='life')c.onmousemove({buttons:1,clientX:e.clientX,clientY:e.clientY});});
    c.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')return;
      if(id==='breaker')dispatchEvent(new MouseEvent('mousemove',{clientX:e.clientX}));
      if(id==='life')c.onmousemove({buttons:1,clientX:e.clientX,clientY:e.clientY});
      if(id==='fps'){a+=(e.clientX-lx)*.008;lx=e.clientX;}});
    c.addEventListener('pointerup',e=>{const dx=e.clientX-x0,dy=e.clientY-y0,far=Math.max(Math.abs(dx),Math.abs(dy));
      if(id==='snake'&&far>18){const k=Math.abs(dx)>Math.abs(dy)?(dx>0?'arrowright':'arrowleft'):(dy>0?'arrowdown':'arrowup');key(k,true);key(k,false);}
      if(id==='breaker'&&far<8){key(' ',true);key(' ',false);}});
  };
  if(matchMedia('(pointer:coarse)').matches)on();else addEventListener('touchstart',on,{once:true,passive:true});
}`;
/* PURE. A game with touch controls and its best score. */
function wos71Touch(src,id){
  const P=WOS71_PADS[id];if(!P||src.indexOf('data-pad71')>=0)return src;
  const tag='<script data-pad71>('+WOS71_PADJS+')('+JSON.stringify(P)+','+JSON.stringify(id)+');<\/script>';
  return /<\/body>/i.test(src)?src.replace(/<\/body>/i,m=>tag+m):src+tag;
}
async function wos71Game(f){const d=await wos71Fresh('arcade');f.srcdoc=wos71Doc(wos71Touch(wosGameSrc(f.dataset.wgame),f.dataset.wgame),d);}

/* ── calculator ── */
/* PURE. A sum with brackets and the usual order of operations. NaN when it is not finished. */
function wos71Eval(e){
  const src=String(e).replace(/÷/g,'/').replace(/×/g,'*').replace(/−/g,'-').replace(/\s/g,''),t=src.match(/\d+\.?\d*(?:e[+-]?\d+)?|\.\d+|[-+*/()]/g)||[];let i=0;
  if(!t.length||t.join('')!==src)return NaN;
  const sum=()=>{let v=mul();while(t[i]==='+'||t[i]==='-'){const o=t[i++],b=mul();v=o==='+'?v+b:v-b;}return v;};
  const mul=()=>{let v=one();while(t[i]==='*'||t[i]==='/'){const o=t[i++],b=one();v=o==='*'?v*b:v/b;}return v;};
  const one=()=>{if(t[i]==='-'){i++;return -one();}if(t[i]==='('){i++;const v=sum();if(t[i]!==')')return NaN;i++;return v;}const x=t[i++];return x!=null&&/\d/.test(x)?parseFloat(x):NaN;};
  const v=sum();return i===t.length?v:NaN;
}
/* PURE. One key pressed. s = {e: what is written, done: it is an answer, say: words to show instead}. */
function wos71Key(s,k){
  let e=s.say?'':String(s.e||''),done=!!s.done&&!s.say;const last=e.slice(-1),open=(e.match(/\(/g)||[]).length-(e.match(/\)/g)||[]).length;
  if(k==='C')return{e:''};
  if(k==='⌫')return{e:done?'':e.slice(0,-1)};
  if(k==='='){if(!e||done)return{e,done};const full=(/[÷×−+(]$/.test(e)?e.replace(/[÷×−+(]+$/,''):e),o=(full.match(/\(/g)||[]).length-(full.match(/\)/g)||[]).length,v=wos71Eval(full+')'.repeat(Math.max(0,o)));
    if(!isFinite(v))return{e:'',say:/÷/.test(full)&&!isNaN(wos71Eval(full.replace(/÷/g,'×')+')'.repeat(Math.max(0,o))))?'Cannot divide by zero':'That sum is not finished'};
    return{e:String(+v.toPrecision(12)).replace(/^-/,'−'),done:true};}
  if(/^\d$/.test(k)){if(done)return{e:k};if(last===')')return{e:e+'×'+k};return{e:e.replace(/(^|[^\d.])0$/,'$1')+k};}
  if(k==='.'){if(done)return{e:'0.'};const n=(e.match(/[\d.]*$/)||[''])[0];if(n.includes('.'))return{e};return{e:e+(n?'':last===')'?'×0':'0')+'.'};}
  if(/^[÷×−+]$/.test(k)){if(!e||last==='(')return k==='−'?{e:e+'−'}:{e:e||('0'+k)};
    if(/[÷×−+]$/.test(e)){if(k==='−'&&/[÷×]$/.test(e))return{e:e+'−'};return{e:e.replace(/[÷×−+]+$/,'')+k};}return{e:e+k};}
  if(k==='(')return{e:done?'(':e+(/[\d.)]$/.test(e)?'×(':'(')};
  if(k===')')return{e:open>0&&/[\d.)]$/.test(e)&&!done?e+')':e,done};
  return s;
}
function wos71CalcDraw(){const d=$('#wos-root [data-wcd]');if(!d)return;const v=WOS_CALC.say||WOS_CALC.e||'0';if(d.value!==v)d.value=v;d.scrollLeft=d.scrollWidth;}
const WOS71_CALCKEYS={'Enter':'=','=':'=','Backspace':'⌫','Delete':'C','c':'C','*':'×','x':'×','/':'÷','-':'−','+':'+','.':'.',',':'.','(':'(',')':')'};

/* ── the timer runs whether or not the Clock window is open ── */
/* PURE. */
function wos71Left(end,now){const s=Math.max(0,Math.ceil((end-now)/1000)),h=Math.floor(s/3600),m=Math.floor(s/60)%60,p=n=>String(n).padStart(2,'0');return{s,text:(h?h+':'+p(m):m)+':'+p(s%60)};}
function wos71TimerDraw(){
  const o=$('#wos-root [data-wtimerout]'),b=$('#wos-root [data-wtimerstart]');if(!o||!b)return;
  const T=WOS.timer71,t=T?wos71Left(T.end,Date.now()).text+' left':(WOS71.rang?'Done':'');if(o.textContent!==t)o.textContent=t;
  const l=T?'Stop':'Start';if(b.textContent!==l)b.textContent=l;
}
function wos71TimerRun(){
  clearInterval(WOS71.tick);WOS71.tick=0;if(!WOS.timer71)return wos71TimerDraw();
  const step=()=>{const T=WOS.timer71;if(!T){clearInterval(WOS71.tick);WOS71.tick=0;return wos71TimerDraw();}
    const late=Date.now()-T.end;if(late<0)return wos71TimerDraw();
    clearInterval(WOS71.tick);WOS71.tick=0;WOS.timer71=null;WOS71.rang=true;
    const kept=(store.get('webos',{})||{}).timer71;if(!kept||kept.end!==T.end)return wos71TimerDraw();   /* another GlassBox window has already said so */
    saveWos();wos71TimerDraw();
    const when=late>60000?'It ended at '+new Date(T.end).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})+', while GlassBox was closed.':'';
    wosNotify('Timer finished',when,'good');if(currentView()!=='webos')toast('Timer finished. '+when,5000);};
  WOS71.tick=setInterval(step,500);step();
}

/* ── App Studio keeps what you write ── */
function wos71StudioSave(now){
  WOS71.stTouched=true;clearTimeout(WOS71.stT);
  const put=()=>{WOS71.stT=0;const S=WOS_STUDIO;return IDB.set('wosStudio71',{files:Object.assign({},S.files),cur:S.cur,name:S.name||'',icon:S.icon||'',kind:S.kind||'',prev:S.prev||null}).then(ok=>{
    if(ok===false){const st=$('#wos-root [data-wsstatus]');if(st)st.textContent='Not saved: this browser’s storage is full';}return ok!==false;});};
  if(now)return put();WOS71.stT=setTimeout(put,300);return Promise.resolve(true);
}
async function wos71StudioLoad(){
  const v=await IDB.get('wosStudio71',null);if(WOS71.stTouched||!v||!v.files||!Object.keys(v.files).length)return false;
  WOS_STUDIO=Object.assign({},WOS_STUDIO,v,{cur:v.files[v.cur]!=null?v.cur:Object.keys(v.files)[0]});
  if($('#wos-root [data-wscode]')){wosStudioSync();wosStudioPreview();}return true;
}
/* PURE. A file name as typed: no leading slashes or dots, no folders upwards. */
function wos71Name(n){return String(n||'').trim().replace(/\\/g,'/').replace(/^(\.?\/)+/,'').split('/').filter(p=>p&&p!=='..'&&p!=='.').join('/').slice(0,120);}
function wos71StudioTabs(){
  const S=WOS_STUDIO;return(S.cur!=='index.html'&&Object.keys(S.files).length>1?'<button data-wsrm71 title="Remove this file">Remove '+esc(S.cur)+'</button>':'')+
    (S.prev?'<button data-wsback71 title="The code as it was before the model wrote over it">Bring back the earlier code</button>':'');
}

/* ── music stays ── */
async function wos71Songs(list){
  const files=[...(list||[])].filter(f=>/^audio\//.test(f.type||'')||/\.(mp3|m4a|aac|wav|ogg|oga|opus|flac)$/i.test(f.name||''));
  if(!files.length)return void wosToast('No audio in that','Pick MP3, M4A, WAV, OGG or FLAC files.','warn');
  const lost=[];
  for(const f of files){
    const id=uid(),song={id,name:String(f.name||'Song').slice(0,120)};WOS71.songs[id]=f;WOS.music71=(WOS.music71||[]).concat([song]);wos71MusicDraw();
    let ok=false;try{ok=await IDB.set('wosSong71:'+id,{type:f.type||'audio/mpeg',buf:await f.arrayBuffer()})!==false;}catch(e){console.warn('[webos] could not keep a song',e);}
    if(!ok){song.gone=true;lost.push(song.name);}
  }
  saveWos();wos71MusicDraw();
  if(lost.length)wosToast('Plays now, but not kept',lost.slice(0,3).join(', ')+(lost.length>3?' and '+(lost.length-3)+' more':'')+': this browser’s storage is full.','warn');
}
function wos71MusicDraw(){
  const l=$('#wos-root [data-wmlist]');if(!l)return;const S=WOS.music71||[];
  const h=S.map(s=>`<div class="wos-frow wos-song71${WOS71.song.id===s.id?' on':''}"><b>${esc(s.name)}</b><button class="wos-btn" data-wmplay71="${esc(s.id)}">${WOS71.song.id===s.id?'Playing':'Play'}</button><button class="wos-btn" data-wmrm71="${esc(s.id)}" aria-label="Remove ${esc(s.name)}">Remove</button></div>`).join('')||'<p class="wos-none">No songs yet.</p>';
  if(l._h!==h){l.innerHTML=h;l._h=h;}
}
async function wos71Play(id){
  const au=$('#wos-root [data-wmaudio]');if(!au)return;let b=WOS71.songs[id];
  if(!b){const v=await IDB.get('wosSong71:'+id,null);if(v&&v.buf)b=new Blob([v.buf],{type:v.type||'audio/mpeg'});}
  if(!b)return void wosToast('That song is not here any more','Remove it from the list and add the file again.','warn');
  wos71Quiet();WOS71.song={id,url:URL.createObjectURL(b)};au.src=WOS71.song.url;wos71MusicDraw();
  try{await au.play();}catch(_){/* the browser wants a tap on the player itself; the song is loaded */}
}
function wos71Quiet(){if(WOS71.song.url){try{URL.revokeObjectURL(WOS71.song.url);}catch(_){}}WOS71.song={id:'',url:''};}
function wos71SongRemove(id){
  if(WOS71.song.id===id){const au=$('#wos-root [data-wmaudio]');if(au){au.pause();au.removeAttribute('src');}wos71Quiet();}
  WOS.music71=(WOS.music71||[]).filter(s=>s.id!==id);delete WOS71.songs[id];saveWos();IDB.set('wosSong71:'+id,null);wos71MusicDraw();
}

/* ── wallpaper: a phone photo is larger than all of this browser's quick storage, and filling that up stopped every save ── */
async function wos71Shrink(f,max,side){
  const read=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result));r.onerror=()=>no(new Error('the file could not be read'));r.readAsDataURL(b);});
  if(f.size&&f.size*1.37<max)return read(f);
  const u=URL.createObjectURL(f);
  try{
    const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('this browser cannot open that picture'));i.src=u;});
    let k=Math.min(1,side/Math.max(im.naturalWidth||1,im.naturalHeight||1));
    for(let n=0;n<6;n++,k*=.75){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
      const g=c.getContext('2d');if(!g)break;g.drawImage(im,0,0,c.width,c.height);const d=c.toDataURL('image/jpeg',n?.68:.82);if(d.length<max)return d;}
    throw new Error('it is too large, even made smaller');
  }finally{URL.revokeObjectURL(u);}
}
async function wos71Wall(f){
  if(!f)return false;const was=WOS.wallpaper;
  try{const d=await wos71Shrink(f,700000,1800);WOS.wallpaper=d;if(saveWos()===false){WOS.wallpaper=was;saveWos();throw new Error('this browser’s storage is full');}wosRender();return true;}
  catch(e){WOS.wallpaper=was;wosToast('The wallpaper did not change',String(e&&e.message||e)+'.','warn');return false;}
}

/* ── pictures you made ── */
async function wos71Thumbs(){
  for(const t of $$('#wos-root [data-wthumb71]')){
    if(t.dataset.done)continue;t.dataset.done='1';const b=await genAssetBody(t.dataset.wthumb71).catch(()=>null),u=wos71Media(b);
    if(!u){t.textContent='Not stored';continue;}
    const v=/^data:video/.test(u),e=document.createElement(v?'video':'img');e.src=u;if(v){e.muted=true;e.playsInline=true;e.preload='metadata';}else e.alt='';t.appendChild(e);
  }
}
/* PURE. A stored picture, drawing or video as an address an element can show; '' when there is nothing. */
function wos71Media(b){if(!b)return'';if(/^data:(image|video|audio)\//.test(b.dataUrl||''))return b.dataUrl;return b.svg?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(b.svg):'';}
async function wos71Shot(id){
  const a=GEN_ASSETS.find(x=>x.id===id),u=wos71Media(await genAssetBody(id).catch(()=>null));if(!a||!u)return void wosToast('That one is not stored any more','','warn');
  const v=/^data:video/.test(u);
  openModal(`<h3 style="margin-top:0">${esc(a.name||'Picture')}</h3><div id="wos-big71" style="text-align:center"></div>
    <div class="row" style="gap:8px;margin-top:12px;flex-wrap:wrap"><a class="btn small" id="wos-dl71">Download</a>${v?'':'<button class="btn ghost small" id="wos-wall71">Use as wallpaper</button>'}</div>`);
  const e=document.createElement(v?'video':'img');e.src=u;e.style.cssText='max-width:100%;max-height:60vh;border-radius:10px';if(v)e.controls=true;else e.alt=a.name||'';$('#wos-big71').appendChild(e);
  const dl=$('#wos-dl71');dl.href=u;dl.download=String(a.name||'picture').replace(/[^\w.-]+/g,'-')+(/\.\w{2,5}$/.test(a.name||'')?'':v?'.mp4':/svg/.test(u.slice(0,20))?'.svg':'.png');
  const w=$('#wos-wall71');if(w)w.onclick=async()=>{const bin=u.indexOf(';base64,')>0?Uint8Array.from(atob(u.split(',')[1]),c=>c.charCodeAt(0)):new TextEncoder().encode(decodeURIComponent(u.slice(u.indexOf(',')+1)));
    if(await wos71Wall(new Blob([bin],{type:u.slice(5,u.search(/[;,]/))})))closeModal();};
}

/* ── after every render: the parts of a window that are written in, not built ── */
function wos71Fill(){
  const root=$('#wos-root');if(!root)return;
  const s=wos71Size();WOS71.w=s.W;WOS71.h=s.H;
  root.querySelectorAll('[data-wnotes]').forEach(t=>{const v=String(WOS.notes||'');if(t.value!==v&&!(WOS71.dirty&&document.activeElement===t))t.value=v;});
  wos71CalcDraw();wos71TimerDraw();wos71MusicDraw();wos71Thumbs();
  if(WOS71.song.url&&!root.querySelector('[data-wmaudio]'))wos71Quiet();   /* its window was closed */
  root.querySelectorAll('.wos-brow>iframe[data-park71]').forEach(f=>{f.removeAttribute('data-park71');const el=f.parentElement;bw62Step(el,bw62State(el).i);});
}
/* Taking a window's page out when WebOS is left, so that the window is filled again on the way back. */
function wos71Park(f){
  const el=f.closest('.wos-brow');
  if(el&&el.querySelector('[data-bw62s]')){if(f.hasAttribute('srcdoc'))return true;   /* a page without scripts: nothing runs, and it is still there when you come back */
    if(f.getAttribute('src')&&f.src!=='about:blank'){f.src='about:blank';f.dataset.park71='1';}return true;}
  const b=f.closest('.wos-body');if(b)b._h=null;return false;
}
/* Escape closes what is on top: the palette, the start menu or the notices. Only then a window. */
function wos71Esc(){
  const n=$('#wos-notifs'),any=WOS_PAL||WOS_MENU||!!(n&&!n.hidden);if(WOS_PAL)wosPalette(false);if(WOS_MENU)wosStartMenu(false);if(n)n.hidden=true;return any;
}
function wos71Click(ev,root){
  const t=ev.target,g=s=>{const e=t.closest('['+s+']');return e&&e!==root?e:null;};let el;
  /* a tap beside an open panel closes it (a phone has no Escape) */
  if(WOS_PAL&&!t.closest('#wos-palette')&&!g('data-wpal'))wosPalette(false);
  if(WOS_MENU&&!t.closest('#wos-startmenu')&&!g('data-wstart'))wosStartMenu(false);
  {const n=$('#wos-notifs');if(n&&!n.hidden&&!t.closest('#wos-notifs')&&!g('data-wbell'))n.hidden=true;}
  if((el=g('data-wrunback71'))){const w=(WOS.wins||[]).find(x=>x.id===el.dataset.wrunback71);if(w){delete w.run71;saveWos();wosRender();}return true;}
  if((el=g('data-wedit71'))){const n=el.dataset.wedit71;if(WS.files&&WS.files[n]!=null){WS.active=n;wsSave();}go('studio');return true;}
  if((el=g('data-wmplay71'))){wos71Play(el.dataset.wmplay71);return true;}
  if((el=g('data-wmrm71'))){const s=(WOS.music71||[]).find(x=>x.id===el.dataset.wmrm71);if(s&&confirm('Remove “'+s.name+'” from Music? The file on your device stays.'))wos71SongRemove(s.id);return true;}
  if((el=g('data-wshot71'))){wos71Shot(el.dataset.wshot71);return true;}
  if(g('data-wsrm71')){const S=WOS_STUDIO;if(S.cur!=='index.html'&&confirm('Remove '+S.cur+' from this app?')){delete S.files[S.cur];S.cur=Object.keys(S.files)[0];wosStudioSync();wosStudioPreview();wos71StudioSave();}return true;}
  if(g('data-wsback71')){const S=WOS_STUDIO,p=S.prev;if(p){S.prev={files:Object.assign({},S.files),cur:S.cur};S.files=p.files;S.cur=p.files[p.cur]!=null?p.cur:Object.keys(p.files)[0];wosStudioSync();wosStudioPreview();wos71StudioSave();}return true;}
  return false;
}
function wos71Init(root){
  if(wos71Init._d)return;wos71Init._d=true;
  /* a drag ends when the finger or the mouse lets go where the page cannot see it */
  document.addEventListener('pointerdown',()=>{if(WOS_DRAG&&WOS_DRAG.mode)root.classList.add('drag71');});
  document.addEventListener('pointermove',e=>{if(WOS_DRAG&&WOS_DRAG.mode&&e.pointerType==='mouse'&&!e.buttons)wos71DragEnd();},true);
  document.addEventListener('pointerup',()=>root.classList.remove('drag71'));
  document.addEventListener('pointercancel',wos71DragEnd);
  let t=0;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(()=>{if(currentView()!=='webos')return;const s=wos71Size();if(s.W!==WOS71.w||s.H!==WOS71.h)wosRender();},220);});
  root.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;const w=e.target.closest&&e.target.closest('.wos-win');if(!w||!w.querySelector('.wos-calc')||e.target.closest('.wos-dots,.wos-x'))return;
    const k=/^\d$/.test(e.key)?e.key:WOS71_CALCKEYS[e.key];if(k){e.preventDefault();wosCalcKey(k);}});
  root.addEventListener('ended',e=>{if(!e.target.matches||!e.target.matches('[data-wmaudio]'))return;const S=WOS.music71||[],i=S.findIndex(s=>s.id===WOS71.song.id);if(i>=0&&S[i+1])wos71Play(S[i+1].id);else{wos71Quiet();wos71MusicDraw();}},true);
  ['dragover','drop'].forEach(n=>root.addEventListener(n,e=>{const d=e.target.closest&&e.target.closest('[data-wmdrop]');if(!d)return;e.preventDefault();e.stopPropagation();if(n==='drop')wos71Songs(e.dataTransfer&&e.dataTransfer.files);}));
  ['input','change'].forEach(n=>root.addEventListener(n,e=>{const x=e.target;if(!x.matches)return;
    if(x.matches('[data-wsname]'))WOS_STUDIO.name=x.value;else if(x.matches('[data-wsicon]'))WOS_STUDIO.icon=x.value;else if(x.matches('[data-wskind]'))WOS_STUDIO.kind=x.value;else if(!x.matches('[data-wscode]'))return;
    wos71StudioSave();}));
}
/* An app's message counts only when it comes from that app's own frame. */
window.addEventListener('message',e=>{
  const m=e.data;if(!m||m.__wos71ls!==1)return;const f=$$('#wos-root iframe[data-wapp],#wos-root iframe[data-wgame]').find(x=>x.contentWindow===e.source);if(!f)return;
  const id=f.dataset.wgame?'arcade':f.dataset.wapp,a=f.dataset.wgame?null:wosApp(id);if(a&&a.url)return;wos71Take(id,m);
});
window.addEventListener('storage',e=>{if(e.key==='gb.webos')wos71Reload();});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){wos71Flush();wos71PutAll();if(WOS71.stT)wos71StudioSave(true);return;}
  let r=null;try{r=localStorage.getItem('gb.webos');}catch(_){}if(WOS71.raw!=null&&r&&r!==WOS71.raw)wos71Reload();
});
window.addEventListener('pagehide',()=>{wos71Flush();wos71PutAll();if(WOS71.stT)wos71StudioSave(true);});
addEventListener('DOMContentLoaded',()=>{wos71Mark();if(WOS.timer71)setTimeout(wos71TimerRun,1500);});

/* Which words of a theme cannot be read: each ink on each of a window's surfaces, measured on a probe that is never shown. */
function wos71Read(theme,css){
  const r=document.createElement('div');r.className='wos';r.hidden=true;r.setAttribute('data-wtheme',theme);if((WOS_PRESETS[theme]||{}).glass)r.setAttribute('data-wglassy','');
  r.innerHTML='<div class="wos-win"><div class="wos-body"><p class="wos-desc">a</p><div class="wos-pad"><h3>b</h3></div><div class="wos-frow"><b>c</b><i>d</i></div></div></div><div class="wos-notifpanel"><div class="wos-notif read"><b>e</b><i>f</i></div></div><div class="wos-pal"><button class="wos-palitem"><i>g</i></button></div>';
  if(css)r.querySelector('.wos-desc').style.cssText=css;
  document.body.appendChild(r);const bad=[];
  const rgba=c=>{const m=/rgba?\(([^)]+)\)/.exec(String(c||''));if(!m)return null;const p=m[1].split(/[ ,/]+/).filter(Boolean).map(Number);return[p[0],p[1],p[2],p.length>3?p[3]:1];};
  const over=(t,u)=>[0,1,2].map(i=>t[i]*t[3]+u[i]*(1-t[3]));
  const behind=e=>{let b=[128,128,128];if(e!==r)b=behind(e.parentElement);const cs=getComputedStyle(e),c=rgba(cs.backgroundColor),g=/gradient/.test(cs.backgroundImage)?rgba(cs.backgroundImage):null;if(c&&c[3])b=over(c,b);if(g&&g[3])b=over(g,b);return b;};
  try{r.querySelectorAll('p,h3,b,i').forEach(e=>{const c=rgba(getComputedStyle(e).color);let op=1;for(let n=e;n!==r;n=n.parentElement){const o=getComputedStyle(n).opacity;op*=o===''?1:+o;}if(!c)return;const bg=behind(e),q=ct60Ratio(over([c[0],c[1],c[2],c[3]*op],bg),bg);if(q<4.5)bad.push(theme+' '+e.textContent+' '+q.toFixed(1));});}
  finally{r.remove();}
  return bad;
}

/* ── moving work between devices ── */
/* What the installed apps, the games and App Studio keep, into a backup or a bundle. */
async function wos71Pack(out,apps){
  for(const a of apps||[]){for(const k of ['wosFiles:','wosData71:']){const v=out.idb[k+a.id]==null?await IDB.get(k+a.id,null):null;if(v)out.idb[k+a.id]=v;}}
  for(const k of ['wosData71:arcade','wosStudio71']){const v=await IDB.get(k,null);if(v)out.idb[k]=v;}
}

/* ── Games: the person's own Studio project, not the last game, is what "Restore" puts back ── */
function game71Sig(s){let h=5381;s=String(s||'');for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return s.length+':'+h;}
async function game71Backup(){
  if(GAME53.wrote71&&GAME53.wrote71===game71Sig(WS.files['index.html'])&&await IDB.get('game53-backup',null))return true;
  return(await IDB.set('game53-backup',{files:Object.assign({},WS.files),entry:WS.entry,ts:Date.now()}))!==false;
}

/* ── Forge: research you paid for is still there after a reload ── */
async function forge71Keep(r){if(await IDB.set('resLast71',Object.assign({},r,{at71:Date.now()}))===false)toast('These findings are on screen but not stored: this browser’s storage is full. Save them to the Brain to keep them.',6000);}
async function forge71Back(){
  const r=await IDB.get('resLast71',null);if(RES_LAST||!r||!Array.isArray(r.findings)||!Array.isArray(r.principles)||!$('#res-out'))return false;
  RES_LAST=r;renderFindings(r,$('#res-out'));$('#res-tobrain').disabled=!r.findings.length;
  $('#res-status').textContent='Your last research, from '+new Date(r.at71||Date.now()).toLocaleDateString([],{month:'short',day:'numeric'})+(r.topic?': '+String(r.topic).slice(0,60):'');return true;
}

/* ── Plugins: a file of many goes back in, and what you were typing stays ── */
async function plug71Import(text,by){
  let j;try{j=JSON.parse(text);}catch(_){throw new Error('this file is not JSON');}
  const out={ok:[],bad:[]};
  for(const x of Array.isArray(j)?j:[j]){
    try{const r=plug53From('json',x);if(!r||!r.manifest)throw new Error('there is no plugin in it');const p=await plug53Install(r.manifest,r.code,by);out.ok.push(p);}
    catch(e){out.bad.push(String((x&&(x.name||x.id))||'One item')+': '+String(e&&e.message||e));}
  }
  if(!out.ok.length)throw new Error(out.bad[0]||'there is no plugin in it');return out;
}
/* PURE. What an import did, in one sentence. */
function plug71Said(r){return(r.ok.length===1?'Added “'+r.ok[0].name+'”, switched off. Its audit score is '+r.ok[0].audit.score+'.':'Added '+r.ok.length+' plugins, all switched off.')+(r.bad.length?' Left out '+r.bad.length+': '+r.bad[0]:'');}
function plug71Keep(){const o={};['#plug53-ask','#plug53-src','#plug53-kind'].forEach(s=>{const e=$(s);if(e)o[s]=e.value;});return o;}
function plug71Back(o){const k=$('#plug53-kind');if(k&&o['#plug53-kind']&&k.value!==o['#plug53-kind']){k.value=o['#plug53-kind'];k.onchange&&k.onchange();}
  ['#plug53-ask','#plug53-src'].forEach(s=>{const e=$(s);if(e&&o[s])e.value=o[s];});}

