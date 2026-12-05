/* ═══ PASS 58 — Favorites: a section of your own at the top of the sidebar ═══
   Add a tab by dragging it onto the section, or from its menu (right-click, or press and hold on touch). Drag a favourite to
   reorder it; drag it out of the section to remove it. The buttons here are their own (data-fav58), not .tab[data-view], so
   nothing that counts or orders the real tabs sees them twice. Kept in UI.favs. */
/* PURE. The list with `view` placed at `at` (moved if already there). */
function fav58List(list,view,at){const l=(list||[]).filter(v=>v!==view);const i=Math.max(0,Math.min(l.length,at==null?l.length:+at));l.splice(i,0,view);return l;}
/* PURE. The list without `view`. */
const fav58Without=(list,view)=>(list||[]).filter(v=>v!==view);
const fav58Has=view=>(UI.favs||[]).includes(view);
function fav58Save(list,msg){UI.favs=list;saveUI();const nav=$('#tabs');if(nav)nav._sig42=null;applyTabMode();if(msg)toast(msg,1800);}
function fav58Add(view,at){if(!view)return;const had=fav58Has(view);fav58Save(fav58List(UI.favs,view,at),had?'Moved in Favorites':'Added to Favorites');}
function fav58Remove(view){fav58Save(fav58Without(UI.favs,view),'Removed from Favorites');}
function fav58Toggle(view){fav58Has(view)?fav58Remove(view):fav58Add(view);}
/* Draw the section: a header that folds, the favourites, or a hint when there are none. Called at the end of applyTabMode. */
function fav58Render(nav){
  nav.querySelectorAll('.fav58chip,.fav58,.fav58-empty').forEach(x=>x.remove());
  const favs=(UI.favs||[]).filter(v=>{const t=nav.querySelector(`.tab[data-view="${CSS.escape(v)}"]`);return t&&!(typeof tabHidden==='function'&&tabHidden(v));});
  const folded=(UI.foldedGroups||[]).includes('favs'),cur=typeof currentView==='function'?currentView():'';
  const frag=document.createDocumentFragment();
  const chip=document.createElement('button');chip.type='button';chip.className='fav58chip'+(folded?' folded':'');
  chip.setAttribute('aria-expanded',folded?'false':'true');chip.title=folded?'Show your favourites':'Fold Favorites — drag any tab here to add it';
  chip.innerHTML=`<span class="tg-car" aria-hidden="true">${UI.iconStyle==='emoji'?(folded?'▸':'▾'):ic36('ui:chev')}</span><span class="tg-ico">★ </span>Favorites`+(folded&&favs.length?`<span class="tg-n">${favs.length}</span>`:'');
  frag.appendChild(chip);
  if(!folded){
    favs.forEach(v=>{const src=nav.querySelector(`.tab[data-view="${CSS.escape(v)}"]`);const b=document.createElement('button');b.type='button';
      b.className='tab fav58'+(v===cur?' active':'');b.dataset.fav58=v;b.dataset.tabaction='fav';b.innerHTML=src.innerHTML;b.title=(src.title||src.textContent.trim())+' — favourite (drag to reorder, out to remove)';
      b.setAttribute('aria-label',src.textContent.trim()+' (favourite)');frag.appendChild(b);});
    if(!favs.length){const e=document.createElement('div');e.className='fav58-empty';e.textContent='Drag a tab here, or right-click it → Add to Favorites';frag.appendChild(e);}
  }
  const s42=nav.querySelector('#side42');nav.insertBefore(frag,s42?s42.nextSibling:nav.firstChild);
}
function fav58Sync(){const cur=currentView();document.querySelectorAll('#tabs .fav58').forEach(b=>b.classList.toggle('active',b.dataset.fav58===cur));}
/* Where a tab dropped at (x,y) would go among the favourites, or -1 when the point is not over the section. */
function fav58Zone(x,y){
  const nav=$('#tabs');if(!nav)return -1;const chip=nav.querySelector('.fav58chip');if(!chip)return -1;
  const items=[...nav.querySelectorAll('.fav58,.fav58-empty')];const rs=[chip,...items].map(e=>e.getBoundingClientRect());
  const top=Math.min(...rs.map(r=>r.top))-6,bottom=Math.max(...rs.map(r=>r.bottom))+10,left=Math.min(...rs.map(r=>r.left))-8,right=Math.max(...rs.map(r=>r.right))+8;
  if(x<left||x>right||y<top||y>bottom)return -1;
  const favs=[...nav.querySelectorAll('.fav58')];if(!favs.length)return 0;
  const fr=favs.map(e=>e.getBoundingClientRect());return drag57Slot(fr,x,y,drag57Vertical(fr)||fr.length<2);
}
function fav58Init(){
  const nav=$('#tabs');if(!nav||fav58Init._d)return;fav58Init._d=true;
  nav.addEventListener('click',e=>{
    const c=e.target.closest('.fav58chip');if(c){e.preventDefault();tabGroupToggle('favs');return;}
    const f=e.target.closest('.fav58');if(f){e.preventDefault();go(f.dataset.fav58);fav58Sync();}
  });
  /* drag a favourite: reorder inside the section, remove by dropping outside it */
  let S=null;
  const end=()=>{if(!S)return;const s=S;S=null;clearTimeout(s.timer);if(!s.armed)return;
    if(s.g)s.g.remove();s.b.classList.remove('tab-lift');nav.classList.remove('tab-reordering','fav58-over');
    const at=fav58Zone(s.x,s.y),v=s.b.dataset.fav58;
    if(at<0)fav58Remove(v);else{const l=fav58Without(UI.favs,v),i=(UI.favs||[]).indexOf(v);fav58Save(fav58List(l,v,at>i?at-1:at));}
    const sink=ev=>{ev.stopPropagation();ev.preventDefault();};nav.addEventListener('click',sink,{capture:true,once:true});setTimeout(()=>nav.removeEventListener('click',sink,{capture:true}),400);};
  const arm=()=>{const b=S.b,r=b.getBoundingClientRect();S.armed=true;S.dx=S.x0-r.left;S.dy=S.y0-r.top;
    const g=b.cloneNode(true);g.classList.add('tab-ghost');g.classList.remove('active');g.setAttribute('aria-hidden','true');
    g.style.cssText=`position:fixed;left:0;top:0;width:${r.width}px;height:${r.height}px;margin:0;transform:translate3d(${r.left}px,${r.top}px,0)`;document.body.appendChild(g);S.g=g;
    b.classList.add('tab-lift');nav.classList.add('tab-reordering');try{nav.setPointerCapture(S.pid);}catch(_){}};
  nav.addEventListener('pointerdown',e=>{if(e.button>0)return;const b=e.target.closest('.fav58');if(!b)return;
    S={b,pid:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,armed:false,mouse:e.pointerType==='mouse'};
    if(!S.mouse)S.timer=setTimeout(()=>{if(S&&!S.armed)arm();},TAB_DRAG_HOLD);});
  nav.addEventListener('pointermove',e=>{if(!S||e.pointerId!==S.pid)return;
    if(!S.armed){const d=Math.hypot(e.clientX-S.x0,e.clientY-S.y0);if(S.mouse){if(d>6&&(e.buttons&1))arm();else return;}else{if(d>8){clearTimeout(S.timer);S=null;}return;}}
    e.preventDefault();S.x=e.clientX;S.y=e.clientY;S.g.style.transform=`translate3d(${S.x-S.dx}px,${S.y-S.dy}px,0) scale(1.04)`;
    nav.classList.toggle('fav58-over',fav58Zone(S.x,S.y)>=0);},{passive:false});
  nav.addEventListener('pointerup',e=>{if(S&&e.pointerId===S.pid){S.x=e.clientX;S.y=e.clientY;end();}});
  nav.addEventListener('pointercancel',()=>{if(S){S.x=-1e6;S.y=-1e6;if(S.armed){if(S.g)S.g.remove();S.b.classList.remove('tab-lift');nav.classList.remove('tab-reordering','fav58-over');}clearTimeout(S.timer);S=null;applyTabMode();}});
}
