  {id:'installed-app-zooms',export:'zoom62Meta',why:'the Home Screen app can be pinched out of size again',broken:()=>()=>'width=device-width, initial-scale=1, viewport-fit=cover'},
  {id:'long-list-loses-active',export:'ui62Pick',why:'skills that are on are hidden with the rest of a long list',broken:()=>(r,o)=>r.map((x,i)=>i<o.limit)},
  {id:'no-jump-list',export:'ui62Toc',why:'a forty-screen page has no way to its sections but scrolling',broken:()=>()=>false},
