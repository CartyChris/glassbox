/* ═══════════════════ PASS 63 — pictures in every mode, MagicPath stays signed in, Juice-1 sees references ═══════════════════ */
const txt63=c=>typeof c==='string'?c:Array.isArray(c)?c.map(x=>x&&x.text||'').filter(Boolean).join('\n'):String(c==null?'':c);
/* Models whose sender passes on words only. Their names may say Gemini, Claude or VL; a picture given to one was dropped without a word. */
const CS63={see:false};   // Claude on your plan takes pictures only where the artifact is allowed to (cs63Limits)
function blind63(id){id=String(id||'');return /^(browser|gguf|unkernel)\//.test(id)||isBridge(id)||(cs55Id(id)&&!CS63.see);}
async function cs63Limits(){try{const s=await window.claude.use('sample'),l=s&&s.limits?await s.limits():null;CS63.see=!!(l&&l.images);}catch(_){}return CS63.see;}
/* PURE. The newest n pictures of a conversation as Blobs, which is how the artifact runtime takes them. */
function cs63Blobs(msgs,n){
  const urls=(msgs||[]).flatMap(m=>Array.isArray(m&&m.content)?m.content:[]).map(x=>x&&x.image_url&&x.image_url.url||'').filter(u=>/^data:image\/[\w.+-]+;base64,/.test(u));
  return urls.slice(-n).map(u=>new Blob([Uint8Array.from(atob(u.slice(u.indexOf(',')+1)),c=>c.charCodeAt(0))],{type:u.slice(5,u.indexOf(';'))}));
}
/* Auto · free has models that see, and picks one when a message carries a picture. */
const free63See=()=>{try{const now=Date.now();return kl45Cands().some(m=>{const h=KL45H[m]||{};return kl45Profile(m).vision&&!(h.cool>now)&&!(h.dead>now);});}catch(_){return false;}};   // one that is resting cannot look right now
const see63=id=>id===SR59_ID?att59Models(canSee59).length>0:id===KL45_ID?free63See():canSee59(id);
/* Makers OpenRouter serves under the same name as a direct provider in GlassBox. With that provider off, its models run on the
   OpenRouter key; they were counted as unable to run, and a free model answered instead of the one that was chosen. */
const OR63=/^(anthropic|openai|deepseek|perplexity|nvidia|meta|fireworks)\/[^/]+$/;
/* The models that answer in this mode, for a mode that hands pictures on; null: the mode works from words only. */
function att63Team(md,text,cfg){
  md=md||{};
  if(md.group)return botsAddressed(text).map(b=>botModelChain(b)[0]).filter(Boolean);
  if(md.agent41||md.playbook||md.harness)return null;
  if(uc55On('assistant')&&!md.moa)return[cfg.model];
  if(md.cascade){const c=ASST.cascade||{};return[c.cheap||'google/gemini-3.7-flash',c.strong||settings.archModel];}
  if(md.scouts)return null;
  if(md.moa)return moaProposers().map(m=>m.model).concat(moaDecider()==='jev'?[]:[MOA.aggregator||settings.archModel]);
  return[cfg.model];
}
const att63Kept=(md,team,cfg)=>!CX59.cloudForLocal&&(team||(md&&md.scouts?(s=>[s.model||settings.archModel,s.writer||s.model||settings.archModel])(Object.assign({model:settings.archModel,writer:settings.archModel},ASST.scouts||{})):[cfg.model])).every(cx59Dev);
/* PURE. A chat message for a team: the words, and the ids of what was attached. */
const att63=m=>m&&m.ids59&&m.ids59.length?{role:m.role,content:m.content,ids59:m.ids59,told59:m.told59}:{role:m.role,content:m.content};
/* At the door, where the model is finally known (a bot's backup model, a mixture's member), the ids become pictures,
   or a line saying this model cannot look. PURE but for ATT59. */
function att63Wire(msgs,model){
  const keep=new Set(msgs.filter(m=>m&&m.ids59&&m.ids59.length).slice(-3));
  return msgs.map(m=>{if(!m||!m.ids59)return m;const o=Object.assign({},m),told=m.told59;delete o.ids59;delete o.told59;
    o.content=att59Content(m,model,keep.has(m));
    if(!Array.isArray(o.content)&&!told)o.content=String(o.content||'')+'\n\n(Something is attached here that you are not shown. Say so if it matters.)';
    return o;});
}
/* ── MagicPath: renewing the sign-in ──
   {token,refresh,client,exp} is kept under its own key, because every open tab saves the whole connector list and an old
   tab would put back a used renewal token. One renewal at a time across tabs; whoever renewed first is believed. */
const mp63Stale=(s,now)=>!!(s&&s.exp&&s.exp-now<60e3);
const mp63Keep=(j,client,old)=>({token:j.access_token,refresh:j.refresh_token||old||'',client,exp:+j.expires_in>0?Date.now()+j.expires_in*1000:0});
let MP63_Q=Promise.resolve();
const mp63Lock=f=>navigator.locks?navigator.locks.request('gb.mp63',f):(MP63_Q=MP63_Q.then(f,f));
/* The saved list is read again and only this connector's token changes: an old tab writing its whole list would drop a
   connector added in another one. → false when MagicPath was removed meanwhile. */
function mp63Put(c,tok){
  const l=store.get('connectors',[]),x=l.find(y=>y.id===c.id)||l.find(y=>y.url===MP59.mcp);
  if(!x){c.token='';store.set('mp63',null);return false;}
  c.token=x.token=tok;store.set('connectors',l);return true;
}
/* used: the token the server just refused. Without it: renew only if the token is about to run out. → true when c.token is new */
async function mp63Fresh(c,used){
  if(!c||c.url!==MP59.mcp)return false;
  const s0=store.get('mp63',null);
  if(!s0||!s0.refresh||(used==null&&!(s0.token===c.token&&mp63Stale(s0,Date.now()))))return false;
  const was=used==null?c.token:used;
  return mp63Lock(async()=>{
    const s=store.get('mp63',null);if(!s||!s.refresh)return false;
    if(s.token&&s.token!==was&&!mp63Stale(s,Date.now()))return mp63Put(c,s.token);
    let r,j={};
    try{r=await fetch(MP59.base+'/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},signal:deadline(DL_API),
      body:new URLSearchParams({grant_type:'refresh_token',refresh_token:s.refresh,client_id:s.client,resource:MP59.mcp})});j=await r.json().catch(()=>({}));
    }catch(e){if(used==null)return false;throw new Error('MagicPath could not renew your sign-in just now ('+(e&&e.message||e)+') — try again');}
    if(r.ok&&j.access_token){store.set('mp63',mp63Keep(j,s.client,s.refresh));return mp63Put(c,j.access_token);}
    if(r.status===400||r.status===401){const n=store.get('mp63',null);if(n&&n.token&&n.token!==s.token)return mp63Put(c,n.token);   /* signed in again in another tab meanwhile */
      store.set('mp63',null);mp63Put(c,'');try{const b=$('#mp59-go');if(b)b.textContent='Sign in to MagicPath';}catch(_){}
      throw new Error('MagicPath has signed you out — sign in again in S1 Harness → Live design');}
    if(used==null)return false;throw new Error('MagicPath could not renew your sign-in just now (HTTP '+r.status+') — try again');
  });
}
/* ── Live design: pictures to go with the words ── */
let LD63_AT=0;const ld63Cur=()=>LD59V[LD63_AT]||LD59V[0];   // the version on screen
let LD63=[];   // [{name,url,thumb}], at most four: Juice-1's limit
/* PURE. A Juice-1 request: at most four pictures, and a finished Juice page to build on. */
function juice63Body(prompt,pics,ref){
  const b={prompt:ref?'Keep everything on the referenced page as it is, except for this change: '+prompt:prompt,model:'juice-1'};
  if(pics&&pics.length)b.images=pics.slice(0,4);
  if(juice63Ref(ref))b.reference_ids=[ref];else b.prompt=prompt;
  return b;
}
const juice63Ref=id=>/^gen_[A-Za-z0-9_-]{24}$/.test(String(id||''));
/* The gateway takes 2 MB a request, so pictures are made smaller until they fit. */
async function ld63Fit(urls,max){
  const n=()=>urls.reduce((t,u)=>t+u.length,0);
  for(const [px,q] of [[1024,0.8],[768,0.7],[512,0.6]]){if(n()<=max)break;urls=await Promise.all(urls.map(async u=>att59Shrink(await att59Load(new Image(),u,'load'),px,q)));}
  return urls;
}
async function ld63Add(files){
  for(const f of [...files]){if(LD63.length>=4){toast('Four pictures at most',2200);break;}
    try{const a=await att59Image(f);LD63.push({name:f.name||'picture',url:a.imgs[0],thumb:a.thumb});}catch(e){toast((f.name||'That file')+' is not a picture this browser can open',3200);}}
  ld59Render(true);
}
const ld63Html=busy=>`<div class="ld63" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">${LD63.map((p,i)=>`<span class="att59-i"><img src="${esc(p.thumb)}" alt=""><span class="n"><b>${esc(p.name)}</b></span>${busy?'':`<button type="button" data-ld63x="${i}" aria-label="Remove ${esc(p.name)}">✕</button>`}</span>`).join('')}${LD63.length<4&&!busy?`<button type="button" class="btn ghost small" id="ld63-add">${ic40('paperclip')} Add a picture</button>`:''}</div>`;
function ld63Wire(host){
  const a=host.querySelector('#ld63-add');if(a)a.onclick=()=>{const f=document.createElement('input');f.type='file';f.accept='image/*';f.multiple=true;f.style.display='none';document.body.appendChild(f);f.onchange=()=>{ld63Add(f.files);f.remove();};f.click();setTimeout(()=>f.remove(),120000);};
  host.querySelectorAll('[data-ld63x]').forEach(b=>b.onclick=()=>{LD63.splice(+b.dataset.ld63x,1);ld59Render(true);});
}
/* ── Gemini Nano: Chrome tells a page only "unavailable", so say what its rules are (developer.chrome.com/docs/ai/get-started) ── */
const BAI63_PAGE='chrome://on-device-internals';
const bai63Why=()=>['<b>Free disk space</b> is the usual reason: Chrome needs 22 GB free on the disk that holds its profile, and deletes the model again when less than 10 GB is free.',
  'The computer needs a GPU with more than 4 GB of memory, or 16 GB of RAM and 4 processor cores.',
  'The download needs a connection that is not metered, and a work or school policy can switch the model off.'];
const bai63Html=()=>`<span class="muted">Chrome says it is unavailable on this computer${BAI47.err?' ('+esc(BAI47.err)+')':''}, and does not tell a page why. What to check:</span>
  <ul style="margin:6px 0;padding-left:18px">${bai63Why().map(x=>'<li>'+x+'</li>').join('')}</ul>
  Then restart Chrome, open <span class="mono">${BAI63_PAGE}</span> in a new tab (a page may not open it for you) and look for errors under Broker State.
  <span class="row" style="gap:6px;margin-top:6px"><button class="btn small" id="bai63-again" type="button">Check again</button><button class="btn ghost small" id="bai63-copy" type="button">Copy that address</button></span>`;
function bai63Wire(){
  const a=$('#bai63-again');if(a)a.onclick=async()=>{a.disabled=true;a.textContent='Checking…';await bai47Check();dev47Render();toast(BAI47.avail==='unavailable'?'Still unavailable':'Chrome’s model is '+BAI47.avail,2600);};
  const c=$('#bai63-copy');if(c)c.onclick=()=>navigator.clipboard.writeText(BAI63_PAGE).then(()=>toast('Copied',1600),()=>toast('Copy failed — select it by hand',2600));
}
