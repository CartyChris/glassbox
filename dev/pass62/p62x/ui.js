/* ═══════════════════ PASS 62 — every tab by thumb: no zoom in the installed app, jump lists, short lists ═══════════════════ */
/* PURE. The viewport for this window. Only the installed app is locked, and only until the person asks for pinch zoom. */
function zoom62Meta(standalone,allow){return window.__gbZoom62(standalone,allow);}   /* one definition, in early44, so the first paint is already right */
function zoom62Apply(){
  const de=document.documentElement,sa=de.getAttribute('data-standalone')==='1',lock=sa&&!UI.pinchZoom;
  const m=document.querySelector('meta[name=viewport]'),c=zoom62Meta(sa,!!UI.pinchZoom);if(m&&m.content!==c)m.content=c;
  attr43(de,'data-zoom62',lock?'lock':'');
}
/* PURE. Which rows of a long list show: every match when filtering, else the first `limit` plus any that are switched on. */
function ui62Pick(rows,o){
  const q=String(o.q||'').trim().toLowerCase();
  return rows.map((r,i)=>q?String(r.text||'').toLowerCase().includes(q):(!!o.all||rows.length<=o.limit+4||i<o.limit||!!r.on));
}
/* PURE. Does a page get a jump list? Several screens long, and enough headings to be worth choosing from. */
function ui62Toc(scrollH,clientH,n){return clientH>0&&scrollH>clientH*3&&n>=4;}
const UI62={all:{},q:{},kept:{},open:new Set()};
/* a long list: filter + "Show all". The rows stay in the page, so nothing that reads them changes. */
function ui62Limit(host,key,noun,limit){
  const tbl=host.tagName==='TBODY'?host.closest('table'):host,rows=[...host.children].filter(r=>r.tagName!=='P');
  let bar=tbl.previousElementSibling;
  if(!bar||bar.dataset.ui62!==key){
    bar=document.createElement('div');bar.className='ui62-bar';bar.dataset.ui62=key;
    bar.innerHTML=`<input type="search" placeholder="Filter ${esc(noun)}" aria-label="Filter ${esc(noun)}"><button type="button" class="btn ghost small" aria-pressed="false"></button>`;
    bar.firstElementChild.oninput=e=>{UI62.q[key]=e.target.value;ui62Limit(host,key,noun,limit);};
    bar.lastElementChild.onclick=()=>{UI62.all[key]=!UI62.all[key];ui62Limit(host,key,noun,limit);};
    tbl.before(bar);
  }
  bar.style.display=rows.length>limit+4?'':'none';
  const b=bar.lastElementChild;b.textContent=UI62.all[key]?'Show fewer':'Show all '+rows.length;b.setAttribute('aria-pressed',UI62.all[key]?'true':'false');
  const kept=UI62.kept[key]||(UI62.kept[key]=new Set()),nm=r=>(r.querySelector('b')||r).textContent;   /* switched off just now: it stays where the finger is */
  const on=ui62Pick(rows.map(r=>({text:r.textContent,on:kept.has(nm(r))||!!r.querySelector('[data-on]:checked')||r.classList.contains('on')||/^✓/.test((r.querySelector('.sk-tog')||{}).textContent||'')})),{q:UI62.q[key],all:UI62.all[key],limit});
  rows.forEach((r,i)=>{if(on[i]&&!UI62.q[key]&&!UI62.all[key])kept.add(nm(r));r.classList.toggle('ui62-off',!on[i]);});
}
/* a block whose first row is its name: the rest folds. What was opened stays open when the list is drawn again. */
function ui62Fold(el,key,open,phone){
  const head=el.firstElementChild;if(!head||head.querySelector('.ui62-tog'))return;if(phone)el.classList.add('ui62-ph');   /* ui62-ph: folded on a phone only */
  const b=document.createElement('button');b.type='button';b.className='ui62-tog';const name=(head.querySelector('b')||head).textContent.trim();b.setAttribute('aria-label','Details of '+name);
  const set=o=>{el.classList.toggle('ui62-fold',!o);b.setAttribute('aria-expanded',o?'true':'false');};
  set(open||UI62.open.has(key));
  b.onclick=()=>{const o=el.classList.contains('ui62-fold');if(o)UI62.open.add(key);else UI62.open.delete(key);set(o);};
  const t=head.querySelector('b');if(t){t.style.cursor='pointer';t.addEventListener('click',()=>b.click());}
  head.appendChild(b);
}
function ui62Lists(){
  const sk=$('#skill-list');if(sk&&sk.children.length)ui62Limit(sk,'skills','skills',12);
  if(sk)[...sk.children].forEach(el=>{const b=el.querySelector('b');if(b)ui62Fold(el,'sk:'+b.textContent,false,true);});
  const pr=$('#prompt-list');if(pr)[...pr.children].forEach(el=>{const b=el.querySelector('b');if(b)ui62Fold(el,'pr:'+b.textContent,false,true);});
  $$('#hh-panel .hh-card').forEach(el=>{const b=el.querySelector('b');if(b)ui62Fold(el,'hh:'+b.textContent,false,true);});
  const al=$('#sksurf-panel [data-skalways]');if(al)ui62Limit(al.parentElement,'always','skills',12);
  const sl=$('#sk-list');if(sl&&sl.children.length)ui62Limit(sl,'sel','skills',12);
  const pv=$('#prov-list');if(pv&&pv.children.length===PROVIDERS.length){const was=UI62.prov;UI62.prov=new Set(PROVIDERS);
    [...pv.children].forEach((el,i)=>{const p=PROVIDERS[i],on=el.querySelector('[data-on]'),fresh=was&&!was.has(p);if(fresh)UI62.open.add(p);ui62Fold(el,p,!!(p.on&&p.key));
      if(on)on.addEventListener('change',()=>{if(on.checked&&el.classList.contains('ui62-fold'))el.querySelector('.ui62-tog').click();});
      if(fresh)el.scrollIntoView({block:'center'});});}
  const cz=$('#cz-cards');if(cz){const q=!!(($('#cz-filter')||{}).value||'').trim();
    [...cz.children].forEach(el=>{const a=el.querySelector('[data-taball]');if(a)ui62Fold(el,'cz'+a.dataset.taball,q);});}
}
/* ── on this page ── */
function ui62Heads(v){
  if(!v||v.id==='view-webos'||v.id==='view-assistant'||v.id==='view-home')return[];
  return [...v.querySelectorAll('h2,h3')].filter(h=>h.offsetParent&&h.getClientRects().length&&h.textContent.trim()).slice(0,60);
}
function ui62Scroller(v){return v;}
function ui62Go(el,v){
  const c=el.closest('.card')||el;c.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  c.classList.remove('ui62-hit');void c.offsetWidth;c.classList.add('ui62-hit');setTimeout(()=>c.classList.remove('ui62-hit'),1200);
  if(!el.hasAttribute('tabindex'))el.tabIndex=-1;el.focus({preventScroll:true});   /* the keyboard and a screen reader go there too */
}
function ui62Menu(btn){
  const v=document.querySelector('.view.active');if(!v)return;
  const hs=ui62Heads(v),top={l:'Top of the page',run:()=>v.scrollTo({top:0,behavior:'smooth'})};
  if(!ui62Toc(v.scrollHeight,v.clientHeight,hs.length))return top.run();
  menu59(btn,[top].concat(hs.map(h=>({l:(h.firstChild&&h.firstChild.nodeType===3&&h.firstChild.data.trim().length>3?h.firstChild.data:h.textContent).replace(/\s+/g,' ').trim().slice(0,60),run:()=>ui62Go(h,v)}))));
}
/* Help on a phone: the topics are above the article, so choosing one brings the article up, with a way back to the topics. */
function ui62Article(){
  const m=$('#help-panel .hc-main'),s=$('#help-panel .hc-side');if(!m||!s||m.getBoundingClientRect().top<s.getBoundingClientRect().bottom-4)return;
  const b=document.createElement('button');b.type='button';b.className='btn ghost small';b.textContent='‹ All topics';b.onclick=()=>{const v=m.closest('.view');if(v)v.scrollTo({top:0,behavior:'smooth'});};
  m.prepend(b);m.scrollIntoView({block:'start'});
}
/* Evidence: the optional inputs live in the title card, under its buttons. The card is redrawn, the inputs are not. */
function ui62Opts(host){const o=UI62.ee||(UI62.ee=$('#ee-opts')),c=host.querySelector('.card');if(o&&c)c.appendChild(o);}
let UI62_T=0;
function ui62Sync(){
  clearTimeout(UI62_T);UI62_T=setTimeout(()=>{
    const v=document.querySelector('.view.active'),has=!!v&&ui62Toc(v.scrollHeight,v.clientHeight,ui62Heads(v).length);
    const b=$('#toc62'),t=document.querySelector('header.top .s36-title');
    if(b)b.hidden=!has||document.documentElement.getAttribute('data-shell')==='dock';
    if(t){attr43(t,'data-toc62',has?'1':'0');attr43(t,'title',has?'On this page':'Top of the page');}
  },350);
}
function ui62Init(){
  zoom62Apply();
  /* iOS: pinches arrive as gesture events. A two-finger touchmove listener is not used: it would make every scroll wait for the page. */
  ['gesturestart','gesturechange'].forEach(n=>document.addEventListener(n,e=>{if(document.documentElement.getAttribute('data-zoom62')==='lock')e.preventDefault();},{passive:false}));
  const head=document.querySelector('header.top'),sp=head&&head.querySelector('.spacer');
  if(sp&&!$('#toc62')){const b=document.createElement('button');b.id='toc62';b.type='button';b.className='icon-btn';b.hidden=true;b.title='On this page';b.setAttribute('aria-label','On this page: jump to a section');b.setAttribute('aria-haspopup','menu');
    b.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h10M4 18h13"/></svg>';b.onclick=()=>ui62Menu(b);sp.after(b);}
  const t=head&&head.querySelector('.s36-title');
  if(t){t.setAttribute('role','button');t.tabIndex=0;t.addEventListener('click',e=>{if(document.documentElement.getAttribute('data-shell')!=='dock')return;e.stopPropagation();ui62Menu(t);});
    t.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();ui62Menu(t);}});}
  ['#skill-list','#sk-list','#prov-list','#cz-cards','#prompt-list','#hh-panel','#sksurf-panel'].forEach(s=>{const el=$(s);if(el)new MutationObserver(ui62Lists).observe(el,{childList:true});});
  ui62Lists();ui62Sync();
  const z=$('#zoom62-on');if(z){z.checked=!!UI.pinchZoom;z.onchange=()=>{UI.pinchZoom=z.checked;saveUI();zoom62Apply();toast(z.checked?'Pinch zoom is on in the installed app':'Pinch zoom is off in the installed app');};}
}
