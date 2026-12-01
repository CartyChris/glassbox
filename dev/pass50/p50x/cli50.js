/* ═══════════════════ PASS 50 — the glassbox command, nicer in a terminal ═══════════════════
   Inside Linux (and from a terminal on the computer, through the bridge: `node glassbox-bridge.mjs ask …`):
   · `glassbox ask` streams the answer as it is written, takes text piped in (`cat notes.md | glassbox ask "summarise"`) and
     sends the prompt as the raw body, so no shell-side JSON escaping can break on quotes, tabs or newlines;
   · `glassbox chat` keeps a conversation (the page holds its turns, 20 sessions, 40 turns each);
   · `glassbox status` says which model, safety level and Linux this is;
   · lists (models, tabs, tools, files, skills) are one item per line unless --json; errors exit non-zero with the reason. */
const UK50_SESS=new Map();
/* PURE. A session's turns after an answer: newest last, at most 40; the map keeps the 20 most recently used. */
function uk50Keep(map,sid,msgs,answer){
  if(!sid)return map;
  const h=msgs.concat([{role:'assistant',content:String(answer||'')}]).slice(-40);
  map.delete(sid);map.set(sid,h);
  while(map.size>20)map.delete(map.keys().next().value);
  return map;
}
function uk50Status(){
  const lvl=typeof safe50Level==='function'?safe50Level(safe50Now()):'',L=typeof SAFE50_LEVELS!=='undefined'&&SAFE50_LEVELS[lvl];
  let pm='';try{pm=primaryModel();}catch(_){}
  return['GlassBox Jet · build '+(typeof APP_BUILD!=='undefined'?APP_BUILD:'?'),
    'model    '+(pm||'auto')+'   (the top-right choice; glassbox ask -m <id> picks another — glassbox models lists them)',
    'safety   '+(L?L.label:'Custom')+(lvl==='open'?' — tools run without asking':lvl==='locked'?' — every tool call waits for you':' — changes wait for your approval in the GlassBox window'),
    'linux    '+(UK.vm?(UK.cores||1)+(UK.cores>1?' cores':' core')+' · '+UK46.distro+' · internet '+(UK46.net==='off'?'off':'on')+(UK.diskShared?' · disk not saved (another tab has it)':''):'not running in this tab'),
    'studio   '+Object.keys(WS.files||{}).length+' file(s)'];
}
/* Requests the pass-50 command makes; anything else falls through to uk46Api's own routes. */
async function uk50Api(p,u,req,body,raw,ct){
  const q=u.searchParams,text=q.get('fmt')==='text',plain=/text\/plain/i.test(ct||'');
  const lines=a=>new Response(a.join('\n')+(a.length?'\n':''),{headers:{'content-type':'text/plain; charset=utf-8'}});
  const one=s=>String(s||'').split('\n')[0].replace(/\s+/g,' ').trim();
  if(p==='/api/status')return lines(uk50Status());
  if(text&&p==='/v1/models')return lines(uk46Known().filter(id=>modelRunnable(id)||id===KL45_ID));
  if(text&&p==='/api/tabs')return lines(REGISTRY.tabs.filter(t=>t.id&&!tabHidden(t.id)).map(t=>t.id.padEnd(14)+' '+one(t.text)));
  if(text&&p==='/api/tools')return lines(toolCatalog().map(t=>t.name+'  — '+one(t.description).slice(0,100)));
  if(text&&p==='/api/files')return lines(Object.keys(WS.files||{}));
  if(text&&p==='/api/skills')return lines((typeof SKILLS!=='undefined'?SKILLS:[]).filter(s=>s.on!==false).map(s=>s.name+'  — '+one(s.desc||s.description).slice(0,100)));
  if(p==='/api/file'&&req.method==='POST'&&plain){
    const f=String(q.get('path')||'').replace(/^\/+/,'');
    if(!f||/(^|\/)\.\.(\/|$)/.test(f))return new Response('glassbox: give a path inside the project, like src/app.js\n',{status:400});
    WS.files[f]=raw;wsSave();try{renderStudio();}catch(_){}return lines(['saved '+f+' ('+raw.length+' characters)']);
  }
  if(p==='/api/ask'){
    const prompt=plain?raw:String(body.prompt||'');
    if(!prompt.trim())return new Response('glassbox: say what to ask — glassbox ask "your question"  (or pipe text in)\n',{status:400,headers:{'content-type':'text/plain'}});
    const model=uk46Model(q.get('model')||body.model,uk46Known());
    const sid=String(q.get('session')||body.session||'').slice(0,64);
    const msgs=(sid&&UK50_SESS.get(sid)||[]).concat([{role:'user',content:prompt}]);
    const opts={model,messages:msgs,maxTokens:+q.get('max_tokens')||+body.max_tokens||4000};
    if(!(q.get('stream')==='1'||body.stream===true)){
      const acc=await streamComplete(opts,null,null,'unkernel:ask');uk50Keep(UK50_SESS,sid,msgs,acc.content);
      return new Response(String(acc.content||'')+'\n',{headers:{'content-type':'text/plain; charset=utf-8','x-glassbox-model':String(acc.freeModel||acc.model||'')}});
    }
    const enc=new TextEncoder();
    return new Response(new ReadableStream({async start(ctl){
      let sent=0;const put=s=>{try{ctl.enqueue(enc.encode(s));}catch(_){}};
      try{const acc=await streamComplete(opts,a=>{const c=String(a&&a.content||'');if(c.length>sent){put(c.slice(sent));sent=c.length;}},null,'unkernel:ask');
        const c=String(acc.content||'');if(c.length>sent)put(c.slice(sent));uk50Keep(UK50_SESS,sid,msgs,c);put('\n');}
      catch(e){put((sent?'\n':'')+'[GlassBox: '+String(e&&e.message||e)+']\n');}
      try{ctl.close();}catch(_){}}}),{headers:{'content-type':'text/plain; charset=utf-8'}});
  }
  return null;
}
const UK50_HELP='glassbox — GlassBox Jet from this shell\n\n'+
  '  glassbox ask [-m model] <question>     answer streams as it is written; pipe text in:  cat notes.md | glassbox ask "summarise"\n'+
  '  glassbox chat [-m model]               a conversation; an empty line or /exit leaves\n'+
  '  glassbox status                        model, safety level, Linux, project\n'+
  '  glassbox models | tabs | tools | files | skills     one per line (add --json for JSON)\n'+
  '  glassbox open <section>                move the GlassBox window (glassbox tabs lists sections)\n'+
  '  glassbox tool <name> \'{"arg":"value"}\'  run a GlassBox tool — changes wait for your approval there\n'+
  '  glassbox get <path>  |  glassbox put <path> [file]   read or write a Studio file (put also takes a pipe)\n\n'+
  '  OpenAI-compatible:    OPENAI_BASE_URL=http://glassbox/v1  OPENAI_API_KEY=glassbox   (model "auto" = Auto · free)\n'+
  '  Anthropic-compatible: ANTHROPIC_BASE_URL=http://glassbox  ANTHROPIC_API_KEY=glassbox  (Claude Code on GlassBox models)\n'+
  '  MCP: claude mcp add --transport http glassbox http://glassbox/api/mcp\n\n'+
  'On the computer itself the same commands work through the bridge:  node glassbox-bridge.mjs ask "…"  (node glassbox-bridge.mjs help)\n';
