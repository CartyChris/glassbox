/* ═══ Live design (S1 Harness → Live design) ═══
   Watch a model build an app's UI. Any chat model streams its page and the frame redraws as the
   markup arrives. Juice-1 (MagicPath's design model) answers with a finished page after a couple of
   minutes and has no stream, so it shows its real progress (characters written, images made) and then
   replays the finished page piece by piece — labelled as a replay, never passed off as live.
   The page runs in an opaque sandbox (allow-scripts, no same-origin): it cannot read this app. */
const LD59=Object.assign({model:'',dev:'phone',engine:'stream'},store.get('ld59',{}));
const saveLd59=()=>store.set('ld59',{model:LD59.model,dev:LD59.dev,engine:LD59.engine});
const LD59V=[];let LD59_RUN=null;
const JUICE59='https://api.tryjuice.ai/v1';
const LD59_SYS='You are a senior UI/UX designer and front-end engineer. Design the screen the person asks for as ONE complete, '+
  'self-contained HTML document: inline <style> first (system font stack, CSS variables, a deliberate palette, real spacing scale, '+
  'responsive down to 360px, visible focus states, AA contrast), then the markup in reading order, then any small inline <script>. '+
  'No external files or CDNs; use inline SVG for icons and CSS for imagery. Realistic content, no lorem ipsum. '+
  'Output only the HTML document — no explanation, no markdown fence.';
/* PURE. The HTML a model wrote: drops <think> blocks and fences, starts at the document. */
function ld59Html(t){
  let s=String(t||'').replace(/<think>[\s\S]*?(<\/think>|$)/gi,'');
  const f=s.match(/```(?:html)?\s*\n([\s\S]*?)(```|$)/i);if(f)s=f[1];
  const i=s.search(/<!doctype|<html|<head|<style|<body|<main|<div/i);
  return i>0?s.slice(i):s.trim();
}
/* PURE. Cut points for a replay: after tags that end a block, evenly thinned to about n steps. */
function ld59Steps(html,n){
  const s=String(html||''),pts=[],re=/<\/(section|header|footer|nav|main|article|aside|div|ul|form|h[1-6]|p|style)>/gi;let m;
  while((m=re.exec(s)))pts.push(m.index+m[0].length);
  if(!pts.length||pts[pts.length-1]!==s.length)pts.push(s.length);
  const k=Math.max(1,Math.ceil(pts.length/(n||24)));return pts.filter((_,i)=>i%k===0||i===pts.length-1);
}
/* The receiver: a page that swaps its own markup when told to (scripts in swapped markup do not run, which
   is what a half-written page needs), follows the newest part while the person has not scrolled away. */
const LD59_SHELL='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;font:14px system-ui;color:#888;display:grid;place-items:center;height:100vh">Waiting for the first lines…</body><script>'+
  'let follow=true;addEventListener("wheel",()=>{follow=false},{passive:true});addEventListener("touchmove",()=>{follow=false},{passive:true});'+
  'addEventListener("message",e=>{if(e.source!==parent||!e.data||typeof e.data.ld59!=="string")return;const r=document.documentElement;'+
  'r.innerHTML=e.data.ld59;if(follow){const s=document.scrollingElement||r;s.scrollTop=s.scrollHeight;}});<\/script>';
function ld59Frame(){return $('#ld59-frame');}
function ld59Shell(){const f=ld59Frame();if(f){f.removeAttribute('data-done');f.srcdoc=LD59_SHELL;}}
function ld59Push(html){html=String(html).replace(/<[^>]*$/,'');const f=ld59Frame();if(f&&f.contentWindow&&!f.dataset.done)f.contentWindow.postMessage({ld59:html},'*');}
function ld59Final(html){const f=ld59Frame();if(!f)return;f.dataset.done='1';f.srcdoc=html;}
let LD59_ST='';
function ld59Status(t,pct){LD59_ST=t;const s=$('#ld59-st');if(s)s.textContent=t;const d=$('#ld59-dev');if(d){d.classList.toggle('busy',pct!=null);const i=d.querySelector('.ld59-prog i');if(i&&pct!=null)i.style.width=Math.round(pct*100)+'%';}}
function ld59Log(t){const l=$('#ld59-log');if(!l)return;l.querySelectorAll('.now').forEach(x=>x.classList.remove('now'));
  const d=document.createElement('div');d.className='now';d.textContent=t;l.appendChild(d);while(l.children.length>40)l.firstChild.remove();l.scrollTop=l.scrollHeight;}
function ld59Key(){return store.get('juice59key','');}
/* Juice-1 cannot be called from a page (no CORS): the site's own gateway forwards it, or the bridge does. */
async function juice59(path,method,body){
  const url=JUICE59+path,key=ld59Key();if(!key)throw new Error('Add your Juice API key first (tryjuice.ai → Platform → API keys).');
  const headers={Authorization:'Bearer '+key,'Content-Type':'application/json'};
  if(typeof GATEWAY37!=='undefined'&&GATEWAY37.ok&&gatewayAllows37(url)){
    const r=await fetch(location.origin+'/api/proxy?url='+encodeURIComponent(url),{method,headers,body:body?JSON.stringify(body):undefined,signal:deadline(DL_API)});
    const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(juice59Err(r.status,j));return j;}
  if(typeof BRIDGE_INFO!=='undefined'&&BRIDGE_INFO){
    const j=await bridgePost('/proxy',{url,method,headers,body:body||undefined});
    if(j&&(j.error||j.status==='error'))throw new Error(typeof j.error==='string'?j.error:juice59Err(0,j));return j;}
  throw new Error('Juice-1 has to be reached through the gateway (open GlassBox from its website) or the bridge (Handoff tab) — its API refuses calls straight from a page.');
}
function juice59Err(st,j){const m=j&&(j.error&&(j.error.message||j.error)||j.message)||'';
  return st===401?'Juice refused the key (401)':st===402?'Juice says the account is out of credits (402)':st===429?'Juice is busy with 12 jobs on this account — wait for one to finish (429)':('Juice answered '+(st||'an error')+(m?': '+m:''));}
async function ld59Juice(prompt,sig){
  ld59Status('Juice-1 · starting…',0.02);ld59Log('Asked Juice-1 to design it');
  const g=await juice59('/generations','POST',{prompt,model:'juice-1'});
  if(!g||!g.id)throw new Error('Juice did not return a job id');
  const t0=Date.now();let last='';
  for(;;){
    if(sig.aborted){juice59('/generations/'+g.id+'/cancel','POST').catch(()=>{});throw new DOMException('stopped','AbortError');}
    await new Promise(r=>setTimeout(r,3000));
    const j=await juice59('/generations/'+g.id,'GET');const st=j.status,pg=(j.stages&&j.stages.page)||{},im=(j.stages&&j.stages.images)||{};
    const line=`page ${pg.status||st}${pg.chars?' · '+fmt(pg.chars)+' characters':''}${im.total?' · images '+(im.generated||0)+'/'+im.total:''}`;
    if(line!==last){ld59Log(line);last=line;}
    const sec=Math.round((Date.now()-t0)/1000);ld59Status(`Juice-1 · ${line} · ${sec}s`,Math.min(0.95,sec/150));
    if(st==='completed')break;
    if(/failed|canceled|deleted/.test(st))throw new Error('Juice job '+st+(j.error?': '+(j.error.message||j.error):''));
    if(Date.now()-t0>9*60e3)throw new Error('Juice took longer than 9 minutes — check the job on tryjuice.ai');
  }
  const d=await juice59('/generations/'+g.id+'?include=artifacts','GET');
  const html=d&&d.artifacts&&d.artifacts.html;if(!html)throw new Error('Juice finished but sent no page');
  ld59Log('Finished — replaying how the page is put together (Juice does not stream, so this is a replay)');
  const steps=ld59Steps(html,26);
  for(let i=0;i<steps.length;i++){if(sig.aborted)break;ld59Push(html.slice(0,steps[i]));ld59Status(`Replay ${i+1}/${steps.length} — Juice-1 finished this page; this shows it section by section`,(i+1)/steps.length);await new Promise(r=>setTimeout(r,230));}
  return{html,model:'Juice-1',cost:0};
}
async function ld59Stream(prompt,prev,sig){
  const model=LD59.model||primaryModel();let lastPush=0,lastLen=0;
  ld59Status('Starting '+model+'…',0.02);ld59Log((prev?'Asked '+model+' to change the page: ':'Asked '+model+' to design: ')+prompt.slice(0,90));
  const messages=[{role:'system',content:LD59_SYS}];
  if(prev)messages.push({role:'user',content:'Here is the current page:\n\n'+prev},{role:'assistant',content:'Understood — I have the current page.'});
  messages.push({role:'user',content:prev?'Change it: '+prompt+'\nReturn the whole updated document.':prompt});
  const acc=await streamComplete({model,maxTokens:16000,messages},a=>{
    const now=performance.now(),h=ld59Html(a.content);
    if(now-lastPush<260||h.length===lastLen)return;lastPush=now;lastLen=h.length;
    ld59Push(h);ld59Status(`${model} · writing · ${fmt(h.length)} characters`,Math.min(0.92,h.length/14000));
    const tag=(h.match(/<(header|nav|main|section|footer|form|table|aside)\b[^>]*>(?![\s\S]*<(header|nav|main|section|footer|form|table|aside)\b)/i)||[])[1];
    if(tag&&tag!==ld59Stream._t){ld59Stream._t=tag;ld59Log('Building the '+tag);}
  },sig,'live-design');
  return{html:ld59Html(acc.content),model:acc.model||model,cost:acc.cost||0};
}
async function ld59Run(change){
  if(LD59_RUN){LD59_RUN.abort();return;}
  const box=$('#ld59-q'),prompt=String(box&&box.value||'').trim();if(!prompt)return toast('Describe the screen first',2200);
  const prev=change&&LD59V[0]?LD59V[0].html:'';
  LD59_RUN=new AbortController();const sig=LD59_RUN.signal;ld59Shell();ld59Stream._t='';ld59Render(true);
  try{
    const r=LD59.engine==='juice'&&!prev?await ld59Juice(prompt,sig):await ld59Stream(prompt,prev,sig);
    if(!r.html||!/<\w/.test(r.html))throw new Error('the model answered without a page');
    ld59Final(r.html);LD59V.unshift({id:uid(),prompt,html:r.html,model:r.model,ts:nowISO()});LD59V.length=Math.min(LD59V.length,8);
    ld59Status(`Done · ${r.model} · ${fmt(r.html.length)} characters${r.cost?' · $'+r.cost.toFixed(4):''}`,null);ld59Log('Done');
  }catch(e){const st=e&&e.name==='AbortError'||sig.aborted;ld59Status(st?'Stopped':'Did not finish: '+String(e.message||e),null);ld59Log(st?'Stopped':'Error: '+String(e.message||e));}
  finally{LD59_RUN=null;ld59Render(true);}
}
function ld59Render(keep){
  const host=$('#ld59');if(!host)return;
  const busy=!!LD59_RUN,j=LD59.engine==='juice',cur=LD59V[0];
  const side=`<div class="ld59-side" id="ld59-side">
      <div class="seg" role="group" aria-label="Who designs it"><button class="btn small ${j?'ghost':''}" data-ld59eng="stream" aria-pressed="${!j}">Any model · live</button><button class="btn small ${j?'':'ghost'}" data-ld59eng="juice" aria-pressed="${j}">Juice-1</button></div>
      ${j?`<p class="help">Juice-1 is MagicPath's design model. It needs your own key (kept on this device) and takes about 2–3 minutes; it does not stream, so you see its progress and then a replay of the finished page. ${ld59Key()?ic40('check')+' key saved · <a href="#" id="ld59-forget">forget it</a>':''}</p>
        ${ld59Key()?'':`<input id="ld59-key" type="password" autocomplete="off" placeholder="Juice API key (ms_live_…)" style="width:100%">`}`
        :`<div class="mp" id="ld59-mp"></div><p class="help">The page redraws as the model writes it.</p>`}
      <textarea id="ld59-q" placeholder="A habit tracker home screen: streak ring, today's habits, a calm green palette…" ${busy?'disabled':''}></textarea>
      <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" id="ld59-go">${busy?ic40('x')+' Stop':ic40('sparkles')+' Design it live'}</button>
        ${cur&&!busy&&!j?`<button class="btn ghost" id="ld59-change" title="Uses the text above as the change">${ic40('pencil')} Change this page</button>`:''}</div>
      <div class="ld59-log" id="ld59-log" aria-live="polite"></div>
      ${LD59V.length>1?`<div class="ld59-vers">${LD59V.map((v,i)=>`<button class="btn ghost small" data-ld59v="${i}" title="${esc(v.prompt)}">${i?'v'+(LD59V.length-i):'Latest'}</button>`).join('')}</div>`:''}
    </div>`;
  const bar=`<span class="st" id="ld59-st">${esc(LD59_ST||(cur?'Done · '+cur.model:'Nothing designed yet'))}</span>
      <div class="seg" role="group" aria-label="Screen size">${['phone','tablet','desktop'].map(d=>`<button class="btn ghost small" data-ld59dev="${d}" aria-pressed="${LD59.dev===d}">${d[0].toUpperCase()+d.slice(1)}</button>`).join('')}</div>
      ${cur&&!busy?`<button class="btn ghost small" id="ld59-save">${ic40('check')} Save</button>${connMenu(connMake('html',cur.html,cur.prompt.slice(0,60),'sharness'))}`:''}`;
  const q=$('#ld59-q'),qv=q?q.value:'',log=$('#ld59-log'),lh=log?log.innerHTML:'';
  if(!(keep&&$('#ld59-frame'))){   /* the frame holds the page being drawn, so later redraws leave it alone */
    host.innerHTML=`<div class="ld59"><i data-ld59side></i><div class="ld59-stage"><div class="ld59-bar" id="ld59-bar"></div>
      <div class="ld59-dev" id="ld59-dev" data-dev="${LD59.dev}"><iframe id="ld59-frame" title="Live design" sandbox="allow-scripts allow-forms" referrerpolicy="no-referrer"></iframe><div class="ld59-prog"><i></i></div></div></div></div>`;
    if(cur)ld59Final(cur.html);else ld59Shell();}
  host.querySelector('[data-ld59side],#ld59-side').outerHTML=side;$('#ld59-bar').innerHTML=bar;
  const nq=$('#ld59-q');if(nq&&qv)nq.value=qv;const nl=$('#ld59-log');if(nl&&lh)nl.innerHTML=lh;
  if(!j&&$('#ld59-mp'))pickers.ld59=makePicker('#ld59-mp',{value:LD59.model||primaryModel(),role:'any',onchange:id=>{LD59.model=id;saveLd59();}});
  const k=$('#ld59-key');if(k)k.onchange=()=>{const v=k.value.trim();if(v){store.set('juice59key',v);setTimeout(()=>ld59Render(true));toast('Juice key saved on this device',2200);}};
  const fg=$('#ld59-forget');if(fg)fg.onclick=e=>{e.preventDefault();store.set('juice59key','');ld59Render(true);};
  $('#ld59-go').onclick=()=>{const kk=$('#ld59-key');if(kk&&kk.value.trim())store.set('juice59key',kk.value.trim());ld59Run(false);};
  const ch=$('#ld59-change');if(ch)ch.onclick=()=>ld59Run(true);
  host.querySelectorAll('[data-ld59eng]').forEach(b=>b.onclick=()=>{LD59.engine=b.dataset.ld59eng;saveLd59();ld59Render(true);});
  host.querySelectorAll('[data-ld59dev]').forEach(b=>b.onclick=()=>{LD59.dev=b.dataset.ld59dev;saveLd59();$('#ld59-dev').dataset.dev=LD59.dev;host.querySelectorAll('[data-ld59dev]').forEach(x=>x.setAttribute('aria-pressed',x===b));});
  host.querySelectorAll('[data-ld59v]').forEach(b=>b.onclick=()=>{const v=LD59V[+b.dataset.ld59v];if(v){ld59Final(v.html);ld59Status('Showing '+b.textContent+' · '+v.model,null);}});
  const sv=$('#ld59-save');if(sv)sv.onclick=()=>{const v=LD59V[0];creationSave({title:v.prompt.slice(0,60),type:'app',files:{'index.html':v.html},entry:'index.html',notes:'Live design · '+v.model});toast('Saved to Creations',2200);};
}

/* ═══ MagicPath — its MCP server, signed in with OAuth (PKCE, dynamic client registration) ═══
   MagicPath answers browser pages directly (CORS), so no bridge. The access token is kept with the connector
   on this device, like any connector token; it is sent only to api.magicpath.ai. */
const MP59={base:'https://api.magicpath.ai',mcp:'https://api.magicpath.ai/mcp',scope:'magicpath:read magicpath:write'};
function mp59Return(){return location.origin+location.pathname;}
async function mp59SignIn(){
  if(!/^https?:$/.test(location.protocol))return toast('MagicPath sign-in needs GlassBox opened from a web address, not a file',3600);
  const reg=await fetch(MP59.base+'/register',{method:'POST',headers:{'Content-Type':'application/json'},signal:deadline(DL_API),
    body:JSON.stringify({client_name:'GlassBox Jet',redirect_uris:[mp59Return()],grant_types:['authorization_code','refresh_token'],response_types:['code'],token_endpoint_auth_method:'none',scope:MP59.scope})});
  const rj=await reg.json().catch(()=>({}));if(!reg.ok||!rj.client_id)throw new Error('MagicPath did not register this app'+(rj.error?': '+rj.error:''));
  const v=pkceVerifier42(),state=uid()+uid();
  sessionStorage.setItem('mp59',JSON.stringify({v,state,client:rj.client_id,ret:mp59Return()}));
  const u=new URL(MP59.base+'/authorize');
  Object.entries({response_type:'code',client_id:rj.client_id,redirect_uri:mp59Return(),scope:MP59.scope,state,code_challenge:await pkceChallenge42(v),code_challenge_method:'S256',resource:MP59.mcp}).forEach(([k,x])=>u.searchParams.set(k,x));
  location.assign(u.toString());
}
async function mp59Finish(){
  let s=null;try{s=JSON.parse(sessionStorage.getItem('mp59')||'null');}catch(_){}
  const q=new URLSearchParams(location.search),code=q.get('code'),state=q.get('state');
  if(!s||!code||state!==s.state)return{skipped:true};
  sessionStorage.removeItem('mp59');
  try{const u=new URL(location.href);['code','state','iss','scope'].forEach(k=>u.searchParams.delete(k));history.replaceState(null,'',u.pathname+(u.search||'')+u.hash);}catch(_){}
  if(q.get('iss')&&q.get('iss').replace(/\/$/,'')!==MP59.base)return toast('MagicPath sign-in came back from an unexpected issuer — ignored',4200),{ok:false};
  try{
    const r=await fetch(MP59.base+'/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},signal:deadline(DL_API),
      body:new URLSearchParams({grant_type:'authorization_code',code,redirect_uri:s.ret,client_id:s.client,code_verifier:s.v,resource:MP59.mcp})});
    const j=await r.json().catch(()=>({}));if(!r.ok||!j.access_token)throw new Error(j.error_description||j.error||('HTTP '+r.status));
    let c=CONNECTORS.find(x=>x.url===MP59.mcp);
    if(c){c.token=j.access_token;saveConnectors();}else c=connectorAdd('mcp-http',{label:'MagicPath',url:MP59.mcp,token:j.access_token});
    await connectorConnect(c);try{renderConnectors();}catch(_){}
    toast('Signed in to MagicPath — '+((c.tools||[]).length)+' tools ready',4200);return{ok:true};
  }catch(e){toast('MagicPath sign-in did not finish: '+String(e.message||e),5000);return{ok:false};}
}
function ld59Boot(){mp59Finish().catch(()=>{});}
