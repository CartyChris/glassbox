/* ═══════════════════ PASS 43 — THE PHONE TAB BAR: STEADY ON iOS, AND YOURS TO ARRANGE ═══════════════════
   What made the bar "glitch" as a Home Screen app, each measured in WebKit before it was fixed (dev/pass43/pw/iosprobe.mjs):
     · the whole page could rubber-band — bar included — when a list hit its end: nothing set overscroll-behavior, and the
       Home Screen gap fix makes the page taller than the screen, so iOS had something to bounce
     · a grey flash on every tap, labels that selected on a long press, and no press state at all: iOS only shows :active
       when the page listens for touchstart, and nothing did
     · the sections row under the title was rebuilt on every switch (and scrolled with scrollIntoView, which may move the page)
     · every resize event — dozens while the keyboard slides — rewrote two attributes on <html>, restyling the whole app
     · the keyboard: iOS leaves a fixed bar where the layout viewport ends, so it floated over the keyboard and jumped when
       it closed. A native app hides its tab bar while you type; this one now does too
   Customising: 2–5 tabs plus All. A tab is a group of sections or a single page; any icon (120), any name, drag to
   reorder tabs and sections, labels always / selected only / off, and a tab can reopen where you left it or at its start.
   Every section that is switched on stays in exactly one tab (hub39Complete), so nothing can be lost by rearranging. */
function editable43(el){
  if(!el||el.disabled||el.readOnly)return false;
  if(el.isContentEditable)return true;
  const t=el.tagName;if(t==='TEXTAREA'||t==='SELECT')return true;
  return t==='INPUT'&&!/^(button|submit|reset|checkbox|radio|range|color|file|image|hidden)$/i.test(el.type||'text');
}
const coarse43=()=>{try{return matchMedia('(pointer:coarse)').matches;}catch(_){return false;}};
function kb43Set(on){
  if(NAV43.kb===on)return;NAV43.kb=on;
  document.documentElement.setAttribute('data-kb',on?'1':'0');
}
function nav43Boot(){
  /* iOS shows :active (the press state) only on pages that listen for touchstart */
  document.addEventListener('touchstart',()=>{},{passive:true});NAV43.touch=true;
  document.addEventListener('focusin',e=>{if(coarse43()&&editable43(e.target)){clearTimeout(NAV43.kbT);kb43Set(true);}});
  document.addEventListener('focusout',()=>{clearTimeout(NAV43.kbT);
    NAV43.kbT=setTimeout(()=>{if(!editable43(document.activeElement))kb43Set(false);},180);});
  if(window.visualViewport)visualViewport.addEventListener('resize',()=>{
    const small=visualViewport.height<innerHeight*0.72;
    if(small&&coarse43())kb43Set(true);else if(!small&&!editable43(document.activeElement))kb43Set(false);},{passive:true});
}
/* Write only what changed: a resize storm must not restyle the app. */
function attr43(el,k,v){if(el.getAttribute(k)!==v)el.setAttribute(k,v);}

/* ── tabs: pure helpers ───────────────────────────────────────────────── */
function hub43Clone(slots){return (slots||[]).map(s=>({id:s.id,label:s.label,icon:s.icon,views:(s.views||[]).slice()}));}
function hub43Prune(n){const k=n.filter(s=>s.views.length);return k.length?k:n.slice(0,1);}
/* PURE. Move item `from` to position `to`. */
function hub43Reorder(list,from,to){
  const a=(list||[]).slice();if(from===to||from<0||to<0||from>=a.length||to>=a.length)return a;
  const [x]=a.splice(from,1);a.splice(to,0,x);return a;
}
/* PURE. A section into tab `to` at `at` (end if omitted); a tab left empty disappears (never the last one). */
function hub43MoveView(slots,view,to,at){
  const n=hub43Clone(slots);if(!n[to])return n;
  n.forEach(s=>{s.views=s.views.filter(v=>v!==view);});
  const t=n[to],i=at==null?t.views.length:Math.max(0,Math.min(t.views.length,at));t.views.splice(i,0,view);
  return hub43Prune(n);
}
/* PURE. A section becomes a tab of its own. Refused at the maximum. */
function hub43Add(slots,view,label,icon){
  const n=hub43Clone(slots);
  if(n.length>=HUB43_MAX)return{slots:n,error:'The bar holds '+HUB43_MAX+' tabs and All. Remove one first.'};
  n.forEach(s=>{s.views=s.views.filter(v=>v!==view);});
  let id='p:'+view;while(n.some(s=>s.id===id))id+='+';
  n.push({id,label:String(label||view).slice(0,18),icon:icon||view,views:[view]});
  return{slots:hub43Prune(n)};
}
/* PURE. Remove a tab; its sections join the tab on its left (the second one, for the first). */
function hub43Remove(slots,i){
  const n=hub43Clone(slots);
  if(n.length<=HUB43_MIN||!n[i])return{slots:n,error:'Keep at least '+HUB43_MIN+' tabs.'};
  n[i>0?i-1:1].views.push(...n[i].views);n.splice(i,1);return{slots:n};
}
const hub43Short=l=>String(l||'').split(/\s*&\s*|\s*,\s*/)[0].split(' ').slice(0,2).join(' ').slice(0,14)||'Tab';
/* PURE. One tab per group of sections, the biggest groups first (at most `max`, in the groups' own order); the groups
   left over join the nearest group that got a tab. */
function hub43FromGroups(visible,groupOf,groups,max){
  const m=max||4,by={},ids=(groups||[]).map(g=>g.id);
  (visible||[]).forEach(v=>{const g=groupOf(v)||'other';(by[g]=by[g]||[]).push(v);});
  const order=ids.filter(id=>by[id]).concat(Object.keys(by).filter(id=>!ids.includes(id)));
  const keep=order.slice().sort((a,b)=>by[b].length-by[a].length||order.indexOf(a)-order.indexOf(b)).slice(0,m);
  const kept=order.filter(id=>keep.includes(id));
  const slots=kept.map(id=>{const g=(groups||[]).find(x=>x.id===id);return{id:'g:'+id,label:hub43Short(g?g.label:id),icon:'g:'+id,views:by[id].slice()};});
  order.filter(id=>!keep.includes(id)).forEach(id=>{
    const i=order.indexOf(id);let best=0,d=1e9;
    kept.forEach((k,j)=>{const dd=Math.abs(order.indexOf(k)-i);if(dd<d){d=dd;best=j;}});
    slots[best].views.push(...by[id]);
  });
  return slots;
}
/* PURE. Every icon a tab can wear: the section icons, the group icons, and the line-icon set. */
function hub43IconKeys(sections,lines){
  return Object.keys(sections||{}).filter(k=>!/^ui:(x|chev|more|side|cmd|sun|moon)$/.test(k)).concat(Object.keys(lines||{}).map(k=>'l:'+k));
}
function hub43IconName(k){
  if(/^l:/.test(k))return k.slice(2).replace(/-/g,' ');
  if(/^g:/.test(k)){const g=(typeof TAB_GROUPS!=='undefined'?TAB_GROUPS:[]).find(x=>x.id===k.slice(2));return (g?g.label:k.slice(2))+' (group)';}
  if(/^ui:/.test(k))return k.slice(3);
  const t=REGISTRY.tabs.find(x=>x.id===k);return t?t.text:k;
}

/* ── drag to reorder (pointer events: mouse, pen and touch alike) ───────── */
function sortable43(list,itemSel,handleSel,onDrop){
  list.addEventListener('pointerdown',e=>{const h=e.target.closest(handleSel);if(h&&list.contains(h))drag43(e,h,list,itemSel,onDrop);});
}
/* One drag: the item follows the finger, the others make room, and onDrop(from,to) runs once on release. */
function drag43(e,h,list,itemSel,onDrop){
  const item=h.closest(itemSel);if(!item||item.parentElement!==list)return;
  e.preventDefault();
  /* positions are kept in the scroller's content coordinates, so the scroller can move under the finger */
  let sc=list.parentElement;while(sc&&sc!==document.body){const o=getComputedStyle(sc).overflowY;if(/(auto|scroll)/.test(o)&&sc.scrollHeight>sc.clientHeight)break;sc=sc.parentElement;}
  if(!sc||sc===document.body)sc=document.scrollingElement;
  const st=()=>sc.scrollTop;
  const items=[...list.children].filter(x=>x.matches(itemSel)),from=items.indexOf(item);
  const rects=items.map(x=>{const r=x.getBoundingClientRect();return{top:r.top+st(),height:r.height};});
  const y0=e.clientY+st(),gap=rects.length>1?Math.max(0,rects[1].top-(rects[0].top+rects[0].height)):0,step=rects[from].height+gap;
  let to=from,lastY=e.clientY,raf=0,live=true;
  item.classList.add('drag43');try{h.setPointerCapture(e.pointerId);}catch(_){}
  const place=()=>{
    /* the drop follows the finger, not the card's middle: you hold a card by its grip, near its top */
    const dy=lastY+st()-y0,mid=lastY+st();
    item.style.transform='translateY('+dy+'px)';
    to=rects.reduce((n,r,i)=>i!==from&&r.top+r.height/2<mid?n+1:n,0);
    items.forEach((x,i)=>{if(x===item)return;const s2=from<to&&i>from&&i<=to?-step:from>to&&i>=to&&i<from?step:0;x.style.transform=s2?'translateY('+s2+'px)':'';});
  };
  /* near the top or bottom edge, the list scrolls by itself — a tab can be dragged from the bottom of a long list to the top */
  const edge=()=>{if(!live)return;const b=sc===document.scrollingElement?{top:0,bottom:innerHeight}:sc.getBoundingClientRect(),z=64;
    const v=lastY<b.top+z?-Math.ceil((b.top+z-lastY)/4):lastY>b.bottom-z?Math.ceil((lastY-(b.bottom-z))/4):0;
    if(v){const was=sc.scrollTop;sc.scrollTop=was+v;if(sc.scrollTop!==was)place();}
    raf=requestAnimationFrame(edge);};
  const move=ev=>{lastY=ev.clientY;place();};
  const up=()=>{live=false;cancelAnimationFrame(raf);h.removeEventListener('pointermove',move);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up);
    items.forEach(x=>{x.style.transform='';});item.classList.remove('drag43');if(to!==from)onDrop(from,to);};
  h.addEventListener('pointermove',move);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up);
  raf=requestAnimationFrame(edge);
}

/* ── the editor ───────────────────────────────────────────────────────── */
const HUB43_UI={icon:-1,q:'',open:new Set()};
const IC43={grip:'<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
  up:'<path d="m18 15-6-6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',left:'<path d="m15 18-6-6 6-6"/>',right:'<path d="m9 18 6-6-6-6"/>',
  trash:'<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  plus:'<path d="M5 12h14"/><path d="M12 5v14"/>',more:'<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>'};
const ic43=k=>`<svg class="ic36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC43[k]||''}</svg>`;
function hub43Name(id){const t=REGISTRY.tabs.find(x=>x.id===id);return (UI.tabLabels&&UI.tabLabels[id])||(t&&t.text)||id;}
function hub43Preview(slots){
  const lab=HUB39.labels||'all';
  return `<div class="hub43-preview" data-labels="${esc(lab)}" aria-hidden="true">${slots.map((s,i)=>`<span class="hub43-pb${i===0?' on':''}">${hub39Ic(s.icon)}<b>${esc(s.label)}</b></span>`).join('')}<span class="hub43-pb">${ic36('ui:grid')}<b>All</b></span></div>`;
}
function hub43Draw(box){
  const slots=hub39Slots(),r=home39Report(),all=slots.flatMap(s=>s.views),q=HUB43_UI.q.toLowerCase().trim();
  const seg=(name,cur,opts,label)=>`<div class="seg39" role="radiogroup" aria-label="${esc(label)}">${opts.map(([v,l])=>`<button type="button" role="radio" data-${name}="${v}" aria-checked="${cur===v}"${cur===v?' class="on"':''}>${l}</button>`).join('')}</div>`;
  const picker=i=>{const keys=hub43IconKeys(ICONS36,IC40).filter(k=>!q||hub43IconName(k).toLowerCase().includes(q)||k.toLowerCase().includes(q));
    return `<div class="hub43-pick"><input type="search" class="hub43-q" data-iconq="${i}" value="${esc(HUB43_UI.q)}" placeholder="Search ${hub43IconKeys(ICONS36,IC40).length} icons" aria-label="Search icons">
      <div class="hub43-grid">${keys.map(k=>`<button type="button" data-seticon="${i}|${esc(k)}" title="${esc(hub43IconName(k))}" aria-label="${esc(hub43IconName(k))}"${k===slots[i].icon?' class="on"':''}>${hub39Ic(k)}</button>`).join('')||'<span class="help">No icon matches.</span>'}</div></div>`;};
  const card=(s,i)=>`<div class="hub43-card" data-hub="${i}">
      <div class="hub43-top">
        <button type="button" class="hub43-grip" data-drag-hub aria-label="Drag to move ${esc(s.label)}">${ic43('grip')}</button>
        <button type="button" class="hub43-ic" data-iconfor="${i}" aria-expanded="${HUB43_UI.icon===i}" aria-label="Icon for ${esc(s.label)}">${hub39Ic(s.icon)}</button>
        <input class="hub43-name" data-name="${i}" value="${esc(s.label)}" maxlength="18" aria-label="Name of tab ${i+1}">
        <button type="button" class="hub43-sq" data-hubmv="${i}|-1"${i===0?' disabled':''} aria-label="Move ${esc(s.label)} left">${ic43('left')}</button>
        <button type="button" class="hub43-sq" data-hubmv="${i}|1"${i===slots.length-1?' disabled':''} aria-label="Move ${esc(s.label)} right">${ic43('right')}</button>
        <button type="button" class="hub43-sq" data-hubdel="${i}"${slots.length<=HUB43_MIN?' disabled':''} aria-label="Remove the ${esc(s.label)} tab">${ic43('trash')}</button>
      </div>
      ${HUB43_UI.icon===i?picker(i):''}
      <details class="hub43-sec" data-sec="${esc(s.id)}"${HUB43_UI.open.has(s.id)?' open':''}><summary>${ic43('right')}${s.views.length===1?'One page: <b>'+esc(hub43Name(s.views[0]))+'</b>':'<b>'+s.views.length+' pages</b> · opens with '+esc(hub43Name(s.views[0]))}</summary>
      <div class="hub43-views" data-views="${i}">${s.views.map((v,j)=>`<div class="hub43-row" data-view="${esc(v)}">
          <button type="button" class="hub43-grip" data-drag-view aria-label="Drag to move ${esc(hub43Name(v))}">${ic43('grip')}</button>
          <span class="hub43-vn">${ic36(v)||''}<span>${esc(hub43Name(v))}</span>${j===0&&s.views.length>1?'<small>opens first</small>':''}</span>
          <span class="hub43-act">${ic43('more')}<select data-vact="${i}|${j}" aria-label="Options for ${esc(hub43Name(v))}">
            <option value="" selected disabled>${esc(hub43Name(v))}</option>
            ${j>0?'<option value="up">Move up</option><option value="first">Open this first</option>':''}${j<s.views.length-1?'<option value="down">Move down</option>':''}
            ${slots.length>1?'<optgroup label="Move to another tab">'+slots.map((o,k)=>k===i?'':`<option value="to:${k}">${esc(o.label)}</option>`).join('')+'</optgroup>':''}
            ${slots.length<HUB43_MAX&&s.views.length>1?'<option value="own">Give it its own tab</option>':''}</select></span></div>`).join('')}</div>
      <select class="hub43-addv" data-addto="${i}" aria-label="Add a section to ${esc(s.label)}"><option value="">＋ Add a section to ${esc(s.label)}…</option>${all.filter(v=>!s.views.includes(v)).map(v=>`<option value="${esc(v)}">${esc(hub43Name(v))}</option>`).join('')}</select>
      </details>
    </div>`;
  const sc=box.closest('.modal'),top=sc?sc.scrollTop:0;
  box.innerHTML=`<h3 style="margin-top:0">Tab bar</h3>
    ${hub43Preview(slots)}
    ${seg('hubmode',HUB39.mode==='classic'?'classic':'tabs',[['tabs','Tab bar'],['classic','Classic']],'Layout on a phone')}
    <p class="help">${slots.length} tab${slots.length===1?'':'s'} and All. A tab holds one page or a group of pages — the first opens when you tap it. Drag ${ic43('grip')} to reorder. Every section that is on stays in one tab, so nothing gets lost.</p>
    <div class="hub43-list">${slots.map(card).join('')}</div>
    <div class="hub43-add">${slots.length<HUB43_MAX?`<select data-newtab aria-label="Give a page its own tab"><option value="">＋ Give a page its own tab…</option>${all.map(v=>`<option value="${esc(v)}">${esc(hub43Name(v))}</option>`).join('')}</select>`:`<p class="help">The bar is full: ${HUB43_MAX} tabs and All. Remove one to add another.</p>`}</div>
    <div class="hub43-opts">
      <div class="hub43-opt"><span>Labels</span>${seg('hublabels',HUB39.labels||'all',[['all','Always'],['active','Selected only'],['none','Off']],'Labels under the icons')}</div>
      <div class="hub43-opt"><span>Tapping a tab opens</span>${seg('hubopen',HUB39.open||'last',[['last','Where I left off'],['first','Its first page']],'What a tab opens')}</div>
      <div class="hub43-opt"><span>Start again from</span><div class="row" style="gap:6px;flex-wrap:wrap"><button type="button" class="btn ghost small" data-preset="setup">My setup answers</button><button type="button" class="btn ghost small" data-preset="groups">The section groups</button></div></div>
    </div>
    <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button type="button" class="btn ghost small" data-hubsections>Switch sections on or off</button></div>
    <details class="hub39-diag"><summary>Home Screen app fit</summary>
      <p class="help">On a phone app added to the Home Screen, some iOS versions leave a strip under the tab bar. This closes it by measuring the screen.</p>
      <select id="hub39-gap" aria-label="Bottom gap correction">
        <option value="auto"${HUB39.gap==='auto'?' selected':''}>Measure automatically</option><option value="off"${HUB39.gap==='off'?' selected':''}>Off</option>
        ${[20,40,60,80,100].map(n=>`<option value="${n}"${String(HUB39.gap)===String(n)?' selected':''}>Lower by ${n}pt</option>`).join('')}</select>
      <p class="mini muted">${r.standalone?'Home Screen app':'In the browser'} · screen ${r.screen}pt · app area ${r.inner}pt${r.visual!=null?' · visible '+r.visual+'pt':''} · safe area ${r.safeTop}/${r.safeBottom}pt · correction ${r.gap}pt</p>
    </details>`;
  if(sc)sc.scrollTop=top;
  const qi=box.querySelector('.hub43-q');if(qi&&HUB43_UI.focusQ){qi.focus();try{qi.setSelectionRange(qi.value.length,qi.value.length);}catch(_){}HUB43_UI.focusQ=false;}
}
function hub43Commit(box,next,toast2){HUB39.auto=false;HUB39.slots=next;hub39Save();applyUI();hub43Draw(box);if(toast2)toast(toast2,2600);}
function hub43Edit(){
  HUB43_UI.icon=-1;HUB43_UI.q='';HUB43_UI.open=new Set();
  openModal('<div class="hub43" id="hub43"></div>');
  const box=document.getElementById('hub43');if(!box)return;
  hub43Draw(box);
  /* the dialog focuses its first control — which was Close, at the bottom — so start at the top */
  {const m=box.closest('.modal'),f=box.querySelector('button,input,select');if(m)m.scrollTop=0;if(f)try{f.focus({preventScroll:true});}catch(_){}}
  const cur=()=>hub43Clone(hub39Slots());
  box.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;let n;
    if(d.hubmode)return void(hub39SetMode(d.hubmode),hub43Draw(box));
    if(d.hublabels){HUB39.labels=d.hublabels;hub39Save();applyUI();return hub43Draw(box);}
    if(d.hubopen){HUB39.open=d.hubopen;hub39Save();return hub43Draw(box);}
    if(d.iconfor!=null){HUB43_UI.icon=HUB43_UI.icon===+d.iconfor?-1:+d.iconfor;HUB43_UI.q='';return hub43Draw(box);}
    if(d.seticon){const [i,k]=d.seticon.split('|');n=cur();n[+i].icon=k;HUB43_UI.icon=-1;return hub43Commit(box,n);}
    if(d.hubmv){const [i,dir]=d.hubmv.split('|').map(Number);return hub43Commit(box,hub43Reorder(cur(),i,i+dir));}
    if(d.hubdel!=null){const r=hub43Remove(cur(),+d.hubdel);if(r.error)return toast(r.error,2600);return hub43Commit(box,r.slots,'Tab removed — its sections moved next door');}
    if(d.preset==='setup'){HUB39.auto=true;HUB39.slots=[];hub39Save();applyUI();return hub43Draw(box);}
    if(d.preset==='groups'){const vis=hub39Visible();return hub43Commit(box,hub43FromGroups(vis,v=>(typeof tabGroupOf==='function'&&tabGroupOf(v))||'',typeof TAB_GROUPS!=='undefined'?TAB_GROUPS:[],4),'One tab per section group');}
    if(d.hubsections!=null){closeModal();return openTabManager();}
  };
  box.onchange=e=>{const t=e.target,d=t.dataset;
    if(d.name!=null){const n=cur();n[+d.name].label=t.value.trim().slice(0,18)||'Tab';return hub43Commit(box,n);}
    if(d.vact){const [i,j]=d.vact.split('|').map(Number),a=t.value,n=cur(),v=n[i]&&n[i].views[j];t.value='';if(!v)return;
      if(a==='up'||a==='down'||a==='first'){n[i].views=hub43Reorder(n[i].views,j,a==='first'?0:j+(a==='up'?-1:1));return hub43Commit(box,n);}
      if(a==='own'){const r=hub43Add(n,v,hub43Name(v),ICONS36[v]?v:'l:pin');if(r.error)return toast(r.error,2600);return hub43Commit(box,r.slots,hub43Name(v)+' has its own tab');}
      if(/^to:\d+$/.test(a))return hub43Commit(box,hub43MoveView(n,v,+a.slice(3)),hub43Name(v)+' moved');}
    if(d.addto!=null&&t.value)return hub43Commit(box,hub43MoveView(cur(),t.value,+d.addto));
    if(d.newtab!=null&&t.value){const v=t.value,r=hub43Add(cur(),v,hub43Name(v),ICONS36[v]?v:'l:pin');if(r.error)return toast(r.error,2600);return hub43Commit(box,r.slots,hub43Name(v)+' has its own tab');}
    if(t.id==='hub39-gap'){HUB39.gap=t.value;hub39Save();home39Apply();return hub43Draw(box);}
  };
  /* which tabs are opened up survives every redraw */
  box.addEventListener('toggle',e=>{const d=e.target;if(!d.matches||!d.matches('.hub43-sec'))return;if(d.open)HUB43_UI.open.add(d.dataset.sec);else HUB43_UI.open.delete(d.dataset.sec);},true);
  box.oninput=e=>{const t=e.target;if(t.dataset.iconq!=null){HUB43_UI.q=t.value;HUB43_UI.focusQ=true;hub43Draw(box);}};
  /* the lists are redrawn after every change, so one listener on the box finds the list at press time */
  box.addEventListener('pointerdown',e=>{
    const h=e.target.closest('[data-drag-hub],[data-drag-view]');if(!h)return;
    if(h.matches('[data-drag-hub]'))return drag43(e,h,box.querySelector('.hub43-list'),'.hub43-card',(f,t)=>hub43Commit(box,hub43Reorder(cur(),f,t)));
    const list=h.closest('.hub43-views'),i=+list.dataset.views;
    drag43(e,h,list,'.hub43-row',(f,t)=>{const n=cur();n[i].views=hub43Reorder(n[i].views,f,t);hub43Commit(box,n);});
  });
}
