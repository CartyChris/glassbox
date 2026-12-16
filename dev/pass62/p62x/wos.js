/* ═══════════════════ PASS 62 — WebOS: draw a box to select, right-click (or hold) for a menu ═══════════════════
   • Drag on the empty desktop and a highlighted box selects every icon it touches; ⇧/⌘ adds, ⇧/⌘-click toggles one, dragging
     any selected icon moves them all, Escape or a click on the desktop clears.
   • Right-click, or hold a finger, on the desktop, an icon, a selection, a window's title bar or a dock icon. The menu is the
     app's own (menu59) and holding is the app's own long press (hold59), which sends the same right-click.
   • Keys while the desktop has focus: ⌘A, Enter, Delete, Escape, Shift+F10. */
const WOS62={sel:new Set(),mq:null,eat:0,at:0};
const WOS62_NOT='.wos-icon,.wos-win,#wos-pet,.wos-widgets,.wos-notifpanel,.wos-start,.wos-pal,.wos-toasts,.wos-saver';
/* PURE. The box between two points, kept inside the desktop. */
function wos62Box(x0,y0,x1,y1,w,h){
  const c=(v,m)=>Math.max(0,Math.min(m,v)),a=c(x0,w),b=c(x1,w),d=c(y0,h),e=c(y1,h);
  return{x:Math.min(a,b),y:Math.min(d,e),w:Math.abs(a-b),h:Math.abs(d-e)};
}
/* PURE. Which icons a box touches. rects: [{id,x,y,w,h}] */
function wos62Hits(box,rects){
  return(rects||[]).filter(r=>r.x<box.x+box.w&&r.x+r.w>box.x&&r.y<box.y+box.h&&r.y+r.h>box.y).map(r=>r.id);
}
/* PURE. How far a group may move so that every icon stays on the desktop. */
function wos62Shift(group,dx,dy,mx,my){
  const xs=group.map(g=>g.x),ys=group.map(g=>g.y),lim=(d,lo,hi,m)=>Math.max(-lo,Math.min(Math.max(0,m-hi),d));
  return{dx:lim(dx,Math.min(...xs),Math.max(...xs),mx),dy:lim(dy,Math.min(...ys),Math.max(...ys),my)};
}
/* PURE. n places in rows, starting at (x,y), wrapping at the right edge. */
function wos62Line(n,x,y,cw,ch,W){
  const cols=Math.max(1,Math.floor((W-x-8)/cw)),o=[];for(let i=0;i<n;i++)o.push({x:x+(i%cols)*cw,y:y+Math.floor(i/cols)*ch});return o;
}
/* PURE. What a menu offers, as [action,label,detail]. c: what is true of the thing pressed. */
function wos62Items(kind,c){
  c=c||{};
  if(kind==='desk')return[['ai','New app from a description…'],['paste','Paste HTML as an app…'],['browser','Open Browser'],['linux','Open Linux'],
    ['all','Select all'],['arrange','Arrange icons'],['sort','Sort by name'],...(c.open?[['tile','Tile windows']]:[]),['wall','Change wallpaper…'],...(c.wall?[['nowall','Remove wallpaper']]:[]),['custom','Customise']];
  if(kind==='icon')return[['open','Open'],['pin',c.pinned?'Remove from dock':'Keep in dock'],...(c.installed?[['rename','Rename…'],['export','Export']]:[]),
    ...(c.moved?[['reset','Reset position']]:[]),...(c.installed?[['remove','Remove…','its files go with it']]:c.extra?[['off','Remove from desktop']]:[])];
  if(kind==='sel')return[['openall','Open '+(c.n>8?'the first 8':'all '+c.n)],['line','Line up'],...(c.inst?[['removeall','Remove '+c.inst+' installed app'+(c.inst>1?'s':'')+'…','their files go with them']]:[]),['clear','Clear selection']];
  if(kind==='win')return[...(c.min?[['restore','Restore']]:[['min','Minimise'],['max',c.max?'Restore size':'Maximise'],['left','Snap left'],['right','Snap right']]),['close','Close'],...(c.others?[['others','Close the other '+(c.others>1?c.others+' windows':'window')]]:[])];
  if(kind==='dock')return[['open','Open'],['pin',c.pinned?'Remove from dock':'Keep in dock'],...(c.win?[['close','Close its window']]:[])];
  return[];
}
/* PURE. The pet's place until someone moves it: the bottom corner, above a floating dock, away from the icons. */
function wos62PetAt(p,W,H,floating){
  const set=p&&(p.x!==70||p.y!==420),mx=Math.max(0,W-86),my=Math.max(0,H-(floating?176:100));
  return set?{x:Math.max(0,Math.min(Math.max(0,W-80),p.x)),y:Math.max(0,Math.min(Math.max(0,H-96),p.y))}:{x:mx,y:my};
}
function wos62Pet(){
  const d=$('#wos-desk'),r=$('#wos-root');if(!d||!d.clientWidth)return WOS.pet||{x:70,y:420};
  const p=wos62PetAt(WOS.pet,d.clientWidth,d.clientHeight,r.hasAttribute('data-wglassy')),e=$('#wos-pet');if(e)e.classList.toggle('r62',p.x>d.clientWidth/2);   /* its speech bubble opens inwards */
  return p;
}
const wos62Inst=id=>(WOS.apps||[]).some(a=>a.id===id);
function wos62Sel(ids){WOS62.sel=new Set(ids);wos62Paint();}
function wos62Paint(){
  const d=$('#wos-desk');if(d&&!d.hasAttribute('tabindex'))d.setAttribute('tabindex','-1');   /* so the keyboard can be on the desktop */
  $$('#wos-root .wos-icon').forEach(b=>{const on=WOS62.sel.has(b.dataset.wicon);if(b.classList.contains('sel62')!==on)b.classList.toggle('sel62',on);});
  const h=$('#wos-root .wos-icons');if(h){const v=h.closest('.view'),s=h.scrollHeight>h.clientHeight+4||!!v&&v.scrollHeight>v.clientHeight+4;if(h.classList.contains('scroll62')!==s)h.classList.toggle('scroll62',s);}
}
function wos62MarqueeStart(ev,desk){
  const r=desk.getBoundingClientRect(),add=ev.shiftKey||ev.metaKey||ev.ctrlKey;
  WOS62.mq={id:ev.pointerId,mouse:ev.pointerType==='mouse',r,x:ev.clientX-r.left,y:ev.clientY-r.top,el:null,base:add?[...WOS62.sel]:[],add,
    rects:$$('#wos-root .wos-icon').map(b=>{const q=b.getBoundingClientRect();return{id:b.dataset.wicon,x:q.left-r.left,y:q.top-r.top,w:q.width,h:q.height};})};
}
function wos62MarqueeMove(ev){
  const m=WOS62.mq;if(!m||ev.pointerId!==m.id)return;
  if(ev.pointerType==='mouse'&&!ev.buttons)return wos62MarqueeEnd();   /* let go where the page could not see it */
  const x=ev.clientX-m.r.left,y=ev.clientY-m.r.top;
  if(!m.el){if(Math.hypot(x-m.x,y-m.y)<5)return;m.el=document.createElement('div');m.el.className='wos-mq62';const d=$('#wos-desk');d.appendChild(m.el);try{d.setPointerCapture(m.id);}catch(_){}}   /* an app window's frame would swallow the rest of the drag */
  const b=wos62Box(m.x,m.y,x,y,m.r.width,m.r.height);
  m.el.style.cssText=`left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px`;
  wos62Sel(m.base.concat(wos62Hits(b,m.rects)));
}
function wos62MarqueeEnd(){const m=WOS62.mq;WOS62.mq=null;if(m&&m.el){m.el.remove();if(m.mouse)WOS62.eat=Date.now()+400;}   /* a finger drag makes no click to swallow */}
/* a drag that starts on a selected icon carries the selection */
function wos62Group(id){
  if(WOS62.sel.size<2||!WOS62.sel.has(id))return null;const all=wosAllApps();
  return[...WOS62.sel].map(k=>{const i=all.findIndex(a=>a.id===k);return i<0?null:Object.assign({id:k},wosIconPos(k,i));}).filter(Boolean);
}
function wos62GroupMove(D,dx,dy,r){
  const s=wos62Shift(D.group,dx,dy,r.width-70,r.height-80);
  D.group.forEach(g=>{const p=WOS.iconPos[g.id]={x:g.x+s.dx,y:g.y+s.dy},el=$(`#wos-root .wos-icon[data-wicon="${CSS.escape(g.id)}"]`);if(el){el.style.left=p.x+'px';el.style.top=p.y+'px';}});
}
/* first look at every click on the desktop; true = handled */
function wos62Click(ev){
  if(Date.now()<WOS62.eat){WOS62.eat=0;return true;}
  const ic=ev.target.closest('.wos-icon'),add=ev.shiftKey||ev.metaKey||ev.ctrlKey;
  if(ic&&add&&!(WOS_DRAG&&WOS_DRAG.moved)){const s=WOS62.sel,id=ic.dataset.wicon;if(s.has(id))s.delete(id);else s.add(id);wos62Paint();return true;}
  if(!add&&WOS62.sel.size&&!(WOS_DRAG&&WOS_DRAG.moved)&&(ic||wos62Empty(ev.target)))wos62Sel([]);
  return false;
}
function wos62Empty(t){return!!(t&&t.closest&&t.closest('#wos-desk')&&!t.closest(WOS62_NOT));}
/* ── the menu ── */
function wos62Target(t){
  let e;if((e=t.closest('.wos-dockb[data-wrestore]')))return{kind:'win',id:e.dataset.wrestore,el:e};
  if((e=t.closest('[data-w56focus]')))return{kind:'win',id:e.dataset.w56focus,el:e};
  if((e=t.closest('.wos-dockb[data-wicon]')))return{kind:'dock',id:e.dataset.wicon,el:e};
  if((e=t.closest('.wos-bar[data-wbar]')))return{kind:'win',id:e.dataset.wbar,el:e};
  if((e=t.closest('.wos-icon[data-wicon]'))){const id=e.dataset.wicon;if(WOS62.sel.size>1&&WOS62.sel.has(id))return{kind:'sel',el:e};return{kind:'icon',id,el:e};}
  return wos62Empty(t)||t.id==='wos-desk'?{kind:'desk',el:$('#wos-desk')}:null;
}
function wos62Ctx(t){
  const wins=(WOS.wins||[]).filter(w=>!w.closed),w=wins.find(x=>x.id===t.id);
  return{pinned:(WOS.dock||WOS56_PINS).includes(t.id),installed:wos62Inst(t.id),moved:!!WOS.iconPos[t.id],extra:WOS_EXTRAS.some(x=>x.id===t.id),n:WOS62.sel.size,
    inst:[...WOS62.sel].filter(wos62Inst).length,open:wins.filter(x=>!x.min).length,wall:!!WOS.wallpaper,min:!!(w&&w.min),max:!!(w&&w.max),others:w?wins.length-1:0,win:wins.some(x=>x.app===t.id)};
}
function wos62Menu(t,x,y){
  const items=wos62Items(t.kind,wos62Ctx(t));if(!items.length)return null;
  if(t.kind==='icon')wos62Sel([t.id]);else if(t.kind==='dock'||t.kind==='win')wos62Sel([]);
  wos62MarqueeEnd();WOS62.eat=0;WOS_DRAG=null;wosStartMenu(false);
  const at={getBoundingClientRect:()=>({left:x,right:x,top:y,bottom:y}),focus(){try{(t.el&&t.el.isConnected?t.el:$('#wos-desk')).focus({preventScroll:true});}catch(_){}}};
  const m=menu59(at,items.map(i=>({l:i[1],d:i[2],run:()=>{at.focus();wos62Do(t,i[0]);}})));m.classList.add('wosm62');m._back=at.focus;
  if(document.fullscreenElement&&document.fullscreenElement!==document.documentElement)document.fullscreenElement.appendChild(m);   /* only what is inside a full-screen element is drawn */
  m.style.top=Math.max(8,Math.min(y+2,innerHeight-m.offsetHeight-8))+'px';   /* offsetHeight: the opening animation shrinks its measured box */
  if(!matchMedia('(pointer:coarse)').matches)m.querySelector('button').focus();return m;
}
async function wos62Do(t,act){
  const id=t.id,sel=[...WOS62.sel],wins=()=>(WOS.wins||[]).filter(w=>!w.closed),app=id&&wosApp(id);
  if(t.kind==='win'){const w=wins().find(x=>x.id===id);if(!w)return;
    if(act==='restore'){w.min=false;w.z=++WOS.z;saveWos();wosRender();}else if(act==='min')wosMin(id);else if(act==='max')wosMax(id);else if(act==='left'||act==='right')wosSnap(id,act);
    else if(act==='close')wosClose(id);else if(act==='others'){wins().forEach(x=>{if(x.id!==id)x.closed=true;});saveWos();wosRender();}return;}
  if(act==='open')return void wosOpen(id);
  if(act==='pin'){const pins=(WOS.dock||WOS56_PINS).slice(),i=pins.indexOf(id);if(i>=0)pins.splice(i,1);else pins.push(id);WOS.dock=pins;saveWos();wosRender();return;}
  if(act==='close'){const w=wins().find(x=>x.app===id);if(w)wosClose(w.id);return;}
  if(act==='rename'){const a=(WOS.apps||[]).find(x=>x.id===id),n=a&&prompt('New name',a.name);if(n&&n.trim()){a.name=n.trim().slice(0,60);saveWos();wosRender();}return;}
  if(act==='export')return wosExportApp(id);
  if(act==='reset'){delete WOS.iconPos[id];saveWos();wosRender();return;}
  if(act==='off')return void wosExtraToggle(id,false);
  if(act==='remove')return wos62Remove([id]);
  if(act==='removeall')return wos62Remove(sel);
  if(act==='openall'){sel.slice(0,8).forEach(k=>wosOpen(k));wos62Sel([]);return;}
  if(act==='clear')return wos62Sel([]);
  if(act==='line'){const all=wosAllApps(),ps=sel.map(k=>({k,p:wosIconPos(k,all.findIndex(a=>a.id===k))})).sort((a,b)=>a.p.y-b.p.y||a.p.x-b.p.x),d=$('#wos-desk');
    const at=wos62Line(ps.length,Math.min(...ps.map(q=>q.p.x)),Math.min(...ps.map(q=>q.p.y)),WOS_GRID39.w,WOS_GRID39.h||92,d.clientWidth);ps.forEach((q,i)=>{WOS.iconPos[q.k]=at[i];});saveWos();wosRender();return;}
  if(act==='ai'||act==='paste')return wosNewApp(act);
  if(act==='browser'||act==='linux')return void wosOpen(act);
  if(act==='custom')return void wosOpen('settings');
  if(act==='all')return wos62Sel(wosAllApps().map(a=>a.id));
  if(act==='tile')return wosTile();
  if(act==='arrange'){WOS.iconPos={};saveWos();wosRender();return;}
  if(act==='sort'){const g=WOS_GRID39;WOS.iconPos={};wosAllApps().slice().sort((a,b)=>a.name.localeCompare(b.name)).forEach((a,i)=>{WOS.iconPos[a.id]={x:18+Math.floor(i/g.rows)*g.w,y:16+(i%g.rows)*(g.h||92)};});saveWos();wosRender();return;}
  if(act==='nowall'){WOS.wallpaper='';saveWos();wosRender();return;}
  if(act==='wall')wos62Wall();
}
function wos62Remove(ids){
  const l=ids.filter(wos62Inst);if(!l.length)return void wosToast('Built-in apps stay','Only apps you installed can be removed.','info');
  const names=l.map(k=>'“'+wosApp(k).name+'”');
  if(!confirm('Remove '+(l.length>3?names.slice(0,3).join(', ')+' and '+(l.length-3)+' more':names.join(', '))+'? '+(l.length>1?'Their':'Its')+' files go with '+(l.length>1?'them':'it')+'.'))return;
  l.forEach(wosUninstall);wos62Sel([]);
}
function wos62Wall(){
  const i=document.createElement('input');i.type='file';i.accept='image/*';
  i.onchange=()=>{const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{WOS.wallpaper=String(r.result);saveWos();wosRender();};r.readAsDataURL(f);};i.click();
}
/* ── listeners ── */
function wos62Init(root){
  if(wos62Init._d)return;wos62Init._d=true;
  root.addEventListener('pointerdown',ev=>{
    if(ev.button!==0||!ev.isPrimary||!wos62Empty(ev.target))return;
    const sc=ev.target.closest('.wos-icons');if(sc&&ev.pointerType==='mouse'&&ev.offsetX>sc.clientWidth&&ev.target===sc)return;   /* its scrollbar */
    const d=$('#wos-desk');
    wos62MarqueeStart(ev,d);if(ev.pointerType==='mouse'){ev.preventDefault();d.focus({preventScroll:true});}
  });
  document.addEventListener('pointermove',wos62MarqueeMove);
  ['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,ev=>{if(WOS62.mq&&ev.pointerId===WOS62.mq.id)wos62MarqueeEnd();}));
  root.addEventListener('contextmenu',ev=>{
    const t=wos62Target(ev.target);if(!t)return;ev.preventDefault();
    if(ev._hold59)WOS62.at=Date.now();else if(Date.now()-WOS62.at<700)return;   /* the same hold, reported again by the system */
    wos62Menu(t,ev.clientX,ev.clientY);
  });
  document.addEventListener('keydown',ev=>{
    if(currentView()!=='webos')return;
    const open=document.querySelector('.menu59');
    if(open){if(ev.key==='Escape'){ev.preventDefault();ev.stopPropagation();open.remove();if(open._back)open._back();}return;}   /* Escape closes the menu, not the window under it */
    const f=document.activeElement,ic=f&&f.closest&&f.closest('#wos-root .wos-icon'),on=f&&(f.id==='wos-desk'||ic||(f===document.body&&WOS62.sel.size));if(!on)return;
    const k=ev.key,done=()=>{ev.preventDefault();ev.stopPropagation();};
    if((ev.metaKey||ev.ctrlKey)&&k.toLowerCase()==='a'){done();return wos62Sel(wosAllApps().map(a=>a.id));}
    if(k==='Escape'&&WOS62.sel.size){done();return wos62Sel([]);}
    if(k==='Enter'&&WOS62.sel.size&&!ic){done();return void wos62Do({kind:'sel'},'openall');}
    if(k==='Delete'||k==='Backspace'){const l=WOS62.sel.size?[...WOS62.sel]:ic?[ic.dataset.wicon]:[];if(l.length){done();wos62Remove(l);}return;}
    if(k==='ContextMenu'||(ev.shiftKey&&k==='F10')){done();
      const el=ic||(WOS62.sel.size?$(`#wos-root .wos-icon[data-wicon="${CSS.escape([...WOS62.sel][0])}"]`):null),q=(el||$('#wos-desk')).getBoundingClientRect();
      wos62Menu(wos62Target(el||$('#wos-desk')),el?q.left+q.width/2:q.left+40,el?q.top+q.height/2:q.top+40);}
  },true);
}

