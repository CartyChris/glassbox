EXPORTS+=['zoom62Meta','zoom62Apply','ui62Pick','ui62Toc','ui62Limit','ui62Lists','ui62Heads','ui62Menu']
# before the first paint: the installed app is not zoomable (an opt-in in Settings brings pinch back)
rep("""if(g==='off')d.setAttribute('data-gap39','off');else if(g""","""window.__gbZoom62=function(sa,allow){return 'width=device-width, initial-scale=1'+(sa&&!allow?', minimum-scale=1, maximum-scale=1, user-scalable=no':'')+', viewport-fit=cover';};
var z=false;try{z=!!(JSON.parse(localStorage.getItem('gb.ui')||'{}')||{}).pinchZoom;}catch(e){}
if(d.getAttribute('data-standalone')==='1'&&!z){var mv=document.querySelector('meta[name=viewport]');if(mv)mv.content=window.__gbZoom62(true,false);d.setAttribute('data-zoom62','lock');}
if(g==='off')d.setAttribute('data-gap39','off');else if(g""")
rep('      <div id="pwa-panel"></div>','      <div id="pwa-panel"></div>\n      <div class="card" id="zoom62-card"><h3>Zoom</h3>\n        <label class="chk"><input type="checkbox" id="zoom62-on"> Allow pinch zoom in the installed app</label>\n        <p class="help">Off, the Home Screen app stays the size of the screen, like any other app. In a browser tab pinch zoom always works.</p></div>')
rep("  try{home42Boot();orFinish42();}catch(e){console.warn('p42',e);}","  try{home42Boot();orFinish42();}catch(e){console.warn('p42',e);}\n  try{ui62Init();}catch(e){console.warn('ui62',e);}")
rep("  try{clamp36();agentSlot44();}catch(_){}\n  const _av=","  try{clamp36();agentSlot44();ui62Sync();}catch(_){}\n  const _av=")

# the model picker's host is a picker wherever it is mounted (Ops and Forge mounted it without its frame)
rep("el.classList.add('mp51');el._pick51","el.classList.add('mp','mp51');el._pick51")
rep("HELPC.topic=b.dataset.hct;HELPC.q='';renderHelp();}","HELPC.topic=b.dataset.hct;HELPC.q='';renderHelp();ui62Article();}")
rep("""<section class="view" id="view-evidence"><div class="wrap">
      <div class="row" style="gap:8px;align-items:center;margin-bottom:2px;flex-wrap:wrap">""","""<section class="view" id="view-evidence"><div class="wrap">
      <div class="row" id="ee-opts" style="gap:8px;align-items:center;margin-top:12px;flex-wrap:wrap">""")
rep("function eeBind(host){","function eeBind(host){ui62Opts(host);")

# iOS drops a tap when its emulated hover changes the page, so hovering a search result marks it instead of rebuilding the list
rep("r.onmouseenter=()=>{sel=+r.dataset.i;draw();};","r.onmouseenter=()=>{const a=list.querySelector('.palrow.sel');if(a)a.classList.remove('sel');sel=+r.dataset.i;r.classList.add('sel');};")
rep('>Open the help centre</button>','>Open the help center</button>')
