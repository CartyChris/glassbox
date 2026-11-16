// Performance profile of a GlassBox build. usage: node perf42.mjs <url> [cpuThrottle=4]
// Prints one JSON object; every number is measured in this run (headless Chromium, CPU throttled to model a phone).
import { chromium } from 'playwright';
const [url, thr='4'] = process.argv.slice(2);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport:{width:1280,height:900} });
const out = { url, cpuThrottle:+thr };
const med = a => { const s=[...a].sort((x,y)=>x-y); return s.length?s[Math.floor(s.length/2)]:0; };
const p95 = a => { const s=[...a].sort((x,y)=>x-y); return s.length?s[Math.min(s.length-1,Math.floor(s.length*0.95))]:0; };
// ── boot (3 cold loads, median) ──
const boots=[];
for (let i=0;i<3;i++){
  const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:+thr}); await cdp.send('Performance.enable');
  await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {}
    window.__lt=[]; try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__lt.push(e.duration))).observe({type:'longtask',buffered:true});}catch(_){}
    document.addEventListener('DOMContentLoaded',()=>{window.__dcl=performance.now();}); });
  await p.goto(url,{waitUntil:'load'});
  await p.waitForFunction(()=>window.__gb&&document.querySelector('.view.active'),null,{timeout:60000});
  const ready = await p.evaluate(()=>performance.now());
  await p.waitForTimeout(3000);
  const r = await p.evaluate(()=>({dcl:window.__dcl,lt:window.__lt.reduce((a,b)=>a+b,0),ltMax:Math.max(0,...window.__lt),ltN:window.__lt.length,heap:performance.memory?performance.memory.usedJSHeapSize:0,nodes:document.getElementsByTagName('*').length}));
  const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x=>[x.name,x.value]));
  boots.push({ready,dcl:r.dcl,longTaskMs:r.lt,longTaskMax:r.ltMax,script:m.ScriptDuration*1000,layout:m.LayoutDuration*1000,style:m.RecalcStyleDuration*1000,heapMB:r.heap/1048576,nodes:r.nodes});
  await p.close();
}
const pick=k=>Math.round(med(boots.map(x=>x[k]))*10)/10;
out.boot={readyMs:pick('ready'),dclMs:pick('dcl'),longTaskMs:pick('longTaskMs'),longTaskMaxMs:pick('longTaskMax'),scriptMs:pick('script'),layoutMs:pick('layout'),styleMs:pick('style'),heapMB:pick('heapMB'),domNodes:pick('nodes')};
// ── interaction benchmarks on one page ──
const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
p.on('pageerror', e=>{ (out.errors=out.errors||[]).push(e.message.slice(0,160)); });
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto(url,{waitUntil:'load'}); await p.waitForFunction(()=>window.__gb&&document.querySelector('.view.active')); await p.waitForTimeout(2500);
await cdp.send('Emulation.setCPUThrottlingRate',{rate:+thr}); await cdp.send('Performance.enable');
const metrics = async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x=>[x.name,x.value]));
// idle: main-thread work over 5 s doing nothing
{ const a=await metrics(); await p.waitForTimeout(5000); const z=await metrics();
  out.idle={taskMsPer5s:Math.round((z.TaskDuration-a.TaskDuration)*1000),scriptMsPer5s:Math.round((z.ScriptDuration-a.ScriptDuration)*1000)}; }
// tab switches: time until two frames have painted after go(view)
out.tabs = await p.evaluate(async()=>{
  const ids=REGISTRY.tabs.map(t=>t.id),ms=[];const raf=()=>new Promise(r=>requestAnimationFrame(()=>r()));
  for(const v of ids){const t=performance.now();go(v);await raf();await raf();ms.push(performance.now()-t);}
  const again=[];for(const v of ids){const t=performance.now();go(v);await raf();await raf();again.push(performance.now()-t);}
  const s=a=>{const x=[...a].sort((p,q)=>p-q);return{p50:Math.round(x[Math.floor(x.length/2)]),p95:Math.round(x[Math.floor(x.length*0.95)]),max:Math.round(x[x.length-1]),worst:ids[a.indexOf(Math.max(...a))]};};
  return{first:s(ms),second:s(again),n:ids.length};});
// streaming: one answer of ~6k chars arriving in 300 updates; main-thread time inside the stream renderer
out.stream = await p.evaluate(async()=>{
  go('assistant');ASST.mode='chat';ASST.useTools=false;
  const para='The **quick** brown fox jumps over the lazy dog, and `code` appears inline with a [link](https://example.com/x). ';
  const full='## Answer\n\n'+para.repeat(6)+'\n\n```js\n'+'const x = compute(a, b); // comment\n'.repeat(30)+'```\n\n| a | b | c |\n|---|---|---|\n'+'| 1 | two | three |\n'.repeat(20)+'\n'+('- item with some text that wraps a little\n').repeat(25)+'\n'+para.repeat(14);
  const real=streamComplete;const N=300;let spent=0,calls=0;
  const NOW=typeof renderAsstStreamNow==='function';const rs=NOW?renderAsstStreamNow:renderAsstStream;const wr=function(){const t=performance.now();const r=rs.apply(this,arguments);spent+=performance.now()-t;calls++;return r;};if(NOW)renderAsstStreamNow=wr;else renderAsstStream=wr;
  streamComplete=async(o,u)=>{const acc={content:'',model:o.model,usage:null,cost:0};for(let i=1;i<=N;i++){acc.content=full.slice(0,Math.round(full.length*i/N));u&&u(acc);await new Promise(r=>setTimeout(r,0));}acc.elapsed=1;return acc;};
  const c=achatNew('perf-stream');ACHAT=c.id;const t0=performance.now();
  let lt=0;const po=new PerformanceObserver(l=>l.getEntries().forEach(e=>lt+=e.duration));po.observe({type:'longtask'});
  await asstSend('go');const wall=performance.now()-t0;await new Promise(r=>setTimeout(r,200));po.disconnect();
  streamComplete=real;if(NOW)renderAsstStreamNow=rs;else renderAsstStream=rs;
  return{chars:full.length,updates:N,renderMs:Math.round(spent),renderCalls:calls,wallMs:Math.round(wall),longTaskMs:Math.round(lt)};});
// long thread: 200 messages; full render, then one streamed update at the end of it
out.thread = await p.evaluate(async()=>{
  const md='Here is a paragraph with **bold** text and `code`.\n\n- one\n- two\n\n```js\nconst a = 1;\n```\n';
  const c=achatNew('perf-long');for(let i=0;i<100;i++){c.msgs.push({role:'user',content:'Question number '+i+'?'});c.msgs.push({role:'assistant',content:md.repeat(3),t0:1,t1:2,tools:[{name:'t',status:'ok',note:'x'}],meta:{model:'m/x',tin:10,tout:20,rounds:1,cites:[]}});}
  ACHAT=c.id;const raf=()=>new Promise(r=>requestAnimationFrame(()=>r()));
  let t=performance.now();renderAsst();await raf();await raf();const full=performance.now()-t;
  c.msgs.push({role:'user',content:'last'},{role:'assistant',content:'',streaming:true,tools:[],t0:Date.now()});renderAsst();await raf();
  const m=c.msgs[c.msgs.length-1];t=performance.now();for(let i=1;i<=60;i++){m.content=md.repeat(2).slice(0,i*8);(typeof renderAsstStreamNow==='function'?renderAsstStreamNow:renderAsstStream)();}await raf();await raf();const upd=(performance.now()-t)/60;
  m.streaming=false;t=performance.now();renderAsst();await raf();await raf();const again=performance.now()-t;
  return{messages:c.msgs.length,fullRenderMs:Math.round(full),perStreamUpdateMs:Math.round(upd*10)/10,reRenderMs:Math.round(again),nodes:document.getElementById('asst-thread').getElementsByTagName('*').length};});
// DOM-observer overhead: append 300 plain nodes into the active view
out.observers = await p.evaluate(async()=>{
  go('settings');const host=document.querySelector('.view.active');const t=performance.now();
  for(let i=0;i<300;i++){const d=document.createElement('div');d.textContent='row '+i+' plain text';host.appendChild(d);await Promise.resolve();}
  const ms=performance.now()-t;[...host.children].slice(-300).forEach(n=>n.remove());return{append300Ms:Math.round(ms*10)/10};});
console.log(JSON.stringify(out,null,1));
await b.close();
