/* ═══════════════════ PASS 46 — UNKERNEL: a real Linux in a tab, and GlassBox reachable from inside it ═══════════════════
   unkernel (github.com/pithings/unkernel, MIT, Pooya Parsa) is Linux 7 compiled to WebAssembly with a real MMU; it boots Alpine or
   Debian (unmodified aarch64 binaries) in the page. Here it gets a tab with terminals, a persistent disk, the internet through a
   Wisp relay, and one host name that belongs to GlassBox:  http://glassbox/  — answered by this page (unkernel's fetchRoutes), so
   anything inside Linux can use GlassBox:
     · http://glassbox/v1        an OpenAI-compatible endpoint: every GlassBox model, Auto · free included (Codex, OpenCode, Kimi…)
     · http://glassbox/v1/messages  Anthropic's shape, so Claude Code can run on GlassBox models too (ANTHROPIC_BASE_URL)
     · http://glassbox/api/mcp   an MCP server with GlassBox's tools (claude mcp add --transport http glassbox http://glassbox/api/mcp)
     · `glassbox` (a shell command written at boot): open sections, ask models, list and run tools, read and write files, skills
   Every tool call from inside Linux goes through the same approval gate as the app's own agents (toolInvoke → trust42).
   The CLIs installed in it (Claude Code, Codex, Gemini, Kimi, OpenCode, Qwen) appear as models in every model list
   (unkernel/claude …): a chat or an agent can be answered by Claude Code running in this Linux. */
const UK46_VER='0.2.0-261127-3b71fa5';
const UK46_SDK='https://cdn.jsdelivr.net/npm/unkernel@'+UK46_VER+'/dist/web.mjs';
const UK46_MIRROR='https://mirror.unkernel.dev/github/pithings/unkernel/releases/download/v'+UK46_VER+'/';
const UK46_DISTROS={alpine:{file:'alpine.erofs',label:'Alpine 3.24 · 4 MB'},debian:{file:'debian.erofs',label:'Debian 13 · 78 MB (best for Node CLIs)'}};
const UK46_RELAY='wss://wisp.unkernel.dev:6680/';
const UK46_HOST='glassbox';
/* The CLIs it knows: how to install each, and how to run it once with a prompt (non-interactive). */
const UK46_CLIS={
  claude:{label:'Claude Code',pkg:'@anthropic-ai/claude-code',bin:'claude',run:p=>['claude',['-p',p]]},
  codex:{label:'Codex',pkg:'@openai/codex',bin:'codex',run:p=>['codex',['exec','--skip-git-repo-check',p]]},
  gemini:{label:'Gemini CLI',pkg:'@google/gemini-cli',bin:'gemini',run:p=>['gemini',['-p',p]]},
  kimi:{label:'Kimi Code',pkg:'@moonshot-ai/kimi-code',bin:'kimi',run:p=>['kimi',['-p',p]]},
  opencode:{label:'OpenCode',pkg:'opencode-ai',bin:'opencode',run:p=>['opencode',['run',p]]},
  qwen:{label:'Qwen Code',pkg:'@qwen-code/qwen-code',bin:'qwen',run:p=>['qwen',['-p',p]]},
};
let UK46=Object.assign({distro:'debian',net:'relay',relay:'',memoryMiB:1024,persist:true,clis:[]},store.get('uk46',{}));
const saveUk46=()=>store.set('uk46',UK46);
const UK={mod:null,vm:null,state:'off',msg:'',err:'',busy:false,terms:[],cur:-1,mem:null,log:[]};
/* PURE. Can this browser run it? JSPI (WebAssembly.Suspending) is the requirement: Chrome/Edge 137+, Firefox 153+, Safari 27+. */
function uk46Support(W){
  const w=W||(typeof window!=='undefined'?window:{});
  const ok=!!(w.WebAssembly&&typeof w.WebAssembly.Suspending==='function');
  return{ok,why:ok?'':'This browser has no JSPI (WebAssembly.Suspending). unkernel needs Chrome or Edge 137+, Firefox 153+, or Safari 27+ (iOS 27).'};
}
/* PURE. The `glassbox` command written into Linux at boot. */
function uk46Script(){
  return '#!/bin/sh\n# glassbox — reach GlassBox Jet from inside this Linux (answered by the page; no network needed)\n'+
    'H=http://'+UK46_HOST+'\nreq(){ if command -v curl >/dev/null 2>&1; then curl -fsS -X "$1" -H "content-type: application/json" ${3:+--data-binary "$3"} "$H$2"; '+
    'else wget -qO- ${3:+--header=content-type:application/json --post-data="$3"} "$H$2"; fi; }\n'+
    'j(){ printf %s "$1" | sed \'s/\\\\/\\\\\\\\/g; s/"/\\\\"/g\' | awk \'BEGIN{ORS="\\\\n"}{print}\' | sed \'s/\\\\n$//\'; }\n'+
    'case "$1" in\n'+
    '  ""|help|-h|--help) req GET /api/help ;;\n'+
    '  tabs) req GET /api/tabs ;;\n'+
    '  open) req POST /api/open "{\\"tab\\":\\"$(j "$2")\\"}" ;;\n'+
    '  ask) shift; M=""; if [ "$1" = "-m" ]; then M="$2"; shift 2; fi; req POST /api/ask "{\\"model\\":\\"$(j "$M")\\",\\"prompt\\":\\"$(j "$*")\\"}" ;;\n'+
    '  models) req GET /v1/models ;;\n'+
    '  tools) req GET /api/tools ;;\n'+
    '  tool) req POST /api/tool "{\\"name\\":\\"$(j "$2")\\",\\"args\\":${3:-{\\}}}" ;;\n'+
    '  files) req GET /api/files ;;\n'+
    '  get) req GET "/api/file?path=$2" ;;\n'+
    '  put) C=$(cat "${3:-/dev/stdin}"); req POST /api/file "{\\"path\\":\\"$(j "$2")\\",\\"content\\":\\"$(j "$C")\\"}" ;;\n'+
    '  skills) req GET /api/skills ;;\n'+
    '  *) echo "unknown: $1 — try: glassbox help" >&2; exit 2 ;;\nesac\n';
}
/* PURE. One chat prompt for a CLI that takes a single message: the conversation flattened, newest last. */
function uk46Prompt(messages){
  const txt=m=>typeof m.content==='string'?m.content:Array.isArray(m.content)?m.content.map(x=>x&&x.text||'').join(' '):'';
  const ms=(messages||[]).filter(m=>m&&txt(m).trim());
  if(ms.length===1)return txt(ms[0]);
  return ms.map(m=>(m.role==='system'?'[instructions]\n':m.role==='assistant'?'[you said earlier]\n':'[user]\n')+txt(m)).join('\n\n');
}
/* PURE. A GlassBox request in OpenAI's chat shape from an Anthropic Messages request (Claude Code speaks the latter). */
function uk46FromAnthropic(b){
  const sys=Array.isArray(b&&b.system)?b.system.map(x=>x.text||'').join('\n'):String(b&&b.system||'');
  const flat=c=>typeof c==='string'?c:(c||[]).map(x=>x.type==='text'?x.text:x.type==='tool_result'?'[tool result] '+(typeof x.content==='string'?x.content:JSON.stringify(x.content)):x.type==='tool_use'?'[called '+x.name+'] '+JSON.stringify(x.input):'').join('\n');
  const msgs=(sys?[{role:'system',content:sys}]:[]).concat((b&&b.messages||[]).map(m=>({role:m.role==='assistant'?'assistant':'user',content:flat(m.content)})));
  return{model:b&&b.model,messages:msgs,maxTokens:b&&b.max_tokens,temperature:b&&b.temperature,stream:!!(b&&b.stream)};
}
/* PURE. A model id a person or a CLI names: an id GlassBox knows, else Auto · free. */
function uk46Model(want,known){
  const w=String(want||'').trim();
  if(!w||/^(auto|default|glassbox)$/i.test(w))return KL45_ID;
  if((known||[]).includes(w))return w;
  return KL45_ID;
}
const UK46_JSON=(o,s)=>new Response(JSON.stringify(o),{status:s||200,headers:{'content-type':'application/json'}});
const UK46_SSE=start=>new Response(new ReadableStream({start}),{headers:{'content-type':'text/event-stream','cache-control':'no-cache'}});
function uk46Known(){return (typeof CATALOG!=='undefined'?CATALOG:[]).filter(m=>modelKind(m)==='chat').map(m=>m.id);}
/* Everything Linux can ask GlassBox for. Request in, Response out (unkernel turns it into plain HTTP for the guest). */
async function uk46Api(req){
  const u=new URL(req.url),p=u.pathname.replace(/\/+$/,'')||'/';
  const body=req.method==='POST'?await req.json().catch(()=>({})):{};
  try{
    if(p==='/'||p==='/api/help')return new Response(UK46_HELP,{headers:{'content-type':'text/plain'}});
    if(p==='/v1/models')return UK46_JSON({object:'list',data:uk46Known().filter(id=>modelRunnable(id)||id===KL45_ID).map(id=>({id,object:'model',owned_by:'glassbox'}))});
    if(p==='/v1/chat/completions')return uk46Chat(Object.assign({},body,{model:uk46Model(body.model,uk46Known())}),'openai');
    if(p==='/v1/messages')return uk46Chat(Object.assign(uk46FromAnthropic(body),{model:uk46Model(body.model,uk46Known())}),'anthropic');
    if(p==='/api/tabs')return UK46_JSON(REGISTRY.tabs.filter(t=>t.id&&!tabHidden(t.id)).map(t=>({id:t.id,name:t.text})));
    if(p==='/api/open'){const t=String(body.tab||'');if(!REGISTRY.tabs.some(x=>x.id===t))return UK46_JSON({error:'no such section: '+t},404);go(t);return UK46_JSON({ok:true,open:t});}
    if(p==='/api/ask'){const acc=await streamComplete({model:uk46Model(body.model,uk46Known()),messages:[{role:'user',content:String(body.prompt||'')}],maxTokens:body.max_tokens||1500},null,null,'unkernel:ask');
      return new Response(String(acc.content||'')+'\n',{headers:{'content-type':'text/plain','x-glassbox-model':String(acc.freeModel||acc.model||'')}});}
    if(p==='/api/tools')return UK46_JSON(toolCatalog().map(t=>({name:t.name,description:t.description,source:t.source})));
    if(p==='/api/tool'){const r=await toolInvoke(String(body.name||''),body.args||{});return UK46_JSON({result:r});}
    if(p==='/api/files')return UK46_JSON(Object.keys(WS.files||{}));
    if(p==='/api/file'&&req.method==='GET'){const f=u.searchParams.get('path')||'';return f in (WS.files||{})?new Response(String(WS.files[f])):UK46_JSON({error:'no such file'},404);}
    if(p==='/api/file'&&req.method==='POST'){const f=String(body.path||'').replace(/^\/+/,'');if(!f||/\.\./.test(f))return UK46_JSON({error:'bad path'},400);
      WS.files[f]=String(body.content||'');wsSave();try{renderStudio();}catch(_){}return UK46_JSON({ok:true,path:f});}
    if(p==='/api/skills')return UK46_JSON((typeof SKILLS!=='undefined'?SKILLS:[]).filter(s=>s.on!==false).map(s=>({name:s.name,description:s.desc||s.description||''})));
    if(p==='/api/mcp')return UK46_JSON(await uk46Mcp(body));
    return UK46_JSON({error:'not found: '+p},404);
  }catch(e){return UK46_JSON({error:String(e&&e.message||e)},500);}
}
const UK46_HELP='GlassBox, from inside this Linux (http://'+UK46_HOST+'/ is answered by the GlassBox page):\n'+
  '  glassbox tabs | open <section> | ask [-m model] <prompt> | models | tools | tool <name> <json> | files | get <path> | put <path> [file] | skills\n'+
  '  OpenAI-compatible:   OPENAI_BASE_URL=http://'+UK46_HOST+'/v1  OPENAI_API_KEY=glassbox   (model "auto" = Auto · free)\n'+
  '  Anthropic-compatible: ANTHROPIC_BASE_URL=http://'+UK46_HOST+'  ANTHROPIC_API_KEY=glassbox  (Claude Code on GlassBox models)\n'+
  '  MCP: claude mcp add --transport http glassbox http://'+UK46_HOST+'/api/mcp\n'+
  'Tool calls that change anything wait for your approval in the GlassBox window.\n';
/* One chat completion for a client inside Linux, in OpenAI's or Anthropic's shape, streamed when asked. */
async function uk46Chat(b,shape){
  const opts={model:b.model,messages:b.messages||[],maxTokens:b.maxTokens||b.max_tokens,temperature:b.temperature};
  const id='gb-'+Math.random().toString(36).slice(2,10);
  if(!b.stream){
    const acc=await streamComplete(opts,null,null,'unkernel:'+shape);
    const text=String(acc.content||''),model=String(acc.freeModel||acc.model||b.model);
    return shape==='anthropic'?UK46_JSON({id,type:'message',role:'assistant',model,content:[{type:'text',text}],stop_reason:'end_turn',usage:{input_tokens:0,output_tokens:0}})
      :UK46_JSON({id,object:'chat.completion',model,choices:[{index:0,message:{role:'assistant',content:text},finish_reason:'stop'}]});
  }
  const enc=new TextEncoder();
  return UK46_SSE(async ctl=>{
    const send=s=>ctl.enqueue(enc.encode(s));let sent=0;
    if(shape==='anthropic'){send('event: message_start\ndata: '+JSON.stringify({type:'message_start',message:{id,type:'message',role:'assistant',model:b.model,content:[],usage:{input_tokens:0,output_tokens:0}}})+'\n\n');
      send('event: content_block_start\ndata: '+JSON.stringify({type:'content_block_start',index:0,content_block:{type:'text',text:''}})+'\n\n');}
    const delta=t=>{if(!t)return;send(shape==='anthropic'?'event: content_block_delta\ndata: '+JSON.stringify({type:'content_block_delta',index:0,delta:{type:'text_delta',text:t}})+'\n\n'
      :'data: '+JSON.stringify({id,object:'chat.completion.chunk',model:b.model,choices:[{index:0,delta:{content:t},finish_reason:null}]})+'\n\n');};
    try{const acc=await streamComplete(opts,a=>{const c=String(a&&a.content||'');if(c.length>sent){delta(c.slice(sent));sent=c.length;}},null,'unkernel:'+shape);
      const c=String(acc.content||'');if(c.length>sent)delta(c.slice(sent));}
    catch(e){delta('\n[GlassBox: '+String(e&&e.message||e)+']');}
    if(shape==='anthropic'){send('event: content_block_stop\ndata: {"type":"content_block_stop","index":0}\n\n');
      send('event: message_delta\ndata: '+JSON.stringify({type:'message_delta',delta:{stop_reason:'end_turn'},usage:{output_tokens:0}})+'\n\n');
      send('event: message_stop\ndata: {"type":"message_stop"}\n\n');}
    else send('data: '+JSON.stringify({id,object:'chat.completion.chunk',model:b.model,choices:[{index:0,delta:{},finish_reason:'stop'}]})+'\n\ndata: [DONE]\n\n');
    ctl.close();
  });
}
/* PURE-ish. MCP (streamable HTTP, JSON replies): GlassBox's tools, each call through toolInvoke and its approval gate. */
/* PURE. The MCP messages answered without touching the app: who this server is, pings, and refusals. null = a tool request. */
function uk46McpQuick(m){
  const id=m&&m.id,reply=result=>({jsonrpc:'2.0',id,result}),err=(code,message)=>({jsonrpc:'2.0',id,error:{code,message}});
  if(!m||m.jsonrpc!=='2.0')return err(-32600,'not JSON-RPC 2.0');
  if(m.method==='initialize')return reply({protocolVersion:(m.params&&m.params.protocolVersion)||'2025-06-18',capabilities:{tools:{}},serverInfo:{name:'glassbox-jet',version:String(typeof APP_BUILD!=='undefined'?APP_BUILD:'46')}});
  if(m.method==='ping'||/^notifications\//.test(m.method||''))return reply({});
  if(m.method!=='tools/list'&&m.method!=='tools/call')return err(-32601,'unknown method '+m.method);
  return null;
}
async function uk46Mcp(m){
  const q=uk46McpQuick(m);if(q)return q;
  const reply=result=>({jsonrpc:'2.0',id:m.id,result}),err=(code,message)=>({jsonrpc:'2.0',id:m.id,error:{code,message}});
  if(m.method==='tools/list')return reply({tools:[{name:'glassbox_open',description:'Open a GlassBox section by id (see glassbox_sections).',inputSchema:{type:'object',properties:{tab:{type:'string'}},required:['tab']}},
      {name:'glassbox_sections',description:'List the GlassBox sections that are switched on.',inputSchema:{type:'object',properties:{}}},
      {name:'glassbox_ask',description:'Ask any GlassBox model (or "auto" for the best free one) and get its answer.',inputSchema:{type:'object',properties:{prompt:{type:'string'},model:{type:'string'}},required:['prompt']}}]
    .concat(toolCatalog().map(t=>({name:t.name,description:t.description||'',inputSchema:t.schema||{type:'object',properties:{}}})))});
  if(m.method==='tools/call'){
    const n=m.params&&m.params.name,a=(m.params&&m.params.arguments)||{};const text=t=>reply({content:[{type:'text',text:String(t)}]});
    if(n==='glassbox_sections')return text(REGISTRY.tabs.filter(t=>t.id&&!tabHidden(t.id)).map(t=>t.id+' — '+t.text).join('\n'));
    if(n==='glassbox_open'){if(!REGISTRY.tabs.some(x=>x.id===a.tab))return reply({content:[{type:'text',text:'no such section'}],isError:true});go(a.tab);return text('opened '+a.tab);}
    if(n==='glassbox_ask'){const acc=await streamComplete({model:uk46Model(a.model,uk46Known()),messages:[{role:'user',content:String(a.prompt||'')}]},null,null,'unkernel:mcp');return text(acc.content||'');}
    const r=await toolInvoke(String(n||''),a);
    return reply({content:[{type:'text',text:typeof r==='string'?r:JSON.stringify(r)}],isError:!!(r&&r.error)});
  }
  return err(-32601,'unknown method '+m.method);
}
/* ── boot, terminals, files ── */
async function uk46Boot(){
  if(UK.vm||UK.busy)return;
  const s=uk46Support();if(!s.ok){UK.err=s.why;UK.state='error';uk46Render();return;}
  UK.busy=true;UK.state='loading';UK.err='';UK.msg='Loading unkernel…';uk46Render();
  try{
    const m=UK.mod||(UK.mod=await import(UK46_SDK));
    const d=UK46_DISTROS[UK46.distro]||UK46_DISTROS.alpine;
    UK.mem=new m.MemoryFs();uk46SeedFiles();
    const inner=UK46.net==='off'?undefined:m.wispBackend(UK46.net==='own'&&UK46.relay?UK46.relay:UK46_RELAY);
    const o={distro:UK46_MIRROR+d.file,memoryMiB:+UK46.memoryMiB||1024,mounts:{'/mnt/glassbox':UK.mem},
      net:uk46Net(inner),onProgress:p=>{UK.msg=String(p&&(p.stage||p.message)||'');uk46Render();}};
    if(UK46.persist&&m.openDataDisk){try{o.disks=[await m.openDataDisk({name:'glassbox-unkernel'})];}catch(e){UK.log.push('no persistent disk: '+e.message);}}
    UK.vm=await m.createKernel(o);UK.state='on';UK.msg='';
    UK.vm.exited.then(x=>{try{UK46_ATT.ctl&&UK46_ATT.ctl.abort();}catch(_){}UK.vm=null;UK.state='off';UK.terms.forEach(t=>{try{t.x&&t.x.dispose();}catch(_){}});UK.terms=[];UK.cur=-1;UK.msg='Linux stopped ('+(x&&x.kind||'')+')';uk46Render();});
    await uk46Setup();await uk46NewTerm();uk46Detect();uk46Attach();
  }catch(e){UK.state='error';UK.err=String(e&&e.message||e);try{UK.vm&&UK.vm.stop();}catch(_){}UK.vm=null;}
  finally{UK.busy=false;uk46Render();}
}
/* What every boot writes: the glassbox command, the endpoints in the environment, GlassBox's skills where CLIs look for them. */
async function uk46Setup(){
  const sh=c=>UK.vm.exec('sh',['-c',c],{user:'root'}).catch(e=>({stderr:String(e)}));
  UK.mem.writeFile('/bin/glassbox',uk46Script(),{mode:0o755});
  await sh('ln -sf /mnt/glassbox/bin/glassbox /usr/local/bin/glassbox; chmod 755 /mnt/glassbox/bin/glassbox 2>/dev/null; '+
    'printf "%s\\n" "export GLASSBOX=http://'+UK46_HOST+'" "export OPENAI_BASE_URL=http://'+UK46_HOST+'/v1" "export GLASSBOX_MCP=http://'+UK46_HOST+'/api/mcp" > /etc/profile.d/glassbox.sh; '+
    'for h in /home/user /root; do [ -d $h ] || continue; mkdir -p $h/.agents $h/.claude; ln -sfn /mnt/glassbox/skills $h/.agents/skills; ln -sfn /mnt/glassbox/skills $h/.claude/skills; '+
    'chown -h 1000:1000 $h/.agents/skills $h/.claude/skills 2>/dev/null; done; true');
}
/* GlassBox's files in Linux at /mnt/glassbox: the Studio project (two-way) and every skill as an Agent Skills folder. */
function uk46SeedFiles(){
  const m=UK.mem;m.mkdirp('/bin');m.mkdirp('/studio');m.mkdirp('/skills');
  Object.entries(WS.files||{}).forEach(([k,v])=>{try{m.mkdirp('/studio/'+k.split('/').slice(0,-1).join('/'));m.writeFile('/studio/'+k,String(v));}catch(_){}});
  (typeof SKILLS!=='undefined'?SKILLS:[]).filter(s=>s.name&&s.body).forEach(s=>{try{const f=as46Files(s);
    Object.entries(f).forEach(([p,c])=>{m.mkdirp('/skills/'+p.split('/').slice(0,-1).join('/'));m.writeFile('/skills/'+p,c);});}catch(_){}});
  m.onChange(c=>{const p=String(c&&c.path||'');if(!p.startsWith('/studio/'))return;const k=p.slice(8);
    try{if(c.type==='remove'||c.type==='rm'){delete WS.files[k];}else if(m.exists(p)&&m.stat(p)&&!/dir/i.test(String(m.stat(p).type||''))){WS.files[k]=m.readText(p);}
      clearTimeout(uk46SeedFiles._t);uk46SeedFiles._t=setTimeout(()=>{wsSave();try{renderStudio();}catch(_){}},400);}catch(_){}});
}
async function uk46NewTerm(cmd,args){
  if(!UK.vm)return;
  await ctLoadXterm38();
  const host=$('#uk46-term');if(!host||!window.Terminal)return;
  const T=window.Terminal.Terminal||window.Terminal;
  const box=document.createElement('div');box.className='uk46-tbox';host.appendChild(box);
  const x=new T({fontSize:13,cursorBlink:true,convertEol:false,theme:{background:'#0b0d12'}});const fit=window.FitAddon?new window.FitAddon.FitAddon():null;
  if(fit)x.loadAddon(fit);x.open(box);try{fit&&fit.fit();}catch(_){}
  const pty=await UK.vm.spawn(cmd||undefined,args||[],{cols:x.cols,rows:x.rows});
  const t={x,fit,pty,box,name:cmd||'shell '+(UK.terms.length+1)};UK.terms.push(t);uk46Show(UK.terms.length-1);
  pty.output.pipeTo(new WritableStream({write:b=>x.write(b)})).catch(()=>{});
  x.onData(d=>pty.write(d));x.onResize(({cols,rows})=>{try{pty.resize(cols,rows);}catch(_){}});
  new ResizeObserver(()=>{if(box.offsetParent)try{fit&&fit.fit();}catch(_){}}).observe(box);
  pty.ended.then(()=>{x.write('\r\n[ended]\r\n');});
  uk46Tabs();return t;
}
function uk46Show(i){UK.cur=i;UK.terms.forEach((t,k)=>{t.box.style.display=k===i?'':'none';if(k===i)try{t.fit&&t.fit.fit();t.x.focus();}catch(_){}});uk46Tabs();}
function uk46Tabs(){const el=$('#uk46-tabs');if(!el)return;
  el.innerHTML=UK.terms.map((t,i)=>`<button type="button" class="chip${i===UK.cur?' on':''}" data-uk46t="${i}">${esc(t.name)}</button>`).join('')+
    (UK.vm?'<button type="button" class="chip" data-uk46t="new">＋ shell</button>':'');}
/* Which CLIs are installed — they become models. */
async function uk46Detect(){
  if(!UK.vm)return[];
  const r=await UK.vm.exec('sh',['-lc','for c in '+Object.values(UK46_CLIS).map(c=>c.bin).join(' ')+'; do command -v $c >/dev/null 2>&1 && echo $c; done']).catch(()=>({stdout:''}));
  const bins=String(r.stdout||'').split(/\s+/).filter(Boolean);
  UK46.clis=Object.keys(UK46_CLIS).filter(k=>bins.includes(UK46_CLIS[k].bin));saveUk46();uk46Models();uk46Render();return UK46.clis;
}
/* The CLIs as models in every model list. */
let UK46_MODELS=[];
function uk46Models(){
  UK46_MODELS=(UK46.clis||[]).map(k=>({id:'unkernel/'+k,name:UK46_CLIS[k].label+' · in Linux (unkernel)',_unkernel:true,context_length:200000,
    pricing:{prompt:'0',completion:'0'},top_provider:{max_completion_tokens:null},supported_parameters:['max_tokens']}));
  try{mergeCatalog();}catch(_){}
}
/* A chat answered by a CLI running in Linux: the conversation as one prompt, the CLI's output streamed as the answer. */
async function uk46CliChat(a,onUpdate,signal){
  const k=String(a.model).slice('unkernel/'.length),c=UK46_CLIS[k];if(!c)throw new Error('unknown CLI: '+k);
  if(!UK.vm){toast('Starting Linux for '+c.label+'…',3000);await uk46Boot();}
  if(!UK.vm)throw new Error('Linux could not start: '+(UK.err||'unknown'));
  const [cmd,args]=c.run(uk46Prompt(chatWithSystem(a.messages||[],a.system)));
  const acc=accInit();acc.model=a.model;const t0=performance.now();
  const pr=await UK.vm.spawn(cmd,args,{pty:false,cwd:'/home/user',user:'user',env:{TERM:'dumb',NO_COLOR:'1',GLASSBOX:'http://'+UK46_HOST,OPENAI_BASE_URL:'http://'+UK46_HOST+'/v1'}});
  if(signal)signal.addEventListener('abort',()=>{try{pr.kill('SIGTERM');}catch(_){}},{once:true});
  try{pr.stdin&&pr.stdin.getWriter().close();}catch(_){}
  const dec=new TextDecoder();let err='';
  const er=pr.stderr?new Response(pr.stderr).text().then(t=>{err=t;}):Promise.resolve();
  await pr.stdout.pipeTo(new WritableStream({write:b=>{if(!acc.ttft)acc.ttft=performance.now()-t0;acc.content+=dec.decode(b,{stream:true}).replace(/\x1b\[[0-9;?]*[A-Za-z]/g,'');onUpdate&&onUpdate(acc,false);}}));
  await er;const end=await (pr.ended||pr.exited||Promise.resolve({code:0}));
  acc.elapsed=performance.now()-t0;acc.finishReason='stop';acc.cost=0;
  if(!acc.content.trim())throw new Error(c.label+' printed nothing'+(err?': '+err.trim().slice(-300):'')+(end&&end.code?' (exit '+end.code+')':'')+' — open the Unkernel tab and run it once to sign in.');
  onUpdate&&onUpdate(acc,true);return acc;
}
/* Install a CLI from the tab: runs in a visible terminal so its sign-in and questions are answered there. */
async function uk46Install(k){
  const c=UK46_CLIS[k];if(!c)return;if(!UK.vm)await uk46Boot();if(!UK.vm)return;
  const deb=UK46.distro==='debian';
  const line=(deb?'sudo apt-get update -qq && sudo apt-get install -y -qq nodejs npm git >/dev/null':'sudo apk add -q nodejs npm git')+' && sudo npm i -g '+c.pkg+' && echo && echo "'+c.label+' installed — run: '+c.bin+'"\n';
  const t=UK.terms[UK.cur]||await uk46NewTerm();t.pty.write(line);
  setTimeout(()=>uk46Detect(),60000);
}
function uk46Render(){
  const st=$('#uk46-status');if(!st)return;
  const s=uk46Support();
  st.innerHTML=!s.ok?'<b>'+esc(s.why)+'</b>':UK.state==='on'?'<span class="localdot"></span><b>Linux is running</b> · '+esc((UK46_DISTROS[UK46.distro]||{}).label||'')+' · network '+(UK46.net==='off'?'off':'on')+(UK.msg?' · '+esc(UK.msg):'')
    +(UK46_ATT.n?' · '+UK46_ATT.n+' terminal(s) attached from this Mac':'')
    :UK.state==='loading'?'Starting… '+esc(UK.msg||''):UK.state==='error'?'<b style="color:var(--bad)">Could not start:</b> '+esc(UK.err):(UK.msg?esc(UK.msg)+' · ':'')+'Stopped. Boots in about a second after a first download of ~15 MB.';
  const b=$('#uk46-boot');if(b){b.textContent=UK.state==='on'?'Power off':'Start Linux';b.disabled=UK.busy||!s.ok;}
  const cl=$('#uk46-clis');if(cl)cl.innerHTML=Object.entries(UK46_CLIS).map(([k,c])=>`<button type="button" class="btn small ${UK46.clis.includes(k)?'ghost':''}" data-uk46i="${k}">${UK46.clis.includes(k)?'✓ '+esc(c.label)+' · a model now':'Install '+esc(c.label)}</button>`).join('');
  uk46Tabs();
}
function initUk46(){
  const v=$('#view-unkernel');if(!v||v._uk)return;v._uk=1;
  const form=$('#uk46-form');
  if(form){form.querySelector('[name=distro]').value=UK46.distro;form.querySelector('[name=net]').value=UK46.net;form.querySelector('[name=relay]').value=UK46.relay||'';
    form.querySelector('[name=mem]').value=UK46.memoryMiB;form.querySelector('[name=persist]').checked=UK46.persist!==false;
    form.onchange=()=>{UK46.distro=form.querySelector('[name=distro]').value;UK46.net=form.querySelector('[name=net]').value;UK46.relay=form.querySelector('[name=relay]').value.trim();
      UK46.memoryMiB=Math.max(256,Math.min(4096,+form.querySelector('[name=mem]').value||1024));UK46.persist=form.querySelector('[name=persist]').checked;saveUk46();};}
  v.addEventListener('click',async e=>{
    const t=e.target.closest('[data-uk46t]');if(t){if(t.dataset.uk46t==='new')await uk46NewTerm();else uk46Show(+t.dataset.uk46t);return;}
    const i=e.target.closest('[data-uk46i]');if(i)return uk46Install(i.dataset.uk46i);
    if(e.target.closest('#uk46-boot')){if(UK.vm){try{UK.terms[UK.cur]&&UK.terms[UK.cur].pty.write('sudo poweroff\n');setTimeout(()=>{try{UK.vm&&UK.vm.stop();}catch(_){}},4000);}catch(_){}}else uk46Boot();}
    if(e.target.closest('#uk46-detect'))uk46Detect();
  });
  uk46Models();uk46Render();
}
/* Terminals on this machine attached through the bridge (`node glassbox-bridge.mjs attach` in Ghostty, Warp, Terminal…):
   the bridge hands each one to this page, which gives it a shell of its own in Linux. */
const UK46_ATT={on:false,n:0};
async function uk46Attach(){
  if(UK46_ATT.on||!UK.vm||typeof BRIDGE_INFO==='undefined'||!BRIDGE_INFO||BRIDGE_KIND!=='local')return;
  UK46_ATT.on=true;const base=bridgeBase(),H={'Content-Type':'application/json','X-GlassBox-Token':BRIDGE_TOKEN};const S=new Map();
  const out=(sid,b,end)=>fetch(base+'/uk/host/out',{method:'POST',headers:H,body:JSON.stringify({sid,b64:b?uk46B64(b):'',end:!!end}),signal:deadline(DL_LOCAL)}).catch(()=>{});
  try{
    UK46_ATT.ctl=new AbortController();
    const r=await fetch(base+'/uk/host',{headers:{'X-GlassBox-Token':BRIDGE_TOKEN},signal:UK46_ATT.ctl.signal});
    if(!r.ok)throw new Error('HTTP '+r.status);
    const rd=r.body.getReader(),dec=new TextDecoder();let buf='';
    for(;;){const {value,done}=await rd.read();if(done||!UK.vm)break;buf+=dec.decode(value,{stream:true});let i;
      while((i=buf.indexOf('\n'))>=0){const line=buf.slice(0,i);buf=buf.slice(i+1);let m;try{m=JSON.parse(line);}catch(_){continue;}
        if(m.t==='open'){const pty=await UK.vm.spawn(undefined,[],{cols:m.cols,rows:m.rows});S.set(m.sid,pty);UK46_ATT.n++;uk46Render();
          let q=[],t=null;const flush=()=>{t=null;const n=q.reduce((a,b)=>a+b.length,0),all=new Uint8Array(n);let o=0;q.forEach(b=>{all.set(b,o);o+=b.length;});q=[];if(n)out(m.sid,all);};
          pty.output.pipeTo(new WritableStream({write:b=>{q.push(b);if(!t)t=setTimeout(flush,15);}})).catch(()=>{});
          pty.ended.then(()=>{flush();out(m.sid,null,true);S.delete(m.sid);UK46_ATT.n--;uk46Render();});}
        else if(m.t==='in'){const p=S.get(m.sid);if(p)p.write(Uint8Array.from(atob(m.b64||''),c=>c.charCodeAt(0)));}
        else if(m.t==='resize'){const p=S.get(m.sid);if(p)try{p.resize(m.cols,m.rows);}catch(_){}}
        else if(m.t==='close'){const p=S.get(m.sid);if(p)try{p.close();}catch(_){}}}}
  }catch(_){}
  finally{UK46_ATT.on=false;S.forEach(p=>{try{p.close();}catch(_){}});if(UK.vm)setTimeout(uk46Attach,3000);}
}
const uk46B64=b=>{let s='';for(let i=0;i<b.length;i+=0x8000)s+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(s);};
/* The guest's network: the name `glassbox` is this page, everything else goes out through the relay (or nowhere when the
   internet is off). unkernel's own fetchRoutes answers GET only, and MCP, chat and `glassbox ask` need POST with a body, so
   this is a small HTTP/1.1 server on the connection itself: one request per connection, the reply streamed (chunked). */
const UK46_IP='198.51.100.46';
/* PURE. Is a name the guest looks up this page? (`glassbox`, or `glassbox.<search domain>` from the guest's resolver) */
function uk46IsMine(n){return new RegExp('^'+UK46_HOST+'(\\.|$)','i').test(String(n||''));}   // a documentation-only address: nothing real lives there
function uk46Net(inner){
  const mine=uk46IsMine;
  return{
    lookup(name){if(mine(name))return Promise.resolve([UK46_IP]);
      return inner?inner.lookup(name):Promise.reject(Object.assign(new Error('ENOTFOUND '+name),{code:'ENOTFOUND'}));},
    connect(addr,ev){
      if(addr&&addr.host===UK46_IP)return uk46Conn(ev);
      if(inner)return inner.connect(addr,ev);
      setTimeout(()=>ev.onClose(Object.assign(new Error('the internet is off for this Linux'),{code:'ECONNREFUSED'})),0);
      return{write(){},end(){},destroy(){},pause(){},resume(){},buffered:0};
    },
    close(){try{inner&&inner.close&&inner.close();}catch(_){}}
  };
}
/* PURE. One HTTP/1.1 request from the bytes so far: null until it is complete; `cont` when the client waits for 100 Continue. */
function uk46ParseReq(buf){
  const s=new TextDecoder('latin1').decode(buf);const i=s.indexOf('\r\n\r\n');if(i<0)return null;
  const lines=s.slice(0,i).split('\r\n'),[method,target]=lines[0].split(' ');const h={};
  lines.slice(1).forEach(l=>{const k=l.indexOf(':');if(k>0)h[l.slice(0,k).trim().toLowerCase()]=l.slice(k+1).trim();});
  const start=i+4;
  if(/chunked/i.test(h['transfer-encoding']||'')){
    const parts=[];let p=start;
    for(;;){const e=s.indexOf('\r\n',p);if(e<0)return{wait:true,cont:/100-continue/i.test(h.expect||'')};const n=parseInt(s.slice(p,e),16);if(isNaN(n))return{bad:true};
      if(n===0){if(s.indexOf('\r\n',e+2)<0&&s.length<e+4)return{wait:true};return{method,target,h,body:new Uint8Array(parts.reduce((a,b)=>a.concat(Array.from(b)),[])),used:e+4};}
      if(buf.length<e+2+n+2)return{wait:true};parts.push(buf.subarray(e+2,e+2+n));p=e+2+n+2;}
  }
  const len=+(h['content-length']||0);if(buf.length<start+len)return{wait:true,cont:/100-continue/i.test(h.expect||'')&&buf.length===start};
  return{method,target,h,body:buf.slice(start,start+len),used:start+len};
}
function uk46Conn(ev){
  let buf=new Uint8Array(0),done=false,contSent=false;const enc=new TextEncoder();
  const send=x=>{if(!done)ev.onData(typeof x==='string'?enc.encode(x):x);};
  const finish=()=>{if(done)return;done=true;ev.onEnd();ev.onClose(null);};
  const go=async()=>{
    const r=uk46ParseReq(buf);if(!r)return;
    if(r.bad){send('HTTP/1.1 400 Bad Request\r\nContent-Length: 0\r\nConnection: close\r\n\r\n');return finish();}
    if(r.wait){if(r.cont&&!contSent){contSent=true;send('HTTP/1.1 100 Continue\r\n\r\n');}return;}
    buf=new Uint8Array(0);
    let res;try{res=await uk46Api(new Request('http://'+UK46_HOST+(String(r.target||'/').replace(/^https?:\/\/[^/]+/i,'')||'/'),
      {method:r.method,headers:{'content-type':r.h['content-type']||'application/json'},body:/^(GET|HEAD)$/i.test(r.method)?undefined:r.body}));}
    catch(e){res=new Response(String(e&&e.message||e),{status:500});}
    send('HTTP/1.1 '+res.status+' '+(res.statusText||'OK')+'\r\nContent-Type: '+(res.headers.get('content-type')||'text/plain')+
      (res.headers.get('x-glassbox-model')?'\r\nX-GlassBox-Model: '+res.headers.get('x-glassbox-model'):'')+'\r\nTransfer-Encoding: chunked\r\nConnection: close\r\n\r\n');
    if(res.body&&!/^HEAD$/i.test(r.method)){const rd=res.body.getReader();
      for(;;){const {value,done:d}=await rd.read();if(d)break;if(value&&value.length){send(value.length.toString(16)+'\r\n');send(value);send('\r\n');}}}
    send('0\r\n\r\n');finish();
  };
  queueMicrotask(()=>ev.onConnect());
  return{write(d){if(done)return;const n=new Uint8Array(buf.length+d.length);n.set(buf);n.set(d,buf.length);buf=n;go().catch(()=>finish());},
    end(){},destroy(){done=true;},pause(){},resume(){},buffered:0};
}
