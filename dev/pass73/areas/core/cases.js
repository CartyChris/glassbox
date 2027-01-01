  add({id:'dead-connection-reopens',sub:'storage',uses:['idbLost71'],
    what:'a database connection the phone closed is opened again, in Safari\'s words and in Chrome\'s',
    run:()=>[{name:'InvalidStateError',message:'The database connection is closing.'},{name:'UnknownError',message:'Connection to Indexed Database server lost. Refresh the page to try again'}].every(g.idbLost71),expect:v=>v===true,
    antiWhat:'and a full disk is not mistaken for a lost connection, or the same write would be tried for ever',anti:()=>g.idbLost71({name:'QuotaExceededError',message:'Quota exceeded'}),antiExpect:v=>v===false});
  add({id:'project-lists-have-own-place',sub:'storage',uses:['spillAt71','spillId71'],
    what:'each project keeps its long lists in a place of its own',
    run:()=>[g.spillAt71('assistantchats','default'),g.spillAt71('assistantchats','p1'),g.spillAt71('assistantchats','p2'),g.spillId71('runs','p1')].join('|'),expect:v=>v==='spill54:assistantchats|p.p1.spill54:assistantchats|p.p2.spill54:assistantchats|p.p1.runs',
    antiWhat:'and a list that is not part of a project stays shared',anti:()=>g.spillAt71('skills','p1'),antiExpect:v=>v==='spill54:skills'});
  add({id:'storage-all-or-nothing',sub:'storage',uses:['ls71'],
    what:'a change to storage that does not fit is undone completely',
    run:()=>{const a='gb.gb71a',b='gb.gb71b';try{localStorage.setItem(a,'1');localStorage.removeItem(b);let said='';
      try{g.ls71([a,b],()=>{localStorage.setItem(a,'2');localStorage.setItem(b,'2');const e=new Error('x');e.name='QuotaExceededError';throw e;});}catch(e){said=e.message;}
      return [localStorage.getItem(a),localStorage.getItem(b),said].join('|');}finally{localStorage.removeItem(a);localStorage.removeItem(b);}},expect:v=>v==='1||browser storage is full',
    antiWhat:'and one that fits is kept',anti:()=>{const a='gb.gb71a';try{g.ls71([a],()=>localStorage.setItem(a,'3'));return localStorage.getItem(a);}finally{localStorage.removeItem(a);}},antiExpect:v=>v==='3'});
  add({id:'restore-adds-and-drops-nothing',sub:'storage',uses:['merge71'],
    what:'adding a backup to what is here keeps every note and app on both sides, and the longer copy of the same chat',
    run:()=>{const r=g.merge71({docs:[{id:'a',t:'here'}],on:true},{docs:[{id:'b'},{id:'a',t:'file'}],on:false});
      const c=g.merge71([{id:'c',msgs:[1]}],[{id:'c',msgs:[1,2,3]},{id:'d',msgs:[]}]);
      return [r.docs.map(x=>x.id+(x.t||'')).join(),r.on,c.map(x=>x.id+x.msgs.length).join()].join('|');},expect:v=>v==='ahere,b|true|c3,d0',
    antiWhat:'and adding the same backup twice does not double a list whose items have no id',anti:()=>g.merge71(['x',{a:1}],['x',{a:1}]).length,antiExpect:v=>v===2});
  add({id:'backup-holds-no-key',sub:'storage',uses:['scrub71','SKIP71'],
    what:'a backup carries no key, whatever it is called and however deep it sits',
    run:()=>{const s=JSON.stringify(g.scrub71({base:'http://x',key:'tf_0123456789abcdef0123',a:{list:[{apiKey:'abc',token:'t',name:'n'}]},note:'sk-ant-'+'a1'.repeat(14)}));
      return !/tf_0|abc|"t"|sk-ant/.test(s)&&/http:\/\/x/.test(s)&&/"n"/.test(s)&&['key','settings','providers','connSecrets','trustAllow42'].every(k=>g.SKIP71.test(k));},expect:v=>v===true,
    antiWhat:'and ordinary words and short keys stay as they are',anti:()=>JSON.stringify(g.scrub71({key:'ArrowUp',text:'my key is under the mat',n:[1,null]})),antiExpect:v=>v==='{"key":"ArrowUp","text":"my key is under the mat","n":[1,null]}'});
  add({id:'restored-plugins-wait',sub:'storage',uses:['off71'],
    what:'a plugin or a timed flow that comes out of a backup file arrives switched off',
    run:()=>JSON.stringify(g.off71({items:[{id:'p',on:true}],flows:[{on:true,n:1}]})),expect:v=>v==='{"items":[{"id":"p","on":false}],"flows":[{"on":false,"n":1}]}',
    antiWhat:'and nothing else about it changes',anti:()=>JSON.stringify(g.off71({a:true,on:'yes'})),antiExpect:v=>v==='{"a":true,"on":"yes"}'});
  add({id:'download-has-its-contents',sub:'storage',uses:['dlArgs71'],
    what:'a download is called by its name and holds its contents, whichever way round the two were given',
    run:()=>[g.dlArgs71('{"a":1}','glassbox-bundle.json','application/json')[0],g.dlArgs71('a,b\n1,2','sheet.csv','text/csv')[0],g.dlArgs71('page.html','<p>x</p>','text/html')[0],g.dlArgs71('hello','notes.txt','text/plain')[0]].join('|'),
    expect:v=>v==='glassbox-bundle.json|sheet.csv|page.html|notes.txt',
    antiWhat:'and the usual order is left alone',anti:()=>g.dlArgs71('plan.md','todo.md').join('|'),antiExpect:v=>v==='plan.md|todo.md'});
  add({id:'same-request-means-all-of-it',sub:'model calls',uses:['same71'],
    what:'the same question asked with web search on, or with more effort, is a new request and not the old answer again',
    run:()=>{const b={model:'m',messages:[1],max_tokens:9};return new Set([b,{...b,plugins:[{id:'web'}]},{...b,reasoning:{effort:'high'}},{...b,temperature:1}].map(g.same71)).size;},expect:v=>v===4,
    antiWhat:'and the messages are compared on their own',anti:()=>g.same71({model:'m',messages:[1]})===g.same71({model:'m',messages:[2]}),antiExpect:v=>v===true});
  add({id:'cut-answer-not-reused',sub:'model calls',uses:['keepable71'],
    what:'an answer that was cut off or went round in circles is never handed back as the answer next time',
    run:()=>[{finishReason:'length'},{finishReason:'loop',degenerated:{}},{stalled:{}},{partial:true},{finishReason:null,open73:true}].some(g.keepable71),expect:v=>v===false,
    antiWhat:'and a finished one is',anti:()=>g.keepable71({finishReason:'stop'}),antiExpect:v=>v===true});
  add({id:'busy-server-asked-again',sub:'model calls',uses:['again71'],
    what:'a busy server is asked once more and a rate limit waits as long as it was told to',
    run:()=>[g.again71(503,0,0),g.again71(503,0,1),g.again71(429,7,0),g.again71(429,0,1),g.again71(429,90,0)].join(),expect:v=>v==='1500,0,7000,6000,0',
    antiWhat:'and a wrong key is not tried twice, nor anything on the free route, which has other models to ask',anti:()=>[g.again71(401,0,0),g.again71(429,2,0,true)].join(),antiExpect:v=>v==='0,0'});
  add({id:'refusal-says-what-to-do',sub:'model calls',uses:['httpSays71','kl45Verdict'],
    what:'a refusal names who refused, how long to wait and what to do, and the free route still reads it',
    run:()=>{const m=g.httpSays71(429,'Too many requests',{after:45,name:'Groq',keyed:true});return /^HTTP 429: /.test(m)&&/another model/.test(m)&&g.kl45Verdict(m,0).until===45000&&/Settings/.test(g.httpSays71(401,'bad',{keyed:true,name:'Groq'}));},expect:v=>v===true,
    antiWhat:'and a free service without a key does not send you to look for one',anti:()=>/Settings/.test(g.httpSays71(401,'bad',{keyed:false,name:'X'})),antiExpect:v=>v===false});
  add({id:'dropped-answer-is-kept',sub:'model calls',uses:['dropped71','carry71'],
    what:'when the connection drops part of the way, what had arrived is kept and a second model can carry on from it',
    run:()=>{const t='The first half of a long answer, long enough to keep.',e=g.dropped71(new TypeError('Load failed'),{content:t});return !!e&&e.partial===t&&/dropped after/.test(e.message)&&g.carry71({},e)===t;},expect:v=>v===true,
    antiWhat:'and half a JSON reply is never continued',anti:()=>g.carry71({response_format:{type:'json_object'}},{partial:'{"a": "'+'x'.repeat(60)}),antiExpect:v=>v===''});
  add({id:'update-check-is-small',sub:'updates',uses:['mark71'],
    what:'the update check can tell two builds apart from the reply\'s headers alone',
    run:()=>{const h=o=>({get:k=>o[k]||null});return [g.mark71(h({etag:'W/"a1"'})),g.mark71(h({'last-modified':'Mon','content-length':'7'}))].join(',');},expect:v=>v==='"a1",Mon|7',
    antiWhat:'and a server that sends neither is asked for the page as before',anti:()=>g.mark71({get:()=>null}),antiExpect:v=>v===''});
  add({id:'older-build-cannot-cut',sub:'storage',uses:['also73','back73'],
    what:'what an older build of this app would cut from your chats and notes is kept a second time and comes back',
    run:()=>{const l=Array.from({length:90},(_,i)=>({id:'c'+i})),a=g.also73('spill54:assistantchats','[1]'),b=g.also73('brain::default',{docs:Array.from({length:600},(_,i)=>i)});
      return [a[0][0],a[0][1],b[0][0],b[0][1].includes(599),g.back73(l.slice(0,60),l,[]).length].join('|');},expect:v=>v==='keep73:assistantchats|[1]|over73:brain::default|true|90',
    antiWhat:'and a chat you deleted does not',anti:()=>g.back73([{id:'a'}],[{id:'a'},{id:'b',u71:5}],[['b',9]]).length,antiExpect:v=>v===1});
  add({id:'update-puts-back-settings-only',sub:'updates',uses:['setting73','lost73'],
    what:'putting settings back after an update leaves your chats, Creations and Studio files as they are now',
    run:()=>['assistantchats','creations','runs','ws','spill54','p.p1.ws','projects'].some(k=>g.setting73('gb.'+k,'default','default')),expect:v=>v===false,
    antiWhat:'and settings do go back, while nothing crosses from one project to another',anti:()=>[g.setting73('gb.ui','default','p1'),g.lost73('gb.goldens','default','default'),g.lost73('gb.goldens','default','p1'),g.lost73('gb.skills','default','p1')].join(),antiExpect:v=>v==='true,true,false,true'});
  add({id:'chats-not-cut-while-loading',sub:'storage',uses:['keepMax71','SPILL54'],
    what:'the small limit never cuts chats that were already here, even when the database is refused',
    run:()=>{const S=g.SPILL54,was=S.off;try{S.off={assistantchats:110,creations:300};return [g.keepMax71('assistantchats'),g.keepMax71('creations')].join();}finally{S.off=was;}},expect:v=>v==='110,300',
    antiWhat:'and it is still there for someone who starts without one',anti:()=>{const S=g.SPILL54,was=S.off;try{S.off={assistantchats:3,creations:0};return [g.keepMax71('assistantchats'),g.keepMax71('creations')].join();}finally{S.off=was;}},antiExpect:v=>v==='60,200'});
