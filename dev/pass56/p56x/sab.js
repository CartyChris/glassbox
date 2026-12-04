  {id:'dock-ignores-pins',export:'wos56DockList',why:'the dock shows the first sixteen apps, not the ones you kept',broken:()=>(p,a)=>(a||[]).slice(0,16)},
  {id:'games-no-raw-mouse',export:'play56Doc',why:'games get accelerated, jumpy mouse movement when they lock the pointer',broken:()=>h=>String(h==null?'':h)},
  {id:'store-has-no-starters',export:'WOS56_STARTERS',why:'the App Store is empty',broken:()=>[]},
