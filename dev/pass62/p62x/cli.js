/* ═══════════════════ PASS 62 — Claude Code, Codex and a Linux terminal as WebOS windows ═══════════════════
   Linux runs underneath the desktop (the same Linux the Unkernel tab uses), and each of these windows is a real terminal in
   it. The install lines are the ones that work on the Alpine image the live site serves: that image has no `npm` package in
   its repository, so `apk add npm` (pass 46) always failed there. Claude Code and OpenCode have installers in the image;
   Codex ships a static musl build; the rest go through the image's own npm. Signing in stays in the terminal, with the CLI's
   own login: GlassBox never sees the account. */
/* PURE. The shell line that leaves `bin` installed, on either image. */
function cli62Line(k,distro){
  const c=UK46_CLIS[k];if(!c)return'';
  if(k==='claude'||k==='opencode')return (k==='opencode'&&distro!=='debian'?'sudo apk add -q libstdc++ libgcc && ':'')+c.bin+' --version';
  if(k==='codex')return 'mkdir -p ~/.local/bin && echo "Downloading about 125 MB…" && curl -fL --progress-bar https://github.com/openai/codex/releases/latest/download/codex-aarch64-unknown-linux-musl.tar.gz'+
    '  | tar -xz -C ~/.local/bin && mv ~/.local/bin/codex-aarch64-unknown-linux-musl ~/.local/bin/codex && codex --version';
  return (distro==='debian'?'npm -v >/dev/null':'sudo apk add -q git; npm -v >/dev/null')+' && npm i -g --prefix ~/.local '+c.pkg+' && '+c.bin+' --version';
}
/* PURE. How the window starts the CLI: on GlassBox's models (no account) where the CLI speaks an API GlassBox answers, or plain. */
function cli62Run(k,mode){
  const c=UK46_CLIS[k];if(!c)return'';
  if(mode==='gb'&&k==='claude')return 'ANTHROPIC_BASE_URL=http://glassbox ANTHROPIC_AUTH_TOKEN=glassbox claude';
  return mode==='login'&&UK47_LOGIN[k]?UK47_LOGIN[k].cmd:c.bin;
}
const CLI62={T:new Map(),pull:{}};
/* PURE. The maker's own Linux build on npm: where its version record is, given the latest version, and what to link onto PATH. */
function cli62Pkg(k,distro,v){
  const m=distro==='debian'?'':'-musl',R='https://registry.npmjs.org/';
  return k==='claude'?{meta:R+'@anthropic-ai/claude-code-linux-arm64'+m+'/latest',bin:'claude'}
    :k==='codex'?{meta:R+'@openai/codex/'+(v?v+'-linux-arm64':'latest'),bin:'vendor/aarch64-unknown-linux-musl/bin/codex',two:!v}
    :k==='opencode'?{meta:R+'@opencode/cli-linux-arm64'+m+'/latest',bin:'bin/opencode'}:null;
}
/* These builds are 130–160 MB, and Linux's free network relay gives a hosted page about 0.3 MB/s. npm lets a page download directly,
   so the page does: checked against npm's SHA-512, handed over through the shared folder, unpacked on Linux's disk. */
function cli62Pull(k,say){return CLI62.pull[k]||(CLI62.pull[k]=cli62Fetch(k,say).finally(()=>{delete CLI62.pull[k];}));}
async function cli62Fetch(k,say){
  const c=UK46_CLIS[k];let p=cli62Pkg(k,UK46.distro);if(!p||UK46.net==='off')return false;
  if((await uk48Sh('p=$(command -v '+c.bin+') && ! readlink -f "$p" | grep -q /usr/lib/kw',20000)).code===0)return true;
  const meta=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(20000),credentials:'omit'});if(!r.ok)throw new Error('npm answered '+r.status);return r.json();};
  let j=await meta(p.meta);if(p.two){p=cli62Pkg(k,UK46.distro,j.version);j=await meta(p.meta);}
  const d=j.dist||{},want=/^sha512-([A-Za-z0-9+/=]+)$/.exec(d.integrity||'');if(!want||!/^https:\/\/registry\.npmjs\.org\//.test(d.tarball||''))throw new Error('npm gave no checksum');
  const r=await fetch(d.tarball,{credentials:'omit',signal:deadline(900000)});if(!r.ok)throw new Error('npm answered '+r.status);
  const total=+r.headers.get('content-length')||0;let buf=new Uint8Array(total||64<<20),n=0,shown=-1;
  for(const rd=r.body.getReader();;){const x=await rd.read();if(x.done)break;
    if(n+x.value.length>buf.length){const b=new Uint8Array(Math.max(buf.length*2,n+x.value.length));b.set(buf.subarray(0,n));buf=b;}
    buf.set(x.value,n);n+=x.value.length;const mb=n>>20;if(mb>=shown+4){shown=mb;say('Downloading '+c.label+' '+(j.version||'').split('-')[0]+'… '+mb+(total?' of '+(total>>20):'')+' MB');}}
  buf=buf.subarray(0,n);say('Checking the download…');
  const h=new Uint8Array(await crypto.subtle.digest('SHA-512',buf));let s='';h.forEach(b=>{s+=String.fromCharCode(b);});
  if(btoa(s)!==want[1])throw new Error('the download does not match npm’s checksum');
  const f='/install-'+k+'.tgz',dir='~/.local/share/glassbox-cli/'+k;say('Unpacking '+c.label+'…');
  try{await UK.mem.writeFile(f,buf);
    const o=await uk48Sh('set -e; rm -rf '+dir+'; mkdir -p '+dir+' ~/.local/bin; tar -xzf /mnt/glassbox'+f+' -C '+dir+' --strip-components=1; rm -rf '+dir+'/vendor/*/codex-resources/voice; ln -sf '+dir+'/'+p.bin+' ~/.local/bin/'+c.bin+
      (k==='opencode'&&UK46.distro!=='debian'?'; sudo apk add -q libstdc++ libgcc':''),180000);
    if(o.code)throw new Error(o.out.trim().split('\n').pop()||'it could not be unpacked');
  }finally{try{await UK.mem.rm(f);}catch(_){}}
  return true;
}
function cli62View(k){
  const c=UK46_CLIS[k],s=uk46Support();
  const b=(v,l,p)=>`<button class="wos-btn${p?' primary':''}" data-cli62="${v}">${l}</button>`;
  return `<div class="cli62" data-cli62w="${esc(k)}"><div class="cli62-bar">${
    !s.ok?'<button class="wos-btn primary" data-wicon="linuxdesk">Open the Linux desktop</button>'
    :c?b('start','Install & start',1)+(k==='claude'?b('gb','Use GlassBox models'):'')+(UK47_LOGIN[k]?b('login','Sign in'):''):b('start','New terminal',1)+'<button class="wos-btn" data-wjump="unkernel">Linux settings</button>'}<span class="cli62-st" role="status">${
    esc(!s.ok?s.why:c?c.label+' runs in Linux, inside this tab. The first install downloads it.':'The Linux inside this tab. Claude Code, Codex and the App Store’s Linux apps run in the same one.')}</span></div>
    <div class="cli62-term"></div></div>`;
}
function cli62Say(w,t){const e=w.querySelector('.cli62-st');if(e)e.textContent=t;}
async function cli62Go(w,mode){
  const k=w.dataset.cli62w,c=UK46_CLIS[k],host=w.querySelector('.cli62-term');
  if(w._busy)return;w._busy=1;w.querySelectorAll('[data-cli62]').forEach(b=>b.disabled=true);
  try{
    if(!UK.vm){cli62Say(w,'Starting Linux…');if(!UK.busy)await uk46Boot();else while(UK.busy)await new Promise(r=>setTimeout(r,250));}   /* another window may be starting it */
    if(!w.isConnected)return;
    if(!UK.vm)throw new Error('Linux could not start'+(UK.err?': '+UK.err:''));
    const old=CLI62.T.get(w);if(old){try{old.pty.close();}catch(_){}try{old.x.dispose();}catch(_){}old.box.remove();}
    if(c){cli62Say(w,'Looking for '+c.label+'…');try{await cli62Pull(k,t=>cli62Say(w,t));}catch(e){console.warn('cli62',e);}   /* if it fails, the terminal installs it the slow way and shows why */
      if(!w.isConnected)return;}
    cli62Say(w,c?'Opening '+c.label+'…':'');
    /* one terminal does both: install if it is missing, then run, then leave a shell */
    const line=c?`command -v ${c.bin} >/dev/null 2>&1 && ! readlink -f "$(command -v ${c.bin})" | grep -q /usr/lib/kw || { echo "Installing ${c.label}…"; ${cli62Line(k,UK46.distro)} || { echo "Install failed. The reason is above."; exec sh -l; }; }; ${cli62Run(k,mode)}; exec sh -l`:'';
    const t=c?await uk46NewTerm('sh',['-lc',line],host):await uk46NewTerm(undefined,[],host);
    if(!t)throw new Error('the terminal could not be drawn');
    CLI62.T.set(w,t);cli62Sweep();   /* closed while it was opening */
    const lost=UK.diskShared?'Another GlassBox tab has the saved disk, so nothing done here is kept when Linux stops.':UK46.persist===false?'“Keep changes” is off, so nothing done here is kept when Linux stops.':'';
    cli62Say(w,[mode==='login'&&UK47_LOGIN[k]?UK47_LOGIN[k].say:mode==='gb'?'Answering with GlassBox’s models.':c&&!lost?'Kept on this Linux’s disk.':'',lost].filter(Boolean).join(' '));
    setTimeout(()=>uk46Detect(),45000);
  }catch(e){cli62Say(w,String(e&&e.message||e));}
  finally{w._busy=0;w.querySelectorAll('[data-cli62]').forEach(b=>b.disabled=false);}
}
/* a closed window ends its terminal */
function cli62Sweep(){for(const [w,t] of CLI62.T)if(!w.isConnected){CLI62.T.delete(w);try{t.pty.close();}catch(_){}try{t.x.dispose();}catch(_){}}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cli62]');if(b)cli62Go(b.closest('.cli62'),b.dataset.cli62);});
