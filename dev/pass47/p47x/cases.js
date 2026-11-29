  add({id:'phone-nothing-scrolls-sideways',sub:'layout',uses:['lay47Reset','lay47Phone'],
    what:'on a phone a page that is slid sideways (by focus, find-in-page, a script) is put back; on a wide screen nothing is touched',
    run:()=>{const v=document.createElement('div');v.className='view';v.style.cssText='display:block;position:fixed;left:0;top:0;width:200px;height:50px;overflow:hidden;visibility:hidden;padding:0';
      v.innerHTML='<div style="width:900px;height:10px"></div>';document.body.appendChild(v);
      v.scrollLeft=120;const wide=v.scrollLeft,didWide=g.lay47Reset(v,false),afterWide=v.scrollLeft;
      const didPhone=g.lay47Reset(v,true),afterPhone=v.scrollLeft;v.remove();
      return [wide>0,!didWide&&afterWide===wide,didPhone&&afterPhone===0].join('|');},
    expect:v=>v==='true|true|true',
    antiWhat:'and a scroller that is not a page (a table, a chip row) keeps its sideways scroll',
    anti:()=>{const d=document.createElement('div');d.style.cssText='position:fixed;width:100px;height:20px;overflow:auto;visibility:hidden';d.innerHTML='<div style="width:600px;height:5px"></div>';document.body.appendChild(d);d.scrollLeft=50;const r=g.lay47Reset(d,true);const x=d.scrollLeft;d.remove();return r+'|'+(x>0);},
    antiExpect:v=>v==='false|true'});
  add({id:'nano-says-where-it-is',sub:'device',uses:['bai47Support'],
    what:'Chrome\'s built-in model: used where the browser has it; on iPhone, Android and other browsers the reason says what is true and what to use instead',
    run:()=>{const has={LanguageModel:{availability(){}}};
      return [g.bai47Support(has,'Mozilla/5.0 (Macintosh) Chrome/150.0').ok,/iPhone or iPad/.test(g.bai47Support({},'Mozilla/5.0 (iPhone; CPU iPhone OS 27_0) Version/27.0 Mobile Safari').why),
        /Android/.test(g.bai47Support({},'Mozilla/5.0 (Linux; Android 16) Chrome/150.0 Mobile').why),/148/.test(g.bai47Support({},'Mozilla/5.0 (Windows NT 10.0) Chrome/131.0').why)].join('|');},
    expect:v=>v==='true|true|true|true',
    antiWhat:'and no browser is told it can when it has no LanguageModel',
    anti:()=>['Mozilla/5.0 (Macintosh) Chrome/150.0','Mozilla/5.0 (Macintosh) Version/27.0 Safari','Mozilla/5.0 (X11) Firefox/150.0'].map(u=>g.bai47Support({},u).ok).join(','),antiExpect:v=>v==='false,false,false'});
  add({id:'nano-gets-the-conversation',sub:'device',uses:['bai47Msgs','bai47Chunk'],
    what:'the conversation reaches the Prompt API as earlier turns plus the newest question, with every system message first and once',
    run:()=>{const r=g.bai47Msgs([{role:'user',content:'Q1'},{role:'system',content:'S1'},{role:'assistant',content:'A1'},{role:'system',content:'S2'},{role:'user',content:[{type:'text',text:'Q2'}]}]);
      return r.initial.map(m=>m.role+':'+m.content).join('/')+'|'+r.last;},
    expect:v=>v==='system:S1\n\nS2/user:Q1/assistant:A1|Q2',
    antiWhat:'and streamed text is joined whether Chrome sends new words or the whole answer each time',
    anti:()=>{let a='';['Hello',' there',' friend'].forEach(c=>a=g.bai47Chunk(a,c));let b='';['Hello the','Hello there fr','Hello there friend'].forEach(c=>b=g.bai47Chunk(b,c));return a+'|'+b;},
    antiExpect:v=>v==='Hello there friend|Hello there friend'});
  add({id:'gguf-names-and-parts',sub:'device',uses:['gg47Name','gg47Group'],
    what:'a .gguf name says its model, size, quantisation and whether it is a mixture of experts; split parts become one model',
    run:()=>{const a=g.gg47Name('Qwen3-4B-Instruct-2507-Q4_K_M.gguf'),b=g.gg47Name('granite-4.0-h-tiny-7B-A1B-Q4_K_M-00002-of-00003.gguf'),c=g.gg47Name('SmolLM2-135M-Instruct-Q8_0.gguf');
      return [a.base,a.paramsB,a.quant,a.moe,b.base,b.part,b.of,b.moe,b.activeB,c.paramsB].join('|');},
    expect:v=>v==='Qwen3-4B-Instruct-2507-Q4_K_M|4|Q4_K_M|false|granite-4.0-h-tiny-7B-A1B-Q4_K_M|2|3|true|1|0.135',
    antiWhat:'and a split model with a part missing is not offered as runnable',
    anti:()=>{const gr=g.gg47Group([{name:'m-00001-of-00003.gguf',size:5},{name:'m-00003-of-00003.gguf',size:5},{name:'x.gguf',size:9}]);
      return gr.map(x=>x.name+':'+x.complete+':'+x.parts.length).join(',');},antiExpect:v=>v==='m:false:2,x:true:1'});
  add({id:'gguf-honest-fit',sub:'device',uses:['gg47Fit','gg47Tries'],
    what:'the fit guess is honest: a 2.5 GB model is fine on a phone, a 9B at Q4 (5.5 GB) is tight there, 20 GB is too big; loading falls back GPU → part → CPU',
    run:()=>{const GB=1073741824;return [g.gg47Fit(2*GB,{phone:true}).level,g.gg47Fit(5*GB,{phone:true}).level,g.gg47Fit(20*GB,{phone:true}).level,g.gg47Fit(5*GB,{}).level,
      g.gg47Tries('auto',8192).map(t=>(t.gpu==null?'all':t.gpu)+'@'+t.ctx).join(',')].join('|');},
    expect:v=>v==='ok|tight|big|ok|all@8192,16@8192,0@8192,0@2048',
    antiWhat:'and "CPU only" never tries the GPU',
    anti:()=>g.gg47Tries('cpu',4096).map(t=>t.gpu).join(','),antiExpect:v=>v==='0,0'});
  add({id:'linux-bridge-address',sub:'unkernel',uses:['uk47IsBridgeUrl','UK47_BASE','uk47Relay'],
    what:'the bridge in Linux has an address no network can answer, and only that exact host is sent into Linux; the live site uses a relay that answers it',
    run:()=>[g.uk47IsBridgeUrl(g.UK47_BASE+'/whoami'),g.uk47IsBridgeUrl('http://127.0.0.1:8791/whoami'),g.uk47IsBridgeUrl('https://glassbox-linux.invalid.evil.com/x'),
      g.uk47Relay('https://glassbox-jet.vercel.app'),g.uk47Relay('http://127.0.0.1:8839')].join('|'),
    expect:v=>v==='true|false|false|wss://wisp.mercurywork.shop/|wss://wisp.unkernel.dev:6680/',
    antiWhat:'and a look-alike such as unkernel.dev.example.com does not get the relay that only answers unkernel.dev',
    anti:()=>[g.uk47Relay('https://unkernel.dev.example.com'),g.uk47Relay('https://www.unkernel.dev')].join('|'),antiExpect:v=>v==='wss://wisp.mercurywork.shop/|wss://wisp.unkernel.dev:6680/'});
  add({id:'signin-links-from-terminal',sub:'unkernel',uses:['uk47FindLinks','UK47_LOGIN'],
    what:'a device sign-in printed in a coloured terminal becomes a link and a code a finger can reach; Codex and Grok use their device-code sign-in',
    run:()=>{const f=g.uk47FindLinks('\x1b[1mOpen\x1b[0m https://auth.openai.com/codex/device, then enter code: \x1b[32mWXYZ-1234\x1b[0m.\r\n');
      return [f.urls.join(','),f.codes.join(','),/--device-auth/.test(g.UK47_LOGIN.codex.cmd),/--device-auth/.test(g.UK47_LOGIN.grok.cmd)].join('|');},
    expect:v=>v==='https://auth.openai.com/codex/device|WXYZ-1234|true|true',
    antiWhat:'and plain http links and words that look like codes without the word "code" are left alone',
    anti:()=>{const f=g.uk47FindLinks('see http://example.com and ABCD-EFGH here');return f.urls.length+','+f.codes.length;},antiExpect:v=>v==='0,0'});
  add({id:'gguf-history-fits',sub:'device',uses:['gg47Fit2'],
    what:'a long conversation sent to a model on this device keeps its instructions and the newest turns, never starts with an answer, and always keeps the question',
    run:()=>{const t=[];for(let i=0;i<40;i++)t.push({role:i%2?'assistant':'user',content:'turn '+i+' '+'x'.repeat(400)});
      const r=g.gg47Fit2('SYS',t,4096,1024);return [r[0].role+':'+r[0].content,r[1].role,r[r.length-1].content.slice(0,7),r.length<t.length+1,r.reduce((n,m)=>n+m.content.length,0)<=(4096-1024-64)*3.5].join('|');},
    expect:v=>v==='system:SYS|user|turn 39|true|true',
    antiWhat:'and a single question longer than the context is still sent, not dropped',
    anti:()=>{const r=g.gg47Fit2('',[{role:'user',content:'q'.repeat(50000)}],2048,512);return r.length+':'+r[0].content.length;},antiExpect:v=>v==='1:50000'});
  add({id:'router-device-never-locked-out',sub:'device',uses:['kl45Score'],
    what:'a model on this device ranks after cloud models but its score never drops below zero, which would shut it out for good',
    run:()=>{const now=Date.now(),a=g.kl45Score('gguf/gemma-3-1b-it-Q4_K_M',{kind:'code'},{n:1,ok:1,ms:30000},now),c=g.kl45Score('ovh/Meta-Llama-3_3-70B-Instruct',{kind:'code'},{},now);
      return [a>=0,a<c].join('|');},expect:v=>v==='true|true',
    antiWhat:'and one resting after a failure is still "not now"',
    anti:()=>String(g.kl45Score('gguf/x-1B',{kind:'chat'},{cool:Date.now()+60000},Date.now())),antiExpect:v=>v==='-1'});
  add({id:'linux-image-from-a-source-that-answers',sub:'unkernel',uses:['uk47DistroUrl','uk47MirrorOk'],
    what:'Linux\'s disk image comes from a place that will serve this page: the site itself for Alpine on any other site, unkernel\'s mirror for unkernel.dev and localhost',
    run:()=>[g.uk47DistroUrl('https://glassbox-jet.vercel.app/','alpine.erofs').replace(/v[0-9][^/]*/,'V'),g.uk47DistroUrl('http://127.0.0.1:8839/GlassBox.html','alpine.erofs').replace(/v[0-9][^/]*/,'V'),
      /^https:\/\/mirror\.unkernel\.dev\//.test(g.uk47DistroUrl('http://localhost:3000/','alpine.erofs')),/^https:\/\/mirror\.unkernel\.dev\//.test(g.uk47DistroUrl('https://glassbox-jet.vercel.app/','debian.erofs'))].join('|'),
    expect:v=>v==='https://glassbox-jet.vercel.app/unkernel/V/alpine.erofs|http://127.0.0.1:8839/unkernel/V/alpine.erofs|true|true',
    antiWhat:'and look-alikes of the mirror\'s allowed names do not count as allowed',
    anti:()=>['https://unkernel.dev.evil.example','https://notunkernel.dev','http://localhost.evil.example','https://app.unkernel.dev'].map(g.uk47MirrorOk).join(','),antiExpect:v=>v==='false,false,false,true'});
