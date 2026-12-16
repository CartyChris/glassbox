EXPORTS+=['wos62Box','wos62Hits','wos62Shift','wos62Line','wos62Items','wos62PetAt']
rep("  wos56Init(root);\n","  wos56Init(root);wos62Init(root);\n")
rep("    if(wos56Click(ev,root))return;","    if(wos62Click(ev))return;   /* pass 62 */\n    if(wos56Click(ev,root))return;")
# the dock/icon right-click that silently pinned or unpinned is now a line in the menu
i=s.index("  root.addEventListener('contextmenu',e=>{const b=e.target.closest('.wos-dockb[data-wicon],.wos-icon[data-wicon]')");j=s.index("  if(!store.get('wos56news',false))",i)
s=s[:i]+s[j:]
rep("ic.innerHTML=icons;ic._h=icons;}\n  const pet=q('#wos-pet')","ic.innerHTML=icons;ic._h=icons;}\n  wos62Paint();\n  const pet=q('#wos-pet')")
rep("sx:ev.clientX,sy:ev.clientY,ox:p.x,oy:p.y,moved:false};return;}\n    const win=","sx:ev.clientX,sy:ev.clientY,ox:p.x,oy:p.y,moved:false,group:wos62Group(id)};return;}\n    const win=")
rep("    if(WOS_DRAG.mode==='icon'){\n","    if(WOS_DRAG.mode==='icon'&&WOS_DRAG.group){wos62GroupMove(WOS_DRAG,dx,dy,r);return;}\n    if(WOS_DRAG.mode==='icon'){\n")
rep("  const p=WOS.pet||{x:70,y:420};\n  el.style.left","  const p=wos62Pet();\n  el.style.left")
rep("      const p=WOS.pet||{x:70,y:420};\n      WOS_DRAG={mode:'pet'","      const p=wos62Pet();\n      WOS_DRAG={mode:'pet'")
rep("right-click a dock icon to keep it","drag on the desktop to select · right-click or hold for a menu")
rep("Nothing open. Double-click an icon, or","Nothing open. Click an icon, or")
rep(".wos-icon,.wos-dockb,[data-hold59]",".wos-icon,.wos-dockb,.wos-icons,.wos-bar,[data-hold59]")

# a phone has no room for an 820 px window beside the edge: new windows fill the desktop there
rep("z:++WOS.z,min:false,max:false,closed:false,arg:opts.arg||''};","z:++WOS.z,min:false,max:(($('#wos-desk')||{}).clientWidth||9999)<700,closed:false,arg:opts.arg||''};")
