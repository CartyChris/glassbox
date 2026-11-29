# Pass 47, part 2 (exec'd by apply47.py): on-device models, the bridge in Linux, subscription sign-in.
module('device47.js')
module('linux47.js')

# ── models on this device, in every list ───────────────────────────────────────────────────────────────────────────────
rep("let OLLAMA_MODELS=[],BRIDGE_MODELS=[],UK46_MODELS=[];","let OLLAMA_MODELS=[],BRIDGE_MODELS=[],UK46_MODELS=[],DEV47_MODELS=[];")
rep("CATALOG=[KL45_ROW].concat(UK46_MODELS,BRIDGE_MODELS,","CATALOG=[KL45_ROW].concat(UK46_MODELS,DEV47_MODELS,BRIDGE_MODELS,")
rep("""  if(m&&/^unkernel\\//.test(m))return uk46CliChat(a,onUpdate,signal);
""","""  if(m&&/^unkernel\\//.test(m))return uk46CliChat(a,onUpdate,signal);
  /* pass 47: a model on this device answers on this device or says why it cannot — it is never handed to a cloud model,
     because the person chose it so that nothing they type leaves the device */
  if(m&&(m==='browser/gemini-nano'||/^gguf\\//.test(m)))return m==='browser/gemini-nano'?bai47Chat(a,onUpdate,signal):gg47Chat(a,onUpdate,signal);
""")
rep("""  if(/^unkernel\\//.test(model))return !!(typeof UK46!==""","""  if(model==='browser/gemini-nano'||/^gguf\\//.test(model))return dev47CanRun(model);
  if(/^unkernel\\//.test(model))return !!(typeof UK46!==""")
rep("  if(row._unkernel)return{kind:'local',label:'IN LINUX',free:true,runnable:true};",
    "  if(row._unkernel)return{kind:'local',label:'IN LINUX',free:true,runnable:true};\n  if(row._device)return{kind:'local',label:'ON DEVICE',free:true,runnable:modelRunnable(id)};")
# the keyless router: a model already on this device is the last resort, never a download
rep("      const call=/^horde\\//.test(m)?hordeChat45:streamChat45;",
    "      const call=/^horde\\//.test(m)?hordeChat45:m==='browser/gemini-nano'?bai47Chat:/^gguf\\//.test(m)?gg47Chat:streamChat45;")
rep("  return out.concat(kl45Local());\n}","  return out.concat(kl45Local(),dev47Ready());\n}")
rep("function kl45Has(){return kl45Avail(PROVIDERS,bridgeUp36(),kl45Local().length);}",
    "function kl45Has(){return kl45Avail(PROVIDERS,bridgeUp36(),kl45Local().length+dev47Ready().length);}")
rep("""  let s=t.kind==='code'?p.code*0.75+p.q*0.25:t.kind==='reason'?p.reason*0.75+p.q*0.25:t.kind==='quick'?p.q*0.5+p.speed*0.5:p.q*0.8+p.speed*0.2;
""","""  let s=t.kind==='code'?p.code*0.75+p.q*0.25:t.kind==='reason'?p.reason*0.75+p.q*0.25:t.kind==='quick'?p.q*0.5+p.speed*0.5:p.q*0.8+p.speed*0.2;
""")
# the router's last hop, or any hop while offline, goes to a model on this device if one is ready (its score puts it last,
# and with many cloud models failing the cap of hops was reached before it ever came up)
rep("""    let m=order.find(x=>slotOf(x)===0)||order[0];
""","""    let m=order.find(x=>slotOf(x)===0)||order[0];
    if(typeof navigator!=='undefined'&&navigator.onLine===false){const loc=kl45Local(),d=order.find(x=>loc.includes(x)||/^(browser|gguf)\\//.test(x));if(d)m=d;}
    else if(hop>=KL45_MAX_HOPS-1){const d=order.find(x=>/^(browser|gguf)\\//.test(x));if(d)m=d;}
""")
rep("""  if(t.kind==='quick'&&r.ms)s-=Math.min(1,r.ms/30000);
  return Math.round(s*100)/100;""","""  if(t.kind==='quick'&&r.ms)s-=Math.min(1,r.ms/30000);
  /* on this device: small, and it uses the battery — after every cloud model, but never below zero, which means "not now" */
  if(/^(browser|gguf)\\//.test(id))s=Math.max(0.01,s-3);
  return Math.round(s*100)/100;""")
# the Local page: the card
rep("""  <div class="card">
    <h3>Local runtimes</h3>""","""  <div id="dev47"></div>
  <div class="card">
    <h3>Local runtimes</h3>""")
rep("  setTimeout(()=>{renderGhostty();renderHarnessHealth();renderNotify();renderGauntlet();",
    "  setTimeout(()=>{try{dev47Render();}catch(_){}renderGhostty();renderHarnessHealth();renderNotify();renderGauntlet();")
EXPORTS+=['bai47Support','bai47Msgs','bai47Chunk','bai47Chat','bai47Check','gg47Name','gg47Group','gg47Fit','gg47Tries','gg47Add','gg47Load','gg47Chat','gg47Has','dev47Models','dev47Ready','GG47_MEM64_OK','gg47Fit2','BAI47_ID',
          'get BAI47(){return BAI47}','get GG(){return GG}','get GG47(){return GG47}','get DEV47_MODELS(){return DEV47_MODELS}']

# ── the bridge, inside Linux ──────────────────────────────────────────────────────────────────────────────────────────
rep("""      <div class="card"><h3 style="margin-top:0">GlassBox, from inside Linux</h3>""","""      <div class="card"><h3 style="margin-top:0">The bridge, inside this Linux</h3>
        <p class="help">Everything that needs the GlassBox bridge — connectors that run a program (MCP over stdio, like <span class="mono">npx</span> or <span class="mono">uvx</span> servers), the subscription CLIs as models, the proxy for providers that refuse browsers, files — can use a bridge running here instead of on a computer. It works on a phone or a tablet, and stops when this Linux does.</p>
        <div id="uk47-bstat" class="help" style="margin:8px 0"></div>
        <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><button class="btn" id="uk47-bstart" type="button">Start the bridge in Linux</button>
          <label class="chip"><input type="checkbox" id="uk47-bauto" style="margin:0"> start it whenever Linux starts</label></div>
        <pre id="uk47-blog" class="mono" style="display:none;max-height:180px;overflow:auto;font-size:11px;white-space:pre-wrap;margin-top:8px"></pre>
        <p class="help" style="margin-top:8px">A connector that drives an app on a computer — Unreal Engine, Blender, Godot — still needs that app to be reachable: from here it can reach the internet, not the computer next to you. For those, run the bridge on that computer, or point this Linux at your own Wisp relay on that network.</p></div>
      <div class="card"><h3 style="margin-top:0">GlassBox, from inside Linux</h3>""")
rep("""        <div id="uk46-clis" class="row" style="gap:6px;flex-wrap:wrap"></div>""","""        <div id="uk46-clis" class="row" style="gap:6px;flex-wrap:wrap"></div>
        <h4 style="margin:12px 0 6px">Sign in with a subscription</h4>
        <p class="help">Each CLI signs in its own way — a device code where it has one (Codex, Grok), its <span class="mono">/login</span> otherwise — in a terminal here. GlassBox never sees or keeps the account: the CLI stores it on this Linux's disk (keep "keep changes" on so it lasts). Links and codes it prints appear above the terminal as buttons.</p>
        <div id="uk47-acct" class="row" style="gap:6px;flex-wrap:wrap"></div>""")
rep("""<div id="uk46-tabs" class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px"></div>""",
    """<div id="uk46-tabs" class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px"></div><div id="uk47-links" class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px"></div>""")
rep("""<option value="relay">through unkernel.dev's public relay</option>""","""<option value="relay">through a public relay</option>""")
rep("  uk46Tabs();\n}\nfunction initUk46(){","  uk46Tabs();try{uk47Render();}catch(_){}\n}\nfunction initUk46(){")
rep("  if(view==='unkernel')panelGuard(view,()=>{initUk46();uk46Render();});","  if(view==='unkernel')panelGuard(view,()=>{initUk46();initUk47();uk46Render();});")
rep("  pty.output.pipeTo(new WritableStream({write:b=>x.write(b)})).catch(()=>{});","  pty.output.pipeTo(new WritableStream({write:b=>{x.write(b);uk47Links(t,b);}})).catch(()=>{});")
rep("const o={distro:UK46_MIRROR+d.file,","const o={distro:uk47DistroUrl(location.href,d.file),")
# a refused Debian download says why, and what works instead
rep("  }catch(e){UK.state='error';UK.err=String(e&&e.message||e);try{UK.vm&&UK.vm.stop();}catch(_){}UK.vm=null;}",
    "  }catch(e){UK.state='error';UK.err=String(e&&e.message||e);if(/\\.erofs: HTTP 403/.test(UK.err)){const deb=UK46.distro==='debian';UK.err='unkernel\\'s download mirror only serves '+(deb?'Debian':'its images')+' to pages on unkernel.dev and localhost now.'+(deb?' Switched to Alpine, which this site serves — press Start Linux again.':'');if(deb){UK46.distro='alpine';saveUk46();const f=$('#uk46-form');if(f)f.querySelector('[name=distro]').value='alpine';}}try{UK.vm&&UK.vm.stop();}catch(_){}UK.vm=null;}")
# where the mirror refuses this page, a new install starts on Alpine (this site serves it)
rep("let UK46=Object.assign({distro:'debian',","let UK46=Object.assign({distro:(()=>{try{return uk47MirrorOk(location.origin)?'debian':'alpine';}catch(_){return 'alpine';}})(),")
rep("m.wispBackend(UK46.net==='own'&&UK46.relay?UK46.relay:UK46_RELAY)","m.wispBackend(UK46.net==='own'&&UK46.relay?UK46.relay:uk47Relay(location.origin))")
rep("    await uk46Setup();await uk46NewTerm();uk46Detect();uk46Attach();","    await uk46Setup();await uk46NewTerm();uk46Detect();uk46Attach();if(UK47.auto)setTimeout(()=>uk47BridgeStart(),0);")
rep("  qwen:{label:'Qwen Code',pkg:'@qwen-code/qwen-code',bin:'qwen',run:p=>['qwen',['-p',p]]},\n};",
    "  qwen:{label:'Qwen Code',pkg:'@qwen-code/qwen-code',bin:'qwen',run:p=>['qwen',['-p',p]]},\n  grok:{label:'Grok Build',pkg:'@xai-official/grok',bin:'grok',run:p=>['grok',['-p',p]]},\n};")
# the glassbox command: unkernel's curl is a stand-in that cannot POST offline; prefer real curl, then wget, then node
rep("""'H=http://'+UK46_HOST+'\\nreq(){ if command -v curl >/dev/null 2>&1; then curl -fsS -X "$1" -H "content-type: application/json" ${3:+--data-binary "$3"} "$H$2"; '+
    'else wget -qO- ${3:+--header=content-type:application/json --post-data="$3"} "$H$2"; fi; }\\n'+""",
"""'H=http://'+UK46_HOST+'\\nreq(){ if curl --version 2>/dev/null | grep -q libcurl; then curl -fsS -X "$1" -H "content-type: application/json" ${3:+--data-binary "$3"} "$H$2"; '+
    'elif wget --help 2>&1 | grep -q post-data; then wget -qO- ${3:+--header=content-type:application/json --post-data="$3"} "$H$2"; '+
    'else node -e \\'const[m,u,b]=process.argv.slice(1);fetch(u,{method:m,headers:{"content-type":"application/json"},body:b||undefined}).then(async r=>{process.stdout.write(await r.text());process.exitCode=r.ok?0:1}).catch(e=>{console.error(e.message);process.exitCode=1})\\' "$1" "$H$2" "$3"; fi; }\\n'+""")
# the bridge in Linux is a bridge like any other, first when it runs; its made-up address is never saved as the user's bridge
rep("""function bridgeCandidates(){
  const list=[],u=(settings.bridge||'').replace(/\\/$/,'');""","""function bridgeCandidates(){
  const list=[],u=(settings.bridge||'').replace(/\\/$/,'');
  if(uk47On())list.push('http://glassbox-linux.invalid:8791');""")
rep("    if(kind==='local'&&base!==settings.bridge){","    if(kind==='local'&&base!==settings.bridge&&!uk47IsBridgeUrl(base)){")
rep("""tok=pj.token;
            if(store.set('bridgeToken',tok)===false&&typeof logEvent==='function')""","""tok=pj.token;
            if(!uk47IsBridgeUrl(cand.base)&&store.set('bridgeToken',tok)===false&&typeof logEvent==='function')""")
rep("""  if(BRIDGE_KEYS_DONE||!BRIDGE_INFO||BRIDGE_KIND!=='local')return null;BRIDGE_KEYS_DONE=true;""",
    """  if(BRIDGE_KEYS_DONE||!BRIDGE_INFO||BRIDGE_KIND!=='local'||uk47IsBridgeUrl(BRIDGE_ACTIVE))return null;BRIDGE_KEYS_DONE=true;   /* never the keys of the Linux in this tab */""")
# hosting Linux shells for terminals on the computer: not through the bridge that runs in that Linux, and one tab at a time
rep("""  if(UK46_ATT.on||!UK.vm||typeof BRIDGE_INFO==='undefined'||!BRIDGE_INFO||BRIDGE_KIND!=='local')return;
""","""  if(UK46_ATT.on||!UK.vm||typeof BRIDGE_INFO==='undefined'||!BRIDGE_INFO||BRIDGE_KIND!=='local')return;
  if(uk47IsBridgeUrl(bridgeBase()))return;
  if(UK46_ATT.deniedTok!=null&&UK46_ATT.deniedTok===BRIDGE_TOKEN)return;   /* refused with this token: wait for a new pairing */
  if(navigator.locks&&!UK46_ATT.lock){if(UK46_ATT.asking)return;UK46_ATT.asking=true;   /* two tabs would take the stream from each other every 3 s */
    navigator.locks.request('glassbox-uk-host',{ifAvailable:true},l=>{UK46_ATT.asking=false;if(!l){setTimeout(uk46Attach,15000);return;}
      UK46_ATT.lock=true;setTimeout(uk46Attach,0);return new Promise(r=>{UK46_ATT.free=()=>{UK46_ATT.lock=false;UK46_ATT.free=null;r();};});}).catch(()=>{UK46_ATT.asking=false;});
    return;}
""")
rep("""    if(!r.ok)throw new Error('HTTP '+r.status);
    const rd=r.body.getReader(),dec=new TextDecoder();let buf='';""","""    if(!r.ok){if(r.status===401)UK46_ATT.deniedTok=BRIDGE_TOKEN;throw new Error('HTTP '+r.status);}
    const rd=r.body.getReader(),dec=new TextDecoder();let buf='';""")
rep("""  finally{UK46_ATT.on=false;S.forEach(p=>{try{p.close();}catch(_){}});if(UK.vm)setTimeout(uk46Attach,3000);}""",
    """  finally{UK46_ATT.on=false;S.forEach(p=>{try{p.close();}catch(_){}});const no=UK46_ATT.deniedTok!=null&&UK46_ATT.deniedTok===BRIDGE_TOKEN;
    if(UK.vm&&!no)setTimeout(uk46Attach,3000);else if(UK46_ATT.free)UK46_ATT.free();}""")
# a stdio connector with no bridge: say it can run here
rep("    if(!BRIDGE_INFO)throw new Error('This is a local command server — a browser cannot start a process, so the bridge has to. Start it from the Handoff tab.');",
    "    if(!BRIDGE_INFO)throw new Error('This is a local command server — a browser cannot start a process, so the bridge has to. Start it on a computer (Handoff tab), or on this device: Unkernel → Start the bridge in Linux.');")
rep("""      c.kind==='mcp-stdio'&&!BRIDGE_INFO?'<br><b>This kind needs the bridge</b> — a browser cannot start a local process. Start it from the Handoff tab.':''}</div>`:''}""",
    """      c.kind==='mcp-stdio'&&!BRIDGE_INFO?'<br><b>This kind needs the bridge</b> — a browser cannot start a local process. Start it on a computer (Handoff tab), or right here: <button type="button" class="btn small" onclick="go(\\'unkernel\\');uk47BridgeStart()">Start the bridge in Linux</button>':''}</div>`:''}""")
EXPORTS+=['uk47DistroUrl','uk47MirrorOk','uk47Relay','uk47IsBridgeUrl','uk47FindLinks','uk47BridgeStart','uk47BridgeStop','uk47SignIn','UK47_BASE','UK47_LOGIN','get UK47R(){return UK47R}']
