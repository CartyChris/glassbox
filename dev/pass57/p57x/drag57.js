/* ═══ PASS 57 — dragging a tab carries it, and it lands where you let go ═══
   Before: the drop target was chosen by x alone, which is right for a horizontal bar and wrong for the sidebar, where every
   tab shares the same x — the first tab always "won", so every dragged tab jumped to the top of the list. Now the target is
   the nearest tab in 2-D, only within the tab's own section, and the slot follows the list's direction. A floating copy of
   the tab follows the pointer (transform only, one write per frame); the others slide out of its way (FLIP); the list
   scrolls when you hold near its edge. Mouse: the drag starts after 6 px of movement. Touch and pen: press and hold. */
/* PURE. How far a point is outside a rect (0 inside). y may be omitted for a horizontal bar. */
function drag57Dist(r,x,y){
  const dx=x<r.left?r.left-x:x>r.right?x-r.right:0,dy=y==null?0:(y<r.top?r.top-y:y>r.bottom?y-r.bottom:0);return dx+dy;
}
/* PURE. Do these rects (in order) run down the page? */
function drag57Vertical(rects){
  if(!rects||rects.length<2)return false;const a=rects[0],b=rects[1];return Math.abs(b.top-a.top)>Math.abs(b.left-a.left);
}
/* PURE. Where the held item goes among the others (their rects in order): the index to insert before. */
function drag57Slot(rects,x,y,vert){
  for(let i=0;i<rects.length;i++){const r=rects[i],mid=vert?r.top+r.height/2:r.left+r.width/2;if((vert?y:x)<mid)return i;}
  return rects.length;
}
function drag57Group(view){const g=(typeof TAB_GROUPS!=='undefined'?TAB_GROUPS:[]).find(g=>(g.views||[]).includes(view));return g?g.id:'';}
function tabDropTarget(nav,held,x,y){
  let best=null,bestD=Infinity;const grp=held&&held.dataset?drag57Group(held.dataset.view):'';
  [...nav.querySelectorAll('.tab[data-view]')].forEach(t=>{
    if(t===held)return;if(grp&&drag57Group(t.dataset.view)!==grp)return;
    const r=t.getBoundingClientRect();if(!r.width)return;
    const d=drag57Dist(r,x,y);if(d<bestD){bestD=d;best=t;}
  });
  return best;
}
function initTabDrag(){
  const nav=$('#tabs');if(!nav||initTabDrag._done)return;initTabDrag._done=true;
  let S=null;
  const scroller=()=>{for(let a=nav;a&&a!==document.body;a=a.parentElement){const s=getComputedStyle(a);if(/(auto|scroll)/.test(s.overflowY+s.overflowX)&&(a.scrollHeight>a.clientHeight+2||a.scrollWidth>a.clientWidth+2))return a;}return null;};
  const peersOf=t=>{const g=drag57Group(t.dataset.view);return [...nav.querySelectorAll('.tab[data-view]')].filter(x=>!g||drag57Group(x.dataset.view)===g);};
  const end=commit=>{
    if(!S)return;const s=S;S=null;clearTimeout(s.timer);cancelAnimationFrame(s.raf);
    if(!s.armed)return;
    nav.classList.remove('tab-reordering');
    const fin=()=>{if(s.ghost)s.ghost.remove();s.t.classList.remove('tab-lift');
      s.peers.forEach(p=>{p.style.transition='';p.style.transform='';});
      if(commit){UI.tabOrder=[...nav.querySelectorAll('.tab[data-view]')].map(x=>x.dataset.view);saveUI();}
      applyTabMode();if(commit&&s.moved){toast('Order saved',1400);try{sfx('done');}catch(_){}}};
    if(s.ghost&&!s.reduce){const r=s.t.getBoundingClientRect();s.ghost.style.transition='transform .16s cubic-bezier(.2,.8,.2,1)';
      s.ghost.style.transform=`translate3d(${r.left}px,${r.top}px,0)`;setTimeout(fin,170);}else fin();
    /* swallow the click that follows a drag, or releasing would also navigate */
    const sink=ev=>{ev.stopPropagation();ev.preventDefault();};nav.addEventListener('click',sink,{capture:true,once:true});
    setTimeout(()=>nav.removeEventListener('click',sink,{capture:true}),400);   // a drag released elsewhere has no click to swallow
  };
  const arm=()=>{
    const t=S.t,r=t.getBoundingClientRect();S.armed=true;
    S.peers=peersOf(t);S.vert=drag57Vertical(S.peers.map(p=>p.getBoundingClientRect()))||getComputedStyle(nav).flexDirection.indexOf('column')===0;
    S.dx=S.x0-r.left;S.dy=S.y0-r.top;S.reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;S.sc=scroller();
    const g=t.cloneNode(true);g.classList.add('tab-ghost');g.classList.remove('active','tab-lift');g.removeAttribute('id');g.setAttribute('aria-hidden','true');g.tabIndex=-1;
    g.style.cssText=`position:fixed;left:0;top:0;width:${r.width}px;height:${r.height}px;margin:0;transform:translate3d(${r.left}px,${r.top}px,0)`;
    document.body.appendChild(g);S.ghost=g;t.classList.add('tab-lift');nav.classList.add('tab-reordering');
    try{nav.setPointerCapture(S.pid);}catch(_){}
    try{navigator.vibrate&&navigator.vibrate(8);}catch(_){}
    S.lx=S.x0;S.ly=S.y0;frame();
  };
  const frame=()=>{
    if(!S||!S.armed)return;S.raf=0;
    const x=S.lx,y=S.ly,t=S.t;
    S.ghost.style.transform=`translate3d(${x-S.dx}px,${y-S.dy}px,0) scale(1.04)`;
    /* where it would land: layout positions (offsetTop/Left ignore the slide animations, so the slot does not jitter) */
    const others=S.peers.filter(p=>p!==t),tr=t.getBoundingClientRect(),bx=tr.left-t.offsetLeft,by=tr.top-t.offsetTop;
    const rects=others.map(o=>({left:o.offsetLeft+bx,top:o.offsetTop+by,width:o.offsetWidth,height:o.offsetHeight}));
    const i=drag57Slot(rects,x,y,S.vert),ref=i<others.length?others[i]:(others.length?others[others.length-1].nextSibling:null);
    const next=(()=>{let n=t.nextElementSibling;while(n&&!S.peers.includes(n))n=n.nextElementSibling;return n;})();
    const want=i<others.length?others[i]:null;
    if(next!==want&&ref!==t){
      const first=new Map(others.map(o=>[o,o.getBoundingClientRect()]));
      t.parentNode.insertBefore(t,ref);S.moved=true;
      if(!S.reduce)others.forEach(o=>{const a=first.get(o),b=o.getBoundingClientRect(),ddx=a.left-b.left,ddy=a.top-b.top;
        if(!ddx&&!ddy)return;o.style.transition='none';o.style.transform=`translate3d(${ddx}px,${ddy}px,0)`;o.getBoundingClientRect();
        o.style.transition='transform .18s cubic-bezier(.2,.8,.2,1)';o.style.transform='';});
    }
    /* hold near the list's edge to scroll it */
    let more=false;
    if(S.sc){const r=S.sc.getBoundingClientRect(),z=44;
      if(S.vert){if(y<r.top+z){S.sc.scrollTop-=Math.ceil((r.top+z-y)/4);more=true;}else if(y>r.bottom-z){S.sc.scrollTop+=Math.ceil((y-(r.bottom-z))/4);more=true;}}
      else{if(x<r.left+z){S.sc.scrollLeft-=Math.ceil((r.left+z-x)/4);more=true;}else if(x>r.right-z){S.sc.scrollLeft+=Math.ceil((x-(r.right-z))/4);more=true;}}}
    if(more)S.raf=requestAnimationFrame(frame);
  };
  nav.addEventListener('pointerdown',e=>{
    if(e.button>0)return;const t=e.target.closest('.tab[data-view]');if(!t)return;
    S={t,pid:e.pointerId,x0:e.clientX,y0:e.clientY,armed:false,moved:false,mouse:e.pointerType==='mouse',raf:0,timer:0};
    if(!S.mouse)S.timer=setTimeout(()=>{if(S&&!S.armed)arm();},TAB_DRAG_HOLD);
  });
  nav.addEventListener('pointermove',e=>{
    if(!S||e.pointerId!==S.pid)return;
    if(!S.armed){const d=Math.hypot(e.clientX-S.x0,e.clientY-S.y0);
      if(S.mouse){if(d>6&&(e.buttons&1))arm();else return;}
      else{if(d>8){clearTimeout(S.timer);S=null;}return;}}   // a swipe scrolls, it does not drag
    e.preventDefault();S.lx=e.clientX;S.ly=e.clientY;if(!S.raf)S.raf=requestAnimationFrame(frame);
  },{passive:false});
  nav.addEventListener('pointerup',e=>{if(!S||e.pointerId!==S.pid)return;
    if(S.armed){S.lx=e.clientX;S.ly=e.clientY;cancelAnimationFrame(S.raf);S.raf=0;frame();}   // the release point decides the slot, even mid-frame
    end(true);});
  nav.addEventListener('pointercancel',()=>end(false));
  addEventListener('keydown',e=>{if(e.key==='Escape'&&S&&S.armed)end(false);});
  /* Keyboard: Cmd/Ctrl + arrows moves the focused tab (up/down too, for the sidebar). */
  nav.addEventListener('keydown',e=>{
    if(!(e.metaKey||e.ctrlKey))return;
    const t=e.target.closest&&e.target.closest('.tab[data-view]');if(!t)return;
    const d=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:e.key==='ArrowRight'||e.key==='ArrowDown'?1:0;
    if(!d)return;
    e.preventDefault();
    if(tabMove(t.dataset.view,d)){
      const again=$(`#tabs .tab[data-view="${t.dataset.view}"]`);
      if(again){again.focus();again.scrollIntoView({block:'nearest',inline:'nearest'});}
      toast('Moved '+(d<0?'up':'down'),1200);
    }
  });
}
