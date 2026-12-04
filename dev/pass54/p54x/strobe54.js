/* ═══════════════════ PASS 54 — live previews never strobe ═══════════════════
   A preview frame that is given new content reloads, and a reloading frame shows its empty background for a moment. When
   that happened on every streamed chunk (Generative UI rebuilt its HtmlApp frame dozens of times a second), the preview
   flashed white and dark fast enough to be a seizure risk. Now:
     • Generative UI shows a calm placeholder for an app until the answer is complete, then starts the app once.
     • Every live preview frame reloads at most once per 0.7 s (the newest content wins), and fades in over a dark
       backdrop instead of flashing — well under the three-flashes-per-second line in WCAG 2.3.1. */
function safeSrcdoc54(f,html,minGap){
  if(!f)return;const st=f.__s54||(f.__s54={last:0,t:0,next:''});st.next=String(html==null?'':html);
  const apply=()=>{st.t=0;st.last=Date.now();if(f.srcdoc===st.next)return;
    f.classList.add('fade54');f.classList.remove('on54');
    const show=()=>{f.classList.add('on54');};f.addEventListener('load',show,{once:true});setTimeout(show,1500);
    f.srcdoc=st.next;};
  const gap=minGap||700,since=Date.now()-st.last;
  if(since>=gap&&!st.t)apply();else if(!st.t)st.t=setTimeout(apply,Math.max(0,gap-since));
}
/* PURE. How big an app being streamed is, for the placeholder. */
const strobe54Kb=html=>Math.max(1,Math.round(String(html||'').length/1024));
