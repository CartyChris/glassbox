/* ═══════════════════ PASS 62 — the WebOS Browser reads the web through Linux ═══════════════════
   A page cannot frame or fetch most sites (X-Frame-Options, CORS). Linux in this tab has its own network, so its curl fetches the
   page and GlassBox draws it. What arrives is somebody else's HTML, so it is shown in an opaque sandboxed frame: the site's
   scripts are removed AND refused by a nonce policy, and only bw62's few lines run there, reporting clicks, forms and holds.
   No service-worker proxy: that would run sites on GlassBox's own origin, where the keys are. */
/* PURE. May the Browser go there? Public sites always; this Linux's localhost only when a person typed it or it links to itself. */
function bw62Allowed(url,from,typed){
  let u;try{u=new URL(url);}catch(_){return false;}
  if(!/^https?:$/.test(u.protocol)||u.username||u.password)return false;
  const h=u.hostname.replace(/\.$/,'');
  if(h.includes('.')&&readerUrlOk('http://'+h+'/'))return true;
  return /^(localhost|127\.\d+\.\d+\.\d+)$/.test(h)&&(!!typed||from===u.host);
}
/* PURE. What was typed: an address, or words to search for. */
function bw62Typed(v){
  v=String(v||'').trim();if(/^https?:\/\//i.test(v))return{url:v};
  if(/^(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(v))return{url:'http://'+v};
  return !/\s/.test(v)&&/^[\w-]+(\.[\w-]+)+(:\d+)?([/?#]|$)/.test(v)?{url:'https://'+v}:{q:v};
}
function bw62Abs(u,base){try{return new URL(u,base).href;}catch(_){return'';}}
/* PURE. A stylesheet with its addresses made absolute, safe to sit inside a <style>. */
function bw62Css(t,base){
  return String(t||'').replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g,(m,q,u)=>/^(data:|#)/i.test(u.trim())?m:'url("'+bw62Abs(u.trim(),base)+'")').replace(/<\/style/gi,'<\\/style');
}
/* PURE. The page as data: nothing in it that could run, its stylesheets listed. DOMParser neither runs nor loads anything. */
function bw62Doc(html,url){
  const doc=new DOMParser().parseFromString(String(html||''),'text/html'),b=doc.querySelector('base[href]'),base=(b&&bw62Abs(b.getAttribute('href'),url))||url;
  const scripts=doc.querySelectorAll('script').length,title=(doc.title||'').trim().slice(0,160);
  doc.querySelectorAll('iframe[src]').forEach(f=>{const u=bw62Abs(f.getAttribute('src'),base);if(!/^https?:/.test(u))return;const a=doc.createElement('a');a.href=u;a.textContent='▸ Embedded: '+new URL(u).host;f.replaceWith(a);});
  doc.querySelectorAll('script,iframe,frame,frameset,object,embed,applet,base,meta[http-equiv],title~title,link:not([rel~="stylesheet" i])').forEach(e=>e.remove());
  doc.querySelectorAll('noscript').forEach(n=>n.replaceWith(...n.childNodes));
  const sheets=[];
  doc.querySelectorAll('link').forEach(l=>{const u=bw62Abs(l.getAttribute('href')||'',base);if(!u||l.hasAttribute('disabled')||sheets.length>=40)return l.remove();
    const s=doc.createElement('style');s.setAttribute('data-bw62',u);if(l.media)s.media=l.media;l.replaceWith(s);if(!sheets.includes(u))sheets.push(u);});
  doc.querySelectorAll('style:not([data-bw62])').forEach(s=>{s.textContent=bw62Css(s.textContent,base);});
  doc.querySelectorAll('*').forEach(e=>{
    for(const a of [...e.attributes]){const n=a.name;if(/^on/i.test(n)||/^(nonce|integrity|srcdoc|ping|crossorigin)$/i.test(n)||(/^(href|src|action|formaction|xlink:href)$/i.test(n)&&/^\s*(javascript|vbscript):/i.test(a.value.replace(/[\x00-\x20]/g,''))))e.removeAttribute(n);}
    if(/^(IMG|SOURCE)$/.test(e.tagName)){const s=e.getAttribute('data-src')||e.getAttribute('data-original'),ss=e.getAttribute('data-srcset'),c=e.getAttribute('src');if(s&&(!c||/^data:/.test(c)))e.setAttribute('src',s);if(ss&&!e.getAttribute('srcset'))e.setAttribute('srcset',ss);}
  });
  return{doc,base,title,sheets,scripts,text:((doc.body||{}).textContent||'').replace(/\s+/g,' ').trim()};
}
/* runs inside the frame, as text. It can only talk to the window that drew it. */
const BW62_IN=`(()=>{const P=m=>parent.postMessage(Object.assign({bw62:1},m),'*'),Q=s=>{try{return document.getElementById(decodeURIComponent(s))}catch(_){}};
if(H){const t=Q(H);if(t)addEventListener('load',()=>t.scrollIntoView())}
const L=e=>e.target.closest&&e.target.closest('a[href],area[href]');let held=0;
addEventListener('click',e=>{if(Date.now()<held){held=0;e.preventDefault();return}P({t:'tap'});const a=L(e);if(!a)return;e.preventDefault();const h=a.getAttribute('href');if(h[0]==='#'){const t=Q(h.slice(1));t?t.scrollIntoView():scrollTo(0,0);return}P({t:'go',u:String(a.href)})},true);
addEventListener('submit',e=>{e.preventDefault();const f=e.target,b=e.submitter,d=new URLSearchParams();new FormData(f).forEach((v,k)=>{if(typeof v==='string')d.append(k,v)});if(b&&b.name)d.append(b.name,b.value);
P({t:'form',u:new URL((b&&b.getAttribute('formaction'))||f.getAttribute('action')||U,document.baseURI).href,m:((b&&b.getAttribute('formmethod'))||f.getAttribute('method')||'get').toLowerCase(),d:d.toString()})},true);
const M=(e,x,y)=>{const a=L(e),i=e.target.closest&&e.target.closest('img');P({t:'menu',x,y,u:a?String(a.href):'',i:i?i.currentSrc||i.src:'',s:String(getSelection()).slice(0,4000)})};
addEventListener('contextmenu',e=>{e.preventDefault();M(e,e.clientX,e.clientY)});
let T=0;addEventListener('touchstart',e=>{clearTimeout(T);const t=e.touches[0];if(e.touches.length===1)T=setTimeout(()=>{held=Date.now()+1500;M(e,t.clientX,t.clientY)},600)},{passive:true});
['touchmove','touchend','touchcancel'].forEach(n=>addEventListener(n,()=>clearTimeout(T),{passive:true}))})()`;
/* PURE. The document the frame gets. css: {url: text} */
function bw62Page(d,url,nonce,css){
  const {doc,base}=d,local=!bw62Allowed(url,'',false),J=s=>JSON.stringify(s).replace(/</g,'\\u003c');
  doc.querySelectorAll('style[data-bw62]').forEach(s=>{const u=s.getAttribute('data-bw62');s.removeAttribute('data-bw62');s.textContent=bw62Css((css||{})[u]||'',u);});
  const img=local?'data:':'http: https: data: blob:';   /* a page of this Linux's localhost must not reach for the computer's own */
  const head=`<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${img}; media-src ${img}; style-src 'unsafe-inline'; font-src data:; script-src 'nonce-${nonce}'; form-action 'none'"><base href="${esc(base)}">`+
    '<style>a,img{-webkit-touch-callout:none}html{background:#fff}</style>';
  doc.head.querySelectorAll('meta[charset]').forEach(m=>m.remove());if(!doc.querySelector('meta[name=viewport]'))doc.head.insertAdjacentHTML('beforeend','<meta name="viewport" content="width=device-width,initial-scale=1">');
  const h=new URL(url).hash.slice(1);
  return '<!doctype html>'+doc.documentElement.outerHTML.replace(/<head([^>]*)>/i,(m)=>m+head).replace(/<\/body>\s*<\/html>\s*$/i,()=>`<script nonce="${nonce}">const U=${J(url)},H=${J(h)};${BW62_IN}</`+'script></body></html>');
}
/* PURE. Bytes → text: the header's charset, else the page's own, else UTF-8. */
function bw62Text(bytes,type){
  const a=new TextDecoder('latin1').decode(bytes.subarray(0,3000)),c=(/charset=["']?([\w-]+)/i.exec(type||'')||/<meta[^>]+charset=["']?([\w-]+)/i.exec(a)||[])[1]||'utf-8';
  try{return new TextDecoder(c).decode(bytes);}catch(_){return new TextDecoder().decode(bytes);}
}
const BW62={S:new WeakMap(),css:new Map()},BW62_JAR='/home/user/.glassbox-web/jar';
function bw62State(el){let s=BW62.S.get(el);if(!s)BW62.S.set(el,s={h:[],i:-1,n:0,mode:uk46Support().ok&&UK46.net!=='off'?'linux':'reader'});return s;}
async function bw62Exec(args,ms){
  const r=await Promise.race([UK.vm.exec('sh',['-lc','umask 077; mkdir -p ~/.glassbox-web /mnt/glassbox/web; exec curl "$@"','sh','-gsS','--compressed','--proto','=http,https','--max-filesize','25000000','-A',navigator.userAgent,...args],{user:'user',cwd:'/home/user'}),
    new Promise((_,no)=>setTimeout(()=>no(new Error('no answer in '+ms/1000+' s')),ms))]);
  return{code:r.exitCode,out:String(r.stdout||''),err:String(r.stderr||'').trim().split('\n').pop()};
}
function bw62Take(id){const p='/web/'+id;try{return new Uint8Array(UK.mem.readFile(p));}catch(_){return new Uint8Array(0);}finally{try{UK.mem.rm(p);}catch(_){}}}
/* one page through Linux. Redirects are followed here, one at a time, so each target passes bw62Allowed. */
async function bw62Linux(url,o){
  let from=o.from||'',typed=o.typed,post=o.post;
  for(let hop=0;hop<10;hop++){
    if(!bw62Allowed(url,from,typed))throw new Error('that address is not a public site');
    const id=uid(),r=await bw62Exec(['-m','40','-b',BW62_JAR,'-c',BW62_JAR,'-H','Accept: text/html,application/xhtml+xml,*/*;q=0.8','-H','Accept-Language: '+(navigator.language||'en'),...(post!=null?['--data-raw',post]:[]),'-o','/mnt/glassbox/web/'+id,'-w','%{http_code}\n%{redirect_url}\n%{content_type}',url],60000);
    const bytes=bw62Take(id),[st,to,type]=r.out.split('\n').slice(-3);
    if(r.code)throw new Error(r.err||'curl stopped with '+r.code);
    if(!to)return{url,status:+st,type:type||'',bytes};
    if(st!=='307'&&st!=='308')post=null;
    from=new URL(url).host;typed=false;url=to+(to.includes('#')?'':new URL(url).hash);
  }
  throw new Error('the site keeps redirecting');
}
async function bw62Sheets(urls,linux,from,again){
  const out={},need=urls.filter(u=>{if(BW62.css.has(u)){out[u]=BW62.css.get(u);return false;}return bw62Allowed(u,from,false);});
  if(linux&&need.length){const ids=need.map(()=>uid()),a=['-Z','-m','15'];need.forEach((u,i)=>a.push('-o','/mnt/glassbox/web/'+ids[i],u));
    try{await bw62Exec(a,20000);}catch(_){}need.forEach((u,i)=>{const t=new TextDecoder().decode(bw62Take(ids[i]));if(t&&!/^\s*<(!doctype|html)/i.test(t))out[u]=t;});}
  else await Promise.all(need.map(async u=>{try{const r=await fetch(u,{signal:AbortSignal.timeout(8000),credentials:'omit',referrerPolicy:'no-referrer'});if(r.ok)out[u]=await r.text();}catch(_){}}));
  if(linux&&need.length&&!again&&!need.some(u=>out[u]))Object.assign(out,await bw62Sheets(need,linux,from,true));   /* seen on iOS: the first request after Linux starts can fail */
  need.forEach(u=>{if(out[u])BW62.css.set(u,out[u]);});while(BW62.css.size>60)BW62.css.delete(BW62.css.keys().next().value);
  return out;
}
/* PURE. web48Search's numbered list as a page. */
function bw62Results(q,txt){
  const R=[];String(txt).replace(/^\d+\. (.+)\n {3}(https?:\S+)(?:\n {3}(.+))?/gm,(m,t,u,s)=>{R.push([t,u,s||'']);return m;});
  return `<title>${esc(q)}</title><style>body{font:16px/1.5 system-ui;margin:0 auto;max-width:720px;padding:18px;color:#1b1d24}a{color:#1a4fd0;font-size:18px;text-decoration:none}small{color:#2c6b3f;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}div{margin:0 0 20px}</style>`+
    `<h2>${esc(q)}</h2>`+(R.length?R.map(r=>`<div><a href="${esc(r[1])}">${esc(r[0])}</a><small>${esc(r[1])}</small>${esc(r[2])}</div>`).join(''):'<p>No results. Try other words.</p>');
}
function bw62Say(el,t,acts){const s=el.querySelector('[data-bw62s]');if(s)s.innerHTML=esc(t)+(acts||[]).map(a=>` <button class="wos-chip" data-bw62="${a[0]}">${esc(a[1])}</button>`).join('');}
function bw62Nonce(){return[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');}
function bw62Show(el,d,url,css){
  const f=el.querySelector('iframe');f.setAttribute('sandbox','allow-scripts allow-forms');f.removeAttribute('src');f.srcdoc=bw62Page(d,url,bw62Nonce(),css);
}
/* o: {typed, from, post, at} — at: a step in the history instead of a new one */
async function bw62Go(el,url,o){
  o=o||{};const s=bw62State(el),n=++s.n,inp=el.querySelector('[data-wurl]'),live=()=>s.n===n&&el.isConnected,q=/^search:/.test(url)?url.slice(7):'';
  if(!q)url=bw62Abs(url)||url;
  inp.value=q||url;el.setAttribute('aria-busy','true');s.want=[url,o];
  try{
    let r,via,from='';
    if(q){bw62Say(el,'Searching…');r={url:'https://duckduckgo.com/?q='+encodeURIComponent(q),status:200,type:'text/html',html:bw62Results(q,await web48Search({query:q,n:15}).catch(e=>{throw new Error('search: '+e.message);}))};via='Results through Jina Reader, which sees your search.';}
    else if(s.mode==='frame'){
      if(!bw62Allowed(url,'',o.typed))throw new Error('that address is not a public site');
      const f=el.querySelector('iframe');f.setAttribute('sandbox','allow-scripts allow-forms allow-popups allow-downloads allow-pointer-lock');f.removeAttribute('srcdoc');f.src=url;r={url};
      via='The site itself, with its scripts. If it stays blank, it refuses to be framed.';
    }else if(s.mode==='linux'){
      if(!UK.vm){bw62Say(el,'Starting Linux…');if(!UK.busy)await uk46Boot();else while(UK.busy)await new Promise(z=>setTimeout(z,250));if(!UK.vm)throw new Error('Linux could not start'+(UK.err?': '+UK.err:''));}
      if(!live())return;bw62Say(el,'Loading '+new URL(url).host+' through Linux…');r=await bw62Linux(url,o);via='Through Linux in this tab.';
    }else{
      if(!bw62Allowed(url,'',false))throw new Error('only public sites can be read this way');if(o.post!=null)throw new Error('forms like this one need Linux');
      bw62Say(el,'Loading '+new URL(url).host+' through Jina Reader…');
      const x=await fetch('https://r.jina.ai/'+url,{headers:{'X-Return-Format':'html'},signal:AbortSignal.timeout(45000)});if(!x.ok)throw new Error('the reader answered '+x.status+(x.status===429?' (free limit, wait a minute)':''));
      r={url,status:200,type:'text/html',html:await x.text()};via='Through Jina Reader (r.jina.ai sees the address).';
    }
    if(!live())return;
    if(s.mode!=='frame'||q){
      const ty=r.type.toLowerCase(),name=decodeURIComponent((new URL(r.url).pathname.split('/').pop()||'file').replace(/%(?![\da-f]{2})/gi,'%25'));
      if(r.bytes&&!r.bytes.length)r.html='<p>The site sent an empty page.</p>';
      else if(r.bytes&&/^image\//.test(ty)){let b='';for(let i=0;i<r.bytes.length;i+=32768)b+=String.fromCharCode(...r.bytes.subarray(i,i+32768));r.html=`<title>${esc(name)}</title><img style="max-width:100%" src="data:${esc(ty.split(';')[0])};base64,${btoa(b)}">`;}
      else if(r.bytes&&(!ty||/html|xml/.test(ty)))r.html=bw62Text(r.bytes,r.type);
      else if(r.bytes&&/^text\/|json|javascript/.test(ty))r.html=`<title>${esc(name)}</title><pre style="white-space:pre-wrap;padding:12px">${esc(bw62Text(r.bytes,r.type).slice(0,2e6))}</pre>`;
      else if(r.bytes){s.file={name,bytes:r.bytes,type:ty};bw62Say(el,`${name} is a file (${ty.split(';')[0]}, ${(r.bytes.length/1048576).toFixed(1)} MB).`,[['save','Save it']]);inp.value=r.url;return;}
      const d=bw62Doc(r.html,r.url),lin=s.mode==='linux'&&!q,css=d.sheets.length?await bw62Sheets(d.sheets,lin,new URL(r.url).host):{};
      if(!live())return;
      s.text=d.text;s.title=d.title||new URL(r.url).host;const thin=!q&&d.scripts>0&&(d.text.length<110||(d.text.length<500&&/enable javascript/i.test(d.text))),walled=r.status===403||r.status===429||r.status===503;
      bw62Show(el,d,r.url,css);
      if(walled)bw62Say(el,`${new URL(r.url).host} answered ${r.status}: it does not serve this kind of visit.`,[['ext','Open in a real tab']]);
      else if(thin)bw62Say(el,'This page builds itself with scripts, and a site’s scripts do not run here.',[...(s.mode==='linux'?[['reader','Try Jina Reader']]:[]),['ext','Open in a real tab'],['desk','Full browser on the Linux desktop']]);
      else bw62Say(el,s.title+' · '+via+(q?'':' Its scripts do not run here.'));
    }else{s.text='';s.title=new URL(url).host;bw62Say(el,via,[['ext','Open in a real tab']]);}
    if(!q)inp.value=r.url;
    const step={u:q?url:r.url,typed:!!o.typed&&r.url===url};if(o.at!=null){s.i=o.at;s.h[s.i]=step;}else{s.h=s.h.slice(0,s.i+1).concat([step]);s.i=s.h.length-1;}
  }catch(e){if(live())bw62Say(el,'Could not open it: '+String(e&&e.message||e),[...(s.mode!=='reader'&&!q&&o.post==null?[['reader','Try Jina Reader']]:[]),['ext','Open in a real tab']]);}
  finally{if(live()){el.removeAttribute('aria-busy');el.querySelector('[data-bw62=back]').disabled=s.i<1;el.querySelector('[data-bw62=fwd]').disabled=s.i>=s.h.length-1;}}
}
function bw62Step(el,i){const s=bw62State(el),h=s.h[i];if(h)bw62Go(el,h.u,{at:i,typed:h.typed});}
function bw62Open(el,v){const t=bw62Typed(v);if(t.url)bw62Go(el,t.url,{typed:true});else if(t.q)bw62Go(el,'search:'+t.q);}
function bw62Act(el,a,btn){
  const s=bw62State(el),cur=(s.h[s.i]||{}).u||'',want=(s.want||[])[0]||cur,ext=u=>{if(/^search:/.test(u))u='https://duckduckgo.com/?q='+encodeURIComponent(u.slice(7));if(/^https?:/.test(u))window.open(u,'_blank','noopener');};
  const mode=m=>{s.mode=m;if(want)bw62Go(el,want,Object.assign({},(s.want||[])[1]));};
  if(a==='back')return bw62Step(el,s.i-1);if(a==='fwd')return bw62Step(el,s.i+1);
  if(a==='go')return bw62Open(el,el.querySelector('[data-wurl]').value);
  if(a==='re')return cur?bw62Step(el,s.i):bw62Open(el,el.querySelector('[data-wurl]').value);
  if(a==='ext')return ext(want||bw62Typed(el.querySelector('[data-wurl]').value).url||'');
  if(a==='reader')return mode('reader');if(a==='desk')return void wosOpen('linuxdesk');
  if(a==='save'&&s.file){const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([s.file.bytes],{type:'application/octet-stream'}));l.download=s.file.name;l.click();setTimeout(()=>URL.revokeObjectURL(l.href),60000);return;}
  if(a==='menu'){const k=(m,l,d)=>({l:(s.mode===m?'✓ ':'')+l,d,run:()=>mode(m)});
    menu59(btn,[...(uk46Support().ok?[k('linux','Through Linux','private to this tab; sites’ scripts stay off')]:[]),k('reader','Through Jina Reader','draws script-built pages; r.jina.ai sees the address'),k('frame','The site itself, framed','only sites that allow it'),
      {l:'Open in a real tab',run:()=>bw62Act(el,'ext')},...(s.text?[{l:'Ask the Assistant about this page',run:()=>connRun('assistant',connMake('text','From '+cur+'\n\n'+s.text.slice(0,20000),s.title,'webos'))}]:[]),
      {l:'Full browser on the Linux desktop',run:()=>wosOpen('linuxdesk')},...(UK.vm?[{l:'Forget sites’ cookies',run:async()=>{await uk48Sh('rm -f '+BW62_JAR);bw62Say(el,'Cookies cleared.');}}]:[])]);}
}
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;const el=t.closest('.wos-brow');if(!el)return;const m=t.closest('[data-bw62u]'),b=t.closest('[data-bw62]');if(m)bw62Go(el,m.dataset.bw62u,{typed:true});else if(b)bw62Act(el,b.dataset.bw62,b);});
window.addEventListener('message',e=>{
  const m=e.data;if(!m||m.bw62!==1||typeof m.t!=='string')return;
  const el=$$('#wos-root .wos-brow').find(x=>{const f=x.querySelector('iframe');return f&&f.contentWindow===e.source;});if(!el)return;
  const s=bw62State(el),cur=(s.h[s.i]||{}).u||'',from=/^https?:/.test(cur)?new URL(cur).host:'',str=v=>typeof v==='string'?v:'';document.querySelectorAll('.menu59').forEach(x=>x.remove());
  const go=(u,o)=>bw62Allowed(u,from,false)?bw62Go(el,u,Object.assign({from},o)):bw62Say(el,'That link does not lead to a public site.');
  if(m.t==='go')return go(str(m.u));
  if(m.t==='form'){const u=str(m.u),d=str(m.d);if(m.m==='post')return go(u,{post:d});const x=bw62Abs(u,cur);if(!x)return;const y=new URL(x);y.search=d;return go(y.href);}
  if(m.t==='menu'){const u=str(m.u),i=str(m.i),sel=str(m.s).trim(),r=el.querySelector('iframe').getBoundingClientRect(),x=r.left+(+m.x||0),y=r.top+(+m.y||0),pub=v=>bw62Allowed(v,from,false),copy=v=>navigator.clipboard.writeText(v).then(()=>toast('Copied',1200),()=>toast('Could not copy',1800));
    menu59({getBoundingClientRect:()=>({left:x,right:x,top:y,bottom:y}),focus(){}},[...(pub(u)?[{l:'Open link',run:()=>go(u)},{l:'Open link in a real tab',run:()=>window.open(u,'_blank','noopener')},{l:'Copy link',run:()=>copy(u)}]:[]),...(sel?[{l:'Copy',run:()=>copy(sel)},{l:'Search for it',run:()=>bw62Go(el,'search:'+sel.slice(0,200))}]:[]),
      ...(pub(i)?[{l:'Open image',run:()=>go(i)}]:[]),...(s.i>0?[{l:'Back',run:()=>bw62Step(el,s.i-1)}]:[]),{l:'Reload',run:()=>bw62Act(el,'re')},{l:'Open page in a real tab',run:()=>bw62Act(el,'ext')}]);}
});
