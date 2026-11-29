/* ═══════════════════ PASS 48 — free web for every model, no key ═══════════════════
   The owner's minicpm5 had "Web on" and nothing to search with: OpenRouter's web plugin never applies
   to a local model, and read_web_page needs an address it already knows. These tools are keyless and
   answer browsers (measured 29 Nov 2026):
   - web_search: Jina Reader (r.jina.ai) renders DuckDuckGo's HTML results page as Markdown; Bing through
     the same reader is the second source, Wikipedia's API (CORS *) the last. s.jina.ai needs a key, so
     it is not used.
   - read_web_page: the whole page is fetched once and cached, then handed out in parts (`start`), so a
     long page is read completely instead of being cut at 30k characters.
   - find_in_page: grep over the cached page, with context lines.
   Results are tool output like any other: gated, injection-scanned, untrusted for the trifecta guard.
   Clicking, signing in and forms need a real browser: Connect → Playwright (through the bridge). */
const WEB48={part:12000,cacheMax:12,cache:new Map(),search:new Map()};

/* PURE. DuckDuckGo result links point at duckduckgo.com/l/?uddg=<real url>; ads at /y.js. */
function web48Unwrap(href){
  const s=String(href||'');
  let u;try{u=new URL(s);}catch(_){return '';}
  if(/duckduckgo\.com$/.test(u.hostname)&&u.pathname==='/l/'){const r=u.searchParams.get('uddg');return r||'';}
  if(/duckduckgo\.com$/.test(u.hostname))return '';                 // ads and internal links
  if(/bing\.com$/.test(u.hostname)&&u.pathname==='/ck/a'){
    const a=u.searchParams.get('u')||'';
    if(!a.startsWith('a1'))return '';
    try{return atob(a.slice(2).replace(/-/g,'+').replace(/_/g,'/'));}catch(_){return '';}
  }
  if(/bing\.com$|microsoft\.com$/.test(u.hostname))return '';
  return /^https?:$/.test(u.protocol)?s:'';
}
const web48Plain=t=>String(t||'').replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1')
  .replace(/\*\*\*\*/g,' ').replace(/\*\*/g,'').replace(/\s+/g,' ').trim();
/* PURE. Parse a reader-rendered results page (DuckDuckGo or Bing): every "## [Title](link)" heading is a
   result; the snippet is the first following line that is real text rather than an icon or a URL line. */
function web48ParseResults(md,n){
  const lines=String(md||'').split('\n'),out=[],seen=new Set();
  for(let i=0;i<lines.length&&out.length<(n||8);i++){
    const m=lines[i].match(/^##\s+\[(.+?)\]\((https?:\/\/[^)\s]+)\)\s*$/);
    if(!m)continue;
    const url=web48Unwrap(m[2]);
    if(!url||seen.has(url))continue;
    let snip='';
    for(let j=i+1;j<lines.length&&j<i+8;j++){
      if(/^##\s/.test(lines[j]))break;
      const t=web48Plain(lines[j]);
      if(t.length<40)continue;                                         // icon/URL lines, blanks
      if(/^(\d+\.\s+)?[\w.-]+\.[a-z]{2,}(\s|\/|›|$)/i.test(t)&&t.length<120&&!/\s\w+\s\w+\s\w+\s/.test(t.replace(/›/g,'')))continue;
      snip=t;break;
    }
    seen.add(url);
    out.push({title:web48Plain(m[1]),url,snippet:snip.slice(0,300)});
  }
  return out;
}
/* PURE. One line per result, numbered, so a small model can cite [2] and pass the url on. */
function web48Format(q,res,src){
  if(!res.length)return 'No results for "'+q+'" ('+src+'). Try other words.';
  return 'Results for "'+q+'" ('+src+'):\n\n'+res.map((r,i)=>(i+1)+'. '+r.title+'\n   '+r.url+(r.snippet?'\n   '+r.snippet:'')).join('\n\n')+
    '\n\nRead one with read_web_page {"url":"…"}.';
}
async function web48Reader(url,ms){
  const r=await fetch('https://r.jina.ai/'+url,{headers:{'X-Return-Format':'markdown'},signal:AbortSignal.timeout(ms||25000)});
  if(!r.ok)throw new Error('reader answered HTTP '+r.status+(r.status===429?' (free rate limit; wait a minute)':''));
  return r.text();
}
async function web48Search(args){
  const q=String((args||{}).query||(args||{}).q||'').trim();
  if(!q)throw new Error('web_search needs {"query":"…"}');
  const n=Math.max(1,Math.min(15,+(args||{}).n||8)),key=q.toLowerCase()+'|'+n;
  if(WEB48.search.has(key))return WEB48.search.get(key);
  const tried=[];
  const sources=[
    ['DuckDuckGo',async()=>web48ParseResults(await web48Reader('https://html.duckduckgo.com/html/?q='+encodeURIComponent(q)),n)],
    ['Bing',async()=>web48ParseResults(await web48Reader('https://www.bing.com/search?q='+encodeURIComponent(q)),n)],
    ['Wikipedia',async()=>{
      const r=await fetch('https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srlimit='+n+'&srsearch='+encodeURIComponent(q),{signal:AbortSignal.timeout(15000)});
      if(!r.ok)throw new Error('HTTP '+r.status);
      const j=await r.json();
      return((j.query||{}).search||[]).map(s=>({title:s.title,url:'https://en.wikipedia.org/wiki/'+encodeURIComponent(s.title.replace(/ /g,'_')),
        snippet:String(s.snippet||'').replace(/<[^>]+>/g,'').replace(/&quot;/g,'"').replace(/&amp;/g,'&').slice(0,300)}));}]];
  for(const[name,fn]of sources){
    try{const res=await fn();if(res.length){const txt=web48Format(q,res,name);WEB48.search.set(key,txt);
      if(WEB48.search.size>40)WEB48.search.delete(WEB48.search.keys().next().value);return txt;}
      tried.push(name+': no results');}
    catch(e){tried.push(name+': '+(e.message||e));}
  }
  throw new Error('every free search source failed ('+tried.join('; ')+')');
}
/* Whole page, cached (LRU). */
async function web48Page(url){
  if(!readerUrlOk(url))throw new Error('only public http(s) addresses can be read — local and private ones stay on this machine');
  const u=String(url).trim();
  if(WEB48.cache.has(u)){const t=WEB48.cache.get(u);WEB48.cache.delete(u);WEB48.cache.set(u,t);return t;}
  const t=await web48Reader(u);
  WEB48.cache.set(u,t);
  while(WEB48.cache.size>WEB48.cacheMax)WEB48.cache.delete(WEB48.cache.keys().next().value);
  return t;
}
/* PURE. One part of a long text, cut at a line break near the end so a sentence is not split, with a
   footer saying exactly where to continue. */
function web48Slice(t,start,part){
  const len=t.length,s=Math.max(0,Math.min(len,Math.floor(+start||0))),p=part||WEB48.part;
  let e=Math.min(len,s+p);
  if(e<len){const nl=t.lastIndexOf('\n',e);if(nl>s+p*0.6)e=nl+1;}
  const body=t.slice(s,e);
  return (s?'[characters '+s+'–'+e+' of '+len+']\n':'')+body+
    (e<len?'\n\n[page continues: '+(len-e)+' more characters. Next part: read_web_page {"url":"…","start":'+e+'}, or find_in_page to jump to what you need]':
      (s?'\n\n[end of page]':''));
}
async function web48Read(args){
  const a=args||{};
  if(a.find||a.pattern)return web48Find({url:a.url,pattern:a.find||a.pattern});
  return web48Slice(await web48Page(a.url),a.start,WEB48.part);
}
/* PURE. Lines matching a pattern (regex if it parses, else plain words, case-insensitive), with context. */
function web48Grep(t,pattern,ctx,max){
  const lines=String(t||'').split('\n'),c=Math.max(0,Math.min(5,ctx==null?1:+ctx)),cap=max||20;
  let re;try{re=new RegExp(pattern,'i');}catch(_){re=new RegExp(String(pattern).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i');}
  const hits=[];let off=0;const offs=lines.map(l=>{const o=off;off+=l.length+1;return o;});
  for(let i=0;i<lines.length&&hits.length<cap;i++){
    if(!re.test(lines[i]))continue;
    const a=Math.max(0,i-c),b=Math.min(lines.length-1,i+c);
    hits.push('@'+offs[a]+'\n'+lines.slice(a,b+1).join('\n'));
  }
  return hits;
}
async function web48Find(args){
  const a=args||{},pat=String(a.pattern||a.query||a.find||'').trim();
  if(!pat)throw new Error('find_in_page needs {"url":"…","pattern":"…"}');
  const t=await web48Page(a.url),hits=web48Grep(t,pat,a.context,20);
  if(!hits.length)return 'No line of '+a.url+' matches "'+pat+'" ('+t.length+' characters searched). Try fewer or other words.';
  return hits.length+' match'+(hits.length>1?'es':'')+' for "'+pat+'" in '+a.url+' (the @number is where read_web_page start= opens it):\n\n'+hits.join('\n---\n');
}
function web48Tools(){
  return[
    {name:'web_search',source:'web48',description:'Search the web for free (no key). Returns numbered results with title, link and snippet. '+
      'Input: {"query":"…","n":8}.',schema:{type:'object',properties:{query:{type:'string'},n:{type:'integer'}},required:['query']}},
    {name:'read_web_page',source:'web48',description:'Read a public web page as clean Markdown. Long pages come in parts: the footer gives the next "start". '+
      'Input: {"url":"https://…","start":0}.',schema:{type:'object',properties:{url:{type:'string'},start:{type:'integer'}},required:['url']}},
    {name:'find_in_page',source:'web48',description:'Search inside a web page for words or a regex and get each matching line with context (like grep). '+
      'Input: {"url":"https://…","pattern":"…"}.',schema:{type:'object',properties:{url:{type:'string'},pattern:{type:'string'},context:{type:'integer'}},required:['url','pattern']}}];
}
async function web48Call(name,args){
  if(name==='web_search')return web48Search(args);
  if(name==='find_in_page')return web48Find(args);
  return web48Read(args);
}
