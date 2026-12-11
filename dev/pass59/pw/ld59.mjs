// pass 59: live design (stream + Juice-1 replay), MagicPath sign-in, Sculta build — mocked providers, real Sculta download
import { chromium } from 'playwright';
const SP=(process.env.SHOTS||'/tmp/');const U=process.argv[2]||'http://127.0.0.1:8839/GlassBox.html';
let fail=0;const ok=(n,v,x)=>{if(!v)fail++;console.log((v?'ok  ':'BAD ')+n+(x!==undefined?'  '+JSON.stringify(x).slice(0,300):''));};
const b=await chromium.launch();
const PAGE='<!doctype html><html><head><style>body{font:16px system-ui;margin:0}header{background:#0a7;color:#fff;padding:20px}</style></head><body><header><h1>Habits</h1></header><main><section><h2>Today</h2><ul><li>Read</li><li>Walk</li></ul></section><section><h2>Streak</h2><p>12 days</p></section></main><footer>v1</footer></body></html>';
const ctx=await b.newContext({viewport:{width:1280,height:900}});
await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//,r=>r.abort());
let jpoll=0;
await ctx.route(/\/api\/proxy\?url=/,async r=>{const u=decodeURIComponent(r.request().url().split('url=')[1]);const m=r.request().method();
  const auth=r.request().headers()['authorization']||'';if(auth!=='Bearer test-juice')return r.fulfill({status:401,contentType:'application/json',body:'{"error":"bad key"}'});
  if(m==='POST'&&/\/generations$/.test(u))return r.fulfill({status:201,contentType:'application/json',body:JSON.stringify({id:'gen_1',status:'pending',stages:{page:{status:'pending'}}})});
  if(/include=artifacts/.test(u))return r.fulfill({contentType:'application/json',body:JSON.stringify({id:'gen_1',status:'completed',artifacts:{html:PAGE}})});
  jpoll++;return r.fulfill({contentType:'application/json',body:JSON.stringify({id:'gen_1',status:jpoll>1?'completed':'processing',stages:{page:{status:jpoll>1?'completed':'generating',chars:jpoll*900},images:{generated:jpoll,total:2}}})});});
let reg=null,tok=null;
await ctx.route('https://api.magicpath.ai/**',async r=>{const u=new URL(r.request().url());const h={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
  if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:h});
  if(u.pathname==='/register'){reg=JSON.parse(r.request().postData());return r.fulfill({status:201,headers:h,contentType:'application/json',body:JSON.stringify({client_id:'cid-1'})});}
  if(u.pathname==='/authorize'){const back=new URL(u.searchParams.get('redirect_uri'));back.searchParams.set('code','c-1');back.searchParams.set('state',u.searchParams.get('state'));back.searchParams.set('iss','https://api.magicpath.ai/');
    return r.fulfill({status:302,headers:{location:back.toString()}});}
  if(u.pathname==='/token'){tok=Object.fromEntries(new URLSearchParams(r.request().postData()));return r.fulfill({headers:h,contentType:'application/json',body:JSON.stringify({access_token:'mp-tok',token_type:'Bearer'})});}
  if(u.pathname==='/mcp'){const q=JSON.parse(r.request().postData()||'{}');if(!q.id)return r.fulfill({status:202,headers:h,body:''});
    const res=q.method==='initialize'?{protocolVersion:'2025-06-18',capabilities:{tools:{}},serverInfo:{name:'magicpath',version:'1'}}:q.method==='tools/list'?{tools:[{name:'list_canvases',description:'List canvases',inputSchema:{type:'object',properties:{}}}]}:{};
    return r.fulfill({headers:h,contentType:'application/json',body:JSON.stringify({jsonrpc:'2.0',id:q.id,result:res})});}
  r.abort();});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/insecure|sandboxed/.test(e.message))errs.push(e.message);});
await p.addInitScript(()=>{try{localStorage.setItem('gb.onboarding',JSON.stringify({done:true}));}catch(_){}});
await p.goto(U);await p.waitForFunction(()=>window.__gb&&document.querySelector('.view.active'));await p.waitForTimeout(800);
await p.evaluate(()=>go('sharness'));await p.waitForTimeout(600);
ok('Live design is the first card in S1 Harness',await p.evaluate(()=>!!document.querySelector('#view-sharness #ld59 #ld59-q')&&document.querySelector('#view-sharness .card #ld59')!==null));
// 1 a streaming model: the frame shows the page while it is still being written
await p.evaluate(PAGE=>{window.__ldseen=[];const of=window.fetch;window.fetch=async(u,o)=>{if(o&&o.body&&String(o.body).includes('"messages"')){
  const parts=PAGE.match(/.{1,40}/g);const enc=new TextEncoder();const st=new ReadableStream({async start(c){for(const x of parts){c.enqueue(enc.encode('data: '+JSON.stringify({choices:[{delta:{content:x}}]})+'\n\n'));await new Promise(r=>setTimeout(r,120));}
    c.enqueue(enc.encode('data: [DONE]\n\n'));c.close();}});return new Response(st,{headers:{'content-type':'text/event-stream'}});}return of(u,o);};},PAGE);
await p.fill('#ld59-q','A habit tracker home screen');await p.click('#ld59-go');
const fr=()=>p.frames().find(f=>f!==p.mainFrame()&&f.parentFrame()===p.mainFrame()&&f.name()===''&&f.url().startsWith('about:srcdoc')&&p.mainFrame().childFrames().includes(f));
let mid=null;for(let i=0;i<40&&!mid;i++){await p.waitForTimeout(250);try{const h=await p.$eval('#ld59-frame',e=>e.dataset.done);const f=await (await p.$('#ld59-frame')).contentFrame();const t=await f.evaluate(()=>document.body?document.body.innerText:'');if(!h&&/Habits/.test(t)&&!/12 days/.test(t))mid=t;}catch(_){}}
ok('the page appears while the model is still writing it',!!mid,mid&&mid.slice(0,60));
await p.waitForFunction(()=>/^Done/.test(document.querySelector('#ld59-st').textContent),null,{timeout:30000});
const f2=await (await p.$('#ld59-frame')).contentFrame();
ok('finished page shown whole',/12 days/.test(await f2.evaluate(()=>document.body.innerText)));
ok('the frame cannot reach the app',await f2.evaluate(()=>{try{return parent.document&&false;}catch(_){return true;}}));
ok('log says what it built',await p.evaluate(()=>/Building the|Done/.test(document.querySelector('#ld59-log').textContent)));
await p.click('[data-ld59dev=desktop]');ok('screen size switch',await p.evaluate(()=>document.querySelector('#ld59-dev').dataset.dev==='desktop'));
await p.screenshot({path:SP+'ld1.png'});
// 2 Juice-1: no gateway and no bridge → says how to reach it
await p.click('[data-ld59eng=juice]');await p.fill('#ld59-key','test-juice');await p.dispatchEvent('#ld59-key','change');await p.waitForTimeout(150);
ok('Juice key saved, field hidden',await p.evaluate(()=>store.get('juice59key','')==='test-juice'&&!document.querySelector('#ld59-key')));
await p.evaluate(()=>{GATEWAY37.ok=false;});await p.fill('#ld59-q','A settings page');await p.click('#ld59-go');
await p.waitForFunction(()=>/Did not finish/.test(document.querySelector('#ld59-st').textContent),null,{timeout:8000});
ok('without gateway or bridge it explains the way in',await p.evaluate(()=>/gateway|bridge/.test(document.querySelector('#ld59-st').textContent)));
// 3 Juice-1 through the gateway: progress, then a labelled replay, then the page
await p.evaluate(()=>{GATEWAY37.ok=true;GATEWAY37.hosts=['api.tryjuice.ai'];});await p.click('#ld59-go');
await p.waitForFunction(()=>/Juice-1 · page/.test(document.querySelector('#ld59-st').textContent),null,{timeout:9000});
ok('shows Juice progress (characters, images)',await p.evaluate(()=>/characters|images/.test(document.querySelector('#ld59-log').textContent)));
await p.waitForFunction(()=>/Replay/.test(document.querySelector('#ld59-st').textContent),null,{timeout:15000});
ok('the replay is labelled as a replay',true);
await p.waitForFunction(()=>/^Done · Juice-1/.test(document.querySelector('#ld59-st').textContent),null,{timeout:20000});
ok('Juice page ends up whole',/12 days/.test(await (await (await p.$('#ld59-frame')).contentFrame()).evaluate(()=>document.body.innerText)));
ok('two versions to flip between',await p.evaluate(()=>document.querySelectorAll('[data-ld59v]').length===2));
await p.evaluate(()=>{store.set('juice59key','wrong');});await p.click('#ld59-go');await p.waitForFunction(()=>/Did not finish/.test(document.querySelector('#ld59-st').textContent),null,{timeout:9000});
ok('a refused key says so',await p.evaluate(()=>/refused the key/.test(document.querySelector('#ld59-st').textContent)));
// 4 MagicPath sign-in (mocked server)
await p.click('#mp59-go');await p.waitForURL(/GlassBox\.html(\?|$)/,{timeout:15000});await p.waitForFunction(()=>window.__gb&&CONNECTORS.some(c=>c.url==='https://api.magicpath.ai/mcp'&&c.ts&&(c.tools.length||c.lastError)),null,{timeout:15000}).catch(()=>{});
const c=await p.evaluate(()=>{const c=CONNECTORS.find(c=>c.url==='https://api.magicpath.ai/mcp');return{tok:c.token,tools:(c.tools||[]).map(t=>t.name),url:location.search,st:c.status,err:c.lastError};});
ok('registered as a public client with PKCE',reg&&reg.token_endpoint_auth_method==='none'&&tok&&tok.code_verifier&&tok.code==='c-1'&&tok.client_id==='cid-1',{reg,tok});
ok('MagicPath connector has its token and tools',c.tok==='mp-tok'&&c.tools.includes('list_canvases'),c);
ok('code and state removed from the address',!/code=|state=/.test(c.url),c.url);
ok('a stray ?code without our state is ignored',await p.evaluate(async()=>{history.replaceState(null,'','?code=x&state=y');sessionStorage.setItem('mp59',JSON.stringify({state:'other'}));const r=await mp59Finish();history.replaceState(null,'',location.pathname);return r.skipped===true;}));
ok('MagicPath preset listed',await p.evaluate(()=>CONNECTOR_PRESETS.some(x=>x.id==='magicpath')));
// 5 Sculta — real download, checksum, sandboxed build
await p.evaluate(()=>go('three'));await p.waitForTimeout(400);await p.click('#three-nav [data-tsub=sculta]');await p.waitForTimeout(300);
await p.click('#sc59-run');await p.waitForSelector('#sc59-view img',{timeout:60000}).catch(()=>{});
const st=await p.evaluate(()=>document.querySelector('#sc59-st').textContent);
ok('Sculta builds and reports the mesh',/watertight/.test(st)&&/flange/.test(st),st);
ok('render is a PNG on screen',await p.evaluate(()=>{const i=document.querySelector('#sc59-view img');return !!i&&i.naturalWidth>100;}));
ok('glb ready to open or download',await p.evaluate(()=>!document.querySelector('#sc59-open').disabled));
await p.screenshot({path:SP+'ld2.png'});
ok('tool: a broken script comes back as an error to fix',/rejected/.test(await p.evaluate(()=>sc59ToolCall({code:'x = boxx(1,2'}))));
ok('tool listed and read-only',await p.evaluate(()=>toolCatalog().some(t=>t.name==='sculta_build')&&trustKind42({name:'sculta_build',source:'sculta'},{})==='read'));
ok('no page errors',!errs.length,errs);
await b.close();console.log(fail?'FAIL '+fail:'PASS ld59');process.exit(fail?1:0);
