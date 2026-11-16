/* ═══════════════════ PASS 42 — NATIVE KERNEL (Rust → WebAssembly), WHERE IT MEASURED AS A WIN ═══════════════════
   Profiling found one loop that is genuinely compute, not DOM: the near-duplicate and leak checks over a dataset, which
   compared every row with every other. native/rust/simjoin is an exact set-similarity join with a prefix filter — the
   same pairs, far fewer comparisons: 9× faster at 300 rows, 73× at 1,000, 150× at 2,000 (3.3 s → 22 ms), byte-identical
   results in Chromium and WebKit. The JavaScript it replaced is its reference and its fallback: below NAT42.rows rows,
   before the module has loaded, or if WebAssembly is missing, the JavaScript runs.
   A C + SIMD byte scanner for Reverse was also built and measured: identical output but 0.4–2.7× (the cost is building
   the JS strings and copying into WebAssembly memory, not the scan), so it was deleted. Markdown, search, tool-call
   parsing and prompt similarity were DOM-bound or too small to matter. The ledger is native/LEDGER.md in the repo. */
const NAT42={sj:null,ready:false,err:'',rows:200,used:{join:0},off:false};
function nat42Bytes(b){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;}
async function nat42Init(){
  if(NAT42.ready)return true;
  if(typeof WebAssembly!=='object'||!WebAssembly.instantiate){NAT42.err='WebAssembly is not available';return false;}
  try{
    const m=await WebAssembly.instantiate(nat42Bytes(NAT42_SJ_B64),{});
    NAT42.sj=m.instance.exports;NAT42.ready=true;NAT42.err='';
  }catch(e){NAT42.err=String(e&&e.message||e);NAT42.ready=false;}
  return NAT42.ready;
}
const nat42On=()=>NAT42.ready&&!NAT42.off;
/* Every pair of texts whose word-k-gram sets have Jaccard ≥ t, as [{a,b,s}] sorted by (a,b); null = use the JS path. */
function nat42Join(texts,k,t){
  if(!nat42On()||!texts||texts.length<NAT42.rows)return null;
  const ex=NAT42.sj,enc=new TextEncoder(),parts=texts.map(x=>enc.encode(String(x||'').toLowerCase())),n=parts.length;
  let total=0;for(const p of parts)total+=p.length;
  const tp=ex.sj_alloc(total),op=ex.sj_alloc((n+1)*4);
  try{
    const mem=new Uint8Array(ex.memory.buffer),offs=new Uint32Array(n+1);let o=0;
    parts.forEach((p,i)=>{offs[i]=o;mem.set(p,tp+o);o+=p.length;});offs[n]=o;
    mem.set(new Uint8Array(offs.buffer),op);
    const cnt=ex.sj_join(tp,total,op,n,k,Math.floor(t*1e6));
    const out=new Uint32Array(ex.memory.buffer,ex.sj_out(),cnt*5),res=new Array(cnt);
    for(let i=0;i<cnt;i++){const inter=out[5*i+2],la=out[5*i+3],lb=out[5*i+4];res[i]={a:out[5*i],b:out[5*i+1],s:inter/(la+lb-inter)};}
    return res;
  }finally{ex.sj_free(tp,total);ex.sj_free(op,(n+1)*4);}
}
function dsNearDupes(rows,threshold){
  const t=threshold||0.85;let fast=null;
  try{fast=nat42Join((rows||[]).map(dsText),5,t);}catch(_){fast=null;}
  if(!fast)return dsNearDupesJS(rows,threshold);
  const pairs=fast.filter(p=>p.s>=t).map(p=>({a:p.a,b:p.b,similarity:+p.s.toFixed(3)}));
  NAT42.used.join++;
  return{pairs,count:pairs.length,threshold:t,warning:dsNearDupesJS([],t).warning};
}
function dsLeakCheck(trainRows,evalRows,threshold){
  const tr=trainRows||[],ev=evalRows||[],t=threshold||0.9;
  if(!nat42On()||tr.length+ev.length<NAT42.rows)return dsLeakCheckJS(trainRows,evalRows,threshold);
  let pairs=null;try{pairs=nat42Join(tr.map(dsText).concat(ev.map(dsText)),5,t);}catch(_){pairs=null;}
  if(!pairs)return dsLeakCheckJS(trainRows,evalRows,threshold);
  const trainH=new Map();tr.forEach((r,i)=>trainH.set(dsHash(dsText(r)),i));
  const exact=[],skip=new Set();
  ev.forEach((r,j)=>{const h=dsHash(dsText(r));if(trainH.has(h)){exact.push({evalRow:j,trainRow:trainH.get(h)});skip.add(j);}});
  const best=new Map();
  pairs.forEach(p=>{if(p.a<tr.length&&p.b>=tr.length&&p.s>=t){const j=p.b-tr.length;if(!skip.has(j)&&!best.has(j))best.set(j,p);}});
  const near=[...best.entries()].sort((x,y)=>x[0]-y[0]).map(([j,p])=>({evalRow:j,trainRow:p.a,similarity:+p.s.toFixed(3)}));
  NAT42.used.join++;
  const shape=dsLeakCheckJS(exact.length||near.length?[{messages:[{role:'user',content:'x'}]}]:[],exact.length||near.length?[{messages:[{role:'user',content:'x'}]}]:[],t);
  return{clean:exact.length===0&&near.length===0,exact,near,
    verdict:exact.length||near.length?shape.verdict.replace(/LEAK: \d+ exact and \d+ near/,'LEAK: '+exact.length+' exact and '+near.length+' near'):shape.verdict};
}
