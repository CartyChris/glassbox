# Pass 50 — base50.html (= pass 49 as shipped) → GlassBox.html (or $OUT)
# Linux on several cores (an isolated /linux page), a Linux disk that actually keeps, safety levels, a nicer glassbox command.
import sys,os,json
W=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(W+'base50.html').read()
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
rd=lambda f:open(W+'p50x/'+f).read()
MOD_ANCHOR="/* ═══════════════════ ASSISTANT — the front door"
def module(f): rep(MOD_ANCHOR,rd(f)+"\n"+MOD_ANCHOR)
EXPORTS=[]

# ── 1. Linux: several cores, a disk that keeps ────────────────────────────────────────────────────────────────────────
between("async function uk46Boot(){","/* What every boot writes","/* pass 50: uk46Boot lives in linux50.js (several cores, the data disk) */\n")
rep("net:'relay',relay:'',memoryMiB:1024,persist:true,clis:[]},store.get('uk46',{}));",
    "net:'relay',relay:'',memoryMiB:1024,persist:true,clis:[],cores:'auto'},store.get('uk46',{}));")
rep("' · network '+(UK46.net==='off'?'off':'on')","' · '+(UK.cores||1)+((UK.cores||1)>1?' cores':' core')+' · network '+(UK46.net==='off'?'off':'on')")
rep("uk46Tabs();try{uk47Render();}catch(_){}","uk46Tabs();try{uk47Render();}catch(_){}try{uk50Render();}catch(_){}")
rep('<div id="uk46-status" class="help" style="margin:8px 0"></div>','<div id="uk46-status" class="help" style="margin:8px 0"></div><div id="uk50-note"></div>')
rep('<label class="field">Memory (MiB)','<label class="field">CPU cores <select name="cores"><option value="auto">Auto</option></select></label>\n          <label class="field">Memory (MiB)')
# the unkernel.dev desktop: a CPU count when one was chosen; in the isolated page a credentialless frame, which is isolated too
rep("const url=uk48SiteUrl(local&&wisp?bridgeBase():'',UK48.connect);","const url=uk50DeskUrl(uk48SiteUrl(local&&wisp?bridgeBase():'',UK48.connect),UK46.cores);")
rep("fr.setAttribute('referrerpolicy','no-referrer');","if(typeof crossOriginIsolated!=='undefined'&&crossOriginIsolated)fr.setAttribute('credentialless','');fr.setAttribute('referrerpolicy','no-referrer');")
rep("Here it runs on one CPU, because a page inside another page cannot be cross-origin isolated; its own window uses several.",
    "Here it runs on one CPU, because a page inside another page cannot be cross-origin isolated; its own window uses several (set how many with <b>CPU cores</b> in the Unkernel tab). In GlassBox's isolated tab (<span class=\"mono\">/linux</span>, offered in the Unkernel tab) it gets several here too, but its own saved disk is not kept in that mode.")
module('linux50.js')
EXPORTS+=['uk50Cores','uk50WouldGet','uk50IsoUrl','uk50DeskUrl']

# ── 2. safety levels ──────────────────────────────────────────────────────────────────────────────────────────────────
rep("if(uk48Risky(p.cmd)&&!o.allowConsequential){","if(safe50ShellAsk(p.cmd,SAFE50S.shell,!!o.allowConsequential)){")
rep('<div id="sfx-panel"></div>','<div id="safe50-panel"></div>\n      <div id="sfx-panel"></div>')
rep("if(view==='linuxdesk')panelGuard(view,()=>{initUk48();uk48Render();});",
    "if(view==='linuxdesk')panelGuard(view,()=>{initUk48();uk48Render();});\n  if(view==='settings')panelGuard(view,safe50Render);")
module('safe50.js')
EXPORTS+=['safe50Level','safe50Diff','safe50ShellAsk','safe50Apply','safe50Now','SAFE50_LEVELS','get SAFE50S(){return SAFE50S}']

# ── 3. the glassbox command ───────────────────────────────────────────────────────────────────────────────────────────
sh=rd('glassbox.sh')
assert '</script' not in sh
between("function uk46Script(){","/* PURE. One chat prompt for a CLI",
  "function uk46Script(){\n  /* pass 50: p50x/glassbox.sh — streams, takes pipes, chat, status, raw-text prompts */\n  return "+json.dumps(sh,ensure_ascii=False)+";\n}\n")
rep("const body=req.method==='POST'?await req.json().catch(()=>({})):{};",
    "const raw=req.method==='POST'?await req.text().catch(()=>''):'',ct=String(req.headers.get('content-type')||'');\n"
    "  let body={};if(raw&&!/text\\/plain/i.test(ct))try{body=JSON.parse(raw)||{};}catch(_){}")
rep("    if(p==='/'||p==='/api/help')return new Response(UK46_HELP,",
    "    {const x=await uk50Api(p,u,req,body,raw,ct);if(x)return x;}\n    if(p==='/'||p==='/api/help')return new Response(UK50_HELP,")
rep('glassbox ask "summarise my notes"  any GlassBox model ("auto" = the best free one)',
    'glassbox ask "summarise my notes"  any GlassBox model ("auto" = the best free one); the answer streams\ncat notes.md | glassbox ask "tidy this"   pipe text in\nglassbox chat                      a conversation (empty line leaves)\nglassbox status                    model, safety level, cores')
module('cli50.js')
EXPORTS+=['uk50Keep','uk50Api','uk50Status','mdTail42']

# ── 4. snappier: no layout thrash on every render, a11y naming off the frame, one layout per tab switch ─────────────────
# clamp36 read clientHeight and wrote a class for each long paragraph in turn, so a panel with N of them forced N layouts, and
# it runs from a MutationObserver after every render (Settings: 20 panels per visit). Reads first, then writes: one layout.
rep("""  cand.forEach(el=>{
    if(el.dataset.c36)return;
    const n=(el.textContent||'').trim().length;
    if(n<260)return;                          // left unmarked: a short placeholder may be replaced by the real text
    if(el.closest(CLAMP36_SKIP)||el.querySelector('input,select,textarea,button,canvas,svg:not(.ic39),img,table')){el.dataset.c36='1';return;}
    el.dataset.c36='1';
    const g=foldGuess44(n,inMain?innerWidth:1e4,el.clientHeight>0||!inMain);
    if(g===false)return;
    el.classList.add('clamp36');todo42.push([el,g]);
  });""","""  /* pass 50: all reads, then all writes — reading clientHeight between class writes forced one layout per paragraph */
  const items50=[];
  cand.forEach(el=>{
    if(el.dataset.c36)return;
    const n=(el.textContent||'').trim().length;
    if(n<260)return;                          // left unmarked: a short placeholder may be replaced by the real text
    items50.push([el,n,!!(el.closest(CLAMP36_SKIP)||el.querySelector('input,select,textarea,button,canvas,svg:not(.ic39),img,table'))]);
  });
  const w50=inMain?innerWidth:1e4,vis50=items50.map(([el,n,skip])=>skip?false:(!inMain||el.clientHeight>0));
  items50.forEach(([el,n,skip],i)=>{
    el.dataset.c36='1';if(skip)return;
    const g=foldGuess44(n,w50,vis50[i]);
    if(g===false)return;
    el.classList.add('clamp36');todo42.push([el,g]);
  });""")
# naming controls for screen readers: in idle time (still within 250 ms), and a node inside another queued node is scanned once
rep("A11Y_TICK={raf:requestAnimationFrame(drain),timer:setTimeout(drain,250)};",
    "A11Y_TICK={idle:typeof requestIdleCallback==='function'?requestIdleCallback(drain,{timeout:250}):0,raf:typeof requestIdleCallback==='function'?0:requestAnimationFrame(drain),timer:setTimeout(drain,250)};")
rep("cancelAnimationFrame(A11Y_TICK.raf);clearTimeout(A11Y_TICK.timer);A11Y_TICK=0;",
    "if(A11Y_TICK.raf)cancelAnimationFrame(A11Y_TICK.raf);if(A11Y_TICK.idle&&typeof cancelIdleCallback==='function')cancelIdleCallback(A11Y_TICK.idle);clearTimeout(A11Y_TICK.timer);A11Y_TICK=0;")
rep("      q.forEach(n=>{if(n.isConnected)a11yNamePass(n);});",
    "      const qs=new Set(q.filter(n=>n.isConnected));\n      qs.forEach(n=>{for(let a=n.parentElement;a;a=a.parentElement)if(qs.has(a))return;a11yNamePass(n);});")
# the tab bar scrolls the active tab into view in the next frame, sharing that frame's layout instead of forcing one in go()
rep("  if(_at&&_at.scrollIntoView&&document.documentElement.getAttribute('data-shell')!=='dock')_at.scrollIntoView({block:'nearest',inline:'nearest'});",
    "  if(_at&&_at.scrollIntoView&&document.documentElement.getAttribute('data-shell')!=='dock')requestAnimationFrame(()=>{try{if(_at.isConnected)_at.scrollIntoView({block:'nearest',inline:'nearest'});}catch(_){}});")

# emoji → icons: most new content has no emoji at all; find that out with one text scan instead of walking every node
rep("""  if(root.nodeType!==1&&root.nodeType!==11)return;
  if(root.nodeType===1){if(root.closest&&root.closest('svg'))return;emo39Attrs(root);}""","""  if(root.nodeType!==1&&root.nodeType!==11)return;
  /* pass 50: no emoji in the text or the labelled attributes → nothing to replace, so no walk with a selector test per node */
  {EMO39_RE.lastIndex=0;let hit=EMO39_RE.test(root.textContent||'');
    if(!hit){const sel='[title],[aria-label],[placeholder],[alt],[data-l36]',els=[...root.querySelectorAll(sel)];if(root.nodeType===1)els.push(root);
      hit=els.some(el=>EMO39_ATTRS.some(a=>{const v=el.getAttribute(a);if(!v)return false;EMO39_RE.lastIndex=0;return EMO39_RE.test(v);}));}
    if(!hit)return;}
  if(root.nodeType===1){if(root.closest&&root.closest('svg'))return;emo39Attrs(root);}""")
# below 700 px wide every long paragraph folds whatever its size, so there is nothing to measure: no forced layout on phones
rep("  const w50=inMain?innerWidth:1e4,vis50=items50.map(([el,n,skip])=>skip?false:(!inMain||el.clientHeight>0));",
    "  const w50=inMain?innerWidth:1e4,vis50=items50.map(([el,n,skip])=>skip?false:(!inMain||w50<700||(el.checkVisibility?el.checkVisibility({contentVisibilityAuto:true}):el.clientHeight>0)));")

# a streaming answer: only the blocks after what is already on screen are added. The tail path required the safe cut not to
# have moved since the last frame, but it moves whenever a paragraph or list item is finished — nearly every frame — so each
# frame replaced the whole message and the scroll-to-bottom laid all of it out again (6,000 tokens: 3 s of layout at 4x CPU).
rep("      html=head.headHtml+md40(src.slice(cut));\n      Object.defineProperty(m,'_md42',{value:{src,html,cut:head.cut,headSrc:head.headSrc,headHtml:head.headHtml},enumerable:false,configurable:true,writable:true});",
    "      const tail50=md40(src.slice(cut));html=head.headHtml+tail50;\n      Object.defineProperty(m,'_md42',{value:{src,html,cut:head.cut,headSrc:head.headSrc,headHtml:head.headHtml,tailHtml:tail50},enumerable:false,configurable:true,writable:true});")
rep("""  if(box._cut42===c.cut&&hk>0&&box.childNodes.length>=hk&&nb.childNodes.length>=hk&&box.childNodes[hk-1].isEqualNode(nb.childNodes[hk-1])){
    while(box.childNodes.length>hk)box.lastChild.remove();
    const f=document.createDocumentFragment();while(nb.childNodes.length>hk)f.appendChild(nb.childNodes[hk]);
    box.appendChild(f);P42.tails=(P42.tails||0)+1;return;
  }""","""  const sameAt=i=>{const x=box.childNodes[i],y=nb.childNodes[i];return x.isEqualNode(y)||(x.nodeName===y.nodeName&&x.textContent===y.textContent);};   /* the emoji/clamp passes mark live nodes */
  if(hk>0&&box.childNodes.length>=hk&&nb.childNodes.length>=hk&&sameAt(hk-1)){
    /* pass 50: what is on screen up to the old head is still right even when the head has grown since (a finished block):
       keep it, add the rest, and count the new head from the tail, which is short */
    const all=nb.childNodes.length;
    while(box.childNodes.length>hk)box.lastChild.remove();
    const f=document.createDocumentFragment();while(nb.childNodes.length>hk)f.appendChild(nb.childNodes[hk]);
    box.appendChild(f);P42.tails=(P42.tails||0)+1;
    if(box._cut42!==c.cut&&c.tailHtml!=null){const t=document.createElement('template');t.innerHTML=c.tailHtml;
      const nh=all-t.content.childNodes.length;if(nh>=hk){box._hk42=nh;box._cut42=c.cut;}}
    return;
  }""")

# the model menu: one HTML string and one delegated handler instead of 761 elements each parsed and wired on their own, and the
# list past the first 150 drawn a moment later — opening it and every keystroke in its filter were full rebuilds
between("  const opt=(id,label,b)=>{const d=document.createElement('div');","  chips.onclick=e=>{",r"""  /* pass 50: one string, one parse, one handler — 761 options built one by one made opening and filtering slow */
  const opt=(id,label,b)=>{
    const r=canReason(id)?'<span class="pill-sm" style="color:var(--acc)">R</span>':'';
    const bd=b&&b.label?`<span class="pill-sm mp-${b.kind}">${esc(b.label)}</span>`:'';
    const why=b&&!b.runnable?(b.needsKey?'needs an OpenRouter key':'provider off or no key'):'';
    if(!first)first=()=>{menu.remove();onPick&&onPick(id);};
    return `<div class="opt${b&&!b.runnable?' dim':''}${id===current?' cur':''}" role="option" tabindex="0" data-mp-id="${esc(id)}"${id===current?' aria-selected="true"':''}><span><span class="id">${esc(id)}</span> ${r} ${bd}<div class="muted nano">${esc(label||'')}${why?' · '+esc(why):''}</div></span><span class="meta">${esc(priceLbl(id))}</span></div>`;};
  const pickEl=d=>{if(!d)return;const id=d.getAttribute('data-mp-id');menu.remove();onPick&&onPick(id);};
  list.onclick=e=>{const d=e.target.closest('.opt[data-mp-id]');if(!d)return;e.stopPropagation();pickEl(d);};
  list.onkeydown=e=>{if(e.key==='Enter'){const d=e.target.closest('.opt[data-mp-id]');if(d){e.preventDefault();pickEl(d);}}};
  const pass=(id,b)=>filt==='all'||(filt==='free'&&b.free)||(filt==='local'&&b.kind==='local')||
    (filt==='run'&&b.runnable)||(filt==='reason'&&canReason(id));
  const stat=head.querySelector('.mp-stat');
  let gen50=0;
  function paint(q){q=(q||'').toLowerCase().trim();first=null;const my=++gen50;
    stat.textContent=catalogStatusText();
    const out=[];
    const hd=t=>out.push(`<div class="grouphd">${esc(t)}</div>`);
    const m=x=>(x.id+' '+(x.name||x.label||'')).toLowerCase().includes(q);
    const okKind=x=>kindSel==='any'||modelKind(x)===kindSel;
    const okProv=x=>!prov||modelGroupOf(x)===prov;
    const seen=new Set();
    if(allowCustom&&q&&!CATALOG.some(x=>x.id.toLowerCase()===q)){
      hd('your own');out.push(opt(search.value.trim(),'use exactly what you typed',null));}
    const cat=CATALOG.filter(x=>okKind(x)&&okProv(x)&&m(x)).map(x=>({x,b:modelBadge(x)})).filter(o=>pass(o.x.id,o.b));
    const near=cat.filter(o=>o.b.kind==='local'||o.x._provider);
    if(near.length){hd('💻 on this machine & your providers ('+near.length+')');near.forEach(o=>{seen.add(o.x.id);out.push(opt(o.x.id,o.x.name,o.b));});}
    const pres=prov?[]:PRESETS.filter(p=>!role||role==='any'||p.role===role).filter(p=>!seen.has(p.id)&&m(p))
      .filter(p=>{const row=CATMAP.get(p.id);return !row||okKind(row);})
      .map(p=>({p,b:modelBadge(p.id)})).filter(o=>pass(o.p.id,o.b));
    if(pres.length){hd('⭐ presets');pres.forEach(o=>{seen.add(o.p.id);out.push(opt(o.p.id,o.p.label+' · '+o.p.note,o.b));});}
    /* The WHOLE list. It used to stop at 150, which with 680 models put most of OpenRouter out of reach of anyone
       who did not already know what to type. */
    const rest=cat.filter(o=>!seen.has(o.x.id))
      .sort((a,b)=>(b.b.runnable-a.b.runnable)||(b.b.free-a.b.free)||String(a.x.id).localeCompare(String(b.x.id)));
    if(rest.length){hd((filt==='free'?'free models':'all models')+' ('+rest.length+')');rest.forEach(o=>out.push(opt(o.x.id,o.x.name,o.b)));}
    if(!out.length){list.innerHTML='<div class="opt muted">no matches — press ↻ Refresh above, change the kind or provider, or type an id and press Enter</div>';return;}
    /* what fits on screen at once, the rest in the next task (dropped if another keystroke repainted first) */
    list.innerHTML=out.slice(0,150).join('');
    if(out.length>150)setTimeout(()=>{if(my===gen50&&menu.isConnected)list.insertAdjacentHTML('beforeend',out.slice(150).join(''));},0);}
""")

# the Model hub's 761-option datalist was rebuilt with its editor on every visit; it now lives beside the editor and is rebuilt
# only when the catalogue changes
rep("""      <datalist id="mh-dl"${modelListAttrs()}>${modelDatalistHTML()}</datalist>
      <div class="row" style="gap:6px"><button class="btn small" id="mh-savep">Save preset</button>""","""      <div class="row" style="gap:6px"><button class="btn small" id="mh-savep">Save preset</button>""")
rep("""    $('#mh-savep').onclick=()=>{
      p.name=$('#mh-name').value.trim()||p.name;""","""    {const sig=CATALOG.length+'|'+((CATALOG_META&&CATALOG_META.fetchedAt)||'')+'|'+PROVIDER_MODELS.length;let dl=document.getElementById('mh-dl');
      if(!dl||dl._s50!==sig){const t=document.createElement('template');t.innerHTML='<datalist id="mh-dl"'+modelListAttrs()+'>'+modelDatalistHTML()+'</datalist>';
        const nd=t.content.firstElementChild;nd._s50=sig;if(dl)dl.replaceWith(nd);else ed.after(nd);}}
    $('#mh-savep').onclick=()=>{
      p.name=$('#mh-name').value.trim()||p.name;""")

# (tried and dropped: content-visibility:hidden for inactive sections. It kept their layout, but getClientRects() and
#  offsetParent then report hidden sections as visible, and code relies on that — a local-server probe began polling in the
#  background on phones.)

rep('shellMode36,tabPosFor36,tabFace36,',','.join(EXPORTS)+',shellMode36,tabPosFor36,tabFace36,')
if os.path.exists(W+'p50x/cases.js'): rep("  add({id:'fixture-chat-sweep',",rd('cases.js')+"\n  add({id:'fixture-chat-sweep',")
if os.path.exists(W+'p50x/sab.js'): rep("  {id:'sandbox-noop',",rd('sab.js')+"\n  {id:'sandbox-noop',")
out=os.environ.get('OUT','GlassBox.html')
open(W+out,'w').write(s)
print('wrote',out,len(s))
