/* ═══════════════════ PASS 61 · Mac apps and folders as attachments ═══════════════════
   A Mac app is a folder (Name.app/Contents/…). Chrome and Safari zip it when it is picked in a file picker
   (Name.app.zip), and a drop from Finder arrives as a directory. Either way it is READ, never run: its
   Info.plist, the chips its program is built for, what it is built with, the permissions it asks for and its
   layout. Binaries are never sent to a model. A zip is read from its index, so a 500 MB app is never loaded. */
const ATT61_CPU={7:'Intel 32-bit',0x01000007:'Intel',12:'ARM 32-bit',0x0100000C:'Apple silicon',0x0200000C:'arm64_32'};
const ATT61_MAX_FILES=60000;
const ATT61_APP=/^(.*?\.app)\/(?:Contents\/)?Info\.plist$/;

/* PURE. A binary property list (bplist00) as a plain value. Bounded: a crafted file cannot recurse or fan out forever. */
function att61Bplist(u){
  const dv=new DataView(u.buffer,u.byteOffset,u.byteLength),t=u.length-32;
  if(t<8)throw new Error('binary plist too short');
  const oSize=u[t+6],rSize=u[t+7],num=Number(dv.getBigUint64(t+8)),top=Number(dv.getBigUint64(t+16)),tab=Number(dv.getBigUint64(t+24));
  if(!oSize||!rSize||top>=num||tab+num*oSize>t)throw new Error('bad binary plist');
  const int=(at,n)=>{let v=0;for(let i=0;i<n;i++)v=v*256+u[at+i];return v;};
  const lat=new TextDecoder('latin1');let budget=20000;
  const obj=(i,d)=>{
    if(d>40||--budget<0)throw new Error('plist too deep');
    let at=int(tab+i*oSize,oSize);const m=u[at],hi=m>>4,lo=m&15;
    const len=()=>{if(lo<15){at+=1;return lo;}const n=1<<(u[at+1]&15),v=int(at+2,n);at+=2+n;return v;};
    switch(hi){
      case 0:return lo===8?false:lo===9?true:null;
      case 1:return lo===3?Number(dv.getBigInt64(at+1)):int(at+1,1<<lo);
      case 2:return lo===2?dv.getFloat32(at+1):dv.getFloat64(at+1);
      case 3:return new Date((dv.getFloat64(at+1)+978307200)*1000).toISOString();
      case 4:return '('+len()+' bytes of data)';
      case 5:{const n=len();return lat.decode(u.subarray(at,at+n));}
      case 6:{const n=len();let s='';for(let k=0;k<n;k++)s+=String.fromCharCode(dv.getUint16(at+2*k));return s;}
      case 8:return int(at+1,lo+1);
      case 10:{const n=len();return Array.from({length:n},(_,k)=>obj(int(at+k*rSize,rSize),d+1));}
      case 13:{const n=len(),o={};for(let k=0;k<n;k++)o[obj(int(at+k*rSize,rSize),d+1)]=obj(int(at+(n+k)*rSize,rSize),d+1);return o;}
    }
    return null;
  };
  return obj(top,0);
}
/* PURE. A property list, XML or binary, as a plain value. */
function att61Plist(bytes){
  const u=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
  if(u.length>=8&&String.fromCharCode(...u.subarray(0,8))==='bplist00')return att61Bplist(u);
  const doc=new DOMParser().parseFromString(new TextDecoder().decode(u),'application/xml'),root=doc.querySelector('plist>*');
  if(!root)throw new Error('not a property list');
  const val=n=>{switch(n.tagName){
    case 'dict':{const o={},k=[...n.children];for(let i=0;i+1<k.length;i+=2)o[k[i].textContent]=val(k[i+1]);return o;}
    case 'array':return [...n.children].map(val);
    case 'true':return true;case 'false':return false;
    case 'integer':return parseInt(n.textContent,10);case 'real':return parseFloat(n.textContent);
    case 'data':return '(data)';default:return n.textContent;}};
  return val(root);
}
/* PURE. Which chips a program is built for, from the first bytes of its executable (Mach-O, thin or universal). */
function att61Arch(b){
  const u=b instanceof Uint8Array?b:new Uint8Array(b);if(u.length<8)return [];
  const dv=new DataView(u.buffer,u.byteOffset,u.byteLength),m=dv.getUint32(0),name=c=>ATT61_CPU[c]||('cpu type '+c);
  if(m===0xCAFEBABE||m===0xCAFEBABF){const w=m===0xCAFEBABF?32:20,n=Math.min(dv.getUint32(4),16),out=[];
    for(let i=0;i<n&&12+i*w<=u.length;i++)out.push(name(dv.getUint32(8+i*w)));return out;}
  if(m===0xCFFAEDFE||m===0xCEFAEDFE)return [name(dv.getUint32(4,true))];
  if(m===0xFEEDFACF||m===0xFEEDFACE)return [name(dv.getUint32(4))];
  return [];
}

/* A zip read from its index: path → {size, read(n)}. Only what is asked for is inflated, and only as far as asked. */
async function att61ZipIndex(blob){
  const tn=Math.min(blob.size,65557),tail=new Uint8Array(await blob.slice(blob.size-tn).arrayBuffer()),tv=new DataView(tail.buffer);
  let e=-1;for(let i=tail.length-22;i>=0;i--)if(tv.getUint32(i,true)===0x06054b50){e=i;break;}
  if(e<0)throw new Error('not a zip');
  let n=tv.getUint16(e+10,true),cdSize=tv.getUint32(e+12,true),cdOff=tv.getUint32(e+16,true);
  if((n===0xFFFF||cdOff===0xFFFFFFFF)&&e>=20&&tv.getUint32(e-20,true)===0x07064b50){   // zip64
    const z=Number(tv.getBigUint64(e-12,true)),r=new DataView(await blob.slice(z,z+56).arrayBuffer());
    n=Number(r.getBigUint64(32,true));cdSize=Number(r.getBigUint64(40,true));cdOff=Number(r.getBigUint64(48,true));}
  const cd=new Uint8Array(await blob.slice(cdOff,cdOff+cdSize).arrayBuffer()),dv=new DataView(cd.buffer),dec=new TextDecoder(),out=new Map();
  for(let p=0,k=0;k<n&&p+46<=cd.length&&dv.getUint32(p,true)===0x02014b50;k++){
    const method=dv.getUint16(p+10,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true);
    let csize=dv.getUint32(p+20,true),usize=dv.getUint32(p+24,true),off=dv.getUint32(p+42,true);
    const name=dec.decode(cd.subarray(p+46,p+46+nl));
    for(let q=p+46+nl,end=q+xl;q+4<=end;){const id=dv.getUint16(q,true),sz=dv.getUint16(q+2,true);
      if(id===1){let r=q+4;if(usize===0xFFFFFFFF){usize=Number(dv.getBigUint64(r,true));r+=8;}if(csize===0xFFFFFFFF){csize=Number(dv.getBigUint64(r,true));r+=8;}if(off===0xFFFFFFFF)off=Number(dv.getBigUint64(r,true));}
      q+=4+sz;}
    p+=46+nl+xl+cl;
    if(!name.endsWith('/'))out.set(name,{size:usize,read:m=>att61ZipRead(blob,off,method,csize,usize,m)});
  }
  return out;
}
async function att61ZipRead(blob,off,method,csize,usize,max){
  const h=new DataView(await blob.slice(off,off+30).arrayBuffer()),start=off+30+h.getUint16(26,true)+h.getUint16(28,true);
  const raw=blob.slice(start,start+csize),want=Math.min(max||usize,usize);
  if(method===0)return new Uint8Array(await raw.slice(0,want).arrayBuffer());
  if(method!==8)throw new Error('zip compression method '+method);
  const rd=raw.stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),parts=[];let got=0;
  while(got<want){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;}
  rd.cancel().catch(()=>{});
  const u=new Uint8Array(Math.min(got,want));let o=0;for(const v of parts){if(o>=u.length)break;const t=v.subarray(0,u.length-o);u.set(t,o);o+=t.length;}
  return u;
}
/* Files from a folder picker → path → {size, read(n)}. */
const att61FromFiles=fs=>new Map([...fs].map(f=>[f.webkitRelativePath||f.name,{size:f.size,read:m=>f.slice(0,m||f.size).arrayBuffer().then(b=>new Uint8Array(b))}]));
/* A folder dropped from Finder (a FileSystemDirectoryEntry) → the same map, walked breadth-first and bounded. */
async function att61FromEntry(root,cap){
  cap=cap||ATT61_MAX_FILES;const map=new Map(),q=[[root,root.name]];
  const ls=d=>new Promise(res=>{const r=d.createReader(),all=[];const step=()=>r.readEntries(b=>{if(!b.length)return res(all);all.push(...b);step();},()=>res(all));step();});
  while(q.length&&map.size<cap){const [d,p]=q.shift();
    for(const k of await ls(d)){const kp=p+'/'+k.name;if(LX_JUNK.test(kp+(k.isDirectory?'/':'')))continue;
      if(k.isDirectory)q.push([k,kp]);
      else if(map.size<cap)map.set(kp,{size:null,read:m=>new Promise((a,b)=>k.file(a,b)).then(f=>(m?f.slice(0,m):f).arrayBuffer()).then(b=>new Uint8Array(b))});}}
  return map;
}

const att61Words=k=>k.replace(/^NS|UsageDescription$/g,'').replace(/([a-z])([A-Z])/g,'$1 $2');
const ATT61_BUILT=[[/Electron Framework\.framework\//,'Electron (Chromium + Node.js)'],[/Chromium Embedded Framework\.framework\//,'CEF (embedded Chromium)'],
  [/(FlutterMacOS|Flutter)\.framework\//,'Flutter'],[/(^|\/)Qt\w*\.framework\/|libqcocoa/,'Qt'],[/Python\.framework\/|\/lib\/python3\.\d+\//,'Python'],
  [/Contents\/(Java|runtime|PlugIns\/(jdk|jre)[^/]*)\//,'Java'],[/UnityPlayer|\/Data\/Managed\/UnityEngine/,'Unity'],[/MonoBundle\/|Xamarin|Microsoft\.Maui/,'.NET'],
  [/Contents\/Resources\/app\.asar$/,'an app.asar bundle'],[/libwebview|WebView2|tauri/i,'Tauri']];
/* An Electron app's package.json, from inside app.asar (header JSON, then the files). Bounded and best-effort. */
async function att61Asar(ent){
  try{const h=new DataView((await ent.read(16)).buffer),n=h.getUint32(4,true),jl=h.getUint32(12,true);
    if(jl>16e6)return null;const all=await ent.read(16+jl),hdr=JSON.parse(new TextDecoder().decode(all.subarray(16,16+jl))),pj=hdr.files&&hdr.files['package.json'];
    if(!pj||pj.size>200000)return null;
    const at=8+n+(+pj.offset);if(at+pj.size>64e6)return null;   // ponytail: reads from the start; a deep package.json in a huge asar is skipped
    const b=await ent.read(at+pj.size);return new TextDecoder().decode(b.subarray(at,at+pj.size));
  }catch(_){return null;}
}
/* What an app is, in words a model can use. Reads Info.plist, the executable's first 4 KB, and (Electron) package.json. */
async function att61AppText(map,root){
  const ios=!map.has(root+'/Contents/Info.plist'),C=root+(ios?'/':'/Contents/'),all=[...map.keys()].filter(k=>k.startsWith(root+'/'));
  let p={},perr='';try{p=att61Plist(await map.get(C+'Info.plist').read())||{};}catch(e){perr=String(e&&e.message||e);}
  const kids=pre=>[...new Set(all.filter(k=>k.startsWith(pre)).map(k=>k.slice(pre.length).split('/')[0]))].filter(Boolean);
  const exe=p.CFBundleExecutable&&map.get(C+(ios?'':'MacOS/')+p.CFBundleExecutable);
  let arch=[];try{arch=exe?att61Arch(await exe.read(4096)):[];}catch(_){}
  const fw=kids(C+'Frameworks/'),plug=kids(C+'PlugIns/'),res=kids(C+'Resources/'),langs=res.filter(n=>/\.lproj$/.test(n)).map(n=>n.slice(0,-6)).filter(n=>n!=='Base');
  const built=ATT61_BUILT.filter(([re])=>all.some(k=>re.test(k))).map(([,w])=>w);
  if(!ios&&p.UIDeviceFamily)built.push('Mac Catalyst (an iPad app on the Mac)');
  const L=[];const add=(k,v)=>{if(v!=null&&v!==''&&!(Array.isArray(v)&&!v.length))L.push(k+': '+(Array.isArray(v)?v.join(', '):v));};
  const nm=p.CFBundleDisplayName||p.CFBundleName||root.split('/').pop().replace(/\.app$/,'');
  L.push((ios?'iPhone/iPad app':'Mac app')+': '+nm+'  ('+root.split('/').pop()+')');
  add('Bundle id',p.CFBundleIdentifier);
  add('Version',[p.CFBundleShortVersionString,p.CFBundleVersion&&p.CFBundleVersion!==p.CFBundleShortVersionString?'build '+p.CFBundleVersion:''].filter(Boolean).join(' · '));
  add('Needs',ios?(p.MinimumOSVersion&&'iOS '+p.MinimumOSVersion+' or later'):(p.LSMinimumSystemVersion&&'macOS '+p.LSMinimumSystemVersion+' or later'));
  add('Runs on',arch.length?[...new Set(arch)].join(' + ')+(new Set(arch).size>1?' (universal)':''):exe?'(the executable is a script or an unknown format)':null);
  add('Built with',built);
  if(fw.includes('Sparkle.framework'))add('Updates','itself, with Sparkle');
  add('Category',String(p.LSApplicationCategoryType||'').replace(/^public\.app-category\./,'').replace(/-/g,' '));
  if(p.LSUIElement===true||p.LSUIElement==='1')add('Shows as','a menu-bar app (no Dock icon)');
  add('Asks permission for',Object.keys(p).filter(k=>/^NS\w+UsageDescription$/.test(k)).map(k=>att61Words(k)+' — “'+String(p[k]).slice(0,160)+'”'));
  add('Opens',(p.CFBundleDocumentTypes||[]).map(d=>(d.CFBundleTypeName||'')+((d.CFBundleTypeExtensions||d.LSItemContentTypes||[]).length?' ('+(d.CFBundleTypeExtensions||d.LSItemContentTypes).slice(0,8).join(', ')+')':'')).filter(Boolean).slice(0,20));
  add('Links it handles',[].concat(...(p.CFBundleURLTypes||[]).map(u=>(u.CFBundleURLSchemes||[]).map(x=>x+'://'))).slice(0,20));
  add('Frameworks ('+fw.length+')',fw.slice(0,40));
  add('Extensions and plug-ins',plug.slice(0,30));
  add('Helper apps',[...new Set(all.map(k=>(k.slice(root.length+1).match(/^(?:.*\/)?([^/]+\.app)\//)||[])[1]).filter(Boolean))].slice(0,20));
  add('Languages',langs.slice(0,60));
  add('Signed',map.has(C+'_CodeSignature/CodeResources')?'yes — it carries a code signature (not verified here)':'no code signature found');
  if(map.has(C+'_MASReceipt/receipt'))add('From','the Mac App Store');
  add('Copyright',p.NSHumanReadableCopyright);
  const sizes=all.map(k=>map.get(k).size);
  if(sizes.every(x=>x!=null)){const tot=sizes.reduce((a,b)=>a+b,0),by=new Map();all.forEach((k,i)=>{const t=k.slice(C.length).split('/')[0];by.set(t,(by.get(t)||0)+sizes[i]);});
    add('Size',lxBytes(tot)+' in '+all.length.toLocaleString()+' files — '+[...by].sort((a,b)=>b[1]-a[1]).slice(0,5).map(([t,n])=>t+' '+lxBytes(n)).join(', '));}
  else add('Files',all.length.toLocaleString()+(all.length>=ATT61_MAX_FILES?'+ (stopped counting)':''));
  if(perr)add('Info.plist','could not be read ('+perr+')');
  const asar=map.get(C+'Resources/app.asar'),pj=map.get(C+'Resources/app/package.json');
  const pkg=asar?await att61Asar(asar):pj&&pj.size<200000?new TextDecoder().decode(await pj.read()):null;
  let out=L.join('\n')+'\n\nRead, not run: GlassBox never opens or runs an app you attach, and its binaries are not sent.';
  out+='\n\n--- Info.plist ---\n'+JSON.stringify(p,null,1).slice(0,14000);
  if(pkg)out+='\n\n--- package.json (the app\'s own, from '+(asar?'app.asar':'Resources/app')+') ---\n'+pkg.slice(0,20000);
  return out;
}
/* A plain folder: the layout and its text files, like a zip. */
async function att61FolderText(map){
  const all=[...map.keys()].filter(p=>!LX_JUNK.test(p)).sort((a,b)=>a.split('/').length-b.split('/').length||a.localeCompare(b));
  const sz=k=>map.get(k).size,known=all.every(k=>sz(k)!=null);
  let out='Folder ('+all.length.toLocaleString()+' files'+(known?', '+lxBytes(all.reduce((a,k)=>a+sz(k),0)):'')+'):\n'+all.slice(0,300).map(k=>'  '+k+(sz(k)!=null?'  '+lxBytes(sz(k)):'')).join('\n')+(all.length>300?'\n  …':''),n=0,left=0;
  const code=all.filter(k=>lxIsText(k)&&!(sz(k)>120000)&&!/(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml)$|\.min\.(js|css)$/.test(k));
  const dec=new TextDecoder();
  for(const k of code){if(out.length>90000){left++;continue;}const b=await map.get(k).read(120001);if(b.length>120000)continue;out+='\n\n--- '+k+' ---\n'+dec.decode(b);n++;}
  return out+(left?'\n\n('+left+' more text files are in the folder but not shown)':'');
}
/* PURE-ish. A map of files → one attachment: an app (or several) when there is one, else the folder. */
async function att61Describe(map){
  const roots=[...new Set([...map.keys()].map(k=>(k.match(ATT61_APP)||[])[1]).filter(Boolean))];
  const top=roots.filter(r=>!roots.some(o=>o!==r&&r.startsWith(o+'/'))).sort((a,b)=>a.length-b.length);
  if(!top.length)return {kind:'folder',text:await att61FolderText(map)};
  const parts=[];for(const r of top.slice(0,4))parts.push(await att61AppText(map,r));
  return {kind:'app',text:parts.join('\n\n')+(top.length>4?'\n\n('+(top.length-4)+' more apps are inside but not described)':'')};
}
/* A zip that holds an app (Name.app.zip from a file picker, an .ipa) → the app; any other zip → null (read as before). */
async function att61FromZip(f){
  let idx;try{idx=await att61ZipIndex(f);}catch(_){return null;}
  return [...idx.keys()].some(k=>ATT61_APP.test(k))?att61Describe(idx):null;
}
/* One attachment chip while it is read, like att59Add. */
async function att61Add(name,mapP){
  const hold={id:uid(),name,kind:'busy',text:''};T40.ctx.push(hold);ctx40Render();
  try{const d=await att61Describe(await mapP),i=T40.ctx.indexOf(hold);if(i>=0)T40.ctx[i]={id:hold.id,name,size:null,kind:d.kind,text:d.text.slice(0,ATT59_MAX.text)};}
  catch(e){const i=T40.ctx.indexOf(hold);if(i>=0)T40.ctx.splice(i,1);toast(name+' could not be read: '+String(e&&e.message||e),4200);}
  ctx40Render();
}
function att61PickDir(){const f=document.createElement('input');f.type='file';f.multiple=true;f.webkitdirectory=true;f.style.display='none';document.body.appendChild(f);
  f.onchange=()=>{const fs=[...f.files];f.remove();if(fs.length)att61Add((fs[0].webkitRelativePath||fs[0].name).split('/')[0],att61FromFiles(fs));};f.click();setTimeout(()=>f.remove(),120000);}
/* A drop: folders and apps are walked; plain files go the usual way. Must run inside the drop event (items expire). */
function att61Drop(dt){
  const ents=[...(dt&&dt.items||[])].map(i=>i.webkitGetAsEntry&&i.webkitGetAsEntry()).filter(Boolean);
  if(!ents.some(x=>x.isDirectory))return false;
  ents.forEach(en=>{if(en.isDirectory)att61Add(en.name,att61FromEntry(en));else en.file(f=>att59Add([f]),()=>{});});
  return true;
}
