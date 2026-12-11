// Finds text squeezed into a column a letter or two wide, and sideways page scroll, on every tab. usage: node col59.mjs [url] [engine] [WxH,WxH] [tabs|classic]
import { chromium, webkit } from 'playwright';
const [U='http://127.0.0.1:8839/GlassBox.html',eng='webkit',sizes='320x700,390x844,844x390',mode='tabs']=process.argv.slice(2);
const b=await(eng==='webkit'?webkit:chromium).launch();let bad=0,seen=0;
for(const sz of sizes.split(',')){const[w,h]=sz.split('x').map(Number);const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true});
 await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//,r=>r.abort());const p=await ctx.newPage();
 await p.addInitScript(()=>{try{localStorage.setItem('gb.onboarding',JSON.stringify({done:true}));}catch(_){}});
 await p.goto(U);await p.waitForFunction(()=>window.__gb&&document.querySelector('.view.active'));await p.waitForTimeout(1200);
 if(mode==='classic')await p.evaluate(()=>hub39SetMode('classic'));
 const ids=await p.evaluate(()=>[...new Set([...document.querySelectorAll('#tabs .tab[data-view]')].map(t=>t.dataset.view))]);
 for(const id of ids){seen++;await p.evaluate(id=>go(id),id);await p.waitForTimeout(500);await p.evaluate(()=>{for(const d of document.querySelectorAll('.view.active details:not([open])'))if(d.querySelectorAll('*').length<400)d.open=true;});await p.waitForTimeout(330);
  const r=await p.evaluate(()=>{const out=[];const v=document.querySelector('.view.active');if(!v)return['no view'];
   const tw=document.createTreeWalker(v,NodeFilter.SHOW_TEXT),rg=document.createRange();let n;
   while(n=tw.nextNode()){const t=n.data.trim();if(t.length<6)continue;const e=n.parentElement;if(!e||e.closest('svg,option,script,style,canvas,textarea'))continue;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||/vertical/.test(cs.writingMode))continue;
    rg.selectNodeContents(n);const rc=rg.getClientRects();if(rc.length<4)continue;const avg=t.length/rc.length;const mx=Math.max(...[...rc].map(x=>x.width));const fs=parseFloat(cs.fontSize);
    if((avg<3.2||mx<fs*3)&&rc.length>=5&&rc[0].width>0)out.push(e.tagName+'.'+String(e.className).slice(0,20)+'#'+e.id+' “'+t.slice(0,30)+'” '+rc.length+' lines, '+Math.round(mx)+'px ← '+(e.parentElement.id||e.parentElement.className||e.parentElement.tagName));}
   const over=document.documentElement.scrollWidth-innerWidth;if(over>1)out.push('PAGE +'+over);
   const wo=v.scrollWidth-v.clientWidth;if(wo>2){const worst=[...v.querySelectorAll('*')].map(e=>[e.getBoundingClientRect().right,e]).filter(x=>{let a=x[1];for(;a&&a!==v;a=a.parentElement){if(/(auto|scroll|hidden|clip)/.test(getComputedStyle(a).overflowX))return false;}return true;}).sort((a,b)=>b[0]-a[0])[0];out.push('VIEW +'+wo+' '+(worst?worst[1].tagName+'#'+worst[1].id+'.'+String(worst[1].className).slice(0,30):''));}
   return out.slice(0,6);});
  if(r.length){bad+=r.length;console.log(eng,sz,mode,id,JSON.stringify(r));}}
 await ctx.close();}
console.log((bad?'FAIL':'PASS')+` col59 ${eng} ${mode}: ${seen} screens, ${bad} problems`);await b.close();
