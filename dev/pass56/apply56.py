# Pass 56 — gb55.html (pass 55 applied) → GlassBox.html (or $OUT)
# WebOS: the dock's invisible icons, windows that keep running (reconciled by id), Liquid Glass themes and options, Windows XP
# and GNOME themes, widgets, screensavers, an App Store (starter apps, Linux packages for a running Linux session, add-ons),
# an Activity Monitor. Games: every app/preview frame may capture the mouse; raw mouse movement where the browser has it; a
# popped-out app runs in its own process and the desktop copy pauses.
import sys,os
W=os.path.dirname(os.path.abspath(__file__))+'/'
OUT=os.environ.get('OUT',W+'GlassBox.html')
s=open(W+os.environ.get('IN','gb55.html')).read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit('ANCHOR x%d (want %d): %r'%(n,count,old[:200]))
    s=s.replace(old,new)
def between(a,b,new):
    global s
    i=s.find(a);j=s.find(b,i)
    if i<0 or j<0 or s.count(a)!=1: sys.exit('BETWEEN anchor: %r'%a[:80])
    s=s[:i]+new+s[j:]
rd=lambda f:open(W+'p56x/'+f).read()
MOD_ANCHOR="/* ═══════════════════ ASSISTANT — the front door"
def module(f): rep(MOD_ANCHOR,rd(f)+"\n"+MOD_ANCHOR)
EXPORTS=[]

# ── styles ──
i=s.index('</style>');s=s[:i]+rd('wos56.css')+s[i:]
rep(".wos-dockb span{display:none}",".wos-dockb .wos-dlabel{display:none}   /* pass 56: was `span`, which also hid the icon (emo39 wraps it in a span) */")
rep(".wos[data-wdock=taskbar] .wos-dockb span{display:inline}",".wos[data-wdock=taskbar] .wos-dockb .wos-dlabel{display:inline}")

# ── modules ──
module('starters56.js')
module('wos56.js')

# ── themes, presets, apps, defaults ──
rep("const WOS_THEMES=[\n",
    "const WOS_THEMES=[\n"
    "  {id:'liquiddark', name:'Liquid Glass Dark', sw:'radial-gradient(circle at 25% 30%,#4f46e5,transparent 55%),radial-gradient(circle at 80% 70%,#db2777,transparent 55%),#090a18'},\n"
    "  {id:'liquid',     name:'Liquid Glass Light',sw:'radial-gradient(circle at 25% 30%,#8fb0ff,transparent 55%),radial-gradient(circle at 80% 70%,#ffb1d8,transparent 55%),#e6ebf8'},\n"
    "  {id:'liquidclear',name:'Liquid Glass Clear',sw:'radial-gradient(circle at 20% 30%,#ff6a3d,transparent 50%),radial-gradient(circle at 80% 60%,#7a5cff,transparent 55%),radial-gradient(circle at 50% 100%,#00c8ff,transparent 55%),#120c2e'},\n")
rep("  {id:'matrix',  name:'Matrix Rain',      sw:'linear-gradient(180deg,#000,#00ff41)'},\n];",
    "  {id:'matrix',  name:'Matrix Rain',      sw:'linear-gradient(180deg,#000,#00ff41)'},\n"
    "  {id:'luna',    name:'Windows XP Luna',  sw:'radial-gradient(ellipse 140% 55% at 28% 100%,#5da130 0 54%,transparent 55%),linear-gradient(180deg,#2f6fd6,#c7dff8)'},\n"
    "  {id:'gnome',   name:'GNOME Adwaita',    sw:'linear-gradient(160deg,#1d2433,#3d5a98)'},\n];")
rep("const WOS_PRESETS={\n",
    "const WOS_PRESETS={\n"
    "  liquiddark:{sky:false,chrome:'glass',icons:'aurora',dock:'dock',glass:true},\n"
    "  liquid:{sky:false,chrome:'glass',icons:'aurora',dock:'dock',glass:true},\n"
    "  liquidclear:{sky:false,chrome:'glass',icons:'aurora',dock:'dock',glass:true},\n"
    "  luna:{sky:false,chrome:'luna',icons:'luna',dock:'taskbar'},\n"
    "  gnome:{sky:false,chrome:'adwaita',icons:'flat',dock:'dock',glass:true},\n")
rep("  {id:'toolbox', name:'Web Toolbox', icon:'🧰',kind:'builtin', desc:'Fifty free web tools, filed by what they are for'},\n];",
    "  {id:'toolbox', name:'Web Toolbox', icon:'🧰',kind:'builtin', desc:'Fifty free web tools, filed by what they are for'},\n"
    "  {id:'appstore',name:'App Store',  icon:'🛍', kind:'builtin', desc:'Starter apps, Linux programs and GlassBox add-ons, one click each'},\n"
    "  {id:'monitor', name:'Activity Monitor',icon:'📊',kind:'builtin', desc:'Frame rate, memory, long tasks, storage and every open window'},\n];")
rep("  theme:'aurora',icons:'aurora',iconLock:false,","  theme:'liquiddark',icons:'aurora',iconLock:false,glass:{style:'tinted',blur:26,magnify:true,tiles:true,all:false},widgets:'auto',saver:'off',saverMin:5,")
rep("  root.classList.toggle('no-anim',WOS.animate===false);\n}",
    "  root.classList.toggle('no-anim',WOS.animate===false);\n"
    "  /* pass 56: Liquid Glass — on glass themes, or every theme when chosen; options as attributes and one variable */\n"
    "  const gl=wos56Glass(),glassy=!!pre.glass||!!gl.all;\n"
    "  root.toggleAttribute('data-wglassy',glassy);root.setAttribute('data-wgstyle',gl.style||'tinted');\n"
    "  root.style.setProperty('--g-blur',(+gl.blur||26)+'px');\n"
    "  root.classList.toggle('g-mag',gl.magnify!==false);root.classList.toggle('g-tiles',glassy&&gl.tiles!==false);\n}")

# ── rendering: build once, reconcile windows ──
rep("  return{x:18+Math.floor(i/WOS_GRID39.rows)*WOS_GRID39.w,y:16+(i%WOS_GRID39.rows)*92};","  return{x:18+Math.floor(i/WOS_GRID39.rows)*WOS_GRID39.w,y:16+(i%WOS_GRID39.rows)*(WOS_GRID39.h||92)};")
between("function wosRender(){","/* srcdoc is written after render, never inside the template",rd('wosrender56.js'))
rep("    f.srcdoc=wosGameSrc(f.dataset.wgame);","    f.srcdoc=play56Doc(wosGameSrc(f.dataset.wgame));")
rep("  for(const f of $$('#wos-root [data-wapp]')){\n    const id=f.dataset.wapp,a=wosApp(id);",
    "  for(const f of $$('#wos-root [data-wapp]')){\n    if(f.dataset.filled==='1')continue;f.dataset.filled='1';   /* pass 56: windows are kept, so fill once */\n    const id=f.dataset.wapp,a=wosApp(id);")
rep("    f.srcdoc=html||'<!doctype html><body style=\"font-family:system-ui;padding:24px\">This app has no content yet.</body>';",
    "    f.srcdoc=play56Doc(html)||'<!doctype html><body style=\"font-family:system-ui;padding:24px\">This app has no content yet.</body>';")
rep("  if(app.kind==='project')return wosFolderView(app);\n  if(app.kind==='single'||app.kind==='link')",
    "  if(w&&w.popped&&(app.kind==='single'||app.kind==='project'))return wos56Popped(w);   /* pass 56 */\n  if(app.kind==='project')return wosFolderView(app);\n  if(app.kind==='single'||app.kind==='link')")
rep("      sandbox=\"allow-scripts allow-forms allow-modals allow-popups allow-downloads\"\n      allow=\"fullscreen;autoplay;gamepad;clipboard-write\"></iframe>`;",
    "      sandbox=\"allow-scripts allow-forms allow-modals allow-popups allow-downloads allow-pointer-lock\"\n      allow=\"fullscreen;autoplay;gamepad;clipboard-write\"></iframe>`;")
rep("    glassbox:wosGlassboxView, toolbox:()=>webToolboxHtml(),","    glassbox:wosGlassboxView, toolbox:()=>webToolboxHtml(), appstore:wos56StoreView, monitor:wos56MonitorView,")
rep("""    <h3 style="margin-top:14px">Desktop</h3>""","""    ${wos56SettingsHtml()}\n    <h3 style="margin-top:14px">Desktop</h3>""")

# ── events ──
rep("  const root=$('#wos-root');if(!root)return;\n\n  root.addEventListener('click',async ev=>{",
    "  const root=$('#wos-root');if(!root)return;\n  wos56Init(root);\n\n  root.addEventListener('click',async ev=>{")
rep("    const g=sel=>{const el=ev.target.closest('['+sel+']');return (el&&el!==root)?el:null;};\n    let el;\n    if((el=g('data-wicon'))){",
    "    const g=sel=>{const el=ev.target.closest('['+sel+']');return (el&&el!==root)?el:null;};\n    let el;\n    if(wos56Click(ev,root))return;\n    if((el=g('data-wicon'))){")
rep("  root.addEventListener('input',ev=>{\n    const t=ev.target;\n",
    "  root.addEventListener('input',ev=>{\n    const t=ev.target;\n    if(wos56Change(t))return;\n")
rep("        openSandboxed(html,(a&&a.name)||'App','WebOS app','gb-wosapp');}",
    "        /* pass 56: the copy on the desktop pauses while the app runs in its own window */\n"
    "        if(openSandboxed(html,(a&&a.name)||'App','WebOS app','gb-wosapp')){w.popped=true;saveWos();wosRender();}}")

# ── its own process for a popped-out app; raw mouse movement for games ──
rep("function openSandboxed(html,name,subtitle,winName){\n  const touch=(()=>{try{return matchMedia('(pointer:coarse)').matches;}catch(_){return false;}})();\n  let w=null;",
    "function openSandboxed(html,name,subtitle,winName){\n  const touch=(()=>{try{return matchMedia('(pointer:coarse)').matches;}catch(_){return false;}})();\n"
    "  html=play56Doc(String(html||''));\n"
    "  /* pass 56: a window opened with noopener gets its own browsing context group, so its own process and main thread. The old\n"
    "     about:blank popup shared this page's thread, so everything GlassBox did (and the copy of the app still running on\n"
    "     the desktop) delayed the game's input: mouse-look turned choppy while its frame counter looked fine. noopener returns\n"
    "     no window, so a blocked pop-up cannot be detected here; the toast says what to do. */\n"
    "  if(!touch&&typeof Blob!=='undefined'&&typeof URL!=='undefined'&&URL.createObjectURL){\n"
    "    try{const u=URL.createObjectURL(new Blob([sandboxDoc(html,name||'Preview',subtitle||'')],{type:'text/html'}));\n"
    "      window.open(u,'_blank','noopener,width=1280,height=860');setTimeout(()=>{try{URL.revokeObjectURL(u);}catch(_){}},600000);\n"
    "      toast('Opened in its own window, with its own processor time. If nothing appeared, allow pop-ups for this site.',4200);return true;}catch(_){}\n"
    "  }\n"
    "  let w=null;")
# every frame that shows an app or a game may capture the mouse
rep('sandbox="allow-scripts allow-modals allow-forms allow-popups"','sandbox="allow-scripts allow-modals allow-forms allow-popups allow-pointer-lock"',3)
rep('id="i3-frame" sandbox="allow-scripts allow-modals"','id="i3-frame" sandbox="allow-scripts allow-modals allow-pointer-lock"')
rep('<iframe class="wos-preview" data-wspreview sandbox="allow-scripts allow-forms allow-modals"></iframe>','<iframe class="wos-preview" data-wspreview sandbox="allow-scripts allow-forms allow-modals allow-pointer-lock"></iframe>')
rep('data-wbrowframe sandbox="allow-scripts allow-forms allow-popups allow-downloads"','data-wbrowframe sandbox="allow-scripts allow-forms allow-popups allow-downloads allow-pointer-lock"')
rep('if(host)host.innerHTML=`<iframe class="wos-frame" sandbox="allow-scripts allow-forms allow-modals allow-popups"\n          srcdoc="${esc(wosCompose(f||{}))}"></iframe>`;',
    'if(host)host.innerHTML=`<iframe class="wos-frame" sandbox="allow-scripts allow-forms allow-modals allow-popups allow-pointer-lock"\n          srcdoc="${esc(play56Doc(wosCompose(f||{})))}"></iframe>`;')
rep('<iframe class="fade54" sandbox="allow-scripts" referrerpolicy="no-referrer"','<iframe class="fade54" sandbox="allow-scripts allow-pointer-lock" referrerpolicy="no-referrer"')
rep("""style="height:${Math.max(160,Math.min(900,+p.height||360))}px" srcdoc="${esc(String(p.html||''))}"></iframe></div>`""",
    """style="height:${Math.max(160,Math.min(900,+p.height||360))}px" srcdoc="${esc(play56Doc(String(p.html||'')))}"></iframe></div>`""")
rep("""<iframe class="art-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" style="height:${h||420}px" srcdoc="${esc(String(html||''))}" title="Preview"></iframe>""",
    """<iframe class="art-frame" sandbox="allow-scripts allow-pointer-lock" referrerpolicy="no-referrer" style="height:${h||420}px" srcdoc="${esc(play56Doc(String(html||'')))}" title="Preview"></iframe>""")
rep('sandbox="allow-scripts" srcdoc="${esc(raw)}"></iframe>','sandbox="allow-scripts allow-pointer-lock" srcdoc="${esc(play56Doc(raw))}"></iframe>')
rep("  if(!f)return;const st=f.__s54||(f.__s54={last:0,t:0,next:''});st.next=String(html==null?'':html);",
    "  if(!f)return;const st=f.__s54||(f.__s54={last:0,t:0,next:''});st.next=play56Doc(String(html==null?'':html));   /* pass 56: raw mouse for games */")

EXPORTS+=['wos56Hue','wos56DockList','play56Doc','wos56SaverFor','WOS56_STARTERS']
rep('shellMode36,tabPosFor36,tabFace36,',','.join(EXPORTS)+',shellMode36,tabPosFor36,tabFace36,')
if os.path.exists(W+'p56x/cases.js'): rep("  add({id:'fixture-chat-sweep',",rd('cases.js')+"\n  add({id:'fixture-chat-sweep',")
if os.path.exists(W+'p56x/sab.js'): rep("  {id:'sandbox-noop',",rd('sab.js')+"\n  {id:'sandbox-noop',")
open(OUT,'w').write(s)
print('wrote',OUT,len(s))
