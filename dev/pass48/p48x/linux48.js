/* ═══════════════════ PASS 48 — Linux as a place work happens ═══════════════════
   · "Where it acts" → Linux (Unkernel): a model drives a shell in this tab's Linux. One command per step, its output read
     back, a closing summary. Small-model shaped: the model only ever writes one command or DONE, the recent steps go back
     verbatim and older ones as one line each. Commands that delete, format, escalate or pipe the internet into a shell
     wait for approval unless "allow" was ticked.
   · WebOS runs off Linux: its Terminal app runs commands in Linux when no bridge is connected (or always, with `linux`).
   · The full unkernel.dev desktop, unmodified, in a tab, a WebOS window or its own window. Connected to GlassBox through
     the bridge: the bridge is its Wisp relay (?wisp=), forwards ordinary connections to the internet, and hands
     connections to the name `glassbox` to this page — the same HTTP server GlassBox's own Linux talks to (uk46Conn). */
/* PURE. A model's turn → the command to run, DONE, or nothing usable. */
function uk48Parse(text){
  const t=String(text||'').replace(/<think>[\s\S]*?<\/think>/g,'').trim();
  const done=t.match(/(?:^|\n)\s*DONE\s*[:\-—]\s*([\s\S]*)$/i);
  const fence=t.match(/```(?:sh|bash|shell|console)?\s*\n([\s\S]*?)```/i);
  if(fence){const cmd=fence[1].split('\n').map(l=>l.replace(/^\s*\$\s+/,'')).join('\n').trim();if(cmd)return{cmd};}
  if(done)return{done:done[1].trim()||'done'};
  const line=t.match(/^\s*\$\s+(.+)$/m);if(line)return{cmd:line[1].trim()};
  return{none:true};
}
/* PURE. Commands that wait for a person: deleting, formatting, privilege, piping the internet into a shell, shutting down. */
function uk48Risky(cmd){
  return /\brm\s+-[a-z]*[rf]|\bmkfs|\bdd\s+if=|\bshutdown\b|\breboot\b|\bpoweroff\b|\bsudo\b|\bsu\s|\bchmod\s+-R|\bchown\s+-R|(curl|wget)[^|;&]*\|\s*(sudo\s+)?(ba|z)?sh\b|:\(\)\s*\{|>\s*\/dev\/(sd|vd|nvme)|\bkill\s+-9\s+1\b/i.test(String(cmd||''));
}
/* PURE. The conversation for the next step: the goal, the last few steps in full, earlier ones as one line each. */
function uk48Prompt(goal,steps,keep){
  const k=keep||4,old=steps.slice(0,Math.max(0,steps.length-k)),recent=steps.slice(-k);
  const sys='You operate a Linux shell (unkernel: Alpine or Debian, user "user", home /home/user; http://glassbox is GlassBox itself, see `glassbox help`). '+
    'Work towards the goal one command at a time. Reply with exactly ONE shell command inside a ```sh block, or, when the goal is met or cannot be, '+
    'a line starting with DONE: and a one-paragraph summary. Never more than one command. No explanations outside the block.';
  const msgs=[{role:'system',content:sys},{role:'user',content:'Goal: '+goal+(old.length?'\n\nEarlier steps:\n'+old.map((s,i)=>(i+1)+'. $ '+s.cmd.split('\n')[0].slice(0,120)+' → exit '+s.code).join('\n'):'')}];
  recent.forEach(s=>{msgs.push({role:'assistant',content:'```sh\n'+s.cmd+'\n```'});msgs.push({role:'user',content:'exit '+s.code+'\n'+(s.out||'(no output)').slice(-3000)+'\n\nNext command, or DONE: summary.'});});
  return msgs;
}
async function uk48Sh(cmd,ms){
  const t=setTimeout(()=>{},0);clearTimeout(t);
  const run=UK.vm.exec('sh',['-lc',cmd],{user:'user',cwd:'/home/user'});
  const r=await Promise.race([run,new Promise(res=>setTimeout(()=>res({timeout:true}),ms||90000))]);
  if(r&&r.timeout)return{code:124,out:'(stopped waiting after '+Math.round((ms||90000)/1000)+' s — the command may still be running)'};
  return{code:r&&r.exitCode!=null?r.exitCode:(r&&r.code!=null?r.code:0),out:(String(r&&r.stdout||'')+String(r&&r.stderr||'')).replace(/\x1b\[[0-9;?]*[A-Za-z]/g,'')};
}
async function uk48ShellRun(o){
  const goal=String(o.goal||'').trim(),model=o.model||(typeof S1CFG!=='undefined'&&S1CFG.llmModel)||'auto/free';
  const run={status:'running',reason:'',steps:[],decider:model,goalMet:null,artifacts:[]};
  if(!goal)return Object.assign(run,{status:'failed',reason:'environment_error',error:'say what it should do first'});
  if(!uk46Support().ok)return Object.assign(run,{status:'failed',reason:'environment_error',error:uk46Support().why});
  if(!UK.vm){await uk46Boot();if(!UK.vm)return Object.assign(run,{status:'failed',reason:'environment_error',error:'Linux could not start: '+(UK.err||'')});}
  const ctl=new AbortController();if(typeof S1_ABORT!=='undefined')S1_ABORT=ctl;
  const hist=[],max=Math.max(1,Math.min(60,+o.maxSteps||+((typeof S1CFG!=='undefined'&&S1CFG.maxSteps)||30)));
  try{
    for(let i=0;i<max;i++){
      if(ctl.signal.aborted){run.status='stopped';run.reason='stopped';break;}
      let acc;try{acc=await streamComplete({model,messages:uk48Prompt(goal,hist),maxTokens:1200,temperature:0.2},null,ctl.signal,'linux-agent');}
      catch(e){run.status='failed';run.reason='model_error';run.error=String(e&&e.message||e);break;}
      const p=uk48Parse(acc.content);
      if(p.done){run.status='done';run.reason='finished';run.summary=p.done;run.steps.push({index:i,action:'finish',params:{},verdict:'done',result:{text:p.done}});break;}
      if(p.none){hist.push({cmd:'# (no command)',code:2,out:'Your reply had no ```sh block and no DONE: line. Reply with one command in a ```sh block.'});
        run.steps.push({index:i,action:'reply',params:{},verdict:'re-asked',result:{text:String(acc.content||'').slice(0,140)}});continue;}
      const st={index:i,action:'run',params:{cmd:p.cmd.slice(0,300)},verdict:'ran',result:{text:''}};
      if(uk48Risky(p.cmd)&&!o.allowConsequential){
        const yes=typeof window!=='undefined'&&window.confirm('The Linux agent wants to run:\n\n'+p.cmd+'\n\nAllow it?');
        if(!yes){st.verdict='refused';st.result.text='declined by you';run.steps.push(st);hist.push({cmd:p.cmd,code:126,out:'The person declined this command. Choose a safer way, or DONE: if the goal needs it.'});
          o.onStep&&o.onStep(st,run);continue;}
        st.verdict='approved';}
      const r=await uk48Sh(p.cmd,o.timeoutMs);
      st.result.text='exit '+r.code+' · '+(r.out||'(no output)').trim().slice(-140);run.steps.push(st);hist.push({cmd:p.cmd,code:r.code,out:r.out});
      o.onStep&&o.onStep(st,run);
    }
    if(run.status==='running'){run.status='stopped';run.reason='step_limit';}
  }finally{if(typeof S1_ABORT!=='undefined'&&S1_ABORT===ctl)S1_ABORT=null;}
  return run;
}
/* ── WebOS's Terminal, on Linux ── */
async function uk48TermLinux(raw,say){
  if(!uk46Support().ok)return say(uk46Support().why);
  if(!UK.vm){say('Starting Linux…');await uk46Boot();if(!UK.vm)return say('Linux could not start: '+(UK.err||''));}
  const r=await uk48Sh(raw,120000);
  say((r.out||'').replace(/\s+$/,'')||'(exit '+r.code+')');
}
/* ── the full unkernel.dev desktop ── */
const UK48_SITE='https://unkernel.dev/';
let UK48=Object.assign({connect:true,lan:false},store.get('uk48',{}));UK48.want=false;   /* never loads by itself */
const saveUk48=()=>store.set('uk48',{connect:!!UK48.connect,lan:!!UK48.lan});
/* PURE. The address of the unmodified site; with a bridge, its network goes through the bridge, which answers `glassbox`. */
function uk48SiteUrl(bridgeBase,connect){
  const b=String(bridgeBase||'');
  if(!connect||!/^https?:\/\/(127\.0\.0\.1|localhost|\[::1\]):\d+$/i.test(b.replace(/\/$/,'')))return UK48_SITE;
  return UK48_SITE+'?wisp='+encodeURIComponent(b.replace(/\/$/,'').replace(/^http/i,'ws')+'/wisp');
}
function uk48Render(){
  if(!$('#view-linuxdesk'))return;
  const local=typeof BRIDGE_INFO!=='undefined'&&BRIDGE_INFO&&BRIDGE_KIND==='local'&&!uk47IsBridgeUrl(BRIDGE_ACTIVE);
  const wisp=local&&BRIDGE_INFO.features&&BRIDGE_INFO.features.wisp;
  const url=uk48SiteUrl(local&&wisp?bridgeBase():'',UK48.connect);
  const st=$('#uk48-stat');if(st)st.innerHTML=wisp?(UK48.connect?'<span class="localdot"></span><b>Connected to GlassBox</b> — inside it, <span class="mono">http://glassbox</span> is this app (try <span class="mono">curl http://glassbox/api/help</span>), and its internet goes through your bridge'+(UK48.lan?', which lets it reach this computer and your network':' (your computer and network stay out of reach)')+'.':'Not connected: its network goes through unkernel\'s own relay.')
    :local?'Your bridge is too old for this — restart <span class="mono">glassbox-bridge.mjs</span> to connect it to GlassBox.'
    :'Running on its own. To connect it to GlassBox (models, tools, files at <span class="mono">http://glassbox</span>), start the bridge on this computer: <span class="mono">node glassbox-bridge.mjs</span>.';
  /* the frame exists only once asked for (it downloads ~10 MB), and always with the site's own https address */
  const host=$('#uk48-host');let fr=$('#uk48-frame');
  if(host&&UK48.want){
    if(!fr){fr=document.createElement('iframe');fr.id='uk48-frame';fr.title='unkernel.dev Linux desktop';
      fr.setAttribute('allow','local-network-access; cross-origin-isolated; fullscreen; clipboard-read; clipboard-write; autoplay');
      fr.setAttribute('referrerpolicy','no-referrer');fr.style.cssText='width:100%;height:78vh;min-height:420px;border:0;background:#000;display:block';
      fr.src=url;fr.dataset.src=url;host.appendChild(fr);host.style.display='';}
    else if(fr.dataset.src!==url){fr.dataset.src=url;fr.src=url;}}
  const op=$('#uk48-open');if(op)op.href=url;
  const c=$('#uk48-connect');if(c)c.checked=!!UK48.connect;const l=$('#uk48-lan');if(l)l.checked=!!UK48.lan;
}
function initUk48(){
  const v=$('#view-linuxdesk');if(!v||v._uk48)return;v._uk48=1;
  $('#uk48-start').onclick=()=>{UK48.want=true;$('#uk48-start').style.display='none';uk48Render();};
  $('#uk48-connect').onchange=e=>{UK48.connect=e.target.checked;saveUk48();uk48Render();};
  $('#uk48-lan').onchange=async e=>{UK48.lan=e.target.checked;saveUk48();try{await bridgePost('/wisp/policy',{lan:UK48.lan});}catch(_){}uk48Render();};
  uk48Render();
}
/* ── the page's half of the bridge's `glassbox` host: connections the bridge's Wisp relay receives for the name glassbox
   are streamed here and answered by uk46Conn, exactly as for this tab's own Linux ── */
const UK48_GB={on:false,n:0,ctl:null};
async function uk48HostGlassbox(){
  if(UK48_GB.on||typeof BRIDGE_INFO==='undefined'||!BRIDGE_INFO||BRIDGE_KIND!=='local'||uk47IsBridgeUrl(bridgeBase())||!(BRIDGE_INFO.features&&BRIDGE_INFO.features.wisp))return;
  if(typeof uk46Conn!=='function')return;
  UK48_GB.on=true;const base=bridgeBase(),H={'Content-Type':'application/json','X-GlassBox-Token':BRIDGE_TOKEN},S=new Map();
  /* one connection's bytes go out in order: pieces written in the same moment are joined, and each POST waits for the one
     before it (separate fetches can arrive out of order and scramble an HTTP response) */
  const Q=new Map();
  const out=(sid,b,end)=>{let q=Q.get(sid);if(!q){q={parts:[],end:false,chain:Promise.resolve(),armed:false};Q.set(sid,q);}
    if(b&&b.length)q.parts.push(b);if(end)q.end=true;if(q.armed)return;q.armed=true;
    queueMicrotask(()=>{q.armed=false;const n=q.parts.reduce((a,x)=>a+x.length,0),all=new Uint8Array(n);let o=0;q.parts.forEach(x=>{all.set(x,o);o+=x.length;});q.parts=[];
      const fin=q.end;if(fin)Q.delete(sid);
      q.chain=q.chain.then(()=>fetch(base+'/gb/host/out',{method:'POST',headers:H,body:JSON.stringify({sid,b64:n?uk46B64(all):'',end:fin}),signal:deadline(DL_LOCAL)})).catch(()=>{});});};
  let denied=false;
  try{
    UK48_GB.ctl=new AbortController();
    const r=await fetch(base+'/gb/host',{headers:{'X-GlassBox-Token':BRIDGE_TOKEN},signal:UK48_GB.ctl.signal});
    if(!r.ok){denied=r.status===401;throw new Error('HTTP '+r.status);}
    const rd=r.body.getReader(),dec=new TextDecoder();let buf='';
    for(;;){const {value,done}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});let i;
      while((i=buf.indexOf('\n'))>=0){const line=buf.slice(0,i);buf=buf.slice(i+1);let m;try{m=JSON.parse(line);}catch(_){continue;}
        if(m.t==='open'){const c=uk46Conn({onConnect(){},onData:b=>out(m.sid,b),onEnd:()=>out(m.sid,null,true),onClose(){S.delete(m.sid);},onDrain(){}});S.set(m.sid,c);UK48_GB.n++;}
        else if(m.t==='in'){const c=S.get(m.sid);if(c)c.write(Uint8Array.from(atob(m.b64||''),x=>x.charCodeAt(0)));}
        else if(m.t==='close'){const c=S.get(m.sid);if(c)try{c.destroy();}catch(_){}S.delete(m.sid);}}}
  }catch(_){}
  finally{UK48_GB.on=false;S.clear();if(!denied&&typeof BRIDGE_INFO!=='undefined'&&BRIDGE_INFO)setTimeout(uk48HostGlassbox,3000);}
}
