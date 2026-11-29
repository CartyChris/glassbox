/* ═══════════════════ PASS 47 — nothing scrolls sideways on a phone ═══════════════════
   The stylesheet makes every page fit. overflow-x:hidden still lets focus(), scrollIntoView() and a find-in-page slide a
   page sideways, which is how Settings ended up shifted left with its text cut off; this puts it back the moment it
   moves. One passive listener for the whole document; it does nothing on a wide screen. */
const LAY47_Q='(max-width:760px),(pointer:coarse) and (max-width:1024px)';
function lay47Phone(){try{return matchMedia(LAY47_Q).matches;}catch(_){return false;}}
/* `phone` may be given (the self-test checks both cases at any window width); the listener lets the media query decide */
function lay47Reset(t,phone){
  if(!(phone!=null?phone:lay47Phone()))return false;
  if(!t||t===document||t===document.documentElement||t===document.body){if(window.scrollX){window.scrollTo(0,window.scrollY);return true;}return false;}
  if(t.classList&&t.classList.contains('view')&&t.scrollLeft){t.scrollLeft=0;return true;}
  return false;
}
function initLay47(){
  if(initLay47.done)return;initLay47.done=true;
  document.addEventListener('scroll',e=>lay47Reset(e.target),{capture:true,passive:true});
}
initLay47();
