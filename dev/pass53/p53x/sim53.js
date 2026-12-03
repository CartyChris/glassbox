/* ═══════════════════ PASS 53 — the similarity kernel in Rust (WebAssembly), with an identical JS fallback ═══════════════════
   The semantic response cache, and the loop and repeat detectors, compared prompts as Sets of word-trigram STRINGS: every
   call built thousands of short strings and hashed them again inside the Set. Shingles are now u32 hashes, sorted and
   de-duplicated, compared by a linear merge. The kernel is Rust (wasm53/src/lib.rs, no_std, 5 KB) and runs once the
   module compiles. Until then, and anywhere WebAssembly is unavailable, sim53HashJs produces bit-identical output, so a
   cache entry made by either compares correctly with the other. Nothing waits for the module. */
const SIM53_WASM_B64='__SIM53_WASM__';
let SIM53=null;                                      // {x: exports, mem, enc} once compiled
const SIM53_STATS={wasm:0,js:0,ready:false,why:''};
/* PURE (JS path). Same words, same hashes, same order as the Rust kernel. */
function sim53HashJs(text){
  const s=String(text||'');const out=[];let w0=0,w1=0,words=0,h=0x811c9dc5,inw=false;
  for(let i=0;i<=s.length;i++){
    let c=i<s.length?s.charCodeAt(i):32;
    if(c>=65&&c<=90)c+=32;
    if((c>=97&&c<=122)||(c>=48&&c<=57)){h=Math.imul(h^c,0x01000193)>>>0;inw=true;}
    else if(inw){
      const w2=h;
      if(words>=2)out.push(sim53Tri(w0,w1,w2));
      w0=w1;w1=w2;words++;h=0x811c9dc5;inw=false;
    }
  }
  const a=Uint32Array.from(out).sort();let k=0;
  for(let j=0;j<a.length;j++)if(j===0||a[j]!==a[k-1])a[k++]=a[j];
  return a.slice(0,k);
}
const sim53Rotl=(x,r)=>((x<<r)|(x>>>(32-r)))>>>0;
function sim53Fmix(h){h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;return h>>>0;}
function sim53Tri(a,b,c){return sim53Fmix((Math.imul(a,0x9e3779b1)^Math.imul(sim53Rotl(b,13),0x85ebca77)^sim53Rotl(c,26))>>>0);}
/* Shingle a text: the Rust kernel when it is ready, else the JS path. ASCII only reaches the kernel byte for byte; any other
   character is a separator in both, so encoding to UTF-8 changes nothing. */
function sim53Shingle(text){
  const s=String(text||'');
  if(SIM53){
    try{
      const x=SIM53.x,cap=SIM53.cap;
      const view=new Uint8Array(x.memory.buffer,x.in_ptr(),cap);
      const r=SIM53.enc.encodeInto(s.length*3>cap?s.slice(0,Math.floor(cap/3)):s,view);
      const n=x.shingle3(r.written);
      SIM53_STATS.wasm++;
      return new Uint32Array(x.memory.buffer,x.out_ptr(),n).slice();
    }catch(e){SIM53=null;SIM53_STATS.why='kernel failed: '+String(e&&e.message||e);console.warn('[sim53] falling back to JS',e);}
  }
  SIM53_STATS.js++;
  return sim53HashJs(s);
}
/* PURE. Jaccard of two sorted, unique hash arrays (a merge: no strings, no Sets). */
function sim53Jaccard(a,b){
  const na=a?a.length:0,nb=b?b.length:0;if(!na||!nb)return 0;
  let i=0,j=0,inter=0;
  while(i<na&&j<nb){const x=a[i],y=b[j];if(x===y){inter++;i++;j++;}else if(x<y)i++;else j++;}
  return inter/(na+nb-inter);
}
/* Compile the kernel off the critical path. Failure is fine: the JS path is the same function. */
async function sim53Boot(){
  if(SIM53||typeof WebAssembly==='undefined'||!SIM53_WASM_B64||SIM53_WASM_B64.length<100){SIM53_STATS.why=SIM53_STATS.why||'WebAssembly unavailable';return false;}
  try{
    const bin=Uint8Array.from(atob(SIM53_WASM_B64),c=>c.charCodeAt(0));
    const {instance}=await WebAssembly.instantiate(bin,{});
    const x=instance.exports;
    /* the kernel must agree with the JS path before it is trusted */
    const probe='The Quick brown fox — jumps over the lazy dog, again: the quick brown fox jumps! 42 times 42 times';
    SIM53={x,cap:x.in_cap(),enc:new TextEncoder()};
    const k=sim53Shingle(probe),j=sim53HashJs(probe);
    if(k.length!==j.length||k.some((v,i)=>v!==j[i])){SIM53=null;SIM53_STATS.why='kernel disagreed with the JS path';return false;}
    SIM53_STATS.ready=true;return true;
  }catch(e){SIM53=null;SIM53_STATS.why='could not compile: '+String(e&&e.message||e);return false;}
}
