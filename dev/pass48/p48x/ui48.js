/* ═══════════════════ PASS 48 — the owner's two interface requests ═══════════════════
   · "Run the gauntlet" in the ⋯ menu, under the current project and above Fullscreen; its tooltip (after the usual hover
     delay) says "System health check-up".
   · Each suggestion in the bar can be dismissed on its own (✕); clicking it still acts; the bar's own switch still turns
     all of them off for anyone who wants that. Dismissed ones come back with "↺ N dismissed". A toast can be clicked away. */
/* PURE. A suggestion's identity: numbers change (spend, counts) without making it a new suggestion. */
function sug48Key(surface,text,action){return String(surface||'')+'|'+String(action||'')+'|'+String(text||'').replace(/\d+(?:[.,]\d+)*/g,'#').trim();}
function sug48Hidden(surface,text,action){try{return !!(SUGGEST.dismissed&&SUGGEST.dismissed[sug48Key(surface,text,action)]);}catch(_){return false;}}
function sug48Hide(s){SUGGEST.dismissed=Object.assign({},SUGGEST.dismissed||{});SUGGEST.dismissed[sug48Key(s.surface,s.text,s.action)]=Date.now();saveSuggest();}
document.addEventListener('click',e=>{
  const t=e.target;if(!t||!t.closest)return;
  if(t.closest('#gauntBtn')){e.preventDefault();try{const sh=document.getElementById('tb-sheet');if(sh)sh.classList.remove('on');}catch(_){}gauntletQuickRun();return;}
  const ts=t.closest('#toast');if(ts&&ts.classList.contains('show')){ts.classList.remove('show');clearTimeout(toast._t);}
});
