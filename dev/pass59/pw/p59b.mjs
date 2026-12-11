// pass 59, half two, driven with real touches in Chromium: ⋯, Classic and back, hold = right click, drag to Favorites, + on Home, Writer keyboard
import { chromium, webkit } from 'playwright';import fs from 'fs';import zlib from 'zlib';
const SP=(process.env.SHOTS||'/tmp/');const U=process.argv[2]||'http://127.0.0.1:8839/GlassBox.html';
let fail=0;const ok=(n,v,x)=>{if(!v)fail++;console.log((v?'ok  ':'BAD ')+n+(x!==undefined?'  '+JSON.stringify(x):''));};
const b=await chromium.launch();
const open=async(w,h,mobile=true)=>{const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1});
 await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//,r=>r.abort());const p=await ctx.newPage();p.on('pageerror',e=>{if(!/insecure|sandboxed/.test(e.message)){fail++;console.log('PAGEERR',e.message);}});
 await p.addInitScript(()=>{try{localStorage.setItem('gb.onboarding',JSON.stringify({done:true}));}catch(_){}});
 await p.goto(U);await p.waitForFunction(()=>window.__gb&&document.querySelector('.view.active'));await p.waitForTimeout(1300);const cdp=await ctx.newCDPSession(p);
 const t=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});return{ctx,p,t};};
const mid=(p,s)=>p.evaluate(s=>{const e=document.querySelector(s),r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2};},s);
// 1 ⋯ and Classic
{const{ctx,p,t}=await open(390,844);
 await p.tap('#tb-more');await p.waitForTimeout(300);await p.screenshot({path:SP+'b1.png'});
 ok('⋯ has a Tab bar/Classic switch',await p.isVisible('#tb-sheet #layout59'));
 ok('every control in ⋯ has words',await p.evaluate(()=>[...document.querySelectorAll('#tb-sheet>*')].filter(e=>e.offsetWidth&&!(e.dataset.l36||e.textContent.trim().length>2)).map(e=>e.id)).then(x=>x.length===0&&x||x).then(x=>Array.isArray(x)&&!x.length));
 await p.tap('[data-l59=classic]');await p.waitForTimeout(900);await p.screenshot({path:SP+'b2.png'});
 ok('Classic on',await p.evaluate(()=>document.documentElement.dataset.shell==='classic'&&!document.querySelector('#tb-sheet.on')));
 const nav=await p.evaluate(()=>{const r=e=>e?e.getBoundingClientRect():{};const vis=[...document.querySelectorAll('#tabs .tab,#tabs .fav58chip,#tabs .tabgroup')].filter(e=>{const x=r(e);return x.width&&x.right>0&&x.left<innerWidth;}).length;const c=r(document.querySelector('.fav58chip'));return{vis,chip:Math.round(c.width),left:Math.round(c.left)};});
 ok('Classic row shows several tabs',nav.vis>=3&&nav.chip<200,nav);
 await p.evaluate(()=>{document.querySelector('#tabs').scrollLeft=0;});await p.tap('.fav58chip');await p.waitForTimeout(300);const f=await p.evaluate(()=>UI.foldedGroups.includes('favs'));await p.tap('.fav58chip');await p.waitForTimeout(300);
 ok('Favorites folds and unfolds in Classic',f!==await p.evaluate(()=>UI.foldedGroups.includes('favs')));
 await p.tap('#tb-more');await p.waitForTimeout(250);ok('⋯ in Classic offers Tab bar',await p.evaluate(()=>document.querySelector('[data-l59=classic]').classList.contains('on')&&!document.querySelector('[data-l59=tabs]').classList.contains('on')));
 await p.tap('[data-l59=tabs]');await p.waitForTimeout(700);ok('⋯ → Tab bar works',await p.evaluate(()=>document.documentElement.dataset.shell==='dock'));
 await p.evaluate(()=>hub39SetMode('classic'));await p.waitForTimeout(500);ok('a way back stays in the header',await p.isVisible('#back59'));
 await p.tap('#back59');await p.waitForTimeout(600);ok('header button goes back',await p.evaluate(()=>document.documentElement.dataset.shell==='dock'));
 // 2 hold
 const hold=async(sel,ms)=>{const m=await mid(p,sel);await t('touchStart',m.x,m.y);await p.waitForTimeout(ms);};
 const was=await p.evaluate(()=>currentView());await hold('[data-hub39]',900);ok('holding a dock button opens its menu',await p.isVisible('.menu59'));await t('touchEnd');await p.waitForTimeout(300);
 ok('letting go does not press it',await p.isVisible('.menu59')&&was===await p.evaluate(()=>currentView()));await p.screenshot({path:SP+'b3.png'});
 await p.tap('.menu59 button:nth-child(2)');await p.waitForTimeout(500);ok('a menu item opens its section',was!==await p.evaluate(()=>currentView()),await p.evaluate(()=>currentView()));
 await p.evaluate(()=>go('home'));await p.waitForTimeout(400);
 await hold('[data-homego]',500);await t('touchEnd');await p.waitForTimeout(150);ok('a short press opens no menu',!await p.isVisible('#tabmenu'));await p.evaluate(()=>go('home'));await p.waitForTimeout(300);
 await hold('.home42-q[data-homego]',900);ok('holding a Home tile opens the tab menu',await p.isVisible('#tabmenu'));ok('nothing got selected',await p.evaluate(()=>!String(getSelection())));await t('touchEnd');await p.waitForTimeout(250);ok('the menu stays after letting go',await p.isVisible('#tabmenu')&&await p.evaluate(()=>currentView()==='home'));
 await p.evaluate(()=>closeTabMenu());
 const m=await mid(p,'.home42-q[data-homego]');await t('touchStart',m.x,m.y);for(let i=1;i<9;i++){await p.waitForTimeout(40);await t('touchMove',m.x,m.y-i*14);}await p.waitForTimeout(600);ok('scrolling opens no menu',!await p.isVisible('#tabmenu'));await t('touchEnd');
 // 3 Home +
 await p.evaluate(()=>{document.querySelector('#view-home').scrollTop=0;});
 await p.tap('#home-plus');await p.waitForTimeout(200);ok('+ opens a menu',await p.evaluate(()=>document.querySelectorAll('.menu59 button').length>=4));await p.screenshot({path:SP+'b4.png'});
 await p.evaluate(()=>document.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));await p.evaluate(()=>document.querySelectorAll('.menu59').forEach(x=>x.remove()));
 await p.fill('#home-input','what is in these?');
 await p.evaluate(async()=>{const c=document.createElement('canvas');c.width=1800;c.height=900;const x=c.getContext('2d');x.fillStyle='#c33';x.fillRect(0,0,900,900);const bl=await new Promise(r=>c.toBlob(r,'image/png'));
  await att59Add([new File([bl],'photo.png',{type:'image/png'}),new File(['a,b\n1,2\n'],'data.csv',{type:'text/csv'})]);});
 await p.waitForTimeout(300);ok('two attachments show',await p.evaluate(()=>document.querySelectorAll('#home-att .att59-i').length===2&&!!document.querySelector('#home-att img')));await p.screenshot({path:SP+'b5.png'});
 await p.tap('[data-homemode=research]').catch(()=>{});await p.waitForTimeout(300);ok('changing mode keeps the text and files',await p.evaluate(()=>document.querySelector('#home-input').value==='what is in these?'&&document.querySelectorAll('#home-att .att59-i').length===2));
 await p.tap('[data-homemode=chat]');await p.waitForTimeout(200);
 await p.evaluate(()=>{window.__sent=[];window.__o=streamComplete;});
 const cap=await p.evaluate(()=>new Promise(res=>{const of=window.fetch;window.fetch=async(u,o)=>{if(o&&o.body&&String(o.body).includes('"messages"')){res(JSON.parse(o.body).messages);return new Response('data: {"choices":[{"delta":{"content":"A red square."}}]}\n\ndata: [DONE]\n\n',{headers:{'content-type':'text/event-stream'}});}return of(u,o);};
   API_KEY='test';ASST.perMode=ASST.perMode||{};ASST.perMode.chat=Object.assign({},ASST.perMode.chat,{model:'anthropic/claude-sonnet-5'});ASST.model='anthropic/claude-sonnet-5';ASST.native='text';document.querySelector('#home-send').click();setTimeout(()=>res(null),9000);}));
 const lu=cap&&[...cap].reverse().find(m=>m.role==='user');ok('the picture reaches a model that can see',!!lu&&Array.isArray(lu.content)&&lu.content.some(x=>x.type==='image_url'&&/^data:image\/jpeg/.test(x.image_url.url)),lu&&(Array.isArray(lu.content)?lu.content.map(x=>x.type):'text'));
 ok('the csv reaches it as text',!!lu&&JSON.stringify(lu.content).includes('1,2'));
 await p.waitForTimeout(1500);ok('the chat shows what was typed and the picture',await p.evaluate(()=>{const u=document.querySelector('#view-assistant .am.user');return !!u&&u.querySelector('.am-body').textContent.trim()==='what is in these?'&&!!u.querySelector('.att59-shown img');}));await p.screenshot({path:SP+'b6.png'});
 ok('pictures are not stored in the chat',await p.evaluate(()=>JSON.stringify(achat()).length<40000),await p.evaluate(()=>JSON.stringify(achat()).length));
 const blind=await p.evaluate(()=>new Promise(res=>{const all=[];window.fetch=async(u,o)=>{if(o&&o.body&&String(o.body).includes('"messages"')){const j=JSON.parse(o.body);all.push({model:j.model,c:j.messages[j.messages.length-1].content});return new Response('data: {"choices":[{"delta":{"content":"It shows a red block."}}]}\n\ndata: [DONE]\n\n',{headers:{'content-type':'text/event-stream'}});}return new Response('{}');};
   ASST.perMode.chat.model='deepseek/deepseek-v4';ASST.model='deepseek/deepseek-v4';const i=document.querySelector('#asst-input');const c=document.createElement('canvas');c.width=c.height=300;c.toBlob(async bl=>{await att59Add([new File([bl],'x.png',{type:'image/png'})]);i.value='and this one?';send40();setTimeout(()=>res(all),3500);});}));
 ok('a model that cannot see gets a description',blind.some(x=>Array.isArray(x.c)&&!/deepseek/i.test(x.model))&&blind.some(x=>/deepseek/i.test(x.model)&&/red block/.test(JSON.stringify(x.c))),blind.map(x=>x.model));
 // kinds
 const kinds=await p.evaluate(async()=>{const zip=window.zipBytesDeflated||zipBytes;const r={};const enc=new TextEncoder();
  const mk=async(files,n)=>new File([await zip(Object.entries(files).map(([name,d])=>({name,path:name,data:enc.encode(d),text:d,bytes:enc.encode(d)})))],n);
  try{r.html=(await att59Read(new File(['<h1>x</h1>'],'app.html',{type:'text/html'}))).kind;}catch(e){r.html=String(e);}
  try{const w=new AudioContext();const sr=8000,n=8000,buf=new ArrayBuffer(44+n*2),d=new DataView(buf);const s=(o,t)=>[...t].forEach((c,i)=>d.setUint8(o+i,c.charCodeAt(0)));s(0,'RIFF');d.setUint32(4,36+n*2,true);s(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,sr,true);d.setUint32(28,sr*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);s(36,'data');d.setUint32(40,n*2,true);const a=await att59Read(new File([buf],'song.wav',{type:'audio/wav'}));r.audio=[a.kind,a.secs,a.audio&&a.audio.format].join();}catch(e){r.audio=String(e);}
  return r;});ok('html and sound are read',kinds.html==='text'&&kinds.audio==='audio,1,wav',kinds);
 await ctx.close();}
// 4 drag to Favorites (sheet on a phone, and desktop sidebar)
{const{ctx,p,t}=await open(390,844);
 await p.evaluate(()=>{UI.favs=[];saveUI();});await p.tap('[data-d36=__all]');await p.waitForTimeout(700);
 const pick=await p.evaluate(()=>{const nav=document.querySelector('#tabs');let sc=scroller59();sc.scrollTo({top:sc.scrollHeight*0.6,behavior:'instant'});return new Promise(r=>setTimeout(()=>{const ts=[...nav.querySelectorAll('.tab[data-view]')].map(x=>[x.dataset.view,x.getBoundingClientRect()]).filter(x=>x[1].width&&x[1].top>300&&x[1].bottom<650);const x=ts[0];r({v:x[0],x:x[1].left+x[1].width/2,y:x[1].top+x[1].height/2,top:sc.scrollTop});},350));});
 await t('touchStart',pick.x,pick.y);await p.waitForTimeout(420);
 for(let i=1;i<=10;i++){await t('touchMove',pick.x,pick.y+(140-pick.y)*i/10);await p.waitForTimeout(30);}
 await p.waitForTimeout(1200);await t('touchMove',pick.x,140);await p.screenshot({path:SP+'b7.png'});
 const s1=await p.evaluate(()=>scroller59().scrollTop);ok('dragging near the top scrolls the list up',s1<pick.top-200,{from:pick.top,to:s1});
 for(let k=0;k<60&&await p.evaluate(()=>scroller59().scrollTop)>0;k++)await p.waitForTimeout(100);
 const chip=await mid(p,'.fav58chip');await t('touchMove',chip.x,chip.y+4);await p.waitForTimeout(200);await t('touchMove',chip.x,chip.y+5);await p.waitForTimeout(120);await p.screenshot({path:SP+'b8.png'});await t('touchEnd');await p.waitForTimeout(700);
 ok('dropping it on Favorites adds it',await p.evaluate(v=>(UI.favs||[]).includes(v),pick.v),await p.evaluate(()=>UI.favs));
 ok('it did not navigate',await p.evaluate(v=>currentView()!==v,pick.v));
 // a hold with no move opens the menu instead of a drag
 const tb=await p.evaluate(()=>{const x=[...document.querySelectorAll('#tabs .tab[data-view]')].map(x=>x.getBoundingClientRect()).find(r=>r.width&&r.top>300&&r.bottom<650);return{x:x.left+x.width/2,y:x.top+x.height/2};});
 await t('touchStart',tb.x,tb.y);await p.waitForTimeout(950);ok('holding a tab still opens its menu',await p.isVisible('#tabmenu')&&!await p.evaluate(()=>!!document.querySelector('.tab-ghost')));await t('touchEnd');await p.waitForTimeout(300);await p.screenshot({path:SP+'b9.png'});
 ok('and it stays open',await p.isVisible('#tabmenu'));await ctx.close();}
{const{ctx,p}=await open(1280,800,false);
 const pick=await p.evaluate(()=>{UI.favs=[];const sc=scroller59();sc.scrollTo({top:900,behavior:'instant'});return new Promise(r=>setTimeout(()=>{const x=[...document.querySelectorAll('#tabs .tab[data-view]')].map(x=>[x.dataset.view,x.getBoundingClientRect()]).find(x=>x[1].width&&x[1].top>350&&x[1].bottom<700);r({v:x[0],x:x[1].left+60,y:x[1].top+10,top:sc.scrollTop});},300));});
 await p.mouse.move(pick.x,pick.y);await p.mouse.down();await p.mouse.move(pick.x,pick.y-20,{steps:4});await p.mouse.move(pick.x,130,{steps:8});await p.waitForTimeout(1500);
 const top=await p.evaluate(()=>scroller59().scrollTop);ok('desktop: the sidebar scrolls up',top<pick.top-150,{from:pick.top,to:top});
 const c=await mid(p,'.fav58chip');await p.mouse.move(c.x,c.y+2,{steps:3});await p.waitForTimeout(150);await p.screenshot({path:SP+'b10.png'});await p.mouse.up();await p.waitForTimeout(500);ok('desktop: dropped in Favorites',await p.evaluate(v=>(UI.favs||[]).includes(v),pick.v));
 await p.evaluate(()=>go('home'));await p.waitForTimeout(500);await p.screenshot({path:SP+'b11.png'});await ctx.close();}
// 5 Writer, landscape
{const{ctx,p}=await open(390,844);await p.evaluate(()=>{go('office');officeModeSwitch('live');});await p.waitForTimeout(1200);await p.screenshot({path:SP+'b12.png'});
 const w=await p.evaluate(()=>{const g=document.querySelector('.ofw-page').getBoundingClientRect(),rb=document.querySelector('.ofw-ribbon').getBoundingClientRect();return{w:Math.round(g.width),h:Math.round(g.height),top:Math.round(g.top),ribbon:Math.round(rb.height),over:document.querySelector('#view-office').scrollWidth-document.querySelector('#view-office').clientWidth};});
 ok('Writer: the page fills the width and starts in the top third',w.w>360&&w.top<360&&w.h>260&&w.over<=2&&w.ribbon<70,w);
 await p.setViewportSize({width:390,height:430});await p.evaluate(()=>{document.querySelector('.ofw-page').focus();kb43Set(true);});await p.waitForTimeout(700);await p.screenshot({path:SP+'b13.png'});
 const k=await p.evaluate(()=>{const g=document.querySelector('.ofw-stage').getBoundingClientRect();return{top:Math.round(g.top),h:Math.round(Math.min(g.bottom,innerHeight)-g.top),kb:document.querySelector('#view-office').className};});ok('Writer with a keyboard: the page keeps most of the screen',k.h>200,k);
 await ctx.close();}
{const{ctx,p}=await open(932,430);await p.waitForTimeout(400);await p.screenshot({path:SP+'b14.png'});
 ok('landscape: a narrow icon rail, not a third of the screen',await p.evaluate(()=>{const n=document.querySelector('#tabs').getBoundingClientRect();return document.documentElement.dataset.shell!=='side'||n.width<=90;}),await p.evaluate(()=>[document.documentElement.dataset.shell,Math.round(document.querySelector('#tabs').getBoundingClientRect().width)]));await ctx.close();}
console.log(fail?'FAIL '+fail:'PASS p59b');await b.close();process.exit(fail?1:0);
