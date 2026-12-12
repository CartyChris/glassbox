/* ═══════════════════ PASS 60 — TEXT STAYS READABLE IN EVERY THEME ═══════════════════
   A contrast sweep over 48 theme × background combinations and every tab found 15,800 runs of text below 3:1. Nearly
   all of them came from ONE token: the generated light themes (Paper, Sepia, Snow…) set the quiet "--ink3" grey at 52%
   lightness, which is 2.9:1 on their own paper. Fixing call sites would never end, because every new panel would use
   the token again. So this runs at the one place colours are applied (applyUI): after the theme is set, each text
   token is measured against the theme's own surfaces and, only when it falls short, moved in lightness just far enough
   to read — hue and saturation are kept, so the theme still looks like itself. A custom theme gets the same guard. */
const CT60_TEXT={'--ink':7,'--ink2':4.5,'--ink3':4.5,'--acc':4.5,'--acc2':3,'--good':3,'--warn':3,'--bad':3,'--raw':3,'--sum':3,'--enc':3};
const CT60_BG=['--bg','--bg2','--panel','--panel2'];
/* PURE. [r,g,b] from #rgb, #rrggbb, rgb() or hsl(); null for anything else (a colour-mix is left to the browser). */
function ct60Rgb(s){
  s=String(s||'').trim();let m;
  if((m=s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i))){const h=m[1].length===3?m[1].replace(/./g,c=>c+c):m[1];return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));}
  if((m=s.match(/^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/i)))return[+m[1],+m[2],+m[3]];
  if((m=s.match(/^hsla?\(\s*([\d.]+)(?:deg)?[ ,]+([\d.]+)%[ ,]+([\d.]+)%/i)))return ct60FromHsl(+m[1],+m[2],+m[3]);
  return null;
}
function ct60FromHsl(h,s,l){s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));return[f(0),f(8),f(4)].map(v=>Math.round(v*255));}
function ct60Hsl([r,g,b]){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;
  if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;}return[h,s*100,l*100];}
const ct60Lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2]);};
function ct60Ratio(a,b){const x=ct60Lum(a),y=ct60Lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
/* PURE. The colour, moved in lightness (away from the surfaces) until it reaches `target` against every one of them.
   Returns null when it already does — the common case, and the guarantee that a readable theme is never touched. */
function ct60Fit(fg,bgs,target){
  if(!fg||!bgs.length)return null;
  const worst=c=>Math.min(...bgs.map(b=>ct60Ratio(c,b)));
  if(worst(fg)>=target)return null;
  const light=bgs.reduce((n,b)=>n+ct60Lum(b),0)/bgs.length>.18;      // dark text on light surfaces, or the reverse
  const [h,s,l0]=ct60Hsl(fg);
  for(let l=l0;light?l>=0:l<=100;l+=light?-1:1){const c=ct60FromHsl(h,s,l);if(worst(c)>=target)return c;}
  return light?[0,0,0]:[255,255,255];
}
const CT60={set:new Set(),last:'',fixed:{}};
/* Runs at the end of applyUI. Reads the colours the stylesheet and the theme actually produced (a token the theme does
   not set still has the stylesheet's value), so the default Daylight theme is checked exactly like a generated one. */
function ct60Apply(){
  const de=document.documentElement;
  /* applyUI runs on every tab switch; the colours only change with the theme, its tokens or the background effect */
  const key=[UI.readable===false?0:1,de.getAttribute('data-theme'),de.getAttribute('data-fx'),UI.themeName||'',JSON.stringify(UI.tokens||{})].join('|');
  if(key===CT60.last){CT60.set.forEach(k=>{if(de.style.getPropertyValue(k)!==CT60.fixed[k])de.style.setProperty(k,CT60.fixed[k]);});return CT60.fixed;}
  CT60.last=key;
  CT60.set.forEach(k=>{if(!(UI.tokens||{})[k])de.style.removeProperty(k);});CT60.set.clear();CT60.fixed={};
  if(UI.readable===false)return CT60.fixed;
  const cs=getComputedStyle(de),get=k=>cs.getPropertyValue(k).trim();
  const bgs=CT60_BG.map(k=>ct60Rgb(get(k))).filter(Boolean);
  if(!bgs.length)return CT60.fixed;
  Object.entries(CT60_TEXT).forEach(([k,t])=>{
    const fg=ct60Rgb(get(k));if(!fg)return;
    const c=ct60Fit(fg,bgs,t);if(!c)return;
    const v='rgb('+c.join(',')+')';de.style.setProperty(k,v);CT60.set.add(k);CT60.fixed[k]=v;
  });
  return CT60.fixed;
}
