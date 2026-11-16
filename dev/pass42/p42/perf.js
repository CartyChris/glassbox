/* ═══════════════════ PASS 42 — PERFORMANCE: DO THE WORK ONCE ═══════════════════
   Measured first (pw/perf42.mjs, 4x CPU throttle), then fixed where the profile pointed — none of it was compute:
     · every tab switch re-ran applyUI, which rewrote all 60 sidebar buttons three times (legacy label → emoji → icon),
       re-inserted every group chip, and read layout in between (forced reflow of a 27k-node page)
     · a streamed answer re-rendered the whole message — Markdown, tool cards, footer — on every token
     · finishing a turn rebuilt the entire thread's HTML
     · the hidden 3D editor and the hidden Brain graph drew 60 frames a second, forever
     · boot scanned all 27k nodes (59 hidden views) for emoji before first paint
   The fixes are caches and guards, each keyed on exactly what its output depends on, so nothing renders differently. */
const P42={mdHit:0,mdMiss:0,threadKept:0,threadPatched:0,streamFrames:0,streamCalls:0,raf:0,edgeRaf:0,seen:new WeakSet()};
/* PURE. Where a streaming Markdown source can be cut so that md40(head)+md40(tail) === md40(whole): the last blank
   line that is outside a code fence, a table and a list item's continuation. 0 = no safe cut yet. */
function md42Cut(src){
  const s=String(src||'');let cut=0,fence=null,pos=0;
  const lines=s.split('\n');
  for(let i=0;i<lines.length;i++){
    const l=lines[i],m=l.match(/^\s*(```|~~~)/);
    if(m){if(!fence)fence=m[1];else if(l.trim().startsWith(fence))fence=null;}
    else if(!fence&&!l.trim()&&i>0&&i<lines.length-1){
      /* the next non-blank line must not be an indented continuation of a list */
      let j=i+1;while(j<lines.length&&!lines[j].trim())j++;
      if(j<lines.length&&!/^\s{2,}\S/.test(lines[j]))cut=pos+l.length+1;
    }
    pos+=l.length+1;
  }
  return Math.min(cut,s.length);
}
/* Markdown for a message, rendered once: finished messages are cached by their text; a streaming message keeps the
   HTML of everything before the last safe cut and renders only the tail. */
function md42(m){
  const src=String(m.content||'');
  const c=m._md42;
  if(c&&c.src===src){P42.mdHit++;return c.html;}
  let html;
  if(m.streaming&&src.length>400){
    const cut=md42Cut(src);
    if(cut>0){
      let head=c&&c.cut?c:null;
      if(!head||cut<head.cut||src.slice(0,head.cut)!==head.headSrc){head={cut,headSrc:src.slice(0,cut),headHtml:md40(src.slice(0,cut))};P42.mdMiss++;}
      else if(cut>head.cut){head={cut,headSrc:src.slice(0,cut),headHtml:head.headHtml+md40(src.slice(head.cut,cut))};P42.mdHit++;}
      else P42.mdHit++;
      html=head.headHtml+md40(src.slice(cut));
      Object.defineProperty(m,'_md42',{value:{src,html,cut:head.cut,headSrc:head.headSrc,headHtml:head.headHtml},enumerable:false,configurable:true,writable:true});
      return html;
    }
  }
  P42.mdMiss++;html=md40(src);
  Object.defineProperty(m,'_md42',{value:{src,html},enumerable:false,configurable:true,writable:true});
  return html;
}
/* The thread, keyed: a message whose HTML did not change keeps its DOM node (and its scroll position, open panels and
   hydrated widgets); only changed or new messages are written. */
function thread42(th,c){
  const want=c.msgs.map((m,i)=>asstMsgHTML(m,i));
  const kids=th.children;
  const fresh=th._chat42!==c.id||kids.length>want.length||[...kids].some(k=>!('_h42' in k));
  const touched=[];
  if(fresh){
    th.innerHTML=want.join('');th._chat42=c.id;
    for(let i=0;i<kids.length;i++)kids[i]._h42=want[i];
    P42.threadPatched+=want.length;touched.push(th);
  }else{
    for(let i=0;i<want.length;i++){
      const k=kids[i];
      if(k&&k._h42===want[i]){P42.threadKept++;continue;}
      if(k)k.outerHTML=want[i];else th.insertAdjacentHTML('beforeend',want[i]);
      const n=kids[i];if(n){n._h42=want[i];touched.push(n);}
      P42.threadPatched++;
    }
  }
  return touched;
}
/* Streaming: at most one render per frame, however fast the tokens arrive. */
function stream42(){
  P42.streamCalls++;
  if(P42.raf)return;
  P42.raf=requestAnimationFrame(()=>{P42.raf=0;P42.streamFrames++;try{renderAsstStreamNow();}catch(e){console.warn('stream',e);}});
}
function stream42Flush(){if(P42.raf){cancelAnimationFrame(P42.raf);P42.raf=0;}}
/* PURE. What applyTabMode's output depends on. Same signature → the bar is already right. */
function tabSig42(o){
  return JSON.stringify([o.mode,o.rank,o.folded,o.groups,o.folded&&o.folded.length?o.active:'',o.tabs,o.icons,o.shell]);
}
/* Emoji scan of a view the first time it is shown (boot scans only what is on screen). */
function emo42Visit(view){
  const el=document.getElementById('view-'+view);
  if(!el||P42.seen.has(el))return false;
  P42.seen.add(el);emo39Scan(el);return true;
}
