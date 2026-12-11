/* ═══════════════════ PASS 59 — PHONES, HOLDING, ATTACHMENTS ═══════════════════
   · Classic view and the tab bar are one switch that works both ways: at the top of ⋯, and a button that stays in the
     header while Classic is on.
   · Holding a tab, dock button or icon still for ¾ s is the right click a phone does not have. Holding and then moving
     still drags; a finger that moves first still scrolls; nothing around it is selected.
   · Text that a narrow row squeezed into a column of letters is found after each screen settles and given room.
   · + on Home (and in Chat): pictures, video, sound, documents, spreadsheets, apps — read here, on the device. */
const SHORT59=()=>{try{return innerHeight<=520&&innerHeight<innerWidth&&matchMedia('(pointer:coarse)').matches;}catch(_){return false;}};
/* the six sections that still showed a small emoji among line icons (paths: Lucide, ISC) */
Object.entries({games:'<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258A4 4 0 0 0 17.32 5z"/>',
  sharness:'<path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2M6.453 15h11.094M8.5 2h7"/>',
  declab:'<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1ZM2 16l3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1ZM7 21h10M12 3v18M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
  flows:'<rect width="8" height="8" x="3" y="3" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect width="8" height="8" x="13" y="13" rx="2"/>',
  replay:'<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18M3 7.5h4M3 12h18M3 16.5h4M17 3v18M17 7.5h4M17 16.5h4"/>',
  plugins:'<rect width="7" height="7" x="14" y="3" rx="1"/><path d="M10 21V8a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H3"/>'})
  .forEach(([id,d])=>{if(!ICONS36[id])ICONS36[id]='<svg class="ic36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';});
/* ── the two-way layout switch ── */
function layout59Build(){
  const head=document.querySelector('header.top'),more=document.getElementById('tb-more');if(!head||document.getElementById('layout59'))return;
  const l=document.createElement('div');l.id='layout59';l.setAttribute('role','radiogroup');l.setAttribute('aria-label','Layout on a phone');
  l.innerHTML=`<div class="seg39"><button type="button" role="radio" data-l59="tabs">${ic39u('dock')}Tab bar</button><button type="button" role="radio" data-l59="classic">${ic39u('rows')}Classic</button></div>`;
  l.onclick=e=>{const b=e.target.closest('[data-l59]');if(!b)return;e.stopPropagation();if(typeof tbClose==='function')tbClose();hub39SetMode(b.dataset.l59);layout59Sync();};
  head.insertBefore(l,more||null);
  const k=document.createElement('button');k.id='back59';k.type='button';k.innerHTML=ic39u('dock');k.title='Back to the tab bar';k.setAttribute('aria-label','Back to the tab bar');
  k.onclick=e=>{e.stopPropagation();if(typeof tbClose==='function')tbClose();hub39SetMode('tabs');layout59Sync();};
  head.insertBefore(k,more||null);
  layout59Sync();
}
function layout59Sync(){
  const c=HUB39.mode==='classic';
  document.querySelectorAll('[data-l59]').forEach(b=>{const on=(b.dataset.l59==='classic')===c;b.classList.toggle('on',on);attr43(b,'aria-checked',on?'true':'false');});
  /* a phone on its side gets the icon rail: names and the filter would take a third of a short screen */
  const de=document.documentElement,rail=SHORT59()&&de.getAttribute('data-shell')==='side';
  if(rail&&de.getAttribute('data-rail')!=='1'){de._rail59=true;de.style.setProperty('--side-w',SIDE37.rail+'px');de.setAttribute('data-rail','1');}
  else if(!rail&&de._rail59){de._rail59=false;sideSet37(store.get('sideW37',SIDE37.def),false);}
}
/* ── columns of letters ── */
/* PURE. Is a piece of text this long, in a box this wide and tall, standing on its end? */
function col59Bad(w,h,fs,len){if(!(w>0)||len<6||w>fs*5.5)return false;const lines=h/(fs*1.25);return lines>=4&&len/lines<3.7;}
function col59Fix(e,top){
  for(let a=e;a&&a!==top&&a.parentElement;a=a.parentElement){
    if(/^T[DH]$/.test(a.tagName)){a.classList.add('col59');const t=a.closest('table');if(t&&t.parentElement)t.parentElement.classList.add('col59-box');return true;}
    const p=a.parentElement,d=getComputedStyle(p);
    if(/flex/.test(d.display)&&!/column/.test(d.flexDirection)){a.classList.add('col59');p.classList.add('col59-row');return true;}
    if(/grid/.test(d.display)){p.classList.add('col59-grid');return true;}
  }
  return false;
}
function col59Run(){
  if(innerWidth>1024)return 0;
  const v=document.querySelector('.view.active');if(!v)return 0;
  const bad=[];
  v.querySelectorAll('.help,.muted,.mini,small,b,strong,i,em,span,p,td,th,label,code,h3,h4,.k,.s,.v').forEach(e=>{
    if(e.childElementCount>4)return;const w=e.offsetWidth;if(!w||w>88)return;const h=e.offsetHeight;if(h<58)return;
    const len=e.textContent.trim().length;if(len>=6&&!/vertical/.test(getComputedStyle(e).writingMode)&&col59Bad(w,h,parseFloat(getComputedStyle(e).fontSize)||13,len))bad.push(e);});
  bad.forEach(e=>col59Fix(e,v));return bad.length;
}
let COL59_T=0;
function col59Soon(ms){clearTimeout(COL59_T);COL59_T=setTimeout(()=>{try{col59Run();}catch(e){console.warn('[col59]',e);}},ms||240);}
/* ── hold still = right click ── */
const HOLD59={ms:750,move:9,h:null,swallow:0};
const HOLD59_SEL='.tab[data-view],.fav58,[data-hub39],[data-d36],button[data-sub39],.home42-q[data-homego],[data-side42go],.wos-icon,.wos-dockb,[data-hold59],.icon-btn[title],.btn[title],.ofw-b[title]';
function hold59Open(el,x,y){
  const t=el.closest('.tab[data-view],.fav58');if(t&&!t.hidden){openTabMenu(t.dataset.view||t.dataset.fav58,x,y);return true;}
  const s=el.closest('button[data-sub39],.home42-q[data-homego],[data-side42go]');
  if(s){openTabMenu(s.dataset.sub39||s.dataset.homego||s.dataset.side42go,x,y);return true;}
  const h=el.closest('[data-hub39]');
  if(h){const sl=hub39Slots().find(q=>q.id===h.dataset.hub39);if(!sl)return false;
    menu59(h,sl.views.map(v=>({icon:ic36(v),l:(UI.tabLabels&&UI.tabLabels[v])||(REGISTRY.tabs.find(q=>q.id===v)||{}).text||v,run:()=>go(v)})).concat([{icon:ic39u('pencil'),l:'Edit tab bar',run:()=>hub39Edit()}]));return true;}
  if(el.closest('[data-d36="__all"]')){menu59(el,[{icon:ic39u('rows'),l:'Classic view',run:()=>hub39SetMode('classic')},{icon:ic39u('pencil'),l:'Edit tab bar',run:()=>hub39Edit()},{icon:ic36('settings'),l:'Customise sections',run:()=>openTabManager()}]);return true;}
  /* anything with its own right-click menu gets a right click */
  const ev=new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:x,clientY:y,button:2});ev._hold59=true;
  if(!el.dispatchEvent(ev))return true;
  /* what a mouse would learn by hovering */
  const ti=el.closest('[title]');if(ti&&ti.title){toast(ti.title,2600);return true;}
  return false;
}
function hold59Init(){
  if(hold59Init._d)return;hold59Init._d=true;
  const drop=()=>{const h=HOLD59.h;if(!h)return;clearTimeout(h.t);clearTimeout(h.t2);h.el.classList.remove('hold59-on');document.documentElement.classList.remove('hold59');HOLD59.h=null;};
  document.addEventListener('pointerdown',e=>{
    drop();if(e.pointerType==='mouse'||!e.isPrimary)return;
    const el=e.target.closest&&e.target.closest(HOLD59_SEL);if(!el||e.target.closest('input,textarea,select,[contenteditable="true"]'))return;
    document.documentElement.classList.add('hold59');
    const h=HOLD59.h={el,x:e.clientX,y:e.clientY,id:e.pointerId,fired:false};
    h.t2=setTimeout(()=>el.classList.add('hold59-on'),260);
    h.t=setTimeout(()=>{
      if(HOLD59.h!==h||document.querySelector('.tab-ghost'))return drop();
      el.classList.remove('hold59-on');
      const ok=hold59Open(e.target,h.x,h.y);
      if(ok){h.fired=true;HOLD59.swallow=Date.now()+900;document.dispatchEvent(new CustomEvent('hold59'));try{navigator.vibrate&&navigator.vibrate(12);}catch(_){}}
    },HOLD59.ms);
  },true);
  document.addEventListener('pointermove',e=>{const h=HOLD59.h;if(h&&!h.fired&&e.pointerId===h.id&&Math.hypot(e.clientX-h.x,e.clientY-h.y)>HOLD59.move)drop();},{capture:true,passive:true});
  const up=()=>{const h=HOLD59.h;if(h&&h.fired)HOLD59.swallow=Date.now()+500;drop();};
  document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);
  /* a finger lifted after the menu opened must not also press what it was resting on */
  document.addEventListener('touchend',e=>{if(Date.now()<HOLD59.swallow&&!e.target.closest('.tabmenu,.menu59'))e.preventDefault();},{capture:true,passive:false});
  document.addEventListener('click',e=>{if(Date.now()<HOLD59.swallow&&!(e.target.closest&&e.target.closest('.tabmenu,.menu59'))){e.stopPropagation();e.preventDefault();HOLD59.swallow=0;}},true);
  /* iOS starts selecting the nearest words about half a second into a hold */
  document.addEventListener('selectstart',e=>{if(HOLD59.h)e.preventDefault();},true);
  /* Android's own long press arrives at half a second: held back, so the menu always comes at the same moment */
  document.addEventListener('contextmenu',e=>{if(e._hold59)return;const h=HOLD59.h;if(h&&!h.fired){e.preventDefault();e.stopPropagation();}},true);
}
/* A small menu above or below whatever was pressed. items: {icon,l,d,run} */
function menu59(btn,items){
  document.querySelectorAll('.menu59').forEach(m=>m.remove());
  const m=document.createElement('div');m.className='menu59';m.setAttribute('role','menu');
  m.innerHTML=items.map((x,i)=>`<button type="button" role="menuitem" data-i="${i}">${x.icon||''}<span>${esc(x.l)}${x.d?`<small>${esc(x.d)}</small>`:''}</span></button>`).join('');
  document.body.appendChild(m);
  const r=btn.getBoundingClientRect(),H=m.offsetHeight,W=m.offsetWidth,up=r.top>innerHeight-r.bottom;
  m.style.left=Math.max(8,Math.min(r.left,innerWidth-W-8))+'px';m.style.top=Math.max(8,Math.min(up?r.top-H-8:r.bottom+8,innerHeight-H-8))+'px';
  const close=()=>{m.remove();document.removeEventListener('pointerdown',out,true);};
  const out=e=>{if(!m.contains(e.target))close();};
  setTimeout(()=>document.addEventListener('pointerdown',out,true),0);
  m.onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;close();items[+b.dataset.i].run();};
  m.onkeydown=e=>{const bs=[...m.querySelectorAll('button')],i=bs.indexOf(document.activeElement);
    if(e.key==='Escape'){close();try{btn.focus();}catch(_){}}else if(e.key==='ArrowDown'){e.preventDefault();(bs[i+1]||bs[0]).focus();}else if(e.key==='ArrowUp'){e.preventDefault();(bs[i-1]||bs[bs.length-1]).focus();}};
  if(!matchMedia('(pointer:coarse)').matches){const f=m.querySelector('button');if(f)f.focus();}
  return m;
}
/* Holding a dragged tab near the edge of its list scrolls the list, faster the closer it is. PURE: pixels to scroll. */
function edge59(lo,hi,p,zone){const z=Math.min(zone||72,(hi-lo)/3);if(p<lo+z)return -Math.min(20,Math.ceil((lo+z-p)/4));if(p>hi-z)return Math.min(20,Math.ceil((p-(hi-z))/4));return 0;}
function scroller59(){const nav=document.getElementById('tabs');for(let a=nav;a&&a!==document.body;a=a.parentElement){const s=getComputedStyle(a);if(/(auto|scroll)/.test(s.overflowY+s.overflowX)&&(a.scrollHeight>a.clientHeight+2||a.scrollWidth>a.clientWidth+2))return a;}return null;}
function edge59Scroll(sc,x,y){
  if(!sc)return false;const r=sc.getBoundingClientRect();
  if(sc.scrollHeight>sc.clientHeight+2){
    /* whatever is pinned to the top of the list (the filter, Favorites) is not the edge: the first row under it is */
    let lo=Math.max(0,r.top);for(const p of sc.querySelectorAll('#side42,.fav58chip')){const b=p.getBoundingClientRect();if(getComputedStyle(p).position==='sticky'&&b.height&&b.top<r.top+140)lo=Math.max(lo,b.bottom);}
    const d=edge59(lo,Math.min(innerHeight,r.bottom),y),b=sc.scrollTop;if(d)sc.scrollTop+=d;return sc.scrollTop!==b;}
  if(sc.scrollWidth>sc.clientWidth+2){const d=edge59(r.left,r.right,x,56),b=sc.scrollLeft;if(d)sc.scrollLeft+=d;return sc.scrollLeft!==b;}
  return false;
}
/* ── Writer with the keyboard up: the page gets the space ── */
function kb59(on){
  const v=document.querySelector('.view.active');if(!v)return;
  document.querySelectorAll('.view.kb59').forEach(x=>{if(x!==v||!on){x.classList.remove('kb59','doc59');x.style.height='';x.style.flex='';}});
  if(!on||v.id!=='view-office')return;
  v.classList.add('kb59');v.classList.toggle('doc59',!!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('.ofw-page')));
  const vv=window.visualViewport;if(vv){const h=Math.round(vv.offsetTop+vv.height-v.getBoundingClientRect().top);if(h>160){v.style.flex='0 0 auto';v.style.height=h+'px';}}
}
/* ═══ attachments ═══
   An attachment in the composer is {id,name,kind,text,thumb,imgs?,audio?}. text is what any model gets; imgs (shrunk
   pictures, or four frames of a video) go as pictures to a model that can see, and are described by one that can for a
   model that cannot. Pictures are kept in IndexedDB, not in the chat, so a chat full of photos stays small. */
const ATT59=new Map();
const ATT59_MAX={img:1280,thumb:112,text:400000,file:200e6};
const att59Ext=n=>(String(n||'').match(/\.([a-z0-9]+)$/i)||['',''])[1].toLowerCase();
/* PURE. What kind of thing a file is, from its name and type. */
function att59Kind(name,type){
  const e=att59Ext(name),t=String(type||'');
  if(/^image\/(?!svg)/.test(t)||/^(png|jpe?g|gif|webp|avif|heic|heif|bmp)$/.test(e))return 'image';
  if(/^video\//.test(t)||/^(mp4|mov|webm|m4v|mkv)$/.test(e))return 'video';
  if(/^audio\//.test(t)||/^(mp3|wav|m4a|aac|ogg|oga|flac|opus)$/.test(e))return 'audio';
  if(e==='pdf'||e==='docx'||e==='xlsx'||e==='pptx')return e;
  if(/^(zip|ipa|apk|jar|aab|vsix|crx|mcpb)$/.test(e))return 'zip';
  if(/^text\//.test(t)||/json|xml|javascript|svg/.test(t)||lxIsText(name)||/^(csv|tsv|log|rtf|tex|sql|rs|go|java|kt|swift|c|h|cpp|cs|php|lua|r|ps1|bat|ini|srt|vtt)$/.test(e))return 'text';
  return 'file';
}
const xml59=s=>String(s||'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n)).replace(/&amp;/g,'&');
/* PURE. One worksheet's XML (and the workbook's shared strings) as CSV. */
function att59Sheet(xml,shared){
  const ss=[...String(shared||'').matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)].map(m=>xml59([...m[1].matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map(t=>t[1]).join('')));
  const rows=[];
  for(const r of String(xml||'').matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)){const cells=[];
    for(const c of r[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)){
      const ref=(c[1].match(/\br="([A-Z]+)\d+"/)||[])[1],ty=(c[1].match(/\bt="(\w+)"/)||[])[1],b=c[2]||'';
      let col=cells.length;if(ref){col=0;for(const ch of ref)col=col*26+ch.charCodeAt(0)-64;col--;}
      if(col>200)continue;while(cells.length<col)cells.push('');
      const v=(b.match(/<v>([\s\S]*?)<\/v>/)||[])[1],t=(b.match(/<t\b[^>]*>([\s\S]*?)<\/t>/)||[])[1];
      const x=ty==='s'?(ss[+v]||''):ty==='inlineStr'?xml59(t||''):ty==='b'?(v==='1'?'TRUE':'FALSE'):xml59(v||'');
      cells[col]=/[",\n]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x;}
    rows.push(cells.join(','));if(rows.length>=5000)break;}
  return rows.join('\n');
}
async function att59Shrink(src,max,q){
  const w=src.naturalWidth||src.videoWidth||src.width,h=src.naturalHeight||src.videoHeight||src.height;if(!w||!h)throw new Error('empty picture');
  const k=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(src,0,0,c.width,c.height);
  return c.toDataURL('image/jpeg',q||0.85);
}
const att59Load=(el,src,ev)=>new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error('took too long to open')),15000);el.addEventListener(ev,()=>{clearTimeout(t);res(el);},{once:true});el.addEventListener('error',()=>{clearTimeout(t);rej(new Error('this browser cannot open that format'));},{once:true});el.src=src;});
async function att59Image(f){
  const url=URL.createObjectURL(f);
  try{const im=await att59Load(new Image(),url,'load');
    return{kind:'image',imgs:[await att59Shrink(im,ATT59_MAX.img)],thumb:await att59Shrink(im,ATT59_MAX.thumb,0.7),text:'(a picture, '+im.naturalWidth+' × '+im.naturalHeight+')'};
  }finally{URL.revokeObjectURL(url);}
}
async function att59Video(f){
  const url=URL.createObjectURL(f),v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';
  try{await att59Load(v,url,'loadeddata');
    const d=isFinite(v.duration)?v.duration:0,imgs=[];
    for(const k of [0.04,0.34,0.64,0.94]){
      await new Promise(r=>{const t=setTimeout(r,4000);v.onseeked=()=>{clearTimeout(t);r();};v.currentTime=Math.max(0.01,d*k);});
      try{imgs.push(await att59Shrink(v,768,0.8));}catch(_){}}
    return{kind:'video',imgs,thumb:imgs[0]?await att59Load(new Image(),imgs[0],'load').then(i=>att59Shrink(i,ATT59_MAX.thumb,0.7)):'',text:'(a video, '+Math.round(d)+' seconds, '+v.videoWidth+' × '+v.videoHeight+'; '+imgs.length+' frames from start to end are attached as pictures)'};
  }finally{v.removeAttribute('src');URL.revokeObjectURL(url);}
}
async function att59Audio(f){
  let d=0;const url=URL.createObjectURL(f);
  try{const a=await att59Load(document.createElement('audio'),url,'loadedmetadata');d=isFinite(a.duration)?a.duration:0;}catch(_){}finally{URL.revokeObjectURL(url);}
  const fmt={mpeg:'mp3','x-m4a':'m4a',mp4:'m4a','x-wav':'wav'}[String(f.type).split('/')[1]]||att59Ext(f.name)||'mp3';
  const out={kind:'audio',secs:Math.round(d),text:'(a sound recording, '+Math.round(d)+' seconds, '+lxBytes(f.size)+')'};
  if(f.size<=12e6)out.audio={data:lxB64(new Uint8Array(await f.arrayBuffer())),format:fmt};
  return out;
}
async function att59Zip(f,kind){
  const {entries}=await lxUnzip(await f.arrayBuffer()),dec=new TextDecoder(),get=p=>{const e=entries.find(x=>x.path===p);return e?dec.decode(e.bytes):'';};
  if(kind==='xlsx'){const names=[...get('xl/workbook.xml').matchAll(/<sheet\b[^>]*name="([^"]*)"/g)].map(m=>xml59(m[1])),sh=get('xl/sharedStrings.xml');
    const ws=entries.filter(e=>/^xl\/worksheets\/sheet\d+\.xml$/.test(e.path)).sort((a,b)=>parseInt(a.path.match(/\d+/)[0])-parseInt(b.path.match(/\d+/)[0]));
    return{kind:'xlsx',text:ws.map((e,i)=>'--- '+(names[i]||'Sheet '+(i+1))+' ---\n'+att59Sheet(dec.decode(e.bytes),sh)).join('\n\n')};}
  if(kind==='pptx'){const sl=entries.filter(e=>/^ppt\/slides\/slide\d+\.xml$/.test(e.path)).sort((a,b)=>parseInt(a.path.match(/\d+/)[0])-parseInt(b.path.match(/\d+/)[0]));
    return{kind:'pptx',text:sl.map((e,i)=>'--- Slide '+(i+1)+' ---\n'+dec.decode(e.bytes).split(/<\/a:p>/).map(p=>xml59([...p.matchAll(/<a:t>([\s\S]*?)<\/a:t>/g)].map(m=>m[1]).join(''))).filter(x=>x.trim()).join('\n')).join('\n\n')};}
  const fs=entries.filter(e=>!LX_JUNK.test(e.path)),code=fs.filter(e=>lxIsText(e.path)&&e.bytes.length<120000&&!/(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml)$|\.min\.(js|css)$/.test(e.path)).sort((a,b)=>a.path.split('/').length-b.path.split('/').length||a.bytes.length-b.bytes.length);
  let out='Files ('+fs.length+'):\n'+fs.slice(0,300).map(e=>'  '+e.path+'  '+lxBytes(e.bytes.length)).join('\n'),n=0;
  for(const e of code){if(out.length>90000)break;out+='\n\n--- '+e.path+' ---\n'+dec.decode(e.bytes);n++;}
  return{kind:'zip',text:out+(n<code.length?'\n\n('+(code.length-n)+' more text files are in the archive but not shown)':'')};
}
async function att59Read(f){
  const kind=att59Kind(f.name,f.type);let r;
  if(f.size>ATT59_MAX.file)throw new Error('over '+lxBytes(ATT59_MAX.file));
  if(kind==='image')r=await att59Image(f);else if(kind==='video')r=await att59Video(f);else if(kind==='audio')r=await att59Audio(f);
  else if(kind==='zip'||kind==='xlsx'||kind==='pptx')r=await att59Zip(f,kind);
  else if(kind==='pdf'||kind==='docx'){const x=kind==='pdf'?await eePdfToCda(f):await eeDocxToCda(await f.arrayBuffer(),f.name);if(!x.ok)throw new Error(x.error);
    r={kind,text:(x.cda.blocks||[]).map(b=>(b.kind==='heading'?'\n## ':'')+b.text).join('\n').trim()};if(!r.text)throw new Error('it holds no text (a scan?) — attach it as a picture');}
  else if(kind==='text')r={kind,text:(await f.text()).slice(0,ATT59_MAX.text)};
  else r={kind,text:'(a file of type '+(f.type||att59Ext(f.name)||'unknown')+', '+lxBytes(f.size)+' — its contents are not readable here)'};
  r.text=String(r.text||'').slice(0,ATT59_MAX.text);
  return Object.assign({id:uid(),name:f.name||kind,size:f.size},r);
}
async function att59Add(files){
  for(const f of [...files]){
    const hold={id:uid(),name:f.name||'file',kind:'busy',text:''};T40.ctx.push(hold);ctx40Render();
    try{const a=await att59Read(f);const i=T40.ctx.indexOf(hold);if(i<0)continue;T40.ctx[i]=a;
      if(a.imgs||a.audio){const rec={imgs:a.imgs||[],audio:a.audio||null};ATT59.set(a.id,rec);IDB.set('att59:'+a.id,rec).catch(()=>{});}
    }catch(e){const i=T40.ctx.indexOf(hold);if(i>=0)T40.ctx.splice(i,1);toast((f.name||'That file')+' could not be read: '+String(e&&e.message||e),4200);}
    ctx40Render();
  }
}
function att59Pick(accept,capture){const f=document.createElement('input');f.type='file';f.multiple=!capture;if(accept)f.accept=accept;if(capture)f.setAttribute('capture',capture);
  f.style.display='none';document.body.appendChild(f);f.onchange=()=>{att59Add(f.files);f.remove();};f.click();setTimeout(()=>f.remove(),120000);}
function att59Items(){
  const it=[{ic:'paperclip',l:'Files',d:'documents, sheets, slides, code — anything',run:()=>att59Pick('')},
    {ic:'sparkles',l:'Photos and videos',d:'the model sees them',run:()=>att59Pick('image/*,video/*')}];
  if(matchMedia('(pointer:coarse)').matches)it.push({ic:'zap',l:'Take a photo',d:'with the camera',run:()=>att59Pick('image/*','environment')});
  it.push({ic:'volume-2',l:'Songs and recordings',d:'audio the model can listen to',run:()=>att59Pick('audio/*')},
    {ic:'code',l:'An app or project',d:'a .zip, an .html app, source files',run:()=>att59Pick('.zip,.html,.htm,.js,.ts,.jsx,.tsx,.py,.json,.apk,.ipa,.jar')});
  if((CREATIONS||[]).length)it.push({ic:'layers',l:'Something you made here',d:'from Creations',run:att59Creation});
  return it;
}
function att59Creation(){
  const cs=(CREATIONS||[]).slice(0,40);
  openModal(`<h3 style="margin-top:0">Attach something you made</h3><div class="t40-pick">${cs.map((c,k)=>`<button type="button" class="btn ghost" data-c59="${k}">${esc(c.title||'Untitled')} <small class="muted">${esc(c.type||'')}</small></button>`).join('')}</div>`);
  $$('[data-c59]').forEach(b=>b.onclick=()=>{const c=cs[+b.dataset.c59];const fl=c.files||{};T40.ctx.push({id:uid(),kind:'text',name:c.title||'creation',text:Object.entries(fl).map(([p,t])=>'--- '+p+' ---\n'+(typeof t==='string'?t:JSON.stringify(t))).join('\n\n').slice(0,ATT59_MAX.text)});closeModal();ctx40Render();});
}
const ATT59_IC={video:'zap',audio:'volume-2',zip:'layers',text:'file-text',pdf:'file-text',docx:'file-text',xlsx:'layers',pptx:'layers',busy:'loader-circle'};
function att59Busy(){const b=T40.ctx.some(a=>a.kind==='busy');if(b)toast('Still reading what you attached…',1800);return b;}
function att59Chips(){
  return T40.ctx.map((a,k)=>`<span class="att59-i">${a.thumb?`<img src="${a.thumb}" alt="">`:`<span class="att59-ic">${ic40(ATT59_IC[a.kind]||'paperclip',a.kind==='busy'?'spin40':'')}</span>`}<span class="n"><b>${esc(a.name)}</b><small>${a.kind==='busy'?'reading…':a.imgs?(a.kind==='video'?'video':'picture'):a.kind==='audio'?'audio, '+(a.secs||0)+' s':fmtTok40(Math.round(String(a.text||'').length/4))+' tokens'}</small></span><button type="button" data-t40unatt="${k}" aria-label="Remove ${esc(a.name)}">✕</button></span>`).join('');
}
function att59Paint(){const h=document.getElementById('home-att');if(!h)return;h.innerHTML=att59Chips();h.hidden=!T40.ctx.length;}
/* can it hear? */
function hears59(id){const a=(CATMAP.get(id)||{}).architecture;return !!(a&&(a.input_modalities||[]).includes('audio'));}
const att59Models=can=>{try{return [...new Set(sr59Pool().concat(API_KEY?['google/gemini-3.7-flash']:[]))].filter(can);}catch(_){return[];}};
/* The user's turn as the model gets it: pictures as pictures when it can see. Only the newest turns carry theirs. PURE but for ATT59. */
function att59Content(m,model,recent){
  if(!m||!m.ids59||!m.ids59.length||recent===false)return m?m.content:'';
  const parts=[],see=model==='auto/smart'?att59Models(canSee59).length>0:canSee59(model),hear=hears59(model);
  m.ids59.forEach(id=>{const r=ATT59.get(id);if(!r)return;if(see)(r.imgs||[]).forEach(u=>parts.push({type:'image_url',image_url:{url:u}}));
    if(hear&&r.audio)parts.push({type:'input_audio',input_audio:{data:r.audio.data,format:r.audio.format}});});
  return parts.length?[{type:'text',text:String(m.content||'')}].concat(parts.slice(0,16)):m.content;
}
function att59Msgs(msgs,model){let n=0;const keep=new Set();for(let i=msgs.length-1;i>=0&&n<3;i--)if(msgs[i].ids59&&msgs[i].ids59.length){keep.add(msgs[i]);n++;}
  return msgs.map(m=>({role:m.role,content:att59Content(m,model,keep.has(m))}));}
/* Before a turn runs: pictures back from disk, and described in words for a model (or a mode) that cannot take them. */
async function att59Ready(c,text,cfg,slot){
  const u=[...c.msgs].reverse().find(m=>m.role==='user');
  for(const m of c.msgs)for(const id of m.ids59||[])if(!ATT59.has(id))try{const r=await IDB.get('att59:'+id,null);if(r)ATT59.set(id,r);}catch(_){}
  if(!u||!(u.ids59||[]).length||u.told59)return text;
  const md=asstMode()||{},plain=!(md.group||md.agent41||md.playbook||md.harness||md.moa||md.cascade||md.scouts)&&!uc55On('assistant');
  const recs=u.ids59.map(id=>ATT59.get(id)).filter(Boolean),imgs=recs.flatMap(r=>r.imgs||[]),auds=recs.map(r=>r.audio).filter(Boolean);
  const see=plain&&(cfg.model==='auto/smart'?att59Models(canSee59).length>0:canSee59(cfg.model)),hear=plain&&hears59(cfg.model);
  let add='';
  const ask=async(model,parts,what)=>{const acc=await streamComplete({model,maxTokens:1200,messages:[{role:'user',content:[{type:'text',text:what}].concat(parts)}]},null,ASST_ABORT&&ASST_ABORT.signal,'attachment');return String(acc&&acc.content||'').trim();};
  const note=(ok,t)=>{slot.tools.push({name:'attachment',ok,status:ok?'ok':'err',note:t});renderAsstStream();};
  if(imgs.length&&!see){
    const h=att59Models(canSee59)[0];
    if(h)try{const d=await ask(h,imgs.slice(0,6).map(url=>({type:'image_url',image_url:{url}})),'Describe what is attached for someone who cannot see it: what it shows, all the text in it word for word, numbers, layout and colours. Facts only.');
      if(d){add+='\n\n[What the attached '+(imgs.length>1?'pictures show':'picture shows')+', described by '+h+']\n'+d;note(true,'described by '+h+', because this model cannot look at pictures');}}catch(e){note(false,'could not be described: '+String(e&&e.message||e));}
    if(!add){try{const o=await ocrImage(imgs[0]);if(o.ok&&o.text){add+='\n\n[Text read from the picture on this device]\n'+o.text;note(true,'this model cannot see; the text in the picture was read on this device');}}catch(_){}}
    if(!add)note(false,'this model cannot see pictures — choose one that can (Claude, GPT, Gemini, Qwen-VL…)');
  }
  if(auds.length&&!hear){
    const h=att59Models(hears59)[0];let d='';
    if(h)try{d=await ask(h,auds.slice(0,2).map(a=>({type:'input_audio',input_audio:{data:a.data,format:a.format}})),'Write down every word that is said or sung, then one line on what the recording is (music, speech, mood, instruments).');}catch(e){note(false,'could not be listened to: '+String(e&&e.message||e));}
    if(d){add+='\n\n[What is heard in the recording, by '+h+']\n'+d;note(true,'listened to by '+h);}else if(!h)note(false,'no model you have can listen to audio — Gemini can');
  }
  if(add){u.told59=true;u.content=String(u.content)+add;text=String(text)+add;}
  return text;
}
/* What the composer hands to the message it sends. */
function att59Take(){const p=T40.pend59;T40.pend59=null;return p||{};}
function att59Pend(text,att){T40.pend59=att.length?{shown:text,att:att.map(a=>a.name),ids59:att.filter(a=>ATT59.has(a.id)).map(a=>a.id),th59:att.map(a=>a.thumb).filter(Boolean).slice(0,6)}:null;}
const att59Shown=m=>m.th59&&m.th59.length?`<div class="att59-shown">${m.th59.map(u=>`<img src="${esc(u)}" alt="attached picture">`).join('')}</div>`:'';
/* ── Home ── */
function home59Wire(host){
  const p=host.querySelector('#home-plus'),t=host.querySelector('#home-input'),c=host.querySelector('.home42-cmp');
  if(p)p.onclick=()=>menu59(p,att59Items().map(x=>({icon:ic40(x.ic),l:x.l,d:x.d,run:x.run})));
  if(t){t.value=HOME42.draft||'';t.addEventListener('input',()=>{HOME42.draft=t.value;});}
  if(c)c.addEventListener('click',e=>{const b=e.target.closest('[data-t40unatt]');if(b){T40.ctx.splice(+b.dataset.t40unatt,1);ctx40Render();}});
  att59Paint();
}
function att59Init(){
  if(att59Init._d)return;att59Init._d=true;
  const box=e=>e.target&&e.target.closest&&e.target.closest('.home42-cmp,#view-assistant .cmp40,#view-home,#view-assistant');
  document.addEventListener('paste',e=>{const fs=[...(e.clipboardData&&e.clipboardData.files||[])];if(!fs.length||!/^(home-input|asst-input)$/.test((document.activeElement||{}).id||''))return;e.preventDefault();att59Add(fs);});
  document.addEventListener('dragover',e=>{if(!box(e)||![...(e.dataTransfer&&e.dataTransfer.types||[])].includes('Files'))return;e.preventDefault();const c=document.querySelector('.view.active .cmp40');if(c)c.classList.add('drop59');});
  document.addEventListener('dragleave',e=>{if(!e.relatedTarget)document.querySelectorAll('.drop59').forEach(x=>x.classList.remove('drop59'));});
  document.addEventListener('drop',e=>{document.querySelectorAll('.drop59').forEach(x=>x.classList.remove('drop59'));if(!box(e))return;const fs=[...(e.dataTransfer&&e.dataTransfer.files||[])];if(!fs.length)return;e.preventDefault();att59Add(fs);});
}
function ui59Boot(){
  layout59Build();hold59Init();att59Init();
  document.addEventListener('click',()=>{if(innerWidth<=1024)col59Soon(320);},{passive:true});
  addEventListener('resize',()=>{layout59Sync();col59Soon(300);});
  const kb=()=>{if(NAV43.kb)kb59(true);};
  document.addEventListener('focusin',()=>setTimeout(kb,60));
  if(window.visualViewport){visualViewport.addEventListener('resize',kb);}
  document.addEventListener('toggle',()=>{if(innerWidth<=1024)col59Soon(120);},true);
  col59Soon(900);
}
