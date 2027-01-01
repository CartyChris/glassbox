/* ═══════════════════ PASS 71 · Create: the editor, the canvases and the media library ═══════════════════ */

/* ── saving files: one way to name them, one way to make them ── */
const AS71_EXT={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif','image/avif':'avif','image/svg+xml':'svg','video/mp4':'mp4','video/webm':'webm',
  'video/quicktime':'mov','audio/mpeg':'mp3','audio/mp4':'m4a','audio/wav':'wav','audio/ogg':'ogg','model/gltf-binary':'glb','application/pdf':'pdf','application/zip':'zip','application/json':'json'};
/* PURE. A file name that says what the file is: the picture's own type decides the ending. */
function as71Name(name,data){
  const s=String(data||''),mime=(/^data:([^;,]+)/i.exec(s)||[])[1]||(/^\s*(<\?xml[^>]*>\s*)?<svg[\s>]/i.test(s)?'image/svg+xml':''),ext=AS71_EXT[mime.toLowerCase()]||'';
  const base=String(name||'').replace(/[\\/:*?"<>|\u0000-\u001f]+/g,' ').replace(/\s+/g,' ').trim().slice(0,80).replace(/^\.+/,'')||'picture';
  const has=(/\.([a-z0-9]{2,5})$/i.exec(base)||[])[1];
  if(!ext)return has?base:base+'.bin';
  if(has&&(has.toLowerCase()===ext||(ext==='jpg'&&/^jpeg$/i.test(has))))return base;
  return (has&&Object.values(AS71_EXT).includes(has.toLowerCase())?base.slice(0,-has.length-1):base)+'.'+ext;
}
/* PURE. A data address as bytes. A large one works as a file where a data: link does not. */
function as71Blob(url){
  const m=/^data:([^,]*),([\s\S]*)$/i.exec(String(url||''));if(!m)return new Blob([String(url||'')],{type:'image/svg+xml'});
  const type=m[1].replace(/;base64$/i,'')||'application/octet-stream';
  if(!/;base64$/i.test(m[1]))return new Blob([decodeURIComponent(m[2])],{type});
  const b=atob(m[2]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
  return new Blob([u],{type});
}
const as71Body=b=>b&&(b.dataUrl||b.svg)||'';
const as71Far=d=>/^(https?|blob):/i.test(d);   // some models answer with a picture's address instead of the picture
function as71Save(rec,body){const d=as71Body(body);if(!d)return toast('That file is missing from this browser',2600);
  if(as71Far(d)){const a=document.createElement('a');a.href=d;a.target='_blank';a.rel='noopener';a.download=String(rec&&rec.name||'picture');a.click();return;}
  downloadBlob(as71Name(rec&&rec.name,d),as71Blob(d));}

/* ── what was typed stays typed: changing a panel or a model used to empty the box ── */
const DRAFT71_IDS=['gen-prompt','gen-seed','gen-vprompt','slop-in','ds-skinbrief','ds-skinmodel','ds-cfwf','ds-cfseed'];
const DRAFT71=Object.assign({},store.get('drafts71',{}));let DRAFT71_T=0;
function draft71Set(id,v){
  if(!DRAFT71_IDS.includes(id))return;DRAFT71[id]=String(v==null?'':v);clearTimeout(DRAFT71_T);
  DRAFT71_T=setTimeout(()=>store.set('drafts71',Object.fromEntries(Object.entries(DRAFT71).filter(([,t])=>t&&t.length<60000))),400);
}
function draft71Take(root){if(root)DRAFT71_IDS.forEach(id=>{const e=root.querySelector('#'+id);if(e&&e.value!==(DRAFT71[id]||''))draft71Set(id,e.value);});}
function draft71Put(root){if(root)DRAFT71_IDS.forEach(id=>{const e=root.querySelector('#'+id);if(e&&!e.value&&DRAFT71[id])e.value=DRAFT71[id];});}

/* ── full screen where the browser has none (iPhone), with a way out that a finger can reach ── */
function full71(el,cssOnly){
  if(!el)return;
  if(document.fullscreenElement){document.exitFullscreen().catch(()=>{});return;}
  if(el.classList.contains('full71'))return full71Off(el);
  const real=!cssOnly&&(el.requestFullscreen||el.webkitRequestFullscreen),over=()=>{
    el.classList.add('full71');document.documentElement.classList.add('has-full71');
    const x=document.createElement('button');x.type='button';x.className='btn small full71x';x.textContent='Close full screen';x.onclick=()=>full71Off(el);el.appendChild(x);
  };
  if(!real)return over();
  try{const p=real.call(el);if(p&&p.catch)p.catch(over);}catch(_){over();}
}
function full71Off(el){
  (el?[el]:[...document.querySelectorAll('.full71')]).forEach(e=>{e.classList.remove('full71');e.querySelectorAll('.full71x').forEach(x=>x.remove());});
  document.documentElement.classList.remove('has-full71');
}
/* The tab bar is hidden while something fills the screen. When that something is rebuilt or left, the bar has to come back. */
function full71Tidy(){if(document.documentElement.classList.contains('has-full71')&&!document.querySelector('.full71'))full71Off();}
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('.full71'))full71Off();});

/* ═══ Studio's editor ═══ */
const SE71={file:'',ws:null,hist:{},text:'',quiet:false,free:false,doc:'',lines:null,seen:new Map(),raf:0,count:-1};
const SE71_SET=Object.assign({nums:null},store.get('sedit71',{}));
const SE71_KEYS=[['{','Open brace'],['}','Close brace'],['(','Open bracket'],[')','Close bracket'],['[','Open square bracket'],[']','Close square bracket'],['<','Less than'],['>','Greater than'],['/','Slash'],['=','Equals'],
  [';','Semicolon'],[':','Colon'],['"','Double quote'],["'",'Single quote'],['`','Backtick'],['$','Dollar'],['#','Hash'],['.','Dot'],[',','Comma'],['!','Exclamation mark'],['&','And sign'],['|','Vertical bar'],['+','Plus'],['-','Minus'],['*','Star'],['_','Underscore']];
const se71Nums=()=>SE71_SET.nums==null?!coarse43():!!SE71_SET.nums;

/* PURE. The one stretch in which two texts differ: {at, del, ins}; null when they are the same. */
function ud71Diff(a,b){
  if(a===b)return null;const n=Math.min(a.length,b.length);let i=0;while(i<n&&a.charCodeAt(i)===b.charCodeAt(i))i++;
  let x=a.length,y=b.length;while(x>i&&y>i&&a.charCodeAt(x-1)===b.charCodeAt(y-1)){x--;y--;}
  return{at:i,del:a.slice(i,x),ins:b.slice(i,y)};
}
/* PURE. Applies a change, or takes it back. */
function ud71Put(t,op,back){return t.slice(0,op.at)+(back?op.del:op.ins)+t.slice(op.at+(back?op.ins:op.del).length);}
/* Adds a change to a file's steps. Letters typed in a row are one step; so are letters deleted in a row. */
function ud71Push(h,op,now){
  const l=h.done[h.done.length-1],quick=l&&now-h.t<900;h.t=now;h.undone=[];
  if(quick&&!op.del&&!l.del&&op.ins.length<3&&!/\s/.test(op.ins)&&op.at===l.at+l.ins.length&&!/\n$/.test(l.ins)){l.ins+=op.ins;return h;}
  if(quick&&!op.ins&&!l.ins&&op.del.length<3&&op.at+op.del.length===l.at){l.at=op.at;l.del=op.del+l.del;return h;}
  h.done.push(Object.assign({},op));
  let n=0;for(let i=h.done.length-1;i>=0;i--){n+=h.done[i].del.length+h.done[i].ins.length;if(h.done.length-i>400||(n>6e6&&i<h.done.length-1)){h.done.splice(0,i+1);break;}}
  return h;
}
const se71New=()=>({done:[],undone:[],t:0,text:'',s:0,e:0,top:0});
const se71Hist=()=>SE71.hist[SE71.file]||(SE71.hist[SE71.file]=se71New());

/* PURE. What one step of indenting is in this file: a tab, or its usual number of spaces. */
function se71Unit(t){
  let n=9;const rx=/^(\t| +)\S/gm,s=String(t||'').slice(0,60000);let m,k=0;
  while((m=rx.exec(s))&&k++<400){if(m[1]==='\t')return '\t';if(m[1].length>1)n=Math.min(n,m[1].length);}
  return ' '.repeat(n>8?2:n);
}
/* PURE. Tab and Shift+Tab: the caret moves in, or every selected line does. */
function se71Indent(t,s,e,unit,back){
  const a=t.lastIndexOf('\n',s-1)+1;
  if(s===e&&!back)return{t:t.slice(0,s)+unit+t.slice(s),s:s+unit.length,e:s+unit.length};
  const end=e>s&&t[e-1]==='\n'?e-1:e,z=t.indexOf('\n',end),b=z<0?t.length:z;let first=0,all=0;
  const out=t.slice(a,b).split('\n').map((l,i)=>{
    if(!back){if(!l)return l;if(!i)first=unit.length;all+=unit.length;return unit+l;}
    const cut=(unit==='\t'?/^(\t| {1,4})/:new RegExp('^(\\t| {1,'+unit.length+'})')).exec(l),n=cut?cut[0].length:0;if(!i)first=-Math.min(n,s-a);all-=n;return l.slice(n);
  }).join('\n');
  return{t:t.slice(0,a)+out+t.slice(b),s:s+first,e:Math.max(s+first,e+all)};
}
/* PURE. Return keeps the indent of the line you are on, and goes one in after an opening bracket. null: nothing to add. */
function se71Enter(t,s,e,unit){
  const a=t.lastIndexOf('\n',s-1)+1,head=t.slice(a,s),pad=(/^[\t ]*/.exec(head)||[''])[0],open=/[{([]\s*$/.test(head);
  if(!pad&&!open)return null;
  const shut=open&&/^[\t ]*[})\]]/.test(t.slice(e,e+40)),ins='\n'+pad+(open?unit:''),at=s+ins.length;
  return{t:t.slice(0,s)+ins+(shut?'\n'+pad:'')+t.slice(e).replace(/^[\t ]+/,m=>shut?'':m),s:at,e:at};
}
/* PURE. An iPhone keyboard types curly quotes and long dashes, which break code. */
function se71Straight(x){return String(x).replace(/[\u201c\u201d\u201e]/g,'"').replace(/[\u2018\u2019\u201a]/g,"'").replace(/\u2014/g,'--').replace(/\u2026/g,'...');}
const se71IsCode=n=>!/\.(md|markdown|txt|csv)$/i.test(String(n||''));
/* PURE. Where a line starts and ends in a text, kept inside it. */
function se71Line(t,n){
  const want=Math.max(1,Math.floor(+n)||1);let i=0,l=1;while(l<want){const j=t.indexOf('\n',i);if(j<0)break;i=j+1;l++;}
  const z=t.indexOf('\n',i);return{line:l,s:i,e:z<0?t.length:z};
}
/* PURE. Every place a text is found. */
function se71Finds(t,q,cs){
  const out=[];if(!q)return out;const rx=new RegExp(String(q).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),cs?'g':'gi');let m;
  while((m=rx.exec(t))&&out.length<20000)out.push({s:m.index,e:m.index+m[0].length});return out;
}
/* PURE. Which file, and which line of it, a line of the finished page came from. A line that could be from two places is
   decided by the lines around it; when those do not decide it, the answer is null, never a guess. */
function se71Where(lines,n,files){
  const t=String(lines[n-1]||'').trim();if(!t)return null;let best=null,tie=false;
  for(const f of Object.keys(files||{})){
    const L=String(files[f]).split('\n');
    for(let i=0;i<L.length;i++){
      if(L[i].trim()!==t)continue;let s=0;
      for(const d of [-1,1])for(let k=1;k<9;k++){const a=L[i+d*k],b=lines[n-1+d*k];if(a==null||b==null||a.trim()!==b.trim())break;s++;}
      if(!best||s>best.score){best={file:f,line:i+1,score:s};tie=false;}else if(s===best.score)tie=true;
    }
  }
  return best&&!tie?{file:best.file,line:best.line}:null;
}
/* PURE. An imported file runs from a data: address; its first lines say which file it is. */
function se71Mod(src,files){
  const m=/^data:text\/javascript[^,]*;base64,([A-Za-z0-9+/]+)/.exec(String(src||''));if(!m)return null;
  const norm=t=>t.replace(/(["'])(?:gb71\/|\.{0,2}\/)[^"'\n]*\1/g,'""');let head;
  try{head=norm(atob(m[1].slice(0,m[1].length-m[1].length%4)));}catch(_){return null;}
  const probe=head.slice(0,Math.max(1,m[1].length>800?head.length-90:head.length)).trimEnd();
  const hit=Object.keys(files||{}).filter(f=>/\.m?js$/i.test(f)&&norm(unescape(encodeURIComponent(String(files[f]).slice(0,1400)))).startsWith(probe));
  return hit.length===1?hit[0]:null;
}
/* A message from the preview that names a line gets the file it is really in. */
function se71Place(x){
  const at=x&&x.at;delete x.at71;if(!at||typeof at!=='object'||!(+at.l>0))return x;
  const key=at.l+'|'+String(at.s||'').slice(0,400);let w=SE71.seen.get(key);
  if(w===undefined){
    if(/^data:/.test(String(at.s||''))){const f=se71Mod(at.s,WS.files);w=f?{file:f,line:+at.l}:null;}
    else{if(!SE71.lines)SE71.lines=String(SE71.doc||'').split('\n');w=se71Where(SE71.lines,+at.l,WS.files);}
    SE71.seen.set(key,w);
  }
  if(!w)return x;
  x.at71=w;x.msg=String(x.msg).replace(/\s*\(line \d+:\d+\)\s*$/,'')+'  ('+w.file+', line '+w.line+')';return x;
}
function se71Doc(h){SE71.doc=h;SE71.lines=null;SE71.seen.clear();return h;}
const se71Tag=w=>w?` <button type="button" class="btn ghost small" data-go71="${esc(w.file)}" data-ln71="${+w.line}">Go to line ${+w.line}</button>`:'';

/* PURE. A text field ends every line with \n. Steps measured on a Windows file (\r\n) took letters away when they were redone. */
const se71Lf=t=>{const s=String(t==null?'':t);return s.includes('\r')?s.replace(/\r\n?/g,'\n'):s;};
/* Shows the open file without disturbing it: the caret, the scroll and the steps stay with each file. */
function se71Show(){
  const ta=$('#st-editor');if(!ta)return;const f=WS.active,t=se71Lf(WS.files[f]),same=SE71.ws===WS.files;
  if(SE71.ws&&SE71.hist[SE71.file])Object.assign(SE71.hist[SE71.file],{text:SE71.text,s:ta.selectionStart,e:ta.selectionEnd,top:ta.scrollTop});
  if(!same){for(const k of Object.keys(SE71.hist))if(WS.files[k]==null||SE71.hist[k].text!==se71Lf(WS.files[k]))delete SE71.hist[k];SE71.ws=WS.files;}
  const was=SE71.file;SE71.file=f;const h=se71Hist();
  if((h.done.length||h.undone.length||(same&&was===f))&&h.text!==t){const d=ud71Diff(h.text,t);if(d){h.t=0;ud71Push(h,d,0);}}
  h.text=SE71.text=t;
  if(ta.value!==t||was!==f){
    const s=Math.min(h.s,t.length),e=Math.min(h.e,t.length);
    if(ta.value!==t)ta.value=t;
    try{ta.setSelectionRange(s,e);}catch(_){}
    ta.scrollTop=h.top;
  }
  se71Paint(true);
}
/* Writes text into the editor as one step, and saves it the way typing does. */
function se71Set(t,s,e,quiet){
  const ta=$('#st-editor');if(!ta)return;ta.value=t;try{ta.setSelectionRange(s,e==null?s:e);}catch(_){}
  SE71.quiet=!!quiet;if(!quiet)se71Hist().t=0;
  ta.dispatchEvent(new Event('input',{bubbles:true}));SE71.quiet=false;if(!quiet)se71Hist().t=0;
}
/* On every input, before the text is saved. */
function se71Input(ev){
  const ta=$('#st-editor');let d=ud71Diff(SE71.text,ta.value);
  if(d&&d.ins.length<4&&ev&&/^insert(Text|Replacement)/.test(ev.inputType||'')&&se71IsCode(SE71.file)){
    const fix=se71Straight(d.ins);
    if(fix!==d.ins){const c=ta.selectionStart+fix.length-d.ins.length;ta.value=ud71Put(SE71.text,{at:d.at,del:d.del,ins:fix});ta.setSelectionRange(c,c);d=ud71Diff(SE71.text,ta.value);}
  }
  if(d&&!SE71.quiet)ud71Push(se71Hist(),d,Date.now());
  SE71.text=ta.value;se71Hist().text=SE71.text;se71Paint();
}
function se71Undo(redo){
  const ta=$('#st-editor');if(!ta)return false;
  if(ta.value!==SE71.text){const d=ud71Diff(SE71.text,ta.value);if(d)ud71Push(se71Hist(),d,0);SE71.text=ta.value;}   // changed without an input event
  const h=se71Hist(),op=(redo?h.undone:h.done).pop();if(!op)return false;
  (redo?h.done:h.undone).push(op);h.t=0;
  const at=op.at+(redo?op.ins:op.del).length;se71Set(ud71Put(ta.value,op,!redo),at,at,true);h.t=0;se71Reveal(at);return true;
}
/* Scrolls the editor so that a place in the text is in view, with or without wrapped lines. */
function se71Reveal(i){
  const ta=$('#st-editor');if(!ta||!ta.clientHeight)return;const cs=getComputedStyle(ta),lh=parseFloat(cs.lineHeight)||20;let y;
  if(ta.wrap==='off')y=(ta.value.slice(0,i).split('\n').length-1)*lh;
  else{const m=document.createElement('div');
    m.style.cssText='position:absolute;visibility:hidden;left:-9999px;top:0;box-sizing:border-box;white-space:pre-wrap;overflow-wrap:break-word;padding:0 '+cs.paddingRight+' 0 '+cs.paddingLeft+';width:'+ta.clientWidth+'px';
    m.style.font=cs.font;m.style.lineHeight=cs.lineHeight;m.style.tabSize=cs.tabSize;m.textContent=ta.value.slice(0,i)+'\u200b';document.body.appendChild(m);y=m.scrollHeight-lh;m.remove();}
  if(y<ta.scrollTop+lh||y>ta.scrollTop+ta.clientHeight-3*lh)ta.scrollTop=Math.max(0,y-ta.clientHeight/3);
}
function se71Select(s,e,focus){
  const ta=$('#st-editor');if(!ta)return;if(focus!==false)ta.focus({preventScroll:true});
  try{ta.setSelectionRange(s,e);}catch(_){}se71Reveal(s);se71Paint();
}
/* Opens a file at a line. On a phone the editor is above or below what was pressed, so it is brought into view. */
function se71Go(file,line){
  if(file&&WS.files[file]!=null&&file!==WS.active){WS.active=file;wsSave();renderStudio();}
  const ta=$('#st-editor');if(!ta)return;const at=se71Line(ta.value,line);
  const box=ta.closest('.studio');if(box&&box.scrollHeight>box.clientHeight+4)ta.closest('.st-edit').scrollIntoView({block:'start'});
  se71Select(at.s,at.e);
}
/* The buttons, the line numbers and the place of the caret. */
function se71Paint(now){
  const run=()=>{
    SE71.raf=0;const ta=$('#st-editor');if(!ta)return;const h=se71Hist(),u=$('#st-undo71'),r=$('#st-redo71'),p=$('#st-pos71'),g=$('#st-nums71'),on=se71Nums();
    if(u)u.disabled=!h.done.length;if(r)r.disabled=!h.undone.length;
    const a=ta.selectionStart||0,v=ta.value;let l=1,c=0,n=1;for(let i=0;i<v.length;i++)if(v.charCodeAt(i)===10){n++;if(i<a){l++;c=i+1;}}
    if(p)text44(p,'Line '+l+', column '+(a-c+1));
    if(ta.wrap!==(on?'off':'soft'))ta.wrap=on?'off':'soft';
    const box=ta.parentElement;if(box)box.classList.toggle('nums71',on);
    if(g&&on&&SE71.count!==n){SE71.count=n;let t='';for(let i=1;i<=n;i++)t+=i+'\n';g.textContent=t;}
    if(g&&on)g.scrollTop=ta.scrollTop;
    const b=$('#st-lines71');if(b)b.setAttribute('aria-pressed',on);
  };
  if(now){if(SE71.raf)cancelAnimationFrame(SE71.raf);run();}else if(!SE71.raf)SE71.raf=requestAnimationFrame(run);
}
function se71Key(e){
  const ta=e.target,mod=e.metaKey||e.ctrlKey,k=String(e.key||'').toLowerCase();if(e.isComposing||e.keyCode===229)return;
  const unit=()=>se71Unit(ta.value),put=r=>{e.preventDefault();if(r)se71Set(r.t,r.s,r.e);};
  if(mod&&!e.altKey){
    if(k==='z'){e.preventDefault();se71Undo(e.shiftKey);}
    else if(k==='y'&&!e.metaKey){e.preventDefault();se71Undo(true);}
    else if(k==='f'&&!e.shiftKey){e.preventDefault();se71Find(true);}   // with Shift it is the app's own full screen
    else if(k==='g'){e.preventDefault();se71Next(e.shiftKey?-1:1);}
    return;
  }
  if(k==='escape'){SE71.free=true;return;}                                        // Esc, then Tab, leaves the editor
  if(k==='tab'&&!e.altKey){if(SE71.free){SE71.free=false;return;}put(se71Indent(ta.value,ta.selectionStart,ta.selectionEnd,unit(),e.shiftKey));return;}
  if(k!=='shift')SE71.free=false;
  if(k==='enter'&&!e.shiftKey&&!e.altKey){const r=se71Enter(ta.value,ta.selectionStart,ta.selectionEnd,unit());if(r)put(r);}
}
function se71Type(x){
  const ta=$('#st-editor');if(!ta)return;const s=ta.selectionStart,e=ta.selectionEnd,v=ta.value;
  if(x==='tab'||x==='untab'){const r=se71Indent(v,s,e,se71Unit(v),x==='untab');se71Set(r.t,r.s,r.e);}
  else se71Set(v.slice(0,s)+x+v.slice(e),s+x.length);
  ta.focus({preventScroll:true});
}
/* ── find, replace, go to a line ── */
const se71Q=()=>({q:($('#sf71-q')||{}).value||'',cs:!!($('#sf71-cs')||{}).checked});
function se71Find(open){
  const b=$('#st-find71');if(!b)return;const ta=$('#st-editor'),on=open==null?b.hidden:open;b.hidden=!on;
  const f=$('#st-findbtn71');if(f)f.setAttribute('aria-expanded',on);if(!on)return ta.focus({preventScroll:true});
  const sel=ta.value.slice(ta.selectionStart,ta.selectionEnd),q=$('#sf71-q');if(sel&&!sel.includes('\n')&&sel.length<200)q.value=sel;
  const box=ta.closest('.studio');if(box&&box.scrollHeight>box.clientHeight+4)ta.closest('.st-edit').scrollIntoView({block:'start'});
  q.focus({preventScroll:true});q.select();se71Count();
}
function se71Count(){
  const ta=$('#st-editor'),{q,cs}=se71Q(),hits=se71Finds(ta.value,q,cs),i=hits.findIndex(h=>h.s===ta.selectionStart&&h.e===ta.selectionEnd);
  text44($('#sf71-n'),!q?'':!hits.length?'Not in this file':i<0?hits.length+(hits.length===1?' match':' matches'):(i+1)+' of '+hits.length);
  const o=!q?[]:Object.keys(WS.files).filter(f=>f!==WS.active).map(f=>[f,se71Finds(se71Lf(WS.files[f]),q,cs)]).filter(x=>x[1].length);
  $('#sf71-else').innerHTML=o.length?'<span class="mini">Also in</span> '+o.slice(0,12).map(([f,h])=>`<button type="button" class="btn ghost small" data-sf71="${esc(f)}" data-at71="${h[0].s}">${esc(f)} (${h.length})</button>`).join(' '):'';
  return hits;
}
function se71Next(dir,stay){
  const ta=$('#st-editor'),{q,cs}=se71Q();if(!q)return se71Find(true);const hits=se71Finds(ta.value,q,cs);if(!hits.length){se71Count();return;}
  const at=ta.selectionStart,cur=hits.findIndex(h=>h.s===at&&h.e===ta.selectionEnd);
  let i=dir<0?(cur>=0?cur-1:hits.filter(h=>h.s<at).length-1):(cur>=0?cur+1:hits.findIndex(h=>h.s>=at));
  if(i<0)i=dir<0?hits.length-1:0;if(i>=hits.length)i=0;
  se71Select(hits[i].s,hits[i].e,!(stay&&!coarse43()));se71Count();
}
function se71Replace(all){
  const ta=$('#st-editor'),{q,cs}=se71Q(),r=($('#sf71-r')||{}).value||'';if(!q)return;const hits=se71Finds(ta.value,q,cs);if(!hits.length){se71Count();return;}
  if(all){let out='',i=0;hits.forEach(h=>{out+=ta.value.slice(i,h.s)+r;i=h.e;});se71Set(out+ta.value.slice(i),Math.min(hits[0].s,out.length));se71Count();return toast('Replaced '+hits.length+'. Undo takes it back.',2400);}
  const h=hits.find(x=>x.s===ta.selectionStart&&x.e===ta.selectionEnd);if(!h)return se71Next(1);
  se71Set(ta.value.slice(0,h.s)+r+ta.value.slice(h.e),h.s+r.length);se71Next(1);
}
/* A name that is taken opens that file. It used to be emptied. */
function se71Has(n){
  if(WS.files[n]==null)return false;WS.active=n;wsSave();renderStudio();toast(n+' is already here, so it was opened',2600);return true;
}
/* Files from this device, or a .zip of them. */
async function se71Add(list){
  let b;try{b=await lxFromFileList(list);}catch(e){return toast('Could not read that: '+(e&&e.message||e),4200);}
  const names=Object.keys(b.files||{}),left=Object.keys(b.assets||{}).length+(b.notes||[]).filter(n=>/left out/.test(n)).length;
  if(!names.length)return toast(left?'Studio keeps text files. Open pictures and sound in the Launcher, which can run a whole folder.':'There was nothing readable in that',4600);
  const said=names.some(n=>WS.files[n]!=null&&WS.files[n]!==b.files[n])?' The ones they replaced are in History.':'';
  names.forEach(n=>{WS.files[n]=b.files[n];});WS.active=names.find(n=>/\.html?$/i.test(n))||names[0];if(WS.files[WS.entry]==null)WS.entry=pickEntry(WS.files);
  wsSave();renderStudio();runPreview();
  toast('Added '+names.length+(names.length===1?' file.':' files.')+(left?' '+left+' could not be added, because Studio keeps text files.':'')+said,said||left?4600:2400);
}
/* A fix may bring back only the files it changed; the others stay. An answer that was cut off changes nothing. */
function se71Merge(now,files,entry){
  /* an answer without file names reads as index.html; in a project whose page has another name it is that page */
  const k=Object.keys(files);if(k.length===1&&k[0]==='index.html'&&now['index.html']==null&&/\.html?$/i.test(entry||''))files={[entry]:files[k[0]]};
  const all=Object.assign({},now,files);return{files:all,entry:all[entry]!=null?entry:pickEntry(all)};
}
/* PURE. Is there anything in an answer to put into the project? Words alone ("I cannot do that") read as an index.html. */
function se71Usable(files){const k=Object.keys(files||{});return !!k.length&&!(k.length===1&&k[0]==='index.html'&&!/<[a-z!]/i.test(files[k[0]]));}
function se71Boot(){
  const ta=$('#st-editor');if(!ta)return;const on=(id,f)=>{const b=$(id);if(b)b.onclick=f;};
  ta.addEventListener('input',se71Input);ta.addEventListener('keydown',se71Key);
  ta.addEventListener('beforeinput',e=>{if(/^history(Undo|Redo)$/.test(e.inputType||'')){e.preventDefault();se71Undo(/Redo/.test(e.inputType));}});
  ta.addEventListener('scroll',()=>{const g=$('#st-nums71');if(g)g.scrollTop=ta.scrollTop;},{passive:true});
  document.addEventListener('selectionchange',()=>{if(document.activeElement===ta)se71Paint();});
  on('#st-undo71',()=>se71Undo());on('#st-redo71',()=>se71Undo(true));on('#st-findbtn71',()=>se71Find());
  on('#st-lines71',()=>{SE71_SET.nums=!se71Nums();store.set('sedit71',SE71_SET);SE71.count=-1;se71Paint(true);});
  on('#st-pos71',()=>{se71Find(true);const l=$('#sf71-line');l.focus();l.select();});
  on('#sf71-x',()=>se71Find(false));on('#sf71-next',()=>se71Next(1));on('#sf71-prev',()=>se71Next(-1));on('#sf71-one',()=>se71Replace());on('#sf71-all',()=>se71Replace(true));
  const jump=()=>{const n=+$('#sf71-line').value;if(n>0)se71Go('',n);};on('#sf71-go',jump);
  $('#sf71-line').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();jump();}};
  $('#sf71-q').oninput=se71Count;$('#sf71-cs').onchange=se71Count;
  $('#sf71-q').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();se71Next(e.shiftKey?-1:1,true);}if(e.key==='Escape'){e.stopPropagation();se71Find(false);}};
  $('#sf71-r').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();se71Replace();}if(e.key==='Escape'){e.stopPropagation();se71Find(false);}};
  $('#sf71-else').onclick=e=>{const b=e.target.closest('[data-sf71]');if(!b)return;const {q}=se71Q(),at=+b.dataset.at71;WS.active=b.dataset.sf71;wsSave();renderStudio();se71Select(at,at+q.length);se71Count();};
  const keys=$('#st-keys71');
  if(keys){keys.innerHTML=[['tab','Indent','Tab'],['untab','Outdent','Untab']].concat(SE71_KEYS.map(([c,n])=>[c,n,c])).map(([k,n,l])=>`<button type="button" tabindex="-1" data-k71="${esc(k)}" aria-label="${n}">${esc(l)}</button>`).join('');
    keys.addEventListener('mousedown',e=>e.preventDefault());keys.onclick=e=>{const b=e.target.closest('[data-k71]');if(b)se71Type(b.dataset.k71);};}
  const con=$('#st-console');if(con)con.addEventListener('click',e=>{const b=e.target.closest('[data-go71]');if(b)se71Go(b.dataset.go71,+b.dataset.ln71);});
  on('#st-addfiles71',()=>{const i=document.createElement('input');i.type='file';i.multiple=true;i.onchange=()=>{if(i.files.length)se71Add(i.files);};i.click();});
  on('#st-zip71',async()=>downloadBlob(slugify(WS.title||'studio')+'.zip',await makeZip(WS.files)));
}
/* ── the preview at a real width ── */
/* PURE. A page that is wider than the space gets its real width and is drawn smaller, as a phone shows a desktop site. */
function dv71Fit(w,availW,availH){
  if(!w||!(availW>0)||!(availH>0))return null;const k=Math.min(1,availW/w);
  return{w,h:Math.round(availH/k),k:Math.round(k*1000)/1000,x:Math.max(0,Math.round((availW-w*k)/2))};
}
function dv71Apply(f,w){
  const box=f.parentElement,st=f.style;
  const draw=()=>{const g=dv71Fit(w,box.clientWidth,box.clientHeight);
    if(!w){st.cssText='';return;}
    if(!g){st.width=w+'px';st.maxWidth='100%';st.margin='0 auto';return;}
    st.cssText='position:absolute;top:0;left:'+g.x+'px;width:'+g.w+'px;max-width:none;height:'+g.h+'px;transform-origin:0 0;'+(g.k<1?'transform:scale('+g.k+')':'');};
  f._dv71=draw;draw();
  if(w&&!box._ro71&&typeof ResizeObserver!=='undefined'){box._ro71=new ResizeObserver(()=>{if(STX.device!=='auto'&&f._dv71)f._dv71();});box._ro71.observe(box);}
}

/* ═══ Paint: a canvas that stays, and a line that follows a finger or a Pencil ═══ */
const PT71={el:null,buf:null,pen:0,touched:false,t:0,two:null,raf:0,told:false},PT71_KEY='paint71';
const PT71_DIMS=[['900x560','900 × 560'],['1080x1080','Square, 1080'],['1080x1350','Portrait, 1080 × 1350'],['1080x1920','Phone, 1080 × 1920'],['1920x1080','Wide, 1920 × 1080'],['2048x1536','Tablet, 2048 × 1536']];
/* PURE. How wide the line is: a Pencil's pressure thins or thickens it, a finger and a mouse draw the size that is set. */
function pt71Width(size,type,p){return type==='pen'&&p>0?Math.max(0.5,size*(0.3+0.9*Math.min(1,p))):size;}
/* PURE. What a new touch means. The palm that lands while a Pencil is in use draws nothing, and a Pencil takes over from
   a palm that landed first. Two fingers are a tap to undo, never two lines joined together. */
function pt71Take(cur,type,pen,now){
  if(!cur)return type==='touch'&&now-pen<5000?'ignore':'draw';
  if(cur.type==='touch'&&type==='pen')return 'replace';
  if(cur.type==='touch'&&type==='touch'&&now-cur.at<350&&cur.len<14)return 'two';
  return 'ignore';
}
/* PURE. How many undo steps fit in memory for a canvas of this many pixels. */
function pt71Deep(px){return Math.max(4,Math.min(18,Math.floor(18e6/Math.max(1,px))));}
function pt71Copy(c){const k=document.createElement('canvas');k.width=c.width;k.height=c.height;k.getContext('2d').drawImage(c,0,0);return k;}
function pt71Blank(){const c=PT71.el;DSP_CTX.globalAlpha=1;DSP_CTX.fillStyle=DSP.bg;DSP_CTX.fillRect(0,0,c.width,c.height);}
/* Puts a kept picture back on the canvas, at its own size. */
function pt71Put(k){
  const c=PT71.el||$('#dsp-canvas');if(!c)return;if(c.width!==k.width||c.height!==k.height){c.width=k.width;c.height=k.height;pt71Dim();}
  DSP_CTX.globalAlpha=1;DSP_CTX.clearRect(0,0,c.width,c.height);DSP_CTX.drawImage(k,0,0);pt71Dirty();
}
function pt71Dim(){const c=PT71.el,s=$('#dsp-dim71'),v=c.width+'x'+c.height;DSP.w=c.width;DSP.h=c.height;saveDsp();
  if(s){if(![...s.options].some(o=>o.value===v))s.insertAdjacentHTML('beforeend',`<option value="${esc(v)}">${esc(c.width+' × '+c.height)}</option>`);s.value=v;}}
/* One canvas for the whole visit. Opening another panel used to throw it away. */
function pt71Canvas(){
  const at=$('#dsp-canvas');if(DSP_DRAW)pt71End();
  if(PT71.el){if(PT71.el!==at)at.replaceWith(PT71.el);return PT71.el;}
  PT71.el=at;DSP_CTX=at.getContext('2d',{willReadFrequently:true});pt71Blank();pt71Bind(at);PT71.ready=pt71Load();return at;
}
async function pt71Load(){
  let v;try{v=await IDB.getStrict(PT71_KEY);}
  catch(_){PT71.blind=true;toast('Your last painting could not be read just now, so nothing is saved over it. Reload the page to try again.',7000);return false;}
  if(!v||!v.png)return false;
  const im=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=v.png;});if(!im)return false;
  const k=document.createElement('canvas');k.width=v.w||im.width;k.height=v.h||im.height;k.getContext('2d').drawImage(im,0,0);
  if(PT71.touched){DSP_UNDO.unshift(k);if(DSP_DRAW)DSP_DRAW.was.undo.unshift(k);return true;}                               // drawn on before it arrived: the old one is one undo away
  pt71Put(k);clearTimeout(PT71.t);PT71.t=0;PT71.touched=false;return true;
}
function pt71Dirty(){PT71.touched=true;clearTimeout(PT71.t);PT71.t=setTimeout(pt71Save,700);}
async function pt71Save(){
  clearTimeout(PT71.t);PT71.t=0;const c=PT71.el;if(PT71.blind)return false;if(!c||DSP_DRAW){if(DSP_DRAW)pt71Dirty();return;}
  const w=c.width,h=c.height;
  const png=c.toBlob?await new Promise(r=>c.toBlob(b=>{if(!b)return r('');const f=new FileReader();f.onload=()=>r(String(f.result));f.onerror=()=>r('');f.readAsDataURL(b);},'image/png')):c.toDataURL('image/png');
  const ok=png&&await IDB.set(PT71_KEY,{v:1,w,h,png,ts:nowISO()})!==false;
  if(!ok&&!PT71.told){PT71.told=true;toast('This painting could not be kept: browser storage is full or off. Download it as a PNG before you leave.',6000);}
  return ok;
}
addEventListener('pagehide',()=>{if(PT71.t)pt71Save();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&PT71.t)pt71Save();});
function pt71Size(v){
  const [w,h]=String(v).split('x').map(Number),c=PT71.el;if(!(w>0&&h>0)||(c.width===w&&c.height===h))return;
  dspSnapshot();const old=DSP_UNDO[DSP_UNDO.length-1],k=Math.min(w/old.width,h/old.height);c.width=w;c.height=h;pt71Blank();
  DSP_CTX.drawImage(old,(w-old.width*k)/2,(h-old.height*k)/2,old.width*k,old.height*k);pt71Dim();pt71Dirty();
}
/* ── one stroke ── A see-through line is drawn solid on its own sheet and laid over the picture once. Drawing it straight
   onto the picture made it darker wherever it was redrawn, so 30% opacity came out nearly solid. */
function pt71Begin(ev,p){
  const c=PT71.el,free=DSP.tool==='brush'||DSP.tool==='eraser',was={undo:DSP_UNDO.slice(),redo:DSP_REDO.slice()};dspSnapshot();
  DSP_DRAW={id:ev.pointerId,type:ev.pointerType||'mouse',at:Date.now(),len:0,free,from:p,last:p,mid:p,w:pt71Width(DSP.size,ev.pointerType,ev.pressure),base:DSP_UNDO[DSP_UNDO.length-1],alpha:DSP.alpha,ctx:DSP_CTX,was};
  const s=DSP_DRAW;
  if(free&&s.alpha<1){const b=PT71.buf||(PT71.buf=document.createElement('canvas'));b.width=c.width;b.height=c.height;s.ctx=b.getContext('2d');s.sheet=b;}
  if(!free)return;
  s.ctx.lineCap='round';s.ctx.lineJoin='round';s.ctx.globalAlpha=1;s.ctx.strokeStyle=s.ctx.fillStyle=DSP.tool==='eraser'?DSP.bg:DSP.colour;
  s.ctx.beginPath();s.ctx.arc(p.x,p.y,s.w/2,0,Math.PI*2);s.ctx.fill();pt71Lay();                     // a tap leaves a dot
}
function pt71Move(ev){
  const s=DSP_DRAW,p=dspPos(ev);s.len=Math.max(s.len,Math.hypot(p.x-s.from.x,p.y-s.from.y));
  if(!s.free){s.to=p;return pt71Lay();}
  const w=pt71Width(DSP.size,ev.pointerType,ev.pressure),m={x:(s.last.x+p.x)/2,y:(s.last.y+p.y)/2},g=s.ctx;
  g.lineWidth=(s.w+w)/2;g.beginPath();g.moveTo(s.mid.x,s.mid.y);g.quadraticCurveTo(s.last.x,s.last.y,m.x,m.y);g.stroke();
  s.mid=m;s.last=p;s.w=w;
}
/* Lays the sheet, or the shape being dragged, over the picture as it was. */
function pt71Lay(){
  const s=DSP_DRAW,c=PT71.el,g=DSP_CTX;if(!s||(s.free&&!s.sheet))return;
  g.globalAlpha=1;g.clearRect(0,0,c.width,c.height);g.drawImage(s.base,0,0);g.globalAlpha=s.alpha;
  if(s.sheet)g.drawImage(s.sheet,0,0);
  else if(s.to){const a=s.from,p=s.to;g.strokeStyle=DSP.colour;g.lineWidth=DSP.size;g.lineCap='round';g.lineJoin='round';g.beginPath();
    if(DSP.tool==='line'){g.moveTo(a.x,a.y);g.lineTo(p.x,p.y);}
    if(DSP.tool==='rect')g.rect(a.x,a.y,p.x-a.x,p.y-a.y);
    if(DSP.tool==='ellipse')g.ellipse((a.x+p.x)/2,(a.y+p.y)/2,Math.abs(p.x-a.x)/2,Math.abs(p.y-a.y)/2,0,0,Math.PI*2);
    g.stroke();}
  g.globalAlpha=1;
}
function pt71End(){
  const s=DSP_DRAW;if(!s)return;
  if(s.free&&s.len){const g=s.ctx;g.lineWidth=s.w;g.beginPath();g.moveTo(s.mid.x,s.mid.y);g.lineTo(s.last.x,s.last.y);g.stroke();}
  pt71Lay();DSP_DRAW=null;if(!s.free&&!s.to)pt71Steps(s);pt71Dirty();
}
/* A touch that drew nothing leaves Undo and Redo as they were. The first finger of a two-finger tap used to empty Redo. */
function pt71Steps(s){DSP_UNDO.splice(0,DSP_UNDO.length,...s.was.undo);DSP_REDO.splice(0,DSP_REDO.length,...s.was.redo);}
function pt71Drop(){const s=DSP_DRAW;if(!s)return;DSP_DRAW=null;pt71Steps(s);pt71Put(s.base);}
function pt71Down(ev){
  if(ev.pointerType==='mouse'&&ev.button>0)return;
  const now=Date.now(),act=pt71Take(DSP_DRAW,ev.pointerType,PT71.pen,now);if(ev.pointerType==='pen')PT71.pen=now;
  if(act==='ignore')return;
  if(act==='two'){pt71Drop();PT71.two={at:now,x:ev.clientX,y:ev.clientY,id:ev.pointerId};return;}
  if(act==='replace')pt71Drop();
  const p=dspPos(ev);
  if(DSP.tool==='pick'){const d=DSP_CTX.getImageData(p.x|0,p.y|0,1,1).data;DSP.colour='#'+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,'0')).join('');
    saveDsp();const cc=$('#dsp-colour');if(cc)cc.value=DSP.colour;return;}
  if(DSP.tool==='fill'){dspSnapshot();dspFill(p.x,p.y,DSP.colour);return;}
  if(DSP.tool==='text'){const t=prompt('Text');if(!t)return;dspSnapshot();
    DSP_CTX.globalAlpha=DSP.alpha;DSP_CTX.fillStyle=DSP.colour;DSP_CTX.font=(DSP.size*2.4)+'px system-ui, sans-serif';DSP_CTX.fillText(t,p.x,p.y);DSP_CTX.globalAlpha=1;return;}
  try{PT71.el.setPointerCapture(ev.pointerId);}catch(_){}
  pt71Begin(ev,p);
}
function pt71Bind(c){
  /* iPadOS looks for handwriting in a quick Pencil stroke and swallows it unless the touch is taken here */
  const mine=e=>{if(e.cancelable)e.preventDefault();};['touchstart','touchmove'].forEach(n=>c.addEventListener(n,mine,{passive:false}));
  c.addEventListener('pointerdown',pt71Down);
  c.addEventListener('pointermove',ev=>{
    if(ev.pointerType==='pen')PT71.pen=Date.now();
    if(PT71.two&&ev.pointerId===PT71.two.id&&Math.hypot(ev.clientX-PT71.two.x,ev.clientY-PT71.two.y)>12)PT71.two=null;
    if(!DSP_DRAW||ev.pointerId!==DSP_DRAW.id)return;
    const all=ev.getCoalescedEvents?ev.getCoalescedEvents():[];(all.length?all:[ev]).forEach(pt71Move);
    if(DSP_DRAW.sheet&&!PT71.raf)PT71.raf=requestAnimationFrame(()=>{PT71.raf=0;pt71Lay();});
  });
  const up=ev=>{
    if(PT71.two){const q=PT71.two;PT71.two=null;if(ev.type==='pointerup'&&Date.now()-q.at<350)dspUndo();return;}
    if(DSP_DRAW&&ev.pointerId===DSP_DRAW.id)pt71End();
  };
  c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
}
function pt71Panel(){
  const s=$('#dsp-dim71');
  if(s){s.innerHTML=PT71_DIMS.map(([v,l])=>`<option value="${v}">${esc(l)}</option>`).join('');pt71Dim();s.onchange=()=>pt71Size(s.value);}
  const b=$('#dsp-big71');if(b)b.onclick=()=>full71(b.closest('.card'),true);
  const say=()=>{const t=DSP_TOOLS.find(x=>x.id===DSP.tool),e=$('#dsp-tool71');if(e)text44(e,t?t.label:'');};say();
  $$('[data-dsptool]').forEach(x=>{const t=DSP_TOOLS.find(y=>y.id===x.dataset.dsptool);x.setAttribute('aria-label',t.label);x.addEventListener('click',say);});
}

/* ═══ Vector: shapes you can take hold of ═══ */
const VX71={tool:'select',undo:[],redo:[],drag:null};
const vx71N=v=>Math.round(v*10)/10;
/* PURE. The smooth line through a list of points [x,y,x,y…]. */
function vx71D(p){
  const a=(p||[]).map(Number).map(v=>isFinite(v)?vx71N(v):0);if(a.length<4)return a.length<2?'':'M'+a[0]+' '+a[1]+'l0.1 0';
  let d='M'+a[0]+' '+a[1];for(let i=2;i<a.length-2;i+=2)d+='Q'+a[i]+' '+a[i+1]+' '+vx71N((a[i]+a[i+2])/2)+' '+vx71N((a[i+1]+a[i+3])/2);
  return d+'L'+a[a.length-2]+' '+a[a.length-1];
}
/* PURE. Fewer points, same line (Douglas and Peucker). */
function vx71Thin(p,tol){
  const n=p.length/2;if(n<3)return p.slice();const keep=new Uint8Array(n),todo=[[0,n-1]];keep[0]=keep[n-1]=1;
  while(todo.length){const [a,b]=todo.pop();let far=0,at=-1;
    for(let i=a+1;i<b;i++){const d=vx71Near(p[2*i],p[2*i+1],p[2*a],p[2*a+1],p[2*b],p[2*b+1]);if(d>far){far=d;at=i;}}
    if(far>tol){keep[at]=1;todo.push([a,at],[at,b]);}}
  const out=[];for(let i=0;i<n;i++)if(keep[i])out.push(vx71N(p[2*i]),vx71N(p[2*i+1]));return out;
}
/* PURE. How far a point is from a stretch of line. */
function vx71Near(x,y,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l)):0;return Math.hypot(x-ax-t*dx,y-ay-t*dy);}
/* PURE. The box around a shape. */
function vx71Box(s){
  if(s.t==='circle')return{x:s.x-s.r,y:s.y-s.r,w:2*s.r,h:2*s.r};
  if(s.t==='line')return{x:Math.min(s.x,s.x2),y:Math.min(s.y,s.y2),w:Math.abs(s.x2-s.x),h:Math.abs(s.y2-s.y)};
  if(s.t==='text'){const z=s.size||28;return{x:s.x,y:s.y-z*0.8,w:Math.max(z/2,String(s.text||'').length*z*0.56),h:z*1.1};}
  if(s.t==='path'){const X=s.p.filter((_,i)=>!(i%2)),Y=s.p.filter((_,i)=>i%2),x=Math.min(...X),y=Math.min(...Y);return{x,y,w:Math.max(...X)-x,h:Math.max(...Y)-y};}
  return{x:s.x,y:s.y,w:s.w,h:s.h};
}
/* PURE. The places you can pull a shape by: both ends of a line, the corners of anything else. */
function vx71Grips(s){
  if(s.t==='line')return[{k:'a',x:s.x,y:s.y},{k:'b',x:s.x2,y:s.y2}];
  const b=vx71Box(s);return[{k:'nw',x:b.x,y:b.y},{k:'ne',x:b.x+b.w,y:b.y},{k:'sw',x:b.x,y:b.y+b.h},{k:'se',x:b.x+b.w,y:b.y+b.h}];
}
/* PURE. A shape after a drag: the whole of it, or from one of its grips while the opposite corner stays where it is. */
function vx71Drag(s,k,dx,dy){
  const o=Object.assign({},s);
  if(!k){if(s.t==='path')o.p=s.p.map((v,i)=>vx71N(v+(i%2?dy:dx)));else{o.x=vx71N(s.x+dx);o.y=vx71N(s.y+dy);if(s.t==='line'){o.x2=vx71N(s.x2+dx);o.y2=vx71N(s.y2+dy);}}return o;}
  if(k==='a')return Object.assign(o,{x:vx71N(s.x+dx),y:vx71N(s.y+dy)});
  if(k==='b')return Object.assign(o,{x2:vx71N(s.x2+dx),y2:vx71N(s.y2+dy)});
  const b=vx71Box(s),left=k[1]==='w',top=k[0]==='n',w=Math.max(6,b.w+(left?-dx:dx)),h=Math.max(6,b.h+(top?-dy:dy)),ax=left?b.x+b.w:b.x,ay=top?b.y+b.h:b.y;
  const put=(W,H)=>({x:left?ax-W:ax,y:top?ay-H:ay});
  if(s.t==='circle'){const r=vx71N(Math.max(w,h)/2),q=put(2*r,2*r);return Object.assign(o,{r,x:vx71N(q.x+r),y:vx71N(q.y+r)});}
  if(s.t==='text'){const z=Math.max(6,(s.size||28)*Math.max(w/Math.max(1,b.w),h/b.h)),f=z/(s.size||28),q=put(b.w*f,b.h*f);return Object.assign(o,{size:vx71N(z),x:vx71N(q.x),y:vx71N(q.y+z*0.8)});}
  const q=put(w,h);
  if(s.t==='path'){const kx=b.w?w/b.w:1,ky=b.h?h/b.h:1;o.p=s.p.map((v,i)=>vx71N(i%2?q.y+(v-b.y)*ky:q.x+(v-b.x)*kx));return o;}
  return Object.assign(o,{x:vx71N(q.x),y:vx71N(q.y),w:vx71N(w),h:vx71N(h)});
}
/* PURE. The shape on top at a point, or -1. tol is how far off a fingertip may be. */
function vx71Hit(shapes,x,y,tol){
  for(let i=(shapes||[]).length-1;i>=0;i--){const s=shapes[i],r=tol+(+s.sw||0)/2,b=vx71Box(s);
    if(s.t==='circle'){if(Math.hypot(x-s.x,y-s.y)<=s.r+r)return i;continue;}
    if(s.t==='line'){if(vx71Near(x,y,s.x,s.y,s.x2,s.y2)<=r)return i;continue;}
    if(x<b.x-r||x>b.x+b.w+r||y<b.y-r||y>b.y+b.h+r)continue;
    if(s.t!=='path')return i;
    for(let j=0;j<s.p.length-3;j+=2)if(vx71Near(x,y,s.p[j],s.p[j+1],s.p[j+2],s.p[j+3])<=r)return i;
    if(s.p.length<4)return i;
  }
  return -1;
}
const vx71State=()=>JSON.stringify(DSV.shapes||[]);
function vx71Snap(was){const t=was||vx71State();if(VX71.undo[VX71.undo.length-1]!==t)VX71.undo.push(t);if(VX71.undo.length>80)VX71.undo.shift();VX71.redo=[];}
function vx71Undo(redo){
  const from=redo?VX71.redo:VX71.undo,to=redo?VX71.undo:VX71.redo,now=vx71State();let t;do t=from.pop();while(t===now);
  if(t==null)return false;to.push(now);DSV.shapes=JSON.parse(t);if(DSV.sel>=DSV.shapes.length)DSV.sel=-1;saveDsv();vx71Live();return true;
}
/* Redraws the drawing only. Rebuilding the whole panel took the slider and the colour picker out from under the finger. */
function vx71Live(){
  const st=$('#dsv-stage');if(!st)return;st.innerHTML=dsvSvg();const svg=st.querySelector('svg'),s=DSV.shapes[DSV.sel],k=svg.getBoundingClientRect().width,u=k>0?DSV.w/k:1;
  if(s){const b=vx71Box(s),g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','vx71-over');
    g.innerHTML=(s.t==='line'?'':`<rect x="${b.x-3*u}" y="${b.y-3*u}" width="${b.w+6*u}" height="${b.h+6*u}" stroke-width="${1.5*u}" stroke-dasharray="${5*u} ${4*u}"/>`)+
      vx71Grips(s).map(q=>`<circle cx="${q.x}" cy="${q.y}" r="${7*u}" stroke-width="${2*u}"/>`).join('');svg.appendChild(g);}
  const n=(DSV.shapes||[]).length,h=$('#dsv-help71');
  if(h)text44(h,(n===1?'1 shape':n+' shapes')+(s?'. Number '+(DSV.sel+1)+' is selected: drag it to move it, drag a dot to resize it.':VX71.tool==='draw'?'. Draw with a finger, a Pencil or the mouse.':'. Tap a shape to select it.'));
  const dis=(id,v)=>{const b=$(id);if(b)b.disabled=v;};dis('#dsv-undo71',!VX71.undo.length);dis('#dsv-redo71',!VX71.redo.length);
  ['#dsv-del','#dsv-dup71','#dsv-up71','#dsv-down71'].forEach(id=>dis(id,!s));const e=$('#dsv-edit71');if(e)e.hidden=!(s&&s.t==='text');
  $$('[data-vx71]').forEach(b=>{b.classList.toggle('on',b.dataset.vx71===VX71.tool);b.setAttribute('aria-pressed',b.dataset.vx71===VX71.tool);});
}
function vx71Pick(i){
  DSV.sel=i;const s=DSV.shapes[i];if(!s)return;
  if(/^#[0-9a-f]{6}$/i.test(s.fill||''))DSV.fill=s.fill;if(/^#[0-9a-f]{6}$/i.test(s.stroke||''))DSV.stroke=s.stroke;if(s.sw!=null)DSV.sw=+s.sw;
  const set=(id,v)=>{const e=$(id);if(e)e.value=v;};set('#dsv-fill',DSV.fill);set('#dsv-stroke',DSV.stroke);set('#dsv-sw',DSV.sw);
}
function vx71Bind(){
  const st=$('#dsv-stage');if(!st)return;const on=(id,f)=>{const b=$(id);if(b)b.onclick=f;},done=()=>{saveDsv();vx71Live();};
  const pos=ev=>{const r=st.querySelector('svg').getBoundingClientRect(),u=DSV.w/(r.width||DSV.w);return{x:(ev.clientX-r.left)*u,y:(ev.clientY-r.top)*u,u};};
  /* colours and the slider change the selected shape as you move them; one undo step for each use */
  [['#dsv-fill','fill'],['#dsv-stroke','stroke'],['#dsv-sw','sw']].forEach(([id,key])=>{const e=$(id);if(!e)return;let going=false;
    e.oninput=()=>{const v=key==='sw'?+e.value:e.value,s=DSV.shapes[DSV.sel];DSV[key]=v;if(s){if(!going)vx71Snap();going=true;s[key]=v;}vx71Live();saveDsv();};e.onchange=()=>{going=false;};});
  on('#dsv-del',()=>{if(DSV.sel<0)return;vx71Snap();DSV.shapes.splice(DSV.sel,1);DSV.sel=-1;done();});
  on('#dsv-clear',()=>{if(!DSV.shapes.length||!confirm('Clear every shape?'))return;vx71Snap();DSV.shapes=[];DSV.sel=-1;done();});
  on('#dsv-undo71',()=>vx71Undo());on('#dsv-redo71',()=>vx71Undo(true));
  on('#dsv-dup71',()=>{const s=DSV.shapes[DSV.sel];if(!s)return;vx71Snap();DSV.shapes.splice(DSV.sel+1,0,vx71Drag(s,'',18,18));DSV.sel++;done();});
  const swap=d=>()=>{const i=DSV.sel,j=i+d;if(i<0||j<0||j>=DSV.shapes.length)return;vx71Snap();[DSV.shapes[i],DSV.shapes[j]]=[DSV.shapes[j],DSV.shapes[i]];DSV.sel=j;done();};
  on('#dsv-up71',swap(1));on('#dsv-down71',swap(-1));
  on('#dsv-edit71',()=>{const s=DSV.shapes[DSV.sel];if(!s||s.t!=='text')return;const t=prompt('Text',s.text||'');if(!t)return;vx71Snap();s.text=t;done();});
  on('#dsv-big71',e=>full71(e.currentTarget.closest('.card'),true));
  on('#dsv-png71',async()=>{try{downloadBlob('drawing.png',as71Blob(await svgToPng(dsvSvg(),DSV.w*2,DSV.h*2)));}catch(e){toast('Could not make a PNG: '+(e&&e.message||e),4000);}});
  $$('[data-vx71]').forEach(b=>b.onclick=()=>{VX71.tool=b.dataset.vx71;if(VX71.tool==='draw')DSV.sel=-1;vx71Live();});
  const mine=e=>{if(e.cancelable)e.preventDefault();};['touchstart','touchmove'].forEach(n=>st.addEventListener(n,mine,{passive:false}));
  st.onpointerdown=ev=>{
    if(ev.pointerType==='mouse'&&ev.button>0)return;const now=Date.now(),act=pt71Take(VX71.drag&&{type:VX71.drag.type,at:0,len:99},ev.pointerType,VX71.tool==='draw'?PT71.pen:0,now);
    if(ev.pointerType==='pen')PT71.pen=now;if(act==='ignore')return;
    if(act==='replace'){DSV.shapes=JSON.parse(VX71.drag.was);VX71.drag=null;}
    const p=pos(ev),d=VX71.drag={id:ev.pointerId,type:ev.pointerType||'mouse',was:vx71State(),x:p.x,y:p.y,moved:false};try{st.setPointerCapture(ev.pointerId);}catch(_){}
    if(VX71.tool==='draw'){d.raw=[p.x,p.y];DSV.shapes.push({t:'path',p:d.raw,fill:'none',stroke:DSV.stroke,sw:Math.max(1,DSV.sw)});d.moved=true;return vx71Live();}
    const tol=(ev.pointerType==='touch'?20:8)*p.u,cur=DSV.shapes[DSV.sel],g=cur&&vx71Grips(cur).map(q=>({k:q.k,d:Math.hypot(q.x-p.x,q.y-p.y)})).sort((a,b)=>a.d-b.d)[0];
    if(g&&g.d<=tol)d.k=g.k;else{d.k='';vx71Pick(vx71Hit(DSV.shapes,p.x,p.y,tol/2));}
    d.from=DSV.shapes[DSV.sel];vx71Live();
  };
  st.onpointermove=ev=>{
    const d=VX71.drag;if(!d||ev.pointerId!==d.id)return;const all=ev.getCoalescedEvents?ev.getCoalescedEvents():[],p=pos(ev);
    if(d.raw){(all.length?all:[ev]).forEach(e=>{const q=pos(e);d.raw.push(q.x,q.y);});return vx71Live();}
    if(!d.from||(!d.moved&&Math.hypot(p.x-d.x,p.y-d.y)<3*p.u))return;
    d.moved=true;DSV.shapes[DSV.sel]=vx71Drag(d.from,d.k,p.x-d.x,p.y-d.y);vx71Live();
  };
  const up=ev=>{const d=VX71.drag;if(!d||ev.pointerId!==d.id)return;VX71.drag=null;
    if(d.raw)DSV.shapes[DSV.shapes.length-1].p=vx71Thin(d.raw,0.8);if(d.moved)vx71Snap(d.was);done();};
  st.onpointerup=up;st.onpointercancel=up;
  st.tabIndex=0;st.setAttribute('aria-label','Drawing. Arrow keys move the selected shape.');
  st.onkeydown=e=>{const a={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key],s=DSV.shapes[DSV.sel];
    if((e.metaKey||e.ctrlKey)&&/^z$/i.test(e.key)){e.preventDefault();return vx71Undo(e.shiftKey);}
    if(!s)return;if(/^(Delete|Backspace)$/.test(e.key)){e.preventDefault();return $('#dsv-del').click();}
    if(!a)return;e.preventDefault();vx71Snap();const n=e.shiftKey?10:1;DSV.shapes[DSV.sel]=vx71Drag(s,'',a[0]*n,a[1]*n);done();};
  vx71Live();
}

/* ═══ pictures and films: seen, named, kept ═══ */
const AS71={urls:{},io:null,more:{gen:24,design:24}};
function as71Fresh(area){(AS71.urls[area]||[]).forEach(u=>{try{URL.revokeObjectURL(u);}catch(_){}});AS71.urls[area]=[];}
/* Shows one kept file. It is read when it comes into view, so a library of large pictures opens at once. */
async function as71Load(el){
  if(!el||el._l71)return;el._l71=true;const area=el.dataset.area71,b=await (area==='gen'?genAssetBody:assetBody)(el.dataset.th71),d=as71Body(b);
  if(!d){el.textContent='Missing';el.classList.add('gone71');return;}
  const far=as71Far(d),u=far?d:URL.createObjectURL(as71Blob(d));if(!far)(AS71.urls[area]=AS71.urls[area]||[]).push(u);
  const v=/^data:video/i.test(d),m=document.createElement(v?'video':'img');if(v){m.controls=true;m.playsInline=true;m.preload='metadata';}else m.alt=el.dataset.name71||'';
  if(/^data:(audio|model|application)/i.test(d)){el.textContent='No preview';return;}
  m.src=u;el.textContent='';el.appendChild(m);
}
function as71Watch(root){
  const els=[...root.querySelectorAll('[data-th71]')];if(typeof IntersectionObserver==='undefined')return els.forEach(as71Load);
  if(AS71.io)AS71.io.disconnect();
  AS71.io=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){AS71.io.unobserve(x.target);as71Load(x.target);}}),{rootMargin:'300px'});els.forEach(e=>AS71.io.observe(e));
}
const as71Thumb=(area,a)=>`<div class="as71-pic" data-th71="${esc(a.id)}" data-area71="${area}" data-name71="${esc(a.name)}">Loading</div>`;
const as71Card=(area,a,extra)=>`<div class="as71-card">${as71Thumb(area,a)}<b title="${esc(a.name)}">${esc(a.name)}</b><span class="mini">${esc([a.kind,a.meta&&a.meta.model,String(a.ts||'').slice(0,16).replace('T',' ')].filter(Boolean).join(' · '))}</span>
  <div class="row"><button class="btn ghost small" data-save71="${esc(a.id)}">Download</button><button class="btn ghost small" data-send71="${esc(a.id)}">Send to</button>${extra||''}<button class="btn ghost small" data-drop71="${esc(a.id)}">Delete</button></div></div>`;
/* The buttons under every kept file, in Create and in Design. */
function as71Bind(root,area,redraw){
  const list=()=>area==='gen'?GEN_ASSETS:ASSET_INDEX,body=id=>(area==='gen'?genAssetBody:assetBody)(id),rec=id=>list().find(a=>a.id===id);
  root.querySelectorAll('[data-save71]').forEach(b=>b.onclick=async()=>as71Save(rec(b.dataset.save71),await body(b.dataset.save71)));
  root.querySelectorAll('[data-send71]').forEach(b=>b.onclick=async()=>{
    const a=rec(b.dataset.send71),d=as71Body(await body(b.dataset.send71)),old=b.nextElementSibling;if(old&&old.classList.contains('as71-send'))return old.remove();
    if(!a||!d)return toast('That file is missing from this browser',2600);
    const w=document.createElement('span');w.className='as71-send';w.innerHTML=connMenu(connMake(/^data:video/i.test(d)?'video':'image',d,a.name,area));b.after(w);connInit();
    const t=w.querySelector('.cx-b');if(t)t.hidden=true;setTimeout(()=>{const m=w.querySelector('.cx-menu');if(!m)return;m.hidden=false;const x=m.getBoundingClientRect();m.style.left=Math.min(0,innerWidth-10-x.right)+'px';m.style.right='auto';},0);});
  root.querySelectorAll('[data-drop71]').forEach(b=>b.onclick=async()=>{
    const a=rec(b.dataset.drop71);if(!a||!confirm('Delete “'+a.name+'” from this browser? This cannot be undone.'))return;
    if(area==='gen'){GEN_ASSETS=GEN_ASSETS.filter(x=>x.id!==a.id);saveGenAssets();await IDB.set('genasset.'+a.id,null);}else await assetDelete(a.id);redraw();});
  root.querySelectorAll('[data-more71]').forEach(b=>b.onclick=()=>{AS71.more[area]+=24;redraw();});
}
const as71More=(area,n)=>n>AS71.more[area]?`<button class="btn ghost" data-more71="1">Show ${Math.min(24,n-AS71.more[area])} more of ${n}</button>`:'';
function as71Design(grid){
  as71Fresh('design');grid.className='as71-grid';
  grid.innerHTML=ASSET_INDEX.slice(0,AS71.more.design).map(a=>as71Card('design',a)).join('')+as71More('design',ASSET_INDEX.length);
  as71Bind(grid,'design',()=>renderDesign());as71Watch(grid);
}

/* ── Create Studio ── */
const GEN71={run:null,said:'',bad:false,timer:0,busy:false,here:{}};
/* PURE. The shape that was picked, said in the request. It used to be kept with the picture and never asked for. */
function gen71Ask(prompt,size){
  const m=/^(\d+)x(\d+)$/.exec(String(size||''));if(!m||m[1]===m[2])return prompt;const w=+m[1],h=+m[2],g=(a,b)=>b?g(b,a%b):a,k=g(w,h);
  return prompt+'\n\nPicture shape: '+(w>h?'landscape':'portrait')+', '+w/k+':'+h/k+'.';
}
function gen71Shell(host,nav){
  if(!host.querySelector('#gen-keep71'))host.innerHTML='<div id="gen-nav71"></div><div id="gen-body"></div><div id="gen-keep71" hidden></div>';
  host.querySelector('#gen-nav71').innerHTML=nav;
}
/* Photopea lives in a frame, and a frame that is rebuilt starts again empty. It keeps its own place, so an open picture
   is still there after Export, after another tab, and after a picture finishes in the background. */
function gen71Body(){
  const body=$('#gen-body'),keep=$('#gen-keep71'),pp=GENTAB==='photopea';draft71Take(body);body.hidden=pp;keep.hidden=!pp;if(!pp)return body;
  body.innerHTML='';if(!keep.firstElementChild)genUiPhotopea(keep);
  const s=$('#ppea-load');if(s){const v=s.value;s.innerHTML='<option value="">Pick a picture to load</option>'+GEN_ASSETS.filter(a=>a.kind==='image').slice(0,40).map(a=>`<option value="${esc(a.id)}">${esc(a.name)}</option>`).join('');s.value=v;}
  return null;
}
function gen71After(body){
  draft71Put(body);
  if(GENTAB==='image')gen71Paint();
  if(GENTAB==='video'){gen71Jobs();gen71Tick();}
  if(GENTAB==='assets'){as71Bind(body,'gen',()=>renderGenStudio());as71Watch(body);}
}
const gen71List=()=>{as71Fresh('gen');return `<div class="as71-grid">${GEN_ASSETS.slice(0,AS71.more.gen).map(a=>as71Card('gen',a,/^(model|3d|model3d)$/.test(a.kind)?`<button class="btn ghost small" data-p3send="${esc(a.id)}">Send to 3D Printer</button>`:'')).join('')}${as71More('gen',GEN_ASSETS.length)}</div>`;};
function gen71Paint(){
  const b=$('#gen-run'),o=$('#gen-out'),r=$('#gen-results');if(!b)return;
  b.textContent=GEN71.run?'Stop':'Generate';b.classList.toggle('danger',!!GEN71.run);
  if(o){o.textContent=GEN71.run?'Making your picture. You can leave this page; it is kept in Assets.':GEN71.said;o.style.color=GEN71.bad&&!GEN71.run?'var(--bad)':'';}
  if(!r)return;const l=GEN_ASSETS.filter(a=>a.kind==='image').slice(0,6),key=l.map(a=>a.id).join();if(r._k71===key)return;r._k71=key;
  as71Fresh('gen');r.className='as71-grid';r.innerHTML=l.map(a=>as71Card('gen',a)).join('');as71Bind(r,'gen',()=>renderGenStudio());l.length&&r.querySelectorAll('[data-th71]').forEach(as71Load);
}
async function gen71Run(){
  if(GEN71.run){GEN71.run.abort();return;}
  const p=($('#gen-prompt').value||'').trim();if(!p)return toast('Write a prompt first');
  const ctl=GEN71.run=new AbortController();GEN71.said='';GEN71.bad=false;gen71Paint();
  const res=await genImage(p,{size:GENCFG.size,seed:($('#gen-seed').value||'').trim(),signal:ctl.signal});GEN71.run=null;
  const n=res.ok?res.images.length:0;GEN71.bad=!n;
  GEN71.said=n?(n===1?'Your picture is ready.':n+' pictures are ready.'):ctl.signal.aborted?'Stopped.':res.ok?'The picture came back but could not be stored. Free some space and try again.':String(res.error)+(res.fix?'. '+res.fix:'');
  if(ctl.signal.aborted)GEN71.bad=false;
  if($('#gen-run')&&currentView()==='gen')gen71Paint();else toast(n?'Your picture is ready in Create Studio':'Create Studio: '+GEN71.said,3600);
}
/* ── films ── A film takes minutes, so it is asked for and then fetched. It was asked for, paid for and never fetched. */
/* PURE. What a provider says about a film: running, failed (why), or ready (where). */
function gen71Read(via,d){
  const why=e=>String(e&&(e.message||e.detail)||e||'').slice(0,240)||'the provider gave no reason';if(!d||typeof d!=='object')return{state:'running'};
  if(via==='replicate'){
    if(d.status==='succeeded'){const u=[].concat(d.output||[]).map(x=>typeof x==='string'?x:x&&x.url).filter(x=>/^https:/.test(x||''));return u.length?{state:'ready',urls:u}:{state:'failed',error:'it finished without a film'};}
    return /^(failed|canceled|aborted)$/.test(d.status||'')?{state:'failed',error:why(d.error)}:{state:'running'};
  }
  if(d.error)return{state:'failed',error:why(d.error)};if(!d.done)return{state:'running'};
  const r=(d.response&&d.response.generateVideoResponse)||d.response||{},l=r.generatedSamples||r.generatedVideos||r.videos||[];
  const u=l.map(x=>{const v=x&&(x.video||x)||{},b=v.bytesBase64Encoded||v.videoBytes;return b?'data:'+(v.mimeType||'video/mp4')+';base64,'+b:v.uri||v.url||'';}).filter(x=>/^(https:|data:video)/.test(x));
  return u.length?{state:'ready',urls:u}:{state:'failed',error:(r.raiMediaFilteredReasons||[])[0]||'it finished without a film'};
}
const gen71Via=j=>{const m=GEN_VIDEO_MODELS.find(x=>x.id===j.model);return m?m.via:/^(models|operations)\//.test(j.op||'')?'gemini':'replicate';};
/* The film itself. Google wants the key with it; the key goes to Google's own address and nowhere else. */
async function gen71File(url,via){
  if(/^data:/.test(url))return url;
  const headers=via==='gemini'&&new URL(url).origin===new URL(GEN_PROVIDERS.gemini.base).origin?{'x-goog-api-key':GENCFG.geminiKey}:{};
  const read=async r=>{if(!r.ok)throw new Error('the provider answered '+r.status);const b=await r.blob();if(/json|html/.test(b.type||''))throw new Error('the provider sent a message and not a film');
    return await new Promise((res,rej)=>{const f=new FileReader();f.onload=()=>res(String(f.result).replace(/^data:(application\/octet-stream|binary\/octet-stream|)(?=[;,])/,'data:video/mp4'));f.onerror=()=>rej(new Error('it could not be read'));f.readAsDataURL(b);});};
  try{return await read(await fetch(url,{headers,signal:deadline(DL_WORK)}));}
  catch(e){if(!BRIDGE_INFO)throw e;
    return await read(await fetch(bridgeBase()+'/proxy',{method:'POST',signal:deadline(DL_WORK),headers:{'Content-Type':'application/json','X-GlassBox-Token':BRIDGE_TOKEN},body:JSON.stringify({url,method:'GET',headers})}));}
}
async function gen71Keep(j){
  genJobUpdate(j.id,{state:'saving',note:''});gen71Jobs();let n=0,err='';
  for(const u of GEN71.here[j.id]||j.urls||[]){try{const d=await gen71File(u,gen71Via(j));if(await genSaveAsset({kind:'video',name:String(j.prompt||'film').slice(0,60),dataUrl:d,meta:{model:j.model,prompt:j.prompt}}))n++;else err='browser storage is full';}catch(e){err=String(e&&e.message||e);}}
  genJobUpdate(j.id,n?{state:'done',ended:j.ended||Date.now(),note:'',urls:null}:{state:GEN71.here[j.id]||(j.urls||[]).length?'ready':'failed',note:'Could not fetch it: '+err});
  gen71Jobs();if(n)toast('Your film is ready in Create Studio, Assets',4000);return n;
}
async function gen71Check(j){
  const via=gen71Via(j),key=via==='gemini'?GENCFG.geminiKey:GENCFG.replicateKey;
  if(Date.now()-(j.started||0)>48*3600e3){genJobUpdate(j.id,{state:'failed',ended:Date.now(),error:'it is more than two days old, and the provider no longer keeps it'});return;}
  if(!key)return void genJobUpdate(j.id,{note:'Add the '+GEN_PROVIDERS[via].label+' key in Keys to fetch it.'});
  const r=via==='gemini'?await genFetch(GEN_PROVIDERS.gemini.base+'/'+j.op+'?key='+encodeURIComponent(key),{method:'GET'}):await genFetch(GEN_PROVIDERS.replicate.base+'/predictions/'+encodeURIComponent(j.op),{method:'GET',headers:{Authorization:'Bearer '+key}});
  if(!r.ok)return void genJobUpdate(j.id,{miss:(j.miss||0)+1,note:'Could not check just now: '+String(r.error).slice(0,160)});
  const s=gen71Read(via,r.data);
  if(s.state==='failed')return void genJobUpdate(j.id,{state:'failed',ended:Date.now(),error:s.error,note:''});
  if(s.state==='running')return void genJobUpdate(j.id,{state:'running',miss:0,note:''});
  if(s.urls.some(u=>/^data:/.test(u)))GEN71.here[j.id]=s.urls;                      // the film itself is too large for the queue's own storage
  genJobUpdate(j.id,{state:'ready',ended:Date.now(),urls:s.urls.filter(u=>!/^data:/.test(u)),miss:0,note:''});
  if(via==='gemini')await gen71Keep(j);else toast('Your film is ready. Open Create Studio, Video, to save it.',4600);
}
/* PURE. An order that was being sent when the page closed: nothing will ever answer it, and it had no Remove button. */
const gen71Lost=j=>!j.op&&/^(submitting|queued|running)$/.test(j.state||'')&&Date.now()-(j.started||0)>600000;
const gen71Open=()=>GEN_JOBS.filter(j=>j.op&&j.state==='running');
/* Looks every ten seconds while a film is being made and the page is in view, less often when the provider does not answer. */
function gen71Tick(){
  if(GEN71.timer||!gen71Open().length)return;const slow=gen71Open().every(j=>(j.miss||0)>4);
  GEN71.timer=setTimeout(async()=>{GEN71.timer=0;if(!document.hidden&&!GEN71.busy)await gen71All();gen71Tick();},slow?60000:10000);
}
async function gen71All(){
  GEN71.busy=true;try{for(const j of gen71Open()){try{await gen71Check(j);}catch(e){genJobUpdate(j.id,{miss:(j.miss||0)+1,note:String(e&&e.message||e).slice(0,160)});}}}finally{GEN71.busy=false;gen71Jobs();}
}
/* The queue, newest first. */
function gen71JobsHtml(){
  const say={submitting:'sending',queued:'waiting',running:'being made',saving:'being saved',ready:'ready to save',done:'in Assets',failed:'failed'};
  const took=j=>{const ms=(j.ended||Date.now())-(j.started||Date.now());return ms<60000?Math.round(ms/1000)+'s':Math.floor(ms/60000)+'m '+Math.round(ms%60000/1000)+'s';};
  return GEN_JOBS.length?`<div class="ds-audit">${GEN_JOBS.slice(0,12).map(j=>`<div class="ds-arow${j.state==='failed'?' fail':''}" style="flex-wrap:wrap">
      <div style="flex:1 1 200px;min-width:0"><b>${esc(String(j.prompt||'').slice(0,60))}</b><div class="help" style="margin:2px 0 0">${esc(j.model)} · ${esc(say[j.state]||j.state)}${j.error?': '+esc(j.error):''}${j.note?'. '+esc(j.note):''}</div></div>
      ${j.state==='failed'&&!j.ended?'':`<span class="chip-sm">${esc(took(j))}</span>`}
      ${j.state==='running'?`<button class="btn ghost small" data-vchk71="${esc(j.id)}">Check now</button>`:''}${j.state==='ready'?`<button class="btn small" data-vkeep71="${esc(j.id)}">Save the film</button>`:''}
      ${/^(failed|done|ready)$/.test(j.state)?`<button class="btn ghost small" data-vdrop71="${esc(j.id)}">Remove</button>`:''}</div>`).join('')}</div>`:'<p class="help">No films yet.</p>';
}
function gen71Jobs(){
  const h=$('#gen-jobs71');if(!h)return;h.innerHTML=gen71JobsHtml();const job=(b,k)=>GEN_JOBS.find(j=>j.id===b.dataset[k]);
  h.querySelectorAll('[data-vchk71]').forEach(b=>b.onclick=async()=>{const j=job(b,'vchk71');if(!j)return;b.disabled=true;b.textContent='Checking';await gen71Check(j);gen71Jobs();gen71Tick();});
  h.querySelectorAll('[data-vkeep71]').forEach(b=>b.onclick=()=>{const j=job(b,'vkeep71');if(j)gen71Keep(j);});
  h.querySelectorAll('[data-vdrop71]').forEach(b=>b.onclick=()=>{const j=job(b,'vdrop71');if(!j||(j.state==='ready'&&!confirm('This film is not saved yet. Remove it?')))return;GEN_JOBS=GEN_JOBS.filter(x=>x!==j);saveGenJobs();gen71Jobs();});
}

/* ── Sites: what was built stays until you build another ── */
const DSS71={ctl:null,err:''};
const dss71Save=()=>store.set('dss71',{target:DSS.target,kind:DSS.kind,brief:DSS.brief,out:DSS.out,made:DSS.made||null});
function dss71Show(){
  const o=$('#dss-out'),b=$('#dss-go'),s=$('#dss-status');if(!o)return;
  if(b)b.textContent=DSS71.ctl?'Stop':'Build it';if(s)s.textContent=DSS71.ctl?'Building. You can open another panel; the result is kept here.':'';
  const made=DSS.made||{target:DSS.target,kind:DSS.kind},raw=String(DSS.out||''),multi=/^(react|next)$/.test(made.target);
  const err=DSS71.err?`<p class="help" style="color:var(--bad)">${esc(DSS71.err)}</p>`:'';if(!raw){o.innerHTML=err;return;}
  const files=multi?parseFiles(raw):null,names=multi?Object.keys(files).sort():[],nm=String(made.kind||'site').replace(/\W+/g,'-');
  const head=`<p class="help">Built: ${esc(made.kind)}, ${esc((DSS_TARGETS.find(x=>x.id===made.target)||{}).label||made.target)}${made.cost?' · '+esc(money(made.cost)):''}${made.cut?'. The answer was cut off at the length limit, so the end is missing.':''}</p>`;
  o.innerHTML=err+head+(multi?(names.length?`<table class="tbl"><tbody>${names.map(f=>`<tr><td class="mono cell-sm">${esc(f)}</td><td class="cell-sm">${files[f].length.toLocaleString()} characters</td></tr>`).join('')}</tbody></table>`:'<p class="help">No files came back in the expected format.</p>')
      :`<iframe id="dss-frame71" title="The page that was built" style="width:100%;height:56vh;border:1px solid var(--edge);border-radius:12px;background:#fff" sandbox="allow-scripts allow-pointer-lock"></iframe>`)+
    (multi&&!names.length?'':`<div class="row" style="gap:8px;margin-top:8px"><button class="btn small" id="${multi?'dss-zip':'dss-dl'}">${multi?'Download .zip':'Download HTML'}</button>
      ${multi?connMenu(connMake('files',names.map(name=>({name,content:files[name]})),made.kind,'design')):connMenu(connMake('html',raw,made.kind,'design'))}</div>`);
  const f=$('#dss-frame71');if(f)f.srcdoc=play56Doc(raw);
  const z=$('#dss-zip');if(z)z.onclick=async()=>downloadBlob(nm+'.zip',await makeZip(files));const d=$('#dss-dl');if(d)d.onclick=()=>downloadText(nm+'.html',raw,'text/html');
  connInit();
}
async function dss71Build(t){
  if(DSS71.ctl){DSS71.ctl.abort();return;}
  const brief=($('#dss-brief').value||'').trim();if(!brief)return toast('Say what the site is for',2200);
  const made={target:DSS.target,kind:DSS.kind},multi=/^(react|next)$/.test(made.target),ctl=DSS71.ctl=new AbortController();DSS71.err='';dss71Show();
  try{
    const tok=Object.entries(t.colour).map(([k,v])=>k+': '+v).join('; ');
    const acc=await streamComplete({model:settings.archModel,maxTokens:9000,_view:'design',messages:[{role:'system',content:
      'Build a '+made.kind+' as '+(DSS_TARGETS.find(x=>x.id===made.target)||{}).label+'.\n\n'+
      (multi?'Return each file as ===FILE: path=== followed by its full contents. It must run with npm i && npm run dev and no dependencies beyond the framework itself.\n'
        :'Return ONE complete HTML document. Everything inline. No build step, no bundler. No markdown fences.\n')+
      (made.target==='tail'?'Use the Tailwind CDN script.\n':'')+(made.target==='three'?'Use an importmap pointing at a real three.js CDN build.\n':'')+
      '\nUSE THESE DESIGN TOKENS — they are the user\'s own and the point of generating here rather than anywhere else:\n'+tok+'\nBorder radius '+(UI.radius||14)+'px.\n\n'+
      'Write real copy, not lorem ipsum. Make it responsive. Every interactive element needs a visible focus style and a real accessible name.'+skillBlockFor('design')},
      {role:'user',content:brief}]},null,ctl.signal,'dss-build');
    const raw=String(acc.content||'').replace(/```(?:html|jsx|tsx)?/g,'').trim();if(!raw)throw new Error('the model answered with nothing');
    DSS.out=raw;DSS.made=Object.assign(made,{cost:acc.cost||0,at:Date.now(),cut:acc.finishReason==='length'});dss71Save();
  }catch(e){DSS71.err=ctl.signal.aborted?'Stopped. Nothing was replaced.':'That did not work: '+String(e&&e.message||e);}
  DSS71.ctl=null;dss71Show();if(!$('#dss-out'))toast(DSS71.err||'Your site is ready in Design Studio, Sites',3600);
}

/* ── Artifacts ── */
/* PURE. What a kept build is. One stylesheet or one script is not a web page. */
function art71Kind(files){const n=Object.keys(files||{});return n.length>1?'app':n.length?artKindOf('',String(files[n[0]]).slice(0,600),n[0]):'other';}
const art71First=c=>{const f=(c&&c.files)||{};return f[c.entry]!=null?f[c.entry]:f[Object.keys(f)[0]]||'';};
/* PURE. The name an export gets. A single file keeps its own ending, and a title that already has one is not given two. */
function art71Name(title,files,ext){
  const t=String(title||'artifact'),n=Object.keys(files||{}),own=n.length===1?(/\.([a-z0-9]{1,8})$/i.exec(n[0])||[])[1]:'',has=(/\.(html?|css|m?js|jsx|tsx?|py|json|csv|tsv|md|txt|svg|xml|ya?ml|sql|sh|oui)$/i.exec(t)||[])[1];
  return has?t:t+'.'+(own||ext);
}
/* The site's security policy plays films from a blob address and refuses data: ones. */
function art71Media(c){
  if(!/^data:/.test(c))return c;if(art71Media.u)try{URL.revokeObjectURL(art71Media.u);}catch(_){}
  return art71Media.u=URL.createObjectURL(as71Blob(c));
}
/* The preview is under the list, which can be very long; on a phone a tap seemed to do nothing. */
function art71See(){setTimeout(()=>{const v=$('#art-view');if(v&&!v.hidden)v.scrollIntoView({block:'start',behavior:'smooth'});},60);}

/* ── Creations and the Launcher ── */
const CR71={n:60};
const cr71More=n=>n>CR71.n?`<button class="btn ghost" id="cr-more71">Show ${Math.min(60,n-CR71.n)} more of ${n}</button>`:'';
function cr71Bind(host){
  const m=host.querySelector('#cr-more71');if(m)m.onclick=()=>{CR71.n+=60;renderCreations();};
  host.querySelectorAll('[data-crname71]').forEach(b=>b.onclick=()=>{const c=CREATIONS.find(x=>x.id===b.dataset.crname71);if(!c)return;const t=(prompt('Name',c.title)||'').trim();if(!t||t===c.title)return;c.title=t.slice(0,140);saveCreations();renderCreations();});
}
/* The pictures, sound and fonts of a project, as the files they were. They used to be left out of the .zip. */
function lx71Assets(assets){
  const out={};let linked=0;
  for(const n of Object.keys(assets||{})){const m=/^data:[^,]*;base64,([\s\S]*)$/.exec(String(assets[n]));if(!m){linked++;continue;}
    try{const b=atob(m[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);out[n]=u;}catch(_){linked++;}}
  return{files:out,linked};
}

document.addEventListener('input',e=>{const id=e.target&&e.target.id;if(id&&DRAFT71_IDS.includes(id))draft71Set(id,e.target.value);});
addEventListener('DOMContentLoaded',()=>{setTimeout(()=>{GEN_JOBS.forEach(j=>{if(/^(saving|ready)$/.test(j.state)&&!GEN71.here[j.id])j.state=(j.urls||[]).length?'ready':j.op?'running':'failed';});   /* a film that came back as bytes is asked for again: it is paid for, and the provider keeps it two days */
  GEN_JOBS.filter(gen71Lost).forEach(j=>genJobUpdate(j.id,{state:'failed',ended:Date.now(),error:'the page was closed before the provider confirmed it. Look on its own site before you ask again'}));gen71Jobs();gen71Tick();},6000);});

