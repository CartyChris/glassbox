  /* ── pass 43 ── */
  {id:'tabbar-reorder-noop',export:'hub43Reorder',why:'dragging a tab or a page never changes the order',broken:()=>l=>(l||[]).slice()},
  {id:'tabbar-move-duplicates',export:'hub43MoveView',why:'a page moved to another tab stays in its old one too',broken:()=>(s,v,to)=>{const n=(s||[]).map(x=>({...x,views:x.views.slice()}));if(n[to])n[to].views.push(v);return n;}},
  {id:'tabbar-add-unbounded',export:'hub43Add',why:'the bar grows past five tabs and the page stays in two tabs',broken:()=>(s,v,l,i)=>({slots:(s||[]).map(x=>({...x,views:x.views.slice()})).concat([{id:'p:'+v,label:l||v,icon:i||v,views:[v]}])})},
  {id:'tabbar-remove-loses-pages',export:'hub43Remove',why:'removing a tab throws its pages away',broken:()=>(s,i)=>({slots:(s||[]).filter((x,j)=>j!==i)})},
  {id:'tabbar-groups-drop-rest',export:'hub43FromGroups',why:'the groups preset loses every page in the groups that did not get a tab',broken:()=>(vis,of,G,m)=>{const by={};(vis||[]).forEach(v=>{(by[of(v)]=by[of(v)]||[]).push(v);});return Object.keys(by).slice(0,m||4).map(id=>({id:'g:'+id,label:id,icon:'g:'+id,views:by[id]}));}},
  {id:'tabbar-phantom-section',export:'hub39Visible',why:'the "＋" button rides along in the tab bar as a nameless section',broken:()=>()=>[null].concat(REGISTRY.tabs.map(t=>t.id).filter(Boolean))},
  {id:'tabbar-icons-incomplete',export:'hub43IconKeys',why:'the line icons are not offered, and close/chevron glyphs are',broken:()=>s=>Object.keys(s||{})},
  {id:'tabbar-keyboard-blind',export:'editable43',why:'the bar stays up over the keyboard (or hides for every button)',broken:()=>el=>!!el&&el.tagName==='INPUT'},
