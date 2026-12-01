/* ═══════════════════ PASS 50 — Linux on several cores, a disk that keeps ═══════════════════
   · Several cores. unkernel's SMP kernel runs each CPU in a Web Worker on one shared memory, which a browser allows only in a
     cross-origin isolated page. GlassBox's usual tab is not isolated (that would break every site it embeds), so the same app
     is also served at /linux with COOP same-origin + COEP credentialless (vercel.json, glassbox-serve.py). There Linux boots
     in a worker with `cpus: N`. The worker cannot take the in-page network object that answers the name `glassbox`, so on
     several cores the guest's own busybox nc (or perl, on Debian) listens on 127.0.0.1:80 and hands each connection to the
     host command gb-http, which this page answers with the same HTTP server as before (uk46Conn).
   · The unkernel.dev desktop gets several cores in that page too: a credentialless frame of a COEP page is itself isolated.
   · A disk that keeps. Since pass 46 "keep changes" called openDataDisk() without its template, which throws; the error was
     caught and Linux quietly ran without a disk, so installed CLIs and their sign-ins vanished on reload. It is now a data
     disk spec (the template bundled in the kernel), which works in both modes, held by one tab at a time (Web Locks): a
     second tab gets a copy that is not saved, and says so. */
/* PURE. How many CPUs Linux gets: one unless the page can start CPU threads; else the number chosen, at most the device's
   threads and 8 (unkernel measures little gain past 4–8); "auto" is unkernel's own rule, half the threads, at most 4 (2 on
   phones). */
function uk50Cores(want,hc,iso,phone){
  const h=Math.max(1,Math.floor(+hc||1));
  if(!iso)return 1;
  if(want==null||want===''||want==='auto')return Math.max(1,Math.min(phone?2:4,Math.floor(h/2)));
  return Math.max(1,Math.min(8,h,Math.floor(+want)||1));
}
/* PURE. What the cores setting would give in an isolated page (for the offer to open one). */
function uk50WouldGet(want,hc,phone){return uk50Cores(want,hc,true,phone);}
/* PURE. The isolated page for this GlassBox, or '' where there is none (a file, another scheme). */
function uk50IsoUrl(href){
  let u;try{u=new URL(String(href));}catch(_){return '';}
  if(!/^https?:$/.test(u.protocol))return '';
  return u.origin+'/linux#pop=unkernel';
}
/* PURE. The unkernel.dev address with a CPU count; only a number the person chose is passed, "auto" leaves it to the site. */
function uk50DeskUrl(url,want){
  const n=Math.floor(+want);if(!(n>=1))return String(url);
  const u=new URL(String(url));u.searchParams.set('cpus',String(n));return u.toString();
}
function uk50Phone(){try{return matchMedia('(pointer:coarse)').matches||/Mobi|Android|iPhone|iPad/.test(navigator.userAgent);}catch(_){return false;}}
function uk50Iso(m){
  try{if(typeof crossOriginIsolated==='undefined'||!crossOriginIsolated)return false;
    return !(m&&typeof m.webCpuBlocker==='function'&&m.webCpuBlocker({worker:true}));}catch(_){return false;}
}
/* The saved disk is one tab's at a time: unkernel's persistent mode expects its caller to hold the lock. */
function uk50DiskLock(){
  if(typeof navigator==='undefined'||!navigator.locks||!navigator.locks.request)return Promise.resolve(true);
  return new Promise(res=>{
    navigator.locks.request('glassbox-unkernel-disk',{ifAvailable:true},lock=>{
      if(!lock){res(false);return null;}
      res(true);return new Promise(r=>{UK.unlock=r;});
    }).catch(()=>res(true));
  });
}
/* gb-http: one guest connection to http://glassbox (handed over by nc or perl on several cores), answered by uk46Conn. */
async function uk50Http(ctx){
  const w=ctx.stdout.getWriter(),rd=ctx.stdin.getReader();
  await new Promise(done=>{
    const c=uk46Conn({onConnect(){},onData:b=>{w.write(b).catch(()=>{});},onEnd:done,onClose:done,onDrain(){}});
    ctx.signal.addEventListener('abort',()=>{try{c.destroy();}catch(_){}done();},{once:true});
    (async()=>{for(;;){const r=await rd.read().catch(()=>({done:true}));if(r.done)break;if(r.value&&r.value.length)c.write(r.value);}})();
  });
  try{rd.cancel().catch(()=>{});}catch(_){}
  await w.close().catch(()=>{});
  return 0;
}
/* The listener where busybox is missing (Debian): perl-base ships with every Debian, node there is only an installer shim.
   Each connection to 127.0.0.1:80 becomes one gb-http. */
const UK50_LISTEN='use IO::Socket::INET; my $s=IO::Socket::INET->new(LocalAddr=>"127.0.0.1",LocalPort=>80,Listen=>16,ReuseAddr=>1) or die "listen: $!";\n'+
  '$SIG{CHLD}="IGNORE"; while(my $c=$s->accept){ if(!fork){ open(STDIN,"<&",$c); open(STDOUT,">&",$c); exec("gb-http") or exit 1; } close $c; }\n';
async function uk46Boot(){
  if(UK.vm||UK.busy)return;
  const s=uk46Support();if(!s.ok){UK.err=s.why;UK.state='error';uk46Render();return;}
  UK.busy=true;UK.state='loading';UK.err='';UK.msg='Loading unkernel…';uk46Render();
  try{
    const m=UK.mod||(UK.mod=await import(UK46_SDK));
    const d=UK46_DISTROS[UK46.distro]||UK46_DISTROS.alpine;
    UK.mem=new m.MemoryFs();uk46SeedFiles();
    const relay=UK46.net==='own'&&UK46.relay?UK46.relay:uk47Relay(location.origin);
    const cores=uk50Cores(UK46.cores,navigator.hardwareConcurrency,uk50Iso(m),uk50Phone());
    const o={distro:uk47DistroUrl(location.href,d.file),memoryMiB:+UK46.memoryMiB||1024,mounts:{'/mnt/glassbox':UK.mem},
      onProgress:p=>{UK.msg=String(p&&(p.stage||p.message)||'');uk46Render();},
      log:x=>{UK.log.push(String(x));if(UK.log.length>200)UK.log.shift();}};
    UK.diskShared=false;
    if(UK46.persist!==false){const mine=await uk50DiskLock();UK.diskShared=!mine;
      o.disks=[{kind:'data',template:'bundled',name:'glassbox-unkernel',mode:mine?'persistent':'snapshot'}];}
    if(cores>1){Object.assign(o,{worker:true,cpus:cores,commands:{'gb-http':uk50Http}});
      if(UK46.net!=='off')o.net={kind:'net',backend:{kind:'wisp',servers:relay}};}
    else o.net=uk46Net(UK46.net==='off'?undefined:m.wispBackend(relay));
    UK.vm=await m.createKernel(o);UK.state='on';UK.msg='';UK.multi=cores>1;
    try{UK.cores=(UK.vm.stats&&UK.vm.stats().cpus)||cores;}catch(_){UK.cores=cores;}
    UK.vm.exited.then(x=>{try{UK46_ATT.ctl&&UK46_ATT.ctl.abort();}catch(_){}try{UK.unlock&&UK.unlock();}catch(_){}UK.unlock=null;
      UK.vm=null;UK.state='off';UK.terms.forEach(t=>{try{t.x&&t.x.dispose();}catch(_){}});UK.terms=[];UK.cur=-1;UK.msg='Linux stopped ('+(x&&x.kind||'')+')';uk46Render();});
    await uk46Setup();await uk50Setup();await uk46NewTerm();uk46Detect();uk46Attach();if(UK47.auto)setTimeout(()=>uk47BridgeStart(),0);
  }catch(e){UK.state='error';UK.err=String(e&&e.message||e);if(/\.erofs: HTTP 403/.test(UK.err)){const deb=UK46.distro==='debian';UK.err='unkernel\'s download mirror only serves '+(deb?'Debian':'its images')+' to pages on unkernel.dev and localhost now.'+(deb?' Switched to Alpine, which this site serves — press Start Linux again.':'');if(deb){UK46.distro='alpine';saveUk46();const f=$('#uk46-form');if(f)f.querySelector('[name=distro]').value='alpine';}}
    try{UK.vm&&UK.vm.stop();}catch(_){}UK.vm=null;try{UK.unlock&&UK.unlock();}catch(_){}UK.unlock=null;}
  finally{UK.busy=false;uk46Render();}
}
/* After uk46Setup: on one core the page answers `glassbox` itself (and a hosts line left by a several-core boot on the same
   disk would override that, so it goes); on several, a listener on 127.0.0.1:80 hands connections to gb-http. */
async function uk50Setup(){
  const sh=c=>UK.vm.exec('sh',['-c',c],{user:'root'}).catch(e=>({stdout:'',stderr:String(e)}));
  if(!UK.multi){await sh('sed -i "/[[:space:]]glassbox$/d" /etc/hosts 2>/dev/null; true');UK.gbVia='page';return;}
  UK.mem.writeFile('/bin/gb-listen.pl',UK50_LISTEN);
  const r=await sh('grep -q "[[:space:]]glassbox$" /etc/hosts 2>/dev/null || echo "127.0.0.1 glassbox" >> /etc/hosts; '+
    'if command -v busybox >/dev/null 2>&1 && busybox nc --help 2>&1 | grep -q -- "-e PROG"; then (setsid busybox nc -lk -s 127.0.0.1 -p 80 -e gb-http </dev/null >/dev/null 2>&1 &); echo nc; '+
    'elif command -v perl >/dev/null 2>&1 && perl -MIO::Socket::INET -e 1 2>/dev/null; then (setsid perl /mnt/glassbox/bin/gb-listen.pl </dev/null >/dev/null 2>&1 &); echo perl; else echo none; fi');
  UK.gbVia=String(r.stdout||'').trim()||'none';
  if(UK.gbVia==='none')UK.log.push('no nc or perl in this Linux: http://glassbox is not answered on several cores');
}
/* The cores row and the notes under the status line. */
function uk50Render(){
  const f=$('#uk46-form');if(!f)return;
  const sel=f.querySelector('[name=cores]'),hc=navigator.hardwareConcurrency||1,ph=uk50Phone();
  const iso=typeof crossOriginIsolated!=='undefined'&&crossOriginIsolated;
  if(sel&&!sel._uk50){sel._uk50=1;
    const opts=[1,2,4,8].filter(n=>n<=Math.max(1,hc));
    sel.innerHTML='<option value="auto">Auto ('+uk50WouldGet('auto',hc,ph)+')</option>'+opts.map(n=>'<option value="'+n+'">'+n+(n===1?' core':' cores')+'</option>').join('');
    sel.value=String(UK46.cores||'auto');if(!sel.value)sel.value='auto';
    sel.onchange=()=>{UK46.cores=sel.value==='auto'?'auto':+sel.value;saveUk46();uk50Render();try{uk48Render();}catch(_){}};}
  const note=$('#uk50-note');if(!note)return;
  const want=uk50WouldGet(UK46.cores,hc,ph),url=uk50IsoUrl(location.href),bits=[];
  if(UK.state==='on'&&UK.multi)bits.push('Running on <b>'+UK.cores+' cores</b> in this isolated tab'+(UK.gbVia==='none'?' — but this Linux has no nc or perl, so <span class="mono">http://glassbox</span> is not answered on several cores':'')+'. Sites from other domains embedded in GlassBox may not load in this tab; use your usual tab for those.');
  else if(!iso&&/^\/linux\/?$/.test(location.pathname))bits.push('This browser cannot isolate the page (it lacks COEP credentialless — Safari, for one), so Linux runs on 1 core here.');
  let btn='';
  if(!iso&&want>1&&url&&!/^\/linux\/?$/.test(location.pathname)){bits.push('Here Linux runs on <b>1 core</b>: browsers let a page use several only when it is isolated from other sites, and this tab is not (it embeds other sites). '+
    'The button opens the same GlassBox in its own tab, with your settings and keys. Power off Linux here first, so the saved disk is not in two places.');
    btn='<a class="btn small" href="'+esc(url)+'" target="_blank" rel="noopener" id="uk50-iso">Open Linux on '+want+' cores ↗</a>';}
  if(UK.state==='on'&&UK.diskShared)bits.push('<b>Changes in this session will not be kept:</b> another GlassBox tab is using Linux\'s saved disk.');
  note.innerHTML=bits.map(b=>'<p class="help" style="margin:4px 0 0">'+b+'</p>').join('')+(btn?'<div class="row" style="margin-top:6px">'+btn+'</div>':'');
}
