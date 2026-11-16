# Pass 42, part g — the four slowest tabs (exec'd by apply42.py). Measured: their cost was not script (17–61 ms) but
# style + layout of what they show: Models laid out 720 rows / 9,826 nodes; Settings is 18,600 px of cards.
# Models: draw the first 80 rows, add the rest as they are scrolled to; one click handler instead of ~2,000.
rep("""  body.innerHTML=rows.map(m=>`<tr><td>${esc(m.name||'')}${modelKind(m)!=='chat'?' <span class="pill-sm">'+esc(MODEL_KINDS[modelKind(m)])+'</span>':''}</td><td class="mono nano">${esc(m.id)}</td>""",
    """  const rowHTML42=m=>`<tr><td>${esc(m.name||'')}${modelKind(m)!=='chat'?' <span class="pill-sm">'+esc(MODEL_KINDS[modelKind(m)])+'</span>':''}</td><td class="mono nano">${esc(m.id)}</td>""")
rep("""<button class="btn ghost small" data-use="${esc(m.id)}">Lab</button> <button class="btn ghost small" data-bld="${esc(m.id)}">Build</button></td></tr>`).join('');
  $$('#mdl-body [data-prim]').forEach(b=>b.onclick=()=>setPrimaryModel(b.dataset.prim));
  $$('#mdl-body [data-use]').forEach(b=>b.onclick=()=>{pickers.lab.set(b.dataset.use);go('lab');planLine();toast('Lab → '+b.dataset.use);});
  $$('#mdl-body [data-bld]').forEach(b=>b.onclick=()=>{pickers.relayBuild.set(b.dataset.bld);go('relay');toast('Builder → '+b.dataset.bld);});""",
    """<button class="btn ghost small" data-use="${esc(m.id)}">Lab</button> <button class="btn ghost small" data-bld="${esc(m.id)}">Build</button></td></tr>`;
  let shown42=0;
  const more42=()=>{
    const n=Math.min(rows.length,shown42+(shown42?160:80)),old=body.querySelector('#mdl-more');if(old)old.remove();
    body.insertAdjacentHTML('beforeend',rows.slice(shown42,n).map(rowHTML42).join('')+(n<rows.length?`<tr id="mdl-more"><td colspan="7" class="help" style="text-align:center;padding:10px">Showing ${n} of ${rows.length} — scroll for more, or <button type="button" class="btn ghost small" data-mdlall="1">show all</button></td></tr>`:''));
    shown42=n;const s=body.querySelector('#mdl-more');if(s&&body._io42)body._io42.observe(s);
  };
  if(!body._io42&&typeof IntersectionObserver==='function')body._io42=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)&&body._more42)body._more42();},{rootMargin:'600px'});
  body.innerHTML='';body._more42=more42;more42();
  body.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.mdlall){while(shown42<rows.length)more42();return;}
    if(b.dataset.prim)return setPrimaryModel(b.dataset.prim);
    if(b.dataset.use){pickers.lab.set(b.dataset.use);go('lab');planLine();return toast('Lab → '+b.dataset.use);}
    if(b.dataset.bld){pickers.relayBuild.set(b.dataset.bld);go('relay');return toast('Builder → '+b.dataset.bld);}};""")

# The "More" clamp on long help text measured and edited one paragraph at a time: add a class (write), read its height
# (the browser must lay the page out again), insert a button (write) — once per paragraph, 25 layouts on Settings.
# Same result in three passes: mark them all, measure them all (one layout), then edit them all.
rep("""    el.classList.add('clamp36');
    /* Only keep the clamp if it actually hides something at this width. */
    if(el.scrollHeight<=el.clientHeight+2){el.classList.remove('clamp36');return;}
    const b=document.createElement('button');b.type='button';b.className='more36';b.textContent='More';""",
    """    el.classList.add('clamp36');todo42.push(el);
  });
  /* Only keep the clamp if it actually hides something at this width. */
  const fits42=todo42.map(el=>el.scrollHeight<=el.clientHeight+2);
  todo42.forEach((el,i42)=>{
    if(fits42[i42]){el.classList.remove('clamp36');return;}
    const b=document.createElement('button');b.type='button';b.className='more36';b.textContent='More';""")
rep("""  emoji36(r);
  r.querySelectorAll(CLAMP36_SEL).forEach(el=>{
    if(el.dataset.c36)return;""","""  emoji36(r);
  const todo42=[];
  r.querySelectorAll(CLAMP36_SEL).forEach(el=>{
    if(el.dataset.c36)return;""")

# Naming controls for screen readers asked the whole document "is there a label for this id?" once per control
# (a 24,000-node search each time). One search per pass, then a set lookup.
rep("""function a11yHasName(el){
  if(el.getAttribute('aria-label'))return true;""","""function a11yHasName(el,labelFor42){
  if(el.getAttribute('aria-label'))return true;""")
rep("""  if(el.id&&document.querySelector('label[for="'+CSS.escape(el.id)+'"]'))return true;
  if(el.getAttribute('placeholder'))return true;""","""  if(el.id&&(labelFor42?labelFor42.has(el.id):document.querySelector('label[for="'+CSS.escape(el.id)+'"]')))return true;
  if(el.getAttribute('placeholder'))return true;""")
rep("""  list.forEach(el=>{
    if(A11Y_SEEN.has(el))return;
    if(a11yHasName(el)){A11Y_SEEN.add(el);return;}""","""  let labelFor42=null;
  list.forEach(el=>{
    if(A11Y_SEEN.has(el))return;
    if(!labelFor42)labelFor42=new Set([...document.querySelectorAll('label[for]')].map(l=>l.getAttribute('for')));
    if(a11yHasName(el,labelFor42)){A11Y_SEEN.add(el);return;}""")

# Model Hub rebuilt its whole preset panel (five model pickers, ~2,700 option nodes) on every visit, changed or not.
rep("""  {const el=document.getElementById('moap-panel');if(el&&MOAP_HOME&&el.parentElement!==MOAP_HOME)MOAP_HOME.appendChild(el);}
  renderMoaPresets();""","""  {const el=document.getElementById('moap-panel');if(el&&MOAP_HOME&&el.parentElement!==MOAP_HOME)MOAP_HOME.appendChild(el);}
  {const h42=document.getElementById('moap-panel'),s42=JSON.stringify(MOAP)+'|'+CATALOG.length+'|'+((CATALOG_META&&CATALOG_META.fetchedAt)||'')+'|'+PROVIDER_MODELS.length;
    if(!h42||h42._s42!==s42||!h42.firstChild){renderMoaPresets();if(h42)h42._s42=s42;}}""")

# Two help commands carried the path of the machine this app was first built on — useless to anyone else, and a
# personal path in a public file. They now say what to put there. (Matched by pattern so the path is not repeated here.)
import re as _re42
s,_n42=_re42.subn(r'cd "/Users/[^"\n]+" (&amp;&amp;|&&) python3 -m http\.server 8765',lambda m:'cd "the folder that holds GlassBox.html" '+m.group(1)+' python3 -m http.server 8765',s)
assert _n42==2,('local path commands',_n42)
