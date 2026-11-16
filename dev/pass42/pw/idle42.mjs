// Which callbacks run while the app is idle: rAF / timers by source line, with total time (main page + same-origin iframes).
import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await (await b.newContext({ viewport:{width:1280,height:900} })).newPage();
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {}
  const on=()=>window.top.__idleOn;
  const wrap=(kind,fn)=>{if(typeof fn!=='function')return fn;const src=(String(fn).replace(/\s+/g,' ').slice(0,70));const where=(window===window.top?'main':'iframe');
    return function(){const t=performance.now();try{return fn.apply(this,arguments);}finally{if(on()){const k=kind+' '+where+' '+src;const T=(window.top.__idle=window.top.__idle||{});const e=T[k]||(T[k]={n:0,ms:0});e.n++;e.ms+=performance.now()-t;}}};};
  const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>raf(wrap('raf',f));
  const si=window.setInterval.bind(window);window.setInterval=(f,...a)=>si(wrap('interval('+a[0]+')',f),...a);
  const st=window.setTimeout.bind(window);window.setTimeout=(f,...a)=>st(wrap('timeout',f),...a);
});
await p.goto(process.argv[2],{waitUntil:'load'}); await p.waitForFunction(()=>window.__gb&&document.querySelector('.view.active')); await p.waitForTimeout(4000);
await p.evaluate(()=>{window.__idle={};window.__idleOn=true;}); await p.waitForTimeout(5000);
const r = await p.evaluate(()=>{window.__idleOn=false;return Object.entries(window.__idle).map(([k,v])=>({k,n:v.n,ms:Math.round(v.ms*10)/10})).sort((a,b)=>b.ms-a.ms).slice(0,14);});
r.forEach(x=>console.log(String(x.ms).padStart(7),'ms',String(x.n).padStart(4),'×',x.k));
await b.close();
