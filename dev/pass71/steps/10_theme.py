# ── themes ────────────────────────────────────────────────────────────────
sub('</style>\n</head>\n<body>\n<div id="app">', '</style>\n<style id="ds71">\n' + part('ds71.css') + '</style>\n</head>\n<body>\n<div id="app">')
before(MODULE, part('theme71.js'))

# the stylesheet's own faults: rules that forced a word colour onto a fill they knew nothing about
sub(':root[data-theme="light"] .btn:not(.ghost):not(.good):not(.danger){color:#fff}',
    ':root[data-theme="light"] .btn:not(.ghost,.good,.danger,.bad,.small,.on,:disabled){color:var(--on-acc)}')
sub(':root[data-theme="light"] .btn.small:not(.ghost):not(.good):not(.danger){color:var(--acc)}',
    ':root[data-theme="light"] .btn.small:not(.ghost,.good,.danger,.bad,.on,:disabled){color:var(--acc)}')
sub('  background:var(--acc);color:#fff;font-size:9px;vertical-align:middle}', '  background:var(--acc);color:var(--acc-ink);font-size:9px;vertical-align:middle}')
sub('.ed3-seg .btn.on{background:var(--acc);color:#fff}', '.ed3-seg .btn.on{background:var(--acc);color:var(--acc-ink)}')
sub('.ed3-row.on{background:var(--acc);color:#fff}', '.ed3-row.on{background:var(--acc);color:var(--acc-ink)}')
sub('.ed3-row.on .ty{color:#ffffffc0}', '.ed3-row.on .ty{color:inherit;opacity:.85}')
# hovering moves a filled button away from its word's colour, not towards it
sub('.btn:hover{filter:none;background:color-mix(in srgb,var(--acc-fill) 88%,#fff)}', '.btn:hover{filter:none;background:color-mix(in srgb,var(--acc-fill) 88%,var(--acc-far,#000))}')
# glass follows the theme's own card colour (the built-in themes' values are the ones that were written here)
sub('  --glass:color-mix(in srgb,#1c1c1e 74%,transparent);', '  --glass:color-mix(in srgb,var(--panel2) 74%,transparent);')
sub('  --glass:color-mix(in srgb,#ffffff 76%,transparent);', '  --glass:color-mix(in srgb,var(--panel2) 76%,transparent);')

# contrast pass: status colours are used as words on their own tint, so they are measured there too
sub("""const CT60_TEXT={'--ink':7,'--ink2':4.5,'--ink3':4.5,'--acc':4.5,'--acc2':3,'--good':3,'--warn':3,'--bad':3,'--raw':3,'--sum':3,'--enc':3};""",
    """const CT60_TEXT={'--ink':7,'--ink2':4.5,'--ink3':4.5,'--acc':4.5,'--acc2':4.5,'--good':4.5,'--warn':4.5,'--bad':4.5,'--raw':4.5,'--sum':4.5,'--enc':4.5};
/* pass 71: buttons, chips and tags put these words on a wash of the same colour; the wash counts as a surface */
const CT71_TINT={'--acc':.24,'--good':.22,'--warn':.22,'--bad':.22};""")
sub("function ct60Fit(fg,bgs,target){\n", "function ct60Fit(fg,bgs,target,tint){\n")
sub("  const worst=c=>Math.min(...bgs.map(b=>ct60Ratio(c,b)));\n  if(worst(fg)>=target)return null;",
    "  const wash=(c,b)=>[0,1,2].map(i=>c[i]*tint+b[i]*(1-tint));\n"
    "  const worst=c=>Math.min(...bgs.map(b=>tint?Math.min(ct60Ratio(c,b),ct60Ratio(c,wash(c,b))):ct60Ratio(c,b)));\n  if(worst(fg)>=target)return null;")
sub("  const key=[UI.readable===false?0:1,de.getAttribute('data-theme'),de.getAttribute('data-fx'),UI.themeName||'',JSON.stringify(UI.tokens||{})].join('|');",
    "  const TK=tk71Now();\n  const key=[UI.readable===false?0:1,de.getAttribute('data-theme'),de.getAttribute('data-fx'),UI.themeName||'',JSON.stringify(TK)].join('|');")
sub("  CT60.set.forEach(k=>{if(!(UI.tokens||{})[k])de.style.removeProperty(k);});CT60.set.clear();CT60.fixed={};\n  if(UI.readable===false)return CT60.fixed;",
    "  CT60.set.forEach(k=>{if(!TK[k])de.style.removeProperty(k);else de.style.setProperty(k,TK[k]);});CT60.set.clear();CT60.src=TK;CT60.fixed={};\n  chrome71();\n  if(UI.readable===false)return CT60.fixed;")
# quiet words also sit on tinted rows (a wash of the ink or of the accent), so those are surfaces for the ink colours
sub("  Object.entries(CT60_TEXT).forEach(([k,t])=>{\n    const fg=ct60Rgb(get(k));if(!fg)return;",
    "  const mix71=(a,b,n)=>[0,1,2].map(i=>a[i]*n+b[i]*(1-n)),ink71=ct60Rgb(get('--ink')),acc71=ct60Rgb(get('--acc')),washes=[];\n"
    "  bgs.forEach(b=>{if(ink71)washes.push(mix71(ink71,b,.09));if(acc71)washes.push(mix71(acc71,b,.16));});\n"
    "  Object.entries(CT60_TEXT).forEach(([k,t])=>{\n    const fg=ct60Rgb(get(k));if(!fg)return;")
sub("    const c=ct60Fit(fg,bgs,t);if(!c)return;\n    const v='rgb('+c.join(',')+')';de.style.setProperty(k,v);CT60.set.add(k);CT60.fixed[k]=v;\n  });\n",
    """    const c=ct60Fit(fg,/^--ink/.test(k)?bgs.concat(washes):bgs,t,CT71_TINT[k]);if(!c)return;
    const v='rgb('+c.join(',')+')';de.style.setProperty(k,v);CT60.set.add(k);CT60.fixed[k]=v;
  });
  /* pass 71: words on an accent fill, measured from the accent; and a theme that brings its own accent gets its own
     main buttons instead of the default blue ones. */
  const put=(k,v)=>{de.style.setProperty(k,v);CT60.set.add(k);CT60.fixed[k]=v;};
  const acc=ct60Rgb(get('--acc'));
  if(acc){put('--acc-ink',tk71On(acc));if(TK['--acc']){put('--acc-fill',tk71Hex(acc));put('--on-acc',tk71On(acc));}
    put('--acc-far',tk71On(TK['--acc']?acc:ct60Rgb(get('--acc-fill'))||acc)==='#ffffff'?'#000000':'#ffffff');}
""")
# applyUI paints the colours that belong to the mode
sub("  Object.entries(UI.tokens).forEach(([k,v])=>{if(v)css44(de,k,v);});\n  Object.keys(UI_TOKEN_LIST).forEach(k=>{if(!UI.tokens[k])cssDel44(de,k);});",
    "  const TK71N=tk71Paint();   /* pass 71: the stored colours, or their counterpart when the mode was switched */\n"
    "  Object.entries(TK71N).forEach(([k,v])=>{if(v)css44(de,k,v);});\n  Object.keys(UI_TOKEN_LIST).forEach(k=>{if(!TK71N[k])cssDel44(de,k);});")
sub("  try{ct60Apply();}catch(e){console.warn('[ct60]',e);}", "  if(typeof SKIN!=='undefined'&&SKIN.css)skinPaint();   /* a skin's fixed backgrounds follow the mode */\n  try{ct60Apply();}catch(e){console.warn('[ct60]',e);}")
sub("function skinPaint(){skinCssEl().textContent=SKIN.css||'';}", "function skinPaint(){text44(skinCssEl(),tk71Css(SKIN.css||'',(tk71Now(),TK71.twin)));}")
sub("  else document.head.appendChild(el);        // keep it last so it wins the cascade",
    "  else if(document.head.lastElementChild!==el)document.head.appendChild(el);        // keep it last so it wins the cascade")
# the switches
sub("  $('#themeBtn').onclick=()=>{UI.theme=UI.theme==='dark'?'light':'dark';\n    saveUI();applyUI();if(typeof renderCustomise==='function'&&$('#cz-themes'))renderCustomise();};",
    "  $('#themeBtn').onclick=()=>tk71Mode(UI.theme==='dark'?'light':'dark');")
sub("    run:()=>{UI.theme=UI.theme==='dark'?'light':'dark';saveUI();applyUI();renderCustomise();}});",
    """    run:()=>tk71Mode(UI.theme==='dark'?'light':'dark')});
  items.push({kind:'action',title:UI.themeAuto?'Stop following this device\\u2019s light / dark':'Follow this device\\u2019s light / dark automatically',sub:'Appearance',
    run:()=>{tk71Auto(!UI.themeAuto);toast(UI.themeAuto?'Following this device\\u2019s light and dark':'Light and dark are yours to set',2600);}});
  items.push({kind:'action',title:'Check that this page is readable',sub:'Appearance',run:()=>read71Show()});""")
sub("    UI.tokens[i.dataset.tok]=i.value;UI.themeName='custom';saveUI();applyUI();});", "    tk71Edit(i.dataset.tok,i.value);});")
# the colour swatches read hsl() too (every generated theme showed grey squares)
sub("    `<label class=\"tokrow\"><input type=\"color\" data-tok=\"${k}\" value=\"${hex(UI.tokens[k]||cs.getPropertyValue(k))}\">",
    "    `<label class=\"tokrow\"><input type=\"color\" data-tok=\"${k}\" value=\"${tk71Hex(tk71Now()[k])||hex(cs.getPropertyValue(k))}\">")
sub("  theme:'dark',tokens:{},density:'comfortable',scale:1,radius:14,", "  theme:'dark',themeAuto:false,tokens:{},density:'comfortable',scale:1,radius:14,")
sub("function applyThemePreset(id){\n  const t=UI_THEMES[id];if(!t)return;\n", "function applyThemePreset(id){\n  const t=UI_THEMES[id];if(!t)return;\n  UI.themeAuto=false;\n")
sub("  UI.theme=UI.seed.mode;UI.tokens=makeTheme(UI.seed);UI.themeName='custom';", "  UI.themeAuto=false;UI.theme=UI.seed.mode;UI.tokens=makeTheme(UI.seed);UI.themeName='custom';")
# skins: a full palette replaces the colours of the theme before it (a dark theme's pale green used to stay on a light skin)
sub("  if(s.mode)UI.theme=s.mode==='light'?'light':'dark';\n  if(s.tokens&&typeof s.tokens==='object'){\n    UI.tokens=Object.assign({},UI.tokens,s.tokens);",
    "  if(s.mode){UI.theme=s.mode==='light'?'light':'dark';UI.themeAuto=false;}\n  if(s.tokens&&typeof s.tokens==='object'){\n    UI.tokens=Object.assign({},s.tokens['--bg']&&s.tokens['--ink']?{}:UI.tokens,s.tokens);")
sub("  UI=Object.assign({},UI_DEFAULTS,JSON.parse(JSON.stringify(snap.ui||{})));\n  UI.tokens=Object.assign({},UI.tokens||{});",
    "  UI=Object.assign({},UI_DEFAULTS,JSON.parse(JSON.stringify(snap.ui||{})),keep71());   /* pass 71: undoing a look leaves tabs, favourites and layouts as they are now */\n  UI.tokens=Object.assign({},UI.tokens||{});")
sub("  const keep=UI.profiles;\n  UI=Object.assign({},UI_DEFAULTS,{profiles:keep});\n  UI.tokens={};SKIN.css='';SKIN.active=null;",
    "  UI=Object.assign({},UI_DEFAULTS,keep71());\n  UI.tokens={};SKIN.css='';SKIN.active=null;")
sub("    const keep=UI.profiles;\n    UI=Object.assign({},UI_DEFAULTS,{profiles:keep});UI.tokens={};\n    SKIN.css='';",
    "    UI=Object.assign({},UI_DEFAULTS,keep71());UI.tokens={};\n    SKIN.css='';")
# customise: light / dark / auto, and the check
sub("""        <div class="card">
          <h3>🎨 Build any theme</h3>""", """        <div class="card">
          <h3>Light or dark</h3>
          <div class="mode71" role="group" aria-label="Light or dark">
            <button type="button" data-mode71="light">Light</button><button type="button" data-mode71="dark">Dark</button><button type="button" data-mode71="auto">Auto</button>
          </div>
          <p class="help" style="margin-top:8px">Works with every theme and skin: the theme you picked keeps its colours and gets a matching light or dark side. Auto follows this device.</p>
          <div class="row"><button class="btn ghost small" id="read71-go">Check that every page is readable</button></div>
          <div class="mini muted read71-out" id="read71-out" role="status"></div>
        </div>
        <div class="card">
          <h3>🎨 Build any theme</h3>""")
sub("  renderCzFx();renderCssVersions();\n  const d=$('#cz-density');", "  renderCzFx();renderCssVersions();mode71Render();\n  const d=$('#cz-density');")
sub("  bootSafe(upd57Boot);\n", "  bootSafe(upd57Boot);\n  bootSafe(tk71Boot,mode71Init);\n")
# exports and types
sub("    buildRegistry,applyUI,applyThemePreset,", "    tk71Dark,tk71Twin,tk71Now,tk71On,tk71Hex,tk71Css,tk71Mode,tk71Edit,tk71Auto,TK71,keep71,LOOK71,CT60_TEXT,CT71_TINT,read71Scan,read71Tokens,read71Show,\n    buildRegistry,applyUI,applyThemePreset,")
