(function(){
  const cache=new Map();
  function parse(s){if(!s||s==='transparent')return[0,0,0,0];let m;
    if((m=s.match(/^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+%?))?/)))return[+m[1],+m[2],+m[3],m[4]==null?1:/%/.test(m[4])?parseFloat(m[4])/100:+m[4]];
    if((m=s.match(/^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)(?:\s*\/\s*([\d.e-]+))?/)))return[m[1]*255,m[2]*255,m[3]*255,m[4]==null?1:+m[4]];
    return null;}
  const rgba=s=>{if(!cache.has(s))cache.set(s,parse(s));return cache.get(s);};
  const over=(t,u)=>{const a=t[3];return[0,1,2].map(i=>t[i]*a+u[i]*(1-a)).concat(1);};
  const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2]);};
  const ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
  const sig=el=>{const p=[];for(let n=el,i=0;n&&n.nodeType===1&&i<3;n=n.parentElement,i++)p.unshift(n.tagName.toLowerCase()+(n.classList&&n.classList.length?'.'+[...n.classList].slice(0,3).join('.'):''));return p.join('>');};
  const own0=el=>/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)||[...el.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim())||!!el.querySelector(':scope>svg');
  const sig2=el=>{let p='';for(let n=el;n&&n.id!=='wos-root';n=n.parentElement)p+='<'+n.tagName+'.'+n.className+(/color|background|opacity/.test(n.getAttribute('style')||'')?n.getAttribute('style'):'')+(n.disabled?'!':'');return p;};
  // list of layers, each a list of alternative colours
  function layers(cs){const out=[];const img=cs.backgroundImage;
    if(img&&img!=='none'){if(/url\(/.test(img))return null;
      const parts=img.split(/,\s*(?=(?:repeating-)?(?:linear|radial|conic)-gradient)/);
      const alts=[];let first=true;for(const p of parts){const g=(p.match(/(rgba?\([^)]*\)|color\([^)]*\))/gi)||[]).map(rgba).filter(Boolean);if(g.length)out.push(g);}}
    const c=rgba(cs.backgroundColor);if(c&&c[3]>0)out.push([c]);return out;}
  const uniq=a=>{const s=new Map();a.forEach(c=>s.set(c.slice(0,3).map(v=>Math.round(v/6)).join(),c));return[...s.values()].slice(0,40);};
  window.__wosAud=function(min){
    const root=document.querySelector('#wos-root'),memo=new Map(),res=[];
    const rcs=getComputedStyle(root);const white=[255,255,255,1];
    const apply=(bgs,l)=>{for(let i=l.length-1;i>=0;i--){const n=[];for(const u of bgs)for(const t of l[i])n.push(over(t,u));bgs=uniq(n);}return bgs;};
    let base=apply([white],layers(rcs)||[]);
    const blobs=getComputedStyle(root.querySelector('.wos-blobs'));
    if(blobs.display!=='none'){const add=[];[...root.querySelectorAll('.wos-blobs i')].forEach(i=>{const c=(getComputedStyle(i).backgroundImage.match(/rgba?\([^)]*\)/)||[])[0];if(c){const k=rgba(c).slice(0,3);base.forEach(b=>{add.push(over([...k,.95],b));add.push(over([...k,.5],b));});}});base=uniq(base.concat(add));}
    const info=el=>{if(el===root)return{bgs:base,op:1,cs:rcs};if(memo.has(el))return memo.get(el);
      const up=info(el.parentElement),cs=getComputedStyle(el),l=layers(cs);
      const r={cs,op:up.op*(cs.opacity===''?1:+cs.opacity),unk:up.unk||(l===null),hid:up.hid||cs.display==='none'&&!el.hidden};
      r.bgs=l&&l.length?apply(up.bgs,l):up.bgs;if(l&&l.length&&l.some(a=>a.every(c=>c[3]>=.99)))r.unk=false;
      memo.set(el,r);return r;};
    const seen=new Map();
    for(const el of root.querySelectorAll('*')){
      if(el.closest('iframe,script,style,option,canvas'))continue;
      if(!own0(el))continue;
      const sk=sig2(el);const c0=seen.get(sk)||0;if(c0>=1)continue;seen.set(sk,c0+1);
      const insvg=el.closest('svg');if(insvg)continue;
      let own='';for(const n of el.childNodes)if(n.nodeType===3&&n.nodeValue.trim())own+=n.nodeValue.trim()+' ';
      const field=/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)&&!/^(checkbox|radio|range|color|file|hidden)$/.test(el.type||'');
      const icon=!own&&el.querySelector(':scope>svg');
      if(!own&&!field&&!icon)continue;
      if(own&&/^[\s\p{Extended_Pictographic}\u200d\ufe0f]+$/u.test(own)&&!/[\u2605\u2606\u2197\u25a0-\u25ff]/.test(own))continue;
      const x=info(el);if(x.unk||x.hid)continue;const fg=rgba(x.cs.color);if(!fg||fg[3]===0||x.op<.05)continue;
      const fs=parseFloat(x.cs.fontSize)||14,bold=+x.cs.fontWeight>=700||x.cs.fontWeight==='bold';
      const need=icon||fs>=24||(bold&&fs>=18.6)?3:4.5;
      const dis=el.closest(':disabled');if(dis)continue;
      let w=99,wb;for(const b of x.bgs){const c=over([fg[0],fg[1],fg[2],fg[3]*x.op],b),r=ratio(c,b);if(r<w){w=r;wb=b;}}
      if(w<need)res.push({sig:sig(el),text:(own||(field?'(field)':'(icon)')).trim().slice(0,30),r:+w.toFixed(2),need,fg:x.cs.color,op:+x.op.toFixed(2),bg:wb.slice(0,3).map(Math.round).join(),sh:x.cs.textShadow&&x.cs.textShadow!=='none'?1:0,fs});
      if(field&&el.placeholder){/* placeholder colour judged by rule in css */}
    }
    return res;};
})();
