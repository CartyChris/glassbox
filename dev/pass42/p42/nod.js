/* ═══════════════════ PASS 42 — NOD (n8n's personal agent) FROM GLASSBOX ═══════════════════
   Nod (github.com/n8n-io/nod, Apache-2.0) is an agent with its own computer and browser that runs on YOUR machine or
   server, does errands on real websites and apps, and asks before it acts. This drives a Nod you run, from here:
   send an errand, watch the replies, answer its approval requests, stop it — from any device this app runs on.

   Read from Nod's source (src/server/access.ts, app.ts), not assumed:
     · it answers on port 4310; GET /api/health, /api/configuration, /api/state; POST /api/messages; POST /api/thread/stop
     · a self-hosted server takes `Authorization: Bearer <NOD_AUTH_TOKEN>`; a source run takes the cookie
       `nod-access-<port>=<key from its terminal link>`; the desktop app's own token never leaves the app
     · it REFUSES any request carrying another site's Origin or `sec-fetch-site: cross-site`. That is deliberate, and it
       means no web page can call Nod directly — this one included. So calls go through the GlassBox bridge (a local
       process: no Origin header), on the machine that can reach Nod. With the bridge's cloud tunnel that is any device.
   Nod needs Docker and PostgreSQL, so it cannot run inside the browser or a Vercel sandbox. The in-browser counterpart is
   this app's own Agent mode with "ask for changes" approvals — same rule, this app's tools. */
let NOD42=Object.assign({base:'http://127.0.0.1:4310',auth:'bearer',token:'',on:false},store.get('nod42',{}));
const saveNod42=()=>store.set('nod42',{base:NOD42.base,auth:NOD42.auth,token:NOD42.token,on:NOD42.on});
const NODS42={ok:false,status:'not connected',llmReady:null,messages:[],threadId:'',busy:false,timer:0,err:''};
/* PURE. The request a Nod call becomes (through the bridge's /proxy). */
function nodReq42(cfg,path,o){
  const opt=o||{};let u;
  try{u=new URL(String(cfg.base||''));}catch(_){return{error:'enter Nod\'s address, for example http://127.0.0.1:4310'};}
  if(!/^https?:$/.test(u.protocol))return{error:'Nod\'s address must start with http:// or https://'};
  if(!/^\/api\/[a-z/\-]+(\?[\w=&%.\-:+]*)?$/i.test(String(path)))return{error:'not a Nod API path'};
  const headers={Accept:'application/json'};
  if(cfg.token){
    if(cfg.auth==='cookie')headers.Cookie='nod-access-'+(u.port||(u.protocol==='https:'?'443':'80'))+'='+cfg.token;
    else headers.Authorization='Bearer '+cfg.token;
  }
  if(opt.body!==undefined)headers['Content-Type']='application/json';
  return{url:u.origin+path,method:opt.method||(opt.body!==undefined?'POST':'GET'),headers,body:opt.body!==undefined?JSON.stringify(opt.body):undefined};
}
/* PURE. Nod's messages as rows this app shows: who, text, a pending approval, attachments. */
function nodRows42(state){
  const list=Array.isArray(state)?state:(state&&Array.isArray(state.messages)?state.messages:[]);
  return list.filter(m=>m&&(m.role==='user'||m.role==='assistant')).map(m=>({id:String(m.id||''),role:m.role,text:String(m.displayText||m.text||''),at:m.createdAt||'',turnId:m.turnId||null,
    approval:m.approval&&m.approval.id?{id:String(m.approval.id),state:String(m.approval.state||''),title:String(m.approval.title||''),app:String(m.approval.app||''),
      fields:(m.approval.fields||[]).slice(0,8).map(f=>({label:String(f.label||''),value:String(f.value||'').slice(0,300)})),body:String(m.approval.body||'').slice(0,1200)}:null,
    files:(m.attachments||[]).slice(0,6).map(a=>String(a.name||'file'))}));
}
async function nodCall42(path,o){
  const r=nodReq42(NOD42,path,o);if(r.error)throw new Error(r.error);
  if(!(typeof BRIDGE_INFO!=='undefined'&&BRIDGE_INFO))throw new Error('Nod refuses web pages on purpose, so this needs the GlassBox bridge running on a machine that can reach Nod. Start it from the Handoff tab (or use a cloud bridge), then connect again.');
  const res=await bridgePost('/proxy',{url:r.url,method:r.method,headers:r.headers,body:r.body});
  const j=typeof res==='string'?(tc41Json(res)||{error:res.slice(0,200)}):res;
  if(j&&j.error&&!j.ok&&!j.messages&&!j.threadId)throw new Error(typeof j.error==='string'?j.error:(j.error.message||JSON.stringify(j.error)));
  return j;
}
async function nodConnect42(){
  NODS42.err='';
  try{
    const h=await nodCall42('/api/health');
    if(!h||h.ok!==true)throw new Error((h&&h.message)||'Nod did not answer its health check');
    const cfg=await nodCall42('/api/configuration').catch(()=>({}));
    NODS42.llmReady=cfg&&typeof cfg.llmReady==='boolean'?cfg.llmReady:null;
    NODS42.ok=true;NODS42.status='connected'+(NODS42.llmReady===false?' · no model set up in Nod yet':'');NOD42.on=true;saveNod42();
    await nodRefresh42();nodPoll42(true);
  }catch(e){NODS42.ok=false;NODS42.status='not connected';NODS42.err=String(e.message||e);}
  nodRender42();return NODS42.ok;
}
async function nodRefresh42(){
  const st=await nodCall42('/api/state');
  NODS42.messages=nodRows42(st).slice(-40);
  NODS42.threadId=String((st&&st.thread&&st.thread.id)||(st&&st.threadId)||NODS42.threadId||'');
  NODS42.busy=!!(st&&Array.isArray(st.turns)&&st.turns.some(t=>t&&(t.status==='running'||t.status==='queued')));
  return NODS42.messages;
}
function nodPoll42(on){
  clearInterval(NODS42.timer);NODS42.timer=0;
  if(!on)return;
  NODS42.timer=setInterval(async()=>{
    const v=document.getElementById('view-nod');
    if(!NODS42.ok||document.hidden||!v||!v.classList.contains('active'))return;   // only while it is being looked at
    try{const before=JSON.stringify(NODS42.messages);await nodRefresh42();if(JSON.stringify(NODS42.messages)!==before)nodRender42();}catch(e){NODS42.err=String(e.message||e);}
  },3500);
}
const nodUuid42=()=>(crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g,()=>(Math.random()*16|0).toString(16)));
async function nodSend42(text){
  const t=String(text||'').trim();if(!t)throw new Error('nothing to send');
  const body={text:t.slice(0,20000),clientMessageId:nodUuid42()};if(NODS42.threadId)body.threadId=NODS42.threadId;
  const r=await nodCall42('/api/messages',{body});
  NODS42.busy=true;await nodRefresh42().catch(()=>{});nodRender42();return r;
}
async function nodAnswer42(messageId,approvalId,approved){
  const r=await nodCall42('/api/messages',{body:{text:approved?'Yes':'No',replyToMessageId:messageId,approvalAnswer:{approvalId,approved:!!approved},clientMessageId:nodUuid42()}});
  await nodRefresh42().catch(()=>{});nodRender42();return r;
}
async function nodStop42(){const r=await nodCall42('/api/thread/stop',{body:{}});NODS42.busy=false;await nodRefresh42().catch(()=>{});nodRender42();return r;}
/* The tool any model or agent here can call: hand an errand to Nod and wait for what it says. */
function nodTool42(){
  if(!NOD42.on||!NODS42.ok)return null;
  return{name:'nod_errand',source:'nod',description:'Hand an errand to Nod, the user\'s personal agent with its own computer and browser on their machine (real websites, Gmail, Calendar, Slack and their connected apps). '+
    'Nod asks the user before it acts for them. Returns Nod\'s reply, or says it is still working / waiting for the user\'s approval. Input: {"task":"…"}.',
    schema:{type:'object',properties:{task:{type:'string'},wait_seconds:{type:'integer',description:'how long to wait for a reply, 10–180 (default 90)'}},required:['task']}};
}
async function nodErrand42(a){
  const sent=await nodSend42((a||{}).task);const turn=sent&&sent.turnId,t0=Date.now(),max=Math.max(10,Math.min(180,+((a||{}).wait_seconds)||90))*1000;
  for(;;){
    await new Promise(r=>setTimeout(r,2500));
    const rows=await nodRefresh42().catch(()=>NODS42.messages);
    const mine=rows.filter(m=>m.role==='assistant'&&(!turn||m.turnId===turn));
    const ap=mine.find(m=>m.approval&&m.approval.state==='pending');
    if(ap)return 'Nod is waiting for the user\'s approval: "'+ap.approval.title+'"'+(ap.approval.app?' ('+ap.approval.app+')':'')+'. Tell the user to approve or decline it in the Nod tab; do not ask Nod again.';
    if(mine.length&&!NODS42.busy)return 'Nod replied:\n\n'+mine.map(m=>m.text).join('\n\n').slice(0,6000);
    if(Date.now()-t0>max)return mine.length?'Nod is still working. So far it said:\n\n'+mine.map(m=>m.text).join('\n\n').slice(0,3000):'Nod accepted the errand and is still working. Check the Nod tab for its reply.';
  }
}
function nodRender42(){
  const host=document.getElementById('nod-panel');if(!host)return;
  const br=typeof BRIDGE_INFO!=='undefined'&&BRIDGE_INFO;
  const msgs=NODS42.messages.map(m=>`<div class="nod42-m ${m.role}"><div class="nod42-who">${m.role==='user'?'You':'Nod'}${m.at?' · '+esc(ago40(m.at)):''}</div>
      <div class="nod42-t">${m.role==='assistant'?md40(m.text):esc(m.text)}</div>${m.files.length?`<div class="help">${ic40('paperclip')} ${m.files.map(esc).join(', ')}</div>`:''}
      ${m.approval?`<div class="nod42-ap ${esc(m.approval.state)}"><b>${esc(m.approval.title||'Approval')}</b>${m.approval.app?` <span class="t40-chip">${esc(m.approval.app)}</span>`:''}
        ${m.approval.fields.map(f=>`<div class="mini"><span class="muted">${esc(f.label)}:</span> ${esc(f.value)}</div>`).join('')}${m.approval.body?`<pre class="trust42-a">${esc(m.approval.body)}</pre>`:''}
        ${m.approval.state==='pending'?`<div class="row" style="gap:8px;margin-top:8px"><button class="btn small" data-nodyes="${esc(m.id)}|${esc(m.approval.id)}">Approve</button><button class="btn small ghost" data-nodno="${esc(m.id)}|${esc(m.approval.id)}">Decline</button></div>`
          :`<div class="help">${esc(m.approval.state)}</div>`}</div>`:''}</div>`).join('');
  host.innerHTML=`<div class="card"><h2>Nod — errands on your own computer</h2>
    <p class="help">Nod is n8n's open-source personal agent: it has its own computer and browser on your machine or server, does errands on real websites and in your apps, and asks before it acts for you. Send it work from here, on any device, and answer its approvals. Nod itself must be running where you installed it.</p>
    <div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-end">
      <label class="field" style="flex:2 1 220px">Nod address<input id="nod-base" value="${esc(NOD42.base)}" placeholder="http://127.0.0.1:4310" autocomplete="off"></label>
      <label class="field" style="flex:1 1 150px">Sign-in<select id="nod-auth"><option value="bearer"${NOD42.auth!=='cookie'?' selected':''}>Server token</option><option value="cookie"${NOD42.auth==='cookie'?' selected':''}>Access key (source run)</option></select></label>
      <label class="field" style="flex:2 1 200px">Token or key<input id="nod-token" type="password" autocomplete="off" placeholder="${NOD42.token?'•••• saved ••••':'from Nod\'s .env or its terminal link'}"></label>
      <button class="btn" id="nod-connect">Connect</button></div>
    <p class="mini ${NODS42.ok?'':'muted'}" id="nod-status">${NODS42.ok?ic40('check'):''} ${esc(NODS42.status)}${br?' · through the bridge':' · bridge not running'}</p>
    ${NODS42.err?`<div class="t40-err">${ic40('circle-alert')}<span>${esc(NODS42.err)}</span></div>`:''}
    <details class="dd"><summary>How to set Nod up</summary><div class="ddb">
      <p class="help"><b>Desktop app:</b> install Nod from nod.n8n.io. The app keeps its own token, so for remote use run the server instead (below) and point the app at it with “Connect to a server”.</p>
      <p class="help"><b>Server (Docker):</b></p><pre class="patchbox">git clone https://github.com/n8n-io/nod.git
cd nod/deployment/self-host
sh setup.sh
docker compose up -d --build --wait</pre>
      <p class="help">The token is <span class="mono">NOD_AUTH_TOKEN</span> in that folder's <span class="mono">.env</span>. On another computer, tunnel to it first: <span class="mono">ssh -L 4310:127.0.0.1:4310 user@server</span>.</p>
      <p class="help"><b>Why the bridge:</b> Nod refuses requests from web pages (any site's Origin), by design. The GlassBox bridge is a local program, so Nod accepts it. Start the bridge on the machine that can reach Nod — Handoff tab — or use its cloud tunnel to reach it from a phone.</p></div></details></div>
    <div class="card"><h3>Errand</h3>
      <div class="row" style="gap:8px;align-items:flex-end"><textarea id="nod-text" rows="2" style="flex:1" placeholder="e.g. Find last month's invoice from Acme in my email and tell me the total" aria-label="Errand for Nod"></textarea>
        <div style="display:flex;flex-direction:column;gap:6px"><button class="btn" id="nod-send"${NODS42.ok?'':' disabled'}>Send to Nod</button><button class="btn small ghost" id="nod-stop"${NODS42.ok&&NODS42.busy?'':' disabled'}>Stop</button></div></div>
      <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn small ghost" id="nod-here">Run it here instead (in this browser)</button><button class="btn small ghost" id="nod-refresh"${NODS42.ok?'':' disabled'}>Refresh</button>
        <span class="help">${NODS42.busy?'Nod is working…':''}</span></div>
      <div class="nod42-list">${msgs||'<p class="help">Nothing yet. Connect, then send an errand.</p>'}</div></div>`;
  const $h=s=>host.querySelector(s);
  $h('#nod-connect').onclick=async()=>{NOD42.base=$h('#nod-base').value.trim().replace(/\/+$/,'');NOD42.auth=$h('#nod-auth').value;const t=$h('#nod-token').value.trim();if(t)NOD42.token=t;saveNod42();
    $h('#nod-status').textContent='connecting…';await nodConnect42();};
  const run=async(fn,btn)=>{if(btn)btn.disabled=true;try{await fn();}catch(e){NODS42.err=String(e.message||e);nodRender42();}};
  $h('#nod-send').onclick=()=>{const t=$h('#nod-text').value;run(()=>nodSend42(t),$h('#nod-send'));};
  $h('#nod-stop').onclick=()=>run(nodStop42,$h('#nod-stop'));
  $h('#nod-refresh').onclick=()=>run(async()=>{await nodRefresh42();nodRender42();});
  $h('#nod-here').onclick=()=>{const t=$h('#nod-text').value.trim();if(!t)return toast('Write the errand first',1800);
    ASST.mode='agent';if(trustMode42()==='auto')trustSet42('changes');saveASST();go('assistant');achatNew(t.slice(0,48));renderAsst();const i=$('#asst-input');i.value=t;grow40();send40();};
  host.querySelectorAll('[data-nodyes],[data-nodno]').forEach(b=>b.onclick=()=>{const [mid,aid]=(b.dataset.nodyes||b.dataset.nodno).split('|');run(()=>nodAnswer42(mid,aid,!!b.dataset.nodyes),b);});
}
