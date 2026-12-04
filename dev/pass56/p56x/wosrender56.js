function wosRender(){
  const root=$('#wos-root');if(!root)return;
  wosKeys();                                   // idempotent; binds once, on first real render
  wosApplyTheme();
  const apps=wosAllApps();
  /* phones: a slightly narrower icon, so four columns fit and the rows clear the floating dock */
  const sz=innerWidth<500?Math.min(WOS.iconSize||84,76):(WOS.iconSize||84);
  {const desk=root.querySelector('.wos-desk');
    /* a floating glass dock sits over the desktop: keep icons out from under it */
    const h=(desk&&desk.clientHeight?desk.clientHeight:(root.clientHeight||0)-170)-(root.hasAttribute('data-wglassy')?90:0);
    const gw=innerWidth<500?Math.max(sz+4,80):104,dw=desk&&desk.clientWidth?desk.clientWidth:(root.clientWidth||innerWidth);
    /* pass 56: glass tiles are taller than glyphs, so the rows are further apart (a two-line name ran into the next icon) */
    const pitch=root.classList.contains('g-tiles')?114:92;
    const cols=Math.max(1,Math.floor((dw-18)/gw)),rows=h>0?Math.max(3,Math.min(7,Math.floor((h-sz-16)/pitch)+1)):7;
    WOS_GRID39={rows:Math.max(rows,Math.ceil(apps.length/cols)),w:gw,h:pitch};}
  const icons=apps.map((a,i)=>{
    const p=wosIconPos(a.id,i);
    const folder=a.kind==='project';
    return `<button class="wos-icon${folder?' folder':''}" data-wicon="${esc(a.id)}"
      title="${esc(a.desc||a.name)}" style="left:${p.x}px;top:${p.y}px;width:${sz}px">
      <span class="wos-glyph" style="--h:${wos56Hue(a.id)}">${esc(folder?'📁':a.icon)}</span>
      <span class="wos-name">${esc(a.name)}</span>
      ${folder?`<span class="wos-fcount">${a.fileCount||0}</span>`:''}</button>`;
  }).join('');
  const open=(WOS.wins||[]).filter(w=>!w.closed);
  /* pass 56: the dock is pinned apps, then running ones, then minimised windows */
  const taskbar=wosPreset().dock==='taskbar';
  const byId=new Map(apps.map(a=>[a.id,a]));
  const ids=wos56DockList(WOS.dock||WOS56_PINS,apps.map(a=>a.id),open.map(w=>w.app));
  const dockBtn=a=>{const on=open.some(w=>w.app===a.id);
    return `<button class="wos-dockb${on?' on':''}" data-wicon="${esc(a.id)}" data-label="${esc(a.name)}" aria-label="${esc(a.name)}" title="${taskbar?'':esc(a.name)}" style="--h:${wos56Hue(a.id)}">`+
      `<span class="wos-dglyph">${esc(a.kind==='project'?'📁':a.icon)}</span>${taskbar?'<span class="wos-dlabel">'+esc(a.name)+'</span>':''}<i class="wos-run" aria-hidden="true"></i></button>`;};
  const dockItems=ids.map(id=>byId.get(id)).filter(Boolean).map(dockBtn).join('');
  const mins=open.filter(w=>w.min).map(w=>{const a=wosApp(w.app);
    return `<button class="wos-dockb min" data-wrestore="${esc(w.id)}" data-label="${esc(a?a.name+' (minimised)':'')}" aria-label="${esc(a?'Restore '+a.name:'Restore')}" style="--h:${wos56Hue(w.app)}"><span class="wos-dglyph">${esc(a?a.icon:'▫')}</span></button>`;}).join('');
  const unread=(WOS.notifs||[]).filter(n=>!n.read).length;
  const menubar=`
      <button class="wos-mb strong" data-wstart>🪟 <b>Start</b></button>
      <button class="wos-mb" data-wicon="studio">Build</button>
      <button class="wos-mb" data-wicon="appstore">App Store</button>
      <button class="wos-mb" data-wicon="settings">Customise</button>
      <button class="wos-mb" data-wpal title="Command palette (⌘K)">⌘K</button>
      <span style="flex:1"></span>
      <span class="wos-quota" id="wos-quota" title="How much browser storage your work is using"></span>
      <button class="wos-mb" data-wtile title="Tile all windows">▦</button>
      <button class="wos-mb" data-wbell title="Notifications">🔔${unread?'<span class="wos-badge">'+unread+'</span>':''}</button>
      <button class="wos-mb" data-wfs title="Fullscreen">⛶</button>
      <button class="wos-mb" data-wpopos title="Open the desktop in its own window">↗</button>
      <span class="wos-clock">${esc(new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}))}</span>`;
  /* The shell is built once; after that only the parts that change are written, and windows are reconciled by id so a
     running app is never torn down because another window opened (wos56Wins). */
  if(!root.querySelector(':scope>.wos-desk')){
    root.innerHTML=`<div class="wos-menubar"></div>
    <div class="wos-desk" id="wos-desk">
      <div class="wos-sky"></div><div class="wos-blobs" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="wos-icons"></div>
      <div class="wos-widgets" id="wos-widgets" hidden></div>
      <div class="wos-wins"></div>
      <div id="wos-pet" class="wos-pet">
        <div class="wos-petbubble" id="wos-petbubble" hidden></div>
        <div class="wos-petbody"><span id="wos-petface">◕ ◡ ◕</span></div>
        <div class="wos-petname" id="wos-petname">Spore</div>
      </div>
      <div class="wos-notifpanel" id="wos-notifs" hidden></div>
      <div class="wos-start" id="wos-startmenu" hidden></div>
      <div class="wos-pal" id="wos-palette" hidden></div>
      <div class="wos-toasts" id="wos-toasts"></div>
    </div>
    <div class="wos-dock"></div>`;
  }
  const q=s=>root.querySelector(s);
  const mb=q(':scope>.wos-menubar');if(mb._h!==menubar){mb.innerHTML=menubar;mb._h=menubar;}
  const desk=q(':scope>.wos-desk');desk.style.backgroundImage=WOS.wallpaper?'url("'+String(WOS.wallpaper).replace(/["\\\n\r]/g,'')+'")':'';
  const ic=q('.wos-icons');if(ic._h!==icons){ic.innerHTML=icons;ic._h=icons;}
  const pet=q('#wos-pet');if(pet)pet.hidden=!WOS.petOn;
  const dock=`${taskbar?'<button class="wos-start-btn" data-wstart>Start</button>':''}<div class="wos-dockin">${dockItems}${mins?'<span class="wos-dsep" aria-hidden="true"></span>'+mins:''}</div>`;
  const dk=q(':scope>.wos-dock');if(dk._h!==dock){dk.innerHTML=dock;dk._h=dock;}
  wos56Wins(q('.wos-wins'),open);
  wosRenderNotifs();wosRenderPet();wosFillFrames();wosQuotaMeter();wos56Widgets();wos56MonitorTick();
  if(q('#wos-s56b')&&!WOS56_LX.checked)wos56LinuxCheck();
  /* Views that need work AFTER their HTML exists. The studio's textarea and preview are built
     empty by the template and filled here; the clock has to start ticking. Without this the
     App Studio opened blank and the clock showed nothing. */
  if(root.querySelector('[data-wscode]')){wosStudioSync();wosStudioPreview();}
  if(root.querySelector('[data-wclockbig]'))wosClockTick();
  wosFillFolders();
}
