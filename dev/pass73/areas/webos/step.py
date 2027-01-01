# Pass 71 — WebOS, Games and Plugins
before(MODULE, part('webos71.js'))
before('</head>\n<body>\n<div id="app">\n  <!-- 2,656 focusable', part('webos71.css'))   # STYLE_END is in the page five times

# a white glyph on a yellow or green tile could not be seen
sub("--h:${wos56Hue(", "${wos71Tile(", 6)
sub('<span class="wos-s56i" style="--h:210">', '<span class="wos-s56i" style="${wos71Tile(\'describe\')}">')

# leaving WebOS emptied every window for good
sub("if(r)r.querySelectorAll('iframe').forEach(f=>f.remove());}", "if(r)r.querySelectorAll('iframe').forEach(f=>{if(!wos71Park(f))f.remove();});}   /* pass 71: and the window is filled again on return */")

# the text was given where the name goes: an exported app was a file that held only its own name
sub("      downloadText(wosCompose(WOS_STUDIO.files),nm+'.html','text/html');return;}", "      downloadText(nm+'.html',wosCompose(WOS_STUDIO.files));return;}")
sub("    }else downloadText(wosCompose(files||{}),safe+'.html','text/html');", "    }else downloadText(safe+'.html',wosCompose(files||{}));")
sub("  downloadText(await wosBody(id),safe+'.html','text/html');", "  if(a.kind==='link')return void wosToast('This app is a link',a.url+' has no file to export.','info');\n  const body71=await wosBody(id);if(!body71)return void wosToast('Nothing to export','“'+a.name+'” has no content stored in this browser.','warn');\n  downloadText(safe+'.html',body71);")

# saving, and a second window of GlassBox
sub("const saveWos=()=>store.set('webos',WOS);", "const saveWos=()=>{const ok=store.set('webos',WOS);wos71Mark();return ok;};")
sub("async function wosFiles(id){return await IDB.get('wosFiles:'+id,null);}\nasync function wosSetFiles(id,files){return await IDB.set('wosFiles:'+id,files||{});}",
    "async function wosFiles(id){return WOS71.files[id]||await IDB.get('wosFiles:'+id,null);}\nasync function wosSetFiles(id,files){WOS71.files[id]=files||{};const ok=await IDB.set('wosFiles:'+id,files||{});if(ok!==false)delete WOS71.files[id];return ok;}")
sub("  if(o.files)wosSetFiles(app.id,o.files);\n  else if(o.html)wosSetBody(app.id,o.html);\n",
    "  if(o.files)wosSetFiles(app.id,o.files).then(ok=>{if(ok===false)wos71NotKept(app);});\n  else if(o.html)wosSetBody(app.id,o.html);\n")
sub("IDB.set('wosFiles:'+id,null);delete WOS_BODIES[id];", "IDB.set('wosFiles:'+id,null);IDB.set('wosData71:'+id,null);delete WOS_BODIES[id];delete WOS71.data[id];delete WOS71.files[id];")
sub("    if(!WOS_CH&&'BroadcastChannel' in window)WOS_CH=new BroadcastChannel('glassbox-webos');\n", "    if(!WOS_CH)wosChannelInit();   /* pass 71: opened here it never listened */\n")
sub("      if(m.t==='state'){WOS=Object.assign({},WOS_DEFAULTS,store.get('webos',{}));if($('#wos-root'))wosRender();}\n", "      if(m.t==='state')wos71Reload();\n      if(m.t==='ls71')wos71Heard(String(m.id),m.m);\n")
sub("    if(e.key==='gb.webos'&&currentView()==='webos'){\n      WOS=Object.assign({},WOS_DEFAULTS,store.get('webos',{}));wosRender();}\n", "    if(e.key==='gb.webos'&&WOS71.raw!==e.newValue&&e.newValue)wos71Reload();\n")

# windows
sub("  const open=(WOS.wins||[]).filter(w=>!w.closed);\n  /* pass 56: the dock", "  const open=WOS.wins=(WOS.wins||[]).filter(w=>!w.closed);   /* pass 71: closed ones were kept for ever */\n  /* pass 56: the dock")
sub("`left:${w.x}px;top:${w.y}px;width:${w.w}px;height:${w.h}px`)+`;z-index", "wos71Css(w))+`;z-index")
sub("w.h=Math.round(r.height);", "w.h=Math.round(r.height-wos71Dock());", 2)   # a floating dock covered the last rows of a snapped, tiled or full window
sub("w.h=Math.floor(r.height/rows);", "w.h=Math.floor((r.height-wos71Dock())/rows);")
sub("  w.max=!w.max;w.min=false;", "  w.max=!w.max;wos71Unmax(w);w.min=false;")
sub("      WOS_DRAG={mode:'resize',id:w.id", "      wos71Seat(w);WOS_DRAG={mode:'resize',id:w.id")
sub("      WOS_DRAG={mode:'win',id:w.id", "      wos71Seat(w);WOS_DRAG={mode:'win',id:w.id")
sub("      w.x=Math.max(0,WOS_DRAG.ox+dx);w.y=Math.max(0,WOS_DRAG.oy+dy);\n", "      Object.assign(w,wos71Fit({x:WOS_DRAG.ox+dx,y:WOS_DRAG.oy+dy,w:w.w,h:w.h},r.width,r.height,wos71Dock()));\n")
sub("    el.style.left=w.x+'px';el.style.top=w.y+'px';el.style.width=w.w+'px'", "    if(w.x<0){w.w+=w.x;w.x=0;}if(w.y<0){w.h+=w.y;w.y=0;}w.w=Math.min(w.w,r.width-w.x);w.h=Math.min(w.h,r.height-w.y);\n    el.style.left=w.x+'px';el.style.top=w.y+'px';el.style.width=w.w+'px'")
sub("let WOS_GRID39={rows:7,w:104};\nfunction wosIconPos(id,i){\n  if(WOS.iconPos[id])", "let WOS_GRID39={rows:7,w:104};\nfunction wosIconPos(id,i){\n  if(wos71OnDesk(WOS.iconPos[id],WOS_GRID39.dw,WOS_GRID39.sz))")
sub("Math.ceil(apps.length/cols)),w:gw,h:pitch};}", "Math.ceil(apps.length/cols)),w:gw,h:pitch,dw,sz};}")
sub("  wos56Init(root);wos62Init(root);\n", "  wos56Init(root);wos62Init(root);wos71Init(root);wos71StudioLoad();\n")
sub("    if(wos56Click(ev,root))return;\n", "    if(wos56Click(ev,root)||wos71Click(ev,root))return;\n")
sub("      if(a&&a.kind==='extra'&&a.tab&&!a.native){wosOpen(a.id);return;}", "      if(a&&a.kind==='extra'&&a.tab&&!a.native){wosStartMenu(false);wosOpen(a.id);return;}")
sub("    const id=win?win.dataset.w:(((WOS.wins||[]).slice().sort((a,b)=>(b.z||0)-(a.z||0))[0]||{}).id);", "    if(e.target&&e.target.closest&&e.target.closest('.overlay'))return;   /* pass 71: Escape in a dialog closes the dialog only */\n    const live=wosLive(),id=win?win.dataset.w:(live[live.length-1]||{}).id;")
sub("    if(ev.key==='Escape'){wosPalette(false);wosStartMenu(false);}\n", "    if(ev.key==='Escape'&&wos71Esc()){ev.preventDefault();ev.stopPropagation();}\n")
sub("  if(s){s.focus();s.oninput=()=>{", "  if(s){if(!matchMedia('(pointer:coarse)').matches)s.focus();s.oninput=()=>{")
sub('<input class="wos-in" data-wsearch placeholder="Search apps…" autofocus>', '<input class="wos-in" data-wsearch type="search" placeholder="Search apps" aria-label="Search apps">')
before("  wosFillFolders();\n}\n/* srcdoc is written after render", "  wos71Fill();\n")

sub("  return /<head[^>]*>/i.test(s)?s.replace(/<head[^>]*>/i,m=>m+PLAY56_TAG):PLAY56_TAG+s;", "  return /<head(?:\\s[^>]*)?>/i.test(s)?s.replace(/<head(?:\\s[^>]*)?>/i,m=>m+PLAY56_TAG):PLAY56_TAG+s;")
# frames: storage of their own, games with touch
sub("    f.srcdoc=play56Doc(wosGameSrc(f.dataset.wgame));\n", "    wos71Game(f);\n")
sub("    if(a&&a.url){f.src=a.url;continue;}", "    if(a&&a.url){f.src=wos71Url(a.url)||'about:blank';continue;}")
sub("    f.srcdoc=play56Doc(html)||'<!doctype html>", "    f.srcdoc=wos71Doc(html,await wos71Fresh(id))||'<!doctype html>")
sub("  if(app.kind==='project')return wosFolderView(app);\n  if(app.kind==='single'||app.kind==='link')\n", "  if(app.kind==='project')return w&&w.run71?wos71RunView(app,w):wosFolderView(app);\n  if(app.kind==='link')return wos71LinkView(app);\n  if(app.kind==='single')\n")
i = s.index("      const a=wosApp(el.dataset.wrun);if(!a)return;"); j = s.index("    if((el=g('data-wtostudio'))){", i)
s = s[:i] + "      const a=wosApp(el.dataset.wrun);if(!a)return;\n      const w=wosOpen(a.id);w.run71=true;saveWos();wosRender();   /* pass 71: a state of the window, so it survives a redraw and a reload */\n      return;}\n" + s[j:]
sub("        if(openSandboxed(html,(a&&a.name)||'App','WebOS app','gb-wosapp')){", "        html=wos71Doc(html,await wos71Data(w.app));WOS71.popId=w.app;WOS71.pops.add(w.app);let out71=null;try{out71=openSandboxed(html,(a&&a.name)||'App','WebOS app','gb-wosapp');}finally{WOS71.popId='';}\n        if(out71){")
sub("if(w){w.popped=false;saveWos();wosRender();}return true;}", "if(w){w.popped=false;delete WOS71.data[w.app];saveWos();wosRender();}return true;}")
sub("      'document.title='+lxJson(name)+';')+\n    '</body></html>';", "      'document.title='+lxJson(name)+';'+(WOS71.popId?'try{var BC=new BroadcastChannel(\"glassbox-webos\");addEventListener(\"message\",function(e){if(e.source===fr.contentWindow&&e.data&&e.data.__wos71ls===1)BC.postMessage({t:\"ls71\",id:'+lxJson(WOS71.popId)+',m:e.data});});}catch(e){}':''))+\n    '</body></html>';")

# a link typed without https:// opened GlassBox inside itself
sub("    if(!u)return;\n    wosInstall({name:u.replace(", "    if(!u)return;\n    if(!wos71Url(u))return toast('That is not a web address. It should look like example.com',3600);\n    wosInstall({name:u.replace(")
sub("||'Web app',url:u,src:'link',icon:'🔗'});", "||'Web app',url:wos71Url(u),src:'link',icon:'🔗'});")

# notes
sub('placeholder="Type anything. It saves as you go.">${esc(WOS.notes||\'\')}</textarea>', 'aria-label="Notes" placeholder="Type anything. It saves as you go."></textarea>')
sub("    if(t.matches('[data-wnotes]')){WOS.notes=t.value;\n", "    if(t.matches('[data-wnotes]')){WOS.notes=t.value;WOS71.dirty=true;\n")
sub("setTimeout(()=>{saveWos();if(s)s.textContent='Saved';},350);}", "setTimeout(()=>wos71Flush(s),350);}")

# app studio
sub("  if(code)code.value=WOS_STUDIO.files[WOS_STUDIO.cur]||'';\n", "  if(code&&code.value!==(WOS_STUDIO.files[WOS_STUDIO.cur]||''))code.value=WOS_STUDIO.files[WOS_STUDIO.cur]||'';\n  [['name','My widget'],['icon','✨'],['kind','single']].forEach(([k,d])=>{const e=root.querySelector('[data-ws'+k+']');if(e&&document.activeElement!==e&&e.value!==(WOS_STUDIO[k]||d))e.value=WOS_STUDIO[k]||d;});\n")
sub("    '<button data-wsaddfile title=\"Add a file\">＋</button>';\n", "    '<button data-wsaddfile title=\"Add a file\" aria-label=\"Add a file\">＋</button>'+wos71StudioTabs();\n")
sub("WOS_STUDIO.cur=el.dataset.wsf;wosStudioSync();return;}", "WOS_STUDIO.cur=el.dataset.wsf;wosStudioSync();wos71StudioSave();return;}")
sub("const n=prompt('File name','style.css');\n      if(n){WOS_STUDIO.files[n]='';WOS_STUDIO.cur=n;wosStudioSync();}return;}",
    "const n=wos71Name(prompt('File name','style.css'));\n      if(n){if(WOS_STUDIO.files[n]==null)WOS_STUDIO.files[n]='';else toast(n+' is already here. It is open now.',2600);WOS_STUDIO.cur=n;wosStudioSync();wos71StudioSave();}return;}")
sub("        .then(acc=>{WOS_STUDIO.files['index.html']=String(acc.content||'').replace(/```(?:html)?/g,'').trim();\n          WOS_STUDIO.cur='index.html';wosStudioSync();wosStudioPreview();\n",
    "        .then(acc=>{const html71=String(acc.content||'').replace(/```(?:html)?/g,'').trim();if(!html71)throw new Error('The model sent nothing back. Try again, or pick another model in Settings.');\n          WOS_STUDIO.prev={files:Object.assign({},WOS_STUDIO.files),cur:WOS_STUDIO.cur};WOS_STUDIO.files['index.html']=html71;\n          WOS_STUDIO.cur='index.html';wosStudioSync();wosStudioPreview();wos71StudioSave();\n")

# calculator, timer, music
sub("let WOS_CALC={cur:'0',prev:null,op:null};", "let WOS_CALC={e:''};")
i = s.index("function wosCalcKey(k){"); j = s.index("function wosClockTick(){", i)
s = s[:i] + """function wosCalcKey(k){WOS_CALC=wos71Key(WOS_CALC,k);wos71CalcDraw();}   /* pass 71: 2 + 3 + 4 was 7, and the brackets did nothing */
function wosTimer(){
  if(WOS.timer71){WOS.timer71=null;WOS71.rang=false;saveWos();return wos71TimerRun();}
  const inp=$('#wos-root [data-wtimer]'),m=inp?parseFloat(inp.value):0;
  if(!(m>0))return void wosToast('How many minutes?','Type a number above zero.','warn');
  WOS71.rang=false;WOS.timer71={end:Date.now()+Math.min(m,1440)*60000};saveWos();wos71TimerRun();
}
""" + s[j:]
sub('<input class="wos-in" data-wtimer type="number" value="5" style="max-width:80px">', '<input class="wos-in" data-wtimer type="number" inputmode="decimal" min="0" value="5" aria-label="Minutes" style="max-width:80px">')
i = s.index("function wosMusicPick(){"); j = s.index("async function wosTermRun(inp){", i)
s = s[:i] + """function wosMusicPick(){
  const i=document.createElement('input');i.type='file';i.accept='audio/*,.mp3,.m4a,.aac,.wav,.ogg,.flac';i.multiple=true;
  i.onchange=()=>wos71Songs(i.files);
  i.click();
}
""" + s[j:]

# terminal: a phone writes Help, not help
sub('<input class="wos-in" data-wtin spellcheck="false">', '<input class="wos-in" data-wtin aria-label="Command" autocapitalize="off" autocorrect="off" autocomplete="off" enterkeyhint="go" spellcheck="false">')

# wallpaper
sub("    if(g('data-wwall')){const i=document.createElement('input');i.type='file';i.accept='image/*';\n      i.onchange=()=>{const f=i.files[0];if(!f)return;const r=new FileReader();\n        r.onload=()=>{WOS.wallpaper=String(r.result);saveWos();wosRender();};r.readAsDataURL(f);};\n      i.click();return;}", "    if(g('data-wwall')){wos62Wall();return;}")
sub("  i.onchange=()=>{const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{WOS.wallpaper=String(r.result);saveWos();wosRender();};r.readAsDataURL(f);};i.click();", "  i.onchange=()=>wos71Wall(i.files[0]);i.click();")

# files, gallery, video
sub("<b class=\"mono\">${esc(n)}</b><span style=\"flex:1\"></span>\n      <button class=\"wos-btn\" data-wjump=\"studio\">Edit</button>", "<b class=\"mono\">${esc(n)}</b><span style=\"flex:1\"></span>\n      <button class=\"wos-btn\" data-wedit71=\"${esc(n)}\">Edit</button>")
sub("        `<div class=\"wos-card\"><b>${esc(a.name||a.kind||'asset')}</b><i>${esc(a.ts||'')}</i></div>`).join('')+'</div>'", "        `<button class=\"wos-card wos-shot71\" data-wshot71=\"${esc(a.id)}\"><span class=\"wos-thumb71\" data-wthumb71=\"${esc(a.id)}\"></span><b>${esc(a.name||a.kind||'asset')}</b><i>${esc(a.ts?new Date(a.ts).toLocaleDateString():'')}</i></button>`).join('')+'</div>'")
sub("    if(app.native)return wosNativeExtra(app);", "    if(app.native)return wosNativeExtra(app,w);")
sub("function wosNativeExtra(app){", "function wosNativeExtra(app,w){")
sub('<iframe class="wos-frame" data-wytframe allow=', '<iframe class="wos-frame" title="Video" data-wytframe ${w&&/^[\\w-]{11}$/.test(w.arg||\'\')?\'src="https://www.youtube-nocookie.com/embed/\'+w.arg+\'"\':\'\'} allow=')
sub("      if(id&&f)f.src='https://www.youtube-nocookie.com/embed/'+id;else toast(", "      const w71=(WOS.wins||[]).find(x=>x.app==='youtube'&&!x.closed);\n      if(id&&f&&w71){w71.arg=id;saveWos();wosRender();}else toast(")

# moving work to another device
sub("    else{const b=await IDB.get('wosApp:'+a.id,'');if(b)out.idb['wosApp:'+a.id]=b;}\n  }\n", "    else{const b=await IDB.get('wosApp:'+a.id,'');if(b)out.idb['wosApp:'+a.id]=b;}\n  }\n  await wos71Pack(out,apps);\n")
before("  return out;\n}\nasync function xdImport(", "  if(want.has('webos'))await wos71Pack(out,(out.data.webos&&out.data.webos.apps)||[]);   /* pass 71: a project's files were left behind */\n")
if 'const BODY71=/^(wosApp:|wosFiles:|' in s:   # core's restore only takes keys it knows
    sub('const BODY71=/^(wosApp:|wosFiles:|', 'const BODY71=/^(wosApp:|wosFiles:|wosData71:|')
    sub('|ed3-scene69(-at)?)$/;', '|wosStudio71|ed3-scene69(-at)?)$/;')

sub('<span class="wos-desc">click the game to give it the keyboard</span>', '<span class="wos-desc">Tap or click the game to start</span>')
sub("toast('Made “'+p.name+'” — audit '+p.audit.score+'. Switch it on to use it.',3600);plug53Render();", "toast('Made “'+p.name+'”. Its audit score is '+p.audit.score+'. Switch it on to use it.',3600);$('#plug53-src').value='';plug53Render();")

# Games: coming back to the tab wiped the log and killed the probe, which then reported a frozen game
sub("  const v=$('#view-games');if(!v)return;const w=v.querySelector('.wrap');w._g53=1;\n", "  const v=$('#view-games');if(!v)return;const w=v.querySelector('.wrap');if(GAME53_RUN&&w._g53&&$('#g53-log'))return game53Paint();   /* pass 71: a build is running: its log and its probe stay */\n  w._g53=1;\n")
sub("b.onclick=()=>{GAME53.tier=+b.dataset.g53tier;", "b.onclick=()=>{if(GAME53_RUN)return toast('A game is being built. Stop it to change the tier.',2600);GAME53.tier=+b.dataset.g53tier;")
sub("    await IDB.set('game53-backup',{files:WS.files,entry:WS.entry,ts:Date.now()});}", "    if(!await game71Backup())return toast('Not started: this browser’s storage is full, so your Studio project could not be copied first.',6000);}")
sub("passed,total:LH.manifest.length});saveGame53();", "passed,total:LH.manifest.length});GAME53.wrote71=game71Sig(WS.files&&WS.files['index.html']);saveGame53();")

# Forge
sub("  el.innerHTML=SELF.versions.map((v,i)=>", "  el.innerHTML=warn+SELF.versions.map((v,i)=>")   # the warning was written and then written over
sub("      renderFindings(RES_LAST,$('#res-out'));\n      $('#res-tobrain')", "      renderFindings(RES_LAST,$('#res-out'));forge71Keep(RES_LAST);\n      $('#res-tobrain')")
before("  $('#res-run').onclick=async()=>{", "  forge71Back();\n")

# Plugins
sub("  w.innerHTML=`<div class=\"card\"><h2 style=\"margin-top:0\">🧩 Plugins</h2>", "  const typed71=plug71Keep();   /* pass 71: drawing the page again emptied what you were typing */\n  w.innerHTML=`<div class=\"card\"><h2 style=\"margin-top:0\">🧩 Plugins</h2>")
sub("  $('#plug53-kind').onchange=fillPick;fillPick();\n", "  $('#plug53-kind').onchange=fillPick;fillPick();plug71Back(typed71);\n")
sub("'. Switch it on below.');plug53Render();}", "'. Switch it on below.');$('#plug53-ask').value='';plug53Render();}")
sub("      const r=plug53From(k,input);if(!r)return toast('Cannot convert that');\n", "      if(k==='json'){const r71=await plug71Import(input,'import');toast(plug71Said(r71),5200);$('#plug53-src').value='';return plug53Render();}\n      const r=plug53From(k,input);if(!r)return toast('Cannot convert that');\n")
sub("try{const r=plug53From('json',await f.text());const p=await plug53Install(r.manifest,r.code,'import');toast('Imported “'+p.name+'” switched off — audit '+p.audit.score,3600);plug53Render();}catch(err){toast('Not a GlassBox plugin: '+err.message,5000);}", "try{const r71=await plug71Import(await f.text(),'import');toast(plug71Said(r71),5200);plug53Render();}catch(err){toast('Nothing was added: '+err.message,5000);}")
sub("<span class=\"pill-sm\" style=\"background:${a.pass?'var(--good)':'var(--bad)'};color:#fff\"", "<span class=\"pill-sm plug71-badge\" style=\"color:${a.pass?'var(--good)':'var(--bad)'}\"")

before(CASES, r"""  add({id:'webos-windows-within-reach',sub:'webos',uses:['wos71Fit','wos71OnDesk'],
    what:'a window placed on a wide screen is brought back onto a phone, whole, with its title bar in view, and an icon left far right counts as off the desktop',
    run:()=>{const a=g.wos71Fit({x:900,y:3000,w:820,h:700},375,600),b=g.wos71Fit({x:2000,y:-50,w:800,h:500},1200,700);
      return [a.x,a.y,a.w,a.h,b.x,b.y,g.wos71Fit({x:0,y:900,w:800,h:500},1200,700,84).y,g.wos71OnDesk({x:900,y:50},375,76),g.wos71OnDesk({x:18,y:50},375,76)].join();},
    expect:v=>v==='0,554,375,600,1040,0,570,false,true',
    antiWhat:'and a window that already fits stays exactly where it is',
    anti:()=>JSON.stringify(g.wos71Fit({x:40,y:30,w:600,h:400},1200,700)),antiExpect:v=>v==='{"x":40,"y":30,"w":600,"h":400}'});
  add({id:'webos-windows-filled-on-return',sub:'webos',uses:['wos71Park'],
    what:'when WebOS is left, a window whose page is taken out is marked to be filled again (every window came back blank)',
    run:()=>{const b=document.createElement('div');b.className='wos-body';b.innerHTML='<iframe></iframe>';b._h='x';const keep=g.wos71Park(b.firstChild);return keep+'|'+b._h;},expect:v=>v==='false|null',
    antiWhat:'and a page in the Browser that runs nothing is left where it is',
    anti:()=>{const b=document.createElement('div');b.className='wos-body';b.innerHTML='<div class="wos-brow"><p data-bw62s></p><iframe srcdoc="a"></iframe></div>';b._h='x';return g.wos71Park(b.querySelector('iframe'))+'|'+b._h;},antiExpect:v=>v==='true|x'});
  add({id:'webos-apps-can-save',sub:'webos',uses:['wos71Doc','wos71Apply'],
    what:'an installed app gets storage of its own before its first script, filled with what it saved last time',
    run:()=>{const d=g.wos71Doc('<html><head><title>x</title></head><body></body></html>',{a:'<\/script>1'}),i=d.indexOf('data-gb-ls71'),m=g.wos71Apply({a:'1'},{k:'b',v:'2'});
      return [i>0&&i<d.indexOf('<title>'),/localStorage/.test(d),d.includes('<\/script>1'),JSON.stringify(m),JSON.stringify(g.wos71Apply(m,{k:'a',del:1})),JSON.stringify(g.wos71Apply(m,{clear:1}))].join('|');},
    expect:v=>v==='true|true|false|{"a":"1","b":"2"}|{"b":"2"}|{}',
    antiWhat:'and an app cannot keep more than its share',anti:()=>g.wos71Apply({},{k:'a',v:'x'.repeat(2000001)}),antiExpect:v=>v===null});
  add({id:'webos-storage-comes-first',sub:'webos',uses:['wos71Doc'],
    what:'an app without a head of its own, but with a header, still finds its storage before its first script',
    run:()=>{const d=g.wos71Doc('<script>first()<\/script><header>x</header>',{});return d.indexOf('data-gb-ls71')>=0&&d.indexOf('data-gb-ls71')<d.indexOf('first()');},expect:v=>v===true,
    antiWhat:'and it is put in once',anti:()=>g.wos71Doc(g.wos71Doc('<p>a</p>',{}),{}).split('<script data-gb-ls71>').length-1,antiExpect:v=>v===1});
  add({id:'webos-calculator-adds-up',sub:'webos',uses:['wos71Key'],
    what:'the calculator does long sums, brackets and the usual order, and starts again after an answer',
    run:()=>['2+3+4=','2×(3+4)=','2+3×4=','7−10=','0.1+0.2=','9÷0=','1+1=5','(2+3'].map(k=>{const s=[...k].reduce((x,c)=>g.wos71Key(x,c),{e:''});return s.say||s.e;}).join('|'),
    expect:v=>v==='9|14|14|−3|0.3|Cannot divide by zero|5|(2+3',
    antiWhat:'and a second point or a bracket that closes nothing is not written',anti:()=>[...'1.2.3)'].reduce((x,c)=>g.wos71Key(x,c),{e:''}).e,antiExpect:v=>v==='1.23'});
  add({id:'webos-timer-tells-time',sub:'webos',uses:['wos71Left'],
    what:'the timer shows hours, minutes and seconds left from the time it ends, so closing its window cannot stop it',
    run:()=>[g.wos71Left(300000,0).text,g.wos71Left(3725000,0).text,g.wos71Left(9400,0).text].join(),expect:v=>v==='5:00,1:02:05,0:10',
    antiWhat:'and a time that has passed is zero, not less',anti:()=>g.wos71Left(1000,90000).s,antiExpect:v=>v===0});
  add({id:'arcade-plays-by-touch',sub:'webos',uses:['wos71Touch'],
    what:'every arcade game has touch controls (on a phone none of them could be started or steered)',
    run:()=>g.WOS_GAMES.filter(x=>!/data-pad71[\s\S]*<\/body>/.test(g.wos71Touch(g.wosGameSrc(x.id),x.id))).map(x=>x.id).join(),expect:v=>v==='',
    antiWhat:'and a page that is not one of them is left alone',anti:()=>g.wos71Touch('<body>x</body>','other'),antiExpect:v=>v==='<body>x</body>'});
  add({id:'webos-link-is-an-address',sub:'webos',uses:['wos71Url'],
    what:'a link typed without https:// opens that site, not GlassBox inside itself',
    run:()=>['example.com','http://a.test/x','localhost:3000'].map(g.wos71Url).join(),expect:v=>v==='https://example.com/,http://a.test/x,https://localhost:3000/',
    antiWhat:'and what is not a web address is refused',anti:()=>['https://','hello there','javascript:alert(1)','notes'].map(g.wos71Url).join(''),antiExpect:v=>v===''});
  add({id:'webos-tile-glyph-shows',sub:'webos',uses:['wos71Tile'],
    what:'a white glyph can be seen on an app tile of any colour (on yellow and green tiles it could not)',
    run:()=>['files','studio','store','linux','browser','notes','term','calc','clock','music','arcade','pet','settings','a','b','c','d','e','f'].filter(id=>{const m=g.wos71Tile(id).match(/[\d.]+/g).map(Number);
      return g.ct60Ratio([255,255,255],g.ct60Rgb('hsl('+m[0]+',82%,'+m[2]+'%)'))<3||g.ct60Ratio([255,255,255],g.ct60Rgb('hsl('+((m[0]+34)%360)+',78%,'+m[4]+'%)'))<3;}).join(),expect:v=>v==='',
    antiWhat:'and a tile keeps its own colour',anti:()=>g.wos71Tile('files')===g.wos71Tile('notes'),antiExpect:v=>v===false});
  add({id:'webos-themes-can-be-read',sub:'appearance',uses:['wos71Read'],
    what:'in each of the WebOS themes, words and quieter words can be read in windows, notices and the palette',
    run:()=>g.WOS_THEMES.reduce((a,t)=>a.concat(g.wos71Read(t.id)),[]).slice(0,4).join(', '),expect:v=>v==='',
    antiWhat:'and words the colour of the page are noticed',anti:()=>g.wos71Read('platinum','color:rgb(240,240,240)').length,antiExpect:v=>v>0});
  add({id:'studio-file-name-is-safe',sub:'webos',uses:['wos71Name'],
    what:'a file name typed in App Studio is made plain, so a page that asks for it finds it',
    run:()=>[' ./css/a.css ','/b.js','..\\\\c.js'].map(g.wos71Name).join(),expect:v=>v==='css/a.css,b.js,c.js',
    antiWhat:'and nothing typed is no file',anti:()=>g.wos71Name(null),antiExpect:v=>v===''});
""")
after(SAB, r"""  {id:'webos-window-off-screen',export:'wos71Fit',why:'a window cannot be reached, moved or closed on a phone',broken:()=>w=>w},
  {id:'webos-windows-blank',export:'wos71Park',why:'every window is blank after visiting another tab',broken:()=>()=>false},
  {id:'webos-app-forgets',export:'wos71Doc',why:'a to-do list installed from the App Store is empty after a reload',broken:()=>h=>h},
  {id:'webos-app-unbounded',export:'wos71Apply',why:'one app fills the storage everything else needs',broken:()=>(d,m)=>Object.assign({},d,{[m.k]:m.v})},
  {id:'webos-sum-wrong',export:'wos71Key',why:'2 + 3 + 4 is 7',broken:()=>(s,k)=>k==='='?{e:'7'}:{e:s.e+k}},
  {id:'webos-timer-runs-on',export:'wos71Left',why:'the timer counts below zero',broken:()=>(a,b)=>({s:(a-b)/1000,text:'0:00'})},
  {id:'arcade-needs-keys',export:'wos71Touch',why:'no game can be played on a phone',broken:()=>s=>s},
  {id:'webos-link-relative',export:'wos71Url',why:'a link app shows GlassBox inside itself',broken:()=>u=>u},
  {id:'webos-tile-too-bright',export:'wos71Tile',why:'icons vanish on light tiles',broken:()=>id=>'--h:'+(id.length*40)+';--l71:82%;--m71:80%'},
  {id:'webos-words-unread',export:'wos71Read',why:'nobody notices a theme with words that cannot be read',broken:()=>()=>[]},
  {id:'studio-name-raw',export:'wos71Name',why:'a file called ./style.css is never found',broken:()=>n=>String(n)},
""")
sub("    tk71Dark,tk71Twin,", "    "+part('exports.txt').strip()+",\n    tk71Dark,tk71Twin,")
