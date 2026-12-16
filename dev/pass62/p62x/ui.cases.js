  add({id:'installed-app-does-not-zoom',sub:'ui',uses:['zoom62Meta'],
    what:'the installed app cannot be pinched or double-tapped out of size; a browser tab and the opt-in keep zoom',
    run:()=>[/maximum-scale=1.*user-scalable=no/.test(g.zoom62Meta(true,false)),/viewport-fit=cover/.test(g.zoom62Meta(true,false)),/maximum-scale|user-scalable/.test(g.zoom62Meta(false,false)),/maximum-scale|user-scalable/.test(g.zoom62Meta(true,true))].join(),
    expect:v=>v==='true,true,false,false',
    antiWhat:'and zoom comes back when the person asks for it',anti:()=>g.zoom62Meta(true,true)===g.zoom62Meta(false,false),antiExpect:v=>v===true});
  add({id:'long-lists-are-short',sub:'ui',uses:['ui62Pick'],
    what:'a long list shows its first rows and everything switched on; a filter searches all of it; Show all shows all',
    run:()=>{const R=Array.from({length:30},(_,i)=>({text:'row '+i,on:i===25})),n=o=>g.ui62Pick(R,Object.assign({limit:5},o)).filter(Boolean).length;
      return [n({}),g.ui62Pick(R,{limit:5})[25],n({all:true}),n({q:'ROW 29'}),g.ui62Pick(R.slice(0,9),{limit:5}).every(Boolean)].join();},
    expect:v=>v==='6,true,30,1,true',
    antiWhat:'and a filter that matches nothing hides every row',anti:()=>g.ui62Pick([{text:'a'},{text:'b',on:true}],{q:'zz',limit:5}).join(),antiExpect:v=>v==='false,false'});
  add({id:'long-pages-have-a-jump-list',sub:'ui',uses:['ui62Toc'],
    what:'a page several screens long with several headings gets an On this page list',
    run:()=>[g.ui62Toc(9000,800,12),g.ui62Toc(9000,800,2),g.ui62Toc(1500,800,12),g.ui62Toc(9000,0,12)].join(),expect:v=>v==='true,false,false,false',
    antiWhat:'and a short page does not',anti:()=>g.ui62Toc(900,800,9),antiExpect:v=>v===false});
