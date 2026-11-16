/* ═══════════════════ PASS 42 — AI PLATFORMS: MUSE, DIRECT PROVIDERS, ONE-TAP SIGN-IN ═══════════════════
   · Meta's Muse Spark through the Meta Model API (https://api.meta.ai/v1 — OpenAI-compatible; it answers browsers:
     measured `access-control-allow-origin: *` on 15 Nov 2026), plus OpenAI, Together, Fireworks and Perplexity direct
     (all measured to accept browser calls) and Anthropic (refuses a browser preflight, so it goes through the bridge).
     Model lists come from each provider's live /models once a key is added — only ids documented by the provider are seeded.
   · Sign in with OpenRouter (OAuth PKCE): no key to copy. The page sends a SHA-256 challenge, OpenRouter sends the user
     back with a one-time code, and the code plus the original verifier is exchanged for a key that is stored on this
     device like any other. The verifier never leaves the tab (sessionStorage) and the code is removed from the address.
   What is NOT possible, said plainly: showing another service's login page inside this app. ChatGPT, Claude, Meta AI and
   the rest forbid being framed (X-Frame-Options / frame-ancestors), so a "login portal" here would be a blank box. The
   routes that exist are a key, OAuth where the service offers it to third parties (OpenRouter does), and your own
   signed-in CLIs through the bridge. */
const PLAT42=[
  {id:'meta',label:'Meta — Muse Spark',base:'https://api.meta.ai/v1',key:'',on:false,viaBridge:false,models:['muse-spark-1.1'],
   hint:'Meta Model API (public preview). Create a key at dev.meta.ai, paste it here, then Sync to load the current Muse models.',keyUrl:'https://dev.meta.ai/'},
  {id:'openai',label:'OpenAI (direct)',base:'https://api.openai.com/v1',key:'',on:false,viaBridge:false,models:[],
   hint:'Your own OpenAI key, straight from this browser. Press Sync after adding it to load the models your account has.',keyUrl:'https://platform.openai.com/api-keys'},
  {id:'anthropic',label:'Anthropic (direct)',base:'https://api.anthropic.com/v1',key:'',on:false,viaBridge:true,models:['claude-opus-5-5','claude-sonnet-5-5','claude-haiku-5-5'],
   hint:'Anthropic does not answer browsers, so this runs through the bridge. Key at console.anthropic.com.',keyUrl:'https://console.anthropic.com/settings/keys'},
  {id:'together',label:'Together AI',base:'https://api.together.xyz/v1',key:'',on:false,viaBridge:false,models:[],
   hint:'Open models, fast. Press Sync after adding a key.',keyUrl:'https://api.together.ai/settings/api-keys'},
  {id:'fireworks',label:'Fireworks AI',base:'https://api.fireworks.ai/inference/v1',key:'',on:false,viaBridge:false,models:[],
   hint:'Open models, fast. Press Sync after adding a key.',keyUrl:'https://fireworks.ai/account/api-keys'},
  {id:'perplexity',label:'Perplexity — Sonar (answers with sources)',base:'https://api.perplexity.ai',key:'',on:false,viaBridge:false,models:['sonar','sonar-pro'],
   hint:'Search-grounded answers. Key at perplexity.ai/settings/api.',keyUrl:'https://www.perplexity.ai/settings/api'},
];
const OR42={authUrl:'https://openrouter.ai/auth',keysUrl:'https://openrouter.ai/api/v1/auth/keys',busy:false,note:''};
const b64url42=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
/* The PKCE challenge for a verifier: base64url(SHA-256(verifier)) — RFC 7636 §4.2. */
async function pkceChallenge42(verifier){
  return b64url42(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(verifier))));
}
function pkceVerifier42(){const a=new Uint8Array(32);crypto.getRandomValues(a);return b64url42(a.buffer);}
/* PURE. Where sign-in sends the browser. */
function orAuthUrl42(authUrl,callback,challenge){
  return authUrl+'?callback_url='+encodeURIComponent(callback)+'&code_challenge='+encodeURIComponent(challenge)+'&code_challenge_method=S256';
}
async function orSignIn42(){
  if(!(crypto&&crypto.subtle))return toast('Sign-in needs a secure (https) page',3000);
  const v=pkceVerifier42();try{sessionStorage.setItem('or42v',v);}catch(_){return toast('This browser blocks session storage; paste a key instead',3200);}
  const cb=location.origin+location.pathname;
  location.href=orAuthUrl42(OR42.authUrl,cb,await pkceChallenge42(v));
}
/* Runs at boot: if OpenRouter sent the browser back with ?code=, trade it for a key and clean the address. */
async function orFinish42(){
  let code='';try{code=new URLSearchParams(location.search).get('code')||'';}catch(_){}
  let v='';try{v=sessionStorage.getItem('or42v')||'';}catch(_){}
  if(!code||!v)return{ok:false,skipped:true};
  try{sessionStorage.removeItem('or42v');}catch(_){}
  try{const u=new URL(location.href);u.searchParams.delete('code');history.replaceState(null,'',u.pathname+(u.search||'')+u.hash);}catch(_){}
  OR42.busy=true;
  try{
    const r=await fetch(OR42.keysUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,code_verifier:v,code_challenge_method:'S256'}),signal:deadline(DL_API)});
    const j=await r.json().catch(()=>({}));
    if(!r.ok||!j.key)throw new Error((j.error&&(j.error.message||j.error))||('HTTP '+r.status));
    API_KEY=String(j.key);store.set('key',API_KEY);try{updateKeyPill();}catch(_){}
    OR42.note='Signed in with OpenRouter — the key is saved on this device.';toast(OR42.note,4200);
    try{if(typeof catalogRefresh==='function')catalogRefresh();}catch(_){}
    return{ok:true};
  }catch(e){OR42.note='OpenRouter sign-in did not finish: '+String(e.message||e);toast(OR42.note,5000);return{ok:false,error:String(e.message||e)};}
  finally{OR42.busy=false;try{plat42Render();}catch(_){}}
}
function plat42Render(){
  const host=document.getElementById('plat42');if(!host)return;
  const has=typeof API_KEY!=='undefined'&&!!API_KEY;
  host.innerHTML=`<div class="card"><h3>AI platforms</h3>
    <p class="help">Connect a model provider in one step. Keys stay in this browser and go only to the provider they belong to.</p>
    <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><button class="btn" id="or42-go"${OR42.busy?' disabled':''}>${has?'Sign in to OpenRouter again':'Sign in with OpenRouter'}</button>
      <span class="help">${has?ic40('check')+' an OpenRouter key is saved':'no key to copy — approve on openrouter.ai and you are returned here'}</span></div>
    ${OR42.note?`<p class="mini">${esc(OR42.note)}</p>`:''}
    <div class="plat42-grid">${PLAT42.map(p=>{const cur=providerById(p.id)||p,ready=!!(cur.on&&cur.key);
      return `<div class="plat42-c"><div><b>${esc(p.label)}</b><div class="help">${esc(p.hint)}</div><div class="mini muted">${p.viaBridge?'through the bridge':'direct from this browser'}${ready?' · connected':''}</div></div>
        <div class="row" style="gap:6px;flex-wrap:wrap"><input type="password" autocomplete="off" data-plat42key="${p.id}" placeholder="${cur.key?'•••• saved ••••':'paste a key'}" aria-label="${esc(p.label)} key" style="flex:1 1 150px">
          <button class="btn small" data-plat42save="${p.id}">Connect</button><a class="btn small ghost" href="${esc(p.keyUrl)}" target="_blank" rel="noopener noreferrer">Get a key</a></div></div>`;}).join('')}</div></div>`;
  const g=host.querySelector('#or42-go');if(g)g.onclick=orSignIn42;
  host.querySelectorAll('[data-plat42save]').forEach(b=>b.onclick=async()=>{
    const id=b.dataset.plat42save,inp=host.querySelector(`[data-plat42key="${id}"]`),p=providerById(id);if(!p)return;
    const k=inp.value.trim();if(k)p.key=k;if(!p.key)return toast('Paste the key first',1800);
    p.on=true;saveProviders();b.disabled=true;b.textContent='Checking…';
    try{if(typeof syncProviderModels==='function')await syncProviderModels(p,{quiet:true});toast(p.label+': connected'+((p.models||[]).length?' · '+p.models.length+' model(s)':''),3200);}
    catch(e){toast(p.label+': saved, but the model list did not load — '+String(e.message||e).slice(0,120),5000);}
    try{rebuildProviderModels();renderProviders();}catch(_){}plat42Render();});
}
