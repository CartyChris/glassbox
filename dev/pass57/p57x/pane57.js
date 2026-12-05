/* ═══ PASS 57 — preview panes you can resize inside the page ═══
   pane57Attach(box,key,opts) turns a grid of panes into resizable ones:
     • a splitter between the two resizable columns (drag; arrow keys; double-click resets). Past 8 % at either end a
       pane collapses and the other takes the row; the page around it re-flows because the widths are CSS calc() of the
       container (no measuring on window resize).
     • a bottom edge and a corner on the preview card (opts.card) set its height; the rest of the page moves with it.
     • full screen (the card itself, or a fixed overlay where element full screen is missing, as on iPhone) and open in a
       new tab (opts.pop).
   Sizes are kept per pane in store 'pane57'. Pointer events (mouse, touch, pen), one style write per frame. */
let PANE57=Object.assign({},store.get('pane57',{}));
const savePane57=()=>store.set('pane57',PANE57);
/* PURE. A split percentage, clamped; near either end it collapses (0 = first pane hidden, 100 = second hidden). */
function pane57Clamp(a){a=+a;if(!isFinite(a))return 50;if(a<8)return 0;if(a>92)return 100;return Math.round(a*10)/10;}
/* PURE. The CSS width of the first resizable column: a share of what is left after fixed columns and gaps. */
function pane57Width(a,fixed,gaps){return 'calc((100% - '+((+fixed||0)+(+gaps||0))+'px) * '+(pane57Clamp(a)/100)+')';}
/* PURE. A card height from a drag, within sensible limits. */
function pane57Height(start,dy,max){return Math.round(Math.max(160,Math.min(+max||4000,(+start||0)+(+dy||0))));}
function pane57Apply(box,key,o){
  const s=PANE57[key]||{},a=s.a==null?o.a:pane57Clamp(s.a);
  box.style.setProperty('--p57a',pane57Width(a,o.fixed,o.gaps));box.dataset.p57=a===0?'b':a===100?'a':'';
  if(o.card){if(s.h)o.card.style.setProperty('--p57h',s.h+'px');else o.card.style.removeProperty('--p57h');o.card.classList.toggle('p57-sized',!!s.h);}
  requestAnimationFrame(()=>pane57Place(box,o));
}
function pane57Place(box,o){
  const sp=box._p57sp,first=o.first&&o.first();if(!sp||!first)return;
  const b=box.getBoundingClientRect(),r=first.getBoundingClientRect();
  sp.hidden=!!o.stack&&matchMedia('(max-width:'+o.stack+'px)').matches;   // stacked on a narrow screen (the same breakpoint as the CSS); a collapsed pane keeps it
  /* inside the container even when a pane is collapsed, so it can always be grabbed to bring the pane back */
  const x=r.width?r.right-b.left+(o.gaps||0)/2:(o.fixed||0);sp.style.left=Math.max((o.fixed||0)+8,Math.min(b.width-8,x))+'px';
  sp.classList.toggle('p57-edge',box.dataset.p57==='a'||box.dataset.p57==='b');   // between the first pane and the next; at the fixed column when the first is collapsed
}
function pane57Drag(handle,onMove,onEnd){
  handle.addEventListener('pointerdown',e=>{
    if(e.button>0)return;e.preventDefault();handle.setPointerCapture(e.pointerId);handle.classList.add('on');
    document.documentElement.classList.add('p57-dragging');
    let raf=0,last=e;const x0=e.clientX,y0=e.clientY;
    const mv=ev=>{last=ev;if(!raf)raf=requestAnimationFrame(()=>{raf=0;onMove(last.clientX-x0,last.clientY-y0,last);});};
    const up=ev=>{if(ev&&ev.type==='pointerup')last=ev;handle.removeEventListener('pointermove',mv);handle.removeEventListener('pointerup',up);handle.removeEventListener('pointercancel',up);
      if(raf){cancelAnimationFrame(raf);raf=0;onMove(last.clientX-x0,last.clientY-y0,last);}   // the last movement counts even if its frame had not come yet
      handle.classList.remove('on');document.documentElement.classList.remove('p57-dragging');onEnd&&onEnd();};
    handle.addEventListener('pointermove',mv);handle.addEventListener('pointerup',up);handle.addEventListener('pointercancel',up);
  });
}
function pane57Attach(box,key,o){
  if(!box||box._p57)return;box._p57=1;o=Object.assign({a:45,fixed:0,gaps:14},o||{});box.classList.add('p57');
  const sp=document.createElement('div');sp.className='p57-split';sp.setAttribute('role','separator');sp.setAttribute('aria-orientation','vertical');
  sp.setAttribute('aria-label','Resize the panes');sp.tabIndex=0;sp.title='Drag to resize · double-click to reset';box.appendChild(sp);box._p57sp=sp;
  const set=a=>{PANE57[key]=Object.assign({},PANE57[key],{a:pane57Clamp(a)});pane57Apply(box,key,o);};
  let a0=0;
  sp.addEventListener('pointerdown',()=>{const s=PANE57[key]||{};a0=s.a==null?o.a:s.a;},true);
  pane57Drag(sp,dx=>{const w=box.getBoundingClientRect().width-o.fixed-o.gaps;if(w>0)set(a0+dx/w*100);},savePane57);
  sp.addEventListener('dblclick',()=>{if(PANE57[key])delete PANE57[key].a;savePane57();pane57Apply(box,key,o);});
  sp.addEventListener('keydown',e=>{const s=PANE57[key]||{},a=s.a==null?o.a:s.a,d=e.key==='ArrowLeft'?-4:e.key==='ArrowRight'?4:0;if(!d)return;e.preventDefault();set(Math.max(0,Math.min(100,(a||0)+d)));savePane57();});
  if(o.card){
    const c=o.card;c.classList.add('p57-card');
    const mk=(cls,label)=>{const h=document.createElement('div');h.className=cls;h.setAttribute('aria-hidden','true');h.title=label;c.appendChild(h);return h;};
    const hb=mk('p57-h','Drag to change the height · double-click to reset'),hc=mk('p57-c','Drag to resize');
    let h0=0;const start=()=>{h0=(o.body?o.body():c).getBoundingClientRect().height;};
    hb.addEventListener('pointerdown',start,true);hc.addEventListener('pointerdown',start,true);
    let ca=0;hc.addEventListener('pointerdown',()=>{const s=PANE57[key]||{};ca=s.a==null?o.a:s.a;},true);
    const setH=dy=>{PANE57[key]=Object.assign({},PANE57[key],{h:pane57Height(h0,dy,innerHeight*3)});pane57Apply(box,key,o);};
    pane57Drag(hb,(dx,dy)=>setH(dy),savePane57);
    /* the corner widens the preview by moving the splitter the other way (the preview is the second column) */
    pane57Drag(hc,(dx,dy)=>{setH(dy);const w=box.getBoundingClientRect().width-o.fixed-o.gaps;if(w>0)set(ca-dx/w*100);},savePane57);
    hb.addEventListener('dblclick',()=>{if(PANE57[key])delete PANE57[key].h;savePane57();pane57Apply(box,key,o);});
  }
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>pane57Place(box,o)).observe(box);
  addEventListener('resize',()=>pane57Place(box,o),{passive:true});
  pane57Apply(box,key,o);
}
/* Full screen for a card: the real thing where the browser has it, a fixed overlay where it does not. Esc leaves either. */
function pane57Full(card){
  if(document.fullscreenElement){document.exitFullscreen().catch(()=>{});return;}
  if(card.classList.contains('p57-max')){card.classList.remove('p57-max');return;}
  if(card.requestFullscreen)card.requestFullscreen().catch(()=>card.classList.add('p57-max'));else card.classList.add('p57-max');
}
addEventListener('keydown',e=>{if(e.key==='Escape'){const m=document.querySelector('.p57-max');if(m)m.classList.remove('p57-max');}});
/* The two panes this pass wires: Generative UI (code | preview) and Studio (files | editor | preview). */
function pane57Boot(){
  const gu=document.querySelector('.gu-panes');
  if(gu&&!gu._p57){const card=gu.querySelector('.gu-prev');
    pane57Attach(gu,'genui',{a:44,gaps:14,stack:900,first:()=>gu.querySelector('.gu-code'),card,body:()=>gu.querySelector('.gu-preview')});
    const bar=card&&card.querySelector('.gu-prevbar');
    if(bar&&!bar.querySelector('[data-p57full]')){
      const ex=bar.querySelector('#gu-expand');
      const f=document.createElement('button');f.className='oui-mini';f.dataset.p57full='1';f.setAttribute('aria-label','Full screen');f.title='Full screen';f.textContent='⛶';
      const n=document.createElement('button');n.className='oui-mini';n.dataset.p57pop='1';n.setAttribute('aria-label','Open in a new tab');n.title='Open in a new tab';n.textContent='↗';
      f.onclick=()=>pane57Full(card);n.onclick=()=>{try{popOutView('genui');}catch(_){}};
      bar.insertBefore(n,ex||null);bar.insertBefore(f,n);}
  }
  const st=document.querySelector('#view-studio .studio');
  if(st&&!st._p57)pane57Attach(st,'studio',{a:50,fixed:190,gaps:0,stack:1000,first:()=>st.querySelector('.st-edit')});
}
