(function(){
try{ if(!localStorage.getItem('gb.onboarding')) localStorage.setItem('gb.onboarding',JSON.stringify({done:true})); }catch(_){}
var buf=[],T0=performance.now(),sid=Math.random().toString(36).slice(2,6);
function now(){return Math.round(performance.now()-T0);}
function L(k,o){buf.push(JSON.stringify(Object.assign({s:sid,t:now(),k:k},o||{})));}
window.__L=L;L('boot',{sa:navigator.standalone,ua:navigator.userAgent.slice(-60),u:location.href});
addEventListener('pagehide',function(){L('pagehide');});document.addEventListener('visibilitychange',function(){L('vis',{h:document.hidden});});
var f0=window.fetch.bind(window);window.__blocked=0;window.fetch=function(u,o){var x=String(u&&u.url||u);if(/:(11434|8791|8792|8890|9137|8787|8000|8888|1234|11435|8080)\b/.test(x)){window.__blocked++;return Promise.reject(o&&o.signal&&o.signal.aborted?new DOMException('aborted','AbortError'):new TypeError('Load failed'));}return f0(u,o);};
var st=window.setTimeout.bind(window),si=window.setInterval.bind(window);
si(function(){if(!buf.length)return;var b=buf.join('\n');buf=[];f0('/__log',{method:'POST',body:b}).catch(function(){});},700);
addEventListener('error',function(e){L('error',{m:String(e.message).slice(0,200)});});
function vp(){var de=document.documentElement,d=document.getElementById('dock36'),r=d&&d.getBoundingClientRect(),vv=window.visualViewport||{};
 return {ih:innerHeight,iw:innerWidth,oh:outerHeight,ch:de.clientHeight,vvh:Math.round(vv.height||0),vvt:Math.round(vv.offsetTop||0),sh:screen.height,sw:screen.width,
  gap:de.style.getPropertyValue('--vgap39'),sa:navigator.standalone,dm:matchMedia('(display-mode: standalone)').matches,dockTop:r&&Math.round(r.top),dockBot:r&&Math.round(r.bottom),
  kb:d&&d.getAttribute('data-kb'),body:document.body&&document.body.offsetHeight,sy:Math.round(scrollY),
  dsh:document.scrollingElement&&document.scrollingElement.scrollHeight};}
window.__vp=vp;
var last='';
function watch(){ if(document.body){var v=vp(),s=JSON.stringify(v);if(s!==last){last=s;L('vp',v);}} requestAnimationFrame(watch);} requestAnimationFrame(watch);
// frame gaps
var lf=performance.now(),gaps=0,frames=0,worst=0;(function fr(n){var d=n-lf;lf=n;frames++;if(d>50){gaps++;worst=Math.max(worst,d);} requestAnimationFrame(fr);})(lf);
si(function(){L('fps',{f:frames,slow:gaps,worst:Math.round(worst),els:document.getElementsByTagName('*').length});frames=0;gaps=0;worst=0;},2000);
addEventListener('resize',function(){L('resize',{ih:innerHeight});});
if(window.visualViewport)visualViewport.addEventListener('resize',function(){L('vvresize',{h:Math.round(visualViewport.height)});});
addEventListener('DOMContentLoaded',function(){
 st(function(){
  if(typeof applyUI==='function'){var a0=applyUI;window.applyUI=function(){L('applyUI');return a0.apply(this,arguments);};}
  // attribute writes on <html>
  new MutationObserver(function(ms){ms.forEach(function(m){var n=document.documentElement.getAttribute(m.attributeName);L('attr',{a:m.attributeName,same:n===m.oldValue,n:String(n).slice(0,60)});});}).observe(document.documentElement,{attributes:true,attributeOldValue:true});
  // text boxes whose height changes after first paint
  var seen=new WeakMap();
  si(function(){var v=document.querySelector('.view.active');if(!v)return;v.querySelectorAll('p,.help').forEach(function(e){var h=e.offsetHeight;if(!h)return;var p=seen.get(e);
    if(p===undefined){seen.set(e,h);return;} if(p!==h){seen.set(e,h);L('textH',{v:v.id,from:p,to:h,x:(e.textContent||'').trim().slice(0,40)});}});},100);
 },300);
});
// layout shifts: anything in the open page that moves or changes size without the person scrolling or the page being switched
 var SH={v:'',t:0,m:new Map()};window.__shifts={n:0,worst:0,late:0,by:{}};
 si(function(){var v=document.querySelector('.view.active');if(!v)return;
  if(SH.v!==v.id){SH={v:v.id,t:performance.now(),m:new Map()};}
  var vt=v.getBoundingClientRect().top-v.scrollTop,list=v.querySelectorAll('h1,h2,h3,h4,p,.help,.card,.row,summary'),n=0,worst=0,who='';
  for(var i=0;i<list.length&&n<260;i++){var e=list[i],r=e.getBoundingClientRect();if(!r.height||r.top>innerHeight*2.2||r.bottom<-200)continue;n++;
   var y=Math.round(r.top-vt),h=Math.round(r.height),o=SH.m.get(e);
   if(o&&(Math.abs(o[0]-y)>1||Math.abs(o[1]-h)>1)){var d=Math.max(Math.abs(o[0]-y),Math.abs(o[1]-h));if(d>worst){worst=d;who=e.tagName+'.'+String(e.className).slice(0,24)+' '+(e.textContent||'').trim().slice(0,34)+' y'+o[0]+'>'+y+' h'+o[1]+'>'+h;}}
   SH.m.set(e,[y,h]);}
  var main=document.getElementById('main'),mt=main&&Math.round(main.getBoundingClientRect().top);if(SH.mt!==undefined&&SH.mt!==mt){if(Math.abs(SH.mt-mt)>worst){worst=Math.abs(SH.mt-mt);who='#main top '+SH.mt+'>'+mt;}}SH.mt=mt;
  if(worst){L('shift',{v:v.id,since:Math.round(performance.now()-SH.t),d:worst,who:who});}
 },90);
// remote control
(function poll(){if(!navigator.standalone&&!/[?&]drive=1/.test(location.search))return;f0('/__cmd').then(function(r){return r.status===200?r.text():'';}).then(function(c){ if(c){Promise.resolve().then(function(){return (0,eval)('(async()=>{'+c+'})()');}).then(function(x){L('ret',{r:x===undefined?null:x});},function(e){L('ret',{err:String(e)});});} st(poll,50);}).catch(function(){st(poll,1500);});})();
})();
