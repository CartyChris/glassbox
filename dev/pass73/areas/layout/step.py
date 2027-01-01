# Layout: gaps, centring, iPhone zoom.
sub('</head>\n<body>\n<div id="app">', part('layout71.css') + '</head>\n<body>\n<div id="app">')

# After an update the health check runs in whatever look is worn. This case measures the app's own light look, but only switched the mode, so
# 41 of the 86 looks (every dark one but the app's own) reported a failure that was none, and offered to put the settings back.
sub("try{de.setAttribute('data-theme','light');return getComputedStyle(b).color;}finally{b.remove();de.setAttribute('data-theme',keep||'dark');}}",
    "try{de.setAttribute('data-theme','light');return stock73(()=>getComputedStyle(b).color);}finally{b.remove();de.setAttribute('data-theme',keep||'dark');}}", 2)
before('function skinCssEl(){', """/* Runs fn with the app's own colours, whatever look is worn, and puts the look back exactly. For the self-test. */
function stock73(fn){
  const de=document.documentElement,el=document.getElementById('gb-skin'),style=de.getAttribute('style'),css=el&&el.textContent;
  try{de.removeAttribute('style');if(el)el.textContent='';return fn();}
  finally{if(style!=null)de.setAttribute('style',style);if(el)el.textContent=css;}
}
""")
