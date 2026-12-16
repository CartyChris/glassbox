EXPORTS+=['bw62Allowed','bw62Typed','bw62Doc','bw62Page','bw62Css','bw62Results']
i=s.index("function wosBrowserView(w){");j=s.index("function wosNotesView(){",i)
s=s[:i]+'''function wosBrowserView(){   /* pass 62: bw62 */
  return `<div class="wos-brow">
    <div class="wos-browbar">
      <button class="wos-btn" data-bw62="back" aria-label="Back" disabled>←</button>
      <button class="wos-btn" data-bw62="fwd" aria-label="Forward" disabled>→</button>
      <button class="wos-btn" data-bw62="re" aria-label="Reload">↻</button>
      <input class="wos-in" data-wurl type="text" inputmode="url" enterkeyhint="go" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" aria-label="Address or search" placeholder="Type an address or a search">
      <button class="wos-btn primary" data-bw62="go">Go</button>
      <button class="wos-btn" data-bw62="menu" aria-label="More" aria-haspopup="menu">⋯</button>
    </div>
    <div class="wos-bookmarks">${[
      ['Wikipedia','https://en.wikipedia.org/wiki/Main_Page'],
      ['Hacker News','https://news.ycombinator.com/'],
      ['GitHub trending','https://github.com/trending'],
      ['MDN','https://developer.mozilla.org/en-US/'],
      ['arXiv AI','https://arxiv.org/list/cs.AI/recent'],
      ['three.js','https://threejs.org/examples/'],
    ].map(([n,u])=>`<button class="wos-chip" data-bw62u="${esc(u)}">${esc(n)}</button>`).join('')}</div>
    <p class="wos-note" role="status" data-bw62s>${uk46Support().ok?'Pages load through the Linux in this tab, so sites that refuse to be framed open here too. The first page starts it.':'Pages load through Jina Reader here: this browser cannot run the Linux (it needs Safari 27, Chrome 137 or Firefox 153).'}</p>
    <iframe class="wos-frame" title="Web page" sandbox="allow-scripts allow-forms"></iframe>
  </div>`;
}
'''+s[j:]
i=s.index("    if((el=g('data-wbm'))){const u=root.querySelector('[data-wurl]');");j=s.index("    if((el=g('data-watlas'))){",i);s=s[:i]+s[j:]
rep("if((el=g('data-watlas'))){wosOpen('browser',{arg:el.dataset.watlas});return;}","if((el=g('data-watlas'))){const u=el.dataset.watlas;wosOpen('browser');wosBrowse(u);return;}")
rep(">Try to frame it</button>",">Open in Browser</button>")
i=s.index("function wosBrowse(u){");j=s.index("let WOS_CALC=",i)
s=s[:i]+"function wosBrowse(u){const el=$('#wos-root .wos-brow');if(el&&u)bw62Open(el,u);}\n"+s[j:]
