/* ═══════════════════ PASS 47 — the bridge inside Unkernel's Linux, and sign-in to subscriptions ═══════════════════
   The bridge (glassbox-bridge.mjs) needs Node and a machine to run on. Unkernel's Linux has both, on any device that runs
   the tab — a phone included — so "needs the bridge" no longer means "needs a computer". uk47BridgeStart writes the
   bridge into the guest, starts it with the guest's own node, and registers it as a bridge whose address
   (UK47_BASE, a name that cannot resolve on any network) the page answers itself: every fetch to it becomes
   vm.fetch() into the guest's 127.0.0.1. The rest of GlassBox does not know the difference — pairing, MCP over stdio
   (npx/uvx servers), the proxy, files, CLI subscription models all take the ordinary bridge path.
   Sign-in: each CLI's own login (device codes where the CLI has one) in a terminal here; GlassBox never sees or keeps
   the account — the CLI stores it on this Linux's disk. Links and codes the terminal prints show above it as buttons.
   The relay: unkernel's public Wisp relay only answers pages on unkernel.dev and localhost, so the live site uses
   Mercury Workshop's public relay (the Wisp protocol's authors), which answers any page. */
const UK47_HOST='glassbox-linux.invalid',   /* uk47IsBridgeUrl repeats it, so it works before this line runs */
      UK47_PORT=8791,UK47_BASE='http://'+UK47_HOST+':'+UK47_PORT;
const UK47_OPEN_RELAY='wss://wisp.mercurywork.shop/';
let UK47=Object.assign({auto:false},store.get('uk47',{}));
const saveUk47=()=>store.set('uk47',{auto:!!UK47.auto});
const UK47R={on:false,state:'off',log:'',proc:null,err:'',links:[],codes:[]};
/* PURE. The public relay that will answer a page at this origin. */
function uk47Relay(origin){
  const o=String(origin||'');
  if(/^https?:\/\/(localhost|127\.\d+\.\d+\.\d+|\[::1\])(:\d+)?$/i.test(o)||/^https:\/\/([a-z0-9-]+\.)*unkernel\.dev$/i.test(o))return UK46_RELAY;
  return UK47_OPEN_RELAY;
}
/* PURE. Where Linux's disk image comes from. unkernel's mirror now serves only pages on unkernel.dev and localhost (it
   answers "Origin not allowed" to everyone else, 127.0.0.1 included), so any other http(s) page gets Alpine (4 MB, checked
   against the release's sha256) from its own site, /unkernel/<version>/. Debian (78 MB) is only on the mirror. */
function uk47MirrorOk(origin){try{const u=new URL(String(origin));return u.hostname==='localhost'||/(^|\.)unkernel\.dev$/.test(u.hostname);}catch(_){return false;}}
function uk47DistroUrl(page,file){
  let u;try{u=new URL(String(page));}catch(_){return UK46_MIRROR+file;}
  if(file==='alpine.erofs'&&/^https?:$/.test(u.protocol)&&!uk47MirrorOk(u.origin))return u.origin+'/unkernel/v'+UK46_VER+'/alpine.erofs';
  return UK46_MIRROR+file;
}
/* PURE. Is this URL the Linux bridge's address? Only an exact host match — never a look-alike. */
function uk47IsBridgeUrl(u){try{return new URL(String(u),'http://x/').hostname==='glassbox-linux.invalid';}catch(_){return false;}}
function uk47On(){try{return !!UK47R.on;}catch(_){return false;}}
/* PURE. Sign-in links and one-time codes in terminal output (colour codes removed). */
function uk47FindLinks(text){
  const t=String(text||'').replace(/\x1b\[[0-9;?]*[ -\/]*[@-~]/g,'').replace(/\x1b\][^\x07]*(\x07|\x1b\\)/g,'');
  const urls=[...new Set((t.match(/https:\/\/[^\s"'<>\x00-\x1f]+/g)||[]).map(u=>u.replace(/[).,;:!?\]]+$/,'')).filter(u=>u.length<600))];
  const codes=[...new Set((t.match(/\b(?:code|Code|CODE)\b[^A-Z0-9\n]{0,24}([A-Z0-9]{4}-[A-Z0-9]{4,5})\b/g)||[]).map(x=>x.match(/([A-Z0-9]{4}-[A-Z0-9]{4,5})/)[1]))];
  return{urls,codes};
}
/* every request to the Linux bridge's address is answered by the guest */
(function(){
  if(typeof window==='undefined'||!window.fetch||window.fetch._uk47)return;
  const f0=window.fetch;
  const f=function(input,init){
    const u=typeof input==='string'?input:input&&input.href?input.href:input&&input.url||'';
    if(u&&u.indexOf(UK47_HOST)>=0&&uk47IsBridgeUrl(u))return uk47Fetch(u,init,input);
    return f0.apply(this,arguments);
  };
  f._uk47=true;window.fetch=f;
})();
async function uk47Fetch(u,init,input){
  if(!UK.vm||!UK47R.on)throw new TypeError('Failed to fetch: the bridge in Linux is not running (Unkernel tab)');
  const url=new URL(u),i=Object.assign({},init||{});
  if(input&&typeof input==='object'&&input.method&&!init){i.method=input.method;i.headers=input.headers;try{i.body=await input.clone().text();}catch(_){}}
  const sig=i.signal;delete i.signal;
  if(i.body!=null&&typeof i.body!=='string'&&!(i.body instanceof Uint8Array)){try{i.body=new Uint8Array(await new Response(i.body).arrayBuffer());}catch(_){}}
  const p=UK.vm.fetch('http://127.0.0.1:'+(url.port||UK47_PORT)+url.pathname+url.search,Object.assign(i,sig?{signal:sig}:{}));
  if(!sig)return p;
  return new Promise((res,rej)=>{const ab=()=>rej(new DOMException('Aborted','AbortError'));
    if(sig.aborted)return ab();sig.addEventListener('abort',ab,{once:true});p.then(res,rej);});
}
async function uk47Source(){
  const ok=t=>typeof t==='string'&&/GlassBox bridge/.test(t)&&t.length>20000;
  if(/^https?:/.test(location.protocol)){try{const r=await fetch(location.origin+'/glassbox-bridge.mjs',{cache:'no-store',signal:deadline(20000)});const t=r.ok?await r.text():'';if(ok(t)){UK47R.src='this site';return t;}}catch(_){}}
  const r=await fetch('https://raw.githubusercontent.com/CartyChris/glassbox/main/glassbox-bridge.mjs',{cache:'no-store',signal:deadline(30000)});
  const t=r.ok?await r.text():'';if(!ok(t))throw new Error('could not download the bridge ('+r.status+')');UK47R.src='GitHub';return t;
}
async function uk47BridgeStart(){
  if(UK47R.on||UK47R.state==='starting')return true;
  UK47R.state='starting';UK47R.err='';UK47R.log='';uk47Render();
  try{
    if(!UK.vm)await uk46Boot();
    if(!UK.vm)throw new Error('Linux could not start'+(UK.err?': '+UK.err:''));
    const src=await uk47Source();
    UK.mem.mkdirp('/bin');UK.mem.writeFile('/bin/glassbox-bridge.mjs',src,{mode:0o644});
    const pr=await UK.vm.spawn('sh',['-lc','cd ~ && exec node /mnt/glassbox/bin/glassbox-bridge.mjs'],{pty:false,user:'user',cwd:'/home/user',env:{GLASSBOX_BRIDGE_PORT:String(UK47_PORT),GLASSBOX_MCP_TIMEOUT_MS:'150000',HOME:'/home/user',TERM:'dumb',NO_COLOR:'1'}});
    UK47R.proc=pr;const dec=new TextDecoder();
    const keep=b=>{UK47R.log=(UK47R.log+dec.decode(b,{stream:true}).replace(/\x1b\[[0-9;?]*[A-Za-z]/g,'')).slice(-6000);const el=$('#uk47-blog');if(el)el.textContent=UK47R.log;};
    try{pr.stdin&&pr.stdin.getWriter().close();}catch(_){}
    pr.stdout&&pr.stdout.pipeTo(new WritableStream({write:keep})).catch(()=>{});
    pr.stderr&&pr.stderr.pipeTo(new WritableStream({write:keep})).catch(()=>{});
    (pr.ended||pr.exited||new Promise(()=>{})).then(()=>{if(UK47R.proc!==pr)return;   /* an older bridge ending must not stop this one */
      const was=UK47R.on;UK47R.on=false;UK47R.state='off';UK47R.proc=null;
      if(was&&typeof BRIDGE_ACTIVE!=='undefined'&&uk47IsBridgeUrl(BRIDGE_ACTIVE))probeBridge(true).catch(()=>{});uk47Render();});
    /* the image's node is a stand-in that fetches the real one the first time (about a minute; kept if "keep changes" is on) */
    let up=false;for(let i=0;i<480&&!up&&UK47R.proc;i++){await new Promise(r=>setTimeout(r,500));
      try{const r=await UK.vm.fetch('http://127.0.0.1:'+UK47_PORT+'/whoami',{signal:deadline(3000)});up=r.ok;}catch(_){}
      if(i%4===0)uk47Render();}
    if(!up)throw new Error(UK47R.proc?'the bridge did not answer within 4 minutes':'the bridge stopped: '+(UK47R.log.trim().split('\n').pop()||'no output'));
    UK47R.on=true;UK47R.state='on';uk47Render();
    const n=await probeBridge(true);
    if(!BRIDGE_INFO||!uk47IsBridgeUrl(BRIDGE_ACTIVE))throw new Error('the bridge started but GlassBox could not pair with it');
    toast('Bridge running in Linux — connectors that need it work now'+(n?' · '+n+' subscription model(s)':''),6000);
    uk47Render();return true;
  }catch(e){UK47R.err=String(e&&e.message||e);
    /* a start that failed leaves nothing running: a second Start would otherwise find the port taken by this one */
    if(!UK47R.on&&UK47R.proc){const p=UK47R.proc;UK47R.proc=null;try{p.kill&&p.kill('SIGTERM');}catch(_){}}
    UK47R.state=UK47R.on?'on':'error';uk47Render();return false;}
}
async function uk47BridgeStop(){
  const p=UK47R.proc;UK47R.proc=null;UK47R.on=false;UK47R.state='off';
  try{p&&p.kill&&p.kill('SIGTERM');}catch(_){}
  if(typeof BRIDGE_ACTIVE!=='undefined'&&uk47IsBridgeUrl(BRIDGE_ACTIVE))await probeBridge(true).catch(()=>{});
  uk47Render();
}
/* ── sign in to subscriptions, through each CLI's own login ── */
const UK47_LOGIN={
  claude:{cmd:'claude',say:'type /login and pick your Claude subscription; open the link it shows, sign in, paste the code back'},
  codex:{cmd:'codex login --device-auth',say:'open the link, sign in with ChatGPT and enter the code it shows'},
  grok:{cmd:'grok login --device-auth',say:'open the link, sign in with your xAI account and enter the code it shows'},
  kimi:{cmd:'kimi',say:'type /login and choose Kimi Code OAuth'},
  qwen:{cmd:'qwen',say:'type /auth and choose Qwen Account'},
  gemini:{cmd:'NO_BROWSER=true gemini',say:'choose Sign in with Google and paste the code it asks for; if it waits for a browser inside Linux instead, use a free Gemini API key: export GEMINI_API_KEY=…'},
  opencode:{cmd:'opencode auth login',say:'pick a provider and follow its sign-in'},
};
async function uk47SignIn(k){
  const c=UK46_CLIS[k],L=UK47_LOGIN[k];if(!c||!L)return;
  if(!UK.vm)await uk46Boot();if(!UK.vm)return;
  const t=await uk46NewTerm('sh',['-lc',L.cmd+'; echo; echo "— done? this tab is a shell now; '+c.label+' keeps the sign-in on this Linux."; exec sh -l']);
  if(t){t.name='sign in · '+c.label;uk46Tabs();}
  toast(c.label+': '+L.say,12000);
}
/* a terminal printed something: keep any sign-in link or code where a finger can reach it */
function uk47Links(t,b){
  try{t._dec=t._dec||new TextDecoder();t._tail=((t._tail||'')+t._dec.decode(b,{stream:true})).slice(-4000);
    const f=uk47FindLinks(t._tail);let ch=false;
    f.urls.forEach(u=>{if(!UK47R.links.includes(u)){UK47R.links=UK47R.links.concat(u).slice(-4);ch=true;}});
    f.codes.forEach(c=>{if(!UK47R.codes.includes(c)){UK47R.codes=UK47R.codes.concat(c).slice(-3);ch=true;}});
    if(ch)uk47LinksRender();}catch(_){}
}
function uk47LinksRender(){
  const el=$('#uk47-links');if(!el)return;
  const short=u=>{try{const x=new URL(u);return x.host+(x.pathname.length>1?x.pathname.slice(0,24)+(x.pathname.length>24?'…':''):'');}catch(_){return u.slice(0,40);}};
  el.innerHTML=(UK47R.links.length||UK47R.codes.length?'<span class="help" style="margin:0">From the terminal:</span>':'')+
    UK47R.links.map(u=>`<a class="chip" href="${esc(u)}" target="_blank" rel="noopener noreferrer">🔗 ${esc(short(u))}</a>`).join('')+
    UK47R.codes.map(c=>`<button type="button" class="chip" data-uk47c="${esc(c)}" title="Copy the code">code ${esc(c)} · copy</button>`).join('')+
    (UK47R.links.length||UK47R.codes.length?'<button type="button" class="chip" data-uk47c="">✕</button>':'');
  el.querySelectorAll('[data-uk47c]').forEach(b=>b.onclick=async()=>{const c=b.dataset.uk47c;
    if(!c){UK47R.links=[];UK47R.codes=[];uk47LinksRender();return;}
    try{await navigator.clipboard.writeText(c);toast('Copied '+c);}catch(_){toast(c,8000);}});
}
function uk47Render(){
  const st=$('#uk47-bstat');if(!st)return;
  const s=uk46Support();
  st.innerHTML=!s.ok?esc(s.why)
    :UK47R.state==='on'?'<span class="localdot"></span><b>The bridge is running in Linux</b>'+(typeof BRIDGE_ACTIVE!=='undefined'&&uk47IsBridgeUrl(BRIDGE_ACTIVE)?' and GlassBox is using it':' — GlassBox is using another bridge')
    :UK47R.state==='starting'?'Starting the bridge… '+(/installing node/i.test(UK47R.log)&&!/GlassBox bridge/.test(UK47R.log)?'Linux is fetching Node for it, the first time only (about a minute).':'')+' <span class="mono">'+esc((UK47R.log.trim().split('\n').pop()||'').slice(0,120))+'</span>'
    :UK47R.state==='error'?'<b style="color:var(--bad)">Could not start:</b> '+esc(UK47R.err)
    :(typeof BRIDGE_INFO!=='undefined'&&BRIDGE_INFO?'A bridge is already connected ('+esc(BRIDGE_KIND||'local')+'). Start this one to use Linux instead.':'Not running.');
  const b=$('#uk47-bstart');if(b){b.textContent=UK47R.on?'Stop the bridge':'Start the bridge in Linux';b.disabled=!s.ok||UK47R.state==='starting';}
  const au=$('#uk47-bauto');if(au)au.checked=!!UK47.auto;
  const lg=$('#uk47-blog');if(lg){lg.textContent=UK47R.log;lg.style.display=UK47R.log?'':'none';}
  const ac=$('#uk47-acct');if(ac){const have=Object.keys(UK46_CLIS).filter(k=>(UK46.clis||[]).includes(k)&&UK47_LOGIN[k]);
    ac.innerHTML=have.length?have.map(k=>`<button type="button" class="btn small" data-uk47s="${k}">Sign in · ${esc(UK46_CLIS[k].label)}</button>`).join('')
      :'<span class="help" style="margin:0">Install a CLI above; its sign-in button appears here.</span>';
    ac.querySelectorAll('[data-uk47s]').forEach(x=>x.onclick=()=>uk47SignIn(x.dataset.uk47s));}
  uk47LinksRender();
}
function initUk47(){
  const opt=document.querySelector('#uk46-form [name=distro] option[value=debian]');
  if(opt&&!opt._uk47&&!uk47MirrorOk(location.origin)){opt._uk47=1;opt.textContent='Debian 13 · 78 MB — only on unkernel.dev or localhost';}
  const b=$('#uk47-bstart');if(b&&!b._uk47){b._uk47=1;b.onclick=()=>UK47R.on?uk47BridgeStop():uk47BridgeStart();}
  const au=$('#uk47-bauto');if(au&&!au._uk47){au._uk47=1;au.onchange=()=>{UK47.auto=au.checked;saveUk47();};}
  uk47Render();
}
