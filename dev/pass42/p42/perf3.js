/* ═══════════════════ PASS 42 — STREAMING IN PLACE ═══════════════════
   A streaming answer changes in two places: the tail of its Markdown and the live figures around it. Replacing the
   whole message node each frame (what happened before) re-created and re-laid-out everything already written — the
   headings, the code block, the table — sixty times a second. This updates the node in place: parts that did not
   change are left alone (compared natively, without touching layout), and inside the Markdown only the blocks after
   the last safe cut are replaced. The message keeps its node, so an opened panel stays open and a selection survives.
   Falls back to the old replacement whenever it is not sure (generated-UI answers, a changed outer shape). */
function streamPatch42(node,m,h){
  if(!node||!m||!m.streaming||h.indexOf('data-gu-slot')>=0)return false;
  const t=document.createElement('template');t.innerHTML=h;
  const nu=t.content.firstElementChild;
  if(!nu||t.content.childNodes.length!==1||nu.tagName!==node.tagName)return false;
  try{morph42(node,nu,m);P42.patched=(P42.patched||0)+1;return true;}catch(e){console.warn('stream patch',e);return false;}
}
function morphAttrs42(a,b){
  const keep=a.tagName==='DETAILS'?'open':'';
  for(const x of [...a.attributes])if(x.name!==keep&&!b.hasAttribute(x.name))a.removeAttribute(x.name);
  for(const x of b.attributes)if(a.getAttribute(x.name)!==x.value)a.setAttribute(x.name,x.value);
}
/* Make live element `a` equal to freshly parsed `b`, touching as little as possible. */
function morph42(a,b,m){
  morphAttrs42(a,b);
  if(a.classList.contains('am-md')&&a.classList.contains('am-body')&&m._md42&&m._md42.cut)return mdTail42(a,b,m._md42);
  const ac=a.childNodes,bc=b.childNodes;
  if(ac.length!==bc.length){a.replaceChildren(...bc);return;}
  for(let i=0;i<ac.length;i++){
    const x=ac[i],y=bc[i];
    if(x.nodeType!==y.nodeType||x.nodeName!==y.nodeName){x.replaceWith(y.cloneNode(true));continue;}
    if(x.nodeType!==1){if(x.nodeValue!==y.nodeValue)x.nodeValue=y.nodeValue;continue;}
    if(x.isEqualNode(y))continue;
    morph42(x,y,m);
  }
}
/* The Markdown body: the blocks before the cut are already on screen; replace only what follows them. */
function mdTail42(box,nb,c){
  const hk=box._hk42;
  if(box._cut42===c.cut&&hk>0&&box.childNodes.length>=hk&&nb.childNodes.length>=hk&&box.childNodes[hk-1].isEqualNode(nb.childNodes[hk-1])){
    while(box.childNodes.length>hk)box.lastChild.remove();
    const f=document.createDocumentFragment();while(nb.childNodes.length>hk)f.appendChild(nb.childNodes[hk]);
    box.appendChild(f);P42.tails=(P42.tails||0)+1;return;
  }
  const t=document.createElement('template');t.innerHTML=c.headHtml;
  box.replaceChildren(...nb.childNodes);box._hk42=t.content.childNodes.length;box._cut42=c.cut;P42.heads=(P42.heads||0)+1;
}
