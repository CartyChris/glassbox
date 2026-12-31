/* ═══════════════════ PASS 71 — A THEME IS ONE THING, NOT TWO HALVES ═══════════════════
   Two screenshots from a phone wearing the Editorial look showed (1) a selected button that was a blank red pill and
   (2) dark bars with dark words over a light page. Pass 60's contrast sweep had reported zero unreadable text.

   (2) is the bigger one. A theme is stored as a mode (UI.theme) plus a set of colours (UI.tokens). The light/dark switch
   changed only the mode, so every theme except the two built-in ones kept its light page and light-page ink while
   everything keyed on the mode (the bars, buttons, shadows, selected states) went dark. Measured over the 39 presets and
   8 skins: up to 11,000 unreadable runs per theme after one tap on the switch.

   So the colours now follow the mode. When the stored colours belong to the other mode, tk71Now() answers with their
   counterpart: the same hues on the other kind of surface. Nothing stored changes, so switching back is exact. */
/* PURE. Is this set of colours a dark one? true / false, or null when it says nothing about surfaces. */
function tk71Dark(tokens){
  const t=tokens||{};
  for(const k of ['--bg','--panel2','--panel','--bg2']){const c=ct60Rgb(t[k]);if(c)return ct60Lum(c)<.18;}
  const ink=ct60Rgb(t['--ink']);return ink?ct60Lum(ink)>.4:null;
}
/* PURE. #rrggbb for anything ct60Rgb can read. */
const tk71Hex=c=>{const v=Array.isArray(c)?c:ct60Rgb(c);return v?'#'+v.slice(0,3).map(n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,'0')).join(''):'';};
/* Lightness of each surface and text token, for the two kinds of page. */
const TK71_L={
  dark:{'--bg':5,'--bg2':8,'--panel':9,'--panel2':12.5,'--edge':21,'--edge2':31,'--ink':94,'--ink2':76,'--ink3':62},
  light:{'--bg':97,'--bg2':94,'--panel':98,'--panel2':100,'--edge':87,'--edge2':75,'--ink':10,'--ink2':29,'--ink3':41}};
/* PURE. The same theme on the other kind of page: surfaces and text swap ends, accents keep their hue and are moved only
   as far as they must to be readable there. A black-and-white, hard-edged theme stays hard-edged. */
function tk71Twin(tokens){
  const t=tokens||{},from=tk71Dark(t);if(from==null)return Object.assign({},t);
  const to=from?'light':'dark',L=TK71_L[to],out={};
  const bg=ct60Rgb(t['--bg'])||ct60Rgb(t['--panel2'])||(from?[0,0,0]:[255,255,255]),edge=ct60Rgb(t['--edge']);
  const hard=!!edge&&ct60Ratio(edge,bg)>=10;
  const [bh,bs]=ct60Hsl(bg);
  Object.keys(t).forEach(k=>{
    const c=ct60Rgb(t[k]);if(!c){out[k]=t[k];return;}
    if(!(k in L))return;
    const [h,s,l]=ct60Hsl(c),grey=s<4||l<2||l>98;   // near black or white a hue is rounding noise: borrow the page's
    let S=grey?bs:s,H=grey?bh:h,lv=L[k];
    if(/^--ink/.test(k))S=Math.min(S,18);else S=Math.min(S,to==='dark'?26:36)*(to==='dark'?.8:1);
    if(hard){if(/^--edge/.test(k))lv=to==='dark'?100:7;if(k==='--ink'||k==='--ink2')lv=to==='dark'?100:0;if(k==='--bg'||k==='--bg2'||k==='--panel')lv=to==='dark'?0:100;if(!grey||to==='dark')S=Math.min(S,6);}
    out[k]=tk71Hex(ct60FromHsl(H,S,lv));});
  const surf=['--bg','--bg2','--panel','--panel2'].map(k=>ct60Rgb(out[k])).filter(Boolean);
  if(!surf.length)surf.push(to==='dark'?[14,15,19]:[245,245,247]);
  Object.keys(t).forEach(k=>{if(k in out)return;const c=ct60Rgb(t[k]);if(!c){out[k]=t[k];return;}
    const f=ct60Fit(c,surf,4.5);out[k]=tk71Hex(f||c);});
  return out;
}
const TK71={src:'',mode:'',out:null,twin:false};
/* The colours to paint with now: the stored ones, or their counterpart when they belong to the other mode. */
function tk71Now(){
  const mode=UI.theme==='light'?'light':'dark',src=JSON.stringify(UI.tokens||{});
  if(TK71.src===src&&TK71.mode===mode)return TK71.out;
  const d=tk71Dark(UI.tokens),twin=d!=null&&d!==(mode==='dark');
  Object.assign(TK71,{src,mode,twin,out:twin?tk71Twin(UI.tokens):Object.assign({},UI.tokens)});
  return TK71.out;
}
/* What applyUI writes: those colours with the last contrast fixes already in, so applying the same look twice writes
   nothing (it used to put every fixed colour back to its faint value and then fix it again, on every tab switch). */
function tk71Paint(){
  const now=tk71Now();
  return CT60.src===now&&CT60.set.size?Object.assign({},now,Object.fromEntries(Object.entries(CT60.fixed).filter(([k])=>k in UI_TOKEN_LIST))):now;
}
/* PURE. Words on top of a filled colour: white where white reads, else near-black, else black. One of them always
   reaches 4.5:1. */
function tk71On(fill){
  const c=Array.isArray(fill)?fill:ct60Rgb(fill);if(!c)return'#ffffff';
  return ct60Ratio([255,255,255],c)>=4.5?'#ffffff':ct60Ratio([16,16,20],c)>=4.5?'#101014':'#000000';
}
/* PURE. A skin's own CSS may paint fixed background colours (Sunset's gradient). On the other kind of page those are
   mirrored in lightness too; text colours and shadows are left to the tokens. */
function tk71Css(css,twin){
  let s=String(css||'');
  /* The Editorial rule was drawn as a border on a rounded card, which tapers into two black horns at the corners. */
  s=s.replace(/border-top:3px solid var\(--ink\)!important;box-shadow:none!important\}/g,
    'border-top:3px solid var(--ink)!important;box-shadow:none!important;border-top-left-radius:0!important;border-top-right-radius:0!important}');
  if(!twin)return s;
  return s.replace(/(background(?:-image|-color)?\s*:)([^;}]*)/gi,(m,p,v)=>p+v.replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi,x=>{
    const c=ct60Rgb(x);if(!c)return x;const [h,sat,l]=ct60Hsl(c);return tk71Hex(ct60FromHsl(h,Math.min(sat,60),100-l*.9));}));
}
/* Light / dark, by hand. A colour picker edit made while the counterpart is showing edits what is on screen. */
function tk71Mode(mode,opts){
  const o=opts||{};UI.themeAuto=!!o.auto;UI.theme=mode==='light'?'light':'dark';
  saveUI();applyUI();
  if(typeof renderCustomise==='function'&&$('#cz-themes'))renderCustomise();
}
function tk71Edit(k,v){
  if(tk71Now()&&TK71.twin)UI.tokens=Object.assign({},TK71.out);
  UI.tokens[k]=v;UI.themeName='custom';
  /* Painting the page itself dark in a light theme means "make this a dark theme", not "undo my colour". */
  const d=tk71Dark(UI.tokens);if(d!=null&&/^--(bg|panel2?|bg2)$/.test(k))UI.theme=d?'dark':'light';
  saveUI();applyUI();
}
/* Follow the device. Off unless asked for; any tap on the light/dark switch turns it off again. */
const mq71=()=>{try{return matchMedia('(prefers-color-scheme: dark)');}catch(_){return null;}};
function tk71Auto(on){
  const q=mq71();UI.themeAuto=!!on;
  if(on&&q)UI.theme=q.matches?'dark':'light';
  saveUI();applyUI();if(typeof renderCustomise==='function'&&$('#cz-themes'))renderCustomise();
}
function tk71Boot(){
  const q=mq71();if(!q)return;
  const f=()=>{if(!UI.themeAuto)return;const m=q.matches?'dark':'light';if(UI.theme!==m){UI.theme=m;saveUI();applyUI();}};
  if(q.addEventListener)q.addEventListener('change',f);else if(q.addListener)q.addListener(f);
  f();
}
/* What a skin or "Back to stock" may change: how the app looks. Never which tabs are shown, favourites, names, order or
   saved layouts, which it used to reset as well. */
const LOOK71=['fx','fxReduce','userCss','theme','themeAuto','themeName','tokens','seed','density','scale','radius','font','mono','motion','readable'];
const keep71=()=>{const o={};Object.keys(UI).forEach(k=>{if(!LOOK71.includes(k))o[k]=UI[k];});return o;};
/* The browser's own bar takes the page's colour, and native controls (menus, date pickers, scrollbars) take the mode. */
function chrome71(){
  const de=document.documentElement,c=getComputedStyle(de).getPropertyValue('--bg').trim(),h=tk71Hex(c);
  if(h)document.querySelectorAll('meta[name="theme-color"]').forEach(m=>attr43(m,'content',h));
}
/* ── The readability check, in the app ──
   Judges every element with words of its own in the open section and the bars around it, against what is really behind
   it. The same rule the release check uses (dev/pass71/pw/audit71-core.js), kept small. */
function read71Scan(min){
  const lim=min||3,view=document.querySelector('.view.active'),roots=[view,$('header.top'),$('#subnav39'),$('#dock36'),$('nav.tabs')].filter(Boolean);
  const par=s=>{let m;if(!s||s==='transparent')return[0,0,0,0];
    if((m=s.match(/^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+))?/)))return[+m[1],+m[2],+m[3],m[4]==null?1:+m[4]];
    if((m=s.match(/^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)(?:\s*\/\s*([\d.e-]+))?/)))return[m[1]*255,m[2]*255,m[3]*255,m[4]==null?1:+m[4]];
    return null;};
  const over=(t,u)=>[0,1,2].map(i=>t[i]*t[3]+u[i]*(1-t[3])).concat(1);
  const memo=new Map(),base=ct60Rgb(getComputedStyle(document.documentElement).getPropertyValue('--bg'))||[255,255,255];
  const info=el=>{if(!el||el===document.body||el===document.documentElement)return{bg:base.concat(1),op:1};if(memo.has(el))return memo.get(el);
    const u=info(el.parentElement),cs=getComputedStyle(el),c=par(cs.backgroundColor),r={bg:c&&c[3]>0?over(c,u.bg):u.bg,op:u.op*(cs.opacity===''?1:+cs.opacity),cs,img:/url\(|gradient/.test(cs.backgroundImage||'')||(u.img&&!(c&&c[3]>.98))};
    memo.set(el,r);return r;};
  const out=[];let n=0;
  roots.forEach(root=>root.querySelectorAll('*').forEach(el=>{
    if(el.closest('iframe,svg,canvas,script,style,option,.wos,[data-contrast-sample]'))return;
    let own='';el.childNodes.forEach(x=>{if(x.nodeType===3&&x.nodeValue.trim())own+=x.nodeValue.trim()+' ';});if(!own)return;
    const b=el.getBoundingClientRect();if(b.width<2||b.height<2)return;
    const x=info(el);if(!x.cs||x.img||x.op<.05||x.cs.visibility==='hidden')return;
    const f=par(x.cs.color);if(!f||!f[3])return;n++;
    const r=ct60Ratio(over([f[0],f[1],f[2],f[3]*x.op],x.bg),x.bg);
    if(r<lim&&!el.closest(':disabled,[aria-disabled="true"]'))out.push({text:own.trim().slice(0,40),ratio:+r.toFixed(2),el});
  }));
  return{checked:n,bad:out};
}
/* PURE. Every pair of colours a theme must keep readable, for one set of tokens. [name, ratio, needed] for each that fails. */
function read71Tokens(tokens){
  const g=k=>ct60Rgb(tokens[k]),bad=[],surf=CT60_BG.filter(k=>g(k));
  Object.entries(CT60_TEXT).forEach(([k,need])=>{let c=g(k);if(!c||!surf.length)return;
    const bgs=surf.map(g);c=ct60Fit(c,bgs,need,CT71_TINT[k])||c;
    const w=Math.min(...bgs.map(b=>ct60Ratio(c,b)));if(w<need-.05)bad.push([k,+w.toFixed(2),need]);
    if(k==='--acc'){const r=ct60Ratio(ct60Rgb(tk71On(c)),c);if(r<4.5)bad.push(['on --acc',+r.toFixed(2),4.5]);}});
  return bad;
}
function mode71Render(){
  const now=UI.themeAuto?'auto':UI.theme==='light'?'light':'dark';
  $$('[data-mode71]').forEach(b=>attr43(b,'aria-pressed',String(b.dataset.mode71===now)));
}
function mode71Init(){
  $$('[data-mode71]').forEach(b=>b.onclick=()=>b.dataset.mode71==='auto'?tk71Auto(true):tk71Mode(b.dataset.mode71));
  const g=$('#read71-go');if(g)g.onclick=()=>read71Show(true);
  mode71Render();
}
/* The check for a person: this page, or every page in turn. Says how many words it looked at and names what it found. */
async function read71Show(all){
  const out=$('#read71-out'),say=t=>{if(out)text44(out,t);};
  const here=currentView(),views=all?REGISTRY.tabs.filter(t=>!tabHidden(t.id)).map(t=>t.id):[here];
  let n=0;const bad=[];
  for(const v of views){
    if(all){say('Checking '+(views.indexOf(v)+1)+' of '+views.length+'…');go(v);await new Promise(r=>setTimeout(r,60));}
    const r=read71Scan(3);n+=r.checked;r.bad.forEach(b=>bad.push(Object.assign({view:v},b)));
  }
  if(all)go(here);
  const words=n.toLocaleString()+' pieces of text checked'+(all?' on '+views.length+' pages':'')+': ';
  const msg=bad.length?words+bad.length+' hard to read. First: “'+bad[0].text+'” ('+bad[0].view+', '+bad[0].ratio+':1).':words+'all readable.';
  say(msg);if(!all||!out)toast(msg,5200);
  if(!all)bad.slice(0,40).forEach(b=>{b.el.classList.add('read71-bad');setTimeout(()=>b.el.classList.remove('read71-bad'),6000);});
  return{checked:n,bad:bad.map(b=>({view:b.view,text:b.text,ratio:b.ratio}))};
}
