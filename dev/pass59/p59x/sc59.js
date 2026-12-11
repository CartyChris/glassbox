/* ═══ Sculta — a Rust/WebAssembly modeller (3D Editor → Sculta) ═══
   Sculta (github.com/wrong-nebula/sculta, GPL-3.0-or-later) turns a short pipe script into a watertight mesh,
   a four-view render and a .glb. Because it is GPL it is not copied into this file: it is fetched on first use
   from jsDelivr at a pinned version, checked against pinned SHA-256 sums, and run in an opaque sandboxed frame
   that cannot read this app. Models can call it as a tool and get the mesh's measurements back to fix their own script. */
const SC59={ver:'0.4.6',js:'THO16VSeAT1VBOpuP+cN5sfPC1oVm9QZamE+WfLX7h8=',wasm:'7MIFncm0CipaC+TeAUehIifb1FQFcU7PzKxrsj9FE9M='};
const SC59_EX='flange = box(4, 2, 0.4) | mat("brushed_steel", color=(0.55,0.68,0.85), metallic=0.9, roughness=0.25) | cut(cyl(0.5, 1)) | bevel(vertical, 0.08)\n'+
  'post = cyl(0.3, 1.6, z0=0.2, at=(1.4,0,0)) | mat("brass", color=(0.85,0.65,0.3), metallic=1, roughness=0.3)';
let SC59_F=null,SC59_LAST=null;const SC59_Q=new Map();
const SC59_DOC='<!doctype html><meta charset="utf-8"><script type="module">'+
  `const B='https://cdn.jsdelivr.net/npm/sculta-3d@${SC59.ver}/',H={js:'${SC59.js}',wasm:'${SC59.wasm}'};let E=null;`+
  'const get=async(p,h)=>{const r=await fetch(B+p);if(!r.ok)throw new Error("could not download Sculta ("+r.status+")");const b=await r.arrayBuffer();'+
  'const d=btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest("SHA-256",b))));if(d!==h)throw new Error(p+" did not match its pinned checksum — not run");return b;};'+
  'async function eng(){if(E)return E;const[js,w]=await Promise.all([get("lib/edge.mjs",H.js),get("wasm/sculta.wasm",H.wasm)]);'+
  'const m=await import(URL.createObjectURL(new Blob([js],{type:"text/javascript"})));E=await m.loadSculta(new Uint8Array(w));return E;}'+
  'addEventListener("message",async e=>{const q=e.data;if(e.source!==parent||!q||!q.sc59)return;'+
  'try{const en=await eng();if(q.op==="spec"){parent.postMessage({sc59:q.sc59,spec:en.spec({dialect:"pipe"})},"*");return;}'+
  'const s=en.createSession();try{const obs=s.eval(q.code,{strict:true});const png=s.exportScenePngBytes(q.size||640,"quad"),glb=s.exportSceneBytes("glb");'+
  'parent.postMessage({sc59:q.sc59,obs,png:png.buffer,glb:glb.buffer},"*",[png.buffer,glb.buffer]);}finally{s.free();}}'+
  'catch(err){parent.postMessage({sc59:q.sc59,error:String(err&&err.message||err)},"*");}});<\/script>';
function sc59Call(op,code){
  if(!SC59_F){SC59_F=document.createElement('iframe');SC59_F.setAttribute('sandbox','allow-scripts');SC59_F.title='Sculta engine';SC59_F.style.display='none';SC59_F.srcdoc=SC59_DOC;document.body.appendChild(SC59_F);
    addEventListener('message',e=>{const d=e.data;if(!SC59_F||e.source!==SC59_F.contentWindow||!d||!d.sc59)return;const p=SC59_Q.get(d.sc59);if(p){SC59_Q.delete(d.sc59);clearTimeout(p.t);d.error?p.no(new Error(d.error)):p.ok(d);}});}
  return new Promise((ok,no)=>{const id=uid(),t=setTimeout(()=>{SC59_Q.delete(id);no(new Error('Sculta did not answer in 60 s'));},60e3);SC59_Q.set(id,{ok,no,t});
    const send=()=>SC59_F.contentWindow.postMessage({sc59:id,op,code},'*');
    if(SC59_F.dataset.loaded)send();else SC59_F.addEventListener('load',()=>{SC59_F.dataset.loaded='1';send();},{once:true});});
}
/* PURE. One line a person (or a model) can act on, from Sculta's observation of every part. */
function sc59Sum(obs){
  const ps=Object.entries((obs&&obs.parts)||{});if(!ps.length)return 'no parts were made';
  return ps.map(([n,p])=>`${n}: ${p.tris} triangles, ${p.watertight?'watertight':'NOT watertight'}${p.non_manifold_edges?', '+p.non_manifold_edges+' non-manifold edges':''}, volume ${(+p.volume||0).toFixed(3)}, size ${(p.bbox_max||[]).map((v,i)=>(v-(p.bbox_min||[])[i]).toFixed(2)).join('×')}`).join('\n');
}
async function sc59Run(code){
  const r=await sc59Call('run',code);SC59_LAST={code,obs:r.obs,png:r.png,glb:r.glb,ts:nowISO()};sc59Show();return SC59_LAST;
}
/* A model writes the script from a description; when Sculta rejects it, the error goes back once for a fix. */
async function sc59Ask(desc){
  const spec=(await sc59Call('spec')).spec,model=(pickers.sc59&&pickers.sc59.value)||primaryModel();
  const sys='You write Sculta-Pipe scripts. Reference:\n'+spec+'\nReturn ONLY the script — no prose, no fence. Name each part; give every part a mat(...).';
  const msgs=[{role:'system',content:sys},{role:'user',content:desc}];
  for(let i=0;i<2;i++){
    const acc=await streamComplete({model,maxTokens:2500,messages:msgs},null,null,'sculta');
    const code=String(acc.content||'').replace(/<think>[\s\S]*?<\/think>/gi,'').replace(/^```\w*\n?|```\s*$/gm,'').trim();
    $('#sc59-code').value=code;
    try{return await sc59Run(code);}catch(e){if(i)throw e;msgs.push({role:'assistant',content:code},{role:'user',content:'Sculta rejected it: '+e.message+'\nFix the script and return it whole.'});}
  }
}
function sc59Show(){
  const v=$('#sc59-view'),st=$('#sc59-st');if(!v||!SC59_LAST)return;
  const u=URL.createObjectURL(new Blob([SC59_LAST.png],{type:'image/png'}));
  v.innerHTML=`<img src="${u}" alt="Four views of the model" style="width:100%;display:block">`;if(st)st.textContent=sc59Sum(SC59_LAST.obs);
  $$('#sc59 [data-sc59need]').forEach(b=>b.disabled=false);
}
function sc59Render(){
  const host=$('#sc59');if(!host||host.dataset.on)return;host.dataset.on='1';
  host.innerHTML=`<div class="sc59"><div>
      <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px"><input id="sc59-desc" placeholder="Describe a part — a bracket with two holes, a chess rook…" style="flex:1 1 220px;min-width:0"><div class="mp" id="sc59-mp" style="flex:1 1 200px"></div><button class="btn" id="sc59-ask">${ic40('sparkles')} Model it</button></div>
      <textarea id="sc59-code" spellcheck="false" aria-label="Sculta script">${esc(SC59_EX)}</textarea>
      <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn" id="sc59-run">${ic40('zap')} Build</button>
        <button class="btn ghost" id="sc59-open" data-sc59need disabled>Open in the 3D editor</button><button class="btn ghost" id="sc59-dl" data-sc59need disabled>Download .glb</button></div>
      <p class="help">Sculta ${SC59.ver} (GPL-3.0) downloads from jsDelivr the first time (about 1.3 MB), is checked against pinned checksums and runs walled off from the app. ⌘/Ctrl+Enter builds.</p></div>
    <div><div class="sc59-view" id="sc59-view"><p class="help" style="padding:16px">Press Build to see four views of the model.</p></div><pre class="mini" id="sc59-st" style="white-space:pre-wrap;margin-top:8px"></pre></div></div>`;
  pickers.sc59=makePicker('#sc59-mp',{value:primaryModel(),role:'any'});
  const busy=async(b,f)=>{const t=b.innerHTML;b.disabled=true;b.textContent='Working…';try{await f();}catch(e){$('#sc59-st').textContent='Did not build: '+String(e.message||e);}finally{b.disabled=false;b.innerHTML=t;}};
  $('#sc59-run').onclick=e=>busy(e.currentTarget,()=>sc59Run($('#sc59-code').value));
  $('#sc59-code').onkeydown=e=>{if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();$('#sc59-run').click();}};
  $('#sc59-ask').onclick=e=>{const d=$('#sc59-desc').value.trim();if(!d)return toast('Describe the part first',2200);busy(e.currentTarget,()=>sc59Ask(d));};
  $('#sc59-open').onclick=()=>{if(!SC59_LAST)return;ed3Send('import',{name:'sculta.glb',buf:SC59_LAST.glb.slice(0)});$('#three-nav [data-tsub="editor"]').click();};
  $('#sc59-dl').onclick=()=>{if(!SC59_LAST)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([SC59_LAST.glb],{type:'model/gltf-binary'}));a.download='sculta.glb';a.click();};
  if(SC59_LAST)sc59Show();
}
const SC59_TOOL={name:'sculta_build',description:'Build a 3D model from a Sculta-Pipe script (Rust/WebAssembly CAD-style modeller: box, cyl, sphere, cut, add, bevel, mat…). '+
  'Returns each part\'s triangle count, watertightness, volume and size so you can check and fix it; the model appears in 3D Editor → Sculta.',
  schema:{type:'object',properties:{code:{type:'string',description:'Sculta-Pipe script, e.g. part = box(2,1,0.2) | cut(cyl(0.2,1)) | mat("steel")'}},required:['code']},source:'sculta'};
async function sc59ToolCall(args){
  try{const r=await sc59Run(String(args&&args.code||''));const h=$('#sc59-code');if(h)h.value=r.code;return 'Built.\n'+sc59Sum(r.obs);}
  catch(e){return 'Sculta rejected the script: '+String(e.message||e);}
}
