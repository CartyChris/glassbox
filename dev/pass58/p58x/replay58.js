/* ═══ PASS 58 — Replay you can style, story mode, and pets that watch your agents work ═══
   Replay: themes (Classic plus nine looks, or any look you describe — a model fills a small, checked style spec, never code),
   a scene override, story mode (letterboxed, with chapter cards and a narration line drawn INTO the canvas, so a saved video
   tells the story too), and agents drawn as the robot, any pet, or a different pet per lane.
   Pets: a gallery, a creator with a live preview, "describe a pet" (a model fills a checked spec), and an on-screen pet that
   reacts to what GlassBox is doing — thinking while a model answers, typing when it writes code, swinging a wrench when a
   tool runs, sweating at an error, hopping when a run finishes, sleeping when nothing happens. */
const REPLAY58_THEMES=[
  {id:'classic',name:'Classic'},
  {id:'neon',name:'Neon city',bg:['#0a0016','#1d0040'],pal:['#ff2bd6','#00f0ff','#f9f871','#7c4dff','#00ff9c','#ff7a59','#4cc9f0','#ffd166'],fx:'grid',glow:1,font:'mono'},
  {id:'space',name:'Deep space',bg:['#02010a','#0b0628'],pal:['#9d8cff','#5bf5ff','#ffd166','#ff7ab6','#7cf29a','#f4a261','#4cc9f0','#e0aaff'],fx:'stars',nebula:1},
  {id:'ocean',name:'Ocean',bg:['#013a63','#01203a'],pal:['#7fd1ff','#ffd166','#80ffdb','#ff9e9e','#b8f2e6','#f9c74f','#a0c4ff','#ffadad'],fx:'bubbles'},
  {id:'pixel',name:'Pixel dungeon',bg:['#1b1f3b','#2d1b3d'],pal:['#f9c74f','#43aa8b','#f94144','#577590','#f3722c','#90be6d','#c77dff','#4cc9f0'],fx:'pixels',font:'pixel'},
  {id:'blueprint',name:'Blueprint',bg:['#0b4ea2','#073576'],pal:['#ffffff','#bde0fe','#ffd166','#a2d2ff','#caf0f8','#fdffb6','#e0fbfc','#90e0ef'],fx:'blueprint',font:'mono'},
  {id:'sunrise',name:'Sunrise',bg:['#ff8a5b','#3a1c71'],pal:['#fff3b0','#ffd166','#ff9f1c','#ffffff','#ffbf69','#cbf3f0','#ffd6a5','#fdffb6'],fx:'embers',hills:1},
  {id:'matrix',name:'Code rain',bg:['#000000','#001a08'],pal:['#00ff41','#7dff9c','#b4ffcc','#39ff14','#00e676','#69f0ae','#b9f6ca','#00c853'],fx:'rain',font:'mono'},
  {id:'snow',name:'Winter night',bg:['#1b2735','#090a0f'],pal:['#e0fbfc','#98c1d9','#ffd6a5','#ffadad','#caffbf','#9bf6ff','#bdb2ff','#fdffb6'],fx:'snow'},
  {id:'comic',name:'Comic book',bg:['#2b2d42','#3d405b'],pal:['#ffd60a','#ef476f','#06d6a0','#118ab2','#ff9f1c','#e0aaff','#f8f9fa','#8ac926'],fx:'halftone',font:'comic',caption:'comic'}];
const REPLAY58_FX=['none','stars','bubbles','rain','snow','embers','pixels','grid','blueprint','halftone'];
let REPLAY58=Object.assign({theme:'classic',scene:'auto',story:false,custom:[]},store.get('replay58',{}));
const saveReplay58=()=>store.set('replay58',{theme:REPLAY58.theme,scene:REPLAY58.scene,story:!!REPLAY58.story,custom:(REPLAY58.custom||[]).slice(0,20)});
const RP58_PAL0=(typeof RP53_PAL!=='undefined'?RP53_PAL:[]).slice();
/* PURE. A style spec made safe: real colours, known effects and fonts, nothing else. */
function replay58ThemeClean(t){
  t=t||{};const hex=c=>/^#[0-9a-f]{6}$/i.test(String(c||''));
  const bg=(Array.isArray(t.bg)?t.bg:[]).filter(hex).slice(0,2),pal=(Array.isArray(t.pal)?t.pal:[]).filter(hex).slice(0,8);
  return{id:String(t.id||('s'+Date.now().toString(36))).replace(/[^\w-]/g,'').slice(0,24)||'style',name:String(t.name||'My style').replace(/[<>&"]/g,'').slice(0,28),
    bg:bg.length===2?bg:['#0d1220','#0b0e16'],pal:pal.length>=3?pal:RP58_PAL0.slice(0,8),fx:REPLAY58_FX.includes(t.fx)?t.fx:'none',
    font:['sans','mono','pixel','serif','comic'].includes(t.font)?t.font:'sans',glow:t.glow?1:0,nebula:t.nebula?1:0,hills:t.hills?1:0,caption:t.caption==='comic'?'comic':'bar'};
}
const replay58Themes=()=>REPLAY58_THEMES.concat((REPLAY58.custom||[]).map(replay58ThemeClean));
const replay58Theme=()=>replay58Themes().find(t=>t.id===REPLAY58.theme)||REPLAY58_THEMES[0];
const replay58Font=(t,px,w)=>(w||'600')+' '+px+'px '+({mono:'ui-monospace,Menlo,monospace',pixel:'"Courier New",ui-monospace,monospace',serif:'Georgia,serif',comic:'"Comic Sans MS","Chalkboard SE",cursive'}[t.font]||'system-ui,sans-serif');
function replay58ApplyPal(){const t=replay58Theme();if(typeof RP53_PAL==='undefined')return;RP53_PAL.splice(0,RP53_PAL.length,...(t.pal&&t.pal.length?t.pal:RP58_PAL0));}
/* The background for a themed replay. Returns false for Classic, which keeps its own per-scene sky. */
function replay58Sky(g,W,H,T,S){
  const t=replay58Theme();if(t.id==='classic')return false;const still=typeof RP53_STILL!=='undefined'&&RP53_STILL,tt=still?0:T;
  const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,t.bg[0]);bg.addColorStop(1,t.bg[1]);g.fillStyle=bg;g.fillRect(0,0,W,H);
  if(t.nebula){for(let i=0;i<3;i++){const x=W*(.25+.25*i)+Math.sin(tt/7000+i)*40,y=H*(.3+.15*(i%2)),r=Math.max(W,H)*.35;const n=g.createRadialGradient(x,y,0,x,y,r);
    n.addColorStop(0,['rgba(157,140,255,.22)','rgba(255,122,182,.16)','rgba(91,245,255,.14)'][i]);n.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=n;g.fillRect(0,0,W,H);}}
  if(t.hills){g.fillStyle='rgba(30,10,50,.55)';g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=20)g.lineTo(x,H*.72+Math.sin(x/90)*18+Math.sin(x/37)*6);g.lineTo(W,H);g.fill();
    const sun=g.createRadialGradient(W*.7,H*.55,0,W*.7,H*.55,80);sun.addColorStop(0,'rgba(255,240,180,.9)');sun.addColorStop(1,'rgba(255,200,120,0)');g.fillStyle=sun;g.fillRect(0,0,W,H);}
  const R=i=>{const x=Math.sin(i*12.9898)*43758.5453;return x-Math.floor(x);};
  const fx=t.fx;
  if(fx==='stars')for(let i=0;i<140;i++){const tw=.35+.65*Math.abs(Math.sin(tt/700+i));g.fillStyle=`rgba(255,255,255,${.5*tw})`;g.fillRect(R(i)*W,R(i+.5)*H*.9,i%9?1.2:2,i%9?1.2:2);}
  if(fx==='bubbles')for(let i=0;i<34;i++){const x=R(i)*W+Math.sin(tt/900+i)*8,y=H-((tt/18*(.4+R(i+3))+R(i+1)*H)%(H+20)),r=2+R(i+2)*5;g.strokeStyle='rgba(200,240,255,.45)';g.lineWidth=1;g.beginPath();g.arc(x,y,r,0,7);g.stroke();}
  if(fx==='rain'){g.font='12px ui-monospace,monospace';for(let i=0;i<Math.ceil(W/14);i++){const y=((tt/9)*(.6+R(i))+R(i+7)*H)%(H+40);for(let k=0;k<6;k++){g.fillStyle=`rgba(0,255,65,${.55-k*.09})`;g.fillText(String.fromCharCode(0x30a0+((i*7+k*13+Math.floor(tt/160))%90)),i*14,y-k*14);}}}
  if(fx==='snow')for(let i=0;i<90;i++){const x=(R(i)*W+Math.sin(tt/1300+i)*20+W)%W,y=(tt/30*(.3+R(i+2))+R(i+1)*H)%H;g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.arc(x,y,1+R(i+4)*1.8,0,7);g.fill();}
  if(fx==='embers')for(let i=0;i<46;i++){const x=R(i)*W+Math.sin(tt/600+i)*12,y=H-((tt/24*(.4+R(i+2))+R(i+1)*H)%H);g.fillStyle=`rgba(255,${150+Math.floor(R(i+5)*90)},80,${.4+.4*R(i+6)})`;g.fillRect(x,y,2,2);}
  if(fx==='pixels'){const s=16;for(let y=0;y<H;y+=s)for(let x=0;x<W;x+=s){if(R(x*.37+y*.71)>.86){g.fillStyle='rgba(255,255,255,.05)';g.fillRect(x,y,s-2,s-2);}}
    for(let i=0;i<16;i++){const x=R(i)*W,y=R(i+9)*H*.7,f=.5+.5*Math.sin(tt/300+i*2);g.fillStyle=`rgba(249,199,79,${.25*f})`;g.fillRect(Math.round(x/4)*4,Math.round(y/4)*4,4,4);}}
  if(fx==='grid'){const hz=H*.62;g.strokeStyle='rgba(255,43,214,.35)';g.lineWidth=1;for(let i=-12;i<=12;i++){g.beginPath();g.moveTo(W/2+i*28,hz);g.lineTo(W/2+i*170,H);g.stroke();}
    const off=(tt/40)%24;for(let k=0;k<12;k++){const y=hz+Math.pow((k*24+off)/(H-hz+1),1.6)*(H-hz);if(y>H)break;g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();}
    const sun=g.createLinearGradient(0,hz-110,0,hz);sun.addColorStop(0,'#ffd166');sun.addColorStop(1,'#ff2bd6');g.fillStyle=sun;g.beginPath();g.arc(W/2,hz,90,Math.PI,0);g.fill();}
  if(fx==='blueprint'){g.strokeStyle='rgba(255,255,255,.09)';g.lineWidth=1;for(let x=0;x<W;x+=20){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke();}for(let y=0;y<H;y+=20){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();}
    g.strokeStyle='rgba(255,255,255,.18)';for(let x=0;x<W;x+=100){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke();}}
  if(fx==='halftone'){g.fillStyle='rgba(255,214,10,.10)';for(let y=0;y<H;y+=10)for(let x=(y/10)%2?5:0;x<W;x+=10){const r=1+2.2*(x/W);g.beginPath();g.arc(x,y,r,0,7);g.fill();}}
  if(t.glow){g.globalCompositeOperation='lighter';const v=g.createRadialGradient(W/2,H*.4,0,W/2,H*.4,W*.6);v.addColorStop(0,'rgba(124,77,255,.12)');v.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=v;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';}
  const vg=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=vg;g.fillRect(0,0,W,H);
  return true;
}
/* PURE. A run told in chapters: where each begins and what it is called. */
function replay58Chapters(items){
  const out=[],add=(t,title)=>{if(!out.length||t-out[out.length-1].t>=900||out.length===0)out.push({t,title});};
  let since=0,lastAgent='',calls=0;
  (items||[]).forEach((x,i)=>{const s=x.s||{};since++;
    if(i===0){add(x.t,'Setting out — '+String(s.what||s.ask||'the task').slice(0,60));lastAgent=s.agent;since=0;return;}
    if(s.kind==='error'&&since>=1){add(x.t,'Trouble — '+String(s.what||'something went wrong').slice(0,60));since=0;return;}
    if(s.agent&&s.agent!==lastAgent&&since>=3){add(x.t,String(s.agent).replace(/^\W+/,'')+' takes over');lastAgent=s.agent;since=0;return;}
    if(s.kind==='tool'&&calls>=2&&since>=3){add(x.t,'Putting it to the test — '+String(s.tool||'a tool'));since=0;calls=0;return;}
    if(s.kind==='call')calls++;
    if(since>=12){add(x.t,'Pressing on');since=0;}
    lastAgent=s.agent||lastAgent;});
  return out.map((c,i)=>({t:c.t,title:'Chapter '+(i+1)+' · '+c.title}));
}
/* The state an agent (lane) is in at time T, for its avatar. */
function replay58State(mine,T,S){
  if(S&&S.r&&S.r.status!=='running'&&T>=S.total-1700)return S.r.status==='failed'?'error':'done';
  const cur=[...mine].reverse().find(x=>T>=x.t&&T<x.t+900);if(!cur){const last=[...mine].reverse().find(x=>x.t<=T);return last&&T-last.t>6000?'sleep':'idle';}
  const k=cur.s.kind;return k==='tool'?'tool':k==='error'?'error':k==='call'?(S&&S.kind==='build'?'code':'think'):'idle';
}
function replay58Avatar(g,x,y,col,active,hurt,li,mine,T,S){
  const av=PET58.avatar||'robot';
  if(av==='robot'||!Array.isArray(mine))return rp53Bot(g,x,y,col,active,hurt);
  const spec=av==='mixed'?PET58_DEFAULTS[(li||0)%PET58_DEFAULTS.length]:pet58Get(av.replace(/^pet:/,''));
  const k=2.6;g.save();g.imageSmoothingEnabled=false;pet58Draw(g,spec,replay58State(mine,T,S),T,x-10*k,y-16*k,k);g.restore();
}
/* Story mode: letterbox, a chapter card when a chapter starts, and a narration line — all in the canvas. */
function replay58Story(g,W,H,T,S){
  if(!REPLAY58.story||!S)return;const t=replay58Theme();
  if(!S._ch)S._ch=replay58Chapters(S.items);
  const bar=Math.round(H*.07);g.fillStyle='rgba(0,0,0,.85)';g.fillRect(0,0,W,bar);g.fillRect(0,H-34-bar,W,bar);
  const ch=[...S._ch].reverse().find(c=>c.t<=T);
  if(ch){const age=T-ch.t,a=age<350?age/350:age<2600?1:Math.max(0,1-(age-2600)/600);
    if(a>0){g.save();g.globalAlpha=a;g.fillStyle='rgba(0,0,0,.55)';const tw=Math.min(W-40,g.measureText?Math.max(260,ch.title.length*9.5):420);g.fillRect(W/2-tw/2,H*.34-26,tw,52);
      g.fillStyle='#fff';g.font=replay58Font(t,18,'700');g.textAlign='center';g.fillText(ch.title,W/2,H*.34+6,W-60);g.restore();}
    g.fillStyle='rgba(255,255,255,.7)';g.font=replay58Font(t,11);g.textAlign='left';g.fillText(ch.title.slice(0,80),12,bar-8);}
  const cur=[...S.items].reverse().find(x=>x.t<=T);
  if(cur){const s=cur.s,who=String(s.agent||'The agent').replace(/^\W+/,''),line=s.kind==='call'?`${who} thinks it through — ${s.what||s.ask||''}`:s.kind==='tool'?`${who} reaches for ${s.tool||'a tool'} — ${s.what||''}`:
      s.kind==='error'?`${who} hits a snag — ${s.what||''}`:`${who} notes — ${s.what||''}`;
    g.font=replay58Font(t,13,'500');g.textAlign='center';
    if(t.caption==='comic'){const w=Math.min(W-40,560);g.fillStyle='#fffbe6';g.strokeStyle='#111';g.lineWidth=2;g.fillRect(W/2-w/2,H-34-bar-46,w,36);g.strokeRect(W/2-w/2,H-34-bar-46,w,36);g.fillStyle='#111';}
    else g.fillStyle='rgba(255,255,255,.92)';
    g.fillText(line.replace(/\s+/g,' ').slice(0,110),W/2,H-34-bar-(t.caption==='comic'?22:12),W-60);g.textAlign='left';}
}
/* The controls and the pets card, added to the Replay tab after it renders. */
function replay58Decorate(){
  const w=document.querySelector('#view-replay .wrap');if(!w||w.querySelector('#rp58-look'))return;
  replay58ApplyPal();
  const head=w.querySelector('.card');const look=document.createElement('div');look.className='card';look.id='rp58-look';
  const avOpts=[['robot','Robot'],['mixed','A different pet per agent']].concat(pet58All().map(p=>['pet:'+p.id,p.name+' ('+p.species+')']));
  look.innerHTML=`<div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-end">
      <label class="field" style="flex:1 1 160px">Look<select id="rp58-theme">${replay58Themes().map(t=>`<option value="${esc(t.id)}" ${t.id===REPLAY58.theme?'selected':''}>${esc(t.name)}</option>`).join('')}</select></label>
      <label class="field" style="flex:1 1 160px">Agents appear as<select id="rp58-av">${avOpts.map(([v,l])=>`<option value="${esc(v)}" ${v===(PET58.avatar||'robot')?'selected':''}>${esc(l)}</option>`).join('')}</select></label>
      <label class="field" style="flex:1 1 140px">Scene<select id="rp58-scene">${[['auto','Fits the work'],['build','Construction'],['research','Constellation'],['decide','River'],['talk','Orbit']].map(([v,l])=>`<option value="${v}" ${v===REPLAY58.scene?'selected':''}>${l}</option>`).join('')}</select></label>
      <label class="chk" style="margin-bottom:8px"><input type="checkbox" id="rp58-story" ${REPLAY58.story?'checked':''}> Story mode (chapters, narration, letterbox — in the video too)</label></div>
    <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><input id="rp58-desc" placeholder="Describe any look — e.g. “cozy lo-fi rainy night” or “retro arcade with lasers”" style="flex:1 1 280px" aria-label="Describe a replay style">
      <button class="btn small" id="rp58-make" type="button">Make this look</button><span class="mini muted" id="rp58-note"></span></div>`;
  head.after(look);
  const redraw=()=>{replay58ApplyPal();if(RP53_SCENE){delete RP53_SCENE._ch;}const r=replay53Run();RP53_SCENE=r?replay53Scene(r):null;replay53Draw();};
  look.querySelector('#rp58-theme').onchange=e=>{REPLAY58.theme=e.target.value;saveReplay58();redraw();};
  look.querySelector('#rp58-av').onchange=e=>{PET58.avatar=e.target.value;savePet58();replay53Draw();};
  look.querySelector('#rp58-scene').onchange=e=>{REPLAY58.scene=e.target.value;saveReplay58();redraw();};
  look.querySelector('#rp58-story').onchange=e=>{REPLAY58.story=e.target.checked;saveReplay58();replay53Draw();};
  look.querySelector('#rp58-make').onclick=replay58Describe;
  /* pets */
  const pc=document.createElement('div');pc.className='card';pc.id='rp58-pets';w.appendChild(pc);pet58PaintCard();
}
async function replay58Describe(){
  const d=($('#rp58-desc')||{}).value||'',n=$('#rp58-note'),b=$('#rp58-make');if(!d.trim())return toast('Describe the look first',2000);
  b.disabled=true;n.textContent='Designing…';
  try{const acc=await streamComplete({model:primaryModel(),maxTokens:500,_view:'replay',temperature:0.7,messages:[{role:'system',content:
      'You design the look of an animated replay. Reply with ONLY JSON: {"name":"2-3 words","bg":["#hex top","#hex bottom"],"pal":["#hex"×8, bright enough to read on bg],'+
      '"fx":"'+REPLAY58_FX.join('|')+'","font":"sans|mono|pixel|serif|comic","glow":true|false,"nebula":true|false,"hills":true|false,"caption":"bar|comic"}'},{role:'user',content:d.slice(0,400)}]},null,null,'replay: describe a look');
    const m=String(acc.content||'').match(/\{[\s\S]*\}/);if(!m)throw new Error('no style came back');
    const t=replay58ThemeClean(Object.assign(JSON.parse(m[0]),{id:'s'+Date.now().toString(36)}));
    REPLAY58.custom=(REPLAY58.custom||[]).concat([t]).slice(-20);REPLAY58.theme=t.id;saveReplay58();
    const w=document.querySelector('#view-replay .wrap');const old=w&&w.querySelector('#rp58-look');if(old)old.remove();const op=w&&w.querySelector('#rp58-pets');if(op)op.remove();replay58Decorate();replay53Draw();
    toast('New look: '+t.name,2400);}
  catch(e){if(n)n.textContent='Could not make it: '+String(e.message||e).slice(0,120);}
  finally{const bb=$('#rp58-make');if(bb)bb.disabled=false;}
}
/* ── the pets card: gallery, on-screen pet, creator ── */
let PET58_EDIT=null;
function pet58PaintCard(){
  const pc=$('#rp58-pets');if(!pc)return;const ov=PET58.overlay||{};const e=PET58_EDIT;
  pc.innerHTML=`<div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h3 style="margin:0">Pets</h3>
      <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><label class="chk" style="margin:0"><input type="checkbox" id="pet58-on" ${ov.on?'checked':''}> Show on screen</label>
        <select id="pet58-pick" aria-label="Pet on screen" style="width:auto;min-width:130px">${pet58All().map(p=>`<option value="${esc(p.id)}" ${p.id===ov.pet?'selected':''}>${esc(p.name)}</option>`).join('')}</select>
        <span class="mini muted">it reacts to what your agents are doing</span></div></div>
    <p class="help" style="margin:6px 0 8px">Each pet thinks, types, uses tools, sweats at errors, celebrates and naps. Hover one to see it work. Use them as the agents in a replay, or make your own.</p>
    <div class="pet58-grid" id="pet58-grid"></div>
    <details class="dd" style="margin-top:10px" ${e?'open':''}><summary>Make a pet</summary>
      <div class="row" style="gap:12px;flex-wrap:wrap;align-items:flex-start;margin-top:8px"><div id="pet58-prev" class="pet58-prev"></div>
        <div style="flex:1 1 260px;min-width:0"><div class="row" style="gap:6px;flex-wrap:wrap">
          <label class="field" style="flex:1 1 120px">Name<input id="pet58-name" value="${esc(e?e.name:'')}" placeholder="Biscuit" maxlength="20"></label>
          <label class="field" style="flex:1 1 120px">Creature<select id="pet58-sp">${PET58_SPECIES.map(s=>`<option ${e&&e.species===s?'selected':''}>${s}</option>`).join('')}</select></label>
          <label class="field" style="flex:1 1 120px">Accessory<select id="pet58-acc">${PET58_ACC.map(s=>`<option ${e&&e.acc===s?'selected':''}>${s}</option>`).join('')}</select></label></div>
          <div class="row" style="gap:10px;flex-wrap:wrap;margin-top:6px">${[['body','Body'],['accent','Accent'],['belly','Belly'],['eye','Eyes']].map(([k,l])=>`<label class="mini">${l} <input type="color" id="pet58-${k}" value="${e?e[k]:PET58_DEFAULTS[0][k]}"></label>`).join('')}</div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><button class="btn small" type="button" id="pet58-save">Save pet</button>
            <input id="pet58-desc" placeholder="…or describe one: “a sleepy lavender dragon with a crown”" style="flex:1 1 220px" aria-label="Describe a pet"><button class="btn small ghost" type="button" id="pet58-ai">Make it (AI)</button></div>
          <div class="mini muted" id="pet58-note"></div></div></div></details>`;
  const grid=$('#pet58-grid'),states=['idle','think','code','tool','error','done','sleep'];
  pet58All().forEach((p,i)=>{const cell=document.createElement('div');cell.className='pet58-cell';const c=pet58Canvas(p,states[i%states.length],72);cell.appendChild(c);
    const own=(PET58.pets||[]).some(x=>x.id===p.id);
    cell.insertAdjacentHTML('beforeend',`<b>${esc(p.name)}</b><span class="mini muted">${esc(p.species)}</span>${own?`<span class="row" style="gap:4px"><button class="btn small ghost" data-pet58edit="${esc(p.id)}">Edit</button><button class="btn small ghost" data-pet58del="${esc(p.id)}">Delete</button></span>`:''}`);
    cell.onmouseenter=()=>{let k=0;cell._iv=setInterval(()=>{c._pet.state=states[(k++)%states.length];},1100);};cell.onmouseleave=()=>{clearInterval(cell._iv);c._pet.state=states[i%states.length];};
    grid.appendChild(cell);});
  const prevBox=$('#pet58-prev');const pv=pet58Canvas(e||PET58_DEFAULTS[0],'idle',112);prevBox.appendChild(pv);
  const read=()=>pet58Clean({id:e&&e.id,name:$('#pet58-name').value||'My pet',species:$('#pet58-sp').value,acc:$('#pet58-acc').value,body:$('#pet58-body').value,accent:$('#pet58-accent').value,belly:$('#pet58-belly').value,eye:$('#pet58-eye').value});
  pc.querySelectorAll('#pet58-name,#pet58-sp,#pet58-acc,#pet58-body,#pet58-accent,#pet58-belly,#pet58-eye').forEach(i=>i.addEventListener('input',()=>{pv._pet.spec=read();}));
  let k=0;pv.onclick=()=>{pv._pet.state=states[(++k)%states.length];};pv.title='Click to see its other animations';
  $('#pet58-save').onclick=()=>{const p=read();PET58.pets=(PET58.pets||[]).filter(x=>x.id!==p.id).concat([p]);PET58_EDIT=null;savePet58();pet58PaintCard();pet58Overlay();toast('Saved '+p.name,1800);};
  $('#pet58-ai').onclick=pet58Describe;
  $('#pet58-on').onchange=ev=>{PET58.overlay=Object.assign({},PET58.overlay,{on:ev.target.checked});savePet58();pet58Overlay();};
  $('#pet58-pick').onchange=ev=>{PET58.overlay=Object.assign({},PET58.overlay,{pet:ev.target.value});savePet58();pet58Overlay();};
  pc.querySelectorAll('[data-pet58del]').forEach(b=>b.onclick=()=>{PET58.pets=(PET58.pets||[]).filter(x=>x.id!==b.dataset.pet58del);savePet58();pet58PaintCard();pet58Overlay();});
  pc.querySelectorAll('[data-pet58edit]').forEach(b=>b.onclick=()=>{PET58_EDIT=(PET58.pets||[]).find(x=>x.id===b.dataset.pet58edit)||null;pet58PaintCard();});
  pet58Kick();
}
async function pet58Describe(){
  const d=($('#pet58-desc')||{}).value||'',n=$('#pet58-note');if(!d.trim())return toast('Describe the pet first',2000);n.textContent='Designing…';
  try{const acc=await streamComplete({model:primaryModel(),maxTokens:300,_view:'replay',temperature:0.8,messages:[{role:'system',content:
      'You design a cute pixel pet. Reply with ONLY JSON: {"name":"short","species":"'+PET58_SPECIES.join('|')+'","body":"#hex","accent":"#hex","belly":"#hex","eye":"#hex","acc":"'+PET58_ACC.join('|')+'"}. Pick colours that match the description and read well together.'},
      {role:'user',content:d.slice(0,300)}]},null,null,'pets: describe a pet');
    const m=String(acc.content||'').match(/\{[\s\S]*\}/);if(!m)throw new Error('no pet came back');
    PET58_EDIT=pet58Clean(Object.assign(JSON.parse(m[0]),{id:'p'+Date.now().toString(36)}));pet58PaintCard();const nn=$('#pet58-note');if(nn)nn.textContent='Here it is — adjust anything, then Save pet.';}
  catch(e){const nn=$('#pet58-note');if(nn)nn.textContent='Could not make it: '+String(e.message||e).slice(0,120);}
}
/* ── the pet on screen ── */
const PET58_ACT={busy:0,code:false,flash:'',flashUntil:0,say:'',last:Date.now()};
function pet58Busy(d,a,err){
  if(a&&a._hub53skip)return;   // self-checks and internal calls are not work the pet should react to
  PET58_ACT.busy=Math.max(0,PET58_ACT.busy+d);PET58_ACT.last=Date.now();
  if(d>0){const v=(a&&a._view)||(typeof currentView==='function'?currentView():'');PET58_ACT.code=/^(studio|games|webos|create|three|design|forge|factory|stx|spline)$/.test(v);
    PET58_ACT.say=PET58_ACT.code?'Writing code…':'Thinking…';}
  if(d<0&&err&&!(err.name==='AbortError'||/abort/i.test(String(err.message||err))))pet58Flash('error','That did not work',2600);   // a stop is not a failure
  pet58Kick();
}
function pet58Flash(state,say,ms){PET58_ACT.flash=state;PET58_ACT.say=say||'';PET58_ACT.flashUntil=Date.now()+(ms||1800);PET58_ACT.last=Date.now();pet58Kick();}
/* PURE. What the pet is doing now. */
function pet58Mood(act,now){
  if(act.flashUntil>now)return act.flash;
  if(act.busy>0)return act.code?'code':'think';
  return now-act.last>90000?'sleep':'idle';
}
function pet58Overlay(){
  let el=$('#pet58-overlay');const ov=PET58.overlay||{};
  if(!ov.on){if(el)el.remove();return;}
  if(!el){el=document.createElement('div');el.id='pet58-overlay';el.setAttribute('role','img');el.innerHTML='<div class="pet58-say" hidden></div>';document.body.appendChild(el);
    const c=pet58Canvas(pet58Get(ov.pet),'idle',88);el.appendChild(c);
    let D=null;el.addEventListener('pointerdown',e=>{D={x0:e.clientX,y0:e.clientY,l:el.offsetLeft,t:el.offsetTop,moved:false};el.setPointerCapture(e.pointerId);});
    el.addEventListener('pointermove',e=>{if(!D)return;const dx=e.clientX-D.x0,dy=e.clientY-D.y0;if(Math.abs(dx)+Math.abs(dy)>4)D.moved=true;if(!D.moved)return;
      el.style.left=Math.max(0,Math.min(innerWidth-96,D.l+dx))+'px';el.style.top=Math.max(0,Math.min(innerHeight-96,D.t+dy))+'px';el.style.right='auto';el.style.bottom='auto';});
    el.addEventListener('pointerup',()=>{if(!D)return;const m=D.moved;D=null;
      if(m){PET58.overlay=Object.assign({},PET58.overlay,{x:el.offsetLeft,y:el.offsetTop});savePet58();}
      else pet58Flash('done',pet58Get(PET58.overlay.pet).name+' says hi! (drag me anywhere · Replay → Pets to change me)',2600);});
  }
  const c=el.querySelector('canvas');c._pet.spec=pet58Clean(pet58Get(ov.pet));
  el.setAttribute('aria-label',c._pet.spec.name+', your on-screen pet');
  if(ov.x>=0&&ov.y>=0){el.style.left=Math.min(innerWidth-96,ov.x)+'px';el.style.top=Math.min(innerHeight-96,ov.y)+'px';el.style.right='auto';el.style.bottom='auto';}
  pet58Kick();
}
/* each overlay tick: mood → animation, and the speech bubble */
function pet58OverlayTick(){
  const el=$('#pet58-overlay');if(!el)return;const c=el.querySelector('canvas'),s=el.querySelector('.pet58-say'),now=Date.now(),m=pet58Mood(PET58_ACT,now);
  c._pet.state=m;const say=(m==='think'||m==='code'||PET58_ACT.flashUntil>now)?PET58_ACT.say:m==='sleep'?'Zz…':'';
  if(s.textContent!==say)s.textContent=say;s.hidden=!say;
}
function pet58Boot(){
  if(typeof HUB53_SUBS!=='undefined')HUB53_SUBS.add((kind,r,st)=>{
    if(kind==='step'&&st){if(st.kind==='tool')pet58Flash('tool','Using '+String(st.tool||'a tool').slice(0,30),1800);else if(st.kind==='error'||st.ok===false)pet58Flash('error','Hit a snag',2600);}
    if(kind==='end')pet58Flash(r.status==='failed'?'error':'done',r.status==='failed'?'That run failed':'Done!',2600);});
  pet58Overlay();
}
