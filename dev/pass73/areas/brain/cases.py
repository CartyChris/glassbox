before(CASES, r"""  add({id:'search-any-order-any-alphabet',sub:'search',uses:['find71Notes','score71'],
    what:'a note is found by words in any order, by two-letter words, without accents, by other endings and in other alphabets',
    run:()=>{const d=[{name:'Deploy',body:'ship the AI release with Vercel'},{name:'Café',body:'menu'},{name:'会議',body:'東京の会議は月曜日'},{name:'Long',body:'a contest of the latest things'}];
      return ['vercel ship','AI','cafe','deploying releases','東京'].map(q=>(g.find71Notes(q,d)[0]||{doc:{}}).doc.name).join();},expect:v=>v==='Deploy,Deploy,Café,Deploy,会議',
    antiWhat:'and a word that is only inside another word is not a match',anti:()=>g.find71Notes('test',[{name:'Long',body:'a contest of the latest things'}]).length,antiExpect:v=>v===0});
  add({id:'search-one-kind-cannot-fill-it',sub:'search',uses:['mix71'],
    what:'forty notes that match do not push the one matching chat off the list',
    run:()=>g.mix71(Array.from({length:40},(_,i)=>({kind:'Brain',score:9-i/100})).concat([{kind:'Chat',score:2}]),16).some(r=>r.kind==='Chat'),expect:v=>v===true,
    antiWhat:'and the list keeps to its length',anti:()=>g.mix71(Array.from({length:40},()=>({kind:'Brain',score:1})),16).length,antiExpect:v=>v===16});
  add({id:'search-content-before-loose-letters',sub:'search',uses:['palList71'],
    what:'what you wrote comes before pages that only share some letters with the search',
    run:()=>g.palList71([{title:'Recipes over a dull map'},{title:'Theme'}],'roadmap',[{title:'Roadmap 2027'}])[0].title,expect:v=>v==='Roadmap 2027',
    antiWhat:'and a page whose name matches still comes first',anti:()=>g.palList71([{title:'Roadmap'}],'roadmap',[{title:'note about roadmap'}])[0].title,antiExpect:v=>v==='Roadmap'});
  add({id:'brain-file-per-note',sub:'brain',uses:['brain71Fix'],
    what:'every note has a file of its own, so no note is missing from a zip or a folder',
    run:()=>{const d=g.brain71Fix([{id:'a1',name:'Plan'},{id:'b2',name:'plan!'},{id:'c3',name:'日本語'},{id:'d4',name:'русский'},{id:'e5',name:'Index'},{name:'from a CLI',body:'x'}]);
      return new Set(d.map(x=>x.file.toLowerCase())).size===6&&d.every(x=>x.id&&x.ts&&x.kind&&x.on===true)&&!d.some(x=>x.file==='index.md');},expect:v=>v===true,
    antiWhat:'and a note that already has its own file keeps it',anti:()=>g.brain71Fix([{id:'a1',name:'Plan',file:'old-name.md'}])[0].file,antiExpect:v=>v==='old-name.md'});
  add({id:'brain-two-windows',sub:'brain',uses:['brain71Merge'],
    what:'a note added in another window is kept when this window saves',
    run:()=>g.brain71Merge({docs:[{id:'a',ts:'2'}]},{docs:[{id:'a',ts:'2'},{id:'b',ts:'1'}]},new Set(['a'])).docs.map(d=>d.id).join(),expect:v=>v==='a,b',
    antiWhat:'and a note deleted here does not come back from there',anti:()=>g.brain71Merge({docs:[{id:'a'}]},{docs:[{id:'a'},{id:'b'}]},new Set(['a','b'])).docs.length,antiExpect:v=>v===1});
  add({id:'brain-put-back-stays-back',sub:'brain',uses:['brain71Merge','brain71Unseen'],
    what:'a note deleted and put back in one window is not deleted again by the next save of another window, and an edit made elsewhere is kept aside before it is replaced',
    run:()=>{const m=g.brain71Merge({docs:[],gone71:{a:5}},{docs:[{id:'a',upd71:9}]},new Set());
      const u=g.brain71Unseen({docs:[{id:'n',body:'mine',upd71:8}]},{docs:[{id:'n',body:'theirs',upd71:7}]},new Map([['n',1]]));return m.docs.length+'|'+u.map(d=>d.body).join();},expect:v=>v==='1|theirs',
    antiWhat:'and a note that was deleted and not put back stays deleted',anti:()=>g.brain71Merge({docs:[],gone71:{a:5}},{docs:[{id:'a',upd71:3}]},new Set()).docs.length,antiExpect:v=>v===0});
  add({id:'brain-import-loses-nothing',sub:'brain',uses:['brain71Plan'],
    what:'two different files with one name both come in, and a note of yours is never replaced without asking',
    run:()=>{const p=g.brain71Plan([{name:'README',body:'one',folder:'x/a'},{name:'README',body:'two',folder:'x/b'},{name:'Mine',body:'theirs'},{name:'Gone',body:''}],[{name:'mine',body:'my text'}],{});
      return [p.add.map(d=>d.name).join('+'),p.kept.join(),p.empty.join()].join('|');},expect:v=>v==='README+README (b)|Mine|Gone',
    antiWhat:'and the same text twice is not two notes',anti:()=>g.brain71Plan([{name:'A',body:'one'}],[{name:'a',body:'one'}],{}).add.length,antiExpect:v=>v===0});
  add({id:'brain-reads-the-question',sub:'brain',uses:['asked71'],
    what:'the Assistant picks notes for the question you asked, not for the empty answer after it',
    run:()=>g.asked71({msgs:[{role:'user',content:'old'},{role:'assistant',content:'x'},{role:'user',content:'when do we ship?'},{role:'assistant',content:'',streaming:true}]}),expect:v=>v==='when do we ship?',
    antiWhat:'and an empty chat asks nothing',anti:()=>g.asked71({msgs:[]}),antiExpect:v=>v===''});
  add({id:'answer-says-which-notes',sub:'brain',uses:['notes71HTML'],
    what:'an answer lists the notes that went into it, and each one opens',
    run:()=>{const h=g.notes71HTML({notes71:[{n:'<b>x',id:'n1'}]});return h.includes('data-note71="n1"')&&h.includes('&lt;b&gt;x')&&h.includes('1 note from your Brain');},expect:v=>v===true,
    antiWhat:'and an answer without notes says nothing',anti:()=>g.notes71HTML({content:'x'}),antiExpect:v=>v===''});
  add({id:'long-paragraph-in-pieces',sub:'brain',uses:['piece71'],
    what:'a long paragraph goes to a model in pieces, with every word still there',
    run:()=>{const t='This is one sentence of a long note. '.repeat(80).trim(),p=g.piece71(t,600);return p.length>3&&p.every(x=>x.length<=600)&&p.join(' ')===t;},expect:v=>v===true,
    antiWhat:'and a short line is left alone',anti:()=>g.piece71('short line',600).length,antiExpect:v=>v===1});
  add({id:'skill-edit-keeps-the-rest',sub:'skills',uses:['skill71Keep'],
    what:'editing a skill keeps its description, its files and where it came from',
    run:()=>{const k=g.skill71Keep({name:'t',desc:'Use when testing',body:'a',files:{x:1},on:false},'t','# Head\nnew');return [k.desc,!!k.files,k.on,k.body].join('|');},expect:v=>v==='Use when testing|true|false|# Head\nnew',
    antiWhat:'and a description written in the text wins',anti:()=>g.skill71Keep({desc:'old'},'t','---\ndescription: new one\n---\nbody').desc,antiExpect:v=>v==='new one'});
  add({id:'calc-right-answers',sub:'office',uses:['ofcDisplay','calc71Fn','crit71'],
    what:'Calc gives the same answers as Excel for blank cells, negative numbers, typed money, conditions and lookups',
    run:()=>{const f=x=>g.ofcDisplay({name:'S',cells:{B1:'-2.5',C1:'$1,200',D1:'3',E1:'10',A3:'pear',B3:'4',A4:'fig',B4:'7',Z9:x}},25,8);
      return ['=ROUND(A1,2)','=MOD(-3,2)','=ROUND(B1,0)','=ROUNDDOWN(B1,0)','=ROUND(1.005,2)','=SUM(C1:D1)','=COUNTIF(B1:E1,">2")','=SUMIF(D1:E1,">=10")','=VLOOKUP("fig",A3:B4,2,0)','=COUNTIF(A3:A4,"p*")'].map(f).join();},
    expect:v=>v==='0,1,-3,-2,1.01,1203,3,10,7,1',
    antiWhat:'and a total over a failed cell fails too instead of leaving it out',anti:()=>g.ofcDisplay({name:'S',cells:{A1:'=1/0',A2:'5',A3:'=SUM(A1:A2)'}},0,2),antiExpect:v=>v==='#DIV/0!'});
  add({id:'calc-whole-ranges',sub:'office',uses:['calc71Each','ofcDisplay'],
    what:'a formula that works on whole ranges counts every row, not the first one only',
    run:()=>(g.calc71Each([1,2,3],2,(a,b)=>a*b)||[]).join('+')+'|'+['=SUMPRODUCT((A1:A3="x")*B1:B3)','=SUMPRODUCT(--(A1:A3="x"),B1:B3)','=SUM(B1:B3*2)','=ROUNDUP(3*1.1,2)','=2^3^2'].map(x=>g.ofcDisplay({name:'S',cells:{A1:'x',A2:'y',A3:'x',B1:'10',B2:'20',B3:'30',Z9:x}},25,8)).join(),expect:v=>v==='2+4+6|40,40,120,3.3,64',
    antiWhat:'and ranges of two lengths are an error, not a number',anti:()=>g.ofcDisplay({name:'S',cells:{A1:'1',A2:'2',B1:'3',B2:'4',B3:'5',Z9:'=SUM(A1:A2*B1:B3)'}},25,8),antiExpect:v=>v==='#VALUE!'});
  add({id:'excel-sheet-names-match',sub:'office',uses:['xlsx71','xl71Sheets'],
    what:'a formula in an Excel file names each sheet as the file does, in quotes, so Excel opens it without a repair',
    run:()=>g.xlsx71({sheets:[{name:'Q1',rows:[[5]]},{name:'a/b',rows:[['=Q1!A1']]},{name:'c',rows:[["='a/b'!A1"]]}]}),expect:v=>String(v['xl/worksheets/sheet2.xml']).includes('<f>&apos;Q1&apos;!A1</f>')&&String(v['xl/worksheets/sheet3.xml']).includes('<f>&apos;a b&apos;!A1</f>')&&g.xl71Sheets('=Q1!A1&"Q1!A1"',new Map([['q1','Q1']]))==="='Q1'!A1&\"Q1!A1\"",
    antiWhat:'and a formula that names a sheet that is not there is not written as one',anti:()=>g.xlsx71({sheets:[{name:'a',rows:[['=Gone!A1']]}]})['xl/worksheets/sheet1.xml'].includes('<f>'),antiExpect:v=>v===false});
  add({id:'calc-long-chain-finishes',sub:'office',uses:['ofcCellValue'],
    what:'a loan table, where each row uses the row above twice, is worked out at once (it used to freeze the page)',
    run:()=>{const c={A1:'1'};for(let i=2;i<=60;i++)c['A'+i]=`=A${i-1}+A${i-1}*0`;return g.ofcCellValue({name:'S',cells:c},0,59,new Set());},expect:v=>v===1,
    antiWhat:'and a circle is still an error',anti:()=>g.ofcCellValue({name:'S',cells:{A1:'=A2',A2:'=A1'}},0,0,new Set()),antiExpect:v=>v==='#CIRC!'});
  add({id:'calc-other-sheets',sub:'office',uses:['ofcCellValue','calc71Sheet'],
    what:'a formula can read another sheet',
    run:()=>{const all=[{name:'Sum',cells:{A1:"='My data'!B1*2+SUM(Two!A1:A2)"}},{name:'My data',cells:{B1:'5'}},{name:'Two',cells:{A1:'1',A2:'2'}}];all[0].all71=all;return g.ofcCellValue(all[0],0,0,new Set());},expect:v=>v===13,
    antiWhat:'and a sheet that is not there is an error, not a zero',anti:()=>g.ofcCellValue({name:'S',cells:{A1:'=Nope!A1'},all71:[]},0,0,new Set()),antiExpect:v=>v==='#REF!'});
  add({id:'excel-file-is-right',sub:'office',uses:['xlsx71','xl71Cell'],
    what:'an Excel file has live formulas, numbers as numbers, zip codes with their zeros and sheet names Excel accepts',
    run:()=>{const f=g.xlsx71({sheets:[{name:'a/b',rows:[['00123','$5.50','12'],[{f:'=SUM(B1:C1)',v:17.5}]]},{name:'A B',rows:[]}]}),x=f['xl/worksheets/sheet1.xml'];
      return [x.includes('<t xml:space="preserve">00123</t>'),x.includes('<v>5.5</v>'),x.includes('<f>SUM(B1:C1)</f><v>17.5</v>'),/name="a b".*name="A B 2"/.test(f['xl/workbook.xml'])].join();},expect:v=>v==='true,true,true,true',
    antiWhat:'and text that reaches out to the web is not made a formula',anti:()=>g.xlsx71({sheets:[{name:'x',rows:[['=WEBSERVICE("http://x.test")']]}]})['xl/worksheets/sheet1.xml'].includes('<f>'),antiExpect:v=>v===false});
  add({id:'word-file-is-right',sub:'office',uses:['docx71','office71Doc'],
    what:'a Word file has its title, real lists and headings Word can navigate',
    run:()=>{const f=g.docx71(g.office71Doc('docx',{title:'Plan',blocks:[{type:'heading',level:1,text:'Goals'},{type:'bullet',text:'one'},{type:'para',text:'a\nb\u0007'}]})),d=f['word/document.xml'];
      return [d.includes('"Title"'),d.includes('>Plan<'),d.includes('"Heading1"'),!!f['word/numbering.xml'],d.includes('<w:br/>'),!d.includes('\u0007')].join();},expect:v=>v==='true,true,true,true,true,true',
    antiWhat:'and a title the text already starts with is not printed twice',anti:()=>g.office71Doc('docx',{title:'Plan',blocks:[{type:'heading',level:1,text:'Plan'}]}).blocks.length,antiExpect:v=>v===1});
  add({id:'slides-have-a-master',sub:'office',uses:['pptx71'],
    what:'a PowerPoint file has the master, layout and theme PowerPoint needs, and every slide',
    run:()=>{const f=g.pptx71({slides:Array.from({length:70},(_,i)=>({title:'s'+i,bullets:['x']}))});return ['slideMasters/slideMaster1','slideLayouts/slideLayout1','theme/theme1','slides/slide70'].every(k=>f['ppt/'+k+'.xml']);},expect:v=>v===true,
    antiWhat:'and a deck with no slides still makes a file',anti:()=>!!g.pptx71({title:'x',slides:[]})['ppt/slides/slide1.xml'],antiExpect:v=>v===true});
  add({id:'writer-takes-plain-html-only',sub:'office',uses:['clean71'],
    what:'what a model writes into your document is text and layout, never code',
    run:()=>g.clean71('<h1 onclick="x()">Hi</h1><script>1<\/script><img src=x onerror=1><a href="javascript:1">a</a><p style="position:fixed"><b>ok</b></p><section><p>in</p></section>'),expect:v=>v==='<h1>Hi</h1><a>a</a><p><b>ok</b></p><p>in</p>',
    antiWhat:'and a real link stays',anti:()=>g.clean71('<a href="https://x.test/">x</a>'),antiExpect:v=>v==='<a href="https://x.test/">x</a>'});
  add({id:'writer-keeps-format-in-files',sub:'office',uses:['blocks71','md71Out'],
    what:'bold, links, numbered lists and tables survive on the way to Word and Markdown',
    run:()=>{const e=document.createElement('div');e.innerHTML='<p>a <b>b</b> <a href="https://x.test/">c</a></p><ol><li>one</li><li>two</li></ol><table><tr><th>H</th></tr><tr><td>v</td></tr></table>';return g.md71Out(g.blocks71(e));},
    expect:v=>v==='a **b** [c](https://x.test/)\n\n1. one\n2. two\n\n| H |\n| --- |\n| v |\n',
    antiWhat:'and an empty page gives no blocks',anti:()=>g.blocks71(document.createElement('div')).length,antiExpect:v=>v===0});
""")
after(SAB, r"""  {id:'search-substring-71',export:'find71Notes',why:'searching test finds contest and latest',broken:()=>(q,d)=>(d||[]).filter(x=>(x.name+x.body).toLowerCase().includes(String(q).toLowerCase())).map(doc=>({doc,score:1}))},
  {id:'search-one-kind-71',export:'mix71',why:'notes push every chat off the search list',broken:()=>(l,n)=>l.slice().sort((a,b)=>b.score-a.score).slice(0,n)},
  {id:'search-loose-first-71',export:'palList71',why:'your own notes sit under pages that do not match',broken:()=>(items,t,f)=>items.concat(f||[])},
  {id:'brain-shared-file-71',export:'brain71Fix',why:'two notes share a file and one is missing from the export',broken:()=>d=>d.map(x=>Object.assign({ts:'x',kind:'x',on:true},x,{id:x.id||'z',file:x.file||'note.md'}))},
  {id:'brain-clobber-71',export:'brain71Merge',why:'notes from another window are overwritten',broken:()=>m=>m},
  {id:'brain-import-clash-71',export:'brain71Plan',why:'the second README is dropped without a word',broken:()=>l=>({add:l.filter((d,i)=>l.findIndex(x=>x.name===d.name)===i),over:[],same:[],kept:[],empty:[]})},
  {id:'brain-empty-question-71',export:'asked71',why:'notes are picked for an empty question',broken:()=>c=>((c.msgs||[]).slice(-1)[0]||{}).content||''},
  {id:'answer-hides-notes-71',export:'notes71HTML',why:'nobody can see which notes an answer used',broken:()=>()=>''},
  {id:'long-paragraph-71',export:'piece71',why:'one long paragraph takes the whole prompt',broken:()=>t=>[t]},
  {id:'skill-edit-drops-71',export:'skill71Keep',why:'an edited skill loses its description and files',broken:()=>(o,n,r)=>({name:n,desc:'Head',body:r,on:true})},
  {id:'calc-wrong-71',export:'ofcDisplay',why:'Calc shows wrong numbers',broken:()=>()=>'0'},
  {id:'calc-first-row-only-71',export:'calc71Each',why:'a total over rows that match counts the first row only',broken:()=>()=>undefined},
  {id:'excel-bare-sheet-71',export:'xl71Sheets',why:'Excel says the file is damaged',broken:()=>s=>String(s)},
  {id:'brain-replaced-unseen-71',export:'brain71Unseen',why:'an edit made in another window is gone without a copy',broken:()=>()=>[]},
  {id:'calc-value-wrong-71',export:'ofcCellValue',why:'long tables and other sheets do not work out',broken:()=>()=>0},
  {id:'excel-values-only-71',export:'xlsx71',why:'formulas reach Excel as text',broken:real=>()=>({'xl/workbook.xml':'','xl/worksheets/sheet1.xml':''})},
  {id:'word-no-lists-71',export:'docx71',why:'the title and the bullets are missing in Word',broken:()=>()=>({'word/document.xml':''})},
  {id:'slides-no-master-71',export:'pptx71',why:'PowerPoint asks to repair the file',broken:()=>()=>({})},
  {id:'writer-raw-html-71',export:'clean71',why:'model text runs as code in the page',broken:()=>h=>h},
  {id:'writer-flat-71',export:'blocks71',why:'bold text and tables are lost in Word',broken:()=>e=>[{type:'para',text:e.textContent}]},
""")
