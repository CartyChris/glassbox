  add({id:'browser-pages-cannot-run-or-reach-in',sub:'webos',uses:['bw62Allowed','bw62Doc','bw62Page'],
    what:'a page shown by the WebOS Browser keeps its words and styles, loses everything that runs, and is refused scripts by policy as well',
    run:()=>{const d=g.bw62Doc('<base href="/a/"><script>x</'+'script><link rel=stylesheet href="s.css"><body onload=x><a href="java\tscript:x" id=j>j</a><a href="p">p</a><noscript><b>hi</b></noscript><img data-src="i.png"><iframe src="https://v.example/e"></iframe>','https://site.example/z/'),
      h=g.bw62Page(d,'https://site.example/z/','abc',{'https://site.example/a/s.css':'a{background:url(q.png)}</style><script>'});
      return [(h.match(/<script/g)||[]).length,/<script nonce="abc">/.test(h),/onload|javascript|java\tscript|<iframe|<noscript/.test(h),/<b>hi<\/b>/.test(h),h.includes('url("https://site.example/a/q.png")'),/src="i\.png"/.test(h),/script-src 'nonce-abc'/.test(h),d.sheets.join()].join('|');},
    expect:v=>v==='2|true|false|true|true|true|true|https://site.example/a/s.css',
    antiWhat:'and it never goes to GlassBox itself, to the computer, or to a private network on a page’s say-so',
    anti:()=>['http://glassbox/v1','http://localhost:11434/','http://localhost./','http://192.168.1.1/','http://2130706433/','http://[::1]/','file:///etc/passwd','https://u:p@site.example/'].map(u=>g.bw62Allowed(u,'site.example',false)).concat(g.bw62Allowed('https://site.example/','',false),g.bw62Allowed('http://localhost:3000/','',true),g.bw62Allowed('http://glassbox/','',true)).join(),
    antiExpect:v=>v==='false,false,false,false,false,false,false,false,true,true,false'});
