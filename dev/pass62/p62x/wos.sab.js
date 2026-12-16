  {id:'marquee-selects-nothing',export:'wos62Hits',why:'the box drawn on the WebOS desktop highlights no icons',broken:()=>()=>[]},
  {id:'group-leaves-the-desktop',export:'wos62Shift',why:'dragging a selection pushes icons off the WebOS desktop',broken:()=>(a,dx,dy)=>({dx,dy})},
  {id:'menu-removes-built-ins',export:'wos62Items',why:'a WebOS menu offers to remove a built-in app',broken:()=>()=>[['open','Open'],['rename','Rename…'],['remove','Remove…'],['removeall','Remove…']]},
