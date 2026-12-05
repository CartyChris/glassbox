/* ═══ PASS 57 — the fixer checks a clean copy before it spends anything ═══
   A case that passes on an untouched copy of this very build fails because of something in this browser (its saved data, a
   banner over a control, the self-test's own leftovers) — not because of GlassBox's code, so no edit can fix it. Both of
   the owner's "Not fixed" cases were like that. Now those are reported as "nothing to fix in the code", with no model call. */
/* PURE. Which target cases fail on the untouched copy (real) and which only fail here (only). No copy result: assume real. */
function gfx57Env(base,ids){
  const list=(ids||[]).slice();if(!base||!Array.isArray(base.fails))return{real:list,only:[]};
  const f=new Set(base.fails);return{real:list.filter(id=>f.has(id)),only:list.filter(id=>!f.has(id))};
}
/* Run the failing cases again here, after the dialog closed nothing over the page. */
function gfx57Recheck(ids){
  try{GAUNTLET_LAST=gauntletRun();}catch(e){return toast('The self-test could not run: '+e.message,4000);}
  const still=(GAUNTLET_LAST.results||[]).filter(r=>!r.ok&&(ids||[]).includes(r.id)).map(r=>r.id);
  toast(still.length?'Still failing here: '+still.join(', '):'They pass now — it was this browser’s state at the time',5200);
}
