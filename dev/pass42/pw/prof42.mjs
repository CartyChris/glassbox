// CPU profile (sampling) of: boot, tab switches, idle. Prints top self-time and top inclusive functions by name.
import { chromium } from 'playwright';
const [url, what='boot'] = process.argv.slice(2);
const b = await chromium.launch(); const ctx = await b.newContext({ viewport:{width:1280,height:900} });
const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval',{interval:200});
const report = prof => {
  const nodes=new Map(prof.nodes.map(n=>[n.id,n])),self=new Map(),total=prof.samples.length;
  const parent=new Map();prof.nodes.forEach(n=>(n.children||[]).forEach(c=>parent.set(c,n.id)));
  const cnt=new Map();prof.samples.forEach(id=>cnt.set(id,(cnt.get(id)||0)+1));
  const incl=new Map();
  cnt.forEach((c,id)=>{const n=nodes.get(id);const k=n.callFrame.functionName||'(anon:'+n.callFrame.lineNumber+')';self.set(k,(self.get(k)||0)+c);
    const seen=new Set();let x=id;while(x){const f=nodes.get(x).callFrame;const kk=f.functionName||'(anon:'+f.lineNumber+')';if(!seen.has(kk)){seen.add(kk);incl.set(kk,(incl.get(kk)||0)+c);}x=parent.get(x);}});
  const dt=(prof.endTime-prof.startTime)/1000/total;
  const top=(m,n)=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,n).map(([k,c])=>k+' '+Math.round(c*dt)+'ms').join(' | ');
  console.log('SELF  '+top(self,22));console.log('INCL  '+top(new Map([...incl].filter(([k])=>!/^\((root|program|idle)\)$/.test(k))),40));
};
if (what==='boot'){ await cdp.send('Profiler.start'); await p.goto(url,{waitUntil:'load'}); await p.waitForFunction(()=>window.__gb&&document.querySelector('.view.active')); await p.waitForTimeout(2500); report((await cdp.send('Profiler.stop')).profile); }
else { await p.goto(url,{waitUntil:'load'}); await p.waitForFunction(()=>window.__gb&&document.querySelector('.view.active')); await p.waitForTimeout(3000);
  await cdp.send('Profiler.start');
  if (what==='tabs') await p.evaluate(async(only)=>{const raf=()=>new Promise(r=>requestAnimationFrame(()=>r()));for(let k=0;k<(only?6:2);k++)for(const t of REGISTRY.tabs.filter(t=>!only||only.includes(t.id))){if(only){go('home');await raf();}go(t.id);await raf();await raf();}},process.env.TABS?process.env.TABS.split(','):null);
  else if (what==='stream') await p.evaluate(async()=>{
    go('assistant');ASST.mode='chat';ASST.useTools=false;
    const para='The **quick** brown fox jumps over the lazy dog, and `code` appears inline with a [link](https://example.com/x). ';
    const full='## Answer\n\n'+para.repeat(6)+'\n\n```js\n'+'const x = compute(a, b); // comment\n'.repeat(30)+'```\n\n| a | b | c |\n|---|---|---|\n'+'| 1 | two | three |\n'.repeat(20)+'\n'+('- item with some text that wraps a little\n').repeat(25)+'\n'+para.repeat(14);
    const real=streamComplete;const N=300;
    streamComplete=async(o,u)=>{const acc={content:'',model:o.model,usage:null,cost:0};for(let i=1;i<=N;i++){acc.content=full.slice(0,Math.round(full.length*i/N));u&&u(acc);await new Promise(r=>setTimeout(r,0));}acc.elapsed=1;return acc;};
    const c=achatNew('perf-stream');ACHAT=c.id;await asstSend('go');streamComplete=real;});
  else if (what==='idle') await p.waitForTimeout(10000);
  report((await cdp.send('Profiler.stop')).profile); }
await b.close();
