/* ═══════════════════ PASS 42 — A TERMINAL ANYWHERE: ONE PASTE, AND SHARED WITH YOUR OWN TERMINAL APPS ═══════════════════
   Claude Code, Codex, Kimi and the rest need a real computer: a full OS and an open network. A browser tab is neither,
   so "inside GlassBox with no desktop" means a small Linux machine somewhere else and a terminal here. Three ways, in
   order of effort:
     1. the deployment's own cloud sandbox (when its owner has switched it on) — one tap, nothing to set up
     2. a free GitHub Codespace from this repo — it comes with the CLIs installed, starts the terminal host itself and
        prints a CONNECT CODE; paste the code here and you are in (GitHub's free allowance covers ordinary use)
     3. any machine you have — `bash cloud/start-terminal.sh` prints the same kind of code
   A connect code is `gbt1.` + base64url of {"u": address, "t": token}: one thing to paste instead of two, and never part
   of a link. Whoever holds it can use that terminal, so it is treated as the secret it is.
   SHARED SESSION: the tmux preset opens (or joins) a session named "glassbox". Attach to the same name from Ghostty, Warp,
   iTerm, Kitty, WezTerm or any terminal on that machine and both sides see and type into the same shell. */
/* PURE. A connect code → where to connect, or why not. */
function ctCode42(code){
  const m=String(code||'').match(/gbt1\.([A-Za-z0-9_-]{20,4000})/);
  if(!m)return{error:'That is not a connect code. It starts with gbt1. and is printed by start-terminal.sh.'};
  let j=null;try{const b=m[1].replace(/-/g,'+').replace(/_/g,'/');j=JSON.parse(decodeURIComponent(escape(atob(b+'==='.slice((b.length+3)%4)))));}catch(_){}
  if(!j||typeof j.u!=='string'||typeof j.t!=='string')return{error:'The connect code is damaged — copy it again.'};
  let u;try{u=new URL(j.u);}catch(_){return{error:'The connect code has no valid address.'};}
  if(!/^https?:$/.test(u.protocol))return{error:'The connect code\'s address must be http(s).'};
  if(j.t.length<16)return{error:'The connect code\'s token is too short to be safe.'};
  return{url:u.origin+u.pathname.replace(/\/$/,''),token:j.t,local:/^(127\.0\.0\.1|localhost|\[::1\])$/.test(u.hostname)};
}
/* PURE. The code for an address and token (what the start script prints). */
function ctMake42(url,token){
  return 'gbt1.'+btoa(unescape(encodeURIComponent(JSON.stringify({u:String(url),t:String(token)})))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
const CT42_TMUX='command -v tmux >/dev/null 2>&1 && tmux new-session -A -s glassbox || echo "tmux is not installed on this machine (apt install tmux / brew install tmux)"';
function ct42Wire(root){
  const go=root.querySelector('#ct42-go'),inp=root.querySelector('#ct42-code');
  if(go&&inp)go.onclick=()=>{const r=ctCode42(inp.value);if(r.error)return toast(r.error,4200);
    const u=root.querySelector('#ct38-url'),t=root.querySelector('#ct38-tok'),own=root.querySelector('#ct38-own');
    if(!u||!t||!own)return;u.value=r.url;t.value=r.token;inp.value='';own.click();};
  const cp=root.querySelector('#ct42-attach');if(cp)cp.onclick=()=>copy40('tmux attach -t glassbox');
}
