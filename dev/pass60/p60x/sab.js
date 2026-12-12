  {id:'theme-text-left-faint',export:'ct60Fit',why:'a theme’s faint text is left unreadable',broken:()=>()=>null},
  {id:'local-capped-again',export:'lc60Cap',why:'local answers are cut at the cloud budget cap',broken:()=>b=>b},
  {id:'local-falls-back-to-itself',export:'lc60SameServer',why:'a refused Ollama falls back to itself and fails twice as slowly',broken:()=>()=>false},
  {id:'local-tools-reshuffle',export:'lc60Tools',why:'the tool list follows each question, so the model re-reads the whole prompt',broken:()=>(c,p)=>p},
