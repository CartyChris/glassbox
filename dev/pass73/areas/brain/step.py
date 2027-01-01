import re
def line(a,b,n=1): sub(a,b,n)
def body(start,end,new):
    """replace everything from `start` up to (not including) `end`, each found exactly once after the other"""
    global s
    assert s.count(start)==1,(s.count(start),start[:120])
    i=s.index(start);j=s.index(end,i);s=s[:i]+new+s[j:]
before(MODULE,part('brain71.js')+'\n'+part('office71.js')+'\n')
before('</head>\n<body>\n<div id="app">\n  <!-- 2,656 focusable', part('brain71.css'))   # STYLE_END is in the page five times

# ── storage of the notes
line("""  const saved=await IDB.get(brainKey(),null);
  if(saved)BRAIN=""","""  const saved=await brain71Load();   /* pass 71: a read that fails is not an empty Brain */
  if(saved)BRAIN=""")
line("const brainSave=()=>IDB.set(brainKey(),BRAIN);","const brainSave=()=>brain71Save();   // pass 71: merges what another window saved, and never writes over notes it could not read")
line("  const doc={id:uid(),name:name||'note',file:brainSlug(name)+'.md',kind:","  const doc={id:uid(),name:name||'note',file:'',kind:")
line("""  if(BRAIN.docs.length>500)BRAIN.docs.length=500;
  await brainSave();
  await brainFlush([doc]);
  return doc;""","""  brain71Fix(BRAIN.docs);await brain71Room();
  await brainSave();
  {const f=await brainFlush([doc]);if(!f.ok)toast('Saved in the app, but not to your folder: '+f.err,5000);}
  return doc;""")
line("async function brainZip(){\n  const files={};","async function brainZip(){\n  const files={};brain71Fix(BRAIN.docs);")
line("    BRAIN.docs=BRAIN.docs.filter(d=>!(d.expires&&d.expires<now));\n","    BRAIN.docs=BRAIN.docs.filter(d=>!(d.expires&&d.expires<now));bin71Put(dead,'Expired');\n")
line("    if(t.length<12||/^#{1,6}\\s/.test(line))return;\n    out.push({text:t,doc:doc.name,kind:doc.kind,pinned:/\\bnever\\b|\\balways\\b|\\bmust\\b|invariant/i.test(t)});",
     "    if((t.length<12&&!/[^\\u0000-\\u007f]/.test(t))||t.length<2||/^#{1,6}\\s/.test(line))return;\n    piece71(t).forEach(p=>out.push({text:p,doc:doc.name,kind:doc.kind,pinned:/\\bnever\\b|\\balways\\b|\\bmust\\b|invariant/i.test(p)}));")
line("  return (String(s||'').toLowerCase().match(/[a-z0-9]{3,}/g)||[]).filter(w=>!BM_STOP.has(w));","  return (String(s||'').toLowerCase().match(/[a-z0-9]{3,}/g)||[]).filter(w=>!BM_STOP.has(w)).concat(bm71More(s));")
line("    if(used+line.length>max)break;\n    picked.push(line);used+=line.length;\n    if(b.doc","    if(used+line.length>max)continue;   /* pass 71: one long line no longer ends the list */\n    picked.push(line);used+=line.length;\n    if(b.doc")
line("  const usedDocs=pickedDocs;\n","  const usedDocs=pickedDocs;brain71Used(usedDocs,taskText);\n")
body("function brainFind(q,limit){","async function brainAsk(q,opts){","/* pass 71: words, not pieces of words; two-letter words, accents, endings and other alphabets; rare words first. */\nfunction brainFind(q,limit){return find71Notes(q,brainLive(),limit);}\n")
line("    /* An answered question is brain activity too,","    brain71Used(hits.map(h=>h.doc.name),q);\n    /* An answered question is brain activity too,")

# a restored Brain is the one in memory too: the next save merged the old one back into it
line("    if(!bok)failed.push('brain');\n  }\n","    if(!bok)failed.push('brain');else await brainLoad();\n  }\n")
if "  await brain(home,b.brain);\n" in s:line("  await brain(home,b.brain);\n","  await brain(home,b.brain);if(b.brain&&home===ACTIVE_PROJECT)await brainLoad();\n")
line("  try{IDB.set(brainKey(pid),null);}catch(e){}","  try{IDB.set(brainKey(pid),null);IDB.set('brainbin71::'+pid,null);IDB.set('brainmore71::'+pid,null);}catch(e){}")
if "|ed3-scene69(-at)?)$/;" in s:line("|ed3-scene69(-at)?)$/;","|office-drafts71|writer-versions71|ed3-scene69(-at)?)$/;")   # what Office keeps goes into a backup
# ── import
line("      if(m)meta[m[1].toLowerCase()]=m[2].trim();});\n    body=body.slice(fm[0].length);",
     "      if(m)meta[m[1].toLowerCase()]=m[2].trim().replace(/^(['\"])([\\s\\S]*)\\1$/,'$2');});\n    {const l=/^tags:[ \\t]*\\r?\\n((?:[ \\t]*-[ \\t]*.+(?:\\r?\\n|$))+)/im.exec(fm[1]);if(l)meta.tags=l[1].split(/\\r?\\n/).map(t=>t.replace(/^\\s*-\\s*/,'').trim().replace(/^['\"]|['\"]$/g,'').replace(/\\s+/g,'-')).filter(Boolean).join(', ');}\n    body=body.slice(fm[0].length);")
line("  let name=path.split('/').pop().replace(/\\.md$/i,'');","  let name=path.split('/').pop().replace(/\\.(md|markdown|txt)$/i,'');")
line("  return{name,title:title&&title.toLowerCase()!==name.toLowerCase()?title:'',","  const own=meta.name&&meta.kind&&meta.created&&!isNaN(Date.parse(meta.created));if(own)name=meta.name;   /* pass 71: a note this app exported comes back as itself */\n  return{name,kind:own?meta.kind:'',ts:own?new Date(meta.created).toISOString():'',source:own&&meta.source||'',title:title&&title.toLowerCase()!==name.toLowerCase()?title:'',")
line("  const md=files.filter(f=>/\\.md$/i.test(f.path)&&!BRAIN_SKIP.test(f.path));","  const md=files.filter(f=>/\\.(md|markdown|txt)$/i.test(f.path)&&!BRAIN_SKIP.test(f.path)&&!/^# Glassbox Jet Brain\\r?\\n/.test(f.text||''));")
line("    skipped:files.filter(f=>/\\.md$/i.test(f.path)).length-md.length,","    skipped:files.filter(f=>/\\.(md|markdown|txt)$/i.test(f.path)).length-md.length,")
body("async function brainImportDocs(scan,opts){","/* ── Frontier analysis of the brain and graph","""async function brainImportDocs(scan,opts){
  const o=opts||{},p=brain71Plan(scan.docs,BRAIN.docs,o);
  /* pass 71: overwriting keeps the old text, all notes are stored in one go, and everything left out is named */
  let merged=0;
  if(p.over.length){
    await bin71Put(p.over.map(x=>x.old),'Replaced by an import');
    p.over.forEach(({old,d})=>{old.body=d.body;old.tags=d.tags;old.source=scan.format.id;old.upd71=Date.now();merged++;});
  }
  const r=await brain71Many(p.add.map(d=>({name:d.name,body:d.body,kind:o.kind||d.kind||'reference',ts:d.ts||'',
    tags:(d.tags||[]).concat(d.kind?[]:[scan.format.id]),source:d.kind?d.source:scan.format.name+':'+d.path+(d.title?' — '+d.title:'')})));
  if(merged&&!p.add.length&&await brainSave()===false)r.failed=merged;
  if(merged)await brainFlush(p.over.map(x=>x.old));
  netLog&&netLog('brain',`imported ${r.added} note(s) from ${scan.format.name}`);
  return{ok:!r.failed,added:r.added,merged,format:scan.format.name,same:p.same.length,kept:p.kept,empty:p.empty,full:r.full,failed:r.failed,disk:r.disk};
}
""")
line("          <input type=\"file\" id=\"bi-files\" webkitdirectory directory multiple style=\"flex:1;min-width:210px\" aria-label=\"Folder to import\">",
     "          <label class=\"field\" style=\"flex:1 1 210px;min-width:0\">A folder<input type=\"file\" id=\"bi-files\" webkitdirectory directory multiple aria-label=\"Folder to import\"></label>\n          <label class=\"field\" style=\"flex:1 1 210px;min-width:0\">Or files, or one zip (on iPhone)<input type=\"file\" id=\"bi-one71\" multiple accept=\".md,.markdown,.txt,.zip,text/plain,text/markdown,application/zip\" aria-label=\"Notes or a zip of notes to import\"></label>")
body("    const inp=$('#bi-files');\n    const list=[...(inp.files||[])];","    BI_SCAN=brainScan(files);","""    const list=[...(($('#bi-files')||{}).files||[]),...(($('#bi-one71')||{}).files||[])];
    if(!list.length)return toast('Choose a folder, some files or a zip first',2600);
    sc.disabled=true;$('#bi-import').disabled=true;$('#bi-out').innerHTML='<p class="help">Reading…</p>';
    const got=await import71Read(list),files=got.files;
""")
line("    BI_SCAN=brainScan(files);","    BI_SCAN=brainScan(files);BI_SCAN.bad=got.bad;BI_SCAN.left=got.left;")
line("""    const r=await brainImportDocs(BI_SCAN,{overwrite:$('#bi-over').checked});
    $('#bi-import').disabled=false;
    toast(`${r.added} note(s) imported${r.merged?`, ${r.merged} updated`:''}`,3600);""","""    const r=await brainImportDocs(BI_SCAN,{overwrite:$('#bi-over').checked});
    $('#bi-import').disabled=false;r.bad=BI_SCAN.bad;r.left=BI_SCAN.left;
    const said=import71Says(r);toast(said[0]+(said.length>1?' Some were left out. See below.':''),3600);
    $('#bi-out').innerHTML='<div class="am-tool hero" role="status">'+said.map((t,i)=>i?'<p style="margin:6px 0 0">'+esc(t)+'</p>':'<b>'+esc(t)+'</b>').join('')+'</div>';""")
# the other two importers store in one go too
line("  for(const m of made){try{await brainAdd(m);added++;}catch(_){failed++;}}\n  return{ok:failed===0,added,failed,skipped:skipped.length,","  {const r=await brain71Many(made);added=r.added;failed=r.failed+r.full;}\n  return{ok:failed===0,added,failed,skipped:skipped.length,")
line("  for(const m of made){try{await brainAdd(m);added++;}catch(_){failed++;}}\n  return{ok:failed===0,added,failed,scanned:","  {const r=await brain71Many(made);added=r.added;failed=r.failed+r.full;}\n  return{ok:failed===0,added,failed,left,scanned:")
line("  const made=[];\n  files.forEach(f=>{\n    const name=f.path.split","  const made=[],left=[];\n  files.forEach(f=>{\n    const name=f.path.split")
line("    if(!f.text.trim()||f.text.trim().length<(opts.minChars||24))return;\n    if(brainLive().some(d=>String(d.name).toLowerCase()===name.toLowerCase()))return;","    if(!f.text.trim()||f.text.trim().length<(opts.minChars||24)){left.push(name+' (almost empty)');return;}\n    if(made.concat(brainLive()).some(d=>String(d.name).toLowerCase()===name.toLowerCase())){left.push(name+' (you have a note with this name)');return;}")
line("        if(f.size>400000)continue;                  // a 400KB note is a document dump","        if(f.size>400000){big71.push(name+' (over 400 KB)');continue;}                  // a 400KB note is a document dump")
line("  const files=[];\n  const walk=async(h,prefix,depth)=>{","  const files=[],big71=[];\n  const walk=async(h,prefix,depth)=>{")
line("    made.push({name,body:f.text.trim(),kind:'reference',tags:['imported'],source:dir.name+'/'+f.path});\n  });","    made.push({name,body:f.text.trim(),kind:'reference',tags:['imported'],source:dir.name+'/'+f.path});\n  });\n  left.push(...big71);")
line("  if(opts.dryRun)return{ok:true,dryRun:true,would:made.length,scanned:files.length,","  if(opts.dryRun)return{ok:true,dryRun:true,left,would:made.length,scanned:files.length,")
line("${r.scanned} scanned, from ${esc(r.folder||'')}.`+","${r.scanned} scanned, from ${esc(r.folder||'')}.`+(r.left&&r.left.length?' Left out: '+esc(r.left.slice(0,6).join(', '))+(r.left.length>6?' and '+(r.left.length-6)+' more':'')+'.':'')+")
line("could not be written — storage is full.</b>`","could not be stored: the Brain or browser storage is full.</b>`",2)

# ── the lists of notes
line("""      <label class="chip ${d.on?'on':''}"><input type="checkbox" ${d.on?'checked':''} data-bon="${i}" style="margin:0"> active</label>""","""      <label class="chip ${d.on?'on':''}"><input type="checkbox" ${d.on?'checked':''} data-bon="${esc(d.id)}" style="margin:0"> active</label>""")
line("""      <button class="btn ghost small" data-bview="${i}">view</button>
      <button class="btn ghost small" data-bdel="${i}">✕</button>""","""      <button class="btn ghost small" data-bview="${esc(d.id)}">Open</button>
      <button class="btn ghost small" data-bdel="${esc(d.id)}" aria-label="Delete ${esc(d.name)}">✕</button>""")
body("  el.querySelectorAll('[data-bon]').forEach(c=>c.onchange=async()=>{","/* ---------- source ---------- */","""  /* pass 71: by id. The list moves while it is on screen, and a position then meant another note. */
  el.querySelectorAll('[data-bon]').forEach(c=>c.onchange=async()=>{
    const d=BRAIN.docs.find(x=>x.id===c.dataset.bon);if(!d)return renderBrainList();
    d.on=c.checked;d.on71=Date.now();await brainSave();renderBrainList();renderBrainStatus();});
  el.querySelectorAll('[data-bview]').forEach(b=>b.onclick=()=>note71(b.dataset.bview));
  el.querySelectorAll('[data-bdel]').forEach(b=>b.onclick=()=>brain71Drop([b.dataset.bdel]));
}
""")
line("""  $('#brain-clear').onclick=async()=>{if(!confirm('Delete every note? Export first if you want to keep them.'))return;
    BRAIN.docs=[];await brainSave();renderBrainList();renderBrainStatus();};""","""  $('#brain-clear').onclick=async()=>{const n=BRAIN.docs.length;if(!n)return toast('There are no notes');if(!confirm('Delete all '+n+' notes? They stay in Recently deleted until you empty it.'))return;
    await brain71Drop(BRAIN.docs.map(d=>d.id),'Clear all');};""")
line("""            <button class="btn ghost small" id="brain-clear">Clear all</button>""","""            <button class="btn ghost small" id="brain-clear">Clear all</button>
            <button class="btn ghost small" id="brain-bin71">Recently deleted</button>""")
line("  $('#brain-new').onclick=()=>openModal(`<h3 style=\"margin-top:0\">Write a note</h3>","  if($('#brain-bin71'))$('#brain-bin71').onclick=()=>bin71Show();\n  $('#brain-new').onclick=()=>{openModal(`<h3 style=\"margin-top:0\">Write a note</h3>")
line("""    <button class="btn good" id="nb-save" style="margin-top:10px">Save note</button>`);""","""    <button class="btn good" id="nb-save" style="margin-top:10px">Save note</button>`);draft71Fill();};""")
line("""      const n=$('#nb-name').value.trim();if(!n)return toast('Give it a title');
      await brainAdd({name:n,kind:$('#nb-kind').value,body:$('#nb-body').value});
      closeModal();renderBrainList();renderBrainStatus();renderBrainMap();toast('Note saved');}""","""      const n=$('#nb-name').value.trim();if(!n)return toast('Give it a title');
      e.target.disabled=true;   /* pass 71: a second tap made a second note */
      await brainAdd({name:n,kind:$('#nb-kind').value,body:$('#nb-body').value});
      draft71('new',null);closeModal();brain71Draw();if(currentView()==='forge')renderBrainMap();toast('Note saved');}""")
line("""        <div id="bc-docs"></div>
      </div>""","""        <div class="bc71-bar"><input type="search" id="bc-q71" placeholder="Find a note" aria-label="Find a note"><button class="btn" id="bc-new71">Write a note</button></div>
        <div class="row" style="gap:8px;margin-bottom:8px"><span class="help" id="bc-count71" style="flex:1"></span><button class="btn ghost small" id="bc-zip71">Export zip</button><button class="btn ghost small" id="bc-bin71">Recently deleted</button></div>
        <div class="am-tool" id="bc-off71" hidden>Your notes are kept but not used in answers yet. <button class="btn small" id="bc-on71">Use them</button></div>
        <div id="bc-notes71"></div>
        <details class="dd"><summary>Status, agents and expiry of each note</summary><div class="ddb" id="bc-docs" style="overflow-x:auto"></div></details>
      </div>""")
line("      <tbody>${docs.slice(0,60).map(brainDocRow).join('')}</tbody></table>`","      <tbody>${docs.slice(0,60).map(brainDocRow).join('')}</tbody></table>${docs.length>60?'<p class=\"help\">Showing the newest 60 of '+docs.length+'.</p>':''}`")
line("  const docs=brainLive();\n  el.innerHTML=docs.length\n    ?`<table class=\"tbl\"><thead><tr><th>Note</th><th>Kind</th>","  const docs=brainLive();brain71Console(docs);\n  el.innerHTML=docs.length\n    ?`<table class=\"tbl\"><thead><tr><th>Note</th><th>Kind</th>")
line("  renderBrainConsole();\n}\n\n/* ═══════════════════ OPS CONSOLE","  brain71Init();\n  renderBrainConsole();\n}\n\n/* ═══════════════════ OPS CONSOLE")
line("""      ?hits.map(h=>`<div class="card" style="margin:6px 0;padding:8px">
          <b>${esc(h.doc.name)}</b> <span class="muted mini">${esc(h.doc.kind||'note')}</span>
          <div class="mini" style="margin-top:4px;white-space:pre-wrap">${esc(String(h.doc.body).slice(0,320))}</div></div>`).join('')""","""      ?notes71Rows(hits.map(h=>h.doc),10)""")
line("""read: ${r.hits.map(h=>esc(h.doc.name)).join(' · ')}</div>`:'');""","""Read: ${r.hits.map(h=>`<button type="button" class="n71-c" data-note71="${esc(h.doc.id)}">${esc(cut71(h.doc.name,40))}</button>`).join(' ')}</div>`:'');""")

# ── notes used in an answer, and chosen for the question that was asked
line("    const b=brainBlock(sm52Small(cfg.model)?1500:8000,(achat()&&achat().msgs.slice(-1)[0]||{}).content||'');add(b,1);","    const b=brainBlock(sm52Small(cfg.model)?1500:8000,asked71(achat()));add(b,1);notes71Mark(achat(),b);   /* pass 71: the last message is the empty answer, not the question */")
line("  add(harnessNotes((achat()&&achat().msgs.slice(-1)[0]||{}).content||''),1);","  add(harnessNotes(asked71(achat())),1);")
line("${cites40HTML(m.meta)}${foot}","${cites40HTML(m.meta)}${notes71HTML(m)}${foot}")

# ── search
body("function omniSearch(q,limit){","/* ═══════════════════ 4. RUN NOTIFICATIONS","/* pass 71: every word in any order, best match first, each kind gets a place, and creations are found by their title. */\nfunction omniSearch(q,limit){return omni71(q,limit);}\n\n")
body("  if(!q)return 1;\n  const t=text.toLowerCase();","  return 1;\n}\nlet PAL=null;","""  if(!q)return 1;
  const t=fold71(text);q=fold71(q).trim();if(!q)return 1;
  const at=t.indexOf(q);if(at>=0)return Math.max(12,100-at)+(at===0||/[^\\p{L}\\p{N}]/u.test(t[at-1])?6:0);
  const ws=q.split(/\\s+/);if(ws.length>1&&ws.every(w=>t.includes(w)))return 40+ws.filter(w=>new RegExp('(^|[^\\\\p{L}\\\\p{N}])'+w.replace(/[.*+?^${}()|[\\]\\\\]/g,'\\\\$&'),'u').test(t)).length;
  let i=0;for(const ch of q){i=t.indexOf(ch,i);if(i<0)return 0;i++;}
""")
body("    shown=items.map(it=>({it,s:palScore(term,it.title+' '+(it.sub||''))}))","    if(sel>=shown.length)","""    /* Content too — the old 🔎 search lived in a second box; one place to look is the point. */
    let found=[];if(term.length>=2||/[^\\u0000-\\u007f]/.test(term)){try{found=omniSearch(term,16).map(r=>({kind:r.kind,title:r.title,sub:r.sub||'',run:()=>open71(r)}));}catch(e){console.warn('[search]',e);}}
    shown=palList71(items,term,found);
""")
line("""    $('#omni-out').innerHTML=res.length
      ?res.map((r,i)=>`<button class="omni-row" data-go="${esc(r.go)}">""","""    initOmni.res71=res;
    $('#omni-out').innerHTML=res.length
      ?res.map((r,i)=>`<button class="omni-row" data-go="${esc(r.go)}" data-i71="${i}">""")
line("    omniClose();go(b.dataset.go);};","    omniClose();open71((initOmni.res71||[])[+b.dataset.i71]||{go:b.dataset.go});};")
line("e.key.toLowerCase()==='k'){e.preventDefault();omniOpen();}","e.key.toLowerCase()==='k'&&!e.defaultPrevented){e.preventDefault();omniOpen();}   /* pass 71: the search window above already answered this key; both used to open */")

# ── library
line("    const p=parseSkillMd(raw,$('#sk-name').value||'skill');\n    const rec={name:$('#sk-name').value.trim()||p.name,desc:p.desc,body:p.body||raw,on:s.on!==false};","    const rec=skill71Keep(idx==null?null:s,$('#sk-name').value,raw);")
line("    if(idx==null)SKILLS.push(rec);else SKILLS[idx]=rec;","    if(idx==null)SKILLS.push(rec);else{const i=SKILLS.indexOf(s);if(i<0)SKILLS.push(rec);else SKILLS[i]=rec;}")
line("    d.querySelector('[data-del]').onclick=()=>{SKILLS.splice(i,1);saveSkills();renderSkills();};","    d.querySelector('[data-del]').onclick=()=>gone71(()=>SKILLS,SKILLS.indexOf(s),saveSkills,renderSkills,'skill');")
line("    d.querySelector('[data-del]').onclick=()=>{PROMPTS.splice(i,1);savePrompts();renderPrompts();};","    d.querySelector('[data-del]').onclick=()=>gone71(()=>PROMPTS,PROMPTS.indexOf(p),savePrompts,renderPrompts,'prompt');")
line("b.onclick=()=>{store.set('lib',store.get('lib',[]).filter(x=>x.id!==b.dataset.dl));renderLibrary();});","b.onclick=()=>{let l=store.get('lib',[]);const i=l.findIndex(x=>x.id===b.dataset.dl);gone71(()=>l=store.get('lib',[]),i,()=>store.set('lib',l),renderLibrary,'preset');});")
line("    const files=[...e.target.files];\n    for(const f of files){\n      const txt=await f.text();","    const files=[...e.target.files],did71={new:0,updated:0,same:0};\n    for(const f of files){\n      const txt=await f.text();")
line("      SKILLS.push({name:p.name,desc:p.desc,body:p.body||txt,on:true});\n","      if((p.body||txt).trim())did71[skill71Put({name:p.name,desc:p.desc,body:p.body||txt,on:true})]++;\n")
line("    toast(`${files.length} skill(s) added`);","    toast([did71.new&&did71.new+(did71.new===1?' skill added':' skills added'),did71.updated&&did71.updated+' updated',did71.same&&did71.same+' already here'].filter(Boolean).join(', ')||'Those files are empty',3000);")

# ── files named after their own contents
line("const X=s=>String(s==null?'':s).replace(/[&<>\"']/g,","const X=s=>String(s==null?'':s).replace(/[\\u0000-\\u0008\\u000b\\u000c\\u000e-\\u001f\\ufffe\\uffff]/g,'').replace(/[&<>\"']/g,")
line("    lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);\n","    lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);if(nb.length!==name.length)lv.setUint16(6,0x0800,true);   // pass 71: this name is UTF-8\n",2)
line("    cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);\n","    cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);if(nb.length!==name.length)cv.setUint16(8,0x0800,true);\n",2)

# ── Office files
body("async function officeDocx(doc){","/* ── Excel ","async function officeDocx(doc){return await makeZip(docx71(doc));}   // pass 71: real lists, styles, tables and links\n")
body("async function officeXlsx(book){","/* ── PowerPoint ","async function officeXlsx(book){return await makeZip(xlsx71(book));}   // pass 71: live formulas, number formats, every sheet\n")
body("async function officePptx(deck){","const OFFICE_KINDS={","async function officePptx(deck){return await makeZip(pptx71(deck));}   // pass 71: with the master and layout PowerPoint asks for\n")
line("  return K.build(doc);\n}","  return K.build(office71Doc(kind,doc,/-(US|CA|MX|PH)$/i.test(navigator.language||'')));\n}")
line("  $('#of-dl').onclick=()=>{\n    if(!OFFICE.doc)return;\n    try{\n      const blob=officeBuild(","  $('#of-dl').onclick=async()=>{\n    if(!OFFICE.doc)return;\n    try{\n      const blob=await officeBuild(")
line("    const blob=K.build(j);\n    return{ok:true,blob,doc:j,","    const blob=await K.build(office71Doc(kind,j));\n    return{ok:true,blob,doc:j,")
line("    OFFICE.revs=[];OFFICE.rev=-1;\n    officePush(r.doc,'generated');","    officePush(r.doc,'generated');   /* pass 71: Undo still reaches the draft before */")
line("""    OFFICE.kind=kindSel.value;
    // Documents of different kinds are not interchangeable, so switching clears rather
    // than trying to reinterpret slides as spreadsheet rows.
    OFFICE.doc=null;OFFICE.revs=[];OFFICE.rev=-1;officeRender();""","""    // Documents of different kinds are not interchangeable, so each kind keeps a draft of its own (pass 71).
    office71Kind(kindSel.value);""")
line("""      /* The template knows which format it belongs in — a PRD is not a spreadsheet. Changing
         the kind clears any draft, so ask first rather than discarding work silently. */
      if(OFFICE.doc&&!confirm(`“${t.label}” is a .${t.kind}. Switching format clears the current draft. Continue?`)){
        sel.value='';if(why)why.textContent='';return;}
      k.value=t.kind;OFFICE.kind=t.kind;OFFICE.doc=null;OFFICE.revs=[];OFFICE.rev=-1;officeRender();""","""      /* The template knows which format it belongs in — a PRD is not a spreadsheet. The draft you have is kept under its own kind. */
      office71Kind(t.kind);""")
line("  officeTemplates();\n  officeRender();\n}","  officeTemplates();\n  officeRender();\n  office71Boot();\n}")
line("  const paper=$('#of-paper');if(!paper)return;\n  const kind=OFFICE.kind;","  const paper=$('#of-paper');if(!paper)return;\n  const kind=OFFICE.kind;office71Save();")
line("function officeApplyEdit(path,value){\n  const d=OFFICE.doc;if(!d)return;","function officeApplyEdit(path,value){\n  if(!office71Edit(path,value))return;\n  const d=OFFICE.doc;if(!d)return;")
line("  if(OFFICE.rev>=0&&OFFICE.revs[OFFICE.rev])OFFICE.revs[OFFICE.rev].doc=JSON.parse(JSON.stringify(d));\n}","  if(OFFICE.rev>=0&&OFFICE.revs[OFFICE.rev])OFFICE.revs[OFFICE.rev].doc=JSON.parse(JSON.stringify(d));\n  office71Save();\n}")
line("  const sh=doc.sheets||[];\n  if(!sh.length)return '<div class=\"of-empty\"><p class=\"help\">No sheets.</p></div>';","  const sh=doc.sheets||[],calc=office71Sheets(doc);\n  if(!sh.length)return '<div class=\"of-empty\"><p class=\"help\">No sheets.</p></div>';")
line("        return `<td class=\"${ri>0&&ofNum(v)?'num':''}\" data-ed=\"sh${si}.r${ri}.c${ci}\">${esc(v)}</td>`;","        const w=office71Show(calc,si,ri,ci,v);\n        return `<td class=\"${ri>0&&ofNum(w)?'num':''}\" data-ed=\"sh${si}.r${ri}.c${ci}\"${w!==v?` title=\"${esc(v)}\"`:''}>${esc(w)}</td>`;")
line("'they land as numbers rather than text.\\n':'')+","'they land as numbers rather than text. Totals are formulas that start with =, such as =SUM(B2:B9).\\n':'')+")

# ── Writer
line("  sfx('save');\n  d.html=el.innerHTML;d.ts=nowISO();ofwSaveState();\n  const s=$('#ofw-saved');if(s){s.textContent='saved';","  const ok71=(()=>{d.html=ofw71Html(el);d.ts=nowISO();return ofwSaveState()!==false;})();if(ok71)sfx('save');\n  const s=$('#ofw-saved');if(s&&!ok71)s.textContent='Not saved: browser storage is full. Export this page, or delete old documents or pictures.';else if(s){s.textContent='saved';")
body("function ofwHtmlToBlocks(){","function ofwHtmlToMd(){","function ofwHtmlToBlocks(){return blocks71(ofwEl());}\n")
body("function ofwHtmlToMd(){","async function ofwExport(fmt){","function ofwHtmlToMd(){const el=ofwEl();return el?md71Out(blocks71(el)):'';}\n")
line("    officeDownload(await officeDocx({title:name,blocks}),name,'docx');\n    toast('Real .docx exported — headings, lists and code carry over; inline colour and font runs flatten',5000);",
     "    const px71=String(OFW.paper||'816x1056').split('x').map(n=>Math.round(+n*15));\n    officeDownload(await officeDocx({title:name,blocks,page:{w:px71[0]||12240,h:px71[1]||15840}}),name,'docx');\n    toast(blocks.pics?'Word file saved. '+(blocks.pics===1?'The picture is':'The '+blocks.pics+' pictures are')+' not in it: pictures do not carry over yet. Print to PDF keeps them.':'Word file saved, with your headings, lists, tables, links and bold text.',5000);")
line("""`<style>${css}</style></head><body>${el.innerHTML}</body></html>`""","""`<style>${css}</style></head><body>${ofw71Html(el)}</body></html>`""")
line("  const btn=$('#of-live-ai');btn.disabled=true;btn.textContent='Working…';","  const doc71=OFW.active;\n  const btn=$('#of-live-ai');btn.disabled=true;btn.textContent='Working…';")
line("    if(!html)throw new Error('the model returned nothing');\n    if(!/<[a-z]/i.test(html))html='<p>'+esc(html)+'</p>';","""    if(!html)throw new Error('the model returned nothing');
    const more71=act==='continue'||act==='summary';
    if(acc.finishReason==='length'&&!more71)throw new Error('the answer was cut off before its end, so your text was left as it was. Select a shorter part and run it again.');
    html=/<[a-z]/i.test(html)?clean71(html):'<p>'+esc(html)+'</p>';
    if(OFW.active!==doc71){   /* another document was opened while the model wrote: it must not land in that one */
      ofwSaveDoc();ofwNewDoc('AI answer',html);el.innerHTML=html;ofwRenderDocList();ofwStats();
      toast('You opened another document, so the answer is in a new one: AI answer',5000);if(st)st.textContent='';btn.disabled=false;btn.textContent='Run';return;
    }
    const before71=await ofw71Keep('Before AI: '+(($('#ofw-act').selectedOptions||[])[0]||{textContent:act}).textContent.replace(/^[^\\p{L}]+/u,''));""")
line("    if(st)st.innerHTML='Done. '+feedbackWidget('office','writer-'+act,settings.archModel);","    if(before71)undo71('AI changed your document.',()=>ofw71Back(before71));\n    if(st)st.innerHTML='Done. '+feedbackWidget('office','writer-'+act,settings.archModel);")
line("  const list=all?OFW_HITS.slice():[OFW_HITS[OFW_HIT]].filter(Boolean);","  const list=all?OFW_HITS.slice():[OFW_HITS[OFW_HIT]].filter(Boolean);\n  if(all&&list.length>1)ofw71Keep('Before Replace all').then(v=>{if(v)undo71('Replaced '+list.length+' places.',()=>ofw71Back(v));});")
line("    if(!confirm(`Delete “${d.name}”? This cannot be undone.`))return;","    if(!confirm(`Delete “${d.name}”? You can bring it back from Earlier versions.`))return;ofwSaveDoc();\n    {const was=d;ofw71Keep('Deleted',was).then(v=>{if(v)undo71('Deleted “'+cut71(was.name)+'”.',()=>ofw71Back(v));});}")
line("""              <button class="ofw-b" id="ofw-del" title="Delete document">🗑</button>""","""              <button class="ofw-b" id="ofw-del" title="Delete document">🗑</button>
              <button class="ofw-b" id="ofw-hist71" title="Earlier versions and deleted documents">Versions</button>""")
line("  const db=$('#ofw-del');\n","  const vb71=$('#ofw-hist71');if(vb71)vb71.onclick=ofw71Show;\n  const db=$('#ofw-del');\n")
line("""      const rd=new FileReader();
      rd.onload=()=>ofwInsertHtml(`<img src="${rd.result}" alt="">`);
      rd.readAsDataURL(f);};""","""      pic71(f).then(u=>ofwInsertHtml(`<img src="${esc(u)}" alt="${esc(f.name.replace(/\\.[^.]+$/,''))}">`)).catch(e=>toast(e.message,3600));};""")
line("  if(pr)pr.onclick=()=>{ofwClearHits();setTimeout(()=>window.print(),60);};","  if(pr)pr.onclick=()=>{ofwClearHits();print71();};")
line("  el.addEventListener('input',()=>{clearTimeout(saveT);saveT=setTimeout(()=>{ofwSaveDoc();ofwStats();},420);});","  el.addEventListener('input',()=>{clearTimeout(saveT);saveT=setTimeout(()=>{saveT=null;ofwSaveDoc();ofwStats();},420);});\n  addEventListener('pagehide',()=>{if(saveT){clearTimeout(saveT);saveT=null;ofwSaveDoc();}});")

# a kind chosen while the model works must not receive what was made for the other one
line("const r=await officeGenerate(OFFICE.kind,brief,","const k71=OFFICE.kind,r=await officeGenerate(k71,brief,")
line("const r=await officeRefineDoc(OFFICE.kind,OFFICE.doc,ins,","const k71=OFFICE.kind,r=await officeRefineDoc(k71,OFFICE.doc,ins,")
line("    OFFICE.cost=(OFFICE.cost||0)+(r.cost||0);\n    officePush(r.doc,","    if(OFFICE.kind!==k71)office71Kind(k71);\n    OFFICE.cost=(OFFICE.cost||0)+(r.cost||0);\n    officePush(r.doc,",2)
# ── Calc
line("    if(peek()&&peek().t==='op'&&peek().v==='^'){eat();return{k:'bin',op:'^',l,r:parsePow()};}  // right assoc","    while(peek()&&peek().t==='op'&&peek().v==='^'){eat();l={k:'bin',op:'^',l,r:parseUnary()};}   // pass 71: from the left, as Excel does: 2^3^2 is 64")
# more than 65,536 lines of notes stopped every message in Safari, which takes no more arguments than that
line("  const mx=a=>{const m=Math.max.apply(null,a.concat([0]));return m>0?m:1;};","  const mx=a=>{const m=a.reduce((x,y)=>y>x?y:x,0);return m>0?m:1;};")
line("    case 'un':{const v=num(ofcEvalAst(ast.e,sheet,seen));return ast.op==='-'?-v:v;}","    case 'un':{const V=ofcEvalAst(ast.e,sheet,seen),all=calc71Each(V,0,x=>{const n=num(x);return ast.op==='-'?-n:n;});if(all)return all;const v=num(V);return ast.op==='-'?-v:v;}")
line("      const L=ofcEvalAst(ast.l,sheet,seen),R=ofcEvalAst(ast.r,sheet,seen);\n","      const L=ofcEvalAst(ast.l,sheet,seen),R=ofcEvalAst(ast.r,sheet,seen);\n      {const all=calc71Each(L,R,(x,y)=>ofcEvalAst({k:'bin',op:ast.op,l:{k:'num',v:x},r:{k:'num',v:y}},sheet,seen));if(all)return all;}\n")
# a sheet can be deleted now: Undo went by position and wrote the deleted sheet's cells over the sheet that took its place
line("  return{b:b.id,s:b.active,sel:OFC.sel,rows","  return{b:b.id,s:b.active,sh71:sh,sel:OFC.sel,rows")
line("  OFC.active=b.id;\n  b.active=Math.min(snap.s,b.sheets.length-1);\n","  const at71=b.sheets.indexOf(snap.sh71);if(at71<0)return false;   /* pass 71: that sheet was deleted */\n  OFC.active=b.id;\n  b.active=at71;\n")
line("toast('That edit belonged to a workbook that is gone',2600);","toast('That edit belonged to a sheet or workbook that is gone',2600);",2)
line("||v==='#NAME?'||v==='#DIV/0!';}","||v==='#NAME?'||v==='#DIV/0!'||v==='#N/A';}")
line("    if(/[A-Za-z_$]/.test(ch)){\n      let j=i;while","    {const x=calc71Sheet(s,i);if(x){out.push(x.tok);i=x.to;continue;}}\n    if(/[A-Za-z_$]/.test(ch)){\n      let j=i;while")
line("    if(t.t==='ref'){p++;return{k:'ref',v:t.v};}\n    if(t.t==='range'){p++;return{k:'range',a:t.a,b:t.b};}","    if(t.t==='ref'){p++;return{k:'ref',v:t.v,sh:t.sh};}\n    if(t.t==='range'){p++;return{k:'range',a:t.a,b:t.b,sh:t.sh};}")
line("      return ofcCellValue(sheet,rp.c,rp.r,seen);\n    }","      return ofcCellValue(calc71At(sheet,ast.sh),rp.c,rp.r,seen);\n    }")
line("      const out=[];\n      for(let r=Math.min(a.r,b.r);","      const out=[];sheet=calc71At(sheet,ast.sh);\n      for(let r=Math.min(a.r,b.r);")
line("    const n=+v;if(isNaN(n))throw{ofcErr:OFC_ERR.VAL};return n;\n  };\n  switch(ast.k){","    const n=calc71Val(v);if(typeof n!=='number')throw{ofcErr:OFC_ERR.VAL};return n;\n  };\n  switch(ast.k){")
line("      if(ast.op==='&')return","      {const e=[Array.isArray(L)?L[0]:L,Array.isArray(R)?R[0]:R].find(ofcIsErr);if(e)throw{ofcErr:e};}\n      if(ast.op==='&')return")
line("      const raw=ast.args.map(a=>ofcEvalAst(a,sheet,seen));\n","      const raw=ast.args.map(a=>name==='ISERROR'?(()=>{try{return ofcEvalAst(a,sheet,seen);}catch(e){if(e&&e.ofcErr)return e.ofcErr;throw e;}})():ofcEvalAst(a,sheet,seen));\n      {const x=calc71Fn(name,ast.args,raw);if(x!==undefined)return x;}   /* pass 71 */\n")
body("      if(name==='COUNTIF'){\n","      const fn=OFC_FNS[name];\n","")
body("function ofcCellValue(sheet,c,r,seen){","function ofcDisplay(sheet,c,r){","""function ofcCellValue(sheet,c,r,seen){
  const key=ofcColName(c)+(r+1);
  const raw=(sheet.cells||{})[key];
  if(raw==null||raw==='')return '';
  if(typeof raw!=='string'||raw[0]!=='=')return calc71Val(raw);
  const sk=(sheet.name||'')+'!'+key,memo=seen.memo||(seen.memo=OFC71.pass||new Map());   /* pass 71: each cell once per pass */
  if(memo.has(sk))return memo.get(sk);
  if(seen.has(sk))throw{ofcErr:OFC_ERR.CIRC};
  seen.add(sk);let o;
  try{
    const v=ofcEvalAst(calc71Ast(raw.slice(1)),sheet,seen);
    o=Array.isArray(v)?(v[0]??''):v;
  }catch(e){
    o=e&&e.ofcErr||OFC_ERR.VAL;
  }finally{seen.delete(sk);}
  memo.set(sk,o);return o;
}
""")
line("    const v=ofcCellValue(sheet,c,r,new Set());\n    if(v==='')return '';\n    if(typeof v==='number'){\n      if(!isFinite(v))return OFC_ERR.NUM;\n      const fmt=(sheet.fmt||{})[ofcColName(c)+(r+1)];",
     "    const v=ofcCellValue(sheet,c,r,new Set());\n    if(v==='')return '';\n    if(typeof v==='number'){\n      if(!isFinite(v))return OFC_ERR.NUM;\n      const fmt=(sheet.fmt||{})[ofcColName(c)+(r+1)];\n      {const t=(sheet.cells||{})[ofcColName(c)+(r+1)];if(!fmt&&typeof t==='string'&&t[0]!=='=')return t;}   /* pass 71: a typed value looks as it was typed: $1,200 and 00123 */")
line("function ofcRender(){ofcRenderGrid();ofcRenderBar();ofcSendMenu();}","function ofcRender(){calc71Pass(()=>{ofcRenderGrid();ofcRenderBar();ofcSendMenu();});}")
line("""    officeDownload(await officeXlsx({sheets:b.sheets.map(s=>{
      const save=b.active;b.active=b.sheets.indexOf(s);
      const rows=ofcGridValues();b.active=save;
      return{name:s.name,rows};
    })}),name,'xlsx');
    toast('Real .xlsx exported — formulas are written as their computed values, not as live formulas',5200);""","""    officeDownload(await officeXlsx({sheets:b.sheets.map(s=>({name:s.name,rows:calc71Pass(()=>ofc71Rows(s))}))}),name,'xlsx');
    toast('Excel file saved with every sheet. Formulas stay live.',3200);""")
line("""/* Export reuses the shared officeXlsx builder, so Calc emits genuine OOXML. Formulas are
   exported as their COMPUTED VALUES, not as formulas — officeXlsx writes <v> cells and has no
   <f> support, and a file whose formulas silently evaluate to nothing would be worse than one
   that honestly contains the numbers you saw. The toast says which you are getting. */""","""/* Export reuses the shared officeXlsx builder, so Calc emits genuine OOXML. Since pass 71 a formula goes out as a
   formula with its result beside it, so the file shows the same numbers and keeps working. */""")
body("  const rows=[];let row=[],cur='',q=false;\n  for(let i=0;i<text.length;i++){\n    const ch=text[i];","  sh.cells={};\n  rows.forEach((r,ri)","  const rows=rows71(text,delim71(text));if(!rows.length)return toast('That file is empty',2400);sh.fmt={};sh.style={};\n")
line("function ofcImportCsv(text){\n  const sh=ofcSheet();if(!sh)return;\n  ofcSnap();","function ofcImportCsv(text){\n  const sh=ofcSheet();if(!sh||!String(text).trim())return toast('That file is empty',2400);\n  ofcSnap();")
line("  OFC.cols=Math.max(OFC.cols,Math.max(...rows.map(r=>r.length))+2);","  OFC.cols=Math.max(OFC.cols,rows.reduce((m,r)=>Math.max(m,r.length),0)+2);")
line("  toast(`Imported ${rows.length} rows`,2600);","  toast(`${rows.length} rows imported into this sheet. Undo brings back what was here.`,3200);")
line("    const td=e.target.closest('.ofc-c');if(!td)return;\n    OFC.sel=td.dataset.k;ofcSaveState();ofcRender();","    const td=e.target.closest('.ofc-c');if(!td||ofc71Tap(td.dataset.k))return;\n    OFC.sel=td.dataset.k;ofcSaveState();ofcRender();")
line("    if(e.key==='Enter'){e.preventDefault();ofcSet(OFC.sel,fx.value);","    if(e.key==='Enter'){e.preventDefault();OFC71.on=false;ofcSet(OFC.sel,fx.value);")
line("    if(e.key==='Escape'){ofcRenderBar();}\n  };","    if(e.key==='Escape'){OFC71.on=false;ofcRenderBar();}\n  };\n  ofc71Init();")
line("""            <button class="ofw-b" id="ofc-newbook" title="New workbook">＋</button>""","""            <button class="ofw-b" id="ofc-newbook" title="New workbook">＋</button>
            <button class="ofw-b" id="ofc-book71" title="Rename or delete this workbook or sheet">Names</button>""")
line("        'UPPER LOWER TRIM COUNTIF SUMIF, operators","        'UPPER LOWER TRIM COUNTIF SUMIF COUNTIFS SUMIFS AVERAGEIF VLOOKUP INDEX MATCH LEFT RIGHT MID SUBSTITUTE SUMPRODUCT LARGE SMALL CEILING FLOOR, other sheets as Sheet2!A1, operators")

exec(compile(part('cases.py'),'cases.py','exec')) if (d/'cases.py').exists() else None
# for own test runs only
sub("    tk71Dark,tk71Twin,","    "+part('exports.txt').strip()+",\n    tk71Dark,tk71Twin,")
