  /* ── pass 43: the phone tab bar ── */
  add({id:'tabbar-reorder-and-move',sub:'ui',uses:['hub43Reorder','hub43MoveView'],
    what:'tabs and pages reorder, and a page moved to another tab leaves its old one — a tab left empty goes away',
    run:()=>{const s=[{id:'a',label:'A',icon:'',views:['x','y']},{id:'b',label:'B',icon:'',views:['z']}];
      const m=g.hub43MoveView(s,'z',0,1),e=g.hub43MoveView(s,'x',1);
      return [g.hub43Reorder(['p','q','r'],2,0).join(''),g.hub43Reorder(['p','q','r'],0,2).join(''),m.map(t=>t.label+':'+t.views.join('')).join(' '),e.map(t=>t.label+':'+t.views.join('')).join(' '),s[1].views.join('')].join(' | ');},
    expect:v=>v==='rpq | qrp | A:xzy | A:y B:zx | z',
    antiWhat:'and a move to a tab that does not exist, or a reorder out of range, changes nothing',
    anti:()=>{const s=[{id:'a',label:'A',icon:'',views:['x']}];return [JSON.stringify(g.hub43MoveView(s,'x',3))===JSON.stringify(s),g.hub43Reorder(['p','q'],0,5).join(''),g.hub43MoveView([{id:'a',label:'A',views:['x']}],'x',0).length].join();},
    antiExpect:v=>v==='true,pq,1'});
  add({id:'tabbar-add-and-remove',sub:'ui',uses:['hub43Add','hub43Remove','HUB43_MAX','HUB43_MIN'],
    what:'a page can have a tab of its own (taken out of the tab it was in), up to five tabs; removing a tab hands its pages to the tab next to it',
    run:()=>{const s=[{id:'a',label:'A',icon:'',views:['x','y']},{id:'b',label:'B',icon:'',views:['z']}];
      const a=g.hub43Add(s,'y','Why','l:pin').slots,r=g.hub43Remove(a,0).slots,r2=g.hub43Remove(a,1).slots;
      return [a.map(t=>t.id+':'+t.label+':'+t.icon+':'+t.views.join('')).join(' '),r.map(t=>t.label+':'+t.views.join('')).join(' '),r2.map(t=>t.label+':'+t.views.join('')).join(' '),g.HUB43_MAX,g.HUB43_MIN].join(' | ');},
    expect:v=>v==='a:A::x b:B::z p:y:Why:l:pin:y | B:zx Why:y | A:xz Why:y | 5 | 2',
    antiWhat:'and a sixth tab, or removing below two, is refused with a reason and changes nothing',
    anti:()=>{const five=[1,2,3,4,5].map(i=>({id:'h'+i,label:'H'+i,icon:'',views:['v'+i]})),two=five.slice(0,2);
      const a=g.hub43Add(five,'v1'),r=g.hub43Remove(two,0);return [!!a.error,a.slots.length,!!r.error,r.slots.length].join();},
    antiExpect:v=>v==='true,5,true,2'});
  add({id:'tabbar-from-groups',sub:'ui',uses:['hub43FromGroups','hub43Short'],
    what:'"start from the section groups" makes one tab per group, keeps the biggest four in their own order, and folds the rest into the nearest — every page kept once',
    run:()=>{const G=[{id:'talk',label:'Chat & reasoning'},{id:'make',label:'Create'},{id:'build',label:'Build & ship'},{id:'models',label:'Models & cost'},{id:'know',label:'Knowledge'}];
      const of={a:'talk',b:'talk',c:'make',d:'build',e:'build',f:'build',m:'models',n:'models',k:'know'};
      const s=g.hub43FromGroups(Object.keys(of),v=>of[v],G,3);
      return s.map(t=>t.label+':'+t.icon+':'+t.views.join('')).join(' ')+' | '+s.flatMap(t=>t.views).length+' | '+g.hub43Short('Agents & teams');},
    expect:v=>v==='Chat:g:talk:abc Build:g:build:def Models:g:models:mnk | 9 | Agents',
    antiWhat:'and with room for every group nothing is folded',
    anti:()=>g.hub43FromGroups(['a','b'],v=>v==='a'?'talk':'make',[{id:'talk',label:'Chat'},{id:'make',label:'Create'}],4).map(t=>t.views.join('')).join(','),antiExpect:v=>v==='a,b'});
  add({id:'tabbar-only-real-sections',sub:'ui',uses:['hub39Visible','hub43IconKeys'],
    what:'the tab bar holds only real sections (the "＋ add sections" button used to ride along as a nameless one) and offers every section, group and line icon',
    run:()=>{const v=g.hub39Visible(),k=g.hub43IconKeys({studio:1,'g:make':1,'ui:grid':1,'ui:x':1},{pin:1});
      return [v.every(id=>typeof id==='string'&&id&&document.getElementById('view-'+id)),v.length>10,k.join(',')].join(' | ');},
    expect:v=>v==='true | true | studio,g:make,ui:grid,l:pin',
    antiWhat:'and no close or chevron glyph is offered as a tab icon',
    anti:()=>g.hub43IconKeys({'ui:x':1,'ui:chev':1,'ui:more':1},{}).length,antiExpect:v=>v===0});
  add({id:'tabbar-hides-for-typing',sub:'ui',uses:['editable43'],
    what:'the bar steps aside for anything that brings up the keyboard: text fields, text areas, pickers and editable text',
    run:()=>{const mk=(t,ty)=>{const e=document.createElement(t);if(ty)e.type=ty;return e;},ce=document.createElement('div');ce.contentEditable='true';document.body.appendChild(ce);
      const r=[g.editable43(mk('input')),g.editable43(mk('input','search')),g.editable43(mk('textarea')),g.editable43(mk('select')),g.editable43(ce)].join();ce.remove();return r;},
    expect:v=>v==='true,true,true,true,true',
    antiWhat:'and never for buttons, checkboxes, sliders or a read-only field',
    anti:()=>{const mk=(t,ty)=>{const e=document.createElement(t);if(ty)e.type=ty;return e;},ro=mk('input');ro.readOnly=true;
      return [g.editable43(mk('button')),g.editable43(mk('input','checkbox')),g.editable43(mk('input','range')),g.editable43(mk('input','submit')),g.editable43(ro),g.editable43(null)].join();},
    antiExpect:v=>v==='false,false,false,false,false,false'});
