/* ═══ Calc: the same answers a spreadsheet gives ═══ */
const OFC71={on:false,key:'',pass:null,ast:new Map()};
/* PURE. A typed value as a number: 1,200 and $1,200.50 and 12% and (40). Codes that start with 0 and very long numbers are
   not numbers, because turning them into one loses digits. Null when it is text. */
function num71(raw){
  if(typeof raw==='number')return isFinite(raw)?{n:raw,z:''}:null;
  const s=String(raw==null?'':raw).trim();if(!s||/^[-+]?0\d/.test(s)||s.replace(/\D/g,'').length>15)return null;
  if(/^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d{1,3})?$/i.test(s))return{n:+s,z:''};
  const m=/^(\()?([-+])?(\$)?([-+])?(\d{1,3}(?:,\d{3})+|\d+)?(\.\d+)?(%)?(\))?$/.exec(s);
  if(!m||(m[5]==null&&m[6]==null)||!!m[1]!==!!m[8]||(m[3]&&m[7])||(m[2]&&m[4]))return null;
  let n=+((m[5]||'0').replace(/,/g,'')+(m[6]||''));if(m[1]||m[2]==='-'||m[4]==='-')n=-n;
  return{n:m[7]?n/100:n,z:m[3]?'money':m[7]?'pct':m[5]&&m[5].includes(',')?(m[6]?'dec':'int'):''};
}
/* PURE. What a typed cell counts as in a formula. */
function calc71Val(raw){
  if(typeof raw!=='string')return raw;
  if(/^\s*[-+]?0\d*\s*$/.test(raw))return +raw;
  const x=num71(raw);return x?x.n:raw;
}
const calc71Round=(v,d,how)=>{
  const a=+Math.abs(v).toPrecision(15),k=Math.trunc(d||0),s=String(a);let x=/e/.test(s)?a*Math.pow(10,k):Number(s+'e'+k);
  x=how==='up'?Math.ceil(x):how==='down'?Math.floor(x):Math.round(x);
  const r=/e/.test(String(x))?x/Math.pow(10,k):Number(x+'e'+(-k));return v<0&&r?-r:r;};
/* PURE. The test in COUNTIF and SUMIF: a value, a comparison like ">=10", or a pattern like "north*". */
function crit71(c){
  const m=/^(<=|>=|<>|=|<|>)?([\s\S]*)$/.exec(String(c==null?'':c)),op=m[1]||'=',t=m[2],n=t.trim()===''?null:calc71Val(t),num=typeof n==='number';
  const wild=/[*?]/.test(t)?new RegExp('^'+t.replace(/[.+^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'[\\s\\S]*').replace(/\?/g,'[\\s\\S]')+'$','i'):null;
  return v=>{
    const x=typeof v==='string'&&num?calc71Val(v):v,s=String(v==null?'':v).toLowerCase();
    if(op==='='||op==='<>'){const eq=num?x===n:wild?typeof v==='string'&&v!==''&&wild.test(v):s===t.toLowerCase();return op==='='?eq:!eq;}
    if(num?typeof x!=='number':typeof v!=='string'||v==='')return false;
    const a=num?x:s,b=num?n:t.toLowerCase();return op==='>'?a>b:op==='<'?a<b:op==='>='?a>=b:a<=b;
  };
}
/* PURE. A sum on whole ranges, cell by cell, as in =SUMPRODUCT((A1:A9="x")*B1:B9). Undefined when neither side is a list. */
function calc71Each(L,R,f){
  const n=v=>Array.isArray(v)&&v.length>1?v.length:0,a=n(L),b=n(R),one=v=>Array.isArray(v)?v[0]:v;if(!a&&!b)return undefined;
  if(a&&b&&a!==b)throw{ofcErr:OFC_ERR.VAL};
  return Array.from({length:a||b},(_,i)=>{try{return f(a?L[i]:one(L),b?R[i]:one(R));}catch(e){if(e&&e.ofcErr)return e.ofcErr;throw e;}});
}
const calc71Dim=a=>{if(!a||a.k!=='range')return{r:1,c:1};const p=ofcRefParts(a.a),q=ofcRefParts(a.b);return{r:Math.abs(p.r-q.r)+1,c:Math.abs(p.c-q.c)+1};};
/* PURE given the evaluated arguments. Functions where the place, the blank cells or the shape of a range matter.
   Undefined means: not one of these. */
function calc71Fn(name,args,raw){
  const list=v=>Array.isArray(v)?v:[v],one=v=>Array.isArray(v)?v[0]:v;
  const num=v=>{v=one(v);if(v===''||v==null)return 0;if(typeof v==='number')return v;if(ofcIsErr(v))throw{ofcErr:v};const n=calc71Val(String(v));if(typeof n!=='number')throw{ofcErr:OFC_ERR.VAL};return n;};
  const has=i=>i<raw.length&&one(raw[i])!==''&&raw[i]!=null,txt=v=>{v=one(v);if(ofcIsErr(v))throw{ofcErr:v};return v==null?'':String(v);};
  const where=pairs=>{const t=pairs.map(([r,c])=>[list(r),crit71(one(c))]);return list(pairs[0][0]).map((_,i)=>t.every(([r,f])=>f(r[i]==null?'':r[i])));};
  const pick=(vals,ok)=>list(vals).filter((v,i)=>ok[i]&&typeof v==='number'),sum=l=>l.reduce((s,x)=>s+x,0);
  const pairs=from=>{const p=[];for(let i=from;i+1<raw.length;i+=2)p.push([raw[i],raw[i+1]]);return p;};
  /* a failed cell inside a total makes the total fail, so a wrong sum is never shown as a right one */
  if(!/^(COUNT|COUNTA|COUNTBLANK|COUNTIFS?|SUMIFS?|AVERAGEIFS?|MATCH|VLOOKUP|INDEX|ISERROR|ISBLANK|ISNUMBER|ISTEXT|AND|OR|NOT)$/.test(name)){const e=raw.flat().find(ofcIsErr);if(e)throw{ofcErr:e};}
  switch(name){
    case 'ROUND':return calc71Round(num(raw[0]),num(raw[1]));
    case 'ROUNDUP':return calc71Round(num(raw[0]),num(raw[1]),'up');
    case 'ROUNDDOWN':case 'TRUNC':return calc71Round(num(raw[0]),num(raw[1]),'down');
    case 'ABS':return Math.abs(num(raw[0]));
    case 'SQRT':{const v=num(raw[0]);if(v<0)throw{ofcErr:OFC_ERR.NUM};return Math.sqrt(v);}
    case 'POWER':return Math.pow(num(raw[0]),num(raw[1]));
    case 'INT':return Math.floor(num(raw[0]));
    case 'MOD':{const a=num(raw[0]),b=num(raw[1]);if(!b)throw{ofcErr:OFC_ERR.DIV};return a-b*Math.floor(a/b);}
    case 'CEILING':case 'FLOOR':{const v=num(raw[0]),s=Math.abs(has(1)?num(raw[1]):1);if(!s)return 0;return +((name==='FLOOR'?Math.floor:Math.ceil)(+(v/s).toFixed(10))*s).toFixed(10);}
    case 'COUNTIF':return where([[raw[0],raw[1]]]).filter(Boolean).length;
    case 'COUNTIFS':return where(pairs(0)).filter(Boolean).length;
    case 'SUMIF':return sum(pick(raw.length>2?raw[2]:raw[0],where([[raw[0],raw[1]]])));
    case 'SUMIFS':return sum(pick(raw[0],where(pairs(1))));
    case 'AVERAGEIF':case 'AVERAGEIFS':{const l=name==='AVERAGEIF'?pick(raw.length>2?raw[2]:raw[0],where([[raw[0],raw[1]]])):pick(raw[0],where(pairs(1)));if(!l.length)throw{ofcErr:OFC_ERR.DIV};return sum(l)/l.length;}
    case 'COUNTBLANK':return list(raw[0]).filter(v=>v===''||v==null).length;
    case 'SUMPRODUCT':return sum(list(raw[0]).map((_,i)=>raw.reduce((p,l)=>{const v=list(l)[i];return p*(typeof v==='number'?v:0);},1)));
    case 'LARGE':case 'SMALL':{const l=ofcFlatNums([raw[0]]).sort((a,b)=>name==='LARGE'?b-a:a-b),k=num(raw[1]);if(k<1||k>l.length)throw{ofcErr:OFC_ERR.NUM};return l[k-1];}
    case 'LEFT':return txt(raw[0]).slice(0,has(1)?Math.max(0,num(raw[1])):1);
    case 'RIGHT':{const s=txt(raw[0]),n=has(1)?num(raw[1]):1;return n>0?s.slice(-n):'';}
    case 'MID':return txt(raw[0]).substr(Math.max(0,num(raw[1])-1),num(raw[2]));
    case 'SUBSTITUTE':{const a=txt(raw[1]);return a?txt(raw[0]).split(a).join(txt(raw[2])):txt(raw[0]);}
    case 'ISERROR':return ofcIsErr(one(raw[0]))?1:0;
    case 'ISBLANK':return one(raw[0])===''?1:0;
    case 'ISNUMBER':return typeof one(raw[0])==='number'?1:0;
    case 'ISTEXT':return typeof one(raw[0])==='string'&&one(raw[0])!==''&&!ofcIsErr(one(raw[0]))?1:0;
    case 'MATCH':case 'VLOOKUP':{
      const key=one(raw[0]),d=calc71Dim(args[1]),t=list(raw[1]),step=name==='MATCH'?1:d.c,col=[];
      for(let i=0;i<t.length;i+=step)col.push(t[i]);
      const mode=raw.length>(name==='MATCH'?2:3)?num(raw[name==='MATCH'?2:3]):1;let at=-1;
      if(!mode)at=col.findIndex(crit71('='+(key==null?'':key)));
      else col.forEach((v,i)=>{if(typeof v===typeof key&&v!==''&&(mode>0?(typeof v==='string'?v.toLowerCase()<=String(key).toLowerCase():v<=key):v>=key))at=i;});
      if(at<0)throw{ofcErr:'#N/A'};
      if(name==='MATCH')return at+1;
      const n=num(raw[2]);if(n<1||n>d.c)throw{ofcErr:OFC_ERR.REF};return t[at*d.c+n-1];}
    case 'INDEX':{const d=calc71Dim(args[0]),t=list(raw[0]);let r=num(raw[1]),c=raw.length>2?num(raw[2]):1;if(d.r===1&&raw.length<3){c=r;r=1;}
      if(r<1||c<1||r>d.r||c>d.c)throw{ofcErr:OFC_ERR.REF};return t[(r-1)*d.c+c-1];}
  }
  return undefined;
}
/* PURE. Sheet2!B4 and 'My sheet'!B4:B9 at this place in a formula. */
function calc71Sheet(s,i){
  const re=/(?:'((?:[^']|'')+)'|([A-Za-z_][\w.]*))!(\$?[A-Za-z]{1,3}\$?\d+)(?::(\$?[A-Za-z]{1,3}\$?\d+))?/y;re.lastIndex=i;const m=re.exec(s);if(!m)return null;
  const sh=(m[1]||m[2]).replace(/''/g,"'");return{to:re.lastIndex,tok:m[4]?{t:'range',a:m[3],b:m[4],sh}:{t:'ref',v:m[3],sh}};
}
function calc71At(sheet,name){
  if(!name)return sheet;const all=sheet.all71||(ofcBook()||{}).sheets||[],k=String(name).toLowerCase();
  const s=all.find(x=>String(x.name||'').toLowerCase()===k);if(!s)throw{ofcErr:OFC_ERR.REF};return s;
}
function calc71Ast(src){
  const had=OFC71.ast.get(src);if(had)return had;
  const a=ofcParse(ofcTokens(src));if(OFC71.ast.size>4000)OFC71.ast.clear();OFC71.ast.set(src,a);return a;
}
/* One pass over the grid works every cell out once. Without this each row of a running balance worked out the whole column
   above it again, twice per row, and a few dozen rows froze the page. */
function calc71Pass(fn){if(OFC71.pass)return fn();OFC71.pass=new Map();try{return fn();}finally{OFC71.pass=null;}}
/* PURE. Which character splits the columns of pasted or imported text. */
function delim71(text){
  const l=String(text||'').split(/\r?\n/).filter(x=>x.trim()).slice(0,5).map(x=>x.replace(/"[^"]*"/g,''));
  if(!l.length)return ',';
  const low=c=>Math.min(...l.map(x=>x.split(c).length-1));return low('\t')?'\t':low(';')>low(',')?';':',';
}
/* PURE. Rows of cells from text, with quotes handled. */
function rows71(text,d){
  const rows=[];let row=[],cur='',q=false;text=String(text).replace(/^\ufeff/,'');
  for(let i=0;i<text.length;i++){const ch=text[i];
    if(q){if(ch==='"'){if(text[i+1]==='"'){cur+='"';i++;}else q=false;}else cur+=ch;}
    else if(ch==='"'&&!cur)q=true;else if(ch===d){row.push(cur);cur='';}
    else if(ch==='\n'){row.push(cur);cur='';rows.push(row);row=[];}else if(ch!=='\r')cur+=ch;}
  if(cur!==''||row.length){row.push(cur);rows.push(row);}
  return rows;
}
/* What is typed in the formula bar goes into its cell when you leave it. Tapping another cell used to throw it away. */
function ofc71Commit(){
  const fx=$('#ofc-fx');if(!OFC71.on||!fx)return false;OFC71.on=false;
  const sh=ofcSheet(),k=OFC71.key;if(!sh||!k||fx.value===String((sh.cells||{})[k]==null?'':sh.cells[k]))return false;
  ofcSet(k,fx.value);return true;
}
/* While a formula waits for a cell, tapping a cell writes its name into the formula. True when it did. */
function ofc71Tap(k){
  const fx=$('#ofc-fx');
  if(fx&&OFC71.on&&/^=/.test(fx.value)&&/[=(,+\-*/^&<>:]\s*$/.test(fx.value)&&k!==OFC71.key){fx.value+=k;fx.focus();return true;}
  ofc71Commit();return false;
}
function ofc71Paste(text){
  const sh=ofcSheet(),at=ofcRefParts(OFC.sel);if(!sh||!at)return 0;
  const rows=rows71(text.replace(/\r?\n$/,''),text.includes('\t')?'\t':delim71(text));let n=0;
  ofcSnap();sh.cells=sh.cells||{};
  rows.slice(0,5000).forEach((r,ri)=>r.slice(0,200).forEach((v,ci)=>{const k=ofcColName(at.c+ci)+(at.r+ri+1);if(v==='')delete sh.cells[k];else{sh.cells[k]=v;n++;}}));
  OFC.rows=Math.max(OFC.rows||40,at.r+Math.min(rows.length,5000)+3);OFC.cols=Math.max(OFC.cols||12,at.c+rows.reduce((m,r)=>Math.max(m,Math.min(r.length,200)),0)+1);
  OFC71.on=false;ofcSaveState();ofcRender();toast(n+(n===1?' cell':' cells')+' pasted. Undo takes them out again.',2800);return n;
}
function ofc71Manage(){
  const b=ofcBook(),sh=ofcSheet();if(!b||!sh)return;ofc71Commit();
  openModal(`<h3 style="margin-top:0">Workbook and sheet</h3>
    <label class="field">Workbook name<input type="text" id="om71-book" value="${esc(b.name)}"></label>
    <label class="field" style="margin-top:8px">Sheet name<input type="text" id="om71-sheet" value="${esc(sh.name)}" maxlength="31"></label>
    <div class="row" style="margin-top:12px;gap:8px"><button class="btn" id="om71-save">Save names</button>
      ${b.sheets.length>1?'<button class="btn ghost" id="om71-dels">Delete this sheet</button>':''}<button class="btn ghost" id="om71-delb">Delete this workbook</button></div>`);
  $('#om71-save').onclick=()=>{
    const s=$('#om71-sheet').value.trim();if(s&&b.sheets.some(x=>x!==sh&&x.name.toLowerCase()===s.toLowerCase()))return toast('Another sheet has that name',2400);
    b.name=$('#om71-book').value.trim()||b.name;
    if(s&&s!==sh.name){const old=sh.name,to=/^[A-Za-z_]\w*$/.test(s)?s:"'"+s.replace(/'/g,"''")+"'",re=new RegExp("(^|[^\\w'])(?:'"+old.replace(/'/g,"''").replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+"'|"+old.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')!','gi');
      b.sheets.forEach(x=>Object.keys(x.cells||{}).forEach(k=>{const v=x.cells[k];if(typeof v==='string'&&v[0]==='='&&v.includes('!'))x.cells[k]=v.split(/("(?:[^"]|"")*")/).map((p,i)=>i%2?p:p.replace(re,(_,a)=>a+to+'!')).join('');}));sh.name=s;}
    ofcSaveState();ofcRender();closeModal();toast('Saved',1600);};
  const ds=$('#om71-dels');if(ds)ds.onclick=()=>{const i=b.sheets.indexOf(sh);b.sheets.splice(i,1);b.active=Math.max(0,i-1);ofcSaveState();ofcRender();closeModal();
    undo71('Deleted sheet “'+cut71(sh.name)+'”.',()=>{b.sheets.splice(i,0,sh);b.active=i;OFC.active=b.id;ofcSaveState();ofcRender();});};
  $('#om71-delb').onclick=()=>{const i=OFC.books.indexOf(b);OFC.books.splice(i,1);if(!OFC.books.length)ofcNewBook();else OFC.active=OFC.books[Math.max(0,i-1)].id;ofcSaveState();ofcRender();closeModal();
    undo71('Deleted workbook “'+cut71(b.name)+'”.',()=>{OFC.books.splice(i,0,b);OFC.active=b.id;ofcSaveState();ofcRender();});};
}
function ofc71Init(){
  const fx=$('#ofc-fx'),wrap=$('#ofc-wrap');if(!fx||!wrap)return;
  fx.addEventListener('input',()=>{if(!OFC71.on){OFC71.on=true;OFC71.key=OFC.sel;}});
  fx.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==fx)ofc71Commit();},400));
  /* before any button, tab or menu here acts, the cell being typed in is finished */
  wrap.addEventListener('click',e=>{if(e.target!==fx&&!e.target.closest('.ofc-c'))ofc71Commit();},true);
  wrap.addEventListener('change',e=>{if(e.target!==fx)ofc71Commit();},true);
  fx.addEventListener('paste',e=>{const t=e.clipboardData&&e.clipboardData.getData('text')||'';if(/[\t\n]/.test(t.replace(/\s+$/,''))){e.preventDefault();ofc71Paste(t);}});
  const m=$('#ofc-book71');if(m)m.onclick=ofc71Manage;
  addEventListener('pagehide',()=>ofc71Commit());
}

/* ═══ Word, Excel and PowerPoint files that open without a repair message ═══ */
/* PURE. Can this formula go into the file as a formula? It has to read as one, and use nothing that reaches out of the sheet. */
function xl71Ok(src){
  try{let ok=true;(function w(a){if(!a||typeof a!=='object')return;if(a.k==='badname')ok=false;
    if(a.k==='fn'&&(/^(WEBSERVICE|FILTERXML|CALL|REGISTER|EXEC|RTD|DDE|HYPERLINK|FILTER|SORT|SORTBY|UNIQUE|SEQUENCE|LET|LAMBDA|RANDARRAY)/.test(a.name)||!/^[A-Z][A-Z0-9.]*$/.test(a.name)))ok=false;
    Object.values(a).forEach(v=>Array.isArray(v)?v.forEach(w):w(v));})(calc71Ast(String(src).replace(/^=/,'')));return ok;}catch(_){return false;}
}
/* PURE. The formula as Excel stores it. */
function xl71Formula(src){
  return String(src).replace(/^=/,'').split(/("(?:[^"]|"")*"|'(?:[^']|'')*')/).map((p,i)=>i%2?p:p.replace(/\b([A-Za-z][A-Za-z0-9.]*)(?=\s*\()/g,n=>{const u=n.toUpperCase();
    return u==='AVG'?'AVERAGE':/^(CONCAT|IFS|SWITCH|TEXTJOIN|MAXIFS|MINIFS|XLOOKUP|XMATCH|STDEV\.[SP])$/.test(u)?'_xlfn.'+u:u;})).join('');
}
/* PURE. The formula with each sheet under the name it has in the file, always in quotes (Excel reads a bare Q1! as a cell).
   '' when it names a sheet that is not there: Excel then calls the whole file damaged. */
function xl71Sheets(src,names){
  let ok=true;const out=String(src).split(/("(?:[^"]|"")*")/).map((p,i)=>i%2?p:p.replace(/(?:'((?:[^']|'')+)'|([A-Za-z_][\w.]*))!/g,(m,q,b)=>{
    const n=names&&names.get((q?q.replace(/''/g,"'"):b).toLowerCase());if(n==null){ok=false;return m;}return"'"+n.replace(/'/g,"''")+"'!";})).join('');
  return ok?out:'';
}
/* PURE. Does this formula work on whole ranges cell by cell, outside SUMPRODUCT? Excel then needs to be told so. */
function xl71Array(src){
  const list=a=>!!a&&(a.k==='range'||a.k==='bin'&&(list(a.l)||list(a.r))||a.k==='un'&&list(a.e));
  const w=a=>{if(!a||typeof a!=='object'||a.k==='fn'&&a.name==='SUMPRODUCT')return false;if((a.k==='bin'||a.k==='un')&&list(a))return true;return Object.values(a).some(v=>Array.isArray(v)?v.some(w):w(v));};
  try{return w(calc71Ast(String(src).replace(/^=/,'')));}catch(_){return false;}
}
/* PURE. Sheet names Excel accepts: 31 characters, none of : \ / ? * [ ], and no two the same. */
function xl71Names(list){
  const seen=new Set();return list.map((n,i)=>{const base=String(n||'').replace(/[:\\/?*[\]\u0000-\u001f]/g,' ').replace(/^'+|'+$/g,'').replace(/\s+/g,' ').trim().slice(0,31)||'Sheet'+(i+1);
    let s=base;for(let k=2;seen.has(s.toLowerCase());k++)s=base.slice(0,31-String(k).length-1)+' '+k;seen.add(s.toLowerCase());return s;});
}
const XL71_Z={'':0,int:1,money:2,pct:3,dec:4};
/* PURE. One cell. A number is a number, a formula stays a formula with its result beside it, and 00123 keeps its zeros. */
function xl71Cell(cell,ref,bold,names){
  let v=cell,f='',z='',b=bold;if(cell&&typeof cell==='object'){v=cell.v;f=cell.f||'';z=cell.z||'';b=b||cell.b;}
  if(!f&&typeof v==='string'&&v.length>1&&v[0]==='='&&xl71Ok(v)){f=v;v=null;}
  if(f&&names){const g=xl71Sheets(f,names);if(!g&&v==null)v=OFC_ERR.REF;f=g;}
  const x=f?(typeof v==='number'&&isFinite(v)?{n:v}:null):num71(v);if(x&&!z)z=x.z||'';
  const s=(XL71_Z[z]||0)+(b?5:0),at=`<c r="${ref}"${s?` s="${s}"`:''}`;
  if(f){const F='<f'+(xl71Array(f)?` t="array" ref="${ref}"`:'')+'>'+X(xl71Formula(f))+'</f>';return x?at+'>'+F+'<v>'+x.n+'</v></c>':typeof v==='string'&&ofcIsErr(v)?at+' t="e">'+F+'<v>'+X(v==='#CIRC!'?'#REF!':v)+'</v></c>':typeof v==='string'?at+' t="str">'+F+'<v>'+X(v)+'</v></c>':at+'>'+F+'</c>';}
  if(v==null||v==='')return s?at+'/>':'';
  return x?at+'><v>'+x.n+'</v></c>':at+' t="inlineStr"><is><t xml:space="preserve">'+X(String(v).slice(0,32767))+'</t></is></c>';
}
function xlsx71(book){
  const src=(book.sheets&&book.sheets.length?book.sheets:[{name:'Sheet1',rows:[]}]),names=xl71Names(src.map(s=>s.name)),by=new Map();
  src.forEach((s,i)=>{const k=String(s.name||'Sheet'+(i+1)).toLowerCase();if(!by.has(k))by.set(k,names[i]);});
  const O='http://schemas.openxmlformats.org/',M=O+'spreadsheetml/2006/main',ct='application/vnd.openxmlformats-officedocument.spreadsheetml.';
  const sheetXml=sh=>{const rows=sh.rows||[],w=[];
    rows.slice(0,400).forEach(r=>(r||[]).forEach((c,i)=>{const v=c&&typeof c==='object'?c.v:c,n=Math.min(60,String(v==null?'':v).split('\n').reduce((m,l)=>Math.max(m,l.length),0));if(n>(w[i]||0))w[i]=n;}));
    const cols=[];for(let i=0;i<w.length;i++)if((w[i]||0)>8)cols.push(`<col min="${i+1}" max="${i+1}" width="${w[i]+2}" customWidth="1"/>`);
    return XMLDECL+`<worksheet xmlns="${M}">`+(cols.length?'<cols>'+cols.join('')+'</cols>':'')+'<sheetData>'+
      rows.map((row,r)=>`<row r="${r+1}">`+(row||[]).map((c,i)=>xl71Cell(c,ofcColName(i)+(r+1),book.head&&r===0,by)).join('')+'</row>').join('')+'</sheetData></worksheet>';};
  const xf=b=>[0,3,164,165,4].map(n=>`<xf numFmtId="${n}" fontId="${b}" fillId="0" borderId="0" xfId="0"${n?' applyNumberFormat="1"':''}${b?' applyFont="1"':''}/>`).join('');
  const files={
    '[Content_Types].xml':XMLDECL+`<Types xmlns="${O}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>`+
      `<Override PartName="/xl/workbook.xml" ContentType="${ct}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${ct}styles+xml"/>`+
      src.map((s,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="${ct}worksheet+xml"/>`).join('')+'</Types>',
    '_rels/.rels':rels([{type:O+'officeDocument/2006/relationships/officeDocument',target:'xl/workbook.xml'}]),
    'xl/workbook.xml':XMLDECL+`<workbook xmlns="${M}" xmlns:r="${O}officeDocument/2006/relationships"><sheets>`+names.map((n,i)=>`<sheet name="${X(n)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')+'</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>',
    'xl/_rels/workbook.xml.rels':rels(src.map((s,i)=>({type:O+'officeDocument/2006/relationships/worksheet',target:`worksheets/sheet${i+1}.xml`})).concat([{type:O+'officeDocument/2006/relationships/styles',target:'styles.xml'}])),
    'xl/styles.xml':XMLDECL+`<styleSheet xmlns="${M}"><numFmts count="2"><numFmt numFmtId="164" formatCode="&quot;$&quot;#,##0.00"/><numFmt numFmtId="165" formatCode="0.0%"/></numFmts>`+
      '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>'+
      '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'+
      `<cellXfs count="10">${xf(0)}${xf(1)}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
  };
  src.forEach((s,i)=>{files[`xl/worksheets/sheet${i+1}.xml`]=sheetXml(s);});
  return files;
}
/* A Calc sheet as rows for the file: formulas with their results, formats and bold included. */
function ofc71Rows(sh){
  let C=-1,R=-1;Object.keys(sh.cells||{}).forEach(k=>{const p=ofcRefParts(k);if(p&&sh.cells[k]!==''){C=Math.max(C,p.c);R=Math.max(R,p.r);}});
  const out=[];for(let r=0;r<=R;r++){const row=[];for(let c=0;c<=C;c++){const k=ofcColName(c)+(r+1),raw=sh.cells[k],z=(sh.fmt||{})[k]||'',b=!!((sh.style||{})[k]||{}).b;
    if(raw==null||raw==='')row.push('');
    else if(typeof raw==='string'&&raw[0]==='='&&raw.length>1){const v=ofcCellValue(sh,c,r,new Set());row.push(xl71Ok(raw)?{v,f:raw,z,b}:{v,z,b});}
    else row.push({v:raw,z,b});}
    out.push(row);}
  return out;
}
/* A generated workbook, worked out the way Calc does it, so the preview and the file show results. */
function office71Sheets(doc){
  const all=(doc.sheets||[]).map((s,i)=>({name:s.name||'Sheet'+(i+1),cells:{}}));
  (doc.sheets||[]).forEach((s,i)=>{(s.rows||[]).forEach((row,r)=>(row||[]).forEach((v,c)=>{if(v!=null&&v!=='')all[i].cells[ofcColName(c)+(r+1)]=String(v);}));all[i].all71=all;});
  return all;
}

/* PURE. Runs of text as Word wants them. */
function docx71Runs(b,links){
  const tx=t=>String(t==null?'':t).split(/(\n|\t)/).map(p=>p==='\n'?'<w:br/>':p==='\t'?'<w:tab/>':p?`<w:t xml:space="preserve">${X(p)}</w:t>`:'').join('');
  return (b.runs&&b.runs.length?b.runs:[{t:b.text}]).map(r=>{
    const p=(b.type==='code'?'<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/>':'')+(r.b?'<w:b/>':'')+(r.i?'<w:i/>':'')+(r.s?'<w:strike/>':'')+(r.c||r.href?`<w:color w:val="${r.c||'1155CC'}"/>`:'')+
      (r.sz?`<w:sz w:val="${r.sz}"/>`:b.type==='code'?'<w:sz w:val="18"/>':'')+(r.u||r.href?'<w:u w:val="single"/>':'')+(r.bg?`<w:shd w:val="clear" w:color="auto" w:fill="${r.bg}"/>`:'')+(r.va?`<w:vertAlign w:val="${r.va}"/>`:'');
    const run='<w:r>'+(p?'<w:rPr>'+p+'</w:rPr>':'')+tx(r.t)+'</w:r>';
    if(!r.href||!links)return run;
    let i=links.indexOf(r.href);if(i<0)i=links.push(r.href)-1;return `<w:hyperlink r:id="rIdL${i+1}">${run}</w:hyperlink>`;}).join('');
}
function docx71(doc){
  const O='http://schemas.openxmlformats.org/',W=O+'wordprocessingml/2006/main',ct='application/vnd.openxmlformats-officedocument.wordprocessingml.',links=[];let lists=0;
  const para=(b,style,extra)=>{const p=(style?`<w:pStyle w:val="${style}"/>`:'')+(extra||'')+(b.type==='code'?'<w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/>':'')+(b.align?`<w:jc w:val="${b.align}"/>`:'');
    return '<w:p>'+(p?'<w:pPr>'+p+'</w:pPr>':'')+docx71Runs(b,links)+'</w:p>';};
  const body=(doc.blocks||[]).map(b=>{
    if(b.type==='title')return para(b,'Title');
    if(b.type==='heading')return para(b,'Heading'+Math.min(3,Math.max(1,+b.level||1)));
    if(b.type==='bullet'||b.type==='number'){if(b.type==='number'&&b.list>lists)lists=b.list;return para(b,'ListParagraph',`<w:numPr><w:ilvl w:val="${Math.min(8,b.lvl||0)}"/><w:numId w:val="${b.type==='bullet'?1:1+(b.list||1)}"/></w:numPr>`);}
    if(b.type==='number'&&!lists)lists=1;
    if(b.type==='quote')return para(b,'Quote');
    if(b.type==='table'){const n=Math.max(1,...b.rows.map(r=>r.length)),w=Math.floor(9000/n);
      return `<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:w="5000" w:type="pct"/></w:tblPr><w:tblGrid>${`<w:gridCol w:w="${w}"/>`.repeat(n)}</w:tblGrid>`+
        b.rows.map(r=>'<w:tr>'+Array.from({length:n},(_,i)=>{const c=r[i]||{text:''};return `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${c.th?'<w:shd w:val="clear" w:color="auto" w:fill="EEF0F3"/>':''}</w:tcPr><w:p>${docx71Runs(c.th?Object.assign({},c,{runs:(c.runs&&c.runs.length?c.runs:[{t:c.text}]).map(x=>Object.assign({},x,{b:1}))}):c,links)}</w:p></w:tc>`;}).join('')+'</w:tr>').join('')+'</w:tbl><w:p/>';}
    return para(b);
  }).join('');
  if((doc.blocks||[]).some(b=>b.type==='number')&&!lists)lists=1;
  const page=doc.page||{w:11906,h:16838},lvl=(i,fmt,text)=>`<w:lvl w:ilvl="${i}"><w:start w:val="1"/><w:numFmt w:val="${fmt}"/><w:lvlText w:val="${text}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${720*(i+1)}" w:hanging="360"/></w:pPr></w:lvl>`;
  const nine=f=>Array.from({length:9},(_,i)=>f(i)).join(''),st=(id,name,ppr,rpr,more)=>`<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/>${more||''}<w:qFormat/><w:pPr>${ppr}</w:pPr><w:rPr>${rpr}</w:rPr></w:style>`;
  const R=O+'officeDocument/2006/relationships/';
  return{
    '[Content_Types].xml':XMLDECL+`<Types xmlns="${O}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>`+
      `<Override PartName="/word/document.xml" ContentType="${ct}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${ct}styles+xml"/><Override PartName="/word/numbering.xml" ContentType="${ct}numbering+xml"/></Types>`,
    '_rels/.rels':rels([{type:R+'officeDocument',target:'word/document.xml'}]),
    'word/_rels/document.xml.rels':XMLDECL+`<Relationships xmlns="${RELS_NS}"><Relationship Id="rId1" Type="${R}styles" Target="styles.xml"/><Relationship Id="rId2" Type="${R}numbering" Target="numbering.xml"/>`+
      links.map((l,i)=>`<Relationship Id="rIdL${i+1}" Type="${R}hyperlink" Target="${X(l)}" TargetMode="External"/>`).join('')+'</Relationships>',
    'word/styles.xml':XMLDECL+`<w:styles xmlns:w="${W}"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="22"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="140" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>`+
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>'+
      st('Title','Title','<w:spacing w:after="240"/>','<w:b/><w:sz w:val="48"/>')+
      [36,30,26].map((z,i)=>st('Heading'+(i+1),'heading '+(i+1),`<w:keepNext/><w:spacing w:before="${280-i*60}" w:after="100"/><w:outlineLvl w:val="${i}"/>`,`<w:b/><w:color w:val="1A2B45"/><w:sz w:val="${z}"/>`,'<w:next w:val="Normal"/>')).join('')+
      st('ListParagraph','List Paragraph','<w:spacing w:after="60"/><w:ind w:left="720"/>','')+st('Quote','Quote','<w:ind w:left="480" w:right="480"/>','<w:i/><w:color w:val="404040"/>')+
      '<w:style w:type="table" w:styleId="TableGrid"><w:name w:val="Table Grid"/><w:tblPr><w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(k=>`<w:${k} w:val="single" w:sz="4" w:space="0" w:color="9AA0A8"/>`).join('')+'</w:tblBorders><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>',
    'word/numbering.xml':XMLDECL+`<w:numbering xmlns:w="${W}"><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/>${nine(i=>lvl(i,'bullet',['•','◦','▪'][i%3]))}</w:abstractNum>`+
      `<w:abstractNum w:abstractNumId="1"><w:multiLevelType w:val="hybridMultilevel"/>${nine(i=>lvl(i,['decimal','lowerLetter','lowerRoman'][i%3],'%'+(i+1)+'.'))}</w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>`+
      Array.from({length:Math.max(1,lists)},(_,i)=>`<w:num w:numId="${i+2}"><w:abstractNumId w:val="1"/>${nine(l=>`<w:lvlOverride w:ilvl="${l}"><w:startOverride w:val="1"/></w:lvlOverride>`)}</w:num>`).join('')+'</w:numbering>',
    'word/document.xml':XMLDECL+`<w:document xmlns:w="${W}" xmlns:r="${O}officeDocument/2006/relationships"><w:body>${body}<w:sectPr><w:pgSz w:w="${page.w}" w:h="${page.h}"${page.w>page.h?' w:orient="landscape"':''}/>`+
      '<w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>',
  };
}
/* PURE. A generated document with its title on the page, as the preview shows it. */
function office71Doc(kind,doc,us){
  if(kind==='xlsx'){const all=office71Sheets(doc);return{head:true,sheets:(doc.sheets||[]).map((s,i)=>({name:s.name,rows:(s.rows||[]).map((row,r)=>(row||[]).map((v,c)=>{
    if(typeof v!=='string'||v[0]!=='='||!xl71Ok(v))return v;const x=ofcCellValue(all[i],c,r,new Set());return{f:v,v:x===OFC_ERR.NAME?null:x};}))}))};}
  if(kind!=='docx')return doc;
  const t=String(doc.title||'').trim(),f=(doc.blocks||[])[0],same=f&&fold71(f.text).trim()===fold71(t);
  return Object.assign({},doc,{page:us?{w:12240,h:15840}:undefined,blocks:(t&&!same?[{type:'title',text:t}]:[]).concat(doc.blocks||[])});
}

function pptx71(deck){
  const slides=(deck.slides&&deck.slides.length?deck.slides:[{title:deck.title||'',bullets:[]}]),O='http://schemas.openxmlformats.org/',R=O+'officeDocument/2006/relationships/',ct='application/vnd.openxmlformats-officedocument.presentationml.';
  const ns=`xmlns:a="${O}drawingml/2006/main" xmlns:r="${O}officeDocument/2006/relationships" xmlns:p="${O}presentationml/2006/main"`,tree='<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
  const box=(id,name,ph,pos,body)=>`<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph ${ph}/></p:nvPr></p:nvSpPr><p:spPr>${pos?`<a:xfrm><a:off x="${pos[0]}" y="${pos[1]}"/><a:ext cx="${pos[2]}" cy="${pos[3]}"/></a:xfrm>`:''}</p:spPr><p:txBody><a:bodyPr>${ph.includes('body')||ph.includes('idx')?'<a:normAutofit/>':''}</a:bodyPr><a:lstStyle/>${body}</p:txBody></p:sp>`;
  const ps=(l,rp)=>(l.length?l:['']).map(t=>'<a:p>'+String(t).split('\n').map(x=>x?`<a:r><a:rPr lang="en-US"${rp||''}/><a:t>${X(x)}</a:t></a:r>`:'').join('<a:br/>')+'</a:p>').join('');
  const wide=[838200,457200,10515600,1143000],main=[838200,1828800,10515600,4351338];
  const slide=(s,i)=>{const b=(s.bullets||[]).filter(x=>String(x).trim()),body=b.length?b:s.body?[s.body]:[],cover=i===0&&!body.length;
    return XMLDECL+`<p:sld ${ns}><p:cSld><p:spTree>${tree}`+box(2,'Title','type="title"',cover?[838200,2400000,10515600,1600000]:null,ps([s.title||''],cover?' sz="4800"':''))+(cover?'':box(3,'Content','idx="1"',null,ps(body)))+
      '</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>';};
  const lv=(n,sz)=>`<a:lvl${n}pPr marL="${228600+457200*(n-1)}" indent="-228600" algn="l"><a:lnSpc><a:spcPct val="100000"/></a:lnSpc><a:spcBef><a:spcPts val="900"/></a:spcBef><a:buFont typeface="Arial"/><a:buChar char="•"/><a:defRPr sz="${sz}"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/></a:defRPr></a:lvl${n}pPr>`;
  const clr=(k,v)=>`<a:${k}><a:srgbClr val="${v}"/></a:${k}>`,fill='<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>',ln=`<a:ln w="9525">${fill}<a:prstDash val="solid"/></a:ln>`,fx='<a:effectStyle><a:effectLst/></a:effectStyle>';
  const files={
    '[Content_Types].xml':XMLDECL+`<Types xmlns="${O}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>`+
      `<Override PartName="/ppt/presentation.xml" ContentType="${ct}presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="${ct}slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="${ct}slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>`+
      slides.map((s,i)=>`<Override PartName="/ppt/slides/slide${i+1}.xml" ContentType="${ct}slide+xml"/>`).join('')+'</Types>',
    '_rels/.rels':rels([{type:R+'officeDocument',target:'ppt/presentation.xml'}]),
    'ppt/presentation.xml':XMLDECL+`<p:presentation ${ns}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId${slides.length+1}"/></p:sldMasterIdLst><p:sldIdLst>${slides.map((s,i)=>`<p:sldId id="${256+i}" r:id="rId${i+1}"/>`).join('')}</p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`,
    'ppt/_rels/presentation.xml.rels':rels(slides.map((s,i)=>({type:R+'slide',target:`slides/slide${i+1}.xml`})).concat([{type:R+'slideMaster',target:'slideMasters/slideMaster1.xml'},{type:R+'theme',target:'theme/theme1.xml'}])),
    'ppt/slideMasters/slideMaster1.xml':XMLDECL+`<p:sldMaster ${ns}><p:cSld><p:bg><p:bgPr><a:solidFill><a:schemeClr val="bg1"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree>${tree}${box(2,'Title','type="title"',wide,ps(['']))}${box(3,'Content','type="body" idx="1"',main,ps(['']))}</p:spTree></p:cSld>`+
      '<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst>'+
      `<p:txStyles><p:titleStyle><a:lvl1pPr algn="l"><a:spcBef><a:spcPct val="0"/></a:spcBef><a:buNone/><a:defRPr sz="3200" b="1"><a:solidFill><a:schemeClr val="tx2"/></a:solidFill><a:latin typeface="+mj-lt"/></a:defRPr></a:lvl1pPr></p:titleStyle><p:bodyStyle>${lv(1,2000)}${lv(2,1800)}</p:bodyStyle><p:otherStyle><a:lvl1pPr><a:defRPr sz="1800"/></a:lvl1pPr></p:otherStyle></p:txStyles></p:sldMaster>`,
    'ppt/slideMasters/_rels/slideMaster1.xml.rels':rels([{type:R+'slideLayout',target:'../slideLayouts/slideLayout1.xml'},{type:R+'theme',target:'../theme/theme1.xml'}]),
    'ppt/slideLayouts/slideLayout1.xml':XMLDECL+`<p:sldLayout ${ns} type="obj" preserve="1"><p:cSld name="Title and Content"><p:spTree>${tree}${box(2,'Title','type="title"',null,ps(['']))}${box(3,'Content','idx="1"',null,ps(['']))}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`,
    'ppt/slideLayouts/_rels/slideLayout1.xml.rels':rels([{type:R+'slideMaster',target:'../slideMasters/slideMaster1.xml'}]),
    'ppt/theme/theme1.xml':XMLDECL+`<a:theme xmlns:a="${O}drawingml/2006/main" name="Plain"><a:themeElements><a:clrScheme name="Plain">${clr('dk1','14161A')}${clr('lt1','FFFFFF')}${clr('dk2','1A2B45')}${clr('lt2','EEF0F3')}${clr('accent1','2F5BD0')}${clr('accent2','C2571A')}${clr('accent3','2E7D4F')}${clr('accent4','8A5A00')}${clr('accent5','7A3E9D')}${clr('accent6','B3261E')}${clr('hlink','1155CC')}${clr('folHlink','6A3FA0')}</a:clrScheme>`+
      '<a:fontScheme name="Plain"><a:majorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme>'+
      `<a:fmtScheme name="Plain"><a:fillStyleLst>${fill.repeat(3)}</a:fillStyleLst><a:lnStyleLst>${ln.repeat(3)}</a:lnStyleLst><a:effectStyleLst>${fx.repeat(3)}</a:effectStyleLst><a:bgFillStyleLst>${fill.repeat(3)}</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`,
  };
  slides.forEach((s,i)=>{files[`ppt/slides/slide${i+1}.xml`]=slide(s,i);files[`ppt/slides/_rels/slide${i+1}.xml.rels`]=rels([{type:R+'slideLayout',target:'../slideLayouts/slideLayout1.xml'}]);});
  return files;
}

/* ═══ The Writer ═══ */
/* PURE. #1a2b3c from any colour the editor writes, without the #. Near black and white are the page's own. */
function hex71(c){
  const m=/^rgba?\((\d+)[, ]+(\d+)[, ]+(\d+)/.exec(String(c||'')),h=/^#([0-9a-f]{6})$/i.exec(String(c||'').trim());
  const x=h?h[1].toUpperCase():m?[1,2,3].map(i=>(+m[i]).toString(16).padStart(2,'0')).join('').toUpperCase():'';return x==='000000'||x==='14161A'?'':x;
}
/* The page as blocks, with bold, italics, colours, links, numbered lists, nested lists and tables kept. */
function blocks71(root){
  const out=[];let lists=0;if(!root)return out;
  const BLOCK=/^(p|div|h[1-6]|ul|ol|li|pre|blockquote|table|hr|section|article|header|footer|figure|figcaption|dl|dt|dd)$/;
  const fmt=(n,f)=>{const k=n.tagName.toLowerCase(),s=n.style||{},g=Object.assign({},f),deco=(s.textDecoration||'')+' '+(s.textDecorationLine||'');
    if(/^(b|strong)$/.test(k)||/^(bold|[6-9]00)$/.test(s.fontWeight))g.b=1;if(/^(normal|400)$/.test(s.fontWeight))delete g.b;
    if(/^(i|em)$/.test(k)||s.fontStyle==='italic')g.i=1;if(k==='u'||/underline/.test(deco))g.u=1;if(/^(s|strike|del)$/.test(k)||/line-through/.test(deco))g.s=1;
    if(k==='sup'||s.verticalAlign==='super')g.va='superscript';if(k==='sub'||s.verticalAlign==='sub')g.va='subscript';
    const c=hex71(s.color||(k==='font'?n.getAttribute('color'):''));if(c)g.c=c;const bg=hex71(s.backgroundColor);if(bg&&bg!=='FFFFFF')g.bg=bg;
    const px=/^([\d.]+)px$/.exec(s.fontSize||'');if(px)g.sz=Math.round(+px[1]*1.5);
    const h=k==='a'?n.getAttribute('href')||'':'';if(/^(https?:|mailto:)/i.test(h))g.href=h;return g;};
  const inline=(n,f,acc)=>{
    if(n.nodeType===3){const t=f.pre?n.nodeValue:n.nodeValue.replace(/[ \t\r\n]+/g,' ');if(t)acc.push(Object.assign({t},f));return;}
    if(n.nodeType!==1)return;const k=n.tagName.toLowerCase();
    if(k==='br'){acc.push({t:'\n'});return;}if(k==='img'){out.pics=(out.pics||0)+1;return;}
    const g=fmt(n,f);n.childNodes.forEach(x=>inline(x,g,acc));};
  const tidy=(acc,pre)=>{const r=[];acc.forEach(x=>{const l=r[r.length-1];const same=l&&JSON.stringify(Object.assign({},l,{t:''}))===JSON.stringify(Object.assign({},x,{t:''}));if(same)l.t+=x.t;else r.push(Object.assign({},x));});
    r.forEach(x=>{delete x.pre;x.t=x.t.replace(/\u200b/g,'').replace(/\u00a0/g,' ');});
    if(r.length){r[0].t=pre?r[0].t:r[0].t.replace(/^\s+/,'');const l=r[r.length-1];l.t=l.t.replace(/\s+$/,'');}return r.filter(x=>x.t!=='');};
  const push=(type,acc,more)=>{const runs=tidy(acc,type==='code'),text=runs.map(r=>r.t).join('');if(text.trim())out.push(Object.assign({type,text,runs},more));};
  const walk=(el,f,ctx)=>{let acc=[];const flush=()=>{if(acc.length)push(ctx.type||'para',acc,ctx.more);acc=[];if(ctx.li)ctx={type:'para',depth:ctx.depth,more:ctx.more&&ctx.more.align?{align:ctx.more.align}:undefined};};
    el.childNodes.forEach(n=>{
      const k=n.nodeType===1?n.tagName.toLowerCase():'';
      if(!BLOCK.test(k)){if(n.nodeType===1&&n.querySelector&&n.querySelector('p,div,ul,ol,table,h1,h2,h3')){flush();walk(n,fmt(n,f),ctx);}else inline(n,f,acc);return;}
      flush();const g=fmt(n,f),al={center:'center',right:'right',justify:'both'}[(n.style||{}).textAlign||n.getAttribute('align')],more=al?{align:al}:undefined;
      if(/^h[1-6]$/.test(k)){const a=[];n.childNodes.forEach(x=>inline(x,g,a));push('heading',a,Object.assign({level:Math.min(3,+k[1])},more));}
      else if(k==='ul'||k==='ol'){const lvl=(ctx.depth==null?-1:ctx.depth)+1,list=k==='ol'?++lists:0;
        [...n.children].forEach(li=>{if(/^(ul|ol)$/i.test(li.tagName)){const w=document.createElement('div');w.appendChild(li.cloneNode(true));walk(w,g,{depth:lvl});}
          else walk(li,fmt(li,g),{li:1,type:k==='ol'?'number':'bullet',more:k==='ol'?{lvl,list}:{lvl},depth:lvl});});}
      else if(k==='pre'){const a=[];n.childNodes.forEach(x=>inline(x,Object.assign({},g,{pre:1}),a));push('code',a);}
      else if(k==='table'){const rows=[...n.querySelectorAll('tr')].map(tr=>[...tr.children].map(c=>{const a=[];c.childNodes.forEach(x=>inline(x,fmt(c,g),a));const runs=tidy(a);return{runs,text:runs.map(r=>r.t).join(''),th:c.tagName==='TH'};}));if(rows.length)out.push({type:'table',rows,text:rows.map(r=>r.map(c=>c.text).join(' | ')).join('\n')});}
      else if(k==='hr')out.push({type:'para',text:'———',runs:[{t:'———'}]});
      else if(k==='blockquote')walk(n,g,{type:'quote',more,depth:ctx.depth});
      else walk(n,g,{type:ctx.type==='quote'?'quote':'para',more,depth:ctx.depth});
    });flush();};
  walk(root,{},{type:'para'});return out;
}
/* PURE. The same blocks as Markdown. */
function md71Out(blocks){
  const run=b=>(b.runs&&b.runs.length?b.runs:[{t:b.text||''}]).map(r=>{const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(r.t);let t=m[2];if(!t)return r.t;if(r.b)t='**'+t+'**';if(r.i)t='*'+t+'*';if(r.s)t='~~'+t+'~~';if(r.href)t='['+t+']('+r.href+')';return m[1]+t+m[3];}).join('');
  const out=[];const n={};
  (blocks||[]).forEach((b,i)=>{const prev=blocks[i-1],item=b.type==='bullet'||b.type==='number';
    if(i&&!(item&&prev&&(prev.type===b.type?!(b.type==='number'&&!b.lvl&&!prev.lvl&&prev.list!==b.list):(prev.type==='bullet'||prev.type==='number')&&(b.lvl||prev.lvl))))out.push('');
    if(b.type==='heading')out.push('#'.repeat(b.level||1)+' '+b.text.replace(/\n/g,' '));
    else if(item){const k=b.list||0;if(b.type==='number')n[k]=(n[k]||0)+1;out.push('   '.repeat(b.lvl||0)+(b.type==='number'?n[k]+'. ':'- ')+run(b).replace(/\n/g,'  \n'));}
    else if(b.type==='code')out.push('```',b.text,'```');
    else if(b.type==='quote')out.push(run(b).split('\n').map(l=>'> '+l).join('\n'));
    else if(b.type==='table'){const w=Math.max(...b.rows.map(r=>r.length)),line=r=>'| '+Array.from({length:w},(_,c)=>r[c]?run(r[c]).replace(/\|/g,'\\|').replace(/\n/g,' '):'').join(' | ')+' |';
      out.push(line(b.rows[0]),'|'+' --- |'.repeat(w),...b.rows.slice(1).map(line));}
    else out.push(b.text==='———'?'---':run(b).replace(/\n/g,'  \n'));});
  return out.join('\n').trim()+'\n';
}
/* Model text goes into this page, so only plain document tags get in: no scripts, no handlers, no frames, no forms. */
function clean71(html){
  const t=document.createElement('template');t.innerHTML=String(html||'');
  const ok=/^(H[1-6]|P|DIV|SPAN|UL|OL|LI|B|STRONG|I|EM|U|S|SUB|SUP|BLOCKQUOTE|PRE|CODE|TABLE|THEAD|TBODY|TFOOT|TR|TH|TD|HR|BR|A)$/,drop=/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE|NOSCRIPT|SVG|MATH|TITLE|HEAD|LINK|META|BASE|FORM|INPUT|BUTTON|TEXTAREA|SELECT|VIDEO|AUDIO|IMG)$/;
  [...t.content.querySelectorAll('*')].forEach(el=>{
    const k=el.tagName.toUpperCase();if(!t.content.contains(el))return;
    if(drop.test(k)){el.remove();return;}
    if(!ok.test(k)){el.replaceWith(...el.childNodes);return;}
    [...el.attributes].forEach(a=>{const keep=(k==='A'&&a.name==='href'&&/^(https?:|mailto:|#)/i.test(a.value.trim()))||(/^(colspan|rowspan)$/.test(a.name)&&/^\d{1,2}$/.test(a.value));if(!keep)el.removeAttribute(a.name);});
  });
  const w=document.createElement('div');w.appendChild(t.content);return w.innerHTML;
}
/* The page without the yellow find marks, which used to be saved and exported with it. */
function ofw71Html(el){
  if(!el.querySelector('mark.ofw-hit'))return el.innerHTML;
  const c=el.cloneNode(true);c.querySelectorAll('mark.ofw-hit').forEach(m=>m.replaceWith(document.createTextNode(m.textContent)));return c.innerHTML;
}
const OFW71_KEY='writer-versions71';let OFW71_Q=Promise.resolve();
async function ofw71List(){try{return await IDB.getStrict(OFW71_KEY)||[];}catch(_){return null;}}
/* Keeps the page as it is now, before something replaces it. */
function ofw71Keep(why,doc){
  const el=ofwEl(),d=doc||ofwDoc();if(!d)return Promise.resolve(null);
  const v={id:uid(),doc:d.id,name:d.name,html:!doc&&el?ofw71Html(el):d.html||'',why,ts:nowISO()};
  const run=OFW71_Q.then(async()=>{const l=await ofw71List();if(l===null)return null;if(l[0]&&l[0].doc===v.doc&&l[0].html===v.html&&!doc)return l[0];
    let used=0;const keep=[v].concat(l).filter((x,i)=>{used+=x.html.length;return i<60&&(i===0||used<2e7);});return await IDB.set(OFW71_KEY,keep)===false?null:v;});
  OFW71_Q=run.catch(()=>{});return run;
}
function ofw71Back(v){
  let d=(OFW.docs||[]).find(x=>x.id===v.doc);
  if(!d){d={id:v.doc,name:v.name,html:v.html,ts:nowISO()};OFW.docs=(OFW.docs||[]).concat([d]);}
  ofwSaveDoc();OFW.active=d.id;d.html=v.html;ofwSaveState();
  const el=ofwEl();if(el)el.innerHTML=v.html;ofwRenderDocList();ofwStats();toast('Back to that version',1800);
}
async function ofw71Show(){
  ofwSaveDoc();const l=await ofw71List(),cur=OFW.active,here=new Set((OFW.docs||[]).map(d=>d.id)),list=(l||[]).filter(v=>v.doc===cur||!here.has(v.doc));
  openModal(`<h3 style="margin-top:0">Earlier versions</h3><p class="help">A version is kept before AI changes the page, before Replace all and when you delete a document.</p>`+
    (l===null?'<p class="help">The list could not be read just now.</p>':list.length?list.map((v,i)=>`<div class="nr71"><div class="nr71-t"><b>${esc(v.doc===cur?v.why:v.name+' (deleted)')}</b><small>${esc(ago40(v.ts)||'just now')} · ${esc(cut71(String(v.html).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim(),80)||'empty page')}</small></div><button class="btn small" data-ofw71="${i}">Go back</button></div>`).join(''):'<p class="help">None yet.</p>'));
  document.querySelectorAll('[data-ofw71]').forEach(b=>b.onclick=async()=>{const v=list[+b.dataset.ofw71];closeModal();if(here.has(v.doc))await ofw71Keep('Before going back');ofw71Back(v);});
}
/* A photo from a phone is several megabytes, more than browser storage holds for the whole document. It goes in at page width. */
function pic71(file){
  return new Promise((res,rej)=>{const r=new FileReader();r.onerror=()=>rej(new Error('The picture could not be read'));
    r.onload=()=>{const url=String(r.result);if(url.length<250000||/^data:image\/(svg|gif)/.test(url))return res(url);
      const im=new Image();im.onerror=()=>rej(new Error('This browser cannot open that kind of picture'));
      im.onload=()=>{const k=Math.min(1,1400/Math.max(im.naturalWidth,im.naturalHeight,1)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
        const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);const out=c.toDataURL('image/jpeg',0.84);res(out.length<url.length?out:url);};
      im.src=url;};
    r.readAsDataURL(file);});
}
/* The page printed on its own. The print rules hide everything at the top of the page, and the Writer was inside that, so paper came out blank. */
function print71(){
  const el=ofwEl();if(!el)return;const old=$('#print71');if(old)old.remove();
  const p=document.createElement('div');p.id='print71';p.className='ofw-page';p.dataset.theme='white';p.innerHTML=ofw71Html(el);
  p.style.setProperty('--pg-font',OFW.font);p.style.setProperty('--pg-size',OFW.size+'px');p.style.setProperty('--pg-lh',OFW.lh);
  document.body.appendChild(p);addEventListener('afterprint',()=>setTimeout(()=>p.remove(),matchMedia('(pointer:coarse)').matches?60000:0),{once:true});   /* a phone says it has printed while it still draws the preview */setTimeout(()=>window.print(),60);
}

/* ═══ Office Studio drafts ═══ */
const OFFICE71={by:{},sig:{},ready:false,t:0};
const office71Pack=()=>({doc:OFFICE.doc,revs:OFFICE.revs,rev:OFFICE.rev,cost:OFFICE.cost});
function office71Save(){
  if(!OFFICE71.ready)return;if(OFFICE.doc)OFFICE71.by[OFFICE.kind]=office71Pack();
  clearTimeout(OFFICE71.t);OFFICE71.t=setTimeout(async()=>{
    /* only what changed here is written: another window may hold a newer draft of the other kinds */
    let v=null;try{v=await IDB.getStrict('office-drafts71');}catch(_){}
    const sig={},by=Object.assign({},OFFICE71.by,v&&v.by);Object.keys(OFFICE71.by).forEach(k=>{sig[k]=JSON.stringify(OFFICE71.by[k]);if(sig[k]!==OFFICE71.sig[k])by[k]=OFFICE71.by[k];});
    const ok=await IDB.set('office-drafts71',{kind:OFFICE.kind,by});if(ok!==false)Object.assign(OFFICE71.sig,sig);const s=$('#of-cost');if(ok===false&&s)s.textContent='This draft is not stored: browser storage is full. Download it before you close the page.';},500);
}
/* Each kind keeps its own draft, so changing from slides to a document and back loses nothing. */
function office71Kind(kind){
  if(OFFICE.doc)OFFICE71.by[OFFICE.kind]=office71Pack();
  const d=OFFICE71.by[kind]||{};OFFICE.kind=kind;OFFICE.doc=d.doc||null;OFFICE.revs=d.revs||[];OFFICE.rev=d.rev==null?-1:d.rev;OFFICE.cost=d.cost||0;OFFICE.name=officeName(OFFICE.doc);
  const s=$('#of-kind');if(s&&s.value!==kind)s.value=kind;officeRender();
}
async function office71Boot(){
  let v=null;try{v=await IDB.getStrict('office-drafts71');}catch(_){return;}
  const mine=OFFICE.doc;Object.keys(v&&v.by||{}).forEach(k=>{OFFICE71.sig[k]=JSON.stringify(v.by[k]);});OFFICE71.by=Object.assign({},v&&v.by,OFFICE71.by);OFFICE71.ready=true;
  if(!mine&&v&&v.by&&v.by[v.kind]&&OFFICE_KINDS[v.kind]){office71Kind(v.kind);const s=$('#of-status');if(s&&OFFICE.doc)s.insertAdjacentHTML('beforeend',' · your last draft');}
}
/* Editing by hand is a step of its own, so Undo gives back what the model wrote. False when nothing changed. */
function office71Edit(path,value){
  const d=OFFICE.doc,r=OFFICE.revs[OFFICE.rev];if(!d)return false;
  const m=/^(s|b|sh)(\d+)(?:\.r(\d+)\.c(\d+)|\.(title|text)|\.b(\d+))?$/.exec(path);
  const was=path==='title'?d.title:!m?undefined:m[1]==='sh'?(((d.sheets||[])[+m[2]]||{}).rows||[])[+m[3]]&&d.sheets[+m[2]].rows[+m[3]][+m[4]]:m[1]==='b'?((d.blocks||[])[+m[2]]||{}).text:m[6]!=null?(((d.slides||[])[+m[2]]||{}).bullets||[])[+m[6]]:((d.slides||[])[+m[2]]||{}).title;
  if(String(was==null?'':was)===String(value))return false;
  if(r&&r.note!=='Edited by hand'){officePush(JSON.parse(JSON.stringify(d)),'Edited by hand');const u=$('#of-undo');if(u)u.disabled=false;}
  return true;
}
function office71Show(all,si,ri,ci,v){
  if(typeof v!=='string'||v[0]!=='='||v.length<2||($('#of-edit')&&$('#of-edit').checked))return v;
  return ofcDisplay(all[si],ci,ri);
}
