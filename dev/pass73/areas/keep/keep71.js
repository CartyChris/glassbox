/* ═══════════════════ PASS 71 · nothing you made gets lost on the way ═══════════════════ */
/* PURE. Turn a project of several files into one page that runs on its own. Files go in exactly as written (a "$&" in a
   script used to be changed by the replacement), deferred scripts still run after the page, and ES modules find each other. */
function inline71(html,files,entry){
  const F=files||{},names=Object.keys(F),mods={};
  const find=(ref,from)=>{
    const clean=String(ref||'').trim().replace(/[?#].*$/,'');if(!clean||/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(clean))return null;
    const walk=p=>p.split('/').reduce((a,x)=>{if(x==='..')a.pop();else if(x&&x!=='.')a.push(x);return a;},[]).join('/');
    const at=walk((clean[0]==='/'?'':String(from||'').replace(/[^/]*$/,''))+clean),root=walk(clean);
    return [at,root].find(p=>names.includes(p)&&p!==entry)||null;
  };
  const b64=(type,text)=>'data:'+type+';base64,'+btoa(unescape(encodeURIComponent(String(text))));
  const js=t=>String(t).replace(/<\/(script)/gi,'<\\/$1'),cssSafe=t=>String(t).replace(/<\/(style)/gi,'<\\/$1');
  const css=(name,seen)=>cssSafe(String(F[name]).replace(/@import\s+(?:url\(\s*)?["']?([^"')\s;]+)["']?\s*\)?\s*([^;]*);/gi,(m,ref,media)=>{
    const f=find(ref,name);if(!f||!/\.css$/i.test(f)||seen.includes(f))return m;
    const t=css(f,seen.concat(f));return media.trim()?'@media '+media.trim()+'{'+t+'}':t;
  }).replace(/url\(\s*(['"]?)([^'")]+\.svg)\1\s*\)/gi,(m,q,ref)=>{const f=find(ref,name);return f?'url("'+b64('image/svg+xml',F[f])+'")':m;}));
  /* an import of another file becomes a name that the page's import map knows */
  const wire=(code,from)=>String(code).replace(/(\bfrom\s*|\bimport\s*\(?\s*)(["'])(\.{0,2}\/[^"'\n]+)\2/g,(m,kw,q,ref)=>{
    let f=null;for(const end of ['','.js','.mjs','/index.js'])if((f=find(ref+end,from)))break;
    if(!f||!/\.m?js$/i.test(f))return m;
    if(!(f in mods)){mods[f]='';mods[f]=wire(F[f],f);}
    return kw+q+'gb71/'+f+q;
  });
  let late='';
  let out=String(html||'').replace(/<link\b[^>]*>/gi,tag=>{
    const f=find((tag.match(/\bhref\s*=\s*["']([^"']+)["']/i)||[])[1],entry);if(!f)return tag;
    if(/\.css$/i.test(f)){const media=(tag.match(/\bmedia\s*=\s*["']([^"']+)["']/i)||[])[1];
      return '<style'+(media?' media="'+media+'"':'')+'>\n'+css(f,[f])+'\n</style>';}
    return /\.svg$/i.test(f)?tag.replace(/(\bhref\s*=\s*["'])[^"']+/i,(m,a)=>a+b64('image/svg+xml',F[f])):tag;
  }).replace(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi,(m,attrs,body)=>{
    const src=(attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i)||[])[1],mod=/\btype\s*=\s*["']?module\b/i.test(attrs);
    if(!src)return mod?'<script'+attrs+'>'+wire(body,entry)+'<\/script>':m;
    const f=find(src,entry);if(!f||!/\.m?js$/i.test(f))return m;
    const keep=attrs.replace(/\s*\b(?:src|integrity|crossorigin)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,'').replace(/\s*\b(?:defer|async)\b(?:\s*=\s*(?:"[^"]*"|'[^']*'))?/gi,'');
    const tag='<script'+keep+'>\n'+js(mod?wire(F[f],f):F[f])+'\n<\/script>';
    if(mod||!/\b(?:defer|async)\b/i.test(attrs))return tag;
    late+=tag;return '';
  }).replace(/(<(?:img|source|image)\b[^>]*?\b(?:src|href)\s*=\s*["'])([^"']+\.svg)(["'])/gi,(m,a,ref,z)=>{const f=find(ref,entry);return f?a+b64('image/svg+xml',F[f])+z:m;});
  if(late){const i=out.toLowerCase().lastIndexOf('</body>');out=i<0?out+late:out.slice(0,i)+late+out.slice(i);}
  if(Object.keys(mods).length){
    /* The addresses are made inside the page: the site's security policy allows blob: scripts and not data: ones, and a
       sandboxed page cannot read an address made outside it. A map the page brought along is joined, not replaced. */
    let own={};
    out=out.replace(/<script\b[^>]*\btype\s*=\s*["']?importmap["']?[^>]*>([\s\S]*?)<\/script\s*>/i,(m,body)=>{try{own=JSON.parse(body);return '';}catch(_){return m;}});
    const lit=v=>JSON.stringify(v).replace(/</g,'\\u003c');
    out=lxInjectHead(out,'<script>(function(){var s='+lit(mods)+',j='+lit(own)+',i=j.imports=j.imports||{};for(var n in s)i["gb71/"+n]=URL.createObjectURL(new Blob([s[n]],{type:"text/javascript"}));'+
      'var e=document.createElement("script");e.type="importmap";e.textContent=JSON.stringify(j);document.currentScript.after(e);})();<\/script>');
  }
  return out;
}

/* ── Studio keeps its versions ── */
/* PURE. What is different between two sets of files, in a few words; '' when nothing is. */
function sv71Change(a,b){
  const A=a||{},B=b||{},lines=t=>String(t==null?'':t).split('\n').length,out=[];
  [...new Set(Object.keys(A).concat(Object.keys(B)))].forEach(n=>{
    if(!(n in A))return out.push('added '+n);
    if(!(n in B))return out.push('removed '+n);
    if(A[n]===B[n])return;
    const d=lines(B[n])-lines(A[n]);out.push(n+(d?' '+(d>0?'+':'\u2212')+Math.abs(d)+(Math.abs(d)===1?' line':' lines'):' edited'));
  });
  return out.slice(0,3).join(', ')+(out.length>3?' and '+(out.length-3)+' more':'');
}
/* PURE. Newest first; at most 40 versions and about 8 MB, but always the newest one. */
function sv71Trim(list,max,bytes){
  let n=0,used=0;const size=v=>Object.values(v.files||{}).reduce((s,t)=>s+String(t).length,0);
  for(const v of list){const z=size(v);if(n>=(max||40)||(n&&used+z>(bytes||8e6)))break;used+=z;n++;}
  return list.slice(0,n);
}
/* Each project has its own history. */
const sv71Key=pid=>{const p=pid||ACTIVE_PROJECT;return SV71_KEY+(p==='default'?'':':'+p);};
function sv71Keep(files,entry,why){
  const has=Object.values(files||{}).some(t=>String(t).trim());if(!has)return;
  SV71.q=SV71.q.then(async()=>{
    const list=await IDB.getStrict(sv71Key())||[];
    if(list[0]&&!sv71Change(list[0].files,files))return;
    list.unshift({id:uid(),ts:nowISO(),entry,why:why||'',files});
    SV71.failed=await IDB.set(sv71Key(),sv71Trim(list))===false;
  }).catch(e=>{SV71.failed=true;console.warn('[studio versions]',e);}).then(()=>{if(SV71.open)sv71Render();});
}
/* Called on every save. Typing is one version per two minutes; anything that replaces text from outside the editor is its own. */
function sv71Note(typing){
  if(SPILL54.hold||!WS||!WS.files)return;
  const was=SV71.seen,entry=SV71.entry;
  if(was&&!sv71Change(was,WS.files))return;
  SV71.seen=Object.assign({},WS.files);SV71.entry=WS.entry;
  if(!was)return;
  if(typing&&Date.now()-SV71.typed<120000)return;
  SV71.typed=typing?Date.now():0;
  sv71Keep(was,entry,'Before: '+(typing?'typing in '+WS.active:sv71Change(was,WS.files)));
}
async function sv71List(){try{return await IDB.getStrict(sv71Key())||[];}catch(_){return null;}}
async function sv71Render(){
  const host=$('#st-hist71');if(!host)return;host.hidden=!SV71.open;if(!SV71.open)return;
  const list=await sv71List();
  host.innerHTML=(SV71.failed?'<p class="help">The newest change could not be kept: browser storage is full or off.</p>':'')+
    (list===null?'<p class="help">The earlier versions could not be read just now.</p>':!list.length?'<p class="help">No earlier versions yet. Studio keeps one each time something changes your files.</p>':
    list.map(v=>`<div class="sv71"><b>${esc(ago40(v.ts)||'')}</b><span>${esc(v.why)}</span>
      <div class="row"><button class="btn ghost small" data-sv71="${esc(v.id)}">Go back to this</button><button class="btn ghost small" data-sv71c="${esc(v.id)}">Keep in Creations</button></div></div>`).join(''));
  const pick=id=>(list||[]).find(v=>v.id===id);
  host.querySelectorAll('[data-sv71]').forEach(b=>b.onclick=()=>{const v=pick(b.dataset.sv71);if(v)sv71Back(v);});
  host.querySelectorAll('[data-sv71c]').forEach(b=>b.onclick=()=>{const v=pick(b.dataset.sv71c);if(!v)return;
    creationSave({title:'Studio, '+new Date(v.ts).toLocaleString([],{dateStyle:'medium',timeStyle:'short'}),type:creationTypeOf(v.files),files:Object.assign({},v.files),entry:v.entry});toast('Kept in Creations',2200);});
}
/* Going back is a change like any other, so what you leave is kept too. */
function sv71Back(v){
  WS.files=Object.assign({},v.files);WS.entry=v.entry&&v.files[v.entry]!=null?v.entry:pickEntry(v.files);WS.active=WS.entry;
  wsSave();renderStudio();runPreview();toast('Back to that version. What you had is in History.',3200);
}
/* For a toast: says where the old work is, when there was work. Call before the files change. */
function sv71Said(){return studioUnsaved69(WS,CREATIONS,DEFAULT_WS)?' Your previous files are in Studio, History.':'';}
function sv71Boot(){
  SV71.seen=Object.assign({},WS.files);SV71.entry=WS.entry;
  const b=$('#st-history71');if(b)b.onclick=()=>{SV71.open=!SV71.open;b.setAttribute('aria-expanded',SV71.open);sv71Render();};
}
/* One page sent to Studio from elsewhere. */
function studioTake71(html){
  const said=sv71Said();WS.files=WS.files||{};WS.files['index.html']=html;WS.entry=WS.active='index.html';wsSave();
  go('studio');renderStudio();runPreview();return said;
}

/* ── long lists belong to the project they were made in ── */
/* The full chat, run and creation lists live in IndexedDB, and switching project used to move only the short copies, so
   one project's chats turned up in the other. Throws when the browser cannot store the move; nothing has changed then. */
async function spill71Swap(from,to){
  const keys=Object.keys(SPILL54.keys).filter(k=>PROJECT_KEYS.includes(k));if(!SPILL54.ok)return;
  for(const k of keys)if(await IDB.set('p.'+from+'.spill54:'+k,SPILL54.spilled[k]?SPILL54.mem[k]:null)===false)throw new Error('browser storage is full');
  const next={};for(const k of keys)next[k]=await IDB.getStrict('p.'+to+'.spill54:'+k);
  SPILL54.hold=true;                                                     // from here to the reload nothing else writes them
  const meta=spill54Meta();
  for(const k of keys){await IDB.set('spill54:'+k,next[k]||null);if(next[k])meta[k]={at:Date.now()};else delete meta[k];}
  spill54SetMeta(meta);
}
/* How many are kept. Without IndexedDB the small old limits stand, because localStorage could not hold more. */
/* Until the database has answered, and during the self-test, the large limit holds: cutting to the small one then threw chats away
   that were only waiting to be read. When it did refuse (SPILL54.off holds how many were here), no more than that is cut. */
function keepMax71(k){const c=k==='creations',off=SPILL54.off;return off?Math.max(c?200:60,+off[k]||0):c?600:250;}

/* ── a backup that holds everything it says it holds ── */
const BACKUP71=['assistantchats','runs','lib','prompts','design','dsvector','tasks','goldens','researchsessions','artifacts','artlib','assetIndex','genAssets'];
/* The pictures and files behind those lists, newest first, up to a size a browser can still save in one file. */
async function backup71(out,max){
  const take=async(k,v)=>{if(v==null)return;const n=JSON.stringify(v).length;if(used+n>max){left++;return;}used+=n;out.idb[k]=v;};
  let used=0,left=0;
  const d=out.data||{},ids=(l,p)=>(Array.isArray(l)?l:[]).map(x=>x&&x.id&&p+x.id).filter(Boolean);
  const keys=[ED3_KEPT69,ED3_AT69].concat(PROJECTS.map(p=>sv71Key(p.id)),ids((d.artlib||[]).filter(x=>x&&x.stored),'artlib:'),ids(d.assetIndex,'asset.'),ids(d.genAssets,'genasset.'));
  for(const k of keys){try{await take(k,await IDB.getStrict(k));}catch(_){left++;}}
  if(left)out.leftOut=left;
  return left;
}

/* ── Send to… Create and Design deliver what was sent ── */
/* PURE. A picture or film as something an <img> can show, or null when it would have to be fetched. */
function media71(d){
  const s=typeof d==='string'?d.trim():d&&typeof d==='object'?String(d.dataUrl||d.svg||d.url||'').trim():'';
  if(/^data:(image|video)\//i.test(s))return s;
  return /^<svg[\s>]/i.test(s)?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s):null;
}
/* PURE. The main colour and the mode in whatever a palette was written as: tokens, JSON, CSS or a list. */
function pal71(d){
  let o=d;if(typeof o==='string'){try{o=JSON.parse(o);}catch(_){}}
  const hex=v=>{const m=/#([0-9a-f]{6}|[0-9a-f]{3})\b/i.exec(String(v));if(!m)return '';const h=m[1].toLowerCase();return '#'+(h.length===3?h.replace(/./g,'$&$&'):h);};
  const flat=typeof o==='string'?Object.fromEntries([...o.matchAll(/(--?[\w-]+|\w+)\s*[:=]\s*["']?(#[0-9a-f]{3,6})\b/gi)].map(m=>[m[1],m[2]]))
    :Object.assign({},...[o].concat(Object.values(o||{})).filter(x=>x&&typeof x==='object').map(x=>Object.fromEntries(Object.entries(x).filter(([,v])=>typeof v==='string'))));
  const named=rx=>{const k=Object.keys(flat).find(n=>rx.test(n)&&hex(flat[n]));return k?hex(flat[k]):'';};
  const all=(typeof o==='string'?o.match(/#[0-9a-f]{3,6}\b/gi)||[]:Object.values(flat)).map(hex).filter(Boolean);
  const lch=all.map(h=>[h,hexToOklch(h)]).filter(x=>x[1]).sort((a,b)=>b[1].c-a[1].c);
  const seed=named(/^-*(acc|accent|primary|brand|seed)$/i)||(lch[0]||[])[0]||'',bg=named(/^-*(bg|background|surface|paper)$/i);
  return seed?{seed,mode:bg?(hexToOklch(bg).l<0.5?'dark':'light'):''}:null;
}
async function connToGen(p){
  if(p.kind==='prompt'){
    GENTAB='image';go('gen');renderGenStudio();const i=$('#gen-prompt');if(i)i.value=String(p.data||'');
    toast('Prompt ready in Create Studio',2200);return '#gen-prompt';
  }
  const url=media71(p.data);
  if(!url){go('gen');toast('Download that '+p.kind+' first, then bring it in: Create can only keep one that carries its own data',5000);return '#gen-body';}
  const ext=(/^data:\w+\/([a-z0-9]+)/i.exec(url)||[])[1]||'png';
  const nm=(name69(p.title)||p.kind).replace(/[^\w -]+/g,'').trim().slice(0,60)||p.kind;
  const rec=await genSaveAsset({kind:p.kind,name:nm+'.'+ext.replace('jpeg','jpg').replace('quicktime','mov'),dataUrl:url,meta:{model:p.from?'from '+p.from:''}});
  GENTAB='assets';go('gen');renderGenStudio();if(rec)toast('Added to Assets in Create Studio',2600);
  return '#gen-body';
}
async function connToDesign(p){
  const show=panel=>{DESIGN.panel=panel;saveDesign();go('design');renderDesign();};
  if(p.kind==='palette'){
    const c=pal71(p.data);if(c){DESIGN.seed=c.seed;if(c.mode)DESIGN.mode=c.mode;}
    show('palette');toast(c?'Palette built from '+c.seed:'No colour found in that, so the palette is unchanged',3000);return '#ds-panel';
  }
  if(p.kind==='html'){show('slop');const t=$('#slop-in');if(t){t.value=String(p.data||'');$('#slop-run').click();}
    toast('Page loaded into the AI-look check',2600);return '#slop-in';}
  const url=media71(p.data);show('paint');
  if(!url){toast('Download that picture first, then open it in Paint',4000);return '#ds-panel';}
  const c=$('#dsp-canvas'),im=new Image();
  im.onload=()=>{if(!DSP_CTX||!c||!c.isConnected)return;dspSnapshot();const w=im.width||c.width,h=im.height||c.height,s=Math.min(c.width/w,c.height/h,1);
    DSP_CTX.globalAlpha=1;DSP_CTX.drawImage(im,0,0,w*s,h*s);toast('Picture placed in Paint. Undo takes it out.',2800);};
  im.onerror=()=>toast('That picture could not be read',3000);im.src=url;
  return '#dsp-canvas';
}

