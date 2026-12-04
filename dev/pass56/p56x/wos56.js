/* ═══════════════════ PASS 56 — WebOS: Liquid Glass, a real dock, an App Store, windows that keep running ═══════════════════
   • Windows are reconciled by id (wos56Wins): opening, closing, minimising or snapping one no longer rebuilds every other
     window, so a running app or game keeps its state. A window's body is rebuilt only when its content changes.
   • The dock shows pinned apps (WOS.dock), then running ones, then minimised windows; right-click keeps or removes an app.
     Its icons were invisible: `.wos-dockb span{display:none}` (meant for taskbar labels) also hid the icon wrapper.
   • Liquid Glass themes and options (style, strength, magnify, icon tiles, glass on every theme), a widget column,
     optional per-theme screensavers, the App Store (starter apps, Linux packages for a running Linux session, GlassBox
     add-ons) and an Activity Monitor.
   • Games: every app frame may capture the mouse (allow-pointer-lock); play56Doc asks for raw mouse movement where the
     browser has it. A popped-out app runs in its own process and the desktop copy pauses (two copies competing for the
     same thread made mouse-look choppy). */

/* PURE. A stable hue for an app's tile. */
function wos56Hue(id){let h=0;const s=String(id||'');for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h%360;}
/* PURE. Dock order: pinned apps that exist, then running apps that are not pinned. */
function wos56DockList(pins,appIds,openIds){
  const have=new Set(appIds),out=[];
  (pins||[]).forEach(id=>{if(have.has(id)&&!out.includes(id))out.push(id);});
  (openIds||[]).forEach(id=>{if(have.has(id)&&!out.includes(id))out.push(id);});
  return out;
}
/* PURE. A game document that asks for raw mouse movement when it locks the pointer (no OS acceleration, no jumps), and
   falls back to a plain lock where the browser refuses the option. Idempotent. */
const PLAY56_TAG='<script data-gb-play56>(function(){try{var P=Element.prototype,r=P.requestPointerLock;if(!r||r.__gb56)return;'+
  'var w=function(o){var t=this,a=Object.assign({unadjustedMovement:true},o||{});var p;try{p=r.call(t,a);}catch(e){return r.call(t,o);}'+
  'if(p&&typeof p.catch==="function")return p.catch(function(){return r.call(t,o);});return p;};w.__gb56=1;P.requestPointerLock=w;}catch(e){}})();<\/script>';
function play56Doc(html){
  const s=String(html==null?'':html);if(!s||s.indexOf('data-gb-play56')>=0)return s;
  return /<head[^>]*>/i.test(s)?s.replace(/<head[^>]*>/i,m=>m+PLAY56_TAG):PLAY56_TAG+s;
}
const WOS56_PINS=['appstore','files','browser','studio','notes','term','music','arcade','monitor','settings'];
function wos56Glass(){return Object.assign({style:'tinted',blur:26,magnify:true,tiles:true,all:false},WOS.glass||{});}
/* ── rendering ── */
function wos56Bar(w,a){
  return `<span class="wos-dots"><button class="wd close" data-wclose="${esc(w.id)}" title="Close" aria-label="Close"></button>`+
    `<button class="wd min" data-wmin="${esc(w.id)}" title="Minimise" aria-label="Minimise"></button>`+
    `<button class="wd max" data-wmaxb="${esc(w.id)}" title="Maximise" aria-label="Maximise"></button></span>`+
    `<b>${esc(a?a.icon+' '+a.name:'Missing app')}</b><span style="flex:1"></span>`+
    `<button class="wos-x" data-wsnapl="${esc(w.id)}" title="Snap left">◧</button><button class="wos-x" data-wsnapr="${esc(w.id)}" title="Snap right">◨</button>`+
    (a&&(a.kind==='single'||a.kind==='project')?`<button class="wos-x" data-wpop="${esc(w.id)}" title="Open in its own window">↗</button>`:'');
}
function wos56Wins(host,open){
  if(!host)return;const keep=new Set();
  open.forEach(w=>{
    const a=wosApp(w.app);keep.add(w.id);
    let el=null;for(const c of host.children)if(c.dataset.w===w.id){el=c;break;}
    if(!el){el=document.createElement('div');el.dataset.w=w.id;el.setAttribute('role','dialog');el.tabIndex=-1;
      el.innerHTML=`<div class="wos-bar" data-wbar="${esc(w.id)}"></div><div class="wos-body" data-wbody="${esc(w.id)}"></div>`+
        ['n','s','e','w','ne','nw','se','sw'].map(d=>`<i class="wos-rz r-${d}" data-wrz="${esc(w.id)}" data-wdir="${d}"></i>`).join('');
      host.appendChild(el);}
    const focus=el.classList.contains('focus');
    el.className='wos-win'+(w.max?' max':'')+(focus?' focus':'');
    el.setAttribute('aria-label',a?a.name:'Missing app');
    el.style.cssText=(w.max?'left:0;top:0;width:100%;height:100%':`left:${w.x}px;top:${w.y}px;width:${w.w}px;height:${w.h}px`)+`;z-index:${w.z}`;
    el.hidden=!!w.min;
    const bar=el.firstElementChild,bh=wos56Bar(w,a);if(bar._h!==bh){bar.innerHTML=bh;bar._h=bh;}
    const body=bar.nextElementSibling,html=wosWinBody(a,w);if(body._h!==html){body.innerHTML=html;body._h=html;}
  });
  [...host.children].forEach(el=>{if(!keep.has(el.dataset.w))el.remove();});
}
function wos56Popped(w){
  return `<div class="wos-pad wos-popped"><div class="wos-bigic">↗</div><h3>Running in its own window</h3>
    <p class="wos-desc">Paused here, so the two copies do not compete for the same processor — that is what made mouse-look choppy.</p>
    <div class="wos-frow wrap"><button class="wos-btn primary" data-w56back="${esc(w.id)}">Run it here again</button>
    <button class="wos-btn" data-wpop="${esc(w.id)}">Open the window again</button></div></div>`;
}
/* ── widgets (glass themes, or anywhere when switched on) ── */
let WOS56_WT=0;
function wos56Widgets(){
  const el=$('#wos-widgets'),root=$('#wos-root');if(!el||!root)return;
  const on=(WOS.widgets===true||(WOS.widgets!==false&&root.hasAttribute('data-wglassy')))&&root.clientWidth>900;   /* 'auto': glass themes */
  el.hidden=!on;if(!on){clearInterval(WOS56_WT);WOS56_WT=0;return;}
  const d=new Date(),open=(WOS.wins||[]).filter(w=>!w.closed);
  el.innerHTML=`<section class="wos-wd wos-wclock"><b>${esc(d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}))}</b>
      <span>${esc(d.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'}))}</span></section>
    <section class="wos-wd"><h4>Storage</h4><div class="wos-wbar"><i id="wos-wst" style="width:0"></i></div><span id="wos-wstt" class="wos-wsub">measuring…</span></section>
    <section class="wos-wd"><h4>Windows</h4>${open.length?open.slice(0,6).map(w=>{const a=wosApp(w.app);
      return `<button class="wos-wrow" data-w56focus="${esc(w.id)}"><span>${esc(a?a.icon:'▫')}</span>${esc(a?a.name:'?')}${w.min?' <i>minimised</i>':''}</button>`;}).join('')
      :'<span class="wos-wsub">Nothing open. Double-click an icon, or open the App Store.</span>'}</section>
    <section class="wos-wd"><h4>Shortcuts</h4><span class="wos-wsub">⌘K palette · Esc closes the front window · right-click a dock icon to keep it</span></section>`;
  try{navigator.storage&&navigator.storage.estimate&&navigator.storage.estimate().then(e=>{const b=$('#wos-wst'),t=$('#wos-wstt');if(!b||!t)return;
    const pct=e.quota?Math.min(100,e.usage/e.quota*100):0;b.style.width=Math.max(1,pct).toFixed(1)+'%';
    t.textContent=(e.usage/1048576).toFixed(1)+' MB used'+(e.quota?' of '+(e.quota/1073741824).toFixed(1)+' GB':'');}).catch(()=>{});}catch(_){}
  if(!WOS56_WT)WOS56_WT=setInterval(()=>{const v=$('.view.active');if(!v||v.id!=='view-webos'||document.hidden)return;
    const c=$('#wos-widgets .wos-wclock b');if(c)c.textContent=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});},20000);
}
/* ── screensavers (off unless chosen; never while a window is being used) ── */
const WOS56_SAVERS=[['off','Off'],['auto','Match the theme'],['bubbles','Glass bubbles'],['stars','Starfield'],['flurry','Flurry'],['rain','Code rain'],['aurora','Aurora drift']];
function wos56SaverFor(theme){
  if(/^liquid/.test(theme))return'bubbles';if(/win95|vista|luna|fluent/.test(theme))return'stars';
  if(/aqua|platinum|sequoia|gnome|yaru/.test(theme))return'flurry';if(/phosphor|matrix|cyber|tokyo/.test(theme))return'rain';return'aurora';
}
let WOS56_IDLE=0,WOS56_SV=null;
function wos56Idle(){
  WOS56_IDLE=Date.now();if(WOS56_SV)wos56SaverStop();
}
function wos56SaverTick(){
  const min=+WOS.saverMin||0,mode=WOS.saver||'off';if(mode==='off'||!min||WOS56_SV)return;
  const v=$('.view.active');if(!v||v.id!=='view-webos'||document.hidden)return;
  if(Date.now()-WOS56_IDLE>min*60000)wos56SaverStart();
}
function wos56SaverStart(force){
  const desk=$('#wos-desk');if(!desk||WOS56_SV)return;
  const mode=(force||WOS.saver)==='auto'||!(force||WOS.saver)?wos56SaverFor(WOS.theme):(force||WOS.saver);
  const c=document.createElement('canvas');c.className='wos-saver';c.setAttribute('aria-hidden','true');desk.appendChild(c);
  const g=c.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fit=()=>{const k=Math.min(2,devicePixelRatio||1);c.width=desk.clientWidth*k;c.height=desk.clientHeight*k;g.setTransform(k,0,0,k,0,0);};fit();
  const W=()=>desk.clientWidth,H=()=>desk.clientHeight,R=Math.random;
  const P=Array.from({length:mode==='rain'?Math.ceil(W()/16):mode==='stars'?220:mode==='bubbles'?26:60},(_,i)=>({x:R()*W(),y:R()*H(),z:R(),v:R(),i}));
  let t0=performance.now(),raf=0;
  const draw=now=>{if(!c.isConnected||c.offsetParent===null||document.hidden){wos56SaverStop();return;}
    now=+now||performance.now();const t=Math.max(0,(now-t0)/1000),w=W(),h=H();
    if(!(w>0&&h>0)){if(!reduce)raf=requestAnimationFrame(draw);return;}   /* a frame where the desk has no size: skip it (WebKit, mid-layout) */
    if(mode==='rain'){g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,0,w,h);g.fillStyle='#3cff72';g.font='15px ui-monospace,monospace';
      P.forEach(p=>{g.fillText(String.fromCharCode(0x30a0+((R()*96)|0)),p.i*16,p.y);p.y+=8+p.v*10;if(p.y>h&&R()>.97)p.y=0;});}
    else if(mode==='stars'){g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#fff';
      P.forEach(p=>{p.z-=.006;if(p.z<=.01){p.z=1;p.x=R()*w;p.y=R()*h;}const k=.12/p.z,x=w/2+(p.x-w/2)*k,y=h/2+(p.y-h/2)*k,s=Math.max(.6,(1-p.z)*3);g.fillRect(x,y,s,s);});}
    else if(mode==='bubbles'){g.clearRect(0,0,w,h);const bg=g.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#1b2a6b');bg.addColorStop(1,'#6a2a8a');g.fillStyle=bg;g.fillRect(0,0,w,h);
      P.forEach(p=>{const r=30+p.z*90,x=(p.x+Math.sin(t*.2+p.i)*60+w)%w,y=(p.y-t*(12+p.v*20)%(h+2*r)+h+2*r)%(h+2*r)-r;
        const gr=g.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(.6,'rgba(255,255,255,.08)');gr.addColorStop(1,'rgba(255,255,255,.22)');
        g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();});}
    else if(mode==='flurry'){g.fillStyle='rgba(0,0,0,.08)';g.fillRect(0,0,w,h);g.globalCompositeOperation='lighter';
      P.forEach(p=>{const a=t*(.4+p.v*.6)+p.i,x=w/2+Math.cos(a*1.3+p.z*6)*w*.32*Math.sin(a*.21),y=h/2+Math.sin(a*1.7)*h*.32*Math.cos(a*.17);
        g.fillStyle=`hsla(${(p.i*9+t*30)%360},90%,60%,.35)`;g.beginPath();g.arc(x,y,2+p.z*4,0,7);g.fill();});g.globalCompositeOperation='source-over';}
    else{g.fillStyle='#05040c';g.fillRect(0,0,w,h);for(let k=0;k<3;k++){const gr=g.createRadialGradient(w*(.3+.4*Math.sin(t*.07+k*2)),h*(.4+.3*Math.cos(t*.05+k)),0,w/2,h/2,Math.max(w,h)*.7);
      gr.addColorStop(0,['rgba(62,232,200,.35)','rgba(139,120,255,.32)','rgba(255,90,180,.22)'][k]);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);}}
    g.fillStyle='rgba(255,255,255,.85)';g.font='600 42px system-ui,sans-serif';g.textAlign='center';g.fillText(new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}),w/2,h-48);g.textAlign='start';
    if(!reduce)raf=requestAnimationFrame(draw);};
  /* a saver left running when WebOS is left stops itself: nothing may draw off screen */
  raf=requestAnimationFrame(draw);
  WOS56_SV={c,stop:()=>{cancelAnimationFrame(raf);c.remove();}};
}
function wos56SaverStop(){if(WOS56_SV){WOS56_SV.stop();WOS56_SV=null;}}
/* ── App Store ── */
const WOS56_LINUX=[
  ['htop','htop','htop','Process viewer'],['nvim','neovim','neovim','Vim, modernised'],['nano','nano','nano','Simple editor'],
  ['tmux','tmux','tmux','Terminal multiplexer'],['git','git','git','Version control'],['curl','curl','curl','Transfer URLs'],
  ['jq','jq','jq','JSON processor'],['rg','ripgrep','ripgrep','Fast search'],['python3','python3','python3','Python'],
  ['node','nodejs npm','nodejs npm','Node.js and npm'],['go','go','golang','Go toolchain'],['cargo','rust cargo','rustc cargo','Rust toolchain'],
  ['zig','zig','','Zig compiler'],['gcc','build-base','build-essential','C/C++ compilers and make'],['sqlite3','sqlite','sqlite3','SQLite shell'],
  ['ffmpeg','ffmpeg','ffmpeg','Audio and video converter'],['lynx','lynx','lynx','Text web browser'],['figlet','figlet','figlet','Big ASCII letters'],
  ['fastfetch','fastfetch','fastfetch','System info, nicely'],['cmatrix','cmatrix','cmatrix','The falling-code screensaver'],['bc','bc','bc','Calculator language']];
let WOS56_LX={have:{},busy:{},err:{},checked:0};
function wos56LinuxOn(){return typeof UK!=='undefined'&&!!UK.vm;}
async function wos56LinuxCheck(){
  if(!wos56LinuxOn())return;
  const r=await UK.vm.exec('sh',['-lc','for c in '+WOS56_LINUX.map(x=>x[0]).join(' ')+'; do command -v $c >/dev/null 2>&1 && echo $c; done']).catch(()=>({stdout:''}));
  const got=String(r.stdout||'').split(/\s+/).filter(Boolean);WOS56_LX.have={};got.forEach(b=>WOS56_LX.have[b]=true);WOS56_LX.checked=Date.now();wos56StorePaint();
}
async function wos56LinuxInstall(bin){
  const p=WOS56_LINUX.find(x=>x[0]===bin);if(!p)return;
  if(!wos56LinuxOn()){wosToast('Start Linux first','Open the Linux app, start a session, then install. Linux apps live inside that session.','warn');wosOpen('linux');return;}
  const deb=typeof UK46!=='undefined'&&UK46.distro==='debian',pkg=deb?p[2]:p[1];
  if(!pkg){WOS56_LX.err[bin]='not packaged for '+(deb?'Debian':'Alpine')+' here';wos56StorePaint();return;}
  WOS56_LX.busy[bin]=true;delete WOS56_LX.err[bin];wos56StorePaint();
  const cmd=deb?'DEBIAN_FRONTEND=noninteractive apt-get install -y -qq '+pkg+' 2>&1 | tail -n 3':'apk add -q '+pkg+' 2>&1 | tail -n 3';
  const r=await UK.vm.exec('sh',['-c',cmd],{user:'root'}).catch(e=>({stdout:'',stderr:String(e&&e.message||e)}));
  delete WOS56_LX.busy[bin];
  await wos56LinuxCheck();
  if(!WOS56_LX.have[bin])WOS56_LX.err[bin]=(String(r.stderr||r.stdout||'').trim().split('\n').pop()||'install failed').slice(0,160);
  else wosNotify('Installed '+bin+' in Linux','Open it from the App Store, or type '+bin+' in a Linux terminal.','good');
  wos56StorePaint();
}
function wos56LinuxOpen(bin){
  if(!wos56LinuxOn())return wos56LinuxInstall(bin);
  wosOpen('linux');setTimeout(()=>{try{uk46NewTerm(bin);}catch(e){wosToast('Could not open '+bin,String(e.message||e),'warn');}},450);
}
let WOS56_TAB='featured',WOS56_Q='';
function wos56StoreView(){
  return `<div class="wos-store56"><div class="wos-s56h"><b>App Store</b><input type="search" placeholder="Search apps" value="${esc(WOS56_Q)}" data-w56q aria-label="Search apps">
    <nav>${[['featured','Featured'],['apps','Apps & games'],['linux','Linux'],['addons','GlassBox add-ons']].map(([k,l])=>
      `<button class="${WOS56_TAB===k?'on':''}" data-w56tab="${k}">${l}</button>`).join('')}</nav></div>
    <div class="wos-s56b" id="wos-s56b">${wos56StoreBody()}</div></div>`;
}
function wos56Installed(id){return (WOS.apps||[]).find(a=>a.store56===id);}
function wos56Card(s){
  const inst=wos56Installed(s.id);
  return `<div class="wos-s56c"><span class="wos-s56i" style="--h:${wos56Hue(s.id)}">${esc(s.icon)}</span><div><b>${esc(s.name)}</b><i>${esc(s.cat)}</i><p>${esc(s.desc)}</p></div>
    ${inst?`<button class="wos-btn" data-wopen="${esc(inst.id)}">Open</button>`:`<button class="wos-btn primary" data-w56get="${esc(s.id)}">Get</button>`}</div>`;
}
function wos56StoreBody(){
  const q=WOS56_Q.trim().toLowerCase(),m=x=>!q||(x.name+' '+(x.desc||'')+' '+(x.cat||'')).toLowerCase().includes(q);
  const apps=WOS56_STARTERS.filter(m),lx=WOS56_LINUX.filter(x=>!q||(x[0]+' '+x[3]).toLowerCase().includes(q)),ad=WOS_EXTRAS.filter(m);
  const lxRow=x=>{const b=x[0],have=WOS56_LX.have[b],busy=WOS56_LX.busy[b],err=WOS56_LX.err[b];
      return `<div class="wos-s56c"><span class="wos-s56i mono" style="--h:${wos56Hue(b)}">$_</span><div><b>${esc(b)}</b><i>Linux · ${esc(x[3])}</i>${err?`<p class="bad">${esc(err)}</p>`:''}</div>
        ${busy?'<span class="wos-desc">installing…</span>':have?`<button class="wos-btn" data-w56lxopen="${esc(b)}">Open</button>`:`<button class="wos-btn${wos56LinuxOn()?' primary':''}" data-w56lx="${esc(b)}">${wos56LinuxOn()?'Install':'Needs Linux'}</button>`}</div>`;};
  const note=()=>`<div class="wos-s56note">${wos56LinuxOn()?'Linux is running — packages install into this session'+(typeof UK46!=='undefined'?' ('+esc(UK46.distro)+')':'')+'. They are terminal apps; Open starts one in a Linux terminal.'
      :'These are real Linux programs. They install into the Linux session in this tab, so start Linux first. <button class="wos-btn primary" data-wopen="linux">Start Linux</button>'}</div>`;
  const linux=()=>note()+lx.map(lxRow).join('');
  if(WOS56_TAB==='apps')return apps.map(wos56Card).join('')||'<p class="wos-none">No app matches.</p>';
  if(WOS56_TAB==='linux')return linux();
  if(WOS56_TAB==='addons')return ad.map(e=>`<div class="wos-s56c"><span class="wos-s56i" style="--h:${wos56Hue(e.id)}">${esc(e.icon)}</span><div><b>${esc(e.name)}</b><i>GlassBox · from ${esc(e.from)}</i><p>${esc(e.desc)}</p></div>
      <button class="wos-btn${wosExtraOn(e.id)?'':' primary'}" data-w56addon="${esc(e.id)}">${wosExtraOn(e.id)?'Remove':'Add'}</button></div>`).join('');
  return `<div class="wos-s56hero"><div><b>Make this desktop yours</b><p>Starter apps install in one click and run sandboxed. Linux programs install into your Linux session. Add-ons put GlassBox systems on the desktop.</p></div>
      <button class="wos-btn primary" data-w56tab="apps">Browse apps</button></div>
    <h4>Starter apps</h4>${apps.slice(0,4).map(wos56Card).join('')}
    <h4>Linux</h4>${note()}${WOS56_LINUX.slice(0,3).map(lxRow).join('')}
    <h4>Build your own</h4><div class="wos-s56c"><span class="wos-s56i" style="--h:210">✦</span><div><b>Describe an app</b><i>App Studio</i><p>Say what you want and a model builds it as an app on this desktop.</p></div><button class="wos-btn primary" data-wnew="ai">Describe one</button></div>`;
}
function wos56StorePaint(){const b=$('#wos-s56b');if(b)b.innerHTML=wos56StoreBody();}
/* ── Activity Monitor ── */
let WOS56_MON=null;
function wos56MonitorView(){
  return `<div class="wos-pad wos-mon"><div class="wos-mong">
    <div><h3>Frame rate</h3><b id="wos-mfps">—</b><i>this page, while the monitor is open</i></div>
    <div><h3>Memory</h3><b id="wos-mmem">—</b><i id="wos-mmemi">JavaScript heap where the browser reports it</i></div>
    <div><h3>Long tasks</h3><b id="wos-mlong">0</b><i>over 50 ms, since this window opened</i></div>
    <div><h3>Storage</h3><b id="wos-mst">—</b><i>this browser, for GlassBox</i></div></div>
    <h3 style="margin-top:12px">Windows</h3><div id="wos-mwins"></div></div>`;
}
function wos56MonitorTick(){
  const host=$('#wos-mfps');if(!host){if(WOS56_MON){cancelAnimationFrame(WOS56_MON.raf);try{WOS56_MON.po&&WOS56_MON.po.disconnect();}catch(_){}WOS56_MON=null;}return;}
  if(!WOS56_MON){const M=WOS56_MON={n:0,t:performance.now(),long:0,raf:0,po:null};
    try{M.po=new PerformanceObserver(l=>{M.long+=l.getEntries().length;});M.po.observe({type:'longtask',buffered:false});}catch(_){}
    const loop=now=>{const el=document.getElementById('wos-mfps');
      /* stops when the window closes or WebOS is left (a hidden page must not keep asking for frames); the next render restarts it */
      if(!el||el.offsetParent===null||document.hidden){cancelAnimationFrame(M.raf);try{M.po&&M.po.disconnect();}catch(_){}WOS56_MON=null;return;}M.n++;
      if(now-M.t>=1000){const f=Math.round(M.n*1000/(now-M.t));M.n=0;M.t=now;
        const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v;};set('wos-mfps',f+' fps');set('wos-mlong',String(M.long));
        if(performance.memory)set('wos-mmem',(performance.memory.usedJSHeapSize/1048576).toFixed(0)+' MB');else set('wos-mmemi','not reported by this browser');
        const wl=document.getElementById('wos-mwins');if(wl)wl.innerHTML=(WOS.wins||[]).filter(w=>!w.closed).map(w=>{const a=wosApp(w.app);
          return `<div class="wos-frow"><span class="wos-sic">${esc(a?a.icon:'▫')}</span><span><b>${esc(a?a.name:'?')}</b><i>${w.min?'minimised':w.popped?'in its own window':'on screen'}</i></span><span style="flex:1"></span><button class="wos-btn danger" data-wclose="${esc(w.id)}">Quit</button></div>`;}).join('')||'<p class="wos-none">Nothing open.</p>';}
      M.raf=requestAnimationFrame(loop);};M.raf=requestAnimationFrame(loop);
    try{navigator.storage.estimate().then(e=>{const s=document.getElementById('wos-mst');if(s)s.textContent=(e.usage/1048576).toFixed(1)+' MB';});}catch(_){}}
}
/* ── Customise: the Liquid Glass and desktop options ── */
function wos56SettingsHtml(){
  const g=wos56Glass();
  return `<h3 style="margin-top:14px">Liquid Glass</h3>
    <div class="wos-frow wrap">${[['clear','Clear'],['tinted','Tinted'],['frosted','Frosted']].map(([k,l])=>`<button class="wos-btn${g.style===k?' primary':''}" data-w56gstyle="${k}">${l}</button>`).join('')}
      <label class="wos-lbl">Strength<input type="range" min="8" max="48" value="${g.blur}" data-w56gblur></label></div>
    <div class="wos-frow wrap">
      <label class="wos-chk"><input type="checkbox" data-w56gopt="magnify" ${g.magnify?'checked':''}> magnify the dock</label>
      <label class="wos-chk"><input type="checkbox" data-w56gopt="tiles" ${g.tiles?'checked':''}> icons as glass tiles</label>
      <label class="wos-chk"><input type="checkbox" data-w56gopt="all" ${g.all?'checked':''}> glass dock and bars on every theme</label>
      <label class="wos-chk"><input type="checkbox" data-w56widgets ${WOS.widgets===true||(WOS.widgets!==false&&!!wosPreset().glass)?'checked':''}> widgets</label></div>
    <h3 style="margin-top:14px">Screensaver</h3>
    <div class="wos-frow wrap">${WOS56_SAVERS.map(([k,l])=>`<button class="wos-btn${(WOS.saver||'off')===k?' primary':''}" data-w56saver="${k}">${l}</button>`).join('')}
      <label class="wos-lbl">after<input type="number" min="1" max="60" value="${+WOS.saverMin||5}" data-w56savermin style="width:58px"> min</label>
      <button class="wos-btn" data-w56savernow>Preview</button></div>`;
}
/* Delegated handlers for everything above; returns true when it handled the click. */
function wos56Click(ev,root){
  const g=sel=>{const el=ev.target.closest('['+sel+']');return (el&&el!==root)?el:null;};let el;
  if((el=g('data-w56back'))){const w=(WOS.wins||[]).find(x=>x.id===el.dataset.w56back);if(w){w.popped=false;saveWos();wosRender();}return true;}
  if((el=g('data-w56focus'))){const w=(WOS.wins||[]).find(x=>x.id===el.dataset.w56focus);if(w){w.min=false;w.z=++WOS.z;saveWos();wosRender();wosFocusEl(w.id);}return true;}
  if((el=g('data-w56tab'))){WOS56_TAB=el.dataset.w56tab;if(!$('#wos-s56b'))wosOpen('appstore');
    $$('#wos-root [data-w56tab]').forEach(b=>b.classList.toggle('on',b.dataset.w56tab===WOS56_TAB&&!!b.closest('nav')));wos56StorePaint();
    if(WOS56_TAB==='linux'||WOS56_TAB==='featured')wos56LinuxCheck();return true;}
  if((el=g('data-w56get'))){const s=WOS56_STARTERS.find(x=>x.id===el.dataset.w56get);if(!s)return true;
    const a=wosInstall({name:s.name,icon:s.icon,html:s.html,src:'App Store'});a.store56=s.id;saveWos();wos56StorePaint();return true;}
  if((el=g('data-w56lx'))){wos56LinuxInstall(el.dataset.w56lx);return true;}
  if((el=g('data-w56lxopen'))){wos56LinuxOpen(el.dataset.w56lxopen);return true;}
  if((el=g('data-w56addon'))){const id=el.dataset.w56addon;wosExtraToggle(id,!wosExtraOn(id));wos56StorePaint();return true;}
  if((el=g('data-w56gstyle'))){WOS.glass=Object.assign(wos56Glass(),{style:el.dataset.w56gstyle});saveWos();wosRender();return true;}
  if((el=g('data-w56saver'))){WOS.saver=el.dataset.w56saver;if(!WOS.saverMin)WOS.saverMin=5;saveWos();wosRender();return true;}
  if(g('data-w56savernow')){setTimeout(()=>{WOS56_IDLE=Date.now();wos56SaverStart(WOS.saver&&WOS.saver!=='off'?WOS.saver:'auto');},120);return true;}
  return false;
}
function wos56Change(t){
  if(t.matches('[data-w56gblur]')){WOS.glass=Object.assign(wos56Glass(),{blur:+t.value});saveWos();wosApplyTheme();return true;}
  if(t.matches('[data-w56gopt]')){WOS.glass=Object.assign(wos56Glass(),{[t.dataset.w56gopt]:t.checked});saveWos();wosRender();return true;}
  if(t.matches('[data-w56widgets]')){WOS.widgets=t.checked?true:false;saveWos();wosRender();return true;}
  if(t.matches('[data-w56savermin]')){WOS.saverMin=Math.max(1,Math.min(60,+t.value||5));saveWos();return true;}
  return false;
}
function wos56Init(root){
  if(wos56Init._d)return;wos56Init._d=true;
  ['pointerdown','pointermove','keydown','wheel'].forEach(t=>root.addEventListener(t,wos56Idle,{passive:true}));
  wos56Idle();setInterval(wos56SaverTick,15000);
  root.addEventListener('input',e=>{const t=e.target;if(t.matches&&t.matches('[data-w56q]')){WOS56_Q=t.value;wos56StorePaint();}});
  root.addEventListener('contextmenu',e=>{const b=e.target.closest('.wos-dockb[data-wicon],.wos-icon[data-wicon]');if(!b||!root.contains(b))return;e.preventDefault();
    const id=b.dataset.wicon,pins=(WOS.dock||WOS56_PINS).slice(),i=pins.indexOf(id),a=wosApp(id);
    if(i>=0)pins.splice(i,1);else pins.push(id);WOS.dock=pins;saveWos();wosRender();
    wosToast(i>=0?'Removed from the Dock':'Kept in the Dock',a?a.name:'','good');});
  if(!store.get('wos56news',false)){store.set('wos56news',true);
    setTimeout(()=>{try{wosNotify('New: Liquid Glass, an App Store and a real dock','Customise → pick a Liquid Glass theme. Windows now keep running when you open others, and games can capture the mouse.','good');}catch(_){}},1500);}
}
