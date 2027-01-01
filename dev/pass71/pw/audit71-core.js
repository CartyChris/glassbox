/* Pass 71: the readability audit, as a function that runs inside a page (a real browser through audit71.html, or jsdom
   through audit71.cjs). It differs from contrast60 in what it looks at, because contrast60 said "0 unreadable" while
   text was invisible on a real phone:
     1. EVERY element with its own text is judged, shown or not. contrast60 judged only what was on screen after go(tab),
        so a sub-tab, a menu, a sheet or a dialog that was not open was never looked at.
     2. States are forced. Every selected / pressed class the stylesheet knows (.on, .active, .sel, …) is put on the
        elements that can carry it, and :hover / :active / :focus rules are applied too.
     3. The skins (Editorial, Brutalist…) and switching light/dark while a theme is on are part of the matrix.
   Returns [{sig,text,ratio,fg,bg,state}]. */
(function(){
  const cache=new Map();
  const cv=document.createElement('canvas');let cx=null;try{cx=cv.getContext&&cv.getContext('2d',{willReadFrequently:true});}catch(_){}
  function parse(s){
    if(!s||s==='transparent')return[0,0,0,0];
    let m;
    if((m=s.match(/^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+%?))?/)))return[+m[1],+m[2],+m[3],m[4]==null?1:/%/.test(m[4])?parseFloat(m[4])/100:+m[4]];
    if((m=s.match(/^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)(?:\s*\/\s*([\d.e-]+))?/)))return[m[1]*255,m[2]*255,m[3]*255,m[4]==null?1:+m[4]];
    if(cx){cv.width=cv.height=1;cx.clearRect(0,0,1,1);cx.fillStyle='#000';cx.fillStyle=s;cx.fillRect(0,0,1,1);const d=cx.getImageData(0,0,1,1).data;return[d[0],d[1],d[2],d[3]/255];}
    return null;
  }
  const rgba=s=>{if(!cache.has(s))cache.set(s,parse(s));return cache.get(s);};
  const over=(t,u)=>{const a=t[3]+u[3]*(1-t[3]);return a?[0,1,2].map(i=>(t[i]*t[3]+u[i]*u[3]*(1-t[3]))/a).concat(a):[0,0,0,0];};
  const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2]);};
  const ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
  const sig=el=>{const p=[];for(let n=el,i=0;n&&n.nodeType===1&&i<4;n=n.parentElement,i++){
    p.unshift(n.tagName.toLowerCase()+(n.id?'#'+n.id:'')+(n.classList&&n.classList.length?'.'+[...n.classList].filter(c=>!/^f71/.test(c)).slice(0,3).join('.'):''));if(n.id)break;}return p.join('>');};
  const SKIP='iframe,svg,canvas,script,style,template,option,.wos,.doc-page,.ds-aprev,[data-contrast-sample],#gb-skinbar,noscript,title,head';
  /* one background layer per element: [rgba,opaque] ; gradients average their stops */
  function layerOf(cs){
    /* pass 72: a picture a few pixels across (the arrow of a drop-down) is a decoration, not what the words sit on */
    const out=[],small=/^(\d+(\.\d+)?)px/.exec(cs.backgroundSize||''),img=small&&+small[1]<=24?'none':cs.backgroundImage;
    if(img&&img!=='none'){
      if(/url\(/.test(img))return'unknown';
      const g=(img.match(/(rgba?\([^)]*\)|color\([^)]*\)|#[0-9a-f]{3,8}\b)/gi)||[]).map(rgba).filter(c=>c&&c[3]>.5);
      if(g.length)out.push([0,1,2,3].map(i=>g.reduce((s,c)=>s+c[i],0)/g.length));}
    const c=rgba(cs.backgroundColor);if(c&&c[3]>0)out.push(c);
    return out;
  }
  window.__audit71=function(opts){
    const o=Object.assign({min:3,roots:null,onlyVisible:false},opts||{});
    const memo=new Map();   // element -> {bg, op} : what is behind its content, composited
    const base=(()=>{const h=rgba(getComputedStyle(document.documentElement).backgroundColor),b=rgba(getComputedStyle(document.body).backgroundColor);
      let a=[255,255,255,1];if(h&&h[3])a=over(h,a);if(b&&b[3])a=over(b,a);return a;})();
    const info=el=>{
      if(!el||el===document.body||el===document.documentElement)return{bg:base,op:1,unk:false};
      if(memo.has(el))return memo.get(el);
      const up=info(el.parentElement),cs=getComputedStyle(el),l=layerOf(cs);let bg=up.bg,unk=up.unk;
      if(l==='unknown')unk=true;else for(let i=l.length-1;i>=0;i--){bg=over(l[i],bg);if(l[i][3]>=.99)unk=false;}
      const r={bg,op:up.op*(cs.opacity===''?1:+cs.opacity),unk,cs};memo.set(el,r);return r;};
    const out=[];const roots=o.roots||[document.body];
    for(const root of roots){
      const els=[root,...root.querySelectorAll('*')];
      for(const el of els){
        if(el.closest(SKIP))continue;
        let own='';for(const n of el.childNodes)if(n.nodeType===3&&n.nodeValue.trim())own+=n.nodeValue.trim()+' ';
        const field=/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)&&!/^(checkbox|radio|range|color|file|hidden)$/.test(el.type||'');
        const pane=!own&&(el.tagName==='PRE'||el.tagName==='CODE'||(el.id&&!el.children.length&&/^(DIV|SPAN|P)$/.test(el.tagName)));
        if(pane&&/\bdot\b|-dot\b|-bar$/.test(el.className+' '+el.id))continue;   // status dots and progress bars never hold words
        const icon=!own&&el.tagName==='BUTTON'&&el.querySelector('svg');
        if(!own&&!field&&!pane&&!icon)continue;
        if(own&&/^[\s\p{Extended_Pictographic}\u200d\ufe0f]+$/u.test(own)&&!/[\u2605\u2606]/.test(own))continue;
        if(o.onlyVisible){const r=el.getBoundingClientRect();if(r.width<2||r.height<2)continue;}
        const x=info(el);if(x.unk||!x.cs)continue;
        const cs=x.cs;if(cs.webkitTextFillColor&&rgba(cs.webkitTextFillColor)&&rgba(cs.webkitTextFillColor)[3]===0)continue;
        let fg=rgba(cs.color);if(!fg)continue;
        if(fg[3]===0||x.op<.05)continue;
        const dis=el.closest('button:disabled,[disabled],[aria-disabled="true"]');
        const c=over([fg[0],fg[1],fg[2],fg[3]*x.op],x.bg),r=ratio(c,x.bg),need=dis?Math.min(1.9,o.min):icon?Math.min(3,o.min):o.min;
        if(r<need)out.push({sig:sig(el),text:(own||(field?'(field)':icon?'(icon)':'(pane)')).trim().slice(0,36),ratio:+r.toFixed(2),fg:cs.color,bg:'rgb('+x.bg.slice(0,3).map(Math.round)+')',op:+x.op.toFixed(2),dis:!!dis,state:o.state||''});
      }
    }
    return out;
  };
  /* Rewrites :hover/:active/:focus rules so a class can turn them on, and lists the state classes the CSS knows. */
  window.__states71=function(){
    if(document.getElementById('f71css'))return window.__stateCls71;
    let css='';const cls=new Map();   // base selector -> Set(state class)
    const ST=['on','active','sel','selected','cur','current','open','done','busy','warn','bad','good','hot','over'];
    const walk=(rules,wrap)=>{for(const r of rules){
      if(r.selectorText){
        const s=r.selectorText;
        if(/:(hover|active|focus|focus-visible)\b/.test(s))css+=wrap[0]+s.replace(/:(hover|focus-visible|focus|active)\b/g,'.f71h')+'{'+r.style.cssText+'}'+wrap[1]+'\n';
        for(const p of s.split(',')){const m=p.trim().match(/^(.*?[\w\])])\.(on|active|sel|selected|cur|current)(?![\w-])([^\s]*)$/);
          if(m&&!/:root|html|body/.test(m[1])&&!/:hover|:active|::/.test(p)){if(!cls.has(m[1]))cls.set(m[1],new Set());cls.get(m[1]).add(m[2]);}
          else if(m){const b=m[1].replace(/^:root\S*\s+/,'');if(b&&!/:root|:hover|::/.test(b)){if(!cls.has(b))cls.set(b,new Set());cls.get(b).add(m[2]);}}}
      }else if(r.cssRules){const c=r.conditionText||(r.media&&r.media.mediaText);if(r.media&&c&&typeof matchMedia==='function'&&!matchMedia(c).matches)continue;if(r.cssRules)walk(r.cssRules,wrap);}
    }};
    for(const sh of document.styleSheets){try{walk(sh.cssRules,['',''])}catch(e){}}
    const st=document.createElement('style');st.id='f71css';st.textContent=css;document.head.appendChild(st);
    return window.__stateCls71=[...cls].map(([b,s])=>[b,[...s]]);
  };
  /* Judge every element that can be selected, in its selected state (and the hover state), without firing handlers. */
  window.__auditStates71=function(opts){
    opts=Object.assign({},opts,{min:Math.min(4,(opts&&opts.min)||3)});   // a passing state: 4:1
    const list=window.__states71();const out=[];
    const hits=[];for(const [b,ss] of list){let els=[];try{els=[...document.querySelectorAll(b)].filter(e=>e.matches&&!e.closest(SKIP));}catch(e){continue;}
      const seen=new Set();for(const e of els){const k=sig(e).replace(/\.(on|active|sel)\b/g,'')+(e.parentElement?e.parentElement.className:'');if(seen.has(k))continue;seen.add(k);for(const s of ss)hits.push([e,s]);}}
    const add=[];for(const [e,s] of hits)if(!e.classList.contains(s)){e.classList.add(s);add.push([e,s]);}
    out.push(...window.__audit71(Object.assign({},opts,{state:'selected',roots:[...new Set(hits.map(h=>h[0]))]})));
    for(const [e,s] of add)e.classList.remove(s);
    const btns=[];{const seen=new Set();for(const e of document.querySelectorAll('button,a,.chip,.tab,.subtab,[role=button],.palrow,.ed3-row')){if(e.closest(SKIP))continue;const k=sig(e);if(seen.has(k))continue;seen.add(k);btns.push(e);}}
    btns.forEach(e=>e.classList.add('f71h'));
    out.push(...window.__audit71(Object.assign({},opts,{state:'hover',roots:btns})));
    btns.forEach(e=>e.classList.remove('f71h'));
    return out;
  };
})();
