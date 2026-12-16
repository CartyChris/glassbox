/* ═══════════════════ PASS 62 — Claude Code, Codex and a Linux terminal as WebOS windows ═══════════════════
   Linux runs underneath the desktop (the same Linux the Unkernel tab uses), and each of these windows is a real terminal in
   it. The install lines are the ones that work on the Alpine image the live site serves: that image has no `npm` package in
   its repository, so `apk add npm` (pass 46) always failed there. Claude Code and OpenCode have installers in the image;
   Codex ships a static musl build; the rest go through the image's own npm. Signing in stays in the terminal, with the CLI's
   own login: GlassBox never sees the account. */
/* PURE. The shell line that leaves `bin` installed, on either image. */
function cli62Line(k,distro){
  const c=UK46_CLIS[k];if(!c)return'';
  if(k==='claude'||k==='opencode')return c.bin+' --version';
  if(k==='codex')return 'mkdir -p ~/.local/bin && curl -fL --progress-bar -o /tmp/codex.tgz https://github.com/openai/codex/releases/latest/download/codex-aarch64-unknown-linux-musl.tar.gz'+
    ' && tar -xzf /tmp/codex.tgz -C /tmp && mv /tmp/codex-aarch64-unknown-linux-musl ~/.local/bin/codex && rm -f /tmp/codex.tgz && codex --version';
  return (distro==='debian'?'sudo apt-get update -qq && sudo apt-get install -y -qq nodejs npm git >/dev/null':'sudo apk add -q git; npm -v >/dev/null')+' && npm i -g --prefix ~/.local '+c.pkg+' && '+c.bin+' --version';
}
/* PURE. How the window starts the CLI: on GlassBox's models (no account) where the CLI speaks an API GlassBox answers, or plain. */
function cli62Run(k,mode){
  const c=UK46_CLIS[k];if(!c)return'';
  if(mode==='gb'&&k==='claude')return 'ANTHROPIC_BASE_URL=http://glassbox ANTHROPIC_AUTH_TOKEN=glassbox claude';
  return mode==='login'&&UK47_LOGIN[k]?UK47_LOGIN[k].cmd:c.bin;
}
const CLI62={T:new Map()};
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
    cli62Say(w,c?'Opening '+c.label+'…':'');
    /* one terminal does both: install if it is missing, then run, then leave a shell */
    const line=c?`command -v ${c.bin} >/dev/null 2>&1 && ! readlink -f "$(command -v ${c.bin})" | grep -q /usr/lib/kw || { echo "Installing ${c.label}…"; ${cli62Line(k,UK46.distro)} || { echo "Install failed. The reason is above."; exec sh -l; }; }; ${cli62Run(k,mode)}; exec sh -l`:'';
    const t=c?await uk46NewTerm('sh',['-lc',line],host):await uk46NewTerm(undefined,[],host);
    if(!t)throw new Error('the terminal could not be drawn');
    CLI62.T.set(w,t);cli62Sweep();   /* closed while it was opening */
    cli62Say(w,mode==='login'&&UK47_LOGIN[k]?UK47_LOGIN[k].say:mode==='gb'?'Answering with GlassBox’s models.':c?(UK46.persist===false?'“Keep changes” is off, so this install is lost when Linux stops.':'Kept on this Linux’s disk.'):'');
    setTimeout(()=>uk46Detect(),45000);
  }catch(e){cli62Say(w,String(e&&e.message||e));}
  finally{w._busy=0;w.querySelectorAll('[data-cli62]').forEach(b=>b.disabled=false);}
}
/* a closed window ends its terminal */
function cli62Sweep(){for(const [w,t] of CLI62.T)if(!w.isConnected){CLI62.T.delete(w);try{t.pty.close();}catch(_){}try{t.x.dispose();}catch(_){}}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cli62]');if(b)cli62Go(b.closest('.cli62'),b.dataset.cli62);});
