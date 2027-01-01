# Round 2: nothing gets lost or changed on the way.
before(MODULE, part('keep71.js'))

# one composer for Studio, WebOS and Creations
sub("""  for(const n of Object.keys(WS.files)){
    if(n===WS.entry)continue;
    const safe=n.replace(/[.*+?^${}()|[\\]\\\\]/g,'\\\\$&');
    if(/\\.css$/i.test(n))html=html.replace(new RegExp('<link[^>]*href=["\\']\\\\.?/?'+safe+'["\\'][^>]*>','gi'),'<style>\\n'+WS.files[n]+'\\n</style>');
    if(/\\.js$/i.test(n))html=html.replace(new RegExp('<script[^>]*src=["\\']\\\\.?/?'+safe+'["\\'][^>]*>\\\\s*<\\\\/script>','gi'),'<'+'script>\\n'+WS.files[n]+'\\n<'+'/script>');
  }
""", "  html=inline71(html,WS.files,WS.files[WS.entry]!=null?WS.entry:Object.keys(WS.files)[0]);\n")
i = s.index("  let html=files[entry];\n  names.forEach(n=>{\n    if(n===entry)return;")
j = s.index("  return html;\n}\n", i)
s = s[:i] + "  return inline71(files[entry],files,entry);\n}\n" + s[j + len("  return html;\n}\n"):]

# a paid model with no listed price is not free
sub("  const zero=v=>v===0||v==='0'||(typeof v==='string'&&/^0(\\.0+)?$/.test(v));\n  if(m&&(zero(",
    "  if(sr70Billed(m,prov||PROVIDERS.find(x=>x&&m&&x.id===m._provider)))return{kind:'payg',unpriced:true};   /* pass 71: no listed price is not a price of zero */\n"
    "  const zero=v=>v===0||v==='0'||(typeof v==='string'&&/^0(\\.0+)?$/.test(v));\n  if(m&&(zero(")
sub('title="${esc(B.note)}${b.plan?', 'title="${esc(B.note)}${b.unpriced?\' This provider lists no price here.\':\'\'}${b.plan?')

# Studio keeps its versions
sub("const wsSave=()=>store.set('ws',WS);", "const SV71_KEY='studio-versions71',SV71={seen:null,entry:'',typed:0,q:Promise.resolve(),open:false,failed:false};   // pass 71: Studio's earlier versions\n"
    "const wsSave=typing=>{sv71Note(typing===true);return store.set('ws',WS);};")
sub("  $('#st-editor').addEventListener('input',()=>{WS.files[WS.active]=$('#st-editor').value;wsSave();",
    "  sv71Boot();\n  $('#st-editor').addEventListener('input',()=>{WS.files[WS.active]=$('#st-editor').value;wsSave(true);")
sub("""          <button class="btn ghost small" id="st-reset">Reset workspace</button>""",
    """          <button class="btn ghost small" id="st-history71" aria-expanded="false" aria-controls="st-hist71" title="Earlier versions of these files">History</button>
          <div id="st-hist71" hidden></div>
          <button class="btn ghost small" id="st-reset">Reset workspace</button>""")
sub("if(confirm('Reset workspace?'))", "if(confirm('Reset workspace? The files you have now stay in History.'))")
sub("        ED3._toStudio=false;\n        WS.files=WS.files||{};WS.files['index.html']=d.v.text;WS.entry='index.html';\n        toast('Scene sent to Studio',2400);go('studio');return;}",
    "        ED3._toStudio=false;\n        toast('Scene sent to Studio.'+studioTake71(d.v.text),3600);return;}")
sub("    $('#i3-studio').onclick=()=>{WS.files=WS.files||{};\n      WS.files['index.html']=i3Preview(r.code);WS.entry='index.html';go('studio');};};",
    "    $('#i3-studio').onclick=()=>{const said71=studioTake71(i3Preview(r.code));toast('Sent to Studio.'+said71,3600);};};")
sub("  if(typeof WS!=='undefined'&&WS&&WS.files){\n    (files||[])", "  let said71='';\n  if(typeof WS!=='undefined'&&WS&&WS.files){\n    if((files||[]).some(f=>f&&WS.files[f.name]!=null&&WS.files[f.name]!==f.content))said71=sv71Said();\n    (files||[])")
sub("  toast('Opened in Studio',2200);\n}\nfunction connToWebos", "  toast('Opened in Studio.'+said71,said71?4200:2200);\n}\nfunction connToWebos")
sub("    WS.files=files;WS.entry=(typeof pickEntry==='function'?pickEntry(files):Object.keys(files)[0]);\n    WS.active=WS.entry;",
    "    const said71=sv71Said();\n    WS.files=files;WS.entry=(typeof pickEntry==='function'?pickEntry(files):Object.keys(files)[0]);\n    WS.active=WS.entry;")
sub("    toast('Loaded into Studio',2200);", "    toast('Loaded into Studio.'+said71,said71?4200:2200);")
sub("(Download the current ones first if you want to keep them.)'", "(The current ones stay in Studio, History.)'")

# the 3D Editor saves sooner, and a scene too heavy to save at once is not lost without a word
sub("seen69=RUN44;save69(left);},1500);", "seen69=RUN44;save69(left);},600);")
sub("document.addEventListener('visibilitychange',()=>{if(document.hidden)save69(true);});\nfunction findByUuid",
    "document.addEventListener('visibilitychange',()=>{if(document.hidden)save69(true);});\naddEventListener('pagehide',()=>save69(true));\nfunction findByUuid")
sub("  if(d.k==='wait69')return ed3Saved69(", "  if(d.k==='wait69')ED3_SAVE69.wait=true;\n  if(d.k==='wait69')return ed3Saved69(")
sub("  if(v.big){await IDB.set(ED3_AT69,", "  ED3_SAVE69.wait=!!v.big;\n  if(v.big){await IDB.set(ED3_AT69,")
sub("      if(d.v.name==='scene.json'&&d.v.text){try{", "      ED3_SAVE69.wait=false;\n      if(d.v.name==='scene.json'&&d.v.text){try{")
before("/* Stops saving and says why; the button beside it", "addEventListener('beforeunload',e=>{if(ED3_SAVE69.wait){e.preventDefault();e.returnValue='';}});   // pass 71: only while the scene has changes that are not saved yet\n")

# creations and chats: kept in IndexedDB once they are long, and many more of them
sub("const SPILL54={keys:{assistantchats:1,runs:1},", "const SPILL54={keys:{assistantchats:1,runs:1,creations:1},")
sub("const saveCreations=()=>{if(CREATIONS.length>200)CREATIONS.length=200;store.set('creations',CREATIONS);};",
    "const saveCreations=()=>{if(CREATIONS.length>600)CREATIONS.length=600;const max=keepMax71('creations');if(CREATIONS.length>max)CREATIONS.length=max;store.set('creations',CREATIONS);};")
sub("const saveAChats=()=>{if(ACHATS.length>60)ACHATS.length=60;store.set(", "const saveAChats=()=>{const max=keepMax71('assistantchats');if(ACHATS.length>max)ACHATS.length=max;store.set(")
sub("/* PURE. saveCreations keeps 200 and drops the oldest; is there room for this many more? */\nfunction crFits69(n,more){return n+more<=200;}",
    "/* PURE. saveCreations keeps 200 (600 with IndexedDB) and drops the oldest; is there room for this many more? */\nfunction crFits69(n,more,max){return n+more<=(max||200);}")
sub("  if(!crFits69(CREATIONS.length,1+(more||0)))return ask(", "  if(!crFits69(CREATIONS.length,1+(more||0),keepMax71('creations')))return ask(")
sub("    if(SPILL54.mem.assistantchats!=null){const before=ACHATS.length;",
    "    if(SPILL54.mem.creations!=null){const had=CREATIONS.length;CREATIONS=store.get('creations',[]);\n"
    "      if(CREATIONS.length!==had&&typeof currentView==='function'&&currentView()==='creations')try{renderCreations();}catch(_){}}\n"
    "    if(SPILL54.mem.assistantchats!=null){const before=ACHATS.length;")
sub("  const raw=localStorage.getItem('gb.'+k)||'';const sig=", "  const raw=(SPILL54.keys[k]&&SPILL54.mem[k])||localStorage.getItem('gb.'+k)||'';const sig=")
sub("  projectStash(ACTIVE_PROJECT);                     // put the current project's state away\n",
    "  try{await spill71Swap(ACTIVE_PROJECT,pid);}catch(e){toast('Still in this project: '+(e&&e.message||e)+', so its chats could not be put away safely',6000);return false;}\n"
    "  projectStash(ACTIVE_PROJECT);                     // put the current project's state away\n")
sub("  PROJECT_KEYS.forEach(k=>localStorage.removeItem(pKey(pid,k)));\n  try{IDB.set(brainKey(pid),null);}catch(e){}\n",
    "  PROJECT_KEYS.forEach(k=>localStorage.removeItem(pKey(pid,k)));\n  try{IDB.set(brainKey(pid),null);}catch(e){}\n"
    "  const gone71=()=>Object.keys(SPILL54.keys).forEach(k=>IDB.set('p.'+pid+'.spill54:'+k,null));\n")
sub("  if(ACTIVE_PROJECT===pid){ACTIVE_PROJECT='default';saveProjects();projectRestore('default');location.reload();}\n  else saveProjects();\n  return true;",
    "  if(ACTIVE_PROJECT===pid){ACTIVE_PROJECT='default';saveProjects();projectRestore('default');\n"
    "    spill71Swap(pid,'default').then(gone71).catch(e=>console.warn('[projects]',e)).then(()=>location.reload());}\n  else{saveProjects();gone71();}\n  return true;")

# backups hold what they promise
sub("  PERSIST_KEYS.forEach(k=>{const v=store.get(k,null);if(v!=null)out.data[k]=v;});\n  /* Keys are deliberately excluded",
    "  PERSIST_KEYS.concat(BACKUP71).forEach(k=>{const v=store.get(k,null);if(v!=null)out.data[k]=v;});\n  /* Keys are deliberately excluded")
sub("    try{const d=await IDB.get('lxApp:'+it.id,null);if(d)out.idb['lxApp:'+it.id]=d;}catch(_){}\n  }\n  return out;\n}",
    "    try{const d=await IDB.get('lxApp:'+it.id,null);if(d)out.idb['lxApp:'+it.id]=d;}catch(_){}\n  }\n  await backup71(out,8e7);\n  return out;\n}")
sub("downloadText(JSON.stringify(snap,null,2),'glassbox-workspace.json','application/json');", "downloadText('glassbox-workspace.json',JSON.stringify(snap,null,2));")
sub("  toast('Downloaded — open it and you have your Brain and every piece of work as real files',5200);",
    "  toast('Downloaded — open it and you have your Brain and every piece of work as real files'+(snap.leftOut?', except '+snap.leftOut+' large picture(s) that did not fit':''),5200);")
sub("  {id:'history',label:'Run history & traces',keys:['history','traces']},", "  {id:'history',label:'Run history & traces',keys:['history','traces','runs']},\n  {id:'chats',label:'Assistant chats',keys:['assistantchats']},")

# Send to… Create and Design
i = s.index("function connToGen(p){\n  go('gen');\n  if(p.kind==='prompt'){")
j = s.index("function connTo3D(p){", i)
s = s[:i] + s[j:]
sub("  if(i){i.value=(p.title?p.title+'\\n\\n':'')+String(typeof p.data==='string'?p.data:JSON.stringify(p.data));",
    "  if(i){const had71=i.value.trim();i.value=(had71?had71+'\\n\\n':'')+(p.title?p.title+'\\n\\n':'')+String(typeof p.data==='string'?p.data:JSON.stringify(p.data));")

sub("    tk71Dark,tk71Twin,", "    inline71,sv71Change,sv71Trim,sv71List,sv71Back,sv71Note,SV71,keepMax71,spill71Swap,backup71,BACKUP71,media71,pal71,connToGen,connToDesign,studioTake71,\n    tk71Dark,tk71Twin,")

# what was sent used to be wiped: the hand-off filled the page in, then opened the tab a second time, which drew it again empty
sub("function goTo(view,sel,why){\n  if(typeof goEnsure==='function')goEnsure(view,why);else go(view);",
    "function goTo(view,sel,why,here){\n  if(here&&currentView()===view){/* pass 71: already there, and drawing it again would empty what was just filled in */}\n  else if(typeof goEnsure==='function')goEnsure(view,why);else go(view);")
sub("    if(p.lands)goTo(p.tab,/^#/.test(at69)?at69:p.lands);", "    if(p.lands)goTo(p.tab,/^#/.test(at69)?at69:p.lands,'',true);")

sub('</head>\n<body>\n<div id="app">', part('keep71.css') + '</head>\n<body>\n<div id="app">')
exec(part('cases.py'))
