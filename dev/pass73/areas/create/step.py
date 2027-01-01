# Pass 71 · Create: Studio's editor, Create Studio, Design Studio, Creations, Artifacts, Launcher.
before(MODULE, part('create71.js'))
sub('</style>\n</head>\n<body>\n<div id="app">', '</style>\n' + part('create71.css') + '</head>\n<body>\n<div id="app">')   # the short anchor is in the file five times

def cut(a, z, new, keep_end=True):
    """Replace from a up to z (each found once from a on)."""
    global s
    assert s.count(a) == 1, (s.count(a), a[:120])
    i = s.index(a); j = s.index(z, i)
    s = s[:i] + new + s[j if keep_end else j + len(z):]

# ── saving a file: name and text in either order, the right type, and time for an iPhone to ask first
sub("    const data=enc.encode(String(files[name]));\n", "    const data=files[name] instanceof Uint8Array?files[name]:enc.encode(String(files[name]));\n", 2)

# ── Studio
sub("  sv71Boot();\n  $('#st-editor').addEventListener('input'", "  sv71Boot();se71Boot();\n  $('#st-editor').addEventListener('input'")
sub("{const n=prompt('File name (e.g. game.js):');if(!n)return;WS.files[n]='';", "{const n=String(prompt('File name (e.g. game.js):')||'').trim();if(!n||se71Has(n))return;WS.files[n]='';")
sub("  if(WS.files[n])return toast('A file called '+n+' already exists');", "  if(WS.files[n]!=null)return toast('A file called '+n+' already exists');")
sub("WS.files[k]=WS.files[k].replace(rx,'$1'+n+'$2');", "WS.files[k]=WS.files[k].replace(rx,(m,a,b)=>a+n+b);")
sub("  $('#st-editor').value=WS.files[WS.active]||'';\n", "  se71Show();\n")
sub("""        <textarea id="st-editor" spellcheck="false"></textarea>
""", """        <div class="st-find71" id="st-find71" hidden>
          <input type="text" id="sf71-q" placeholder="Find" aria-label="Find in this file" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" enterkeyhint="search">
          <button class="btn ghost small" id="sf71-prev" aria-label="Previous match">Previous</button><button class="btn ghost small" id="sf71-next" aria-label="Next match">Next</button>
          <label class="chip"><input type="checkbox" id="sf71-cs" checked style="margin:0"> match case</label>
          <span class="mini" id="sf71-n" role="status"></span>
          <input type="text" id="sf71-r" placeholder="Replace with" aria-label="Replace with" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false">
          <button class="btn ghost small" id="sf71-one">Replace</button><button class="btn ghost small" id="sf71-all">Replace all</button>
          <input type="text" id="sf71-line" inputmode="numeric" placeholder="Line" aria-label="Line number" autocomplete="off"><button class="btn ghost small" id="sf71-go">Go to line</button>
          <button class="btn ghost small" id="sf71-x">Close</button>
          <div id="sf71-else"></div>
        </div>
        <div id="st-keys71" role="toolbar" aria-label="Keys for code"></div>
        <div class="st-code71"><pre id="st-nums71" aria-hidden="true"></pre><textarea id="st-editor" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" aria-label="The open file"></textarea></div>
""")
sub("""          <button class="btn ghost small" id="st-format">Tidy</button></div>""",
    """          <button class="btn ghost small" id="st-pos71" title="Go to a line">Line 1, column 1</button>
          <button class="btn ghost small" id="st-undo71" disabled>Undo</button><button class="btn ghost small" id="st-redo71" disabled>Redo</button>
          <button class="btn ghost small" id="st-findbtn71" aria-expanded="false" aria-controls="st-find71">Find</button>
          <button class="btn ghost small" id="st-lines71" aria-pressed="false" title="Line numbers; long lines do not wrap">Line numbers</button>
          <button class="btn ghost small" id="st-format">Tidy</button></div>""")
sub("""          <button class="btn ghost small" id="st-openwin">""", """          <button class="btn ghost small" id="st-zip71" title="Every file, as it is">Download .zip</button>
          <button class="btn ghost small" id="st-addfiles71" title="Files or a .zip from this device">Add files</button>
          <button class="btn ghost small" id="st-openwin">""")
sub("""        <iframe id="st-frame" sandbox="allow-scripts allow-modals allow-forms allow-popups allow-pointer-lock"></iframe>""",
    """        <div class="st-stage71"><iframe id="st-frame" title="Preview" sandbox="allow-scripts allow-modals allow-forms allow-popups allow-pointer-lock"></iframe></div>""")
# an error in the preview says which file and line, and takes you there
sub("    function send(t,m){try{parent.postMessage({__gbPreview:1,type:t,msg:String(m).slice(0,600)},'*');}catch(e){}}\n    window.onerror=function(m,s,l,c){send('error',m+'  (line '+l+':'+c+')');return false;};\n",
    "    function send(t,m,at){try{parent.postMessage({__gbPreview:1,type:t,msg:String(m).slice(0,600),at:at},'*');}catch(e){}}\n    window.onerror=function(m,s,l,c){send('error',m+'  (line '+l+':'+c+')',{l:l,c:c,s:String(s||'').slice(0,900)});return false;};\n")
sub("send('error','Unhandled promise rejection: '+((e.reason&&e.reason.message)||e.reason));});\n    ['log'",
    "var q=/about:srcdoc:(\\\\d+):(\\\\d+)/.exec(String((e.reason&&e.reason.stack)||''));send('error','Unhandled promise rejection: '+((e.reason&&e.reason.message)||e.reason),q?{l:+q[1],c:+q[2]}:null);});\n    ['log'")
sub("    const entry=Object.assign({},d,{type});\n    previewLogs.push(entry);if(type==='error')previewErrors.push(d.msg);",
    "    const entry=se71Place(Object.assign({},d,{type}));\n    previewLogs.push(entry);if(type==='error')previewErrors.push(entry.msg);")
sub("${cls==='error'?'✕ ':cls==='warn'?'⚠ ':'› '}${esc(l.msg)}</div>`;", "${cls==='error'?'✕ ':cls==='warn'?'⚠ ':'› '}${esc(l.msg)}${se71Tag(l.at71)}</div>`;")
sub("  safeSrcdoc54(f,composePreview(true));\n}\nfunction renderConsole(){", "  safeSrcdoc54(f,se71Doc(composePreview(true)));\n}\nfunction renderConsole(){")
# a fix that returns one file no longer throws the others away
sub("    if(Object.keys(files).length){WS.files=files;WS.entry=pickEntry(files);WS.active=WS.entry;wsSave();renderStudio();runPreview();toast('Applied fix');}",
    "    if(acc.finishReason==='length')toast('The answer was cut off at the length limit, so nothing was changed. Try again with another model.',5200);\n"
    "    else if(se71Usable(files)){const m71=se71Merge(WS.files,files,WS.entry);WS.files=m71.files;WS.entry=m71.entry;if(WS.files[WS.active]==null)WS.active=WS.entry;wsSave();renderStudio();runPreview();toast('Applied the fix to '+Object.keys(files).join(', ').slice(0,120)+'. The version before it is in History.',4200);}")
sub("  /* A textarea will not scroll a selection into view on its own. Line-height maths is the\n     only handle we have without a real editor component. */\n  const before=ta.value.slice(0,i).split('\\n').length;\n  const lh=parseFloat(getComputedStyle(ta).lineHeight)||16;\n  ta.scrollTop=Math.max(0,(before-6)*lh);\n",
    "  se71Reveal(i);   /* pass 71: counts wrapped lines too */\n")
sub("  if(fb)fb.onclick=()=>{STX.findOpen=!STX.findOpen;$('#stx-find').hidden=!STX.findOpen;\n    if(STX.findOpen)$('#stx-fq').focus();};", "  if(fb)fb.onclick=()=>se71Find(true);   /* pass 71: find sits with the editor, which on a phone is far above this panel */")
sub("""  if(!d.w){f.style.width='';f.style.margin='';f.style.maxWidth='';}
  else{f.style.width=d.w+'px';f.style.maxWidth='100%';f.style.margin='0 auto';}
""", "  dv71Apply(f,d.w);\n")
sub("  if(fs)fs.onclick=()=>{const f=$('#st-frame');\n    if(f&&f.requestFullscreen)f.requestFullscreen();else toast('Fullscreen unavailable here',2000);};", "  if(fs)fs.onclick=()=>full71($('.st-stage71'));")

sub("t.value=t.value.replace(/[ \\t]+$/gm,'');WS.files[WS.active]=t.value;wsSave();};", "t.value=t.value.replace(/[ \\t]+$/gm,'');WS.files[WS.active]=t.value;wsSave();se71Show();};")

# ── Creations: a saved copy is a copy
sub("    files:files||{},fileNames:Object.keys(files||{}),", "    files:Object.assign({},files),fileNames:Object.keys(files||{}),   /* pass 71: its own copy, or editing in Studio changed what was saved */")
sub("  host.innerHTML=list.length?list.map(c=>{\n    const t=PROJECT_TYPES[c.type]||PROJECT_TYPES.other;", "  host.innerHTML=list.length?list.slice(0,CR71.n).map(c=>{\n    const t=PROJECT_TYPES[c.type]||PROJECT_TYPES.other;")
sub("        <button class=\"btn ghost small\" data-crdel=\"${c.id}\">✕</button>\n      </div></div>`;}).join('')\n    :'<div class=\"card\"><p class=\"help\">Nothing here yet.",
    "        <button class=\"btn ghost small\" data-crname71=\"${c.id}\">Rename</button>\n        <button class=\"btn ghost small\" data-crdel=\"${c.id}\" aria-label=\"Delete\">✕</button>\n      </div></div>`;}).join('')+cr71More(list.length)\n    :CREATIONS.length?'<div class=\"card\"><p class=\"help\">Nothing matches that.</p></div>':'<div class=\"card\"><p class=\"help\">Nothing here yet.")
sub("  host.querySelectorAll('[data-crrun69]').forEach(", "  cr71Bind(host);\n  host.querySelectorAll('[data-crrun69]').forEach(")

# ── Artifacts
cut("    Object.keys(files).forEach(n=>{if(n===entry)return;const safe=n.replace(", "    return{html:(/\\.html?$/i.test(entry||'')?artFrame(html)", "    html=inline71(html,files,entry);\n")
sub("kind:Object.keys(c.files||{}).length>1?'app':'html',title:c.title", "kind:art71Kind(c.files),title:c.title")
sub("load:async()=>({content:(c.files||{})[c.entry]||'',files:c.files||{}})", "load:async()=>({content:art71First(c),files:c.files||{}})")
sub("<video class=\"art-img\" controls src=\"${esc(c)}\">", "<video class=\"art-img\" controls playsinline src=\"${esc(art71Media(c))}\">")
sub("<audio controls src=\"${esc(c)}\" style=\"width:100%\">", "<audio controls src=\"${esc(art71Media(c))}\" style=\"width:100%\">")
cut("    const ext={'model/gltf-binary':'glb'", "  const ext={widget:'oui'", "    return downloadBlob(as71Name(name,c),new Blob([u],{type:mime}));}\n")
sub("  return downloadBlob(name+'.'+ext,new Blob([c],{type:'text/plain'}));", "  return downloadBlob(art71Name(name,b.files,ext),new Blob([c],{type:'text/plain'}));")
sub("ART_OPEN=b.dataset.artOpen;artRender();artShow(all.find(x=>x.id===ART_OPEN));}", "ART_OPEN=b.dataset.artOpen;artRender();art71See();}")

# ── Launcher
sub("  const files=Object.assign({},LXCUR.files);\n  files['LAUNCHER.md']", "  const own71=lx71Assets(LXCUR.assets),files=Object.assign({},LXCUR.files,own71.files);\n  files['LAUNCHER.md']")
sub("""    (Object.keys(LXCUR.assets).length?'\\nBinary assets were inlined when this project was opened and '+
      'are not in this archive; the originals are in the folder or zip you opened.\\n':'');""",
    """    (Object.keys(own71.files).length?'- Pictures, sound and other assets: '+Object.keys(own71.files).length+'\\n':'')+
    (own71.linked?'\\n'+own71.linked+' asset(s) are links to the web and are not in this archive.\\n':'');""")
sub("""  LAUNCH.items=[item].concat((LAUNCH.items||[]).filter(x=>x.id!==item.id));
  LAUNCH.last=item.id;saveLaunch();
  await lxSave(item.id,{files:LXCUR.files,assets:LXCUR.assets,
    name:LXCUR.name,mode:LXCUR.mode,entry:LXCUR.entry});
""", """  /* pass 71: the files first. The entry was added and "Kept" was said whether or not they could be stored. */
  if(await lxSave(item.id,{files:LXCUR.files,assets:LXCUR.assets,
    name:LXCUR.name,mode:LXCUR.mode,entry:LXCUR.entry})===false)return toast('Could not keep this project: browser storage is full or off. Export it as a .zip instead.',5200);
  LAUNCH.items=[item].concat((LAUNCH.items||[]).filter(x=>x.id!==item.id));
  LAUNCH.last=item.id;saveLaunch();
""")
sub("  if(!req)return toast('Fullscreen is not available in this browser',2600);\n  req.call(el);\n}\n/* The popped-out window", "  if(!req)return full71(el);\n  req.call(el);\n}\n/* The popped-out window")
sub("    'iframe{position:fixed;inset:0;width:100%;height:100%;border:0;background:#fff}'+\n    '</style>", "    'iframe{position:fixed;inset:0;width:100%;height:100%;border:0;background:#fff}'+\n    '#bar.on{transform:none}@media(hover:none){#hot{height:20px}#bar{height:44px}button{min-height:36px}}'+\n    '</style>")
sub("      'document.getElementById(\"rl\").onclick=go;'+\n", "      'document.getElementById(\"rl\").onclick=go;'+\n      'var bar=document.getElementById(\"bar\"),show=function(){bar.classList.add(\"on\");clearTimeout(show.t);show.t=setTimeout(function(){bar.classList.remove(\"on\");},4000);};document.getElementById(\"hot\").onclick=show;if(window.matchMedia&&matchMedia(\"(hover:none)\").matches)show();'+\n")

# ── Create Studio
sub("const saveGenAssets=()=>store.set('genAssets',GEN_ASSETS.slice(0,200));", "const saveGenAssets=()=>store.set('genAssets',GEN_ASSETS.slice(0,500));")
sub("      messages:[{role:'user',content:prompt}],\n      extra:{modalities:genImageModalities(m.id)}},null,null,'gen:image');",
    "      messages:[{role:'user',content:gen71Ask(prompt,o.size||GENCFG.size)}],\n      extra:Object.assign({modalities:genImageModalities(m.id)},/^\\d{1,9}$/.test(o.seed||'')?{seed:+o.seed}:{})},null,o.signal||null,'gen:image');")
sub("      if(r&&r.error&&Object.keys(r).length===1)return{ok:false,error:String(r.error)};\n      return{ok:true,data:r};\n    }catch(e2)", "      if(r&&r.error&&Object.keys(r).length===1)return{ok:false,error:String(r.error&&r.error.message||r.error)};\n      return{ok:true,data:r};\n    }catch(e2)")
sub("  genJobUpdate(job.id,{state:'failed',error:err});", "  genJobUpdate(job.id,{state:'failed',error:err,ended:Date.now()});")
sub("  host.innerHTML=`\n    <div class=\"subnav\">${tabs.map(([k,l])=>\n      `<button class=\"subtab${GENTAB===k", "  gen71Shell(host,`\n    <div class=\"subnav\">${tabs.map(([k,l])=>\n      `<button class=\"subtab${GENTAB===k")
sub("${esc(l)}</button>`).join('')}</div>\n    <div id=\"gen-body\"></div>`;", "${esc(l)}</button>`).join('')}</div>`);")
sub("  const body=$('#gen-body');\n  ({image:genUiImage", "  const body=gen71Body();if(!body)return;\n  ({image:genUiImage")
sub("keys:genUiKeys}[GENTAB]||genUiImage)(body);\n}", "keys:genUiKeys}[GENTAB]||genUiImage)(body);gen71After(body);\n}")
cut("  $('#gen-run').onclick=async()=>{", "function genUiVideo(host){", "  $('#gen-run').onclick=gen71Run;\n}\n")
sub('<div id="gen-results" class="ds-ramp" style="margin-top:12px;flex-wrap:wrap;gap:8px"></div>', '<div id="gen-results"></div>')
sub('<textarea id="gen-prompt" rows="3" placeholder="Describe the image…"></textarea>', '<textarea id="gen-prompt" rows="3" aria-label="Describe the picture" placeholder="Describe the image…"></textarea>')
cut("    ${GEN_JOBS.length?`<div class=\"ds-audit\">${GEN_JOBS.slice(0,12).map(j=>", "  </div>`;\n  $('#gen-vmodel').onchange", "    <div id=\"gen-jobs71\"></div>\n")
sub("    out.innerHTML=res.ok?esc(res.note||'queued'):`<b style=\"color:var(--bad)\">${esc(res.error)}</b>`;\n    renderGenStudio();", "    out.innerHTML=res.ok?esc(res.note||'queued'):`<b style=\"color:var(--bad)\">${esc(res.error)}</b>`;\n    gen71Jobs();gen71Tick();")
cut("    ${GEN_ASSETS.length?`<div class=\"ds-audit\">${GEN_ASSETS.slice(0,60).map(a=>", "      :'<p class=\"help\">Nothing generated yet.</p>'}", "    ${GEN_ASSETS.length?gen71List()\n")
cut("  host.querySelectorAll('[data-dl]').forEach(b=>b.onclick=async()=>{\n    const body=await genAssetBody(b.dataset.dl);", "  host.querySelectorAll('[data-p3send]')", "")
cut("  host.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{\n    GEN_ASSETS=GEN_ASSETS.filter(", "function genUiKeys(host){", "}\n")
sub("go('gen');renderGenStudio();const i=$('#gen-prompt');if(i)i.value=String(p.data||'');", "go('gen');renderGenStudio();const i=$('#gen-prompt');if(i)i.value=String(p.data||'');draft71Set('gen-prompt',p.data);")

# ── Design Studio
sub("  await IDB.set('asset.'+id,{dataUrl:dataUrl||'',svg:svg||''});\n", "  /* pass 71: an entry for a picture that was never stored showed as \"missing\" for good, after \"Saved to Assets\" */\n  if(await IDB.set('asset.'+id,{dataUrl:dataUrl||'',svg:svg||''})===false)throw new Error('It could not be kept: browser storage is full or off. Download it instead.');\n")
sub("  $('#ds-gensave').onclick=async()=>{\n    await assetAdd({kind:'svg',name:DESIGN.gen+'-'+DESIGN.genSeed+'.svg',svg:DS_SVG,\n      meta:{gen:DESIGN.gen,seed:DESIGN.genSeed}});\n    toast('Saved to assets');};",
    "  $('#ds-gensave').onclick=async()=>{\n    try{await assetAdd({kind:'svg',name:DESIGN.gen+'-'+DESIGN.genSeed+'.svg',svg:DS_SVG,\n      meta:{gen:DESIGN.gen,seed:DESIGN.genSeed}});\n    toast('Saved to assets');}catch(e){toast(e.message,4000);}};")
sub("  const host=$('#ds-panel');if(!host)return;\n  ({palette:dsPalette", "  const host=$('#ds-panel');if(!host)return;draft71Take(host);\n  ({palette:dsPalette")
sub("    [DESIGN.panel]||dsPalette)(host);\n}", "    [DESIGN.panel]||dsPalette)(host);draft71Put(host);full71Tidy();\n}")
sub("  GO57++;\n", "  GO57++;full71Off();   /* pass 73: a full screen canvas or preview closes when you go elsewhere; the tab bar used to stay hidden */\n")
# a colour picker or a slider stays in your hand while you move it
sub("  $('#ds-seed').oninput=e=>set(e.target.value);\n", "  $('#ds-seed').oninput=e=>{const v=e.target.value;if(!hexToRgb(v))return;DESIGN.seed=v;saveDesign();$('#ds-seedhex').value=v;const r=host.querySelector('.ds-ramp');   /* pass 71: the page is rebuilt when you let go */\n    if(r)r.innerHTML=tokensBuild().ramp.map(s=>`<i style=\"background:${s.hex};color:${s.l>0.6?'#000':'#fff'}\" data-tone=\"${s.hex}\">${s.tone}</i>`).join('');};\n  $('#ds-seed').onchange=e=>set(e.target.value);\n")
sub("  $('#ds-radius').oninput=e=>{DESIGN.radius=+e.target.value;re();};\n", "  $('#ds-radius').oninput=e=>{DESIGN.radius=+e.target.value;saveDesign();text44(e.target.nextElementSibling,DESIGN.radius+'px');};\n  $('#ds-radius').onchange=re;\n")
cut("  const cards=await Promise.all(ASSET_INDEX.slice(0,60).map(async a=>{", "function initDesign(){", "  as71Design(grid);\n}\n\n")
sub("      if(im.ok)await assetAdd({kind:'comfy',name:ref.filename,dataUrl:im.dataUrl,meta:{custom:true}});}", "      if(im.ok)try{await assetAdd({kind:'comfy',name:ref.filename,dataUrl:im.dataUrl,meta:{custom:true}});}catch(e){msg.innerHTML='<b style=\"color:var(--bad)\">'+esc(e.message)+'</b>';return;}}")
# Paint
sub("  try{DSP_UNDO.push(c.toDataURL('image/png'));}catch(_){}\n", "  try{DSP_UNDO.push(pt71Copy(c));}catch(_){}\n", 2)
sub("  try{DSP_REDO.push(c.toDataURL('image/png'));}catch(_){}\n", "  try{DSP_REDO.push(pt71Copy(c));}catch(_){}\n")
sub("  if(DSP_UNDO.length>18)DSP_UNDO.shift();\n  DSP_REDO.length=0;\n", "  while(DSP_UNDO.length>pt71Deep(c.width*c.height))DSP_UNDO.shift();\n  DSP_REDO.length=0;pt71Dirty();\n")
sub("  const c=$('#dsp-canvas');if(!c||!url)return;\n  const img=new Image();", "  const c=$('#dsp-canvas');if(!c||!url)return;\n  if(typeof url!=='string')return pt71Put(url);\n  const img=new Image();")
sub("""      <button class="btn ghost small" id="dsp-undo">↶</button>
      <button class="btn ghost small" id="dsp-redo">↷</button>
      <button class="btn ghost small" id="dsp-clear">Clear</button>
    </div>
""", """      <span class="mini" id="dsp-tool71" role="status"></span>
      <button class="btn ghost small" id="dsp-undo" aria-label="Undo">↶</button>
      <button class="btn ghost small" id="dsp-redo" aria-label="Redo">↷</button>
      <button class="btn ghost small" id="dsp-clear">Clear</button>
      <select id="dsp-dim71" aria-label="Canvas size"></select>
      <button class="btn ghost small" id="dsp-big71">Full screen</button>
    </div>
""")
sub("      editor and is already wired in.</p>\n    <div class=\"dsp-bar\">\n      ${DSP_TOOLS", "      editor and is already wired in.</p>\n    <p class=\"help\">Your painting is kept in this browser, also when you close it. An Apple Pencil draws thinner or thicker with pressure, and a resting palm draws nothing. Tap with two fingers to undo.</p>\n    <div class=\"dsp-bar\">\n      ${DSP_TOOLS")
cut("  const c=$('#dsp-canvas');\n  DSP_CTX=c.getContext('2d',{willReadFrequently:true});", "  const send=$('#dsp-send');", "  const c=pt71Canvas();\n")
cut("  c.addEventListener('pointerdown',ev=>{\n    const p=dspPos(ev);\n    if(DSP.tool==='pick'){", "  const png=$('#dsp-png');", "  pt71Panel();\n")
sub("  if(png)png.onclick=()=>{const a=document.createElement('a');\n    a.href=c.toDataURL('image/png');a.download='painting.png';a.click();};", "  if(png)png.onclick=()=>{try{downloadBlob('painting.png',as71Blob(c.toDataURL('image/png')));}catch(e){toast('Could not make a PNG: '+(e&&e.message||e),4000);}};")
# Vector
sub("""font-size="${s.size||28}" fill="${esc(s.fill)}">${esc(s.text||'')}</text>`;
    return '';""", """font-size="${s.size||28}" fill="${esc(s.fill)}">${esc(s.text||'')}</text>`;
    if(s.t==='path')return `<path d="${vx71D(s.p)}" ${a} stroke-linecap="round" stroke-linejoin="round"/>`;
    return '';""")
sub("""    <div class="dsp-bar">
      <button class="btn ghost small" data-dsvadd="rect">""", """    <div class="dsp-bar">
      <button class="btn ghost small" data-vx71="select">Select and move</button>
      <button class="btn ghost small" data-vx71="draw">Draw</button>
      <button class="btn ghost small" data-dsvadd="rect">""")
sub("""      <button class="btn ghost small" id="dsv-del">Delete</button>
""", """      <button class="btn ghost small" id="dsv-undo71">Undo</button>
      <button class="btn ghost small" id="dsv-redo71">Redo</button>
      <button class="btn ghost small" id="dsv-edit71" hidden>Edit text</button>
      <button class="btn ghost small" id="dsv-dup71">Duplicate</button>
      <button class="btn ghost small" id="dsv-up71">Forward</button>
      <button class="btn ghost small" id="dsv-down71">Back</button>
      <button class="btn ghost small" id="dsv-del">Delete</button>
""")
sub("""      <button class="btn ghost small" id="dsv-clear">Clear</button>
    </div>""", """      <button class="btn ghost small" id="dsv-clear">Clear</button>
      <button class="btn ghost small" id="dsv-big71">Full screen</button>
    </div>""")
sub("""    <p class="help" style="margin-top:6px">${(DSV.shapes||[]).length} shape(s)${DSV.sel>=0?' · #'+(DSV.sel+1)+' selected':' · click a shape to select it'}</p>""", """    <p class="help" style="margin-top:6px" id="dsv-help71"></p>""")
sub("""      <button class="btn small" id="dsv-dl">⬇ SVG</button>
""", """      <button class="btn small" id="dsv-dl">⬇ SVG</button>
      <button class="btn ghost small" id="dsv-png71">⬇ PNG</button>
""")
sub("connMenu(connMake('image',dsvSvg(),'Vector drawing','design'))", "connMenu(connLive69('image',()=>dsvSvg(),'Vector drawing','design'))")
sub("    const t=b.dataset.dsvadd;\n", "    const t=b.dataset.dsvadd;vx71Snap();VX71.tool='select';\n")
sub("  const rerender=()=>{saveDsv();dsVector(host);};\n", "  const rerender=()=>{saveDsv();vx71Pick(DSV.sel);vx71Live();};   /* pass 73: rebuilding the panel closed the full screen and left the tab bar hidden */\n")
cut("  const f=$('#dsv-fill');if(f)f.oninput=()=>{DSV.fill=f.value;", "  const dl=$('#dsv-dl');", "  vx71Bind();\n")
sub("downloadText(dsvSvg(),'drawing.svg','image/svg+xml')", "downloadText('drawing.svg',dsvSvg(),'image/svg+xml')")
# Sites
sub("let DSS={target:'html',kind:'landing page',brief:'',out:''};", "let DSS=Object.assign({target:'html',kind:'landing page',brief:'',out:''},store.get('dss71',{}));   /* pass 71: kept, with what was built */")
sub("  const ts=$('#dss-target');if(ts)ts.onchange=()=>{DSS.target=ts.value;dsSites(host);};\n  const ks=$('#dss-kind');if(ks)ks.onchange=()=>{DSS.kind=ks.value;};\n  const br=$('#dss-brief');if(br)br.oninput=()=>{DSS.brief=br.value;};\n",
    "  const ts=$('#dss-target');if(ts)ts.onchange=()=>{DSS.target=ts.value;dss71Save();dsSites(host);};\n  const ks=$('#dss-kind');if(ks)ks.onchange=()=>{DSS.kind=ks.value;dss71Save();};\n  const br=$('#dss-brief');if(br){br.oninput=()=>{DSS.brief=br.value;};br.onchange=dss71Save;}\n")
cut("  if(go2)go2.onclick=async()=>{\n    const brief=($('#dss-brief').value||'').trim();", "/* ── Your own 3D assets, and a console", "  if(go2)go2.onclick=()=>dss71Build(t);\n  dss71Show();\n}\n\n")
# the backup carries the painting
sub("const keys=[ED3_KEPT69,ED3_AT69].concat(", "const keys=[ED3_KEPT69,ED3_AT69,PT71_KEY].concat(")

CASE_TEXT = part('cases71.js') if (d/'cases71.js').exists() else ''
if CASE_TEXT: before(CASES, CASE_TEXT)
SAB_TEXT = part('sab71.js') if (d/'sab71.js').exists() else ''
if SAB_TEXT: after(SAB, SAB_TEXT)
if (d/'exports.txt').exists(): sub("    tk71Dark,tk71Twin,", "    " + part('exports.txt').strip() + ",\n    tk71Dark,tk71Twin,")
