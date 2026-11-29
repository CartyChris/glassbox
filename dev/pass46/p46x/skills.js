/* ═══════════════════ PASS 46 — AGENT SKILLS (agentskills.io/specification) ═══════════════════
   A skill is a folder: SKILL.md (YAML front matter + Markdown) and, optionally, scripts/, references/, assets/. Skills here now
   keep the whole folder, check it against the specification (strictly, but load leniently as the client guide says), export it
   back as a folder (zip), and disclose it the way the spec intends: names and descriptions up front, the body when the model asks
   for it (load_skill), and a bundled file only when the body points at it (read_skill_file). Inside Linux (Unkernel) every skill
   is a real folder in ~/.agents/skills and ~/.claude/skills, so the CLIs there find them too. */
const AS46_NAME=/^[a-z0-9]+(-[a-z0-9]+)*$/;
/* PURE. The small YAML a SKILL.md uses: key: value, quoted values, | and > blocks, one nested map (metadata), lists.
   Lenient where the guide asks: an unquoted value with a colon in it is kept whole, not refused. */
function as46Yaml(head){
  const out={},lines=String(head||'').replace(/\r/g,'').split('\n');let i=0;
  const unq=v=>{v=v.trim();if(/^".*"$/.test(v))return v.slice(1,-1).replace(/\\"/g,'"').replace(/\\n/g,'\n');if(/^'.*'$/.test(v))return v.slice(1,-1).replace(/''/g,"'");return v;};
  while(i<lines.length){
    const l=lines[i];const m=/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(l);if(!m){i++;continue;}
    const k=m[1],v=m[2];i++;
    if(/^[|>][+-]?\s*$/.test(v)){const fold=v[0]==='>',buf=[];while(i<lines.length&&(/^\s+\S/.test(lines[i])||!lines[i].trim())){buf.push(lines[i].replace(/^\s{1,4}/,''));i++;}
      out[k]=(fold?buf.join(' ').replace(/\s+\n/g,'\n'):buf.join('\n')).trim();continue;}
    if(v.trim()===''){const map={},arr=[];while(i<lines.length&&/^\s+\S/.test(lines[i])){const s=lines[i].trim();const mm=/^([^:]+):\s*(.*)$/.exec(s);
        if(/^-\s+/.test(s))arr.push(unq(s.replace(/^-\s+/,'')));else if(mm)map[mm[1].trim()]=unq(mm[2]);i++;}
      out[k]=arr.length?arr:map;continue;}
    out[k]=unq(v);
  }
  return out;
}
/* PURE. A SKILL.md read the way the client guide asks: front matter and body, plus what is wrong with it. */
function as46Parse(text,dir){
  const t=String(text||'').replace(/^﻿/,'');
  const fm=/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(\r?\n|$)/.exec(t);
  const y=fm?as46Yaml(fm[1]):{};const body=(fm?t.slice(fm[0].length):t).trim();
  const md=Object.assign({},y.metadata&&typeof y.metadata==='object'&&!Array.isArray(y.metadata)?y.metadata:{});
  const x={name:String(y.name||dir||'').trim(),description:String(y.description||'').trim(),license:y.license?String(y.license):'',
    compatibility:y.compatibility?String(y.compatibility):'',metadata:md,allowedTools:y['allowed-tools']?String(y['allowed-tools']):'',body,frontMatter:!!fm};
  return Object.assign(x,as46Validate(x,dir));
}
/* PURE. Errors (the specification's rules) and warnings; `load` says whether a client should still load it. */
function as46Validate(x,dir){
  const e=[],w=[];const n=String(x&&x.name||'');
  if(!x||!x.frontMatter)e.push('no YAML front matter (--- name / description --- at the top)');
  if(!n)e.push('name is missing');
  else{if(n.length>64)e.push('name is longer than 64 characters');
    if(!AS46_NAME.test(n))e.push('name may use only a-z, 0-9 and single hyphens, not at the start or end');
    if(dir&&n!==dir)w.push('name "'+n+'" does not match its folder "'+dir+'"');}
  const d=String(x&&x.description||'');
  if(!d)e.push('description is missing');else if(d.length>1024)e.push('description is longer than 1024 characters');
  if(x&&x.compatibility&&x.compatibility.length>500)e.push('compatibility is longer than 500 characters');
  if(x&&x.metadata&&Object.values(x.metadata).some(v=>typeof v!=='string'))e.push('metadata values must be strings');
  if(x&&x.body&&x.body.length>20000)w.push('the body is long ('+Math.round(x.body.length/4)+' tokens); the spec suggests under 5,000 and moving detail to references/');
  return{errors:e,warnings:w,load:!!(n&&d)};
}
/* PURE. A skill as its SKILL.md text, front matter in the specification's form. */
function as46Md(sk){
  const q=v=>/[:#\-\n"']|^\s|\s$/.test(String(v))?JSON.stringify(String(v)):String(v);
  const L=['---','name: '+q(sk.name),'description: '+q(sk.desc||sk.description||'')];
  if(sk.license)L.push('license: '+q(sk.license));
  if(sk.compatibility)L.push('compatibility: '+q(sk.compatibility));
  if(sk.metadata&&Object.keys(sk.metadata).length){L.push('metadata:');Object.entries(sk.metadata).forEach(([k,v])=>L.push('  '+k+': '+q(v)));}
  if(sk.allowedTools)L.push('allowed-tools: '+q(sk.allowedTools));
  return L.concat(['---','',String(sk.body||'')]).join('\n')+'\n';
}
/* PURE. A skill as the files of its folder, keyed by path under the skills root. */
function as46Files(sk){
  const nm=AS46_NAME.test(sk.name)?sk.name:String(sk.name||'skill').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,64)||'skill';
  const out={[nm+'/SKILL.md']:as46Md(sk)};
  Object.entries(sk.files||{}).forEach(([p,c])=>{const k=String(p).replace(/^\/+/,'');if(k&&!/\.\./.test(k)&&k!=='SKILL.md')out[nm+'/'+k]=String(c);});
  return out;
}
/* PURE. Skills found in a set of files (a folder picked from disk, a zip, a repo): every SKILL.md with the files beside it. */
function as46FromFiles(files){
  const paths=Object.keys(files||{});const out=[];
  paths.filter(p=>/(^|\/)SKILL\.md$/i.test(p)).forEach(p=>{
    const base=p.replace(/SKILL\.md$/i,''),dir=base.replace(/\/$/,'').split('/').pop()||'';
    const x=as46Parse(files[p],dir);if(!x.load)return out.push({skip:true,path:p,errors:x.errors});
    const res={};paths.forEach(q=>{if(q!==p&&q.startsWith(base)&&!/(^|\/)SKILL\.md$/i.test(q.slice(base.length)))res[q.slice(base.length)]=files[q];});
    out.push({name:x.name,desc:x.description,body:x.body,license:x.license,compatibility:x.compatibility,metadata:x.metadata,allowedTools:x.allowedTools,
      files:res,errors:x.errors,warnings:x.warnings,path:p});
  });
  return out;
}
/* Add parsed skills to the app's list (switched off, like every import), replacing one of the same name only when asked. */
function as46Add(list,src,replace){
  let n=0,skipped=0;
  list.forEach(k=>{if(k.skip){skipped++;return;}
    const i=SKILLS.findIndex(s=>s.name===k.name);if(i>=0&&!replace){skipped++;return;}
    const rec={id:uid(),name:k.name,desc:k.desc,body:String(k.body||'').slice(0,40000),tags:['agent-skill'],on:false,chars:Math.min(String(k.body||'').length,40000),
      source:src||'',license:k.license||'',compatibility:k.compatibility||'',metadata:k.metadata||{},allowedTools:k.allowedTools||'',files:as46Cap(k.files)};
    if(i>=0)SKILLS[i]=Object.assign(SKILLS[i],rec,{id:SKILLS[i].id,on:SKILLS[i].on});else SKILLS.push(rec);n++;});
  saveSkills();return{n,skipped};
}
/* PURE. Bundled files kept with a skill: text only, 200 KB in all, so a skill never fills the browser's storage. */
function as46Cap(files){
  const out={};let total=0;
  Object.entries(files||{}).sort((a,b)=>String(a[1]).length-String(b[1]).length).forEach(([p,c])=>{
    const s=String(c);if(/[\x00-\x08\x0e-\x1f]/.test(s.slice(0,2000)))return;if(total+s.length>200000)return;total+=s.length;out[p]=s;});
  return out;
}
/* The whole folder from GitHub: SKILL.md and every text file under it. */
async function as46FromRepo(repo,skillPaths){
  const r=await fetch('https://api.github.com/repos/'+repo+'/git/trees/HEAD?recursive=1',{signal:deadline(DL_API)});
  if(!r.ok)throw new Error('GitHub answered '+r.status);
  const tree=((await r.json()).tree||[]).filter(x=>x.type==='blob'&&x.size<120000);
  const want=(skillPaths&&skillPaths.length?skillPaths:tree.filter(x=>/(^|\/)SKILL\.md$/i.test(x.path)).map(x=>x.path)).slice(0,40);
  const bases=want.map(p=>p.replace(/SKILL\.md$/i,''));
  const files={};
  for(const x of tree){if(!bases.some(b=>x.path.startsWith(b)))continue;if(!/(^|\/)SKILL\.md$/i.test(x.path)&&!/\.(md|txt|py|sh|js|mjs|ts|json|ya?ml|toml|csv|html|css|sql|r|rb|go|rs)$/i.test(x.path))continue;
    try{files[x.path]=await (await fetch('https://raw.githubusercontent.com/'+repo+'/HEAD/'+x.path.split('/').map(encodeURIComponent).join('/'),{signal:deadline(DL_API)})).text();}catch(_){}}
  return as46FromFiles(files);
}
/* A folder (or files) picked from this device. */
async function as46FromPicked(fileList){
  const files={};
  for(const f of Array.from(fileList||[])){if(f.size>120000)continue;const p=(f.webkitRelativePath||f.name).replace(/^\/+/,'');try{files[p]=await f.text();}catch(_){}}
  if(!Object.keys(files).some(p=>/(^|\/)SKILL\.md$/i.test(p))&&Object.keys(files).length===1){const[p]=Object.keys(files);files['picked/SKILL.md']=files[p];delete files[p];}
  return as46FromFiles(files);
}
async function as46Export(sk){
  const f=as46Files(sk);
  downloadBlob(Object.keys(f)[0].split('/')[0]+'.zip',await makeZip(f));
}
/* PURE. The catalog the model sees (tier 1): names and descriptions of the skills that are on. */
function as46Catalog(skills){
  const on=(skills||[]).filter(s=>s&&s.on!==false&&s.body&&s.name);
  if(!on.length)return '';
  return 'Skills you can load (call load_skill with the name when a task matches one):\n<available_skills>\n'+
    on.slice(0,60).map(s=>'  <skill><name>'+s.name+'</name><description>'+String(s.desc||s.description||'').slice(0,300)+'</description></skill>').join('\n')+'\n</available_skills>';
}
function renderAs46(){
  const h=$('#as46');if(!h)return;
  const bad=SKILLS.map(s=>({s,v:as46Validate(Object.assign({frontMatter:true,description:s.desc||''},s),'')})).filter(x=>x.v.errors.length);
  h.innerHTML=`<div class="card"><h3 style="margin-top:0">Agent Skills — the open format</h3>
    <p class="help">Skills follow <a href="https://agentskills.io/specification" target="_blank" rel="noopener">agentskills.io</a>: a folder with SKILL.md and, if it needs them, scripts/, references/ and assets/. Models see each skill's name and description, load the instructions when a task matches, and open a bundled file only when the instructions point at it. The same folders work in Claude Code, Codex, Gemini CLI and the others — and in Linux (Unkernel) they are in ~/.agents/skills already.</p>
    <div class="row" style="gap:8px;flex-wrap:wrap"><label class="btn ghost small">Import a skill folder<input type="file" id="as46-dir" webkitdirectory multiple hidden></label>
      <label class="btn ghost small">Import SKILL.md files<input type="file" id="as46-file" accept=".md,text/markdown" multiple hidden></label>
      <select id="as46-pick" aria-label="Skill to export" style="flex:1 1 200px">${SKILLS.map((s,i)=>`<option value="${i}">${esc(s.name)}</option>`).join('')}</select>
      <button class="btn ghost small" id="as46-export" type="button">Export as a folder (.zip)</button></div>
    <p class="help" style="margin-top:8px">${SKILLS.length} skill(s) · ${SKILLS.filter(s=>s.files&&Object.keys(s.files).length).length} with bundled files · ${bad.length?'<b>'+bad.length+' do not meet the specification</b> (they still load): '+bad.slice(0,6).map(x=>esc(x.s.name)+' — '+esc(x.v.errors[0])).join('; '):'all meet the specification'}</p></div>`;
  const imp=async(fl,src)=>{const list=await as46FromPicked(fl);const r=as46Add(list,src,true);toast(r.n+' skill(s) imported'+(r.skipped?', '+r.skipped+' skipped (no name or description)':'')+' — switched off until a task needs them',4500);renderAs46();};
  $('#as46-dir').onchange=e=>imp(e.target.files,'folder');$('#as46-file').onchange=e=>imp(e.target.files,'file');
  $('#as46-export').onclick=()=>{const s=SKILLS[+$('#as46-pick').value];if(s)as46Export(s);};
}
