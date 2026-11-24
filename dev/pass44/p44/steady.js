/* ═══════════════════ PASS 44 — STEADY ═══════════════════
   A phone reported flashing, descriptions that expand and contract, and heavy lag, in the Home Screen app. Reproduced on an
   iPhone Air simulator (iOS 27) with the app installed; the causes, each measured:
     · the bottom-gap correction and iOS's own viewport answered each other 28 times a second (see ds44)
     · long descriptions were painted in full and folded 350 ms later, on every page and every re-render (44 of 128 panels)
     · every page switch rewrote ~250 attributes and ~20 custom properties with the values they already had
     · the 3D editor drew at 60 frames a second from boot (and kept rendering after it was left)
     · an activity line appeared and disappeared above the page, moving all of it
   Rules that came out of it: never size the page from a number the size itself changes; decide how text looks before it is
   painted; write only what changed. */
/* Write only what changed (the same rule as attr43, for styles and text). */
function css44(el,k,v){if(el.style.getPropertyValue(k)!==v)el.style.setProperty(k,v);}
function cssDel44(el,k){if(el.style.getPropertyValue(k)!=='')el.style.removeProperty(k);}
function text44(el,v){if(el&&el.textContent!==v)el.textContent=v;}
/* PURE. The Home Screen fit setting: 'auto' and 'off' are CSS only; a number is a manual lowering in points. */
function fit44(setting){
  if(setting==='off')return 'off';
  if(setting===''||setting==null||setting==='auto'||!Number.isFinite(+setting))return 'auto';
  return Math.max(0,Math.min(160,Math.round(+setting)));
}
/* PURE. How a long description is folded without looking at the screen: on a phone-width column anything the rule selects
   (260+ characters) is over two lines; a hidden one on a wide screen is folded only when it must be. null = measure it. */
function foldGuess44(chars,width,visible){
  if(width<700)return true;
  if(!visible)return chars>=480;
  return null;
}
const CLAMP44={open:new Set()};
const clampKey44=el=>{const t=(el.textContent||'').trim();return t.length+':'+t.slice(0,160);};
/* PURE. The roots a batch of mutations needs scanned: the changed containers, without ones inside another. */
function scanRoots44(targets){
  const a=[...new Set(targets)].filter(t=>t&&t.nodeType===1&&t.isConnected!==false);
  return a.length>24?null:a.filter(t=>!a.some(o=>o!==t&&o.contains(t)));
}
/* A frame that is off screen draws nothing: the app tells it when it can be seen. */
function frameVisible44(frame,fn){
  if(!frame||frame._vis44)return;frame._vis44=1;
  if(typeof IntersectionObserver!=='function'){fn(true);return;}
  new IntersectionObserver(es=>{fn(es[es.length-1].isIntersecting);}).observe(frame);
}

/* ── Home Screen app: is the full screen really ours? ──
   PURE. Once the page is as tall as the screen iOS hands over the full viewport (within a few frames). A build that never
   does would cut the bar off, so after three looks the page falls back to what is visible — once per orientation, and
   nothing it measures can change because of the answer (the answer is final). */
function fitVerdict44(inner,shell,tries){return inner>=shell-2?'full':tries>=3?'short':'wait';}
const VP44={ori:'',tries:0,t:0,done:false};
function vpSettle44(){
  const de=document.documentElement,o=innerWidth>innerHeight?'l':'p';
  if(VP44.ori!==o){VP44.ori=o;VP44.tries=0;VP44.done=false;attr43(de,'data-short44','0');}
  clearTimeout(VP44.t);
  if(VP44.done||!standalone39()||fit44(HUB39.gap)!=='auto')return;
  VP44.t=setTimeout(()=>{
    if(document.hidden||NAV43.kb||kbUp44())return;          // looked at again when it is visible or the keyboard has gone
    const v=fitVerdict44(Math.max(innerHeight,window.visualViewport?visualViewport.height:0),de.offsetHeight,++VP44.tries);
    if(v==='wait')return vpSettle44();
    VP44.done=true;if(v==='short')attr43(de,'data-short44','1');
  },700);
}
/* ── The keyboard ──
   PURE. Is something taking a keyboard's worth of room? Compared with the tallest area seen at this width, because some iOS
   versions shrink the whole viewport for it and some only the visible part. A pinch-zoomed page is not a keyboard. */
function kbTakes44(full,visible,scale){return !(scale>1.05)&&full-visible>150;}
function kbUp44(){
  const v=window.visualViewport;if(!v)return false;
  if(NAV43.w!==innerWidth){NAV43.w=innerWidth;NAV43.full=0;}
  NAV43.full=Math.max(NAV43.full,innerHeight,v.height);
  return kbTakes44(NAV43.full,v.height,v.scale);
}
