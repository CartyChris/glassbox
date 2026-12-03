/* ═══════════════════ PASS 52 — Studio: install what you pasted, build or convert in any language, references ═══════════════════
   · Install as app: a file counts as a web page when its CONTENT is one (doctype, <html>, <head> or <body>), not only when its
     name ends in .html — pasting a whole HTML document over a file called "MyHarness" is the usual way people bring one in.
   · Build or convert: pick a language or full stack, then either convert chosen files (from Studio or from this device) or
     build something new from a description. One file per call with the project's file list for context, so small models and
     small windows cope, and a spending limit that is checked before every call.
   · References: GitHub repositories (README, file tree and the main source files), web pages (read through the keyless
     reader) and pasted text. They go into Build, Convert and Upgrade with AI, within a size you set. */
/* PURE. Is this file a web page — by its name, or by what is in it? */
function isHtml52(name,text){
  if(/\.x?html?$/i.test(String(name||'')))return true;
  const t=String(text||'').replace(/^﻿/,'').trimStart().slice(0,4000).toLowerCase();
  return /^<!doctype html/.test(t)||/^<html[\s>]/.test(t)||(/^(<!--[\s\S]*?-->\s*)*<(head|body|meta|title)[\s>]/.test(t))||(/<html[\s>]/.test(t)&&/<\/(body|html)>/.test(String(text||'').toLowerCase()));
}
/* PURE. A name for an app made from a page: its <title>, else the file name without its extension. */
function appName52(name,text){const t=(/<title[^>]*>([^<]{1,60})<\/title>/i.exec(String(text||''))||[])[1];return (t||String(name||'App').replace(/\.[a-z0-9]+$/i,'')).trim()||'App';}
function wosInstallFromStudio(){
  if(typeof WS==='undefined'||!WS||!WS.files)return toast('Studio is empty',2200);
  const names=Object.keys(WS.files),pages=names.filter(n=>isHtml52(n,WS.files[n]));
  if(!pages.length)return toast('Nothing in Studio is a web page yet — paste or write an HTML document (it can start with <!doctype html>), or build one in a web stack below',4200);
  if(names.length>1){
    /* A project keeps its files; the page that is open (or the entry, or the first page) is the one it starts on. */
    const start=pages.includes(WS.active)?WS.active:pages.includes(WS.entry)?WS.entry:pages[0];
    const files=Object.assign({},WS.files);if(!/\.x?html?$/i.test(start)){files[start.replace(/\.[^.]*$/,'')+'.html']=files[start];delete files[start];}
    return wosInstall({name:appName52(start,WS.files[start]),files,src:'Studio',icon:'📦'});
  }
  return wosInstall({name:appName52(pages[0],WS.files[pages[0]]),html:WS.files[pages[0]],src:'Studio',icon:'🛠'});
}
/* ── languages and stacks ── */
const LANG52=[
  ['same','Keep each file\'s language'],['html','Single HTML file (HTML + CSS + JS, no build)'],['web','Plain web project (index.html, style.css, app.js)'],
  ['ts-vite','TypeScript + Vite'],['react','React + Vite (TypeScript)'],['next','Next.js (App Router, TypeScript)'],['vue','Vue 3 + Vite'],['svelte','SvelteKit'],['angular','Angular'],
  ['three','Three.js game (single HTML file)'],['phaser','Phaser 3 game'],['node','Node.js + Express API'],['deno','Deno'],['bun','Bun'],
  ['python','Python 3'],['flask','Python — Flask'],['fastapi','Python — FastAPI'],['django','Python — Django'],['pygame','Python — Pygame game'],
  ['rust','Rust'],['rust-wasm','Rust → WebAssembly (wasm-bindgen)'],['go','Go'],['zig','Zig'],['zig-wasm','Zig → WebAssembly'],['c','C'],['cpp','C++'],
  ['csharp','C# (.NET)'],['unity','C# — Unity'],['java','Java'],['kotlin','Kotlin'],['android','Kotlin — Android (Jetpack Compose)'],['swift','Swift'],['swiftui','Swift — SwiftUI (iOS/macOS)'],
  ['dart','Dart'],['flutter','Flutter'],['godot','Godot 4 (GDScript)'],['lua','Lua'],['love','Lua — LÖVE game'],['ruby','Ruby'],['rails','Ruby on Rails'],['php','PHP'],['laravel','PHP — Laravel'],
  ['elixir','Elixir'],['haskell','Haskell'],['scala','Scala'],['r','R'],['julia','Julia'],['bash','Bash'],['powershell','PowerShell'],['sql','SQL (PostgreSQL)'],['solidity','Solidity'],
  ['electron','Electron desktop app'],['tauri','Tauri desktop app (Rust + web)'],['react-native','React Native (Expo)'],['other','Other — type it']];
let STC52=Object.assign({lang:'same',other:'',mode:'convert',model:'',cap:0.5,maxOut:16000,refs:[],refBudget:24000},store.get('stc52',{}));
const saveStc52=()=>store.set('stc52',{lang:STC52.lang,other:STC52.other,mode:STC52.mode,model:STC52.model||'',cap:STC52.cap,maxOut:STC52.maxOut,refs:(STC52.refs||[]).slice(0,20),refBudget:STC52.refBudget});
let STC52_RUN=null,STC52_OUT=null,STC52_UP={};
/* PURE. The target as words for a prompt. */
function lang52Label(id,other){if(id==='other')return String(other||'').trim()||'the language the person names';const r=LANG52.find(x=>x[0]===id);return r?r[1]:id;}
/* PURE. Tokens in a text, roughly (3.5 characters a token, what the rest of GlassBox uses). */
const tok52=s=>Math.ceil(String(s||'').length/3.5);
/* PURE. What a run would cost: each file read once (plus the shared context) and written about 1.3 times its length, capped. */
function est52(files,ctxChars,maxOut,pin,pout){
  let tin=0,tout=0;Object.values(files).forEach(c=>{const t=tok52(c);tin+=t+tok52('x'.repeat(ctxChars||0))+300;tout+=Math.min(maxOut||16000,Math.ceil(t*1.3)+200);});
  return{tin,tout,usd:tin*(pin||0)+tout*(pout||0)};
}
/* PURE. The reference block a prompt gets, newest first, within a character budget. */
function refs52Block(refs,budget){
  const b=Math.max(0,+budget||0),list=(refs||[]).filter(r=>r&&r.text);if(!list.length||!b)return '';
  let left=b;const parts=[];
  for(const r of list){if(left<200)break;const t=String(r.text).slice(0,Math.max(200,Math.floor(left/Math.max(1,list.length-parts.length))));parts.push('### '+r.label+'\n'+t);left-=t.length;}
  return '\n\nREFERENCES THE PERSON ADDED — use them for APIs, structure, style and examples; do not copy licensed code wholesale:\n'+parts.join('\n\n');
}
const refsBlock52=()=>refs52Block(STC52.refs,STC52.refBudget);
/* A GitHub repository as reference text: description, README, the file tree, and the main source files that fit. */
async function ref52Github(input){
  const s=await ghScan(input),g=s.g;const tree=await ghApi('repos/'+g.owner+'/'+g.repo+'/git/trees/'+encodeURIComponent(g.ref)+'?recursive=1');
  const files=(tree.tree||[]).filter(t=>t.type==='blob');
  const src=files.filter(f=>/\.(js|mjs|ts|tsx|jsx|py|rs|go|zig|c|h|cpp|hpp|cs|java|kt|swift|dart|gd|lua|rb|php|ex|hs|scala|vue|svelte|html|css|toml|json|ya?ml|md)$/i.test(f.path)&&f.size<60000&&!/(^|\/)(node_modules|dist|build|vendor|\.git|target|__pycache__)\//.test(f.path)&&!/package-lock|yarn\.lock|pnpm-lock|\.min\./i.test(f.path))
    .sort((a,b)=>{const w=p=>(/(^|\/)(readme|index|main|app|lib|mod|server|game)\./i.test(p)?0:1)+p.split('/').length*0.1;return w(a.path)-w(b.path);});
  let text=(s.meta.description?'Description: '+s.meta.description+'\n':'')+'Files ('+files.length+'): '+files.slice(0,200).map(f=>f.path).join(', ')+'\n';
  const readme=files.find(f=>/^readme\.md$/i.test(f.path));
  if(readme)try{text+='\n--- README.md ---\n'+(await ghRaw(g,readme.path)).slice(0,6000)+'\n';}catch(_){}
  let n=0;for(const f of src){if(f===readme)continue;if(text.length>40000||n>=8)break;try{text+='\n--- '+f.path+' ---\n'+(await ghRaw(g,f.path)).slice(0,8000)+'\n';n++;}catch(_){}}
  return{kind:'github',label:'GitHub '+g.owner+'/'+g.repo+(g.ref?'@'+g.ref:''),src:'https://github.com/'+g.owner+'/'+g.repo,text,chars:text.length};
}
async function ref52Add(raw){
  const v=String(raw||'').trim();if(!v)return null;
  let r;
  if(/^(https?:\/\/)?(www\.)?github\.com\//i.test(v)||/^[\w.-]+\/[\w.-]+$/.test(v))r=await ref52Github(v);
  else if(/^https?:\/\//i.test(v)){const t=typeof web48Read==='function'?await web48Read({url:v}):'';const text=String(typeof t==='string'?t:JSON.stringify(t)).slice(0,40000);
    if(!text.trim())throw new Error('nothing could be read from that page');r={kind:'web',label:v.replace(/^https?:\/\//,'').slice(0,60),src:v,text,chars:text.length};}
  else r={kind:'text',label:'Pasted text · '+v.split('\n')[0].slice(0,40),src:'',text:v.slice(0,40000),chars:Math.min(40000,v.length)};
  r.id=uid();STC52.refs=[r].concat(STC52.refs||[]).slice(0,20);saveStc52();return r;
}
const CONV52_SYS=t=>'You convert and build software. Target: '+t+'. Keep the behaviour of what you are given exactly — every feature, every rule, every piece of text the user sees — '+
  'and write idiomatic, complete, runnable code for the target, with no placeholders and no "TODO: port this". Return files only, each as ===FILE: path=== followed by its full contents. '+
  'Add the files the target needs to run (entry point, manifest or build file such as package.json, Cargo.toml, pyproject.toml, go.mod, project.godot) exactly once, and a short README.md with how to run it. '+
  'No explanations outside the files.';
async function stc52Run(){
  if(STC52_RUN){STC52_RUN.abort();return;}
  const model=(pickers.stc52&&pickers.stc52.get())||STC52.model||primaryModel(),target=lang52Label(STC52.lang,STC52.other),refs=refsBlock52(),cap=+STC52.cap||0;
  const desc=($('#stc52-desc')||{}).value||'';
  const src={};
  if(STC52.mode==='convert'){
    $$('[data-stc52f]').forEach(c=>{if(c.checked){const n=c.dataset.stc52f;src[n]=n in STC52_UP?STC52_UP[n]:WS.files[n];}});
    if(!Object.keys(src).length)return toast('Choose at least one file to convert',2400);
    if(STC52.lang==='same')return toast('Pick the language or stack to convert to',2400);
  }else if(!desc.trim())return toast('Describe what to build',2200);
  const e=est52(STC52.mode==='convert'?src:{brief:desc},refs.length+600,STC52.maxOut,priceIn(model),priceOut(model));
  if(cap&&e.usd>cap&&!confirm('This could cost about '+money(e.usd)+' with '+model+', more than your $'+cap+' limit.\nRun anyway (it still stops at the limit)?'))return;
  STC52_RUN=new AbortController();const sig=STC52_RUN.signal,out={},log=[];let spent=0;
  const st=t=>{const s=$('#stc52-status');if(s)s.textContent=t;};
  stc52Paint();
  try{
    const names=STC52.mode==='convert'?Object.keys(src):['(new)'];
    const list=STC52.mode==='convert'?'PROJECT FILES: '+Object.keys(WS.files).join(', '):'';
    for(let i=0;i<names.length;i++){
      if(sig.aborted)break;
      const name=names[i],body=STC52.mode==='convert'?src[name]:'';
      const one=STC52.mode==='convert'?est52({[name]:body},refs.length+600,STC52.maxOut,priceIn(model),priceOut(model)).usd:e.usd;
      if(cap&&spent+one>cap&&spent>0){log.push('stopped before '+name+': the $'+cap+' limit would be passed (spent '+money(spent)+')');break;}
      st((names.length>1?'File '+(i+1)+' of '+names.length+': ':'')+(STC52.mode==='convert'?'converting '+name:'building')+'… '+(spent?money(spent)+' so far':''));
      const user=STC52.mode==='convert'
        ?list+(Object.keys(out).length?'\nALREADY WRITTEN FOR THE TARGET: '+Object.keys(out).join(', '):'')+(desc.trim()?'\n\nNOTES FROM THE PERSON:\n'+desc.trim():'')+refs+
          '\n\nCONVERT THIS FILE to '+target+' (write the file or files it becomes; reuse names already written for shared code):\n===FILE: '+name+'===\n'+body
        :'BUILD THIS in '+target+':\n'+desc.trim()+refs;
      const acc=await streamComplete({model,maxTokens:+STC52.maxOut||16000,messages:[{role:'system',content:CONV52_SYS(target)+skillBlockFor('factory')},{role:'user',content:user}],_view:'studio'},
        x=>st((names.length>1?'File '+(i+1)+' of '+names.length+': ':'')+String(x&&x.content||'').length.toLocaleString()+' characters…'),sig,'studio-convert');
      spent+=acc.cost||estCost(acc,model)||0;
      const f=parseFiles(acc.content);
      if(!Object.keys(f).length){log.push(name+': the model returned no files');continue;}
      Object.assign(out,f);log.push(name+' → '+Object.keys(f).join(', '));
    }
    STC52_OUT={files:out,log,spent,model,target,ts:nowISO()};
    st(Object.keys(out).length?'Done: '+Object.keys(out).length+' file(s) · '+money(spent):'Nothing came back'+(log.length?' — '+log[log.length-1]:''));
  }catch(err){st(sig.aborted?'Stopped.':'Failed: '+String(err&&err.message||err));if(Object.keys(out).length)STC52_OUT={files:out,log,spent,model,target,ts:nowISO()};}
  finally{STC52_RUN=null;stc52Paint();}
}
function stc52Paint(){
  const host=$('#stc52');if(!host)return;
  const files=Object.keys(WS.files||{}),up=Object.keys(STC52_UP);
  const model=(pickers.stc52&&pickers.stc52.get())||STC52.model||primaryModel();
  host.innerHTML=`<div class="card" style="margin-top:10px">
    <h3>🔁 Build or convert in any language</h3>
    <p class="help">Choose a language or a full stack, then convert files you already have — GlassBox as a re-compiler — or build something new from a description. One file per request, so small models cope, and it stops at your spending limit.</p>
    <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center">
      <label class="field" style="flex:1 1 260px">Language / stack<select id="stc52-lang">${LANG52.map(([id,l])=>`<option value="${id}"${STC52.lang===id?' selected':''}>${esc(l)}</option>`).join('')}</select></label>
      <label class="field" id="stc52-otherwrap" style="flex:1 1 200px${STC52.lang==='other'?'':';display:none'}">Which one<input id="stc52-other" value="${esc(STC52.other||'')}" placeholder="e.g. Elm, OCaml, Nim, COBOL"></label></div>
    <div class="row" style="gap:6px;margin:8px 0;flex-wrap:wrap" role="radiogroup" aria-label="What to do">
      <button type="button" class="chip${STC52.mode==='convert'?' on':''}" data-stc52mode="convert" role="radio" aria-checked="${STC52.mode==='convert'}">Convert files</button>
      <button type="button" class="chip${STC52.mode==='build'?' on':''}" data-stc52mode="build" role="radio" aria-checked="${STC52.mode==='build'}">Build something new</button></div>
    ${STC52.mode==='convert'?`<div class="stc52-files">${files.concat(up.filter(n=>!files.includes(n))).map(n=>`<label class="chk"><input type="checkbox" data-stc52f="${esc(n)}" checked> <span class="mono mini">${esc(n)}</span>${up.includes(n)?' <span class="mini muted">from this device</span>':''}</label>`).join('')||'<p class="help">Studio is empty — add files from this device.</p>'}
      <button type="button" class="btn ghost small" id="stc52-upload">＋ Files from this device</button></div>`:''}
    <textarea id="stc52-desc" rows="2" style="margin-top:8px" placeholder="${STC52.mode==='convert'?'Notes for the conversion (optional) — e.g. keep the save format, use async/await':'Describe the app or game — what it does, who it is for, anything it must have'}"></textarea>
    <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;margin-top:6px">
      <span class="mini muted">Model</span><div class="mp" id="stc52-model" style="min-width:240px;flex:1 1 240px"></div>
      <label class="field" style="flex:0 1 140px">Stop at $<input type="number" id="stc52-cap" min="0" step="0.05" value="${esc(String(STC52.cap))}"></label>
      <label class="field" style="flex:0 1 160px">Most tokens per file<input type="number" id="stc52-max" min="512" step="512" value="${esc(String(STC52.maxOut))}"></label></div>
    <p class="help" id="stc52-est"></p>
    <div class="row" style="gap:8px"><button class="btn" id="stc52-go" type="button">${STC52_RUN?'■ Stop':STC52.mode==='convert'?'🔁 Convert':'✦ Build'}</button><span class="mini" id="stc52-status"></span></div>
    ${STC52_OUT&&Object.keys(STC52_OUT.files).length?`<div class="card" style="margin-top:10px"><b>${Object.keys(STC52_OUT.files).length} file(s) in ${esc(STC52_OUT.target)}</b> <span class="mini muted">${esc(STC52_OUT.model)} · ${money(STC52_OUT.spent)}</span>
      <div class="mono mini" style="margin:6px 0;white-space:pre-wrap">${esc(Object.keys(STC52_OUT.files).join('\n'))}</div>
      ${STC52_OUT.log.some(l=>/stopped|no files/.test(l))?`<p class="help">${esc(STC52_OUT.log.filter(l=>/stopped|no files/.test(l)).join(' · '))}</p>`:''}
      <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn small" id="stc52-add" type="button">Add to Studio (in a folder)</button><button class="btn ghost small" id="stc52-replace" type="button">Replace Studio's files</button>
        <button class="btn ghost small" id="stc52-zip" type="button">⬇ Download .zip</button><button class="btn ghost small" id="stc52-clear" type="button">Discard</button></div></div>`:''}
    <h4 style="margin:14px 0 6px">References — GitHub repos, web pages, notes</h4>
    <p class="help">Used by Build, Convert and Upgrade with AI. A repo brings its README, file list and main source files; a web page is read for you (no key); anything else is kept as text.</p>
    <div class="row" style="gap:6px;flex-wrap:wrap"><input id="stc52-ref" placeholder="owner/repo, a github.com link, a web address, or paste text" style="flex:1 1 260px"><button class="btn small" id="stc52-refadd" type="button">Add</button></div>
    <div id="stc52-refs" style="margin-top:6px">${(STC52.refs||[]).map(r=>`<div class="row" style="gap:6px;align-items:center;margin:3px 0"><span class="chip">${esc(r.kind)}</span><span class="mini" style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">${esc(r.label)}</span><span class="mini muted">${Math.round((r.chars||0)/1000)}k chars</span><button class="btn ghost small" data-stc52refdel="${esc(r.id)}" aria-label="Remove reference">✕</button></div>`).join('')}</div>
    <label class="field" style="max-width:240px;margin-top:6px">Reference size per request (characters)<input type="number" id="stc52-refb" min="0" step="2000" value="${esc(String(STC52.refBudget))}"></label>
  </div>`;
  pickers.stc52=makePicker('#stc52-model',{value:model,role:'any',onchange:id=>{STC52.model=id;saveStc52();stc52Est();}});
  const q=s=>host.querySelector(s);
  q('#stc52-lang').onchange=e=>{STC52.lang=e.target.value;saveStc52();q('#stc52-otherwrap').style.display=STC52.lang==='other'?'':'none';};
  q('#stc52-other').onchange=e=>{STC52.other=e.target.value;saveStc52();};
  host.querySelectorAll('[data-stc52mode]').forEach(b=>b.onclick=()=>{STC52.mode=b.dataset.stc52mode;saveStc52();stc52Paint();});
  q('#stc52-cap').onchange=e=>{STC52.cap=Math.max(0,+e.target.value||0);saveStc52();stc52Est();};
  q('#stc52-max').onchange=e=>{STC52.maxOut=Math.max(512,+e.target.value||16000);saveStc52();stc52Est();};
  q('#stc52-refb').onchange=e=>{STC52.refBudget=Math.max(0,+e.target.value||0);saveStc52();stc52Est();};
  host.querySelectorAll('[data-stc52f]').forEach(c=>c.onchange=stc52Est);
  q('#stc52-go').onclick=stc52Run;
  const upl=q('#stc52-upload');if(upl)upl.onclick=()=>{const i=document.createElement('input');i.type='file';i.multiple=true;
    i.onchange=async()=>{for(const f of i.files){if(f.size>2e6){toast(f.name+' is over 2 MB — convert part of it',3000);continue;}STC52_UP[f.name]=await f.text();}stc52Paint();};i.click();};
  q('#stc52-refadd').onclick=async()=>{const inp=q('#stc52-ref'),b=q('#stc52-refadd');b.disabled=true;b.textContent='Reading…';
    try{const r=await ref52Add(inp.value);if(r)toast('Reference added: '+r.label,2200);inp.value='';}catch(e){toast('Could not add it: '+String(e.message||e),3600);}
    b.disabled=false;b.textContent='Add';stc52Paint();};
  host.querySelectorAll('[data-stc52refdel]').forEach(b=>b.onclick=()=>{STC52.refs=STC52.refs.filter(r=>r.id!==b.dataset.stc52refdel);saveStc52();stc52Paint();});
  if(STC52_OUT){
    const add=q('#stc52-add');if(add)add.onclick=()=>{const dir='converted-'+String(STC52.lang==='other'?STC52.other:STC52.lang).replace(/[^\w.-]+/g,'-').toLowerCase()+'/';
      Object.entries(STC52_OUT.files).forEach(([k,v])=>{WS.files[dir+k]=v;});wsSave();renderStudio();toast('Added to Studio under '+dir,2400);};
    const rp=q('#stc52-replace');if(rp)rp.onclick=()=>{if(!confirm('Replace every file in Studio with the '+Object.keys(STC52_OUT.files).length+' new one(s)? (Download the current ones first if you want to keep them.)'))return;
      WS.files=Object.assign({},STC52_OUT.files);const pg=Object.keys(WS.files).find(n=>isHtml52(n,WS.files[n]));WS.entry=pg||Object.keys(WS.files)[0];WS.active=WS.entry;wsSave();renderStudio();runPreview();toast('Studio now holds the converted project',2400);};
    const z=q('#stc52-zip');if(z)z.onclick=async()=>downloadBlob('glassbox-'+String(STC52.lang).replace(/[^\w-]+/g,'-')+'.zip',await makeZip(STC52_OUT.files));
    const c=q('#stc52-clear');if(c)c.onclick=()=>{STC52_OUT=null;stc52Paint();};
  }
  stc52Est();
}
function stc52Est(){
  const el=$('#stc52-est');if(!el)return;const model=(pickers.stc52&&pickers.stc52.get())||primaryModel();
  const src={};$$('[data-stc52f]').forEach(c=>{if(c.checked){const n=c.dataset.stc52f;src[n]=n in STC52_UP?STC52_UP[n]:(WS.files[n]||'');}});
  const e=est52(STC52.mode==='convert'?src:{brief:($('#stc52-desc')||{}).value||'x'.repeat(400)},Math.min(refsBlock52().length,+STC52.refBudget||0)+600,STC52.maxOut,priceIn(model),priceOut(model));
  el.textContent='About '+e.tin.toLocaleString()+' tokens in and up to '+e.tout.toLocaleString()+' out → '+(e.usd?'about '+money(e.usd):'free with this model')+(STC52.cap?' · stops at $'+STC52.cap:'')+'.';
}
