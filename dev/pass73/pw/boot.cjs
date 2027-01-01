// boot(file,{ls,idb}) -> window, with IndexedDB. Call again with the same idb and dumpLs(w) for a "reload".
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const FDB=require('fake-indexeddb');
const KR=require('fake-indexeddb/lib/FDBKeyRange');
exports.newIdb=()=>new FDB.IDBFactory();
exports.dumpLs=w=>{const o={};for(let i=0;i<w.localStorage.length;i++){const k=w.localStorage.key(i);o[k]=w.localStorage.getItem(k);}return o;};
exports.boot=(file,{ls={},idb,url='http://localhost/GlassBox.html',width=390}={})=>new Promise(res=>{
  const html=fs.readFileSync(file,'utf8');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>{if(!/CSS|Not implemented/.test(e.message))errs.push(String(e.message).slice(0,300));});
  const dom=new JSDOM(html,{url,runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){
    w.innerWidth=width;w.errs=errs;
    w.matchMedia=q=>({matches:/max-width:\s*(\d+)/.test(q)?w.innerWidth<=+RegExp.$1:/min-width:\s*(\d+)/.test(q)?w.innerWidth>=+RegExp.$1:false,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});
    w.fetch=()=>Promise.reject(new TypeError('Failed to fetch'));w.scrollTo=()=>{};w.Element.prototype.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};
    w.ResizeObserver=class{observe(){}unobserve(){}disconnect(){}};w.IntersectionObserver=class{observe(){}unobserve(){}disconnect(){}};
    w.HTMLCanvasElement.prototype.getContext=()=>null;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.structuredClone=structuredClone;w.WebAssembly=WebAssembly;
    w.CSS={escape:s=>String(s).replace(/[^\w-]/g,c=>'\\'+c),supports:()=>false};w.confirm=()=>true;w.alert=()=>{};w.prompt=(a,b)=>b||'x';
    if(idb){Object.defineProperty(w,'indexedDB',{value:idb,configurable:true});w.IDBKeyRange=KR.default||KR;}
    w.localStorage.setItem('gb.onboarding',JSON.stringify({done:true}));for(const k in ls)w.localStorage.setItem(k,ls[k]);
  }});
  setTimeout(()=>res(dom.window),2600);
});
exports.sleep=ms=>new Promise(r=>setTimeout(r,ms));
