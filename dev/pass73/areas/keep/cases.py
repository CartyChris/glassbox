# Self-test cases for everything in this pass, and the sabotage that proves each one can fail.
before(CASES, r"""  add({id:'light-dark-keeps-both-halves',sub:'appearance',uses:['tk71Twin','tk71Dark','read71Tokens'],
    what:'every theme and every skin has a readable light side AND a readable dark side, and the switch really changes the page',
    run:()=>{const all=Object.entries(g.UI_THEMES).map(([k,t])=>[k,t.tokens]).concat(Object.entries(g.SKIN_PRESETS).map(([k,t])=>[k,t.tokens])).filter(x=>x[1]&&g.tk71Dark(x[1])!=null);
      const bad=[];all.forEach(([k,t])=>{const twin=g.tk71Twin(t);if(g.tk71Dark(twin)===g.tk71Dark(t))bad.push(k+' did not change');
        if(g.read71Tokens(t).length||g.read71Tokens(twin).length)bad.push(k);});
      return all.length>20&&!bad.length?'all':all.length+' checked, '+bad.slice(0,4).join(', ');},expect:v=>v==='all',
    antiWhat:'and the check does see a theme that cannot be read on either side',
    anti:()=>g.tk71Dark(g.tk71Twin({'--bg':'#ffffff','--ink':'#111111'})),antiExpect:v=>v===true});
  add({id:'skin-background-mirrored',sub:'appearance',uses:['tk71Css'],
    what:'a skin that paints its own dark background gets a light one on its light side',
    run:()=>{const c=g.tk71Css('body{background:linear-gradient(#101820,#000)}',true).match(/#[0-9a-f]{6}/g).map(x=>g.ct60Ratio(g.ct60Rgb(x),[0,0,0]));return c.every(r=>r>13);},expect:v=>v===true,
    antiWhat:'and on its own side it is left exactly as written',anti:()=>g.tk71Css('a{background:#101820}',false),antiExpect:v=>v==='a{background:#101820}'});
  add({id:'files-go-in-as-written',sub:'studio',uses:['inline71'],
    what:'a script with $& in it, a deferred script and a module that imports another file all work in one page',
    run:()=>{const h=g.inline71('<html><head><script defer src="a.js"><\/script><link rel="stylesheet" href="./s.css"></head><body><p>x</p><script type="module" src="js/m.js"><\/script></body></html>',
      {'index.html':'','a.js':'const q="$&$1";','s.css':'p{color:red}','js/m.js':'import {k} from "./k.js";k();','js/k.js':'export const k=()=>1;'},'index.html');
      const src=JSON.parse((h.match(/var s=(\{[\s\S]*?\}),j=/)||[])[1]||'{}');
      return [h.includes('const q="$&$1";'),h.indexOf('const q=')>h.indexOf('<p>x</p>'),h.includes('p{color:red}'),h.includes('from "gb71/js/k.js"'),/export const k/.test(src['js/k.js']||'')&&!/data:text/.test(h)].join();},
    expect:v=>v==='true,true,true,true,true',
    antiWhat:'and a file the page does not have, or one on the web, is left alone',
    anti:()=>g.inline71('<script src="https://x.test/a.js"><\/script><script src="no.js"><\/script>',{'a.js':'1'},''),antiExpect:v=>v==='<script src="https://x.test/a.js"><\/script><script src="no.js"><\/script>'});
  add({id:'studio-keeps-versions',sub:'studio',uses:['sv71Change','sv71Trim'],
    what:'Studio can say what changed between two versions and keeps the newest ones',
    run:()=>[g.sv71Change({'a.js':'1\n2','b.js':'x'},{'a.js':'1\n2\n3','c.js':'y'}),g.sv71Trim(Array.from({length:60},(_,i)=>({id:i,files:{a:'x'}}))).length,g.sv71Trim([{id:1,files:{a:'x'.repeat(50)}},{id:2,files:{a:'y'}}],40,20).map(v=>v.id).join()].join('|'),
    expect:v=>v==='a.js +1 line, removed b.js, added c.js|40|1',
    antiWhat:'and saving without a change is not a version',anti:()=>g.sv71Change({a:'1'},{a:'1'}),antiExpect:v=>v===''});
  add({id:'unpriced-model-not-free',sub:'catalog',uses:['modelBilling'],
    what:'a model on a paid key whose provider lists no price is not labelled free',
    run:()=>{const p=(g.PROVIDERS||[]).find(x=>x&&!x.anonymous&&!x.freeTier&&/^https:/.test(x.base||''));if(!p)return 'no provider';const id=p.id+'/gb71-unpriced';
      g.CATMAP.set(id,{id,_provider:p.id,_unpriced:true,pricing:{prompt:'0',completion:'0'}});try{return g.modelBilling(id).kind;}finally{g.CATMAP.delete(id);}},expect:v=>v==='payg',
    antiWhat:'and a model that really is listed at zero still is',
    anti:()=>{const id='openrouter/gb71-zero';g.CATMAP.set(id,{id,pricing:{prompt:'0',completion:'0'}});try{return g.modelBilling(id).kind;}finally{g.CATMAP.delete(id);}},antiExpect:v=>v==='free'});
  add({id:'sent-pictures-arrive',sub:'wiring',uses:['media71'],
    what:'a picture or drawing sent to Create or Design arrives',
    run:()=>[g.media71('data:image/png;base64,AA'),String(g.media71('<svg xmlns="x"></svg>')).slice(0,19),g.media71({dataUrl:'data:video/mp4;base64,AA'})].join('|'),expect:v=>v==='data:image/png;base64,AA|data:image/svg+xml;|data:video/mp4;base64,AA',
    antiWhat:'and a web address is never fetched on the way',anti:()=>g.media71('https://x.test/a.png'),antiExpect:v=>v===null});
  add({id:'sent-prompt-stays',sub:'wiring',uses:['goTo'],
    what:'a prompt sent to Create is still in the box after the page is shown',
    run:()=>{const was=currentView();try{go('gen');const i=document.querySelector('#gen-prompt');if(!i)return 'no box';i.value='gb71';i.mark71=1;g.goTo('gen','#gen-prompt','',true);const j=document.querySelector('#gen-prompt')||{};return j.mark71?j.value:'the page was drawn again';}finally{go(was);}},expect:v=>v==='gb71',
    antiWhat:'and from another page it does go there',
    anti:()=>{const was=currentView();try{go('design');g.goTo('gen','','',true);return currentView();}finally{go(was);}},antiExpect:v=>v==='gen'});
  add({id:'sent-palette-arrives',sub:'wiring',uses:['pal71'],
    what:'a palette sent to Design sets its main colour, whether it comes as tokens, JSON or CSS',
    run:()=>[{'--bg':'#0b0d12','--acc':'#ff5a36'},'{"primary":"#ff5a36","background":"#0b0d12"}',':root{--bg:#0b0d12;--accent:#ff5a36}'].map(x=>{const p=g.pal71(x)||{};return p.seed+p.mode;}).join(),expect:v=>v==='#ff5a36dark,#ff5a36dark,#ff5a36dark',
    antiWhat:'and text without a colour changes nothing',anti:()=>g.pal71('no colours here'),antiExpect:v=>v===null});
  add({id:'backup-holds-chats',sub:'storage',uses:['BACKUP71'],
    what:'the workspace backup, which says it is everything you made, includes your chats, runs and artifacts',
    run:()=>['assistantchats','runs','artlib','assetIndex','genAssets'].every(k=>g.BACKUP71.includes(k)),expect:v=>v===true,
    antiWhat:'and never a key or a setting that can hold one',anti:()=>g.BACKUP71.some(k=>/key|secret|token|settings|conn|provider/i.test(k)),antiExpect:v=>v===false});
  add({id:'backup-comes-back',sub:'storage',uses:['BODY71'],
    what:'the painting, the 3D scene, Studio history, pictures and investigations a backup holds are all accepted when it is restored',
    run:()=>['paint71','ed3-scene69','ed3-scene69-at','studio-versions71','studio-versions71:p1','artlib:a1','asset.a1','genasset.a1','eeinv.i1','rea:evidence','wosStudio71'].filter(k=>!g.BODY71.test(k)).join(),expect:v=>v==='',
    antiWhat:'and nothing that could hold a key or change the app is',anti:()=>['key','providers','persistDir','alt54:html','spill54:runs','catalog'].filter(k=>g.BODY71.test(k)).join(),antiExpect:v=>v===''});
  add({id:'creations-limit-raised',sub:'storage',uses:['crFits69'],
    what:'with IndexedDB there is room for more creations than localStorage could hold',
    run:()=>g.crFits69(200,1,600),expect:v=>v===true,
    antiWhat:'and the larger limit is still a limit',anti:()=>g.crFits69(600,1,600),antiExpect:v=>v===false});
""")
after(SAB, r"""  {id:'theme-two-halves',export:'tk71Twin',why:'the light/dark switch changes half the colours and text disappears',broken:()=>t=>Object.assign({},t)},
  {id:'skin-background-stays-dark',export:'tk71Css',why:'dark words on a skin that is still dark',broken:()=>css=>css},
  {id:'dollar-signs-eaten',export:'inline71',why:'code changes on its way into the page',broken:()=>(h,f)=>{let o=h;Object.keys(f).forEach(n=>{o=o.replace(new RegExp('<script[^>]*src="'+n+'"[^>]*><\/script>'),'<script>'+f[n]+'<\/script>');});return o;}},
  {id:'studio-change-unseen',export:'sv71Change',why:'replacing a project leaves no version to go back to',broken:()=>()=>''},
  {id:'unpriced-called-free',export:'modelBilling',why:'a paid model is labelled free',broken:()=>()=>({kind:'free'})},
  {id:'sent-picture-dropped',export:'media71',why:'the picture you sent never arrives',broken:()=>()=>null},
  {id:'backup-drops-painting',export:'BODY71',why:'a backup holds your painting and quietly leaves it out when it is restored',broken:()=>/^(wosApp:|artlib:|asset\.|genasset\.)/},
  {id:'sent-prompt-wiped',export:'goTo',why:'what you sent is wiped as the page opens',broken:()=>v=>go(v)},
  {id:'sent-palette-dropped',export:'pal71',why:'the palette you sent changes nothing',broken:()=>()=>null},
""")
