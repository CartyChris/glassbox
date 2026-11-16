function tabSigNow42(nav,mode){
  return tabSig42({mode,rank:tabOrderedIds(),folded:UI.foldedGroups||[],groups:groupsOrdered().map(g=>g.id),
    active:(typeof currentView==='function'&&currentView())||'',tabs:nav.querySelectorAll('.tab[data-view]').length,icons:UI.iconStyle||'',shell:nav.children.length});
}
