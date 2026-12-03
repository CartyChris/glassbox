/* ═══════════════════ PASS 53 — AGENT REPLAY: a recap and an animation of what one agent, or a whole swarm, did ═══════════════════
   Every run the activity hub kept can be replayed. The scene fits the work:
     build    (Studio, Games, Relay, Create, 3D …) — a construction site: each model call drops a block on the agent's
              tower, each tool call swings a crane, an error cracks a block; a finished run lights the windows.
     research (Research, Study, Evidence, Brain, web tools) — a constellation: the agent is a comet that flies to each
              source it reads and lights it, joining them into a constellation.
     decide   (System One, S1 Harness, Decision Lab, Council, Router) — a river: each decision forks the stream, and the
              branch taken glows.
     talk     (anything else) — an orbit: messages launch from the agent and come back.
   A swarm is drawn as lanes — one per agent, each its own scene — on one shared clock, with arcs where they hand work to
   each other. The recap is written from the record (no model needed); a model can write a story version on request.
   Replays can be switched off per area (Flows → What is watched), and agents may read the recaps when allowed. */
const REPLAY53={sel:null,t:0,playing:false,speed:2,raf:0,last:0,live:true};
const RP53_PAL=['#5b8cff','#ff7a59','#2ec4b6','#f9c74f','#c77dff','#90be6d','#f15bb5','#4cc9f0'];
/* PURE. Which scene fits this run. */
function replay53Kind(r){
  const a=r&&r.area||'';const tools=(r&&r.steps||[]).filter(s=>s.kind==='tool').map(s=>String(s.tool||''));
  if(/^(studio|games|relay|gen|three|spline|design|office|factory|forge|upgrade|hsq|webos|library|launch|handoff|flows)$/.test(a))return'build';
  if(/^(systemone|sharness|declab|council|router|compare|guards|jev)$/.test(a))return'decide';
  if(/^(rea|study|evidence|brain|analysis|learn|tutor)$/.test(a)||tools.filter(t=>/search|read|fetch|grep|web|reader/i.test(t)).length>=2)return'research';
  return'talk';
}
/* PURE. Playback times: real gaps squeezed into 0.35–1.6 s, so a ten-minute run replays in under a minute. */
function replay53Times(steps){let t=0;const out=[];(steps||[]).forEach((s,i)=>{if(i)t+=Math.min(1600,Math.max(350,(s.t-steps[i-1].t)*0.25));out.push(t);});return out;}
function replay53Run(){return RUNS53.find(r=>r.id===REPLAY53.sel)||null;}
/* A demo run, clearly labelled, so the tab shows what it does before anything has run. */
function replay53Demo(){
  const now=Date.now(),ags=['🐝 Architect','🐝 UI','🐝 Physics','🐝 Judge'],r={id:'demo'+uid(),area:'games',title:'Demo — a swarm builds a small physics game',demo:1,t0:now-60000,t1:now,status:'done',agents:{},steps:[],cost:0.0123,tokens:42000,errors:1,calls:0,tools:0};
  ags.forEach((a,i)=>r.agents[a]={name:a,model:['openai/gpt-6','anthropic/claude-haiku-5-5','qwen/qwen3-coder','google/gemini-3-flash'][i],calls:0,tools:0,tokens:0,cost:0,errors:0,t0:now,t1:now,color:i});
  const plan=[[0,'call','Plan: arena, ball, paddles'],[1,'call','Write the menu and HUD'],[2,'call','Rigid bodies and collisions'],[2,'tool','preview','Run the build'],[1,'tool','preview','Check the layout at 390 px'],[2,'error','Ball tunnels through walls'],
    [2,'call','Swept collision fix'],[3,'tool','probe','60 fps, 41 draws, no errors'],[3,'call','Score 88 — passes'],[1,'call','Touch controls'],[0,'call','Next feature: sound']];
  plan.forEach(([i,kind,what,extra],k)=>{const a=ags[i];const st={t:now-60000+k*5000,agent:a,kind:kind==='tool'?'tool':kind,ok:kind!=='error',what:extra||what,tool:kind==='tool'?what:undefined,out:kind==='call'?800+k*120:0};
    r.steps.push(st);if(kind==='call'){r.calls++;r.agents[a].calls++;r.agents[a].tokens+=st.out;}if(kind==='tool'){r.tools++;r.agents[a].tools++;}if(kind==='error')r.agents[a].errors++;});
  return r;
}
function replay53Render(){
  const v=$('#view-replay');if(!v)return;const w=v.querySelector('.wrap');
  const runs=RUNS53.filter(r=>hub53On(r.area,'replay')||r.demo).slice().reverse();
  if(!REPLAY53.sel&&runs[0])REPLAY53.sel=runs[0].id;
  w.innerHTML=`<div class="card"><h2 style="margin-top:0">🎞 Agent Replay</h2>
    <p class="help">Watch what an agent — or every member of a swarm, each in its own lane on one clock — actually did: every model call, tool and mistake, as a scene that fits the work, with a recap you can read, copy or have a model tell as a story.</p>
    <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><select id="rp53-pick" aria-label="Run to replay" style="flex:1 1 240px">${runs.map(r=>`<option value="${r.id}" ${r.id===REPLAY53.sel?'selected':''}>${r.status==='running'?'● ':''}${esc(hub53AreaLabel(r.area))} · ${new Date(r.t0).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})} · ${Object.keys(r.agents).length} agent${Object.keys(r.agents).length===1?'':'s'}${r.title?' · '+esc(r.title.slice(0,50)):''}</option>`).join('')||'<option value="">No runs recorded yet</option>'}</select>
      <button class="btn ghost small" id="rp53-demo" type="button">Watch a demo</button><label class="row mini" style="gap:4px"><input type="checkbox" id="rp53-agents" ${HUB53.agentsSee?'checked':''}> agents can read replays</label></div></div>
  <div class="card" style="padding:8px"><canvas id="rp53-cv" style="width:100%;height:min(56vh,480px);min-height:260px;display:block;border-radius:10px;background:#0b0e16" role="img" aria-label="Replay animation"></canvas>
    <div class="row" style="gap:6px;align-items:center;margin-top:6px;flex-wrap:wrap"><button class="btn small" id="rp53-play" type="button" aria-label="Play or pause">▶</button><button class="btn ghost small" id="rp53-back" type="button" aria-label="Previous step">⏮</button><button class="btn ghost small" id="rp53-fwd" type="button" aria-label="Next step">⏭</button>
      <input type="range" id="rp53-seek" min="0" max="1000" value="0" style="flex:1 1 160px" aria-label="Position in the replay"><select id="rp53-speed" aria-label="Speed">${[1,2,4,8].map(s=>`<option value="${s}" ${s===REPLAY53.speed?'selected':''}>${s}×</option>`).join('')}</select>
      <button class="btn ghost small" id="rp53-video" type="button">Save video</button></div>
    <div class="mini" id="rp53-cap" style="min-height:2.6em;margin-top:6px" aria-live="polite"></div></div>
  <div class="card"><div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px"><h3 style="margin:0">Recap</h3><div class="row" style="gap:6px"><button class="btn ghost small" id="rp53-copy" type="button">Copy</button><button class="btn ghost small" id="rp53-story" type="button">Tell it as a story (AI)</button><button class="btn ghost small" id="rp53-flow" type="button">Map as a flow</button></div></div>
    <pre id="rp53-recap" class="mini" style="white-space:pre-wrap;margin:6px 0 0"></pre><div id="rp53-lanes" class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"></div></div>`;
  $('#rp53-pick').onchange=e=>{REPLAY53.sel=e.target.value;REPLAY53.t=0;replay53Load();};
  $('#rp53-demo').onclick=()=>{const d=replay53Demo();RUNS53.push(d);REPLAY53.sel=d.id;REPLAY53.t=0;replay53Render();replay53Play(true);};
  $('#rp53-agents').onchange=e=>{HUB53.agentsSee=e.target.checked;saveHub53();};
  $('#rp53-play').onclick=()=>replay53Play(!REPLAY53.playing);
  $('#rp53-speed').onchange=e=>{REPLAY53.speed=+e.target.value;};
  $('#rp53-seek').oninput=e=>{const T=replay53Total();REPLAY53.t=T*(+e.target.value/1000);replay53Draw();};
  $('#rp53-back').onclick=()=>replay53Step(-1);$('#rp53-fwd').onclick=()=>replay53Step(1);
  $('#rp53-copy').onclick=()=>{const t=$('#rp53-recap').textContent;navigator.clipboard&&navigator.clipboard.writeText(t).then(()=>toast('Recap copied'),()=>toast('Could not copy'));};
  $('#rp53-story').onclick=replay53Story;
  $('#rp53-flow').onclick=()=>{const r=replay53Run();if(!r||r.demo)return toast('Pick a recorded run');const f=flow53Map(r.area);FLOW53.flows.push(f);FLOW53.ui.flow=f.id;FLOW53.ui.tab='flows';saveFlow53();go('flows');};
  $('#rp53-video').onclick=replay53Video;
  replay53Load();
}
let RP53_SCENE=null;
function replay53Load(){
  const r=replay53Run();const rc=$('#rp53-recap');if(!rc)return;
  rc.textContent=r?(r.demo?'(A demo — not a real run.)\n':'')+hub53Recap(r)+(r.story?'\n\n'+r.story:''):'Nothing recorded yet. Use any agent (Assistant, Studio, Games, a swarm…) and its run appears here — or watch the demo.';
  const ln=$('#rp53-lanes');if(ln)ln.innerHTML=r?Object.values(r.agents).map((a,i)=>`<span class="pill-sm" style="border-left:6px solid ${RP53_PAL[i%RP53_PAL.length]}">${esc(a.name)} · ${a.calls} call${a.calls===1?'':'s'}${a.tools?' · '+a.tools+' tools':''}${a.errors?' · '+a.errors+' errors':''}</span>`).join(''):'';
  RP53_SCENE=r?replay53Scene(r):null;replay53Draw();
}
/* Build the scene once per run: lanes, and a precomputed place for every step. */
function replay53Scene(r){
  const ags=Object.keys(r.agents),kind=replay53Kind(r),steps=r.steps.slice(),times=replay53Times(steps);
  const seed=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h;};
  const per={};ags.forEach(a=>per[a]=0);
  const items=steps.map((s,i)=>{const lane=Math.max(0,ags.indexOf(s.agent)),k=per[s.agent]=(per[s.agent]||0)+1;const h=seed(String(s.tool||s.what||'')+i);return{s,t:times[i],lane,k,h};});
  /* hand-offs: a step by one agent right after another agent's step = an arc between their lanes */
  const arcs=[];for(let i=1;i<items.length;i++)if(items[i].lane!==items[i-1].lane&&items[i].t-items[i-1].t<1200)arcs.push({from:items[i-1],to:items[i],t:items[i].t});
  return{r,kind,ags,items,arcs,total:(times[times.length-1]||0)+1800};
}
const replay53Total=()=>RP53_SCENE?RP53_SCENE.total:1;
function replay53Step(dir){if(!RP53_SCENE)return;const ts=RP53_SCENE.items.map(x=>x.t);const t=REPLAY53.t;
  const nt=dir>0?(ts.find(x=>x>t+1)??RP53_SCENE.total):([...ts].reverse().find(x=>x<t-1)??0);REPLAY53.t=nt;replay53Play(false);replay53Draw();}
function replay53Play(on){
  REPLAY53.playing=!!on&&!!RP53_SCENE;const b=$('#rp53-play');if(b)b.textContent=REPLAY53.playing?'❚❚':'▶';
  cancelAnimationFrame(REPLAY53.raf);
  if(REPLAY53.playing){if(REPLAY53.t>=replay53Total())REPLAY53.t=0;REPLAY53.last=performance.now();
    const tick=now=>{if(!REPLAY53.playing)return;const cv=$('#rp53-cv');if(!cv||!cv.isConnected||currentView()!=='replay'){REPLAY53.playing=false;return;}
      const dt=Math.min(100,now-REPLAY53.last);REPLAY53.last=now;REPLAY53.t+=dt*REPLAY53.speed;
      const r=replay53Run();if(r&&r.status==='running'&&RP53_SCENE&&r.steps.length!==RP53_SCENE.items.length){const keep=REPLAY53.t;RP53_SCENE=replay53Scene(r);REPLAY53.t=keep;}
      if(REPLAY53.t>=replay53Total()){REPLAY53.t=replay53Total();if(!(r&&r.status==='running'))return replay53Play(false),replay53Draw();}
      replay53Draw();REPLAY53.raf=requestAnimationFrame(tick);};
    REPLAY53.raf=requestAnimationFrame(tick);}
}
const rp53Ease=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3);
const RP53_STILL=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function replay53Draw(){
  const cv=$('#rp53-cv');if(!cv)return;const dpr=Math.min(2,window.devicePixelRatio||1),W=cv.clientWidth||600,H=cv.clientHeight||360;
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}
  const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  const S=RP53_SCENE;const seek=$('#rp53-seek');
  if(!S){g.fillStyle='#8a93a6';g.font='14px system-ui';g.textAlign='center';g.fillText('Nothing to replay yet — try the demo',W/2,H/2);return;}
  const T=RP53_STILL?(S.items.filter(x=>x.t<=REPLAY53.t).slice(-1)[0]||{t:0}).t+5000:REPLAY53.t;
  if(seek)seek.value=String(Math.round(1000*Math.min(1,REPLAY53.t/S.total)));
  const n=Math.max(1,S.ags.length),laneH=(H-34)/n;
  /* sky */
  const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,S.kind==='research'?'#05060d':S.kind==='decide'?'#0b1a24':'#0d1220');sky.addColorStop(1,S.kind==='build'?'#1d2433':'#0b0e16');g.fillStyle=sky;g.fillRect(0,0,W,H);
  if(S.kind==='research'){for(let i=0;i<90;i++){const x=(i*733)%W,y=(i*397)%(H-34),tw=0.4+0.6*Math.abs(Math.sin(T/900+i));g.fillStyle=`rgba(255,255,255,${0.15*tw})`;g.fillRect(x,y,1.5,1.5);}}
  S.ags.forEach((a,li)=>{
    const y0=li*laneH,col=RP53_PAL[li%RP53_PAL.length],mine=S.items.filter(x=>x.lane===li),done=mine.filter(x=>x.t<=T);
    if(n>1){g.fillStyle='rgba(255,255,255,0.03)';if(li%2)g.fillRect(0,y0,W,laneH);g.fillStyle=col;g.font='600 11px system-ui';g.textAlign='left';g.fillText(a.slice(0,28),8,y0+14);}
    const ax=Math.min(W-40,60+(W-120)*Math.min(1,T/S.total));
    if(S.kind==='build')rp53Build(g,done,mine,T,W,y0,laneH,col,S);
    else if(S.kind==='research')rp53Research(g,done,T,W,y0,laneH,col);
    else if(S.kind==='decide')rp53River(g,done,T,W,y0,laneH,col);
    else rp53Orbit(g,done,T,W,y0,laneH,col);
    /* the agent itself: a small robot that walks with the clock, and bobs while it works */
    const active=mine.some(x=>T>=x.t&&T<x.t+700);const bob=RP53_STILL?0:Math.sin(T/120+li)*(active?3:1);
    rp53Bot(g,S.kind==='build'?Math.min(W-30,40+((done.length%14)*((W-80)/14))):ax,y0+laneH-26+bob,col,active,mine.some(x=>x.s.kind==='error'&&T>=x.t&&T<x.t+900));
  });
  /* hand-offs between agents */
  S.arcs.forEach(a=>{const age=T-a.t;if(age<0||age>1400)return;const y1=a.from.lane*laneH+laneH/2,y2=a.to.lane*laneH+laneH/2,x=W*0.5;
    g.strokeStyle=`rgba(255,255,255,${0.7*(1-age/1400)})`;g.lineWidth=2;g.setLineDash([6,5]);g.beginPath();g.moveTo(x-60,y1);g.quadraticCurveTo(x+80,(y1+y2)/2,x-60,y2);g.stroke();g.setLineDash([]);});
  /* the finish */
  if(T>=S.total-1700&&S.r.status!=='running'){const age=T-(S.total-1700);rp53Finish(g,W,H-34,S.r.status==='failed',age);}
  /* timeline */
  const ty=H-26;g.fillStyle='rgba(255,255,255,0.08)';g.fillRect(10,ty,W-20,6);
  S.items.forEach(x=>{const px=10+(W-20)*x.t/S.total;g.fillStyle=x.s.kind==='error'?'#ff4d6d':RP53_PAL[x.lane%RP53_PAL.length];g.fillRect(px-1,ty-(x.s.kind==='tool'?5:2),2,x.s.kind==='tool'?16:10);});
  g.fillStyle='#fff';g.fillRect(10+(W-20)*Math.min(1,REPLAY53.t/S.total)-1,ty-7,2,20);
  /* caption: the step being performed */
  const cur=[...S.items].reverse().find(x=>x.t<=REPLAY53.t);const cap=$('#rp53-cap');
  if(cap){const txt=cur?`${cur.s.agent} · ${cur.s.kind==='call'?'model call'+(cur.s.model?' ('+String(cur.s.model).split('/').pop()+')':''):cur.s.kind==='tool'?'tool '+(cur.s.tool||''):cur.s.kind==='error'?'⚠ problem':'note'} — ${cur.s.what||cur.s.ask||''}`:'Press ▶ to replay.';if(cap.textContent!==txt)cap.textContent=txt.slice(0,240);}
}
function rp53Bot(g,x,y,col,active,hurt){
  g.save();g.translate(x,y);g.fillStyle=hurt?'#ff4d6d':col;g.beginPath();g.roundRect?g.roundRect(-9,-4,18,16,4):g.rect(-9,-4,18,16);g.fill();
  g.beginPath();g.arc(0,-11,8,0,Math.PI*2);g.fill();g.fillStyle='#0b0e16';g.fillRect(-4,-13,2.5,3);g.fillRect(2,-13,2.5,3);
  g.strokeStyle=col;g.lineWidth=2;g.beginPath();g.moveTo(0,-19);g.lineTo(0,-24);g.stroke();g.fillStyle=active?'#fff':col;g.beginPath();g.arc(0,-25,2.5,0,Math.PI*2);g.fill();g.restore();
}
function rp53Build(g,done,mine,T,W,y0,lh,col,S){
  const ground=y0+lh-10;g.fillStyle='rgba(255,255,255,0.12)';g.fillRect(0,ground,W,2);
  const cols=Math.max(4,Math.floor(W/46)),bw=Math.min(34,(W-60)/cols-6);let stacks=new Array(cols).fill(0);
  done.forEach((x,i)=>{const c=(x.h%cols),bx=30+c*((W-60)/cols),age=T-x.t;
    if(x.s.kind==='call'){const hgt=Math.max(8,Math.min(lh*0.22,6+Math.log2(1+(x.s.out||400))*2));const drop=RP53_STILL?1:rp53Ease(age/450);
      const yy=ground-stacks[c]-hgt;const fy=y0+(yy-y0)*drop;g.fillStyle=col;g.globalAlpha=0.9;g.fillRect(bx,fy,bw,hgt-2);g.globalAlpha=1;
      if(S.r.status==='done'&&T>S.total-1700){g.fillStyle='rgba(255,230,140,0.85)';for(let k=0;k<3;k++)g.fillRect(bx+4+k*(bw-8)/3,fy+3,3,Math.max(2,hgt-8));}
      stacks[c]+=hgt;}
    else if(x.s.kind==='tool'){if(age<1200){const sw=RP53_STILL?0:Math.sin(age/180)*0.4;g.save();g.translate(bx+bw/2,y0+20);g.rotate(sw);g.strokeStyle='#f9c74f';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(60,0);g.moveTo(50,0);g.lineTo(50,18+age/30);g.stroke();g.restore();
      g.fillStyle='#f9c74f';g.font='10px system-ui';g.fillText('🛠 '+String(x.s.tool||'tool').slice(0,18),bx,y0+14);}}
    else if(x.s.kind==='error'){if(age<1500){g.fillStyle='#ff4d6d';for(let k=0;k<12;k++){const a=k/12*Math.PI*2,r=age/10;g.fillRect(bx+bw/2+Math.cos(a)*r,ground-stacks[c]-10+Math.sin(a)*r+age*age/40000,3,3);}}
      g.strokeStyle='#ff4d6d';g.lineWidth=2;g.beginPath();g.moveTo(bx,ground-stacks[c]-6);g.lineTo(bx+bw*0.5,ground-stacks[c]-12);g.lineTo(bx+bw,ground-stacks[c]-5);g.stroke();}
    else if(x.s.kind==='note'){g.fillStyle='#90be6d';g.fillRect(bx+bw/2,ground-stacks[c]-16,2,14);g.beginPath();g.moveTo(bx+bw/2+2,ground-stacks[c]-16);g.lineTo(bx+bw/2+12,ground-stacks[c]-12);g.lineTo(bx+bw/2+2,ground-stacks[c]-8);g.fill();}
  });
}
function rp53Research(g,done,T,W,y0,lh,col){
  let prev=null;done.forEach(x=>{const sx=40+(x.h%1000)/1000*(W-80),sy=y0+18+((x.h>>10)%1000)/1000*(lh-50),age=T-x.t;
    if(x.s.kind==='tool'||x.s.kind==='call'){const r=x.s.kind==='tool'?4:2.5;const glow=RP53_STILL?1:Math.min(1,age/400);
      if(prev){g.strokeStyle=col+'88';g.lineWidth=1;g.beginPath();g.moveTo(prev[0],prev[1]);g.lineTo(prev[0]+(sx-prev[0])*glow,prev[1]+(sy-prev[1])*glow);g.stroke();}
      const grd=g.createRadialGradient(sx,sy,0,sx,sy,r*5*glow+1);grd.addColorStop(0,x.s.ok===false?'#ff4d6d':'#fff');grd.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=grd;g.beginPath();g.arc(sx,sy,r*5*glow+1,0,Math.PI*2);g.fill();
      if(x.s.kind==='tool'&&age<2500){g.fillStyle='rgba(255,255,255,.75)';g.font='10px system-ui';g.fillText(String(x.s.what||x.s.tool||'').slice(0,26),sx+8,sy-6);}
      prev=[sx,sy];}
    if(x.s.kind==='error'&&age<1200){g.fillStyle=`rgba(255,77,109,${1-age/1200})`;g.beginPath();g.arc(sx,sy,6+age/40,0,Math.PI*2);g.fill();}
  });
  if(prev&&!RP53_STILL){const tail=g.createLinearGradient(prev[0]-40,prev[1],prev[0],prev[1]);tail.addColorStop(0,'rgba(255,255,255,0)');tail.addColorStop(1,col);g.strokeStyle=tail;g.lineWidth=3;g.beginPath();g.moveTo(prev[0]-40,prev[1]+8);g.lineTo(prev[0],prev[1]);g.stroke();}
}
function rp53River(g,done,T,W,y0,lh,col){
  const mid=y0+lh/2-6;g.strokeStyle='rgba(76,201,240,0.35)';g.lineWidth=10;g.beginPath();g.moveTo(0,mid);
  for(let x=0;x<=W;x+=20)g.lineTo(x,mid+Math.sin(x/60+(RP53_STILL?0:T/600))*3);g.stroke();
  done.forEach((x,i)=>{const px=40+((i+1)/(done.length+1))*(W-80),age=T-x.t,up=(x.h&1)?-1:1,grow=RP53_STILL?1:rp53Ease(age/600);
    if(x.s.kind==='call'||x.s.kind==='tool'){g.strokeStyle=x.s.ok===false?'#ff4d6d':col;g.lineWidth=x.s.kind==='call'?4:2;g.beginPath();g.moveTo(px,mid);g.quadraticCurveTo(px+30,mid+up*lh*0.25*grow,px+60*grow,mid+up*lh*0.3*grow);g.stroke();
      g.strokeStyle='rgba(255,255,255,0.15)';g.lineWidth=2;g.beginPath();g.moveTo(px,mid);g.quadraticCurveTo(px+30,mid-up*lh*0.2*grow,px+50*grow,mid-up*lh*0.24*grow);g.stroke();
      if(age<2400){g.fillStyle='#e0f7ff';g.font='10px system-ui';g.fillText(String(x.s.what||'').slice(0,22),px+8,mid+up*lh*0.3+(up>0?12:-4));}}
    if(x.s.kind==='error'){g.fillStyle='#6c757d';g.beginPath();g.ellipse(px,mid,9,6,0,0,Math.PI*2);g.fill();}
    if(x.s.kind==='note'){g.fillStyle='#f9c74f';g.beginPath();g.arc(px,mid,4,0,Math.PI*2);g.fill();}});
}
function rp53Orbit(g,done,T,W,y0,lh,col){
  const cx=W/2,cy=y0+lh/2-8,R=Math.min(lh*0.36,W*0.3);g.fillStyle='#2b3550';g.beginPath();g.arc(cx,cy,Math.max(10,R*0.28),0,Math.PI*2);g.fill();
  g.strokeStyle='rgba(255,255,255,0.08)';g.beginPath();g.arc(cx,cy,R,0,Math.PI*2);g.stroke();
  done.slice(-24).forEach(x=>{const age=T-x.t,a=(x.h%628)/100+(RP53_STILL?0:age/2400),out=x.s.kind==='tool'?R*1.15:R,trip=RP53_STILL?1:Math.min(1,age/700);
    const px=cx+Math.cos(a)*out*trip,py=cy+Math.sin(a)*out*trip*0.8;g.fillStyle=x.s.kind==='error'?'#ff4d6d':x.s.kind==='tool'?'#f9c74f':col;g.beginPath();g.arc(px,py,x.s.kind==='tool'?5:3.5,0,Math.PI*2);g.fill();});
}
function rp53Finish(g,W,H,failed,age){
  if(failed){g.fillStyle=`rgba(120,120,130,${Math.min(0.35,age/3000)})`;for(let i=0;i<14;i++){g.beginPath();g.arc((i*97)%W,H-((age/8+i*40)%H),18+i%5*4,0,Math.PI*2);g.fill();}return;}
  if(RP53_STILL)return;for(let i=0;i<60;i++){const a=i/60*Math.PI*2,r=age/6*(0.6+(i%7)/10),x=W/2+Math.cos(a)*r,y=H/3+Math.sin(a)*r+age*age/90000;g.fillStyle=RP53_PAL[i%RP53_PAL.length];g.globalAlpha=Math.max(0,1-age/1700);g.fillRect(x,y,3,3);}g.globalAlpha=1;
}
async function replay53Story(){
  const r=replay53Run();if(!r)return;if(r.demo)return toast('Pick a recorded run');const b=$('#rp53-story');b.disabled=true;b.textContent='Writing…';
  try{const acc=await streamComplete({model:FLOW53.model||primaryModel(),maxTokens:500,_view:'replay',_hub53skip:1,
      messages:[{role:'system',content:'Retell an agent run as a short, vivid but accurate story (under 120 words) for the person who ran it. Use only the facts given. Name each agent. End with the outcome and the cost.'},{role:'user',content:hub53Recap(r)+'\n\nSteps:\n'+r.steps.slice(-40).map(s=>s.agent+' · '+s.kind+(s.tool?' '+s.tool:'')+' · '+(s.what||'')).join('\n')}]},null,null,'replay-story');
    r.story=String(acc.content||'').trim()+' ('+money(acc.cost||0)+')';hub53Persist();replay53Load();}
  catch(e){toast('Could not write it: '+e.message,4000);}finally{b.disabled=false;b.textContent='Tell it as a story (AI)';}
}
async function replay53Video(){
  const cv=$('#rp53-cv');if(!cv||!RP53_SCENE)return;
  if(typeof MediaRecorder==='undefined'||!cv.captureStream)return toast('This browser cannot record the canvas');
  const type=['video/mp4','video/webm;codecs=vp9','video/webm'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
  const rec=new MediaRecorder(cv.captureStream(30),type?{mimeType:type}:{});const parts=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data);};
  rec.onstop=()=>{const blob=new Blob(parts,{type:rec.mimeType||'video/webm'});downloadBlob('glassbox-replay.'+(/mp4/.test(blob.type)?'mp4':'webm'),blob);};
  REPLAY53.t=0;rec.start();replay53Play(true);toast('Recording — the video saves when the replay ends',3000);
  const wait=()=>new Promise(res=>{const iv=setInterval(()=>{if(!REPLAY53.playing){clearInterval(iv);res();}},200);});await wait();rec.stop();
}
function replay53Boot(){HUB53_SUBS.add((kind,r)=>{if(currentView()!=='replay')return;if(kind==='start'&&REPLAY53.live&&!REPLAY53.playing){REPLAY53.sel=r.id;replay53Render();}else if(r.id===REPLAY53.sel&&!REPLAY53.playing){RP53_SCENE=replay53Scene(r);replay53Draw();}});}
